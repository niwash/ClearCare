"use client";

// components/guides/step-tracker.tsx
// Where the reader is in a guide's steps or stages (CCARE-325), kept in view beside them as they
// read: a column of them from desktop width, a bar across the top on smaller screens. The one being
// read is marked, those before it are filled in, and the line between them fills up to it. Each is
// a link to it. The one being read is the last whose top has passed a third of the way down the
// window, or the last once the page can scroll no further. Without JavaScript it still lists them,
// the first marked.
//
// In the steps' own colours (The Process for Getting Long-Term Care), or else all in the site's
// brand colour.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { stepColour } from "@/components/guides/process-diagram";

// mark: what its disc shows in place of its place in the list, such as an optional step's "?" in How
// to navigate ClearCare, whose numbers skip the optional steps (CCARE-325); and what screen readers
// hear before its title in place of "Step 3".
export type TrackerItem = { id: string; title: string; mark?: string; spoken?: string };

const READING_LINE = 1 / 3;

export function StepTracker({
  items,
  label,
  noun = "Step",
  coloured = true,
  counted = true,
  readFrom = "third",
}: {
  items: readonly TrackerItem[];
  label: string;
  // What each is called: "Step 3 of 6", "Stage 3 of 5".
  noun?: string;
  coloured?: boolean;
  // Whether the bar on smaller screens says "Step 3 of 6": not where the items' own numbers differ.
  counted?: boolean;
  // Where the reading line is: a third of the way down the window, for long cards; or "top", just
  // under the top of the tracker itself, level with the top of the item jumped to, for items that
  // are short when closed, such as Fair Deal Explained's sections (CCARE-336), so that several closed
  // headers above a third of the way down don't mark one further on than the one at the top.
  readFrom?: "third" | "top";
}) {
  const [current, setCurrent] = useState(1);
  const nav = useRef<HTMLElement>(null);
  const colour = (number: number): CSSProperties =>
    coloured ? stepColour(number) : ({ "--step": "var(--primary)" } as CSSProperties);
  const titles = items.map((item) => item.title);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // 1.5rem under the tracker's top: the scroll margin the items are jumped to with.
      const line =
        readFrom === "top" && nav.current
          ? nav.current.getBoundingClientRect().top + 24
          : window.innerHeight * READING_LINE;
      let reading = 1;
      items.forEach((item, index) => {
        const card = document.getElementById(item.id);
        if (card && card.getBoundingClientRect().top <= line) reading = index + 1;
      });
      setCurrent(atEnd && reading > 1 ? items.length : reading);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items, readFrom]);

  return (
    <nav ref={nav} aria-label={label}>
      {/* Phones and tablets: numbered discs joined by a line, and the step being read named under them. */}
      <div className="flex flex-col gap-1.5 lg:hidden">
        <ol className="flex items-center">
          {titles.map((title, index) => {
            const number = index + 1;
            return (
              <li key={title} style={colour(number)} className="flex flex-1 items-center last:flex-none">
                <Disc
                  href={`#${items[index].id}`}
                  label={`${items[index].spoken ?? `${noun} ${number}`}: ${title}`}
                  number={number}
                  mark={items[index].mark}
                  current={current}
                />
                {number < titles.length && <Track filled={number < current} vertical={false} />}
              </li>
            );
          })}
        </ol>
        <p aria-hidden className="truncate text-sm font-semibold" style={colour(current)}>
          {counted && (
            <>
              <span className="text-(--step)">
                {noun} {current} of {titles.length}:
              </span>{" "}
            </>
          )}
          {titles[current - 1]}
        </p>
      </div>

      {/* Desktop: the steps in a column, each named. */}
      <ol className="hidden flex-col lg:flex">
        {titles.map((title, index) => {
          const number = index + 1;
          return (
            <li key={title} style={colour(number)} className="flex flex-col">
              <a
                href={`#${items[index].id}`}
                aria-current={number === current ? "step" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm leading-snug font-semibold no-underline transition-colors motion-reduce:transition-none ${
                  number === current ? "bg-(--step)/12 text-ink" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                }`}
              >
                <DiscMark number={number} mark={items[index].mark} current={current} />
                <span className="group-hover:underline">{title}</span>
              </a>
              {number < titles.length && (
                <span className="ml-[1.4rem] flex h-4">
                  <Track filled={number < current} vertical />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// A disc as a link, for the bar. Its name says which it is and whether it is the one being read
// (aria-current).
function Disc({ href, label, number, mark, current }: { href: string; label: string; number: number; mark?: string; current: number }) {
  return (
    <a
      href={href}
      aria-label={label}
      aria-current={number === current ? "step" : undefined}
      className="grid min-h-11 min-w-11 shrink-0 place-items-center no-underline"
    >
      <DiscMark number={number} mark={mark} current={current} />
    </a>
  );
}

// Filled in its colour once reached, ringed while being read, outlined before.
function DiscMark({ number, mark, current }: { number: number; mark?: string; current: number }) {
  const reached = number <= current;
  return (
    <span
      aria-hidden
      className={`grid size-8 shrink-0 place-items-center rounded-full border-2 border-(--step) text-sm font-bold transition duration-300 motion-reduce:transition-none ${
        reached ? "bg-(--step) text-on-step" : "bg-surface text-(--step)"
      } ${number === current ? "scale-110 shadow-[0_0_0_4px_color-mix(in_srgb,var(--step)_25%,transparent)] adult:scale-100" : ""}`}
    >
      {mark ?? number}
    </span>
  );
}

// The line between two discs, in the earlier step's colour once passed.
function Track({ filled, vertical }: { filled: boolean; vertical: boolean }) {
  return (
    <span aria-hidden className={`relative overflow-hidden rounded-full bg-line ${vertical ? "w-0.5" : "h-0.5 flex-1"}`}>
      <span
        className={`absolute inset-0 origin-top-left bg-(--step) transition-transform duration-500 motion-reduce:transition-none ${
          filled ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0"
        }`}
      />
    </span>
  );
}
