"use client";

// "♥ Saved homes 7" (CCARE-329): the saved homes from any page, in the header's top band, and on the
// search page above the results. It opens them in the panel from the right (SavedPanel), as the
// Shortlist button did (CCARE-258), and the panel leads on to Compare Homes, where up to five are
// picked to compare. The count is read out as "Saved homes 7".
import { openSavedPanel, useSavedHomes } from "./compare-store";
import { ICON_PATHS } from "@/components/ui/icons";

// "header": like the display buttons beside it in the header's top band. "page": outlined in the
// primary colour, as the search page's other controls.
export function SavedButton({ variant = "header" }: { variant?: "page" | "header" }) {
  const saved = useSavedHomes();
  const count = saved?.length ?? 0;
  const header = variant === "header";

  return (
    <button
      type="button"
      onClick={openSavedPanel}
      aria-haspopup="dialog"
      className={`flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold ${
        header
          ? "h-11 rounded-md border border-line px-3 text-ink-muted hover:text-ink"
          : "min-h-11 rounded-full border-2 border-primary bg-surface px-4 text-ink hover:bg-surface-muted hover:text-ink adult:rounded-md"
      }`}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill={count > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className="size-[18px] text-heart">
        <path d={ICON_PATHS.heart} />
      </svg>
      {/* "Saved" alone on phones in the header, so it fits beside Display options; screen readers
          still hear "Saved homes". */}
      <span>
        Saved<span className={header ? "max-sm:sr-only" : undefined}> homes</span>
      </span>
      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-on-primary tabular-nums">
        {saved === null ? "–" : count}
      </span>
    </button>
  );
}
