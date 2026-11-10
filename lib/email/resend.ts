// Sends one email through Resend's HTTPS API (POST /emails). No SDK: one request with a timeout.
// The outbox's dedupe key is sent as Idempotency-Key, so a retry after a crash can't send twice.

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

export interface OutgoingEmail {
  idempotencyKey: string;
  from: string;
  replyTo?: string | null;
  to: string;
  subject: string;
  text: string;
  html: string;
  ics?: { filename: string; content: string } | null;
  listUnsubscribe?: string | null;
}

export type SendResult =
  | { ok: true; providerId: string }
  /** permanent: retrying won't help (bad address, rejected content); rateLimited: slow down; otherwise try again later. */
  | { ok: false; permanent: boolean; rateLimited?: boolean; error: string };

export function emailConfig(env: Record<string, string | undefined> = process.env): { apiKey: string; from: string; replyTo: string | null } | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from, replyTo: env.EMAIL_REPLY_TO?.trim() || null };
}

export function isEmailConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return emailConfig(env) !== null;
}

/** The JSON body Resend expects. Exported for tests. */
export function resendPayload(msg: OutgoingEmail): Record<string, unknown> {
  const headers: Record<string, string> = {};
  if (msg.listUnsubscribe) {
    headers["List-Unsubscribe"] = `<${msg.listUnsubscribe}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  return {
    from: msg.from,
    to: [msg.to],
    subject: msg.subject,
    text: msg.text,
    html: msg.html,
    ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
    ...(Object.keys(headers).length ? { headers } : {}),
    ...(msg.ics ? { attachments: [{ filename: msg.ics.filename, content: Buffer.from(msg.ics.content, "utf8").toString("base64") }] } : {}),
  };
}

export async function sendViaResend(msg: OutgoingEmail, apiKey: string, fetchImpl: typeof fetch = fetch): Promise<SendResult> {
  try {
    const res = await fetchImpl(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": msg.idempotencyKey.slice(0, 256) },
      body: JSON.stringify(resendPayload(msg)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
    if (res.ok && data.id) return { ok: true, providerId: data.id };
    const error = `${res.status} ${data.name ?? ""} ${data.message ?? ""}`.trim().slice(0, 500);
    // 400 and 422 mean this message itself was rejected (e.g. a bad address): don't retry it.
    // Anything else (an invalid key, an unverified domain, rate limits, outages) is a setup or
    // service problem, so the message waits and is retried with backoff.
    return { ok: false, permanent: res.status === 400 || res.status === 422, rateLimited: res.status === 429, error };
  } catch (error) {
    return { ok: false, permanent: false, error: error instanceof Error ? error.message.slice(0, 500) : "network error" };
  }
}
