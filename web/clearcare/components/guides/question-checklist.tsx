"use client";

// components/guides/question-checklist.tsx
// A guide's checklist (CCARE-325): a box beside each item to tick once it is done, how many of a
// group's items are ticked, and a button to clear them all. Each guide keeps its own list, by name
// (the Long-Term Care Checklist's questions, the HIQA report guide's quick checklist). The ticks
// are kept in localStorage, so they survive a reload, and another tab's change shows up here too,
// as compare-store.ts does for the homes to compare. Each tick is kept by the item's words, so one
// reworded later starts unticked. Until the page has loaded the boxes are unticked.
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

// The Long-Term Care Checklist's list; the name it has always been kept under.
const DEFAULT_LIST = "questions-checklist";

const listeners = new Set<() => void>();
// Used when storage is blocked, so the ticks still work until the page reloads.
const memory = new Map<string, string>();
// The last set read for each list, kept while the stored text is the same: useSyncExternalStore
// needs the same object back each time nothing has changed.
const cache = new Map<string, { raw: string | null; ticked: ReadonlySet<string> }>();
const EMPTY: ReadonlySet<string> = new Set();

function read(list: string) {
  try {
    return localStorage.getItem(list);
  } catch {
    return memory.get(list) ?? null;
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

function snapshot(list: string) {
  const raw = read(list);
  const cached = cache.get(list);
  if (cached && cached.raw === raw) return cached.ticked;
  const ticked = parse(raw);
  cache.set(list, { raw, ticked });
  return ticked;
}

function subscribe(listener: () => void) {
  // "storage" fires when another tab changes the ticks; key is null when storage is cleared.
  const onStorage = () => listener();
  listeners.add(listener);
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}

function write(list: string, ticked: ReadonlySet<string>) {
  const raw = JSON.stringify([...ticked]);
  memory.set(list, raw);
  try {
    localStorage.setItem(list, raw);
  } catch {
    // Storage is blocked or full: the ticks live in memory until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

function useTicked(list: string) {
  const get = useCallback(() => snapshot(list), [list]);
  return useSyncExternalStore(subscribe, get, () => EMPTY);
}

function setTicked(list: string, item: string, ticked: boolean) {
  const next = new Set(snapshot(list));
  if (ticked) next.add(item);
  else next.delete(item);
  write(list, next);
}

// The box beside an item, ticked in the colour of the part of the page around it (--step). A label
// round it gives it a 44px target (WCAG 2.5.5).
export function ChecklistBox({ question, list = DEFAULT_LIST }: { question: string; list?: string }) {
  const ticked = useTicked(list).has(question);
  return (
    <label className="grid min-h-11 min-w-11 shrink-0 cursor-pointer place-items-center">
      <input
        type="checkbox"
        checked={ticked}
        onChange={(event) => setTicked(list, question, event.target.checked)}
        aria-label={`Done: ${question}`}
        className="size-5 cursor-pointer accent-(--step)"
      />
    </label>
  );
}

// How many of a group's items are ticked, beside its heading.
export function StageProgress({ questions, list = DEFAULT_LIST }: { questions: readonly string[]; list?: string }) {
  const ticked = useTicked(list);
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
// ticked, so the first tick doesn't make the row taller and move the page. It comes after the print
// button, so the unseen space it keeps is at the end of the row, not in front of the print button.
// printLabel: a button to print the page, with what it prints said on it (CCARE-325). The row
// itself is left off paper; the printed boxes show what is ticked.
export function ChecklistIntro({
  list = DEFAULT_LIST,
  clearLabel = "Clear all answers",
  printLabel,
  children = "Tick each question once you have an answer. Your answers are kept on this device.",
}: {
  list?: string;
  clearLabel?: string;
  printLabel?: string;
  children?: ReactNode;
}) {
  const any = useTicked(list).size > 0;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 print:hidden">
      <p className="text-ink-muted">{children}</p>
      <div className="flex flex-wrap items-center gap-2">
        {printLabel && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-primary adult:rounded-md"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />
            </svg>
            {printLabel}
          </button>
        )}
        <button
          type="button"
          onClick={() => write(list, new Set())}
          disabled={!any}
          aria-hidden={!any}
          className={`inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-primary adult:rounded-md ${
            any ? "" : "invisible"
          }`}
        >
          {clearLabel}
        </button>
      </div>
    </div>
  );
}

// "Printed 29 Nov 2026", on paper only: set by the browser as it prints, so the page served from
// the server doesn't carry a stale date.
export function PrintedOn() {
  const [today, setToday] = useState("");
  useEffect(() => {
    const stamp = () => setToday(new Date().toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" }));
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);
  return <p className="hidden text-sm print:block">{today && `Printed ${today}`}</p>;
}
