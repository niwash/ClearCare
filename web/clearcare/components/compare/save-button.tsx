"use client";

// The heart that saves a home (CCARE-329), in place of "Add to shortlist": as many homes as a
// family likes can be saved, and up to five of them compared on Compare Homes. "banner", beside the
// home's name at the top of every tab of its page: "♡ Save home", then "♥ Saved". "card", in the
// top-right corner of a search result: "♡ Save", then "♥ Saved". The word stays beside the heart, as
// a heart alone is easy to miss or misread. Pressed again, it unsaves; screen readers hear that as
// part of the button's name, and CompareStatus says what happened. Saving also pops up a note with
// the way to the saved homes (SavedToast).
import { announce, hideSavedNote, saveHome, showSavedNote, unsaveHome, useSavedHomes } from "./compare-store";
import type { ComparedHome } from "@/lib/compare";

// The heart from the icon set (components/ui/icons.tsx), drawn outlined or filled.
const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

export function SaveButton({ home, variant }: { home: ComparedHome; variant: "banner" | "card" }) {
  const homes = useSavedHomes();
  const saved = homes?.some((entry) => entry.id === home.id) ?? false;

  function toggle() {
    if (homes === null) return;
    if (saved) {
      unsaveHome(home.id);
      hideSavedNote();
      announce(`${home.name} removed from your saved homes.`);
    } else {
      saveHome(home);
      showSavedNote(home.name);
      announce(`${home.name} saved. ${homes.length + 1} saved ${homes.length + 1 === 1 ? "home" : "homes"}.`);
    }
  }

  const banner = variant === "banner";
  return (
    <button
      type="button"
      onClick={toggle}
      // Disabled until hydration, when the saved list is known.
      disabled={homes === null}
      title={saved ? "Remove from your saved homes" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap border-2 font-semibold adult:rounded-md ${
        banner ? "rounded-full px-5 text-base" : "rounded-full px-4 text-sm"
      } ${
        saved
          ? "border-accent bg-tint-rose text-ink hover:bg-surface-muted"
          : "border-ink/70 bg-surface text-ink hover:border-accent"
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        className={`size-5 shrink-0 ${saved ? "text-accent" : ""}`}
      >
        <path d={HEART} />
      </svg>
      {saved ? "Saved" : banner ? "Save home" : "Save"}
      <span className="sr-only">
        {saved ? `: ${home.name}. Press to remove it from your saved homes.` : ` ${home.name}`}
      </span>
    </button>
  );
}
