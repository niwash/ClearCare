"use client";

// Takes a home out of the comparison table on Compare Homes (CCARE-127): "✕ Remove", or the ✕ alone
// where space is short. Since CCARE-329 the home stays saved, ticked off in the saved homes above
// the table; the heart there unsaves it. CompareStatus tells screen readers what happened.
import { MAX_COMPARED, type ComparedHome } from "@/lib/compare";
import { announce, removeFromCompare, useComparedHomes } from "./compare-store";
import { fadeOutThen } from "./fade-out";

export function RemoveFromCompareButton({
  home,
  className,
  iconOnly = false,
  focusAfter,
}: {
  home: ComparedHome;
  // Size and layout only.
  className: string;
  iconOnly?: boolean;
  // The id of an element to move focus to, as the button goes with its home.
  focusAfter?: string;
}) {
  const homes = useComparedHomes();
  const inTable = homes?.some((entry) => entry.id === home.id) ?? false;

  function remove() {
    if (homes === null) return;
    // Only ever removes: the column stays until the server has drawn the page without it, and a
    // second click must not add the home back.
    if (inTable) {
      // Its column fades out first (fadeOutThen); focus moves on at once, as the button is going.
      fadeOutThen(home.id, () => removeFromCompare(home.id));
      announce(`${home.name} taken out of the comparison. ${homes.length - 1} of ${MAX_COMPARED} homes compared. It is still saved.`);
    }
    // preventScroll: focus moves for keyboard users, but the page stays where it was (CCARE-329).
    if (focusAfter) document.getElementById(focusAfter)?.focus({ preventScroll: true });
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={homes === null}
      aria-label={iconOnly ? `Take ${home.name} out of the comparison` : undefined}
      className={`${className} inline-flex items-center justify-center gap-1.5 rounded-md border border-line bg-surface font-semibold text-ink hover:border-primary`}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
      {!iconOnly && (
        <>
          Remove<span className="sr-only"> {home.name} from the comparison</span>
        </>
      )}
    </button>
  );
}
