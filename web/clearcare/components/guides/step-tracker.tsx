"use client";

// components/guides/step-tracker.tsx
// Where the reader is in a guide's steps (CCARE-325), kept in view beside them as they read: a
// column of the steps from desktop width, a bar across the top on smaller screens. The step being
// read is marked in its colour, those before it are filled in, and the line between them fills up
// to it. Each step is a link to it. The step being read is the last whose top has passed a third
// of the way down the window, or the last step once the page can scroll no further. Without
// JavaScript it still lists the steps, the first marked.
import { useEffect, useState } from "react";
import { stepColour, stepId } from "@/components/guides/process-diagram";

const READING_LINE = 1 / 3;

export function StepTracker({ titles, label }: { titles: readonly string[]; label: string }) {
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let reading = 1;
      titles.forEach((_, index) => {
        const card = document.getElementById(stepId(index + 1));
        if (card && card.getBoundingClientRect().top <= window.innerHeight * READING_LINE) reading = index + 1;
      });
      setCurrent(atEnd && reading > 1 ? titles.length : reading);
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
  }, [titles]);

  return (
    <nav aria-label={label}>
      {/* Phones and tablets: numbered discs joined by a line, and the step being read named under them. */}
      <div className="flex flex-col gap-1.5 lg:hidden">
        <ol className="flex items-center">
          {titles.map((title, index) => {
            const number = index + 1;
            return (
              <li key={title} style={stepColour(number)} className="flex flex-1 items-center last:flex-none">
                <Disc number={number} title={title} current={current} />
                {number < titles.length && <Track filled={number < current} vertical={false} />}
              </li>
            );
          })}
        </ol>
        <p aria-hidden className="truncate text-sm font-semibold" style={stepColour(current)}>
          <span className="text-(--step)">Step {current} of {titles.length}:</span> {titles[current - 1]}
        </p>
      </div>

      {/* Desktop: the steps in a column, each named. */}
      <ol className="hidden flex-col lg:flex">
        {titles.map((title, index) => {
          const number = index + 1;
          return (
            <li key={title} style={stepColour(number)} className="flex flex-col">
              <a
                href={`#${stepId(number)}`}
                aria-current={number === current ? "step" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm leading-snug font-semibold no-underline transition-colors motion-reduce:transition-none ${
                  number === current ? "bg-(--step)/12 text-ink" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                }`}
              >
                <DiscMark number={number} current={current} />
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

// A step's disc as a link, for the bar. Its name says which step it is and whether it is the one
// being read (aria-current).
function Disc({ number, title, current }: { number: number; title: string; current: number }) {
  return (
    <a
      href={`#${stepId(number)}`}
      aria-label={`Step ${number}: ${title}`}
      aria-current={number === current ? "step" : undefined}
      className="grid min-h-11 min-w-11 shrink-0 place-items-center no-underline"
    >
      <DiscMark number={number} current={current} />
    </a>
  );
}

// Filled in its colour once reached, ringed while being read, outlined before.
function DiscMark({ number, current }: { number: number; current: number }) {
  const reached = number <= current;
  return (
    <span
      aria-hidden
      className={`grid size-8 shrink-0 place-items-center rounded-full border-2 border-(--step) text-sm font-bold transition duration-300 motion-reduce:transition-none ${
        reached ? "bg-(--step) text-on-step" : "bg-surface text-(--step)"
      } ${number === current ? "scale-110 shadow-[0_0_0_4px_color-mix(in_srgb,var(--step)_25%,transparent)] adult:scale-100" : ""}`}
    >
      {number}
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
