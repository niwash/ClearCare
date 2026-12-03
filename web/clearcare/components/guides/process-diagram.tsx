// components/guides/process-diagram.tsx
// The steps of a guide as a simple diagram that can be used (CCARE-325), in place of a flowchart
// picture: each step a short card in its own colour, with its icon in a disc and a few words,
// joined by arrows. Only the steps: what happens within one and what to do if a question's answer
// is no are in the steps below. Each card is a link down to the step in full, whose heading has
// the same colour, so the eye can match the two; it lifts as it is pointed at, and the step it goes
// to shows a ring in that colour. Plain links, so it works without JavaScript. The cards slide up
// one after another as the diagram comes into view (reveal-stagger, slide-up.tsx); the lift and
// the slide are left out with reduced motion and in the adult-centred design.
//
// From xl the cards are in one row, all the same height. Below that they stack with arrows down,
// in a narrow column from tablets. Where the steps split into two paths followed at the same time
// (flow), the paths are side by side when stacked, and one above the other in the row.
import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/icons";

export type ProcessStep = {
  title: string;
  // The few words in the diagram's card, when the title is too long for it.
  short?: string;
  icon: IconName;
  detail: string;
  // A list after the detail, each item with its own list under it if it has one, and a paragraph
  // after that.
  points?: { text: string; sub?: string[] }[];
  after?: string;
  // Something that happens within the step, such as the Care Needs Assessment that applying for
  // Fair Deal starts.
  part?: { title: string; icon: IconName; detail: string; ifNo?: string };
  // What to do if the step doesn't go your way, as a sentence: a way round, not a step.
  ifNo?: string;
  links?: { href: string; label: string }[];
};

// 1 to 6: the step colours in globals.css.
export function stepColour(number: number): CSSProperties {
  return { "--step": `var(--step-${number})` } as CSSProperties;
}

export function stepId(number: number) {
  return `step-${number}`;
}

// The order the diagram draws the steps in, by number: one after another, or two paths followed at
// the same time, side by side, that split from the step before them and join at the step after.
// Each path is in a band of its own with a label, such as "Meanwhile, find a home", so it is clear
// the two go on at once and aren't one after the other.
export type ProcessPath = { label: string; steps: readonly number[] };
export type ProcessFlow = readonly (number | readonly [ProcessPath, ProcessPath])[];

