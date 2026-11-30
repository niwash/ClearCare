"use client";

// "♥ Saved 7" (CCARE-329): the saved homes from any page, in the header's top band, and on the search
// page above the results. It goes to Compare Homes, which holds the list, where up to five of them
// are picked to compare. It replaced the Shortlist button and the panel it opened (CCARE-258): with no
// limit to the saved homes, there is nothing to make room in from elsewhere. The count is read out
// as "7 saved homes".
import Link from "next/link";
import { compareHref } from "@/lib/compare";
import { useComparedHomes, useSavedHomes } from "./compare-store";

const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

// "header": like the display buttons beside it in the header's top band. "page": outlined in the
// primary colour, as the search page's other controls.
export function SavedLink({ variant = "header" }: { variant?: "page" | "header" }) {
  const saved = useSavedHomes();
  const compared = useComparedHomes();
  const count = saved?.length ?? 0;
  const header = variant === "header";

  return (
    <Link
      // To the saved list, with the homes already picked in the table, so it opens as it was left.
      href={`${compareHref(compared?.map((home) => home.id) ?? [])}#saved-h`}
      className={`flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold no-underline hover:no-underline ${
        header
          ? "h-11 rounded-md border border-line px-3 text-ink-muted hover:text-ink"
          : "min-h-11 rounded-full border-2 border-primary bg-surface px-4 text-ink hover:bg-surface-muted hover:text-ink adult:rounded-md"
      }`}
    >
      <svg aria-hidden viewBox="0 0 24 24" fill={count > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" className="size-[18px] text-accent">
        <path d={HEART} />
      </svg>
      <span>Saved</span>
      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-on-primary tabular-nums">
        {saved === null ? "–" : count}
        <span className="sr-only"> {count === 1 ? "saved home" : "saved homes"}</span>
      </span>
    </Link>
  );
}
