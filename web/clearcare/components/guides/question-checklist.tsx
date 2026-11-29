"use client";

// components/guides/question-checklist.tsx
// The Long-Term Care Checklist's questions as a checklist (CCARE-325): a box beside each question to tick once it is
// answered, how many of a stage's questions are ticked, and a button to clear them all. The ticks
// are kept in localStorage, so they survive a reload, and another tab's change shows up here too,
// as compare-store.ts does for the homes to compare. Each tick is kept by the question's words, so
// one reworded later starts unticked. Until the page has loaded the boxes are unticked.
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "questions-checklist";

const listeners = new Set<() => void>();
// Used when storage is blocked, so the ticks still work until the page reloads.
let memory: string | null = null;
// The last set read, kept while the stored text is the same: useSyncExternalStore needs the same
// object back each time nothing has changed.
let cachedRaw: string | null | undefined;
let cached: ReadonlySet<string> = new Set();
const EMPTY: ReadonlySet<string> = new Set();

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return memory;
  }
}

function parse(raw: string | null): ReadonlySet<string> {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
  } catch {
    return new Set();
  }
}

function snapshot() {
  const raw = read();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function subscribe(listener: () => void) {
  // "storage" fires when another tab changes the ticks; key is null when storage is cleared.
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) listener();
  };
  listeners.add(listener);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}

function write(ticked: ReadonlySet<string>) {
  const raw = JSON.stringify([...ticked]);
  memory = raw;
  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Storage is blocked or full: the ticks live in memory until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

function useTicked() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

function setTicked(question: string, ticked: boolean) {
  const next = new Set(snapshot());
  if (ticked) next.add(question);
  else next.delete(question);
  write(next);
}

// The box beside a question, ticked in its step's colour (--step, set by the step around it). A
// label round it gives it a 44px target (WCAG 2.5.5).
export function ChecklistBox({ question }: { question: string }) {
  const ticked = useTicked().has(question);
  return (
    <label className="grid min-h-11 min-w-11 shrink-0 cursor-pointer place-items-center">
      <input
        type="checkbox"
        checked={ticked}
        onChange={(event) => setTicked(question, event.target.checked)}
        aria-label={`Done: ${question}`}
        className="size-5 cursor-pointer accent-(--step)"
      />
    </label>
  );
}

// How many of a stage's questions are ticked, beside its heading.
export function StageProgress({ questions }: { questions: readonly string[] }) {
  const ticked = useTicked();
  const done = questions.filter((question) => ticked.has(question)).length;
  const all = done === questions.length;
  return (
    <span
      className={`ml-auto shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
        all ? "bg-success text-on-success" : "bg-surface-muted text-ink-muted"
      }`}
    >
      {all && <span aria-hidden>✓ </span>}
      {done} of {questions.length} done
    </span>
  );
}

// What the boxes are for, and a button to clear every tick once there are any. The button is
// always there, only unseen (and out of reach of the keyboard and screen readers) with nothing
// ticked, so the first tick doesn't make the row taller and move the page.
export function ChecklistIntro() {
  const any = useTicked().size > 0;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="text-ink-muted">Tick each question once you have an answer. Your answers are kept on this device.</p>
      <button
        type="button"
        onClick={() => write(new Set())}
        disabled={!any}
        aria-hidden={!any}
        className={`inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-primary adult:rounded-md ${
          any ? "" : "invisible"
        }`}
      >
        Clear all answers
      </button>
    </div>
  );
}