export function ProcessDiagram({
  steps,
  label,
  flow = steps.map((_, index) => index + 1),
}: {
  steps: readonly ProcessStep[];
  label: string;
  flow?: ProcessFlow;
}) {
  const card = (number: number) => <StepCard step={steps[number - 1]} number={number} />;
  return (
    <nav aria-label={label}>
      <ol className="reveal-stagger flex flex-col gap-8 md:max-w-xl xl:max-w-none xl:flex-row xl:items-center xl:justify-center xl:gap-10">
        {flow.map((item, index) =>
          typeof item === "number" ? (
            <li key={item} style={stepColour(item)} className={`relative flex flex-col self-center break-inside-avoid ${ONE_CARD}`}>
              {/* A step after the paths is joined to them by the paths' own lines. */}
              {index > 0 && typeof flow[index - 1] === "number" && <Arrow />}
              {card(item)}
            </li>
          ) : (
            <li key={item.map((path) => path.label).join("-")} className="relative">
              <Fork />
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-1">
                {item.map((path, side) => (
                    // The lines go round the band, from outside its border.
                    <div key={path.label} className="relative flex">
                      <PathLines side={side === 0 ? "first" : "second"} />
                      <div className="flex flex-1 flex-col gap-2 rounded-3xl border-2 border-dashed border-line bg-surface/40 p-2 md:p-3 adult:bg-transparent">
                        <p className="text-center text-xs font-bold tracking-wider text-ink-muted uppercase xl:text-left">{path.label}</p>
                        {/* A path with fewer steps than the other has its cards in the middle of its band. */}
                        <ol aria-label={path.label} className="flex flex-1 flex-col justify-center gap-8 xl:flex-row xl:gap-10">
                          {path.steps.map((number, place) => (
                            <li key={number} style={stepColour(number)} className="relative flex flex-col break-inside-avoid xl:w-42">
                              {place > 0 && <Arrow />}
                              {card(number)}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                ))}
              </div>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

// Every card is the same shape and size, its icon above its words: the width of a card in one of the
// two paths, side by side when stacked (half the column, less its band's border and padding), and a
// set width in the row; tall enough for a title of three lines. On paper none is split across two
// pages (break-inside-avoid on its <li>).
const ONE_CARD = "w-[calc(50%-1.75rem)] md:w-[calc(50%-1.375rem)] xl:w-42";

function StepCard({ step, number }: { step: ProcessStep; number: number }) {
  return (
    <a
      href={`#${stepId(number)}`}
      // Its name is the step and its title: the step it goes to reads out the rest. It starts with
      // the card's own words (WCAG 2.5.3).
      aria-label={`Step ${number}: ${step.title}`}
      className="group flex h-full min-h-40 flex-col adult:min-h-44 items-center justify-center gap-1.5 rounded-2xl border border-(--step)/50 bg-linear-to-b from-(--step)/15 to-surface p-3 text-center text-ink no-underline shadow-sm transition duration-200 hover:border-(--step) hover:text-ink hover:shadow-lg focus-visible:border-(--step) motion-safe:hover:-translate-y-1 motion-reduce:transition-none adult:border-2 adult:border-(--step) adult:bg-none adult:shadow-none adult:hover:translate-y-0 adult:hover:shadow-none"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--step) text-on-step shadow-md [print-color-adjust:exact] transition-transform duration-200 motion-safe:group-hover:scale-110 adult:shadow-none adult:group-hover:scale-100">
        <Icon name={step.icon} className="size-5" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-xs font-bold tracking-wider text-(--step) uppercase">Step {number}</span>
        <span className="font-heading leading-snug font-semibold group-hover:underline">{step.short ?? step.title}</span>
      </span>
    </a>
  );
}

// Down into a stacked card, from above it; right into a card in a row, from the gap before it.
function Arrow() {
  return (
    <span aria-hidden className="absolute inset-x-0 -top-8 grid h-8 place-items-center text-ink-muted xl:inset-x-auto xl:inset-y-0 xl:-left-10 xl:h-auto xl:w-10">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4 xl:-rotate-90">
        <path d="M12 5v14M6 13l6 6 6-6" />
      </svg>
    </span>
  );
}

// The lines are drawn in the gaps around the paths, half a gap each: the step before the paths
// leads into the first half, where it splits, and the second half leads into each path; out of the
// paths it is the other way round. Stacked, the gaps are above and below; in a row, either side.
// A line is a filled box, which browsers leave out of print as a background unless told to keep it.
const LINE = "absolute bg-current [print-color-adjust:exact]";

// The stub from the step before the paths to where they split, and from where they join, with an
// arrowhead, to the step after.
function Fork() {
  return (
    <span aria-hidden className="contents text-ink-muted">
      <span className={`${LINE} -top-8 left-1/2 h-4 w-0.5 -translate-x-1/2 xl:hidden`} />
      <span className={`${LINE} top-1/2 -left-10 hidden h-0.5 w-5 -translate-y-1/2 xl:block`} />
      <Head className="-bottom-8 left-1/2 h-4 w-4 -translate-x-1/2 xl:hidden" />
      <Head className="top-1/2 -right-10 hidden h-4 w-5 -translate-y-1/2 xl:block" sideways />
    </span>
  );
}

// One path's half of the split and the join: a line across to the middle of the gap between the
// paths, and an arrow into the path's band; a line out of the band and across.
function PathLines({ side }: { side: "first" | "second" }) {
  const first = side === "first";
  // Stacked: across the gap above and below, to the path's centre.
  const across = first ? "left-1/2 -right-2" : "-left-2 right-1/2";
  // In a row: down or up the gap either side, to the path's middle.
  const along = first ? "top-1/2 -bottom-2" : "-top-2 bottom-1/2";
  return (
    <span aria-hidden className="contents text-ink-muted">
      <span className={`${LINE} -top-4 h-0.5 xl:hidden ${across}`} />
      <Head className="-top-4 left-1/2 h-4 w-4 -translate-x-1/2 xl:hidden" />
      <span className={`${LINE} -bottom-4 h-0.5 xl:hidden ${across}`} />
      <span className={`${LINE} -bottom-4 left-1/2 h-4 w-0.5 -translate-x-1/2 xl:hidden`} />
      <span className={`${LINE} -left-5 hidden w-0.5 xl:block ${along}`} />
      <Head className="top-1/2 -left-5 hidden h-4 w-5 -translate-y-1/2 xl:block" sideways />
      <span className={`${LINE} -right-5 hidden w-0.5 xl:block ${along}`} />
      <span className={`${LINE} top-1/2 -right-5 hidden h-0.5 w-5 -translate-y-1/2 xl:block`} />
    </span>
  );
}

// A short line ending in an arrowhead, down, or right when sideways, filling the box it is given.
function Head({ className, sideways = false }: { className: string; sideways?: boolean }) {
  return (
    <svg
      viewBox={sideways ? "0 0 20 16" : "0 0 16 16"}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`absolute overflow-visible ${className}`}
    >
      <path d={sideways ? "M0 8h19M14 3l5 5-5 5" : "M8 0v15M3 10l5 5 5-5"} />
    </svg>
  );
}
