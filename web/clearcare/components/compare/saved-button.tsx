"use client";

// "♥ Saved homes 7" (CCARE-329): the saved homes from any page, in the header's top band, and on the
// search page above the results. It opens them in the panel from the right (SavedPanel), as the
// Shortlist button did (CCARE-258), and the panel leads on to Compare Homes, where up to five are
// picked to compare.
//
// On phones the header's one is the heart alone, with the count as a small red badge on its corner,
// as social apps show a count on an icon (CCARE-356), so the top band has room for the menu button
// beside it. The badge stays the same to tablet widths, where the heart and the menu grow a little
// to suit the bigger screen. The name still says "Saved homes, 7"; the badge is only a picture.
import { openSavedPanel, useSavedHomes } from "./compare-store";
import { ICON_PATHS } from "@/components/ui/icons";

// "header": like the display button beside it in the header's top band, and the heart alone on
// phones. "page": outlined in the primary colour, as the search page's other controls.
export function SavedButton({ variant = "header" }: { variant?: "page" | "header" }) {
  const saved = useSavedHomes();
  const count = saved?.length ?? 0;
  const header = variant === "header";

  return (
    <button
      type="button"
      onClick={openSavedPanel}
      aria-haspopup="dialog"
      aria-label={saved === null ? "Saved homes" : `Saved homes, ${count}`}
      className={`relative flex shrink-0 items-center whitespace-nowrap text-sm font-semibold ${
        header
          ? "size-11 justify-center rounded-md text-ink-muted hover:text-ink md:size-13 lg:h-11 lg:w-auto lg:gap-2 lg:border lg:border-line lg:px-3"
          : "min-h-11 gap-2 rounded-full border-2 border-primary bg-surface px-4 text-ink hover:bg-surface-muted hover:text-ink adult:rounded-md"
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill={count > 0 ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        className={`size-[18px] text-heart ${header ? "max-md:size-[26px] md:size-8 lg:size-[18px]" : ""}`}
      >
        <path d={ICON_PATHS.heart} />
      </svg>
      {/* The words, in the header, are for screen readers on phones only: the heart and the badge
          carry the meaning there. */}
      <span className={header ? "max-lg:sr-only" : undefined}>Saved homes</span>
      <span
        aria-hidden
        className={`flex items-center justify-center rounded-full tabular-nums ${
          header
            ? "absolute -right-0.5 -top-0.5 h-[18px] min-w-[18px] bg-danger px-1 text-[10.5px] font-bold leading-none text-on-danger md:h-5 md:min-w-5 md:text-[11px] lg:static lg:h-6 lg:min-w-6 lg:bg-primary lg:px-2 lg:text-xs lg:text-on-primary"
            : "h-6 min-w-6 bg-primary px-2 text-xs font-bold text-on-primary"
        }`}
      >
        {saved === null ? "–" : count}
      </span>
    </button>
  );
}
