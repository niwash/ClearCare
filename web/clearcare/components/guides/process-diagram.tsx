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
// in a narrow column from tablets.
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

export function ProcessDiagram({ steps, label }: { steps: readonly ProcessStep[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="reveal-stagger flex flex-col gap-7 md:max-w-sm xl:grid xl:max-w-none xl:auto-cols-fr xl:grid-flow-col xl:gap-7">
        {steps.map((step, index) => (
          <li key={step.title} style={stepColour(index + 1)} className="relative flex flex-col">
            {index > 0 && <Arrow />}
            <StepCard step={step} number={index + 1} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

function StepCard({ step, number }: { step: ProcessStep; number: number }) {
  return (
    <a
      href={`#${stepId(number)}`}
      // Its name is the step and its title: the step it goes to reads out the rest. It starts with
      // the card's own words (WCAG 2.5.3).
      aria-label={`Step ${number}: ${step.title}`}
      className="group flex h-full items-center gap-3 rounded-2xl border border-(--step)/50 bg-linear-to-b from-(--step)/15 to-surface p-3 text-ink no-underline shadow-sm transition duration-200 hover:border-(--step) hover:text-ink hover:shadow-lg focus-visible:border-(--step) motion-safe:hover:-translate-y-1 motion-reduce:transition-none md:flex-col md:gap-2 md:p-4 md:text-center adult:border-2 adult:border-(--step) adult:bg-none adult:shadow-none adult:hover:translate-y-0 adult:hover:shadow-none"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--step) text-on-step shadow-md transition-transform duration-200 motion-safe:group-hover:scale-110 md:size-12 adult:shadow-none adult:group-hover:scale-100">
        <Icon name={step.icon} className="size-5 md:size-6" />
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
    <span aria-hidden className="absolute inset-x-0 -top-7 grid h-7 place-items-center text-ink-muted xl:inset-x-auto xl:inset-y-0 xl:-left-7 xl:h-auto xl:w-7">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4 xl:-rotate-90">
        <path d="M12 5v14M6 13l6 6 6-6" />
      </svg>
    </span>
  );
}
