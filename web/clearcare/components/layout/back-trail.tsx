"use client";

// The way back to the page a visitor came from (CCARE-332): "← Back to results for Co. Laois" on a
// home opened from the search results, "← Back to Compare Homes" on one opened from Compare,
// "← Back to Kilminchy Lodge Nursing Home" on a guide or the glossary opened from a home's page. A
// clear button under the page's banner, so the breadcrumb, which says where a page sits in the site
// rather than where the visitor came from, is no longer the way back.
//
// Following a link to a home, a guide or a page under Resources notes where it was followed from
// (TrailRecorder, once, in the site's layout): the page's address, and its name, which is the page's
// heading, or what the page puts in data-back-label (the search page: "results for Co. Laois"). The
// page arrived at shows the button for it (useTrail). A home's tabs count as one page, as do a
// page's own parts (#...), so moving between them keeps the button. A way back followed doesn't note
// anything (data-back), so a guide's "Back to …" leads to the home with its own button still there.
// A page reached by its address alone has none: there is nothing to go back to. Kept in
// sessionStorage, for the tab's visit; never sent anywhere. So a page opened from somewhere earlier
// in the same tab still offers the way back there when it is later reached by its address (PR #267
// review): forgetting it then would also lose it for "results → home → guide → back to the home".
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { homeInPath } from "@/lib/home-address";
import { trailKey } from "@/lib/trail-key";

const TRAILS_KEY = "back-trails";
// Set by the button on a home, so the search results it goes back to open at that home's card.
export const RETURNING_KEY = "back-returning";
const KEPT = 20;

export type Trail = { href: string; label: string };
type Trails = Record<string, Trail & { at: number }>;

function readTrails(): Trails {
  try {
    const value = JSON.parse(sessionStorage.getItem(TRAILS_KEY) ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Trails) : {};
  } catch {
    return {};
  }
}

// What a page is called on the way back to it.
function pageLabel() {
  const given = document.querySelector<HTMLElement>("[data-back-label]")?.dataset.backLabel;
  if (given) return given;
  if (location.pathname === "/") return "the home page";
  return document.querySelector("main h1")?.textContent?.trim() ?? "";
}

export function TrailRecorder() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin || link.hasAttribute("download")) return;
      if (link.closest("[data-back]")) return;
      const to = trailKey(link.pathname);
      if (!to || to === trailKey(location.pathname)) return;
      const label = pageLabel();
      if (!label) return;
      const trails = readTrails();
      trails[to] = { href: location.pathname + location.search, label, at: Date.now() };
      // The newest few, so the list can't grow over a long visit.
      const kept = Object.fromEntries(Object.entries(trails).sort(([, a], [, b]) => b.at - a.at).slice(0, KEPT));
      try {
        sessionStorage.setItem(TRAILS_KEY, JSON.stringify(kept));
      } catch {
        // Storage is blocked: pages have their breadcrumb, as before.
      }
    };
    // Capture, so it is noted before Next.js starts the navigation.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

function readTrailsText() {
  try {
    return sessionStorage.getItem(TRAILS_KEY) ?? "";
  } catch {
    return "";
  }
}

// Written only by a click on another page, before this one opens: nothing to listen for.
function subscribe() {
  return () => {};
}

// The way back for the page being shown, or null. Read in the browser: the server can't know it.
export function useTrail(): Trail | null {
  const pathname = usePathname();
  const text = useSyncExternalStore(subscribe, readTrailsText, () => "");
  const key = trailKey(pathname);
  if (!text || !key) return null;
  const trail = readTrails()[key];
  // Only an address on this site, so the button can't be pointed anywhere else.
  if (!trail || typeof trail.href !== "string" || typeof trail.label !== "string") return null;
  if (!trail.href.startsWith("/") || trail.href.startsWith("//")) return null;
  return { href: trail.href, label: trail.label };
}

// The button, for every way back (and the guides' ?from= ones, return-link.tsx). data-back: following
// it notes nothing.
export function BackLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      data-back=""
      className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md border border-line bg-surface px-4 font-semibold text-ink no-underline hover:border-primary hover:text-ink print:hidden"
    >
      <span aria-hidden>←</span> {label}
    </Link>
  );
}

// The search results' addresses: the search page, and a county's own list (CCARE-297), but not a
// home's page under it.
function isResults(href: string) {
  const path = new URL(href, location.origin).pathname.replace(/\/$/, "");
  return path === "/search" || /^\/nursing-homes\/[a-z-]+$/.test(path);
}

// "Back to …" for the page's trail: from a home back to the search results, the list opens at its
// card. Only then: back to Compare Homes, say, a later visit to the results would open at the card
// (PR #267 review).
export function TrailBackLink({ trail }: { trail: Trail }) {
  const pathname = usePathname();
  const home = homeInPath(pathname)?.id;
  return (
    <BackLink
      href={trail.href}
      label={`Back to ${trail.label}`}
      onClick={() => {
        if (!home || !isResults(trail.href)) return;
        try {
          sessionStorage.setItem(RETURNING_KEY, home);
        } catch {
          // The list then opens at the top.
        }
      }}
    />
  );
}
