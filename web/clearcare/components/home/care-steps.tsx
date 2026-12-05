// components/home/care-steps.tsx
// The steps of getting long-term care, under the first screen (CCARE-327): each step a stop on one
// line, its number in a circle of the step's colour and its name, a link to that step in The Process
// for Getting Long-Term Care. The names are the guide's own (lib/long-term-care-steps.ts), as its
// tracker shows them. Across the page from desktop width, with the button at the right of the
// heading; down the page on smaller screens, with the button under the steps. The welcome tour's
// last step points here (welcome-tour.tsx).
import Link from "next/link";
import { stepColour, stepId } from "@/components/guides/process-diagram";
import { actionLinkClass } from "@/components/ui/classes";
import { LONG_TERM_CARE_STEPS } from "@/lib/long-term-care-steps";

const GUIDE = "/guides/getting-long-term-care";

export function CareSteps() {
  return (
    <section
      aria-labelledby="care-steps-h"
      data-tour="steps"
      className="reveal grid scroll-mt-6 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-8"
    >
      <div className="flex min-w-0 flex-col items-start gap-2">
        {/* On a phone it breaks between the two halves, never inside "long-term". */}
        <h2 id="care-steps-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
          <span className="whitespace-nowrap">Getting long-term</span>{" "}
          <span className="whitespace-nowrap">care, step by step</span>
        </h2>
        <p className="text-ink-muted md:text-lg">From the first conversation to moving in.</p>
      </div>

      {/* A line joins each circle to the next: down from it on smaller screens, across to the next
          column from desktop width. The underline goes on the name alone, so the number in its circle
          stays clear; dark until pointed at, so the row doesn't outweigh the example above. */}
      <ol className="flex flex-col lg:col-span-2 lg:row-start-2 lg:grid lg:grid-cols-6 lg:gap-x-6">
        {LONG_TERM_CARE_STEPS.map((step, index) => {
          const number = index + 1;
          return (
            <li key={step.title} style={stepColour(number)} className="relative pb-5 last:pb-0 lg:pb-0">
              {number < LONG_TERM_CARE_STEPS.length && (
                <span
                  aria-hidden
                  className="absolute top-8 bottom-0 left-[15px] w-0.5 bg-line lg:top-[19px] lg:bottom-auto lg:left-10 lg:-right-6 lg:h-0.5 lg:w-auto"
                />
              )}
              <Link
                href={`${GUIDE}#${stepId(number)}`}
                className="group flex w-fit items-center gap-4 text-ink no-underline lg:flex-col lg:items-start lg:gap-3"
              >
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-(--step) bg-surface text-sm font-bold text-(--step) lg:size-10 lg:text-base"
                >
                  {number}
                </span>
                {/* Always underlined in Easier to read, as its links are. */}
                <span className="font-heading text-lg leading-snug font-semibold group-hover:underline group-focus-visible:underline adult:underline adult:decoration-2">
                  {step.short ?? step.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <Link href={GUIDE} className={`${actionLinkClass} justify-self-start lg:col-start-2 lg:row-start-1 lg:self-end`}>
        See the steps <span aria-hidden>→</span>
      </Link>
    </section>
  );
}
