import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDb } from "../db.ts";
import { audit, fail, ok, rows, withTx, type Result } from "../circle-connect/db.ts";
import { queueEventEmail } from "../email/outbox.ts";
import { promoteWaitlist, releaseExpiredHolds } from "../events/registrations-store.ts";
import {
  checkoutSignatureValid, createOrder, fetchOrder, fetchOrderPayments, fetchPayment, fetchRefund, formatPrice, maybeAlreadyRefunded,
  razorpayConfig, refundPayment, webhookSignatureValid, type RazorpayConfig, type RzpPayment,
} from "./razorpay.ts";

// Paid tickets. A seat is confirmed only by a payment our server has checked with Razorpay: the
// Checkout signature plus the payment fetched as captured, or a signed webhook, or our own
// reconciliation asking Razorpay directly. Every captured payment is written to event_payments,
// keyed by Razorpay's payment id, and ends up applied to a seat, kept under the refund rule, or
// refunded, so no money can go unrecorded. Every path locks the event row first.

const REFUND_BATCH = 20;
const MAX_REFUND_ATTEMPTS = 6;
const RECONCILE_BATCH = 30;
const RECONCILE_DAYS = 7;
const CHECKOUT_SAFETY_SECONDS = 60;

function newReceipt(): string {
  return `fc_${randomBytes(12).toString("hex")}`; // 27 characters, unique (Razorpay allows 40)
}

/** Our own orders all carry an fc_ receipt; anything else on the account isn't ours to touch. */
const isOurReceipt = (receipt: unknown) => typeof receipt === "string" && /^fc_[0-9a-f]{24}$/.test(receipt);

export interface CheckoutData {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  eventTitle: string;
  name: string;
  email: string;
  holdExpiresAt: string;
  /** Seconds Razorpay Checkout may stay open before the hold ends. */
  timeoutSeconds: number;
  testMode: boolean;
}

/**
 * Opens (or reuses) a Razorpay order for the member's held seat. The Razorpay call happens outside
 * any transaction; our row is written first, the Razorpay order id is always saved afterwards, and
 * Checkout only opens if the seat is still held at that point.
 */
