"use client";

// The search results' part in the way back (CCARE-332, components/layout/back-trail.tsx).
//
// RememberResults, on the search page: names it for the button on a home opened from it, "Back to
// results for Co. Laois" (resultsLabel, lib/page-search.ts), and, back from that home by its button,
// opens the list at the home's card rather than at the top.
//
// HomeBackLink, on a home's pages: the button, under the name's banner, on the band of the tab
// being shown, so it reads as the top of that band rather than a strip of its own.
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { fullWidthClass } from "@/components/ui/classes";
import { RETURNING_KEY, TrailBackLink, useTrail } from "@/components/layout/back-trail";
import { homeInPath } from "@/lib/home-address";

// label: the search's name, or "" when only filters were chosen.
export function RememberResults({ label }: { label: string }) {
  useEffect(() => {
    let id: string | null = null;
    try {
      id = sessionStorage.getItem(RETURNING_KEY);
    } catch {
      return;
    }
    if (!id) return;
    // Forgotten once done with, not straight away: React may run this twice while developing, and
    // the second run would find nothing.
    const forget = () => {
      try {
        sessionStorage.removeItem(RETURNING_KEY);
      } catch {}
    };
    // The results may still be on their way when the page opens, so it looks again for up to three
    // seconds; scrolling of the visitor's own in the meantime stops it.
    let tries = 0;
    let timer = 0;
    const stop = () => {
      clearTimeout(timer);
      if (tries > 0) forget();
      removeEventListener("wheel", stop);
      removeEventListener("touchstart", stop);
      removeEventListener("keydown", stop);
    };
    const look = () => {
      const card = document.querySelector(`[data-centre-id="${CSS.escape(id)}"]`);
      if (card) {
        card.scrollIntoView({ block: "center", behavior: "instant" });
        forget();
        stop();
      } else if (++tries < 30) timer = window.setTimeout(look, 100);
      else {
        forget();
        stop();
      }
    };
    addEventListener("wheel", stop, { passive: true });
    addEventListener("touchstart", stop, { passive: true });
    addEventListener("keydown", stop);
    // After Next.js and ScrollToTop have scrolled to the top for the new page.
    timer = window.setTimeout(look, 50);
    return stop;
  }, []);

  // What the way back calls this page (TrailRecorder reads it).
  return <span hidden data-back-label={label ? `results for ${label}` : "your search results"} />;
}

// Each tab's first band, as its page draws it (Band, components/centre/centre-band.tsx): keep in step.
const TAB_TINTS: Record<string, string> = {
  "": "",
  "issues-found": "bg-tint-gold",
  "how-the-home-responded": "bg-tint-sage",
  inspections: "bg-band",
  "what-to-ask": "bg-tint-blue",
};

export function HomeBackLink() {
  const trail = useTrail();
  const tab = homeInPath(usePathname())?.tab ?? "";
  if (!trail) return null;
  return (
    // No padding under it: the band's own top padding follows, on the same colour.
    <div className={`${fullWidthClass} ${TAB_TINTS[tab] ?? ""} pt-6 md:pt-8 print:hidden`}>
      <div className="page-column px-4 md:px-8">
        <TrailBackLink trail={trail} />
      </div>
    </div>
  );
}
