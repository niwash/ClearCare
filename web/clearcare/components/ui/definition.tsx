"use client";

// components/ui/definition.tsx
// A word with its meaning a hover, focus or tap away (CCARE-278): the word is underlined with dots, as
// the amenity tags are, and a small box with the meaning opens under it. In user testing (P2_3,
// P2_4) participants didn't know what terms such as "Premises" meant, and P2_3 asked for "an overview
// popping up when hovering over something".
//
// The box is put on the page's top layer, at the word's place in the window, rather than inside the
// word's parent: the inspection grid scrolls sideways, and a box inside it would be cut off by its
// edges. Once drawn it is measured, and opens above the trigger when it doesn't fit under it and
// there's more room above.
import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

// The box's width, how far it keeps from the window's edges, and the gap between it and the word.
const WIDTH = 320;
const EDGE = 12;
const GAP = 6;

export function Definition({
  children,
  title,
  meaning,
  source,
  className = "",
}: {
  // The word, as shown.
  children: ReactNode;
  // The word in full, as a clamped title may be cut short, or the label for an icon.
  title: string;
  // Omit for an icon that only needs a compact label.
  meaning?: ReactNode;
  // Where the meaning's words come from, in small print under them.
  source?: ReactNode;
  className?: string;
}) {
  const [word, setWord] = useState<DOMRect | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const boxId = useId();
  const compact = meaning === undefined;
  const isOpen = word !== null;

  function open() {
    setWord(button.current?.getBoundingClientRect() ?? null);
  }

  // Before it's painted: under the word if it fits there, otherwise on the side with more room, kept
  // inside the window. It's drawn hidden until then, so it never shows in the wrong place.
  useLayoutEffect(() => {
    const el = box.current;
    if (!word || !el) return;
    const left = Math.min(Math.max(word.left, EDGE), window.innerWidth - el.offsetWidth - EDGE);
    const below = window.innerHeight - word.bottom - GAP - EDGE;
    const above = word.top - GAP - EDGE;
    el.style.maxHeight = "";
    const under = el.offsetHeight <= below || below >= above;
    el.style.left = `${left}px`;
    el.style.top = under ? `${word.bottom + GAP}px` : "";
    el.style.bottom = under ? "" : `${window.innerHeight - word.top + GAP}px`;
    el.style.maxHeight = `${Math.max(under ? below : above, 0)}px`;
    el.dataset.placement = under ? "below" : "above";
    el.style.visibility = "visible";
  }, [word]);

  function leave(event: MouseEvent) {
    if (compact) {
      const next = event.relatedTarget;
      if (next instanceof Node && (button.current?.contains(next) || box.current?.contains(next))) return;
      if (button.current?.matches(":focus-visible")) return;
    }
    setWord(null);
  }

  // A tap elsewhere or Escape dismisses the label. Scrolling dismisses it unless it is tracking a
  // focused cell that is still visible.
  useEffect(() => {
    if (!isOpen) return;
    const close = () => setWord(null);
    const onScroll = () => {
      // Focusing a cell can scroll the grid or page. Keep the label with a visible focused cell.
      const trigger = button.current;
      if (compact && trigger && trigger === document.activeElement) {
        const bounds = trigger.getBoundingClientRect();
        const x = bounds.left + bounds.width / 2;
        const top = Math.max(bounds.top, 0);
        const bottom = Math.min(bounds.bottom, window.innerHeight);
        const y = (top + bottom) / 2;
        if (trigger.contains(document.elementFromPoint(x, y))) {
          setWord(bounds);
          return;
        }
      }
      close();
    };
    const closeOutside = (event: PointerEvent) => {
      if (!button.current?.contains(event.target as Node)) close();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [compact, isOpen]);

  return (
    <>
      {/* Opens rather than toggles on click: a tap also fires mouseenter first. A screen reader hears
          the meaning as the word's description once it's open. */}
      <button
        ref={button}
        type="button"
        aria-label={compact ? title : undefined}
        aria-expanded={compact ? undefined : isOpen}
        aria-describedby={!compact && word ? boxId : undefined}
        onMouseEnter={open}
        onMouseLeave={leave}
        onFocus={open}
        onBlur={() => setWord(null)}
        onClick={open}
        className={`cursor-help focus-visible:outline-2 focus-visible:outline-ink ${
          compact
            ? "-outline-offset-2"
            : "text-left underline decoration-dotted decoration-1 underline-offset-4 outline-offset-2 hover:decoration-solid aria-expanded:decoration-solid print:no-underline"
        } ${className}`}
      >
        {children}
      </button>
      {word &&
        createPortal(
          <div
            ref={box}
            id={boxId}
            role="tooltip"
            onMouseLeave={compact ? leave : undefined}
            style={{
              left: EDGE,
              maxWidth: `calc(100vw - ${EDGE * 2}px)`,
              width: compact ? "max-content" : WIDTH,
              visibility: "hidden",
            }}
            className={`fixed z-50 flex flex-col rounded-xl border border-line bg-surface text-sm text-ink shadow-lg adult:rounded-md print:hidden ${
              compact
                ? "px-2.5 py-1.5 before:absolute before:inset-x-0 before:h-[6px] data-[placement=above]:before:-bottom-[7px] data-[placement=below]:before:-top-[7px]"
                : "pointer-events-none gap-1 overflow-hidden p-3"
            }`}
          >
            <span className="font-semibold">{title}</span>
            {!compact && <span className="text-ink-muted">{meaning}</span>}
            {source && <span className="mt-1 text-xs text-ink-muted">{source}</span>}
          </div>,
          document.body,
        )}
    </>
  );
}
