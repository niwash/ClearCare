"use client";

// "Your saved homes" on Compare Homes (CCARE-329): every home saved with the heart, newest first,
// each with a box to tick to put it in the comparison table below, up to five, and a heart to unsave
// it. Ticking or unticking changes the table's homes, and CompareSync redraws the page with them.
// With five ticked, the other boxes can't be ticked, and a note under the heading says why. Nothing
// shows until the saved list is known, after hydration, and nothing at all with none saved: the page
// then shows the steps to start (NoneCompared). Clear saved homes leaves an Undo in its place.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LastSearchLink } from "@/components/search/last-search";
import { ICON_PATHS } from "@/components/ui/icons";
import { formatWeeklyPrice } from "@/lib/centre-format";
import { MAX_COMPARED, type ComparedHome } from "@/lib/compare";
import { addToCompare, announce, clearSaved, fillDetails, removeFromCompare, restoreCleared, unsaveHome, useAddingHome, useComparedHomes, useSavedHomes, type Cleared } from "./compare-store";
import { fadeOutThen, showAgain } from "./fade-out";

const FULL_NOTE_ID = "compare-full-note";
const actionClass = "min-h-11 rounded-full px-3 py-1.5 text-center text-sm font-semibold sm:px-4 adult:rounded-md";

export function SavedHomes() {
  const saved = useSavedHomes();
  const compared = useComparedHomes();
  const addingHome = useAddingHome();
  useMissingDetails(saved);
  // What Clear saved homes took away, for Undo: offered while the list is still empty.
  const [cleared, setCleared] = useState<Cleared | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (cleared) undoButton.current?.focus({ preventScroll: true });
  }, [cleared]);

  // Homes saved again some other way, such as in another tab: the Undo is for a list that's gone.
  if (cleared && saved && saved.length > 0) setCleared(null);

  if (!saved || !compared) return null;
  if (saved.length === 0) {
    if (!cleared) return null;
    return (
      // In place of the list, which went with the homes; NoneCompared, under it, says how to start.
      <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-line bg-surface py-2 pl-4 pr-2 adult:rounded-lg">
        <span>
          Your {cleared.saved.length} saved {cleared.saved.length === 1 ? "home is" : "homes are"} cleared.
        </span>
        <button
          ref={undoButton}
          type="button"
          onClick={() => {
            restoreCleared(cleared);
            announce(`Your ${cleared.saved.length} saved ${cleared.saved.length === 1 ? "home is" : "homes are"} back.`);
            setCleared(null);
            // After the list is drawn again.
            requestAnimationFrame(() => document.getElementById("saved-h")?.focus({ preventScroll: true }));
          }}
          className="min-h-11 rounded-md px-3 font-semibold text-primary underline underline-offset-4 hover:bg-surface-muted"
        >
          Undo
        </button>
      </p>
    );
  }

  const picked = new Set(compared.map((home) => home.id));
  const full = compared.length >= MAX_COMPARED;

  return (
    <section aria-labelledby="saved-h" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex min-w-0 flex-col gap-1">
          {/* tabIndex -1: focus comes here when a heart takes its home, and itself, away. */}
          <h2 id="saved-h" tabIndex={-1} className="scroll-mt-[calc(var(--header-offset)+1rem)] font-heading text-xl font-semibold md:text-2xl">
            Your saved homes{" "}
            <span className="font-sans text-base font-normal text-ink-muted">· {saved.length}</span>
          </h2>
          <div className="relative text-ink-muted">
            {/* Keep the space for the instructions while the server redraws the table. */}
            <p className={addingHome ? "opacity-0" : undefined}>
              Tick up to {MAX_COMPARED} to see them side by side below.
            </p>
            {addingHome && (
              <p aria-hidden className="absolute inset-x-0 top-0 flex items-center gap-2">
                <span className="loading-spinner size-4 shrink-0 rounded-full border-2 border-primary border-t-transparent" />
                <span className="truncate">Adding {addingHome} to the comparison.</span>
              </p>
            )}
          </div>
          {full && (
            <p id={FULL_NOTE_ID} className="text-sm text-ink-muted">
              You can compare {MAX_COMPARED} homes at a time. Untick one to compare another.
            </p>
          )}
        </div>
        <div className="flex items-stretch gap-2">
          <LastSearchLink className={`${actionClass} inline-flex items-center justify-center bg-primary text-on-primary no-underline hover:bg-primary-hover hover:text-on-primary`}>
            Search for other homes
          </LastSearchLink>
          <button
            type="button"
            onClick={() => {
              // Undo takes their place, and focus, as this button goes with the list.
              setCleared(clearSaved());
              announce("Your saved homes are cleared. Undo is next.");
            }}
            className={`${actionClass} border border-line bg-surface text-ink hover:border-primary`}
          >
            Clear saved homes
          </button>
        </div>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((home) => {
          const checked = picked.has(home.id);
          const blocked = full && !checked;
          return (
            <li
              key={home.id}
              className={`flex items-stretch rounded-xl border-2 bg-surface adult:rounded-lg ${
                checked ? "border-primary" : "border-line"
              }`}
            >
              {/* The whole name is the box's label, so a tap anywhere on it ticks it. */}
              <label className={`flex min-h-12 min-w-0 flex-1 items-center gap-3 py-2 pl-3 pr-1 ${blocked ? "cursor-not-allowed" : "cursor-pointer"}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={blocked}
                  aria-describedby={blocked ? FULL_NOTE_ID : undefined}
                  onChange={(event) => {
                    if (event.target.checked) {
                      // The previous column can still be on the page while an untick redraws it.
                      showAgain(home.id);
                      addToCompare(home);
                      announce(`${home.name} added to the comparison. ${compared.length + 1} of ${MAX_COMPARED} homes compared.`);
                    } else {
                      // Its column fades out of the table first (fadeOutThen).
                      fadeOutThen(home.id, () => removeFromCompare(home.id));
                      announce(`${home.name} taken out of the comparison. ${compared.length - 1} of ${MAX_COMPARED} homes compared.`);
                    }
                  }}
                  className="size-5 shrink-0 accent-primary"
                />
                <span className="flex min-w-0 flex-col">
                  <span className={`font-semibold leading-snug ${blocked ? "text-ink-muted" : "text-ink"}`}>
                    <span className="sr-only">Compare </span>
                    {home.name}
                  </span>
                  <HomeDetails home={home} />
                </span>
              </label>
              <div className="flex shrink-0 items-center gap-0.5 pr-1">
                {/* The home's old address, which sends it on to its page (CCARE-297): the saved list
                    keeps its ID and name, not its county. */}
                <IconLink href={`/centres/${home.id}`} label={`Open ${home.name}'s page`}>
                  <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
                </IconLink>
                <button
                  type="button"
                  onClick={() => {
                    // Out of the table too, so its column fades out first if it's there.
                    fadeOutThen(home.id, () => unsaveHome(home.id));
                    announce(`${home.name} removed from your saved homes.`);
                    // preventScroll: focus moves for keyboard users, but the page stays put.
                    document.getElementById("saved-h")?.focus({ preventScroll: true });
                  }}
                  aria-label={`Remove ${home.name} from your saved homes`}
                  title="Remove from your saved homes"
                  className="grid size-11 place-items-center rounded-full text-accent hover:bg-surface-muted"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className="size-5">
                    <path d={ICON_PATHS.heart} />
                  </svg>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// Homes saved before the heart kept their details are looked up once, and the details stored with
// them, so their line shows too.
export function useMissingDetails(saved: ComparedHome[] | null) {
  const asked = useRef(new Set<string>());
  useEffect(() => {
    const missing = (saved ?? []).filter((home) => home.place === undefined && !asked.current.has(home.id));
    if (missing.length === 0) return;
    missing.forEach((home) => asked.current.add(home.id));
    fetch(`/compare/homes?ids=${missing.map((home) => home.id).join(",")}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((details: ComparedHome[]) => details.length > 0 && fillDetails(details))
      .catch(() => {
        // Left without the line; it is asked for again on the next visit.
      });
  }, [saved]);
}

// One short line to jog the memory (CCARE-329): where the home is, its weekly Fair Deal price and
// how many residents it holds, the figures kept whole. Nothing until the details are known.
export function HomeDetails({ home }: { home: ComparedHome }) {
  const parts = [
    home.place,
    typeof home.price === "number" ? `${formatWeeklyPrice(home.price)} a week` : undefined,
    typeof home.residents === "number" ? `${home.residents} residents` : undefined,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return (
    <span className="text-sm leading-snug text-ink-muted">
      {parts.map((part, index) => (
        <span key={index}>
          {/* A no-break space before the dot, so a line ends with it rather than starting with it. */}
          {index > 0 && " · "}
          {/* The figures kept whole; the place may wrap, as a long one with larger text (Easier to
              read) on a phone would otherwise run into the buttons beside it. */}
          <span className={index === 0 && home.place ? undefined : "whitespace-nowrap"}>{part}</span>
        </span>
      ))}
    </span>
  );
}

function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={label} title={label} className="grid size-11 place-items-center rounded-full text-ink-muted hover:bg-surface-muted hover:text-ink">
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-5">
        {children}
      </svg>
    </Link>
  );
}

// What the page shows with no homes in the table: the steps to start (children, drawn on the server)
// with nothing saved, and once homes are saved, a line pointing to the boxes above.
export function NoneCompared({ children }: { children: ReactNode }) {
  const saved = useSavedHomes();
  if (!saved || saved.length === 0) return <>{children}</>;
  return (
    <section aria-labelledby="pick-h" className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-tint-blue p-6 adult:rounded-lg adult:border-field adult:bg-surface-muted">
      <h2 id="pick-h" className="font-heading text-lg font-semibold">
        No homes ticked to compare yet
      </h2>
      <p className="text-ink-muted">
        Tick up to {MAX_COMPARED} of your saved homes above, and they&apos;ll appear here side by side: the cost, the home and
        what HIQA found.
      </p>
    </section>
  );
}
