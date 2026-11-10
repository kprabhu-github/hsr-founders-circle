import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAnnouncement } from "./announcements.ts";
import { emailConfig, resendPayload, sendViaResend, type OutgoingEmail } from "./resend.ts";
import { escapeHtml, headerSafe, renderEmail, type EmailContext } from "./templates.ts";
import { makeUnsubscribeToken, readUnsubscribeToken } from "./tokens.ts";

const SECRET = "test-secret-for-unsubscribe-links";

test("unsubscribe tokens round-trip and reject tampering, other secrets and other kinds", () => {
  const t = makeUnsubscribeToken({ kind: "reminders", id: "member-1" }, SECRET);
  assert.deepEqual(readUnsubscribeToken(t, SECRET), { kind: "reminders", id: "member-1" });
  assert.equal(readUnsubscribeToken(t, "another-secret"), null);
  assert.equal(readUnsubscribeToken(t.replace("member-1", "member-2"), SECRET), null, "can't point a token at someone else");
  assert.equal(readUnsubscribeToken(t.replace("reminders", "updates"), SECRET), null);
  assert.equal(readUnsubscribeToken("garbage", SECRET), null);
  assert.equal(readUnsubscribeToken(t, ""), null);
  assert.throws(() => makeUnsubscribeToken({ kind: "updates", id: "x" }, ""));
});

const CTX: EmailContext = {
  kind: "registration_confirmed",
  guestName: "Asha Rao",
  siteUrl: "https://foundercircle.org.in",
  showVenue: true,
  event: { title: "Hot Seat <pricing> & you", slug: "hot-seat-2026-12-12", date: "2026-12-12", start: "18:30", end: "20:30", area: "HSR Layout", venueName: "Test Cafe", venueAddress: "27th Main", mapsUrl: "https://maps.app.goo.gl/x" },
};

test("emails greet by first name, give IST time, link the event and escape everything", () => {
  const e = renderEmail(CTX);
  assert.equal(e.subject, "You're in: Hot Seat <pricing> & you");
  assert.ok(e.text.startsWith("Hi Asha,"));
  assert.ok(e.text.includes("Saturday, 12 December 2026, 6:30 pm to 8:30 pm IST"));
  assert.ok(e.text.includes("Test Cafe, 27th Main, HSR Layout"));
  assert.ok(e.text.includes("https://foundercircle.org.in/events/hot-seat-2026-12-12"));
  assert.ok(e.html.includes("Hot Seat &lt;pricing&gt; &amp; you"));
  assert.ok(!e.html.includes("<pricing>"));
});

test("the venue stays out of emails to guests without a confirmed place", () => {
  const e = renderEmail({ ...CTX, kind: "registration_waitlisted", showVenue: false, waitlistPosition: 3 });
  assert.ok(!e.text.includes("27th Main") && !e.html.includes("27th Main") && !e.text.includes("maps.app"));
  assert.ok(e.text.includes("number 3"));
  const declined = renderEmail({ ...CTX, kind: "registration_declined", showVenue: false });
  assert.ok(!declined.text.includes("6:30 pm"), "no event details on a decline");
});

test("announcements keep organizer text as text and carry the unsubscribe link", () => {
  const e = renderEmail({ ...CTX, kind: "announcement", announcement: { subject: "Parking", body: "Use gate 2.\n\n<script>alert(1)</script>" }, unsubscribeUrl: "https://foundercircle.org.in/email/unsubscribe?t=abc", unsubscribeLabel: "Stop updates about this event" });
  assert.equal(e.subject, "Parking: Hot Seat <pricing> & you");
  assert.ok(e.html.includes("&lt;script&gt;") && !e.html.includes("<script>"));
  assert.ok(e.text.includes("Stop updates about this event: https://foundercircle.org.in/email/unsubscribe?t=abc"));
  assert.ok(e.html.includes('href="https://foundercircle.org.in/email/unsubscribe?t=abc"'));
});

test("header text can't carry a line break", () => {
  assert.equal(headerSafe("Hello\r\nBcc: someone@evil.test"), "Hello Bcc: someone@evil.test");
  assert.equal(escapeHtml(`"'<>&`), "&quot;&#39;&lt;&gt;&amp;");
});

