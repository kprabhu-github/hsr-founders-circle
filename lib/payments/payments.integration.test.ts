// Runs against the DB_* database (npm run test:db). Skipped when not configured.
// Razorpay is a stand-in here (an in-memory fake behind fetch): nothing reaches the real service.
process.env.RAZORPAY_KEY_ID = "rzp_test_fake";
process.env.RAZORPAY_KEY_SECRET = "fake_key_secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "fake_webhook_secret";

import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import type { RowDataPacket } from "mysql2";
import { getDb } from "../db.ts";
import { cleanUp } from "../testing/cleanup.ts";
import { upsertGoogleMember } from "../members.ts";
import { getEventScope, type EventScope } from "../events/access.ts";
import { addWalkIn } from "../events/checkin-store.ts";
import { validateEventInput, type EventFormValues } from "../events/input.ts";
import { cancelRegistration, decideRegistration, getGuestList, register } from "../events/registrations-store.ts";
import { changeEventStatus, createEvent, getEventForEdit, updateEvent } from "../events/store.ts";
import { checkSentRefunds, confirmCheckout, handleWebhook, processRefunds, reconcileOrders, startCheckout, sweepExpiredHolds } from "./store.ts";

const hasDb = Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
const RUN = `py${randomUUID().slice(0, 8)}`;
const memberIds: string[] = [];
let organizer: EventScope;
let home: string;

// ---- A fake Razorpay ----
type FakePayment = { id: string; order_id: string; amount: number; currency: string; status: string; amount_refunded: number };
const rzpOrders = new Map<string, { id: string; amount: number; currency: string; receipt: string; status: string }>();
const rzpPayments = new Map<string, FakePayment>();
const rzpRefunds = new Map<string, { id: string; payment_id: string; amount: number; status: string }>();
let refundMode: "ok" | "pending" | "error500" | "claims_refunded" = "ok";
let createOrderHook: (() => Promise<void>) | null = null;
const fakeFetch = (async (url: string | URL | Request, init?: RequestInit) => {
  const path = new URL(String(url)).pathname;
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const json = (status: number, data: unknown) => new Response(JSON.stringify(data), { status });
  if (init?.method === "POST" && path === "/v1/orders") {
    if (createOrderHook) await createOrderHook();
    const order = { id: `order_${randomUUID().replace(/-/g, "").slice(0, 14)}`, amount: body.amount, currency: body.currency, receipt: body.receipt, status: "created" };
    rzpOrders.set(order.id, order);
    return json(200, order);
  }
  let m = path.match(/^\/v1\/orders\/([^/]+)$/);
  if (m) return rzpOrders.has(m[1]) ? json(200, rzpOrders.get(m[1])) : json(404, { error: { description: "not found" } });
  m = path.match(/^\/v1\/orders\/([^/]+)\/payments$/);
  if (m) return json(200, { entity: "collection", items: [...rzpPayments.values()].filter((p) => p.order_id === m![1]) });
  m = path.match(/^\/v1\/payments\/([^/]+)$/);
  if (m) return rzpPayments.has(m[1]) ? json(200, rzpPayments.get(m[1])) : json(404, { error: { description: "not found" } });
  m = path.match(/^\/v1\/refunds\/([^/]+)$/);
  if (m) return rzpRefunds.has(m[1]) ? json(200, rzpRefunds.get(m[1])) : json(404, {});
  m = path.match(/^\/v1\/payments\/([^/]+)\/refund$/);
  if (m) {
    const p = rzpPayments.get(m[1])!;
    if (refundMode === "error500") return json(500, { error: { code: "SERVER_ERROR", description: "try later" } });
    if (refundMode === "claims_refunded") return json(400, { error: { code: "BAD_REQUEST_ERROR", description: "The payment has been fully refunded already" } });
    if (p.amount_refunded >= p.amount) return json(400, { error: { code: "BAD_REQUEST_ERROR", description: "The payment has been fully refunded already" } });
    const refund = { id: `rfnd_${randomUUID().replace(/-/g, "").slice(0, 14)}`, payment_id: p.id, amount: p.amount, status: refundMode === "pending" ? "pending" : "processed" };
    rzpRefunds.set(refund.id, refund);
    p.amount_refunded = p.amount;
    return json(200, refund);
  }
  return json(404, {});
}) as typeof fetch;

