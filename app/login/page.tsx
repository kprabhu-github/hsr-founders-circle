import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { hasSession } from "@/lib/auth/session";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";
import Illustration from "@/components/Illustration";

export const metadata: Metadata = { title: "Sign in" };

// Error codes Auth.js appends as ?error= when sign-in fails.
const ERROR_MESSAGES: Record<string, string> = {
  AccessDenied: "That Google account can't be used. Please use an account with a verified email address.",
  OAuthSignin: "We couldn't start Google sign-in. Please try again.",
  OAuthCallback: "Google sign-in was cancelled or didn't complete. Please try again.",
  Callback: "We couldn't finish signing you in. Please try again in a moment.",
  Configuration: "Sign-in isn't configured correctly yet. Please contact the Circle team.",
  Default: "Something went wrong while signing in. Please try again.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeRedirectPath(params.next);

  if (await hasSession()) redirect(next);

  const errorMessage = params.error ? ERROR_MESSAGES[params.error] ?? ERROR_MESSAGES.Default : "";

  return (
    <div className="join-page">
      <div className="join-form-wrap login-wrap">
        <div className="join-intro">
          <Illustration name="wave" className="intro-art" />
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
