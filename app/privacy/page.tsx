import type { Metadata } from "next";
import Link from "next/link";
import { contact, hasContact } from "@/lib/community";
import Illustration from "@/components/Illustration";
import { isMemberAiEnabled } from "@/lib/circle-connect/ai-notes";

export const metadata: Metadata = { title: "Privacy & your data" };

// Rendered per request so the AI section always matches the server's AI_MEMBER_DATA_ENABLED setting.
export const dynamic = "force-dynamic";

// Plain-language description of what the site actually does with personal data today.
// Keep it accurate as features ship. A full legal privacy notice (DPDP Act 2023, including
// a grievance contact) should be reviewed by counsel before public launch.

export default function PrivacyPage() {
  return (
    <div className="page-shell">
      <div className="container privacy-page">
        <Illustration name="shield" className="intro-art" />
        <span className="eyebrow"><span className="short-red-line" />PRIVACY &amp; YOUR DATA</span>
        <h1 className="display-title">Your information, <em>handled with care.</em></h1>
        <p className="privacy-lede">
          This page explains, in plain words, what Founder Circle collects, why, and what you can ask us to do with it.
        </p>

        <section>
          <h2>What we collect when you sign in</h2>
          <p>
            You sign in with Google. Google shares your <strong>name</strong>, <strong>email address</strong> and{" "}
            <strong>profile photo</strong> with us, plus an account ID that lets us recognise you next time. We never see or
            store your Google password.
          </p>
        </section>

        <section>
          <h2>Why we use it</h2>
          <ul>
            <li>To create your member account and show your name in your member workspace.</li>
            <li>To let organizers review membership and founder verification.</li>
            <li>To keep the community safe, for example by pausing an account that breaks community rules.</li>
          </ul>
        </section>

        <section>
          <h2>What we don&rsquo;t do</h2>
          <ul>
            <li>We don&rsquo;t sell your information or give member lists to sponsors or partners.</li>
            <li>We don&rsquo;t show your phone number or email publicly.</li>
            <li>We don&rsquo;t add you to email or WhatsApp updates unless you choose to receive them.</li>
          </ul>
        </section>

        <section>
          <h2>AI features</h2>
          <p>
            The site assistant at <Link href="/ask">Ask Founder Circle</Link> and the AI founder tools send the text you type to
            Anthropic&rsquo;s Claude to produce an answer. We don&rsquo;t store those questions or answers, and the assistant only
            reads public pages of this site, never member records.
          </p>
          <p>
            {isMemberAiEnabled()
              ? "When Circle Connect organizers ask for AI notes on possible introductions, the founder's brief and each opted-in helper's note are sent to Claude. Member names, emails, links and phone numbers are removed first; other details you type in those notes are sent as written. The notes help an organizer decide; they are not saved or shown to members."
              : "Circle Connect does not send member information to an AI service."}
          </p>
        </section>

        <section>
          <h2>Where it&rsquo;s stored</h2>
          <p>
            Member accounts are stored in a database on our hosting provider (Hostinger). Sign-in uses an encrypted session
            cookie that expires after 30 days.
          </p>
        </section>

        <section>
          <h2>Your choices</h2>
          <p>
            You can ask us to show you the information we hold about you, correct it, or delete your account.
            {hasContact() && contact.email ? (
              <> Email <a href={`mailto:${contact.email}`}>{contact.email}</a> and we&rsquo;ll respond.</>
            ) : (
              <> Ask any Circle organizer and we&rsquo;ll take care of it.</>
            )}
          </p>
        </section>

        <p className="form-subtitle">
          Last updated 9 November 2026. <Link href="/" className="inline-link">Back to the homepage</Link>
        </p>
      </div>
    </div>
  );
}
