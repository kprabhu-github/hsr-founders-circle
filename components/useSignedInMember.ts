"use client";
import { useEffect, useState } from "react";
import type { MeResponse } from "@/app/api/me/route";

/**
 * Who is signed in, for the header greeting. Starts as "signed out" so pages render
 * identically on the server, then updates after a tiny no-store request.
 * Re-checks when the route changes (e.g. after signing in or out).
 */
export function useSignedInMember(pathname: string): MeResponse {
  const [me, setMe] = useState<MeResponse>({ signedIn: false });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/me", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<MeResponse>) : { signedIn: false }))
      .then(setMe)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        console.error("[header] could not check sign-in status", error);
      });
    return () => controller.abort();
  }, [pathname]);

  return me;
}