export async function startCheckout(memberId: string, eventId: string, fetchImpl: typeof fetch = fetch): Promise<Result<CheckoutData>> {
  const config = razorpayConfig();
  if (!config) return fail("invalid_state", "Payments aren't set up on this server yet.");

  const prepared = await withTx(async (conn) => {
    const [event] = await rows<RowDataPacket>(conn,
      "SELECT id, title, price_paise, currency, status, capacity, TIMESTAMP(event_date, start_time) - INTERVAL 330 MINUTE AS starts_utc FROM events WHERE id = ? FOR UPDATE", [eventId]);
    if (!event) return fail("not_found", "That event no longer exists.");
    if ((await releaseExpiredHolds(conn, eventId)) > 0 && event.status === "published") {
      await promoteWaitlist(conn, eventId, event.capacity === null ? null : Number(event.capacity), null);
    }
    const [reg] = await rows<RowDataPacket>(conn,
      `SELECT r.id, r.status, r.hold_expires_at, m.full_name, m.email_normalized FROM event_registrations r JOIN member_accounts m ON m.id = r.member_id
        WHERE r.event_id = ? AND r.member_id = ?`, [eventId, memberId]);
    if (!reg || reg.status !== "awaiting_payment") return fail("invalid_state", "There's no place waiting for payment. Register again if places remain.");
    if (event.status !== "published" || !event.price_paise) return fail("invalid_state", "This event isn't taking payments.");
    const [attempted] = await rows<RowDataPacket>(conn, "SELECT id FROM event_orders WHERE registration_id = ? AND status = 'attempted' LIMIT 1", [reg.id]);
    if (attempted) return fail("invalid_state", "Your payment is already being confirmed with Razorpay. This page will update shortly; please don't pay again.");
    const [open] = await rows<RowDataPacket>(conn,
      "SELECT id, razorpay_order_id, amount_paise FROM event_orders WHERE registration_id = ? AND status = 'created' ORDER BY created_at DESC LIMIT 1", [reg.id]);
    const base = { reg, event };
    if (open?.razorpay_order_id && Number(open.amount_paise) === Number(event.price_paise)) return ok({ ...base, orderRowId: open.id as string, rzpOrderId: open.razorpay_order_id as string, receipt: "" });
    const orderRowId = randomUUID();
    const receipt = newReceipt();
    await conn.execute(
      `INSERT INTO event_orders (id, receipt, registration_id, event_id, member_id, amount_paise, currency, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'creating', UTC_TIMESTAMP())`,
      [orderRowId, receipt, reg.id, eventId, memberId, Number(event.price_paise), event.currency],
    );
    return ok({ ...base, orderRowId, rzpOrderId: null as string | null, receipt });
  });
  if (!prepared.ok) return prepared;
  const { reg, event, orderRowId } = prepared.data;
  let rzpOrderId = prepared.data.rzpOrderId;

  if (!rzpOrderId) {
    const created = await createOrder(config, {
      amount: Number(event.price_paise), currency: event.currency, receipt: prepared.data.receipt,
      notes: { event_id: eventId, registration_id: reg.id, order_ref: orderRowId },
    }, fetchImpl);
    if (!created.ok) {
      await getDb().execute("UPDATE event_orders SET status = 'failed', last_error = ? WHERE id = ? AND status = 'creating'", [created.error, orderRowId]);
      console.error("[payments] couldn't create a Razorpay order", { orderRowId, error: created.error });
      return fail("invalid_state", "We couldn't start the payment just now. Your place is still held; try again in a minute.");
    }
    rzpOrderId = created.data.id;
    // Always record Razorpay's id, even if the hold ended meanwhile: if the guest pays it anyway, the
    // payment must still be found (and refunded). Only a still-'creating' row becomes 'created'.
    await getDb().execute(
      "UPDATE event_orders SET razorpay_order_id = ?, status = IF(status = 'creating', 'created', status) WHERE id = ?",
      [rzpOrderId, orderRowId],
    );
    if (created.data.amount !== Number(event.price_paise)) {
      await getDb().execute("UPDATE event_orders SET status = 'failed', last_error = 'amount mismatch' WHERE id = ?", [orderRowId]);
      return fail("invalid_state", "Something didn't match when starting the payment. Nothing was charged.");
    }
  }

  // Re-check after the slow call: Checkout opens only for an order that is still open on a held seat.
  const [still] = await rows<RowDataPacket>(null,
    `SELECT o.status, r.status AS reg_status, r.hold_expires_at FROM event_orders o JOIN event_registrations r ON r.id = o.registration_id
      WHERE o.razorpay_order_id = ?`, [rzpOrderId]);
  const holdEnds = still?.hold_expires_at ? new Date(still.hold_expires_at).getTime() : 0;
  const secondsLeft = Math.floor((holdEnds - Date.now()) / 1000) - CHECKOUT_SAFETY_SECONDS;
  if (!still || still.status !== "created" || still.reg_status !== "awaiting_payment" || secondsLeft < 60) {
    return fail("invalid_state", "Your held place has just been released, so no payment was taken. Register again if places remain.");
  }

  return ok({
    keyId: config.keyId, orderId: rzpOrderId, amount: Number(event.price_paise), currency: event.currency, eventTitle: event.title,
    name: reg.full_name || "", email: reg.email_normalized, holdExpiresAt: new Date(holdEnds).toISOString(),
    timeoutSeconds: secondsLeft, testMode: config.keyId.startsWith("rzp_test_"),
  });
}

export type SettleOutcome = "confirmed" | "already" | "refunding" | "processing" | "not_ours";

