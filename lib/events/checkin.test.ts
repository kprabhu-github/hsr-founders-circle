import { test } from "node:test";
import assert from "node:assert/strict";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { checkInWindow, formatTicketCode, parseTicketInput, ticketUrl } from "./checkin.ts";
import { renderEmail } from "../email/templates.ts";

test("tickets are read from the QR link or a typed code, in any case and spacing", () => {
  assert.equal(parseTicketInput("https://foundercircle.org.in/checkin/ABCDEFGHJK"), "ABCDEFGHJK");
  assert.equal(parseTicketInput("https://foundercircle.org.in/checkin/ABCDEFGHJK/?utm=x"), "ABCDEFGHJK");
  assert.equal(parseTicketInput(" abcd-efgh-jk "), "ABCDEFGHJK");
  assert.equal(parseTicketInput("ABCD EFGH JK"), "ABCDEFGHJK");
  assert.equal(parseTicketInput("ABCDEFGHJ"), null, "too short");
  assert.equal(parseTicketInput("ABCDEFGHJ0"), null, "0 and O, 1 and I are never used");
  assert.equal(parseTicketInput("ABCDEFGHJI"), null);
  assert.equal(parseTicketInput("https://evil.example/other/ABCDEFGHJK"), null);
  assert.equal(parseTicketInput(42), null);
  assert.equal(parseTicketInput("x".repeat(400)), null);
  assert.equal(formatTicketCode("ABCDEFGHJK"), "ABCD-EFGH-JK");
  assert.equal(ticketUrl("https://foundercircle.org.in", "ABCDEFGHJK"), "https://foundercircle.org.in/checkin/ABCDEFGHJK");
});

test("check-in opens six hours before the start and closes twelve hours after", () => {
  const start = "2026-12-12T18:30";
  assert.equal(checkInWindow(start, "2026-12-12T12:29"), "too_early");
  assert.equal(checkInWindow(start, "2026-12-12T12:30"), "open");
  assert.equal(checkInWindow(start, "2026-12-12T18:30"), "open");
  assert.equal(checkInWindow(start, "2026-12-13T06:30"), "open", "across midnight");
  assert.equal(checkInWindow(start, "2026-12-13T06:31"), "closed");
});

test("the QR ticket really decodes back to the check-in link", async () => {
  const url = ticketUrl("https://foundercircle.org.in", "ABCDEFGHJK");
  const png = await QRCode.create(url, { errorCorrectionLevel: "M" });
  // Draw the QR matrix into an RGBA bitmap (4px per module, with a quiet zone) and read it back.
  const size = png.modules.size;
  const scale = 4;
  const margin = 4;
  const w = (size + margin * 2) * scale;
  const data = new Uint8ClampedArray(w * w * 4).fill(255);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    if (!png.modules.get(x, y)) continue;
    for (let dy = 0; dy < scale; dy += 1) for (let dx = 0; dx < scale; dx += 1) {
      const i = (((y + margin) * scale + dy) * w + (x + margin) * scale + dx) * 4;
      data[i] = data[i + 1] = data[i + 2] = 0;
    }
  }
  const read = jsQR(data, w, w);
  assert.equal(read?.data, url);
  assert.equal(parseTicketInput(read?.data), "ABCDEFGHJK");
});

test("confirmation emails carry the ticket code; others don't", () => {
  const base = { guestName: "Asha", siteUrl: "https://x", event: { title: "T", slug: "t", date: "2026-12-12", start: "18:30", end: null, area: "HSR", venueName: null, venueAddress: null, mapsUrl: null } };
  const confirmed = renderEmail({ ...base, kind: "registration_confirmed", showVenue: true, ticketCode: "ABCDEFGHJK" });
  assert.ok(confirmed.text.includes("ABCD-EFGH-JK") && confirmed.html.includes("ABCD-EFGH-JK"));
  const waitlisted = renderEmail({ ...base, kind: "registration_waitlisted", showVenue: false, ticketCode: "ABCDEFGHJK" });
  assert.ok(!waitlisted.text.includes("ABCD-EFGH-JK"), "no ticket without a confirmed place");
});
