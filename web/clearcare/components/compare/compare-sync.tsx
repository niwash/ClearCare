"use client";

// Keeps /compare's address in step with the homes ticked to compare (CCARE-127, CCARE-329), so the
// server draws the table with them: when they change, such as a home ticked in the saved homes or
// removed in another tab, the address follows. Opened from a shared address with nothing ticked, the
// page keeps that address's homes instead, and saves them, including any it couldn't load just now.
// Only ?homes= changes: the rest of the address stays, such as ?from=using-clearcare&step=N for
// "Back to How to navigate ClearCare" (ReturnLink, CCARE-325), which a page opened from the guide
// would otherwise lose.
//
// The redraw takes a moment, so it runs as a transition. While a home is being added, the place its
// column will take shows that it is coming (AddingColumn; a badge on the strip on smaller screens,
// AddingBadge), never above the table, so nothing jumps; screen readers hear it here. data-compare-ready,
// set after the first drawing, lets a home that joins fade in (globals.css).
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { compareHref, type ComparedHome } from "@/lib/compare";
import { replaceCompared, setAddingHome, useComparedHomes } from "./compare-store";

// Next.js can still scroll the page up after router.replace(..., { scroll: false }) (Next 16.3):
// when the server's answer doesn't match the route the router expected, it retries the redraw, and
// the retry scrolls as a new page would (server-patch-reducer.js); twice in a row, it reloads the
// page instead. It happens now and then, so ticking a home sometimes sent the page to the top. So
// while a redraw is on its way, a jump up the person didn't make is put back, and for a reload the
// place is kept in session storage. Anything the person does to scroll ends the hold.
const HELD_KEY = "compare-scroll";
let releaseHeld: (() => void) | null = null;

function holdScroll(href: string) {
  releaseHeld?.();
  const y = window.scrollY;
  try {
    sessionStorage.setItem(HELD_KEY, JSON.stringify({ href, y, at: Date.now() }));
  } catch {
    // Without it, only the reload case is left out.
  }
  const onScroll = () => {
    if (window.scrollY < y - 100) window.scrollTo({ top: y, behavior: "instant" });
  };
  const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const release = () => {
    removeEventListener("scroll", onScroll);
    userEvents.forEach((type) => removeEventListener(type, release, true));
    clearTimeout(cap);
    try {
      sessionStorage.removeItem(HELD_KEY);
    } catch {}
    if (releaseHeld === release) releaseHeld = null;
  };
  addEventListener("scroll", onScroll, { passive: true });
  userEvents.forEach((type) => addEventListener(type, release, { capture: true, passive: true }));
  // Never for long, whatever happens to the redraw.
  const cap = setTimeout(release, 15000);
  releaseHeld = release;
}

function releaseScroll() {
  releaseHeld?.();
}

export function CompareSync({
  shownIds,
  shownHomes,
  loadedNames,
}: {
  shownIds: string[];
  shownHomes: ComparedHome[];
  // The register's name for each home that loaded, by ID.
  loadedNames: Record<string, string>;
}) {
  const homes = useComparedHomes();
  const router = useRouter();
  // Two transitions: only an addition marks the table as updating. A home taken out is already
  // hidden by then (fade-out.ts), so its redraw happens unseen.
  const [pending, startTransition] = useTransition();
  const [quietPending, startQuietTransition] = useTransition();
  // Only on the first look at the saved list, or removing the last home would bring them all back.
  const checked = useRef(false);

  useEffect(() => {
    if (homes === null) return;
    if (!checked.current) {
      checked.current = true;
      if (homes.length === 0 && shownHomes.length > 0) {
        replaceCompared(shownHomes);
        return;
      }
    }
    // A home saved while it couldn't be loaded has a stand-in name until the page loads it.
    if (homes.some((home) => loadedNames[home.id] && loadedNames[home.id] !== home.name)) {
      replaceCompared(homes.map((home) => ({ ...home, name: loadedNames[home.id] ?? home.name })));
      return;
    }
    const ids = homes.map((home) => home.id);
    if (ids.join(",") !== shownIds.join(",")) {
      const onlyRemoved = ids.every((id) => shownIds.includes(id));
      // The newest home not yet in the table, named on the panel while it comes.
      if (!onlyRemoved) setAddingHome(homes.findLast((home) => !shownIds.includes(home.id))?.name ?? "");
      const href = keepingTheRest(compareHref(ids));
      holdScroll(href);
      (onlyRemoved ? startQuietTransition : startTransition)(() => router.replace(href, { scroll: false }));
    }
  }, [homes, shownIds, shownHomes, loadedNames, router]);

  // The hold on the scroll ends a moment after the redraw is in, when Next's retry would have run.
  useEffect(() => {
    if (pending || quietPending) return;
    const timer = setTimeout(releaseScroll, 800);
    return () => clearTimeout(timer);
  }, [pending, quietPending]);

  // After a reload in place of the redraw (see holdScroll), back to where the person was.
  useEffect(() => {
    try {
      const held = JSON.parse(sessionStorage.getItem(HELD_KEY) ?? "null") as { href: string; y: number; at: number } | null;
      sessionStorage.removeItem(HELD_KEY);
      if (held && held.href === location.pathname + location.search && Date.now() - held.at < 15000) {
        window.scrollTo({ top: held.y, behavior: "instant" });
      }
    } catch {
      // No session storage: the page opens at the top, as any page does.
    }
  }, []);

  // After the first drawing, so the columns already there don't fade in with the page.
  useEffect(() => {
    const root = document.documentElement;
    const frame = requestAnimationFrame(() => (root.dataset.compareReady = ""));
    return () => {
      cancelAnimationFrame(frame);
      delete root.dataset.compareReady;
    };
  }, []);

  // Once the table has the home, the panel goes back to offering more.
  useEffect(() => {
    if (!pending) setAddingHome("");
  }, [pending]);
  useEffect(
    () => () => {
      setAddingHome("");
      releaseScroll();
    },
    [],
  );

  return (
    // For screen readers only: on screen the new column's place shows it (adding-overlay.tsx).
    <p role="status" className="sr-only">
      {pending ? "Adding a home to the comparison…" : ""}
    </p>
  );
}

// The new /compare address, with the current address's other query parameters added back.
function keepingTheRest(href: string) {
  const next = new URL(href, window.location.origin);
  new URLSearchParams(window.location.search).forEach((value, key) => {
    if (key !== "homes") next.searchParams.set(key, value);
  });
  return `${next.pathname}${next.search}`;
}