/** Finds our order for a Razorpay order id, recognising our receipt if the id was never saved. */
async function findOrder(config: RazorpayConfig, rzpOrderId: string, fetchImpl: typeof fetch): Promise<RowDataPacket | null> {
  const [byId] = await rows<RowDataPacket>(null, "SELECT id, event_id FROM event_orders WHERE razorpay_order_id = ?", [rzpOrderId]);
  if (byId) return byId;
  const remote = await fetchOrder(config, rzpOrderId, fetchImpl);
  if (!remote.ok) throw new Error(`couldn't look up order ${rzpOrderId}: ${remote.error}`); // retried later
  if (!isOurReceipt(remote.data.receipt)) return null;
  const [byReceipt] = await rows<RowDataPacket>(null, "SELECT id, event_id FROM event_orders WHERE receipt = ?", [remote.data.receipt]);
  if (!byReceipt) {
    // Our receipt, but no row: never expected. Loud, and not acknowledged, so it's retried and seen.
    throw new Error(`order ${rzpOrderId} has our receipt ${remote.data.receipt} but no row`);
  }
  await getDb().execute("UPDATE event_orders SET razorpay_order_id = ? WHERE id = ? AND razorpay_order_id IS NULL", [rzpOrderId, byReceipt.id]);
  return byReceipt;
}

const REFUND = "'refund_pending', ?, UTC_TIMESTAMP(), UTC_TIMESTAMP()";

/**
 * Applies a captured payment. Safe to call any number of times, from the Checkout callback, the
 * webhook and reconciliation. Every captured payment is recorded once; only the first matching one
 * on a still-held seat confirms it, and any other is refunded in full.
 */
export async function settlePayment(payment: Pick<RzpPayment, "id" | "amount" | "currency" | "status" | "order_id">, fetchImpl: typeof fetch = fetch): Promise<Result<SettleOutcome>> {
  const config = razorpayConfig();
  if (!config) return fail("invalid_state", "Payments aren't set up on this server yet.");
  if (!payment.order_id) return ok("not_ours");
  const ref = await findOrder(config, payment.order_id, fetchImpl);
  if (!ref) return ok("not_ours");
  if (payment.status === "authorized") {
    await getDb().execute("UPDATE event_orders SET status = 'attempted' WHERE id = ? AND status = 'created'", [ref.id]);
    return ok("processing");
  }
  if (payment.status !== "captured") return ok("processing");

  return withTx(async (conn) => {
    await conn.execute("SELECT id FROM events WHERE id = ? FOR UPDATE", [ref.event_id]); // event first, as everywhere
    const [order] = await rows<RowDataPacket>(conn, "SELECT * FROM event_orders WHERE id = ? FOR UPDATE", [ref.id]);
    const [seen] = await rows<RowDataPacket>(conn, "SELECT status FROM event_payments WHERE razorpay_payment_id = ?", [payment.id]);
    if (seen) return ok<SettleOutcome>(seen.status === "applied" || seen.status === "forfeited" ? "already" : "refunding");

    const [reg] = await rows<RowDataPacket>(conn,
      `SELECT r.id, r.member_id, r.status, r.hold_expires_at, e.status AS event_status,
              TIMESTAMP(e.event_date, e.start_time) - INTERVAL 330 MINUTE AS starts_utc
         FROM event_registrations r JOIN events e ON e.id = r.event_id WHERE r.id = ? FOR UPDATE`, [order.registration_id]);
    const insert = (status: string, reason: string | null) => conn.execute(
      `INSERT INTO event_payments (razorpay_payment_id, order_id, registration_id, event_id, member_id, amount_paise, currency, status,
         refund_reason, refund_requested_at, next_attempt_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ${status === "applied" ? "'applied', NULL, NULL, NULL" : REFUND}, UTC_TIMESTAMP())`,
      status === "applied"
        ? [payment.id, order.id, order.registration_id, order.event_id, order.member_id, payment.amount, payment.currency]
        : [payment.id, order.id, order.registration_id, order.event_id, order.member_id, payment.amount, payment.currency, reason],
    );

    // Only the exact ticket price can confirm a seat; anything else goes straight back.
    if (payment.amount !== Number(order.amount_paise) || payment.currency !== order.currency) {
      await insert("refund", "amount_mismatch");
      await audit(conn, reg.member_id, "event.payment_refunded_mismatch", "event", order.event_id, { orderId: order.id, amount: payment.amount });
      return ok<SettleOutcome>("refunding");
    }
    const holdLive = reg.status === "awaiting_payment" && order.status !== "paid" && reg.event_status === "published"
      && new Date(reg.starts_utc).getTime() > Date.now() && reg.hold_expires_at && new Date(reg.hold_expires_at).getTime() > Date.now();
    if (!holdLive) {
      // A second payment on a paid order, or money that arrived after the hold ended: refund it all.
      const reason = order.status === "paid" || reg.status === "confirmed" ? "duplicate_payment" : "late_payment";
      await insert("refund", reason);
      await audit(conn, reg.member_id, "event.payment_refunded_unneeded", "event", order.event_id, { orderId: order.id, reason, registration: reg.status });
      return ok<SettleOutcome>("refunding");
    }
    await insert("applied", null);
    await conn.execute("UPDATE event_orders SET status = 'paid', paid_at = UTC_TIMESTAMP(), last_error = NULL WHERE id = ?", [order.id]);
    await conn.execute("UPDATE event_registrations SET status = 'confirmed', hold_expires_at = NULL, updated_at = UTC_TIMESTAMP() WHERE id = ?", [reg.id]);
    await audit(conn, reg.member_id, "event.payment_confirmed", "event", order.event_id, { registrationId: reg.id, orderId: order.id, amount: payment.amount });
    await queueEventEmail(conn, {
      kind: "registration_confirmed", memberId: reg.member_id, eventId: order.event_id, dedupeKey: `paid:${payment.id}`, confirmed: true,
      receipt: { amount: formatPrice(payment.amount, payment.currency), paymentId: payment.id },
    });
    return ok<SettleOutcome>("confirmed");
  });
}