/** The guest pays in the Checkout window: Razorpay captures and signs. */
function payInCheckout(orderId: string, amount?: number) {
  const order = rzpOrders.get(orderId)!;
  const id = `pay_${randomUUID().replace(/-/g, "").slice(0, 14)}`;
  rzpPayments.set(id, { id, order_id: orderId, amount: amount ?? order.amount, currency: order.currency, status: "captured", amount_refunded: 0 });
  const signature = createHmac("sha256", "fake_key_secret").update(`${orderId}|${id}`).digest("hex");
  return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: signature };
}

function signed(body: object, id = `evt_${randomUUID()}`) {
  const raw = JSON.stringify(body);
  return { raw, sig: createHmac("sha256", "fake_webhook_secret").update(raw).digest("hex"), id };
}
const paymentHook = (event: string, paymentId: string) => signed({ event, payload: { payment: { entity: rzpPayments.get(paymentId) } } });

async function member(key: string): Promise<{ id: string; status: string }> {
  const id = await upsertGoogleMember({ sub: `${RUN}-${key}`, email: `${RUN}-${key}@example.test`, name: `${key} ${RUN}` });
  await getDb().execute("UPDATE member_accounts SET status = 'active' WHERE id = ?", [id]);
  memberIds.push(id);
  return { id, status: "active" };
}

async function paidEvent(over: Partial<EventFormValues> = {}): Promise<{ id: string; slug: string }> {
  const parsed = validateEventInput({
    chapterId: home, title: `Paid ${randomUUID().slice(0, 6)} ${RUN}`, category: "workshop", summary: "A paid workshop to test payments.", description: "",
    date: "2031-09-01", start: "10:00", end: "", area: "HSR Layout", venueName: "", venueAddress: "", mapsUrl: "", addressVisibility: "confirmed",
    capacity: "1", registrationMode: "open", rsvpUrl: "", visibility: "public", hosts: [], questions: [], price: "499", refundCutoffHours: "48", ...over,
  });
  if (!parsed.ok) throw new Error(parsed.message);
  const created = await createEvent(organizer, parsed.data);
  if (!created.ok) throw new Error(created.message);
  await changeEventStatus(organizer, created.data.id, "publish");
  return created.data;
}

const one = async (sql: string, params: unknown[]): Promise<RowDataPacket> => {
  const [list] = await getDb().query<RowDataPacket[]>(sql, params);
  return list[0];
};
const reg = (eventId: string, memberId: string) => one("SELECT * FROM event_registrations WHERE event_id = ? AND member_id = ?", [eventId, memberId]);
const orderOf = (eventId: string, memberId: string) => one("SELECT * FROM event_orders WHERE event_id = ? AND member_id = ? ORDER BY created_at DESC LIMIT 1", [eventId, memberId]);
const paymentRow = (paymentId: string) => one("SELECT * FROM event_payments WHERE razorpay_payment_id = ?", [paymentId]);
const paymentsOf = async (eventId: string, memberId: string) => (await getDb().query<RowDataPacket[]>("SELECT * FROM event_payments WHERE event_id = ? AND member_id = ? ORDER BY created_at", [eventId, memberId]))[0];

async function payFor(eventId: string, who: { id: string; status: string }): Promise<string> {
  await register(who, eventId, {});
  const c = await startCheckout(who.id, eventId, fakeFetch);
  if (!c.ok) throw new Error(c.message);
  const paid = payInCheckout(c.data.orderId);
  const r = await confirmCheckout(who.id, paid, fakeFetch);
  assert.ok(r.ok && r.data === "confirmed", JSON.stringify(r));
  return paid.razorpay_payment_id;
}

