import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { getCurrentMember } from "@/lib/auth/session";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";

export const metadata: Metadata = { title: "Sign in" };

const ERROR_MESSAGES: Record<string, string> = {
  provider: "Google sign-in was cancelled or refused. Please try again.",
  missing_code: "The sign-in link was incomplete. Please start again.",
  exchange: "Your sign-in link expired or was already used. Please start again.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeRedirectPath(params.next);

  if (await getCurrentMember()) redirect(next);

  const errorMessage = params.error ? ERROR_MESSAGES[params.error] ?? ERROR_MESSAGES.exchange : "";

  return (
    <div className="join-page">
      <div className="join-form-wrap login-wrap">
        <div className="join-intro">
          <span className="eyebrow"><span className="short-red-line" />Member sign in</span>
          <h1 className="display-title">Welcome back to <em>the Circle.</em></h1>
          <p className="form-subtitle">Sign in to open your member workspace.</p>
        </div>
        <div className="form-paper">
          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <GoogleSignInButton next={next} />
          <div className="notice-box">
            <LockKeyhole size={16} aria-hidden="true" />
            <span>
              Signing in creates your account in <strong>application</strong> status. It does not make you a verified
              founder or a Premium member — those are reviewed separately by the Circle team.
            </span>
          </div>
          <p className="form-subtitle login-foot">
            New here? <Link href="/join" className="inline-link">Apply to join the Circle</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