/** The guest's browser says Checkout succeeded: check the signature, then ask Razorpay before trusting it. */
export async function confirmCheckout(memberId: string, input: { razorpay_order_id?: unknown; razorpay_payment_id?: unknown; razorpay_signature?: unknown }, fetchImpl: typeof fetch = fetch): Promise<Result<SettleOutcome>> {
  const config = razorpayConfig();
  if (!config) return fail("invalid_state", "Payments aren't set up on this server yet.");
  const orderId = typeof input.razorpay_order_id === "string" ? input.razorpay_order_id : "";
  const paymentId = typeof input.razorpay_payment_id === "string" ? input.razorpay_payment_id : "";
  const [order] = await rows<RowDataPacket>(null, "SELECT razorpay_order_id FROM event_orders WHERE razorpay_order_id = ? AND member_id = ?", [orderId, memberId]);
  if (!order) return fail("not_found", "We couldn't find that payment for your account.");
  // Signed over OUR stored order id, never the one the browser sent back.
  if (!checkoutSignatureValid(order.razorpay_order_id, paymentId, input.razorpay_signature, config.keySecret)) {
    console.error("[payments] checkout signature didn't match", { orderId });
    return fail("invalid", "We couldn't verify that payment. If money left your account, it will be confirmed or refunded automatically.");
  }
  const payment = await fetchPayment(config, paymentId, fetchImpl);
  if (!payment.ok) return ok("processing"); // the webhook or reconciliation will finish it
  if (payment.data.order_id !== order.razorpay_order_id) return fail("invalid", "That payment belongs to a different order.");
  return settlePayment(payment.data, fetchImpl);
}

interface WebhookBody {
  event?: string;
  payload?: {
    payment?: { entity?: RzpPayment };
    refund?: { entity?: { id?: string; payment_id?: string; status?: string; amount?: number } };
  };
}

