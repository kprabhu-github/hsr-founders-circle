"use client";

import { useState, useTransition } from "react";
import { unsubscribeAction } from "@/app/email/unsubscribe/actions";

export default function UnsubscribeButton({ token }: { token: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  if (result?.ok) return <p className="cc-banner" role="status">{result.message}</p>;
  return (
    <>
      <button type="button" className="button button-red" disabled={pending} onClick={() => start(async () => {
        try { setResult(await unsubscribeAction(token)); } catch { setResult({ ok: false, message: "Something went wrong. Please try again." }); }
      })}>Yes, stop these emails</button>
      {result && !result.ok && <p className="form-error" role="alert">{result.message}</p>}
    </>
  );
}