describe("paid tickets (database)", { skip: !hasDb && "DB_* settings not configured" }, () => {
  before(async () => {
    if (!hasDb) return;
    home = randomUUID();
    await getDb().execute("INSERT INTO chapters (id, slug, name, city, status) VALUES (?, ?, ?, 'Bengaluru', 'active')", [home, `${RUN}-home`, `Home ${RUN}`]);
    const org = await member("org");
    await getDb().execute("INSERT INTO member_roles (id, member_id, role_slug, scope_chapter_id) VALUES (?, ?, 'organizer', ?)", [randomUUID(), org.id, home]);
    organizer = (await getEventScope(org.id))!;
  });

  after(async () => {
    if (!hasDb) return;
    const db = getDb();
    await cleanUp(db, async () => {
      const [events] = await db.query<RowDataPacket[]>("SELECT id FROM events WHERE title LIKE ?", [`%${RUN}%`]);
      const ids = events.map((e) => e.id as string);
      if (ids.length) {
        const s = ids.map(() => "?").join(",");
        await db.query(`DELETE FROM event_payments WHERE event_id IN (${s})`, ids);
        await db.query(`DELETE FROM event_orders WHERE event_id IN (${s})`, ids);
        await db.query(`DELETE FROM audit_events WHERE entity_id IN (${s})`, ids);
        await db.query(`DELETE FROM events WHERE id IN (${s})`, ids);
      }
      await db.query("DELETE FROM webhook_events WHERE event_id LIKE 'evt_%'");
      const m = memberIds.map(() => "?").join(",");
      await db.query(`DELETE FROM consent_log WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM audit_events WHERE actor_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_roles WHERE member_id IN (${m})`, memberIds);
      await db.query(`DELETE FROM member_accounts WHERE id IN (${m})`, memberIds);
      await db.query("DELETE FROM chapters WHERE id = ?", [home]);
    });
  });

  test("a held seat is taken while paying; forged or borrowed signatures fail; a real payment confirms once", async () => {
    const ev = await paidEvent();
    const [a, b] = await Promise.all([member("a"), member("b")]);
    const ra = await register(a, ev.id, {});
    assert.ok(ra.ok && ra.data.status === "awaiting_payment");
    const rb = await register(b, ev.id, {});
    assert.ok(rb.ok && rb.data.status === "waitlisted", "the held seat counts against capacity");

    const first = await startCheckout(a.id, ev.id, fakeFetch);
    assert.ok(first.ok && first.data.amount === 49900 && first.data.testMode && first.data.timeoutSeconds > 600);
    const again = await startCheckout(a.id, ev.id, fakeFetch);
    assert.ok(again.ok && first.ok && again.data.orderId === first.data.orderId, "reopening reuses the same order");
    assert.equal((await startCheckout(b.id, ev.id, fakeFetch)).ok, false, "no checkout without a held seat");
    if (!first.ok) return;

    const real = payInCheckout(first.data.orderId);
    assert.equal((await confirmCheckout(a.id, { ...real, razorpay_signature: "00".repeat(32) }, fakeFetch)).ok, false, "forged signature");
    assert.equal((await confirmCheckout(b.id, real, fakeFetch)).ok, false, "someone else can't claim it");
    const done = await confirmCheckout(a.id, real, fakeFetch);
    assert.ok(done.ok && done.data === "confirmed");
    assert.equal((await reg(ev.id, a.id)).status, "confirmed");
    assert.equal((await paymentRow(real.razorpay_payment_id)).status, "applied");

    const hook = paymentHook("payment.captured", real.razorpay_payment_id);
    assert.deepEqual(await handleWebhook(hook.raw, hook.sig, hook.id, fakeFetch), { status: 200, note: "already" });
    assert.deepEqual(await handleWebhook(hook.raw, hook.sig, hook.id, fakeFetch), { status: 200, note: "duplicate" });
    assert.equal((await handleWebhook(hook.raw, "bad", `evt_${randomUUID()}`, fakeFetch)).status, 400);
  });

  test("a second payment on the same order is recorded and refunded, never kept", async () => {
    const ev = await paidEvent({ capacity: "" });
    const g = await member("twice");
    await register(g, ev.id, {});
    const c = await startCheckout(g.id, ev.id, fakeFetch);
    assert.ok(c.ok);
    if (!c.ok) return;
    const first = payInCheckout(c.data.orderId);
    const second = payInCheckout(c.data.orderId);
    assert.ok((await confirmCheckout(g.id, first, fakeFetch)).ok);
    const hook = paymentHook("payment.captured", second.razorpay_payment_id);
    assert.deepEqual(await handleWebhook(hook.raw, hook.sig, hook.id, fakeFetch), { status: 200, note: "refunding" }, "acknowledged, so the webhook isn't retried forever");
    const row = await paymentRow(second.razorpay_payment_id);
    assert.equal(row.status, "refund_pending");
    assert.equal(row.refund_reason, "duplicate_payment");
    await processRefunds(fakeFetch);
    assert.equal((await paymentRow(second.razorpay_payment_id)).status, "refunded");
    assert.equal((await paymentRow(first.razorpay_payment_id)).status, "applied", "the seat's own payment is untouched");
  });

  test("an order abandoned while Razorpay was creating it: the id is still saved, Checkout refuses, a payment is refunded", async () => {
    const ev = await paidEvent({ capacity: "" });
    const g = await member("race");
    await register(g, ev.id, {});
    createOrderHook = async () => {
      // While the slow Razorpay call is in flight, the hold ends and the sweep runs.
      await getDb().execute("UPDATE event_registrations SET hold_expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE event_id = ? AND member_id = ?", [ev.id, g.id]);
      await sweepExpiredHolds();
    };
    const r = await startCheckout(g.id, ev.id, fakeFetch);
    createOrderHook = null;
    assert.ok(!r.ok && /released/.test(r.message), "Checkout doesn't open");
    const order = await orderOf(ev.id, g.id);
    assert.ok(order.razorpay_order_id, "Razorpay's id was recorded anyway");
    assert.equal(order.status, "abandoned");
    // Suppose the guest pays it anyway (an old tab): reconciliation finds it and refunds it.
    const paid = payInCheckout(order.razorpay_order_id);
    await getDb().execute("UPDATE event_orders SET created_at = UTC_TIMESTAMP() - INTERVAL 10 MINUTE WHERE id = ?", [order.id]);
    await reconcileOrders(fakeFetch);
    assert.equal((await paymentRow(paid.razorpay_payment_id)).status, "refund_pending");
  });

  test("an order whose id was never saved is recognised by our receipt", async () => {
    const ev = await paidEvent({ capacity: "" });
    const g = await member("lost");
    await register(g, ev.id, {});
    const c = await startCheckout(g.id, ev.id, fakeFetch);
    assert.ok(c.ok);
    if (!c.ok) return;
    const paid = payInCheckout(c.data.orderId);
    await getDb().execute("UPDATE event_orders SET razorpay_order_id = NULL WHERE razorpay_order_id = ?", [c.data.orderId]);
    const hook = paymentHook("payment.captured", paid.razorpay_payment_id);
    assert.deepEqual(await handleWebhook(hook.raw, hook.sig, hook.id, fakeFetch), { status: 200, note: "confirmed" });
    assert.equal((await orderOf(ev.id, g.id)).razorpay_order_id, c.data.orderId, "the id is filled back in");
  });

  test("lost callback and lost webhook: reconciliation still confirms the seat", async () => {
    const ev = await paidEvent({ capacity: "" });
    const g = await member("quiet");
    await register(g, ev.id, {});
    const c = await startCheckout(g.id, ev.id, fakeFetch);
    assert.ok(c.ok);
    if (!c.ok) return;
    payInCheckout(c.data.orderId);
    await getDb().execute("UPDATE event_orders SET created_at = UTC_TIMESTAMP() - INTERVAL 10 MINUTE WHERE razorpay_order_id = ?", [c.data.orderId]);
    assert.ok((await reconcileOrders(fakeFetch)) >= 1);
    assert.equal((await reg(ev.id, g.id)).status, "confirmed");
  });

  test("a hold that runs out goes to the waitlist; a late payment is refunded exactly once", async () => {
    const ev = await paidEvent();
    const [late, next] = await Promise.all([member("late"), member("next")]);
    await register(late, ev.id, {});
    await register(next, ev.id, {});
    const c = await startCheckout(late.id, ev.id, fakeFetch);
    assert.ok(c.ok);
    if (!c.ok) return;
    await getDb().execute("UPDATE event_registrations SET hold_expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE event_id = ? AND member_id = ?", [ev.id, late.id]);
    // The payment lands after the hold ended but before any sweep: still refunded, never confirmed.
    const paid = payInCheckout(c.data.orderId);
    const r = await confirmCheckout(late.id, paid, fakeFetch);
    assert.ok(r.ok && r.data === "refunding");
    await sweepExpiredHolds();
    assert.equal((await reg(ev.id, late.id)).status, "cancelled");
    assert.equal((await reg(ev.id, next.id)).status, "awaiting_payment", "the next person is offered the seat");
    await processRefunds(fakeFetch);
    await processRefunds(fakeFetch);
    assert.equal((await paymentRow(paid.razorpay_payment_id)).status, "refunded");
    assert.equal(rzpPayments.get(paid.razorpay_payment_id)!.amount_refunded, 49900);
  });

  test("the wrong amount never confirms a seat, and is refunded", async () => {
    const ev = await paidEvent({ capacity: "" });
    const g = await member("short");
    await register(g, ev.id, {});
    const c = await startCheckout(g.id, ev.id, fakeFetch);
    assert.ok(c.ok);
    if (!c.ok) return;
    const cheap = payInCheckout(c.data.orderId, 100);
    const r = await confirmCheckout(g.id, cheap, fakeFetch);
    assert.ok(r.ok && r.data === "refunding");
    assert.equal((await reg(ev.id, g.id)).status, "awaiting_payment");
    assert.equal((await paymentRow(cheap.razorpay_payment_id)).refund_reason, "amount_mismatch");
  });

  test("refund rules: window on cancel, kept outside it (and never refunded later), always when removed or cancelled", async () => {
    const ev = await paidEvent({ capacity: "" });
    const [early, removed, stays] = await Promise.all([member("early"), member("removed"), member("stays")]);
    const payEarly = await payFor(ev.id, early);
    await payFor(ev.id, removed);
    await payFor(ev.id, stays);

    const c1 = await cancelRegistration(early.id, ev.id);
    assert.ok(c1.ok && c1.data.refund === "full");
    assert.equal((await paymentRow(payEarly)).status, "refund_pending");

    const tight = await paidEvent({ capacity: "", refundCutoffHours: "" });
    const keeper = await member("keeper");
    const kept = await payFor(tight.id, keeper);
    const c2 = await cancelRegistration(keeper.id, tight.id);
    assert.ok(c2.ok && c2.data.refund === "not_eligible");
    assert.equal((await paymentRow(kept)).status, "forfeited");
    const second = await payFor(tight.id, keeper); // comes back and pays again
    assert.ok((await changeEventStatus(organizer, tight.id, "cancel")).ok);
    assert.equal((await paymentRow(second)).status, "refund_pending");
    assert.equal((await paymentRow(kept)).status, "forfeited", "the payment kept under the rule isn't swept into a refund");

    const regId = (await reg(ev.id, removed.id)).id;
    assert.ok((await decideRegistration(organizer, ev.id, regId, "decline")).ok);
    assert.equal((await paymentsOf(ev.id, removed.id))[0].status, "refund_pending");
    assert.ok((await changeEventStatus(organizer, ev.id, "cancel")).ok);
    assert.equal((await paymentsOf(ev.id, stays.id))[0].status, "refund_pending");
    await processRefunds(fakeFetch);
    for (const p of [early, removed, stays]) assert.equal((await paymentsOf(ev.id, p.id))[0].status, "refunded");
  });

  test("refund outages back off without blocking others; a failed refund is retried; partial refunds aren't taken as full", async () => {
    const ev = await paidEvent({ capacity: "" });
    const [x, y] = await Promise.all([member("x"), member("y")]);
    const px = await payFor(ev.id, x);
    const py = await payFor(ev.id, y);
    assert.ok((await changeEventStatus(organizer, ev.id, "cancel")).ok);

    refundMode = "error500";
    await processRefunds(fakeFetch);
    const backoff = await paymentRow(px);
    assert.equal(backoff.status, "refund_pending");
    assert.equal(Number(backoff.refund_attempts), 1);
    assert.ok(new Date(backoff.next_attempt_at).getTime() > Date.now(), "waits before the next try");
    refundMode = "ok";
    await processRefunds(fakeFetch);
    assert.equal((await paymentRow(px)).status, "refund_pending", "not retried before its time");
    await getDb().execute("UPDATE event_payments SET next_attempt_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE event_id = ?", [ev.id]);

    refundMode = "pending";
    await processRefunds(fakeFetch);
    const sent = await paymentRow(px);
    assert.equal(sent.status, "refund_sent");
    // Razorpay later reports that refund failed: it goes back in the queue.
    const failedHook = signed({ event: "refund.failed", payload: { refund: { entity: { id: sent.razorpay_refund_id, payment_id: px, status: "failed", amount: 49900 } } } });
    assert.equal((await handleWebhook(failedHook.raw, failedHook.sig, failedHook.id, fakeFetch)).status, 200);
    assert.equal((await paymentRow(px)).status, "refund_pending");

    // A refund still pending at Razorpay is checked directly if its webhook never comes.
    const ySent = await paymentRow(py);
    assert.equal(ySent.status, "refund_sent");
    rzpRefunds.get(ySent.razorpay_refund_id)!.status = "processed";
    await getDb().execute("UPDATE event_payments SET refund_requested_at = UTC_TIMESTAMP() - INTERVAL 2 HOUR WHERE razorpay_payment_id = ?", [py]);
    await checkSentRefunds(fakeFetch);
    assert.equal((await paymentRow(py)).status, "refunded");

    // Razorpay says "already refunded" but the payment shows only part of it refunded: not believed.
    refundMode = "claims_refunded";
    rzpPayments.get(px)!.amount_refunded = 10000;
    await getDb().execute("UPDATE event_payments SET next_attempt_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE razorpay_payment_id = ?", [px]);
    await processRefunds(fakeFetch);
    const partial = await paymentRow(px);
    assert.equal(partial.status, "refund_pending", "not marked refunded");
    assert.match(partial.last_error, /payment shows 10000 refunded/);
    // Once the payment really shows the full amount refunded, it's done.
    rzpPayments.get(px)!.amount_refunded = 49900;
    await getDb().execute("UPDATE event_payments SET next_attempt_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE razorpay_payment_id = ?", [px]);
    await processRefunds(fakeFetch);
    assert.equal((await paymentRow(px)).status, "refunded");
    refundMode = "ok";
  });

  test("after the start nobody is offered a seat; price lock covers holds; paid approvals; no free paid walk-ins", async () => {
    const soon = new Date(Date.now() + 330 * 60_000 + 30 * 60_000).toISOString(); // 30 minutes from now, IST
    const ev = await paidEvent({ date: soon.slice(0, 10), start: soon.slice(11, 16) });
    const [first, waiting] = await Promise.all([member("first"), member("waiting")]);
    await register(first, ev.id, {});
    await register(waiting, ev.id, {});
    await getDb().execute("UPDATE events SET start_time = TIME(DATE_SUB(start_time, INTERVAL 1 HOUR)) WHERE id = ?", [ev.id]); // it has now started
    await getDb().execute("UPDATE event_registrations SET hold_expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE event_id = ? AND member_id = ?", [ev.id, first.id]);
    await sweepExpiredHolds();
    assert.equal((await reg(ev.id, waiting.id)).status, "waitlisted", "no offer that would expire at once");

    const locked = await paidEvent({ capacity: "" });
    const holder = await member("holder");
    await register(holder, locked.id, {});
    const loaded = (await getEventForEdit(organizer, locked.id))!;
    const free = validateEventInput({ ...loaded.values, price: "", refundCutoffHours: "" });
    assert.ok(free.ok);
    if (!free.ok) return;
    const r = await updateEvent(organizer, locked.id, free.data, loaded.sequence);
    assert.ok(!r.ok && /can't change/.test(r.message), "a hold alone locks the price");

    const approval = await paidEvent({ registrationMode: "approval", capacity: "" });
    const asker = await member("asker");
    await register(asker, approval.id, {});
    const pending = (await getGuestList(organizer, approval.id))!.guests[0];
    const approved = await decideRegistration(organizer, approval.id, pending.id, "approve");
    assert.ok(approved.ok && approved.data.status === "awaiting_payment");

    await member("walker");
    const tonight = await paidEvent({ capacity: "", date: soon.slice(0, 10), start: soon.slice(11, 16) });
    const walk = await addWalkIn(organizer, tonight.id, `${RUN}-walker@example.test`);
    assert.ok(!walk.ok && /paid event/.test(walk.message));
  });
});
