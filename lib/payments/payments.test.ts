import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { HOLD_MINUTES, holdUntil, initialStatus, refundOnGuestCancel, statusAfterApproval } from "../events/registration.ts";
import { validateEventInput, type EventFormValues } from "../events/input.ts";
import { renderEmail } from "../email/templates.ts";
import {
  maybeAlreadyRefunded, checkoutSignatureValid, createOrder, fetchPayment, formatPrice, isTestMode, razorpayConfig, refundPayment, webhookSignatureValid, type RazorpayConfig,
} from "./razorpay.ts";

const CONFIG: RazorpayConfig = { keyId: "rzp_test_abc", keySecret: "secret_k", webhookSecret: "secret_w" };
const hmac = (secret: string, msg: string) => createHmac("sha256", secret).update(msg).digest("hex");

test("payments are on only with all three secrets; test keys are recognised", () => {
  assert.equal(razorpayConfig({ RAZORPAY_KEY_ID: "rzp_test_a", RAZORPAY_KEY_SECRET: "s" }), null);
  assert.ok(razorpayConfig({ RAZORPAY_KEY_ID: "rzp_test_a", RAZORPAY_KEY_SECRET: "s", RAZORPAY_WEBHOOK_SECRET: "w" }));
  assert.equal(isTestMode(CONFIG), true);
  assert.equal(isTestMode({ ...CONFIG, keyId: "rzp_live_x" }), false);
});

test("the Checkout signature must match our order id and the payment id, with the key secret", () => {
  const sig = hmac("secret_k", "order_123|pay_456");
  assert.ok(checkoutSignatureValid("order_123", "pay_456", sig, "secret_k"));
  assert.equal(checkoutSignatureValid("order_999", "pay_456", sig, "secret_k"), false, "another order's signature");
  assert.equal(checkoutSignatureValid("order_123", "pay_456", sig, "other"), false);
  assert.equal(checkoutSignatureValid("order_123", "pay_456", "not-hex!", "secret_k"), false);
  assert.equal(checkoutSignatureValid("order_123", "pay_456", sig.slice(0, 10), "secret_k"), false);
  assert.equal(checkoutSignatureValid("order_123", "pay_456", undefined, "secret_k"), false);
});

test("webhook signatures cover the exact raw body", () => {
  const body = '{"event":"payment.captured","payload":{}}';
  const sig = hmac("secret_w", body);
  assert.ok(webhookSignatureValid(body, sig, "secret_w"));
  assert.equal(webhookSignatureValid(body.replace("captured", "failed"), sig, "secret_w"), false);
  assert.equal(webhookSignatureValid(JSON.stringify(JSON.parse(body), null, 1), sig, "secret_w"), false, "re-serialised JSON doesn't match");
  assert.equal(webhookSignatureValid(body, null, "secret_w"), false);
});

function recorder(responses: Record<string, { status: number; body: unknown }>) {
  const calls: { method: string; url: string; auth: string | null; body: unknown }[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    calls.push({ method: init?.method ?? "GET", url: String(url), auth: headers.get("authorization"), body: init?.body ? JSON.parse(String(init.body)) : null });
    const key = `${init?.method ?? "GET"} ${new URL(String(url)).pathname}`;
    const r = responses[key] ?? { status: 404, body: { error: { code: "BAD_REQUEST_ERROR", description: "not found" } } };
    return new Response(JSON.stringify(r.body), { status: r.status });
  }) as typeof fetch;
  return { calls, impl };
}

test("orders, payment lookups and refunds go to the right Razorpay endpoints with basic auth", async () => {
  const { calls, impl } = recorder({
    "POST /v1/orders": { status: 200, body: { id: "order_1", amount: 49900, currency: "INR", receipt: "fc_x", status: "created" } },
    "GET /v1/payments/pay_ABC123": { status: 200, body: { id: "pay_ABC123", order_id: "order_1", amount: 49900, currency: "INR", status: "captured" } },
    "POST /v1/payments/pay_ABC123/refund": { status: 400, body: { error: { code: "BAD_REQUEST_ERROR", description: "The payment has been fully refunded already" } } },
  });
  const order = await createOrder(CONFIG, { amount: 49900, currency: "INR", receipt: "fc_x", notes: { a: "b" } }, impl);
  assert.ok(order.ok && order.data.id === "order_1");
  assert.equal(calls[0].auth, `Basic ${Buffer.from("rzp_test_abc:secret_k").toString("base64")}`);
  assert.deepEqual(calls[0].body, { amount: 49900, currency: "INR", receipt: "fc_x", notes: { a: "b" } });
  const pay = await fetchPayment(CONFIG, "pay_ABC123", impl);
  assert.ok(pay.ok && pay.data.status === "captured");
  assert.equal((await fetchPayment(CONFIG, "../orders", impl)).ok, false, "only real payment ids are looked up");
  const refund = await refundPayment(CONFIG, "pay_ABC123", "fc_x_r", {}, impl);
  assert.ok(!refund.ok && maybeAlreadyRefunded(refund.error), "an already-refunded payment counts as done");
  assert.deepEqual(calls.at(-1)?.body, { speed: "normal", receipt: "fc_x_r", notes: {} });
  assert.equal(maybeAlreadyRefunded("400 BAD_REQUEST_ERROR Duplicate receipt found for this refund request."), true);
  assert.equal(maybeAlreadyRefunded("500 SERVER_ERROR"), false);
});

