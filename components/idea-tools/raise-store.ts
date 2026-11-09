"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { parseWorkspace, withSection, type RaiseWorkspace, type WorkspaceSection } from "@/lib/idea-tools/raise-workspace";

// Browser-only storage for the raise workspace. localStorage can be missing or throw
// (private windows, blocked storage), so an in-memory copy is the source of truth for this
// tab and storage is a best-effort mirror.

const STORAGE_KEY = "blr-founders:raise-workspace";
const CHANGE_EVENT = "raise-workspace-change";

let memory: string | null | undefined; // undefined = not read from storage yet

function readRaw(): string | null {
  if (memory === undefined) {
    try {
      memory = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      memory = null;
    }
  }
  return memory;
}

function writeRaw(text: string | null): void {
  memory = text;
  try {
    if (text === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, text);
  } catch {
    // Storage unavailable: the in-memory copy still works for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    memory = e.newValue; // another tab changed it
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const serverSnapshot = () => null;

export function saveWorkspace(ws: RaiseWorkspace): void {
  writeRaw(JSON.stringify(ws));
}

export function clearWorkspace(): void {
  writeRaw(null);
}

/** The whole workspace, re-rendering when any tool (or another tab) changes it. */
export function useRaiseWorkspace(): RaiseWorkspace {
  const raw = useSyncExternalStore(subscribe, readRaw, serverSnapshot);
  return useMemo(() => parseWorkspace(raw), [raw]);
}

type SectionValue<S extends WorkspaceSection> = RaiseWorkspace[S];
type SectionUpdate<S extends WorkspaceSection> = SectionValue<S> | ((prev: SectionValue<S>) => SectionValue<S>);

/**
 * One section plus a setter. The setter reads the latest saved copy, not the one from this
 * render, so quick successive edits never overwrite each other, and it never mutates.
 */
export function useWorkspaceSection<S extends WorkspaceSection>(section: S): [SectionValue<S>, (update: SectionUpdate<S>) => void] {
  const ws = useRaiseWorkspace();
  const set = useCallback((update: SectionUpdate<S>) => {
    const latest = parseWorkspace(readRaw());
    const next = typeof update === "function" ? (update as (prev: SectionValue<S>) => SectionValue<S>)(latest[section]) : update;
    saveWorkspace(withSection(latest, section, next));
  }, [section]);
  return [ws[section], set];
}

/** Text fields backed by the workspace: `field("cashToday")` gives a value and onChange pair. */
export function useWorkspaceFields(section: "model" | "dilution" | "profile" | "brief", defaults: Readonly<Record<string, string>>) {
  const [values, setValues] = useWorkspaceSection(section);
  const get = (key: string): string => values[key] ?? defaults[key] ?? "";
  const field = (key: string) => ({ value: get(key), onChange: (v: string) => setValues((prev) => ({ ...prev, [key]: v })) });
  return { get, field };
}
