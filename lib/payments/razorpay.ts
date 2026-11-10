// Razorpay over HTTPS (no SDK): orders, payment lookup, refunds, and signature checks.
// Signatures are compared in constant time. Amounts are always in paise.
import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.razorpay.com/v1";
const TIMEOUT_MS = 15_000;

export interface RazorpayConfig { keyId: string; keySecret: string; webhookSecret: string }

/** Payments are on only when all three secrets are set. */
export function razorpayConfig(env: Record<string, string | undefined> = process.env): RazorpayConfig | null {
  const keyId = env.RAZORPAY_KEY_ID?.trim();
  const keySecret = env.RAZORPAY_KEY_SECRET?.trim();
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET?.trim();
  return keyId && keySecret && webhookSecret ? { keyId, keySecret, webhookSecret } : null;
}

export function isPaymentsConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return razorpayConfig(env) !== null;
}

/** Test keys start with rzp_test_; the pages say so, so nobody mistakes a test payment for a real one. */
export function isTestMode(config: RazorpayConfig | null): boolean {
  return Boolean(config?.keyId.startsWith("rzp_test_"));
}

function hmacHex(secret: string, message: string): string {
  return createHmac("sha256", secret).update(message).digest("hex");
}

function sameHex(expected: string, given: unknown): boolean {
  if (typeof given !== "string" || !/^[0-9a-f]+$/i.test(given)) return false;
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(given, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Checkout's success signature: HMAC-SHA256(our stored order id + "|" + payment id, key secret). */
export function checkoutSignatureValid(orderId: string, paymentId: string, signature: unknown, keySecret: string): boolean {
  return sameHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

/** Webhook signature: HMAC-SHA256 of the raw, unparsed body with the webhook secret. */
export function webhookSignatureValid(rawBody: string, signature: unknown, webhookSecret: string): boolean {
  return sameHex(hmacHex(webhookSecret, rawBody), signature);
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

async function call<T>(config: RazorpayConfig, method: "GET" | "POST", path: string, body: unknown, fetchImpl: typeof fetch): Promise<ApiResult<T>> {
  try {
    const res = await fetchImpl(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64")}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: { description?: string; code?: string } };
    if (res.ok) return { ok: true, data };
    return { ok: false, status: res.status, error: `${res.status} ${data.error?.code ?? ""} ${data.error?.description ?? ""}`.trim().slice(0, 500) };
  } catch (error) {
    return { ok: false, status: 0, error: error instanceof Error ? error.message.slice(0, 500) : "network error" };
  }
}

export interface RzpOrder { id: string; amount: number; currency: string; receipt: string; status: "created" | "attempted" | "paid" }
export interface RzpPayment { id: string; order_id: string | null; amount: number; currency: string; status: "created" | "authorized" | "captured" | "refunded" | "failed"; amount_refunded?: number }
export interface RzpRefund { id: string; payment_id: string; amount: number; status: "pending" | "processed" | "failed" }

export function createOrder(config: RazorpayConfig, input: { amount: number; currency: string; receipt: string; notes: Record<string, string> }, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpOrder>> {
  return call<RzpOrder>(config, "POST", "/orders", input, fetchImpl);
}

export function fetchPayment(config: RazorpayConfig, paymentId: string, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpPayment>> {
  if (!/^pay_[A-Za-z0-9]{6,30}$/.test(paymentId)) return Promise.resolve({ ok: false, status: 400, error: "not a payment id" });
  return call<RzpPayment>(config, "GET", `/payments/${paymentId}`, null, fetchImpl);
}

const ORDER_ID = /^order_[A-Za-z0-9]{6,30}$/;
const REFUND_ID = /^rfnd_[A-Za-z0-9]{6,30}$/;

export function fetchOrder(config: RazorpayConfig, orderId: string, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpOrder>> {
  if (!ORDER_ID.test(orderId)) return Promise.resolve({ ok: false, status: 400, error: "not an order id" });
  return call<RzpOrder>(config, "GET", `/orders/${orderId}`, null, fetchImpl);
}

/** Every payment attempt on an order, for reconciling payments whose callback and webhook were both missed. */
export async function fetchOrderPayments(config: RazorpayConfig, orderId: string, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpPayment[]>> {
  if (!ORDER_ID.test(orderId)) return { ok: false, status: 400, error: "not an order id" };
  const r = await call<{ items?: RzpPayment[] }>(config, "GET", `/orders/${orderId}/payments`, null, fetchImpl);
  return r.ok ? { ok: true, data: r.data.items ?? [] } : r;
}

export function fetchRefund(config: RazorpayConfig, refundId: string, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpRefund>> {
  if (!REFUND_ID.test(refundId)) return Promise.resolve({ ok: false, status: 400, error: "not a refund id" });
  return call<RzpRefund>(config, "GET", `/refunds/${refundId}`, null, fetchImpl);
}

/** Full refund. The receipt makes a repeat request a rejected duplicate, never a second refund. */
export function refundPayment(config: RazorpayConfig, paymentId: string, receipt: string, notes: Record<string, string>, fetchImpl: typeof fetch = fetch): Promise<ApiResult<RzpRefund>> {
  return call<RzpRefund>(config, "POST", `/payments/${paymentId}/refund`, { speed: "normal", receipt, notes }, fetchImpl);
}

/**
 * Razorpay says a refund for this payment may already exist. Never taken as proof on its own:
 * the caller fetches the payment and checks the whole amount was refunded.
 */
export function maybeAlreadyRefunded(error: string): boolean {
  return /fully refunded already|duplicate receipt|refund amount .* greater/i.test(error);
}

/** "₹2,999" or "₹2,999.50" */
export function formatPrice(paise: number, currency = "INR"): string {
  const rupees = paise / 100;
  const symbol = currency === "INR" ? "₹" : `${currency} `;
  return `${symbol}${rupees.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2, maximumFractionDigits: 2 })}`;
}
