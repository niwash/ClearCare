"use client";

// The note that pops up when a home is saved with the heart (CCARE-329), so the save is seen, not
// only the heart filling in: "♥ Brookhaven Nursing Home saved", with how many are saved and the way
// to them on Compare Homes. At the bottom middle of the window, above the floating menu button on phones
// (mobile-menu.tsx). It goes after a few seconds, but waits while the pointer or focus is on it
// (WCAG 2.2.1), and ✕ or Escape closes it at once. Screen readers already hear the save from the
// header's status message (CompareStatus), so the note isn't a live region and isn't read twice.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { compareHref } from "@/lib/compare";
import { hideSavedNote, useComparedHomes, useSavedHomes, useSavedNote } from "./compare-store";

const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";
const SHOWN_FOR = 6000;

export function SavedToast() {
  const note = useSavedNote();
  const saved = useSavedHomes();
  const compared = useComparedHomes();
  // Which note the pointer or focus is on, so a new note starts unheld.
  const [heldAt, setHeldAt] = useState<number | null>(null);
  const held = note !== null && heldAt === note.at;
  const box = useRef<HTMLDivElement>(null);

  // Gone after a while, unless the pointer or focus is on it; the time starts again when it leaves.
  useEffect(() => {
    if (!note || held) return;
    const timer = setTimeout(hideSavedNote, SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [note, held]);

  useEffect(() => {
    if (!note) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hideSavedNote();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [note]);

  if (!note || !saved) return null;
  const count = saved.length;

  return (
    <div
      ref={box}
      // Keyed by when, so a second save shows it afresh, fading in again.
      key={note.at}
      onPointerEnter={() => setHeldAt(note.at)}
      onPointerLeave={() => setHeldAt(null)}
      onFocus={() => setHeldAt(note.at)}
      onBlur={(event) => {
        if (!box.current?.contains(event.relatedTarget as Node | null)) setHeldAt(null);
      }}
      className="saved-toast fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-md flex-wrap items-center gap-x-3 rounded-2xl bg-ink py-2 pl-4 pr-2 text-page shadow-xl print:hidden lg:bottom-6adult:rounded-lg"
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-5 shrink-0 text-heart">
        <path d={HEART} />
      </svg>
      {/* At least 10rem, so on a phone the text keeps the width and the link and ✕ go under it,
          together. */}
      <p className="flex min-w-40 flex-1 flex-col py-1 text-sm leading-snug">
        <span className="font-semibold">{note.name} saved</span>
        <span className="opacity-80">
          {count} saved {count === 1 ? "home" : "homes"}
        </span>
      </p>
      <div className="ml-auto flex shrink-0 items-center gap-1">
      <Link
        href={`${compareHref(compared?.map((home) => home.id) ?? [])}#saved-h`}
        onClick={hideSavedNote}
        className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-2 text-sm font-bold text-page underline-offset-4 hover:text-page hover:underline"
      >
        View saved homes
      </Link>
      <button
        type="button"
        onClick={hideSavedNote}
        aria-label="Close"
        className="grid size-11 shrink-0 place-items-center rounded-full text-page hover:bg-page/15"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-5">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      </div>
    </div>
  );
}
