"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { JourneyStageSlug } from "@/lib/journey/stages";
import { EMPTY_PROGRESS, parseProgress, type JourneyProgress } from "@/lib/journey/progress";

export type { JourneyProgress };

// Browser-only progress for the Founder Journey: the stage a visitor picked and the checklist
// items they've ticked. Saved in this browser only (Phase 2 moves it to the member's account).
// localStorage can be missing or throw, so an in-memory copy is the source of truth for the tab.

const STORAGE_KEY = "founder-circle:journey";
const CHANGE_EVENT = "founder-journey-change";

let memory: string | null | undefined; // undefined = not read yet
let cachedRaw: string | null | undefined;
let cachedValue: JourneyProgress = EMPTY_PROGRESS;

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

function write(next: JourneyProgress): void {
  memory = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, memory);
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

function getSnapshot(): JourneyProgress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parseProgress(raw);
  }
  return cachedValue;
}

const getServerSnapshot = () => EMPTY_PROGRESS;

export function useJourneyProgress() {
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleItem = useCallback((id: string) => {
    const current = getSnapshot();
    const done = current.done.includes(id) ? current.done.filter((d) => d !== id) : [...current.done, id];
    write({ ...current, done });
  }, []);

  const setStage = useCallback((stage: JourneyStageSlug | null) => {
    write({ ...getSnapshot(), stage });
  }, []);

  return { progress, toggleItem, setStage };
}