/** Razorpay webhooks: verified on the raw body, recorded by event id, and handled once. */
export async function handleWebhook(rawBody: string, signature: string | null, eventId: string | null, fetchImpl: typeof fetch = fetch): Promise<{ status: number; note: string }> {
  const config = razorpayConfig();
  if (!config) return { status: 503, note: "payments not configured" };
  if (!webhookSignatureValid(rawBody, signature, config.webhookSecret)) return { status: 400, note: "bad signature" };
  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody) as WebhookBody;
  } catch {
    return { status: 400, note: "bad json" };
  }
  const type = String(body.event ?? "").slice(0, 60);
  const id = (eventId ?? "").slice(0, 64);
  if (!id) return { status: 400, note: "missing event id" };

  const db = getDb();
  const [seen] = await rows<RowDataPacket>(null, "SELECT processed_at FROM webhook_events WHERE provider = 'razorpay' AND event_id = ?", [id]);
  if (seen?.processed_at) return { status: 200, note: "duplicate" };
  if (!seen) await db.execute("INSERT IGNORE INTO webhook_events (provider, event_id, event_type, received_at) VALUES ('razorpay', ?, ?, UTC_TIMESTAMP())", [id, type]);

  let outcome = "ignored";
  try {
    const payment = body.payload?.payment?.entity;
    if ((type === "payment.captured" || type === "order.paid" || type === "payment.authorized") && payment?.id) {
      const r = await settlePayment(payment, fetchImpl);
      // Every business outcome is final (recorded, refunded or not ours): acknowledge it.
      outcome = r.ok ? r.data : `rejected: ${r.message}`;
    } else if (type === "refund.processed" || type === "refund.failed") {
      const refund = body.payload?.refund?.entity;
      if (refund?.id) outcome = await applyRefundStatus(refund.id, type === "refund.processed" ? "processed" : "failed", refund.amount ?? null);
    }
  } catch (error) {
    // Database or Razorpay hiccup: not marked processed, and a 500 makes Razorpay retry.
    console.error("[payments] webhook handling failed; Razorpay will retry", { id, type, error });
    return { status: 500, note: "retry" };
  }
  await db.execute("UPDATE webhook_events SET processed_at = UTC_TIMESTAMP(), outcome = ? WHERE provider = 'razorpay' AND event_id = ?", [outcome.slice(0, 200), id]);
  return { status: 200, note: outcome };
}

/** A refund became final at Razorpay. A failed refund goes back in the queue (the money is refundable again). */
async function applyRefundStatus(refundId: string, status: "processed" | "failed", amount: number | null): Promise<string> {
  const db = getDb();
  if (status === "processed") {
    const [r] = await db.execute<import("mysql2").ResultSetHeader>(
      `UPDATE event_payments SET status = 'refunded', refunded_at = UTC_TIMESTAMP(), last_error = NULL
        WHERE razorpay_refund_id = ? AND status IN ('refund_sent', 'refund_pending') AND (? IS NULL OR ? >= amount_paise)`,
      [refundId, amount, amount],
    );
    return r.affectedRows ? "refund processed" : "refund not ours or partial";
  }
  await db.execute(
    `UPDATE event_payments SET status = IF(refund_attempts >= ?, 'refund_failed', 'refund_pending'), razorpay_refund_id = NULL,
       next_attempt_at = UTC_TIMESTAMP() + INTERVAL 30 MINUTE, last_error = 'Razorpay reported the refund failed'
      WHERE razorpay_refund_id = ? AND status IN ('refund_sent', 'refund_pending')`,
    [MAX_REFUND_ATTEMPTS, refundId],
  );
  return "refund failed; queued again";
}

/**
 * Sends refunds that are due. Rows are claimed first, so overlapping runs never work on the same
 * payment; failures back off and, after several tries, are flagged for a person. The fixed receipt
 * per payment means Razorpay rejects a repeat, and "already refunded" is only believed once the
 * payment shows the whole amount refunded.
 */
