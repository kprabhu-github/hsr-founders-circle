# Integrations and security boundaries

## Intended services, not included in demo

- **Auth / DB**: Supabase Auth + PostgreSQL or equivalent, with RLS and a secure server layer.
- **Email**: Postmark/Resend/SES-style transactional provider plus a separate compliant bulk campaign workflow.
- **WhatsApp**: Meta WhatsApp Business Platform or an authorized BSP for permitted 1:1 messages and approved templates. The standard APIs cannot be assumed to manage historical messages/membership of large existing WhatsApp groups.
- **Maps**: Google Maps shareable links from validated venue data; Maps URLs do not automatically send messages. Prefer stored Place IDs and organizer confirmation.
- **Events**: Native event model; optional Luma API if the Circle actually owns an eligible calendar/account and leadership approves.
- **Payments**: An Indian provider (e.g. Razorpay) with verified server-side webhook signatures, idempotency, refunds and proper invoicing.
- **AI**: a secure server-only LLM integration for copy and summarization, optional image generation. Human approval required before publishing or sending.
- **Media**: private/public object storage with explicit album permissions, upload validation, signed URLs and takedown controls.

## Credential handling

- No API keys checked into Git or sent to the browser.
- Use `.env.local` for local development and managed secrets for deployment.
- Different provider/API credentials for development/staging/production.
- OAuth token storage restricted server-side, with revocation and least privilege.

## Threat model highlights

- Unauthorized member-claim using only phone/email string -> require OTP and verified ownership.
- Duplicate account claims -> deterministic normalization + manual collision resolution.
- Public directory exposing phone numbers -> visibility rules + only mutually accepted introductions.
- Sponsor scraping member lists -> separate sponsor view with no direct access to sensitive profiles.
- Admin access across chapters -> every query scoped by chapter AND role; server-side checks.
- Fake membership after failed payment -> webhook-verified subscriptions only.
- Misleading AI communications -> draft approval before publication, audit trails and source validation.
- Mass unsolicited WhatsApp/email -> explicit per-channel opt-in and opt-out management.
- Event and participant photos -> opt-in/review, takedown and limited access for private events.
- AI meeting notes -> permissioned recording and human review; access restricted to relevant participants.

## Proposed system events

`member.applied`, `member.contact_verified`, `member.claim_requested`, `member.verified`, `member.plan_changed`, `event.published`, `event.registered`, `event.checked_in`, `event.recap_approved`, `introduction.requested`, `introduction.accepted`, `campaign.approved`, `campaign.sent`, `sponsor.contract_signed`.

Consume webhooks idempotently using a provider event id + tenant/chapter context where appropriate.
