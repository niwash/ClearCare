import type { CSSProperties, ReactNode } from "react";
import { JudgementIcon } from "@/components/centre/judgement-icon";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ChecklistBox, ChecklistIntro, StageProgress } from "@/components/guides/question-checklist";
import { StepTracker } from "@/components/guides/step-tracker";
import type { Judgement } from "@/lib/centres";
import { CENTRE_SECTION_TITLES } from "@/lib/centre-record";
import { getGuide } from "@/lib/guides";
import { Cite, References } from "@/components/ui/references";
import { pageReferences } from "@/lib/references";

const guide = getGuide("reading-inspection-reports");

export const metadata = guideMetadata(guide);

// Text from Research/Guides/HIQA_Guide.md (CCARE-56).

// What the guide says about HIQA's judgements, inspections and compliance plans follows HIQA's
// framework, which sets them out, and the National Standards it inspects against; cited in place
// and listed in a folded References (CCARE-299).
const REFS = pageReferences(["hiqaFramework", "hiqaStandards"]);

const JUDGEMENTS: { judgement: Judgement; label: string; meaning: string }[] = [
  { judgement: "compliant", label: "Compliant", meaning: "The requirement was met." },
  {
    judgement: "substantially-compliant",
    label: "Substantially Compliant",
    meaning: "The requirement was largely met, but some improvement was needed.",
  },
  { judgement: "not-compliant", label: "Not Compliant", meaning: "The requirement was not met and action was needed." },
];

const QUESTIONS = [
  "What has changed since this inspection, and how can that be verified?",
  "Have previously identified concerns been addressed?",
  "How are care plans, safety checks and staff training reviewed?",
  "How can residents raise complaints or access meaningful activities?",
];

// The steps, for the tracker; the titles are the cards' own.
const STEPS = [
  "Start with the basic information",
  "Understand how ClearCare shows the judgements",
  "Read why the inspector made each judgement",
  "Check for repeating issues and follow-ups",
  "Read how the provider will address discovered issues",
  "Use the report to ask informed questions",
];

// The quick checklist's ticks, kept apart from the Long-Term Care Checklist's.
const CHECKLIST_LIST = "hiqa-report-checklist";

// The guide in one colour, the site's brand colour, rather than the six step colours of The
// Process for Getting Long-Term Care: its steps are a different process.
const BRAND = { "--step": "var(--primary)" } as CSSProperties;

const CHECKLIST = [
  "Confirm the centre, date and inspection type.",
  "Read each judgement with the supporting evidence.",
  "Note the regulation or topic and the source page.",
  "Look for repeat findings and check later reports.",
  "Keep provider plans separate from inspector conclusions.",
  "Use the report to prepare questions—not to create a simple ranking of homes.",
];

function Prose({ children }: { children: ReactNode }) {
  return <div className="flex max-w-3xl flex-col gap-3 leading-relaxed">{children}</div>;
}

// One step of the guide as a card, open (CCARE-325), so the tracker beside the steps can follow
// them as they are read; they once opened one at a time (CCARE-164). The same card as the steps of
// The Process for Getting Long-Term Care: its number in a disc, a soft fade of the colour from its
// corner (plain in the adult-centred design), and clear of the tracker's bar when jumped to.
function Step({ number, children }: { number: number; children: ReactNode }) {
  return (
    <li
      id={`step-${number}`}
      className="flex scroll-mt-[calc(var(--header-offset)+6rem)] flex-col gap-4 rounded-2xl border border-line bg-linear-to-br from-(--step)/8 to-surface to-40% p-5 shadow-sm md:p-6 lg:scroll-mt-[calc(var(--header-offset)+1.5rem)] adult:bg-none adult:bg-surface adult:shadow-none"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-(--step) font-heading text-lg font-semibold text-on-step shadow-md md:size-12 md:text-xl adult:shadow-none"
        >
          {number}
        </span>
        <h2 className="font-heading text-xl font-semibold text-(--step) md:text-2xl">
          <span className="sr-only">Step {number}: </span>
          {STEPS[number - 1]}
        </h2>
      </div>
      {children}
    </li>
  );
}

