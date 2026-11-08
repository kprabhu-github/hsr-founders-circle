import { BadgeCheck, EyeOff, Handshake, UsersRound } from "lucide-react";
import FoundersPreview from "@/components/FoundersPreview";
import EmptyState from "@/components/EmptyState";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Find Founders" };

const DIRECTORY_RULES = [
  { Icon: BadgeCheck, title: "Verified members only", text: "Only signed-in, verified founders can browse the directory." },
  { Icon: EyeOff, title: "You choose what's visible", text: "Your profile shows what you choose. Phone numbers and emails are never listed." },
  { Icon: Handshake, title: "Introductions need a yes", text: "Contact details are shared only after both founders accept an introduction." },
];

export default function FoundersPage() {
  if (isPreviewMode) return <FoundersPreview />;
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">CIRCLE CONNECT</span>
          <h1>Meet people who <span>get the journey.</span></h1>
          <p>Find founders by expertise, stage and what they need — with privacy built in from the start.</p>
        </div>
        <div className="values-grid">
          {DIRECTORY_RULES.map(({ Icon, title, text }) => (
            <article key={title}><Icon size={27} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
        <EmptyState
          Icon={UsersRound}
          title="The member directory is opening soon."
          body="Join now and get verified, so you're among the first founders others can find."
          actionHref="/join"
          actionLabel="Join the Circle"
        />
      </div>
    </div>
  );
}
