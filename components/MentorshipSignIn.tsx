import { LockKeyhole } from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";

/** Shown instead of a mentorship form to signed-out visitors. */
export default function MentorshipSignIn({ next, action }: { next: string; action: string }) {
  return (
    <div className="form-paper mentor-signin">
      <span className="trust-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
      <h3>Sign in to {action}</h3>
      <p className="form-subtitle">Mentorship is for Circle members, so organizers know who they&rsquo;re talking to. Joining is free and takes a few seconds.</p>
      <GoogleSignInButton next={next} />
    </div>
  );
}
