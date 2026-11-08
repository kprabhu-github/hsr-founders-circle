import Link from "next/link";
import { ArrowUpRight, HeartHandshake, ShieldCheck, UsersRound } from "lucide-react";
import { OrganizersSection } from "@/components/TrustSections";
import { communityPhotos, organizers } from "@/lib/community";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "About the Circle" };

const VALUES = [
  { Icon: UsersRound, title: "Belonging", text: "A welcoming network, with a separate verification process for founder credentials." },
  { Icon: HeartHandshake, title: "Reciprocity", text: "We celebrate practical help, thoughtful introductions and shared experience." },
  { Icon: ShieldCheck, title: "Trust", text: "Privacy, permission, consent and quality matter more than raw member counts." },
];

export default function AboutPage() {
  const storyPhoto = communityPhotos[0];
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">OUR STORY</span>
          <h1>Built for founders.<br /><span>Built around trust.</span></h1>
          <p>HSR Founders Circle is a Bengaluru-rooted community growing toward an India-wide network of 10,000 verified, engaged founders.</p>
        </div>
        <div className="about-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {storyPhoto ? <img src={storyPhoto.src} alt={storyPhoto.alt} /> : <img src="/assets/founder-roundtable.webp" alt="Illustrative roundtable with Indian founders" />}
          <div>
            <span className="eyebrow">THE THINKING BEHIND THE CIRCLE</span>
            <h2>Conversations that help builders move forward.</h2>
            <p>We&rsquo;re turning a WhatsApp-first founder community into a structured digital home for meaningful relationships, peer learning, events, mentorship and shared opportunities.</p>
            <p>We believe communities are valuable when founders can give help and receive it.</p>
          </div>
        </div>
        <div className="values-grid">
          {VALUES.map(({ Icon, title, text }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </div>

      {organizers.length > 0 && <OrganizersSection />}

      <div className="container">
        <div className="organizers-placeholder">
          <div>
            <span className="eyebrow">{organizers.length > 0 ? "GET INVOLVED" : "MEET THE ORGANIZERS"}</span>
            <h2>{organizers.length > 0 ? "Help build the Circle with us." : "The people behind the Circle."}</h2>
            <p>
              {isPreviewMode && organizers.length === 0
                ? "Preview: leadership-approved names, roles, bios and photographs go in lib/community.ts. We have deliberately not invented founders or committee members."
                : "The Circle is run by founders who volunteer their time. If you'd like to host a gathering, mentor or help organize, we'd love to hear from you."}
            </p>
          </div>
          <Link href="/join" className="button button-red">Get involved <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  );
}
