"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

interface SignOutButtonProps {
  className?: string;
  showIcon?: boolean;
}

/** Auth.js sign-out (POST with its CSRF token), then back to the homepage. */
export default function SignOutButton({ className = "account-signout", showIcon = true }: SignOutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleClick() {
    setIsSigningOut(true);
    try {
      await signOut({ callbackUrl: "/" });
    } catch (err) {
      console.error("[auth] sign-out failed", err);
      setIsSigningOut(false);
    }
  }

  return (
    <button type="button" className={className} onClick={handleClick} disabled={isSigningOut} aria-busy={isSigningOut}>
      {showIcon && <LogOut size={15} aria-hidden="true" />}
      {isSigningOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
