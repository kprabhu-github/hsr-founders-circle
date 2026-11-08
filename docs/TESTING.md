# QA checklist

## Automated checks

```bash
npm install
npm run typecheck
npm run lint
npm run build
npm run start
```

## Visual checks

- Desktop: 1440×900 and 1280×800; tablet: 768×1024; mobile: 390×844 and 360×800.
- Original red logo, DM Sans, no clipped navigation or cards, consistent Lucide icons.
- All links route to an existing page, header menus work, keyboard focus visible, mobile menu closes on navigation.
- Carousel arrows/dots, swipe, pause on hover/focus and reduced-motion setting.
- Gallery filter, lightbox, Escape key, close controls and alt text.
- Testimonials rotate and clearly show placeholder disclosure.
- Forms handle required fields, back/forward steps, new vs existing flows, separate consent and demo-only completion.
- Ask & Offer demo does not leak/store user input remotely; introductions are preview only.
- Admin demo actions cannot be mistaken for live approvals/messages or financial actions.
- All concept event dates/venues and imaginary statistics clearly labeled.

## Production test plans (after backend)

- New member signup: verify email/OTP, duplicate handling, wrong code, repeated attempts, validation, consent revocation.
- Existing member claim: normal match, no match, multiple matches, malicious claim, admin escalation.
- RLS role matrix for member/admin/super-admin/mentor/sponsor across multiple chapters.
- Founder verification does not change automatically with Premium payment.
- Event registration: sold out, waitlist, cancellation, duplicate RSVP, check-in misuse, venue updates.
- Messaging: opt-in, approved templates, unsubscribe, throttling, failed delivery, 24-hour reply window.
- Payment: webhook verification, duplicate event id, refund, plan expiry, failed renewal, reconciliation.
- Media: file type validation, permissions, deletion/takedown and private albums.
- Confirm member data can be corrected/exported/deleted according to approved policy.
