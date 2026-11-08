import type { Metadata } from "next";
import { CircleSlash } from "lucide-react";

export const metadata: Metadata = { title: "Account unavailable" };

export default function AccountUnavailablePage() {
  return (
    <div className="join-page">
      <div className="join-form-wrap">
        <div className="form-paper access-denied">
          <CircleSlash size={28} aria-hidden="true" />
          <h1>Your account isn&rsquo;t available</h1>
          <p className="form-subtitle">
            This membership is suspended or closed, or it couldn&rsquo;t be set up. Please contact the HSR Founders
            Circle team if you think this is a mistake.
          </p>
          <form action="/auth/signout" method="post">
            <button type="submit" className="button button-red">Sign out</button>
          </form>
        </div>
      </div>
    </div>
  );
}