const FORM: EventFormValues = {
  chapterId: "c", title: "Paid workshop", category: "workshop", summary: "A paid workshop for founders.", description: "", date: "2026-12-12",
  start: "10:00", end: "", area: "HSR", venueName: "", venueAddress: "", mapsUrl: "", addressVisibility: "confirmed", capacity: "20",
  registrationMode: "open", rsvpUrl: "", visibility: "public", hosts: [], questions: [], price: "", refundCutoffHours: "choose",
};

test("prices are typed in rupees and stored in paise; a refund rule must be chosen", () => {
  const price = (p: string, extra: Partial<EventFormValues> = {}) => validateEventInput({ ...FORM, price: p, refundCutoffHours: "48", ...extra });
  assert.ok(price("499").ok && (price("499") as { data: { price: number } }).data.price === 49900);
  assert.equal((price("1,499.50") as { data: { price: number } }).data.price, 149950);
  assert.equal((price("₹ 2,999") as { data: { price: number } }).data.price, 299900);
  assert.equal((price("0") as { data: { price: number | null } }).data.price, null, "0 means free");
  assert.equal(price("0.50").ok, false, "minimum ₹1");
  assert.equal(price("100001").ok, false);
  assert.equal(price("12.345").ok, false);
  assert.equal(price("abc").ok, false);
  assert.equal(price("499", { refundCutoffHours: "choose" }).ok, false, "the organizer has to choose a refund rule");
  assert.equal((price("499", { refundCutoffHours: "" }) as { data: { refundCutoffHours: number | null } }).data.refundCutoffHours, null, "no refunds is a valid choice");
  assert.equal(price("499", { registrationMode: "external", rsvpUrl: "https://lu.ma/x" }).ok, false, "paid tickets need registration here");
  const free = validateEventInput(FORM);
  assert.ok(free.ok && free.data.price === null && free.data.refundCutoffHours === null, "a free event needs no refund rule");
  assert.equal(formatPrice(49900), "₹499");
  assert.equal(formatPrice(149950), "₹1,499.50");
});

test("paid seats are held while paying; offers last a day but never past the start", () => {
  assert.equal(initialStatus("open", 0, 2, true), "awaiting_payment");
  assert.equal(initialStatus("open", 2, 2, true), "waitlisted", "a held seat counts as taken");
  assert.equal(initialStatus("open", 0, 2, false), "confirmed");
  assert.equal(statusAfterApproval(0, null, true), "awaiting_payment");
  const now = Date.UTC(2026, 11, 1, 10);
  assert.equal(holdUntil(now, now + 10 * 86_400_000, HOLD_MINUTES.checkout).getTime(), now + 15 * 60_000);
  assert.equal(holdUntil(now, now + 3_600_000, HOLD_MINUTES.offered).getTime(), now + 3_600_000, "capped at the start");
});

test("refunds on guest cancellations follow the event's window", () => {
  const start = Date.UTC(2026, 11, 12, 4, 30);
  assert.equal(refundOnGuestCancel(48, start, start - 49 * 3_600_000), true);
  assert.equal(refundOnGuestCancel(48, start, start - 47 * 3_600_000), false);
  assert.equal(refundOnGuestCancel(0, start, start - 60_000), true, "until the start");
  assert.equal(refundOnGuestCancel(null, start, start - 30 * 86_400_000), false, "no refunds");
});

test("payment emails: pay-by deadline, receipt (not a tax invoice) and refund notice", () => {
  const base = { guestName: "Asha", siteUrl: "https://x", event: { title: "T", slug: "t", date: "2026-12-12", start: "10:00", end: null, area: "HSR", venueName: null, venueAddress: null, mapsUrl: null } };
  const due = renderEmail({ ...base, kind: "payment_due", showVenue: false, payBy: new Date("2026-12-10T12:30:00Z") });
  assert.ok(due.text.includes("held until Thu, 10 Dec, 6:00 pm IST"), due.text);
  const paid = renderEmail({ ...base, kind: "registration_confirmed", showVenue: true, receipt: { amount: "₹499", paymentId: "pay_1" } });
  assert.ok(paid.text.includes("Paid: ₹499 (Razorpay payment pay_1). This is a payment receipt, not a tax invoice."));
  const refunded = renderEmail({ ...base, kind: "payment_refunded", showVenue: false, receipt: { amount: "₹499", paymentId: "pay_1" } });
  assert.ok(refunded.text.includes("refunded your payment of ₹499 in full") && refunded.text.includes("Refunded: ₹499"));
});