export default function ReadingInspectionReportsGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* The steps with a tracker that stays in view as they scroll, as in the other guides
          (CCARE-325): beside them from desktop width, a bar under the header above them on smaller
          screens until they end. The quick checklist follows the steps, to tick through. */}
      <div style={BRAND} className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <div className="sticky top-(--header-offset) z-10 -mx-4 border-b border-line bg-page/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8 lg:top-[calc(var(--header-offset)+1.5rem)] lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <StepTracker
            items={STEPS.map((title, index) => ({ id: `step-${index + 1}`, title }))}
            label="Where you are in the steps"
            coloured={false}
          />
        </div>
        <div className="flex flex-col gap-4">
      <ol className="flex flex-col gap-4">
        <Step number={1}>
          <Prose>
            <p>
              Find the nursing home or centre name, the inspection date, and whether the inspection was announced or
              unannounced. You can find these on the first page of the report.
            </p>
          </Prose>
        </Step>

        <Step number={2}>
          <Prose>
            <p>
              HIQA uses judgement labels to show how the service met the relevant requirement at the time of inspection
              (<Cite reference={REFS.hiqaFramework} />).
              ClearCare shows every label with its own symbol, so you can spot them at a glance on a home’s{" "}
              <strong>{CENTRE_SECTION_TITLES.inspections}</strong> tab. Common labels include:
            </p>
            <ul className="divide-y divide-line-soft rounded-lg border border-line bg-surface">
              {JUDGEMENTS.map(({ judgement, label, meaning }) => (
                <li key={judgement} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-1">
                    <JudgementIcon judgement={judgement} size={16} />
                  </span>
                  {/* No word left alone on the last line, as for paragraphs (globals.css). */}
                  <span className="text-pretty">
                    <span className="font-semibold">{label}</span> — {meaning}
                  </span>
                </li>
              ))}
            </ul>
            <p>
              Always read the exact wording and context in the report. Do not treat one label as a complete summary of
              every aspect of a home’s care.
            </p>
            <p className="text-sm text-ink-muted">
              These are ClearCare&apos;s plain words for HIQA&apos;s labels. HIQA&apos;s own definitions are in its
              assessment-judgment framework (<Cite reference={REFS.hiqaFramework} />), and inspectors judge homes against
              its National Standards (<Cite reference={REFS.hiqaStandards} />) as well as the regulations.
            </p>
          </Prose>
        </Step>

        <Step number={3}>
          <Prose>
            <p>
              The findings section explains why inspectors reached a judgement. Look for specific observations, records
              reviewed, risks identified, and whether an issue was corrected during the inspection. For example, a report
              may describe fire doors or evacuation plans, maintenance problems, infection-control concerns, care-plan
              gaps, incident notifications, staffing or training, or residents’ rights and activities.
            </p>
          </Prose>
        </Step>

        <Step number={4}>
          <Prose>
            <p>
              If earlier reports are available, compare the same centre and relevant regulation or topic across
              inspection dates. Ask whether an issue has appeared before, whether the report describes improvement, and
              whether concerns remain. A single report may not show the full history, so avoid drawing conclusions
              without checking the available context.
            </p>
            <p>
              On ClearCare, a home’s <strong>{CENTRE_SECTION_TITLES.inspections}</strong> page shows each regulation’s
              result at every inspection we have, side by side.
            </p>
          </Prose>
        </Step>

        <Step number={5}>
          <Prose>
            <p>
              A provider may set out actions it intends to take in a compliance plan. Keep that response distinct from
              the inspector’s judgement: a promise or planned action is not proof that the issue was later resolved. Look
              for evidence in a subsequent report where available.
            </p>
            <p>
              On ClearCare, a home’s <strong>{CENTRE_SECTION_TITLES["how-the-home-responded"]}</strong> page takes the findings
              worth reading first and sets out what the inspector found, what the home said it would do, and how the
              regulation was judged when it was next checked.
            </p>
          </Prose>
        </Step>

        <Step number={6}>
          <Prose>
            <p>Examples of useful follow-up questions include:</p>
            <ul className="flex list-disc flex-col gap-2 pl-5">
              {QUESTIONS.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </Prose>
        </Step>
      </ol>

        <section
          aria-labelledby="checklist-h"
          className="flex flex-col gap-4 rounded-2xl border border-line bg-band p-5 md:p-6 adult:border-line"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 id="checklist-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
              Quick checklist
            </h2>
            <StageProgress questions={CHECKLIST} list={CHECKLIST_LIST} />
          </div>
          <ChecklistIntro list={CHECKLIST_LIST} clearLabel="Clear all ticks">
            Tick each one off as you read a report. Your ticks are kept on this device.
          </ChecklistIntro>
          {/* A box to tick beside each item; a ticked item's words turn muted. */}
          <ul className="divide-y divide-line-soft rounded-lg border border-line bg-surface">
            {CHECKLIST.map((item) => (
              <li key={item} className="group/q flex items-start py-0.5 pr-4 pl-1">
                <ChecklistBox question={item} list={CHECKLIST_LIST} />
                <span className="py-2.5 pl-1 group-has-[input:checked]/q:text-ink-muted">{item}</span>
              </li>
            ))}
          </ul>
        </section>
        </div>
      </div>

      {/* The one thing to remember, set apart in the brand colour. */}
      <section aria-labelledby="takeaway-h" className="brand-band flex max-w-4xl flex-col gap-3 rounded-lg p-5 md:p-6">
        <h2 id="takeaway-h" className="font-heading text-2xl font-semibold text-ink md:text-3xl">
          Final takeaway
        </h2>
        <p className="text-ink md:text-lg">
          Read the inspection date, judgement and supporting evidence together. Use the report to understand
          documented findings and prepare informed questions, rather than relying on a single label to make a
          decision.
        </p>
      </section>

      {/* The sources cited above, in full, folded (CCARE-299). */}
      <References references={REFS.list} />

      <GuideEnding current={guide} />
    </>
  );
}
