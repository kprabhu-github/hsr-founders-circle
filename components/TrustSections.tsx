import Link from "next/link";
import { ArrowUpRight, BadgeCheck, BellOff, KeyRound, Linkedin, LockKeyhole, Quote, ShieldCheck, UserRoundCheck, UserRoundPlus } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { communityPhotos, communityStats, memberVoices, organizers } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

// Commitments the platform is built around (see CLAUDE.md product decisions).
// Keep every line true: change the copy if a policy changes.
const SAFETY_PROMISES = [
  {
    Icon: LockKeyhole,
    title: "Your number stays private",
    body: "Phone numbers and emails are never shown publicly. Contact details are shared only after both founders accept an introduction.",
  },
  {
    Icon: BadgeCheck,
    title: "Verified by people, not payment",
    body: "Circle organizers review every founder verification. It's free, and no plan or payment can buy a verified badge.",
  },
  {
    Icon: KeyRound,
    title: "No password to leak",
    body: "You sign in with Google, so we never see or store a password for your account.",
  },
  {
    Icon: BellOff,
    title: "Messages only if you say yes",
    body: "Email and WhatsApp updates are separate choices. You can switch either off at any time.",
  },
];

const VERIFICATION_STEPS = [
  { Icon: UserRoundPlus, title: "Sign in with Google", body: "Your account starts with your Google-verified email." },
  { Icon: ShieldCheck, title: "Share your company details", body: "An organizer asks for your role and company website or LinkedIn, to confirm you're building something." },
  { Icon: UserRoundCheck, title: "An organizer reviews it", body: "A real person from the Circle checks the details — no bots, no automatic approvals." },
  { Icon: BadgeCheck, title: "You're a verified founder", body: "Your profile shows the verified badge. It stays free and can be reviewed if details change." },
];

export function TrustSection() {
  return (
    <section className="section-pad trust-section" id="trust" aria-labelledby="trust-heading">
      <div className="container">
        <Reveal>
          <div className="split-section-heading">
            <SectionHeading eyebrow="TRUST & SAFETY">
              <span id="trust-heading">A community you can <span className="text-red">trust.</span></span>
            </SectionHeading>
            <Link href="/privacy" className="inline-link">How we handle your data <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </Reveal>
        <div className="trust-grid">
          {SAFETY_PROMISES.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 60}>
              <article className="trust-card">
                <span className="trust-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="verify-panel glow-surface" aria-labelledby="verify-heading">
            <div className="verify-intro">
              <span className="eyebrow">FOUNDER VERIFICATION</span>
              <h3 id="verify-heading">How a founder gets verified</h3>
              <p>Verification tells other members you&rsquo;re genuinely building a company. It&rsquo;s separate from membership plans and always free.</p>
            </div>
            <ol className="verify-steps">
              {VERIFICATION_STEPS.map(({ Icon, title, body }, i) => (
                <li key={title}>
                  <span className="verify-step-number" aria-hidden="true">{i + 1}</span>
                  <Icon size={20} aria-hidden="true" />
                  <strong>{title}</strong>
                  <span>{body}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Organizer faces and names: the strongest trust signal. Hidden until real entries exist. */
export function OrganizersSection() {
  if (organizers.length === 0 && !isPreviewMode) return null;

  return (
    <section className="section-pad organizers-section" id="organizers" aria-labelledby="organizers-heading">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="THE PEOPLE BEHIND THE CIRCLE" description="Founders who give their time to bring the community together.">
            <span id="organizers-heading">Meet the <span className="text-red">organizers.</span></span>
          </SectionHeading>
        </Reveal>
        {organizers.length > 0 ? (
          <div className="organizer-grid">
            {organizers.map((person, i) => (
              <Reveal key={person.name} delay={i * 60}>
                <article className="organizer-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={person.photo} alt={`Portrait of ${person.name}`} loading="lazy" width={400} height={400} />
                  <div>
                    <h3>{person.name}</h3>
                    <span className="organizer-role">{person.role}</span>
                    <p>{person.bio}</p>
                    {person.linkedinUrl && (
                      <a href={person.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-link">
                        <Linkedin size={15} aria-hidden="true" /> LinkedIn<span className="visually-hidden"> profile of {person.name}</span>
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="organizer-grid" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <div className="organizer-card organizer-slot" key={n}>
                <span className="organizer-slot-photo"><UserRoundPlus size={40} strokeWidth={1.4} /></span>
                <div>
                  <strong>Organizer {n}</strong>
                  <small>Preview only — add real organizers in lib/community.ts</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Approved member quotes with real names. Returns null when there are none. */
export function MemberVoicesSection() {
  if (memberVoices.length === 0) return null;
  return (
    <section className="section-pad member-voices-section" aria-labelledby="voices-heading">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="MEMBER VOICES">
            <span id="voices-heading">In their <span className="text-red">own words.</span></span>
          </SectionHeading>
        </Reveal>
        <div className="voice-grid">
          {memberVoices.map((voice, i) => (
            <Reveal key={`${voice.name}-${i}`} delay={i * 60}>
              <figure className="voice-card">
                <Quote size={26} aria-hidden="true" className="text-red" />
                <blockquote>&ldquo;{voice.quote}&rdquo;</blockquote>
                <figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {voice.photo && <img src={voice.photo} alt="" width={44} height={44} loading="lazy" />}
                  <span><strong>{voice.name}</strong><small>{voice.company}</small></span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Real photos from Circle gatherings. Returns null when there are none. */
export function CommunityPhotosSection() {
  if (communityPhotos.length === 0) return null;
  return (
    <section className="section-pad real-photos-section" aria-labelledby="photos-heading">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="FROM OUR GATHERINGS">
            <span id="photos-heading">The Circle, <span className="text-red">in person.</span></span>
          </SectionHeading>
        </Reveal>
        <div className="real-photo-grid">
          {communityPhotos.slice(0, 6).map((photo) => (
            <figure key={photo.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} loading="lazy" />
              {photo.caption && <figcaption>{photo.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Real numbers for the hero. Returns null when there are none. */
export function CommunityStats() {
  if (communityStats.length === 0) return null;
  return (
    <dl className="community-stats">
      {communityStats.slice(0, 3).map((stat) => (
        <div key={stat.label}>
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