export async function processRefunds(fetchImpl: typeof fetch = fetch): Promise<{ refunded: number; failed: number }> {
  const config = razorpayConfig();
  const run = { refunded: 0, failed: 0 };
  if (!config) return run;
  const db = getDb();
  const token = randomUUID();
  await db.execute(
    `UPDATE event_payments SET claim_token = ?, claimed_at = UTC_TIMESTAMP()
      WHERE status = 'refund_pending' AND razorpay_refund_id IS NULL AND (next_attempt_at IS NULL OR next_attempt_at <= UTC_TIMESTAMP())
        AND (claimed_at IS NULL OR claimed_at < UTC_TIMESTAMP() - INTERVAL 10 MINUTE)
      ORDER BY next_attempt_at LIMIT ${REFUND_BATCH}`,
    [token],
  );
  const due = await rows<RowDataPacket>(null, "SELECT * FROM event_payments WHERE claim_token = ? AND status = 'refund_pending'", [token]);
  for (const p of due) {
    const r = await refundPayment(config, p.razorpay_payment_id, `fcr_${p.razorpay_payment_id}`.slice(0, 40), { reason: p.refund_reason ?? "" }, fetchImpl);
    let refundId: string | null = r.ok ? r.data.id : null;
    let state: "sent" | "refunded" | "retry" = r.ok ? (r.data.status === "processed" ? "refunded" : r.data.status === "failed" ? "retry" : "sent") : "retry";
    let error = r.ok ? (r.data.status === "failed" ? "Razorpay refused the refund" : null) : r.error;
    if (!r.ok && maybeAlreadyRefunded(r.error)) {
      const check = await fetchPayment(config, p.razorpay_payment_id, fetchImpl);
      if (check.ok && Number(check.data.amount_refunded ?? 0) >= Number(p.amount_paise)) { state = "refunded"; refundId = "already-refunded"; error = null; }
      else error = `${r.error} (payment shows ${check.ok ? check.data.amount_refunded ?? 0 : "?"} refunded)`;
    }
    await withTx(async (conn: PoolConnection) => {
      if (state === "retry") {
        const attempts = Number(p.refund_attempts) + 1;
        await conn.execute(
          `UPDATE event_payments SET refund_attempts = ?, last_error = ?, claim_token = NULL, claimed_at = NULL,
             status = ?, next_attempt_at = UTC_TIMESTAMP() + INTERVAL ${5 * 2 ** Math.min(attempts, 8)} MINUTE
            WHERE razorpay_payment_id = ? AND claim_token = ?`,
          [attempts, (error ?? "").slice(0, 500), attempts >= MAX_REFUND_ATTEMPTS ? "refund_failed" : "refund_pending", p.razorpay_payment_id, token],
        );
        if (attempts >= MAX_REFUND_ATTEMPTS) await audit(conn, null, "event.refund_needs_attention", "event", p.event_id, { paymentId: p.razorpay_payment_id, error });
        return;
      }
      await conn.execute(
        `UPDATE event_payments SET status = ?, razorpay_refund_id = ?, claim_token = NULL, claimed_at = NULL, last_error = NULL,
           refunded_at = IF(? = 'refunded', UTC_TIMESTAMP(), NULL) WHERE razorpay_payment_id = ? AND claim_token = ?`,
        [state === "refunded" ? "refunded" : "refund_sent", refundId, state, p.razorpay_payment_id, token],
      );
      await audit(conn, null, "event.refund_sent", "event", p.event_id, { paymentId: p.razorpay_payment_id, reason: p.refund_reason });
      await queueEventEmail(conn, {
        kind: "payment_refunded", memberId: p.member_id, eventId: p.event_id, dedupeKey: `refund:${p.razorpay_payment_id}`, confirmed: false,
        receipt: { amount: formatPrice(Number(p.amount_paise), p.currency), paymentId: p.razorpay_payment_id },
      });
    });
    if (state === "retry") {
      run.failed += 1;
      console.error("[payments] refund didn't go through; will retry", { paymentId: p.razorpay_payment_id, error });
    } else run.refunded += 1;
  }
  return run;
}

