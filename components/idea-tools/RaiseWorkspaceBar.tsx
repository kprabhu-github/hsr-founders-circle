"use client";

import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { isWorkspaceEmpty, parseWorkspace } from "@/lib/idea-tools/raise-workspace";
import { clearWorkspace, saveWorkspace, useRaiseWorkspace } from "./raise-store";

const MAX_IMPORT_BYTES = 64_000;

/** Tells the founder where their raise numbers live, and lets them move or wipe them. */
export default function RaiseWorkspaceBar() {
  const ws = useRaiseWorkspace();
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const empty = isWorkspaceEmpty(ws);

  function handleDownload() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(ws, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "raise-workspace.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleLoad(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setMessage("That file is too large to be a raise workspace.");
      return;
    }
    const loaded = parseWorkspace(await file.text());
    if (isWorkspaceEmpty(loaded)) {
      setMessage("That file doesn't contain a raise workspace from these tools.");
      return;
    }
    saveWorkspace(loaded);
    setMessage("Loaded. Your numbers are back in every raise tool.");
  }

  function handleClear() {
    if (!window.confirm("Clear the numbers saved in the raise tools on this browser? This can't be undone.")) return;
    clearWorkspace();
    setMessage("Cleared.");
  }

  return (
    <div className="raise-workspace-bar">
      <p>
        <strong>Saved in this browser only.</strong> The raise tools share these numbers with each other. Nothing is sent to us.
      </p>
      <div className="raise-workspace-actions">
        <button type="button" onClick={handleDownload} disabled={empty}><Download size={14} aria-hidden="true" />Download</button>
        <button type="button" onClick={() => fileInput.current?.click()}><Upload size={14} aria-hidden="true" />Load a file</button>
        <button type="button" onClick={handleClear} disabled={empty}><RotateCcw size={14} aria-hidden="true" />Clear</button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => { void handleLoad(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p className="raise-workspace-status" role="status">{message}</p>
    </div>
  );
}
