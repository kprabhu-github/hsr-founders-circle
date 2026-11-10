import { redirect } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import JoinForm from "@/components/JoinForm";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { hasSession } from "@/lib/auth/session";
import { isPreviewMode } from "@/lib/preview";
import Illustration from "@/components/Illustration";

export const metadata = { title: "Join the Circle" };

const NEXT_STEPS = [
  { title: "Create your account", body: "Continue with Google. It takes a few seconds and there's no password to remember." },
  { title: "An organizer reviews it", body: "A real person from the Circle looks at every new member — no bots, no automatic approvals." },
  { title: "Get verified, for free", body: "Founders can be verified by organizers. It never depends on a paid plan." },
];

export default async function JoinPage() {
  // The multi-step form is a design prototype that saves nothing, so it stays preview-only.
  if (isPreviewMode) return <div className="join-page"><JoinForm /></div>;
  if (await hasSession()) redirect("/member");

  return (
    <div className="join-page">
      <div className="join-form-wrap login-wrap">
        <div className="join-intro">
          <Illustration name="conversation" className="intro-art" />
          <span className="eyebrow"><span className="short-red-line" />JOIN THE CIRCLE</span>
          <h1 className="display-title">Find your people in <em>the Circle.</em></h1>
          <p className="form-subtitle">Free to join. Built for founders in Bengaluru and beyond.</p>
        </div>
        <div className="form-paper">
          <GoogleSignInButton next="/member" />
          <ol className="join-steps">
            {NEXT_STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="join-step-number" aria-hidden="true">{i + 1}</span>
                <span><strong>{step.title}</strong><small>{step.body}</small></span>
              </li>
            ))}
          </ol>
          <div className="notice-box">
            <LockKeyhole size={16} aria-hidden="true" />
            <span>We only receive your name, email and profile photo from Google. Your contact details are never shown publicly. <Link href="/privacy" className="inline-link">How we handle your data</Link></span>
          </div>
          <p className="form-subtitle login-foot">
            Already in the Founders Circle WhatsApp community? Join here the same way. Already a member? <Link href="/login" className="inline-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