/** Refunds Razorpay accepted but hasn't finished, checked directly in case a webhook was missed. */
export async function checkSentRefunds(fetchImpl: typeof fetch = fetch): Promise<number> {
  const config = razorpayConfig();
  if (!config) return 0;
  const sent = await rows<RowDataPacket>(null,
    "SELECT razorpay_refund_id, amount_paise FROM event_payments WHERE status = 'refund_sent' AND refund_requested_at < UTC_TIMESTAMP() - INTERVAL 1 HOUR LIMIT 20");
  let finished = 0;
  for (const s of sent) {
    const r = await fetchRefund(config, s.razorpay_refund_id, fetchImpl);
    if (r.ok && (r.data.status === "processed" || r.data.status === "failed")) {
      await applyRefundStatus(s.razorpay_refund_id, r.data.status, r.data.amount);
      finished += 1;
    }
  }
  return finished;
}

/**
 * Asks Razorpay about recent orders that never settled, so a payment is applied or refunded even
 * if both the Checkout callback and the webhook were lost.
 */
export async function reconcileOrders(fetchImpl: typeof fetch = fetch): Promise<number> {
  const config = razorpayConfig();
  if (!config) return 0;
  const open = await rows<RowDataPacket>(null,
    `SELECT id, razorpay_order_id FROM event_orders
      WHERE razorpay_order_id IS NOT NULL AND status IN ('created', 'attempted', 'abandoned')
        AND created_at > UTC_TIMESTAMP() - INTERVAL ${RECONCILE_DAYS} DAY AND created_at < UTC_TIMESTAMP() - INTERVAL 5 MINUTE
        AND (reconciled_at IS NULL OR reconciled_at < UTC_TIMESTAMP() - INTERVAL 15 MINUTE)
      ORDER BY reconciled_at IS NOT NULL, reconciled_at LIMIT ${RECONCILE_BATCH}`);
  let settled = 0;
  for (const o of open) {
    const payments = await fetchOrderPayments(config, o.razorpay_order_id, fetchImpl);
    if (!payments.ok) continue;
    for (const p of payments.data) {
      if (p.status !== "captured") continue;
      const r = await settlePayment(p, fetchImpl);
      if (r.ok && (r.data === "confirmed" || r.data === "refunding")) settled += 1;
    }
    // An authorized payment Razorpay never captured is returned to the guest by Razorpay itself.
    if (!payments.data.some((p) => p.status === "authorized" || p.status === "captured")) {
      await getDb().execute("UPDATE event_orders SET status = 'created' WHERE id = ? AND status = 'attempted'", [o.id]);
    }
    await getDb().execute("UPDATE event_orders SET reconciled_at = UTC_TIMESTAMP() WHERE id = ?", [o.id]);
  }
  return settled;
}

/** Releases held seats whose time ran out, event by event, and offers them to the waitlist. For the cron. */
export async function sweepExpiredHolds(): Promise<number> {
  const events = await rows<RowDataPacket>(null, "SELECT DISTINCT event_id FROM event_registrations WHERE status = 'awaiting_payment' AND hold_expires_at <= UTC_TIMESTAMP() LIMIT 100");
  let released = 0;
  for (const e of events) {
    released += await withTx(async (conn) => {
      const [event] = await rows<RowDataPacket>(conn, "SELECT capacity, status FROM events WHERE id = ? FOR UPDATE", [e.event_id]);
      const n = await releaseExpiredHolds(conn, e.event_id);
      // promoteWaitlist does nothing once the event has started.
      if (n > 0 && event?.status === "published") await promoteWaitlist(conn, e.event_id, event.capacity === null ? null : Number(event.capacity), null);
      return n;
    });
  }
  return released;
}
