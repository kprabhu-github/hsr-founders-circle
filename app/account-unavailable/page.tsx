import type { Metadata } from "next";
import SignOutButton from "@/components/SignOutButton";
import Illustration from "@/components/Illustration";

export const metadata: Metadata = { title: "Account unavailable" };

export default function AccountUnavailablePage() {
  return (
    <div className="join-page">
      <div className="join-form-wrap">
        <div className="form-paper access-denied">
          <Illustration name="shield" className="intro-art" />
          <h1>Your account isn&rsquo;t available</h1>
          <p className="form-subtitle">
            This membership is suspended or closed, or it couldn&rsquo;t be set up. Please contact the Founders Circle
            team if you think this is a mistake.
          </p>
          <SignOutButton className="button button-red" showIcon={false} />
        </div>
      </div>
    </div>
  );
}
