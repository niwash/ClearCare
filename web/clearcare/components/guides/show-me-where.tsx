"use client";

// components/guides/show-me-where.tsx
// "Show me where" (CCARE-325): a button on How to navigate ClearCare's cards that points to the part
// of the header a card is about, such as Search for Homes in the menu, and makes it glow: an outline
// in the warm accent with a soft halo that pulses, then fades. The menu stays in view as the page scrolls, so the page only moves when the part
// is off screen, such as Display options above the menu once the page has scrolled down. The first
// of its places that is on screen is used, as in the welcome tour (welcome-tour.tsx): the menu link
// on wider screens, the Menu button on phones, where the links are inside it. The part takes the keyboard's focus, so a screen reader
// announces it, and a line under the button says where it is. With reduced motion, or in the
// adult-centred design, the outline is simply there, without pulsing.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type Place = { selector: string; where: string };

const PAD = 6;
// How long the glow stays before it fades, in ms; the pulsing and fading are in globals.css.
const SHOW_FOR = 3200;

type Box = { top: number; left: number; width: number; height: number };

export function ShowMeWhere({ places }: { places: readonly Place[] }) {
  const [box, setBox] = useState<Box | null>(null);
  const [said, setSaid] = useState("");
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    const found = places
      .map((place) => ({ place, element: document.querySelector<HTMLElement>(place.selector) }))
      .find(({ element }) => element && element.getClientRects().length > 0);
    if (!found?.element) return;
    const { place, element } = found;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.design === "adult-centred";
    const start = element.getBoundingClientRect();
    const onScreen = start.top >= 0 && start.bottom <= window.innerHeight;
    if (!onScreen) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    element.focus({ preventScroll: true });
    // Fixed to the window, as the menu is: the glow stays on it if the page scrolls while it shows.
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setBox({
        top: rect.top - PAD,
        left: rect.left - PAD,
        width: rect.width + 2 * PAD,
        height: rect.height + 2 * PAD,
      });
      setSaid(place.where);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setBox(null), SHOW_FOR);
    };
    window.setTimeout(measure, onScreen || reduced ? 0 : 450);
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full border border-primary/50 bg-surface px-4 text-sm font-semibold text-primary hover:border-primary adult:rounded-md"
      >
        {/* A pin, for where on the page. */}
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
        </svg>
        Show me where
      </button>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
      {box &&
        createPortal(
          <span
            aria-hidden
            className="show-me-where pointer-events-none fixed z-50"
            style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
          />,
          document.body,
        )}
    </>
  );
}
