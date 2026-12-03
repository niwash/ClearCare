"use client";

// "Your saved homes" in a panel that slides in from the right (CCARE-329), as the shortlist's did
// (CCARE-189, CCARE-258), so the saved homes can be looked over from any page without leaving it.
// One panel, in the header, opened by every Saved homes button (SavedButton) and the saved note's
// "View saved homes" (SavedToast), through openSavedPanel. Each home has its line of details, a link
// to its page and a Remove button, with Undo for a moment after; "In the comparison" marks the ones ticked on Compare Homes,
// and on a home's own pages that home is marked "This home". Comparing is chosen on Compare Homes,
// which the button at the end leads to. A modal dialog, so focus stays in it, and Escape, Close, a
// click beside it or any link in it closes it. It slides in and out (saved-panel, globals.css).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { actionLinkClass } from "@/components/ui/classes";
import { compareHref, MAX_COMPARED, type ComparedHome } from "@/lib/compare";
import { homeInPath } from "@/lib/home-address";
import { announce, onOpenSavedPanel, restoreUnsaved, savedPlace, unsaveHome, useComparedHomes, useSavedHomes, type Unsaved } from "./compare-store";
import { fadeOutThen, showAgain } from "./fade-out";
import { HomeDetails, useMissingDetails } from "./saved-homes";

export function SavedPanel() {
  const dialog = useRef<HTMLDialogElement>(null);
  const currentId = homeInPath(usePathname())?.id;
  // A new key on each close, so the list starts afresh, without the last Undo.
  const [panelKey, setPanelKey] = useState(0);

  useEffect(
    () =>
      onOpenSavedPanel(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
      }),
    [],
  );

  return (
    <dialog
      ref={dialog}
      aria-labelledby="saved-panel-h"
      // A click on the backdrop lands on the dialog itself, outside its panel. A link pressed inside
      // it closes it too: the panel lives in the header, so it would otherwise stay open over the
      // page the link goes to.
      // Undo is offered only while the panel is open.
      onClose={() => setPanelKey((key) => key + 1)}
      onClick={(event) => {
        if (event.target === dialog.current || (event.target as Element).closest("a")) dialog.current?.close();
      }}
      className="saved-panel fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-sm border-l border-line bg-surface p-0 text-ink shadow-xl"
    >
      {/* relative: the Remove buttons' sr-only words are placed against this scroll box, not the
          dialog. Without it they sat below the dialog's edge, past the list, and the dialog scrolled
          too: a second scrollbar beside the list's that did nothing useful (issue #276). */}
      <div className="relative flex h-full flex-col gap-4 overflow-y-auto p-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="size-4">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
            Close
          </button>
        </div>
        <SavedList key={panelKey} currentId={currentId} />
      </div>
    </dialog>
  );
}

function SavedList({ currentId }: { currentId?: string }) {
  const saved = useSavedHomes() ?? [];
  const compared = useComparedHomes() ?? [];
  useMissingDetails(saved);
  const picked = new Set(compared.map((home) => home.id));
  // The home just removed, which Undo puts back where it was, in the list and in the table.
  const [removed, setRemoved] = useState<Unsaved | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);

  // Focus goes to Undo when a home is removed, as its Remove button goes with it. Undo takes the
  // home's place in the list, so the panel doesn't jump and people keep their place in a long list.
  useEffect(() => {
    if (!removed) return;
    undoButton.current?.focus({ preventScroll: true });
    undoButton.current?.scrollIntoView({ block: "nearest" });
  }, [removed]);

  // The list as it shows: without the home just removed (on Compare Homes it stays saved while its
  // column fades out), with Undo where it was.
  const rows: (ComparedHome | Unsaved)[] = removed ? saved.filter((home) => home.id !== removed.home.id) : [...saved];
  if (removed) rows.splice(Math.min(removed.savedIndex, rows.length), 0, removed);

  return (
    <section aria-labelledby="saved-panel-h" className="flex flex-col gap-3">
      {/* tabIndex -1: focus comes here after Undo, as Undo goes. */}
      <h2 id="saved-panel-h" tabIndex={-1} className="font-heading text-lg font-semibold md:text-xl">
        Your saved homes <span className="font-sans text-base font-normal text-ink-muted">· {saved.length}</span>
      </h2>
      {rows.length === 0 ? (
        <p className="text-sm text-ink-muted">
          Choose <strong className="text-ink">Save home</strong>, with the heart, on a home&apos;s page or in the search
          results to keep it here. Save as many as you like, then compare up to {MAX_COMPARED} side by side.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) =>
            "savedIndex" in row ? (
              <li
                key={`removed-${row.home.id}`}
                className="flex min-h-14 items-center justify-between gap-2 rounded-md border border-dashed border-line py-0.5 pl-3 pr-0.5 text-sm"
              >
                <span className="min-w-0">
                  <strong className="font-semibold">{row.home.name}</strong> removed.
                </span>
                <button
                  ref={undoButton}
                  type="button"
                  onClick={() => {
                    // Its column, if it was faded out of the table, shows again when the page redraws.
                    showAgain(row.home.id);
                    restoreUnsaved(row);
                    announce(`${row.home.name} is saved again.`);
                    setRemoved(null);
                    document.getElementById("saved-panel-h")?.focus({ preventScroll: true });
                  }}
                  className="min-h-11 shrink-0 rounded-md px-3 font-semibold text-primary underline underline-offset-4 hover:bg-surface-muted"
                >
                  Undo<span className="sr-only"> removing {row.home.name}</span>
                </button>
              </li>
            ) : (
              <SavedRow
                key={row.id}
                home={row}
                currentId={currentId}
                picked={picked.has(row.id)}
                onRemove={() => {
                  // Out of the table too, so on Compare Homes its column fades out first.
                  const place = savedPlace(row.id);
                  if (!place) return;
                  fadeOutThen(row.id, () => unsaveHome(row.id));
                  setRemoved(place);
                  announce(`${row.name} removed from your saved homes.`);
                }}
              />
            ),
          )}
        </ul>
      )}
      {saved.length > 0 && (
        <Link
          // To the saved list on Compare Homes, with the homes already ticked in the table.
          href={`${compareHref(compared.map((home) => home.id))}#saved-h`}
          className={`${actionLinkClass} h-11 justify-center text-sm`}
        >
          Compare your saved homes <span aria-hidden>→</span>
        </Link>
      )}
    </section>
  );
}

function SavedRow({ home, currentId, picked, onRemove }: { home: ComparedHome; currentId?: string; picked: boolean; onRemove: () => void }) {
  return (
    <li className="flex items-center justify-between gap-1 rounded-md border border-line bg-surface-muted py-0.5 pl-3 pr-0.5">
      <div className="flex min-w-0 flex-col py-2">
        {/* The home's old address, which sends it on to its page (CCARE-297): the saved
            list keeps its ID and name, not its county. */}
        <Link
          href={`/centres/${home.id}`}
          aria-current={home.id === currentId ? "page" : undefined}
          className="text-sm font-semibold leading-snug text-ink"
        >
          {home.name}
        </Link>
        <HomeDetails home={home} />
        {(home.id === currentId || picked) && (
          <span className="text-xs font-semibold text-ink-muted">
            {[home.id === currentId && "This home", picked && "In the comparison"].filter(Boolean).join(" · ")}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-muted hover:bg-surface hover:text-ink"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="size-4">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
        Remove<span className="sr-only"> {home.name} from your saved homes</span>
      </button>
    </li>
  );
}