const MSG: OutgoingEmail = {
  idempotencyKey: "reg:1:confirmed:x", from: "Founder Circle <events@foundercircle.org.in>", replyTo: "hello@foundercircle.org.in", to: "asha@example.test",
  subject: "You're in", text: "t", html: "<p>h</p>", ics: { filename: "event.ics", content: "BEGIN:VCALENDAR" }, listUnsubscribe: "https://x/api/email/unsubscribe?t=1",
};

test("the Resend request carries one-click unsubscribe, reply-to and a base64 calendar file", () => {
  const p = resendPayload(MSG) as { to: string[]; reply_to: string; headers: Record<string, string>; attachments: { filename: string; content: string }[] };
  assert.deepEqual(p.to, ["asha@example.test"]);
  assert.equal(p.reply_to, "hello@foundercircle.org.in");
  assert.equal(p.headers["List-Unsubscribe"], "<https://x/api/email/unsubscribe?t=1>");
  assert.equal(p.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.equal(Buffer.from(p.attachments[0].content, "base64").toString("utf8"), "BEGIN:VCALENDAR");
  assert.ok(!("headers" in resendPayload({ ...MSG, listUnsubscribe: null })), "service emails have no unsubscribe header");
});

function fakeFetch(status: number, body: unknown, seen: { headers?: Headers } = {}): typeof fetch {
  return (async (_url: string | URL | Request, init?: RequestInit) => {
    seen.headers = new Headers(init?.headers);
    return new Response(JSON.stringify(body), { status });
  }) as typeof fetch;
}

test("sending: ids on success; bad messages fail for good; setup and service errors retry", async () => {
  const seen: { headers?: Headers } = {};
  assert.deepEqual(await sendViaResend(MSG, "re_test", fakeFetch(200, { id: "abc" }, seen)), { ok: true, providerId: "abc" });
  assert.equal(seen.headers?.get("Idempotency-Key"), "reg:1:confirmed:x");
  assert.equal(seen.headers?.get("Authorization"), "Bearer re_test");
  const bad = await sendViaResend(MSG, "re_test", fakeFetch(422, { name: "validation_error", message: "Invalid `to`" }));
  assert.ok(!bad.ok && bad.permanent);
  const limited = await sendViaResend(MSG, "re_test", fakeFetch(429, {}));
  assert.ok(!limited.ok && limited.rateLimited && !limited.permanent, "a rate limit slows down instead of failing");
  for (const status of [401, 403, 429, 500, 503]) {
    const r = await sendViaResend(MSG, "re_test", fakeFetch(status, {}));
    assert.ok(!r.ok && !r.permanent, `status ${status} should be retried`);
  }
  const offline = await sendViaResend(MSG, "re_test", (async () => { throw new Error("ECONNRESET"); }) as typeof fetch);
  assert.ok(!offline.ok && !offline.permanent);
});

test("email is off unless both the key and the sender are set", () => {
  assert.equal(emailConfig({}), null);
  assert.equal(emailConfig({ RESEND_API_KEY: "re_x" }), null);
  assert.deepEqual(emailConfig({ RESEND_API_KEY: "re_x", EMAIL_FROM: "A <a@b.in>" }), { apiKey: "re_x", from: "A <a@b.in>", replyTo: null });
});

test("announcement drafts need a subject, a real message and an audience", () => {
  assert.equal(validateAnnouncement({ subject: "Hi", body: "Long enough body", audience: "confirmed" }).ok, false);
  assert.equal(validateAnnouncement({ subject: "Parking", body: "short", audience: "confirmed" }).ok, false);
  assert.equal(validateAnnouncement({ subject: "Parking", body: "Use gate two please.", audience: "everyone" }).ok, false);
  const ok = validateAnnouncement({ subject: "Park\r\ning", body: "  Use gate two please.  ", audience: "confirmed_waitlisted" });
  assert.deepEqual(ok, { ok: true, data: { subject: "Park ing", body: "Use gate two please.", audience: "confirmed_waitlisted" } });
});
