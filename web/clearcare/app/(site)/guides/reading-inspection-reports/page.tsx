import type { CSSProperties, ReactNode } from "react";
import { JudgementIcon } from "@/components/centre/judgement-icon";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ImageViewer } from "@/components/guides/image-viewer";
import { ChecklistBox, ChecklistIntro, StageProgress } from "@/components/guides/question-checklist";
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
  // Not one of HIQA's judgements but ClearCare's mark, in its words for it (JUDGEMENT_MEANINGS,
  // components/centre/judgement-icon.tsx; the glossary), as the grid of judgements shows it (CCARE-325).
  {
    judgement: "not-assessed",
    label: "Not assessed",
    meaning:
      "The inspection didn’t look at this regulation. This doesn’t mean it was met or not. This is ClearCare’s mark, not one of HIQA’s judgements.",
  },
];

const QUESTIONS = [
  "What has changed since this inspection, and how can that be verified?",
  "Have previously identified concerns been addressed?",
  "How are care plans, safety checks and staff training reviewed?",
  "How can residents raise complaints or access meaningful activities?",
];

// The steps, for the tracker; the titles are the cards' own.
const STEPS = [
  "Start with the report’s basic information",
  "How ClearCare shows the judgements",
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

// Side by side (CCARE-325): a part of a real HIQA report, and the same thing on ClearCare, so a
// reader can match what they see in a report to what the site shows. All from one home's
// inspections, Regulation 17: Premises, judged Not compliant on 3 October 2025 and again on 17 April
// 2026. The home's name, its provider and a named part of the building are blacked out, on both
// sides, so the guide doesn't single out a home. The report parts are cropped from the PDFs, the
// ClearCare parts captured from the home's tabs; a red outline marks the part each step is about.
// HIQA is credited under each part of a report.
type Picture = { src: string; width: number; height: number; alt: string };
// A tab's name, as the guide names every tab: in bold (CCARE-325).
function Tab({ section }: { section: keyof typeof CENTRE_SECTION_TITLES }) {
  return <strong>{CENTRE_SECTION_TITLES[section]}</strong>;
}

type ComparisonProps = { hiqa: Picture; clearcare: Picture; hiqaNote: string; clearcareNote: ReactNode };

const PICTURES = "/guides/inspection-reports";
const HIQA_CREDIT = "Source: HIQA inspection report.";

const COMPARE = {
  judgements: {
    hiqa: {
      src: `${PICTURES}/step2-hiqa-judgements.png`,
      width: 1351,
      height: 1099,
      alt: "The table of judgements at the end of a HIQA inspection report: each regulation with Compliant, Substantially compliant or Not compliant. Regulation 17: Premises, outlined, is Not compliant.",
    },
    hiqaNote: "The table of judgements in Appendix 1, near the end of the report",
    clearcare: {
      src: `${PICTURES}/step2-clearcare-judgements.png`,
      width: 1484,
      height: 368,
      alt: "ClearCare's key of symbols for Compliant, Substantially compliant, Not compliant and Not assessed, and the same inspection on a home's Inspection history tab, with Premises outlined beside its Not compliant symbol.",
    },
    clearcareNote: (
      <>
        The key of symbols, and the same inspection on the <Tab section="inspections" /> tab
      </>
    ),
  },
  finding: {
    hiqa: {
      src: `${PICTURES}/step3-hiqa-finding.png`,
      width: 1381,
      height: 495,
      alt: "A finding in a HIQA report: under Regulation 9: Residents' rights, the inspector writes that residents could not always choose when to get up, as some reported delays with morning personal care. Judgment: Substantially compliant, outlined.",
    },
    hiqaNote: "What the inspector found, then the judgement it led to",
    clearcare: {
      src: `${PICTURES}/step3-clearcare-finding.png`,
      width: 1576,
      height: 771,
      alt: "The same finding on ClearCare's Key Issues Found tab: Residents' rights, Regulation 9, Substantially compliant, with the inspector's words quoted and the page of the report they are on. The judgement from that inspection, Substantially compliant, is outlined.",
    },
    clearcareNote: (
      <>
        The same finding, in the inspector&apos;s words, on the <Tab section="issues-found" /> tab
      </>
    ),
  },
  repeat: {
    hiqa: {
      src: `${PICTURES}/step4-hiqa-repeat.png`,
      width: 1354,
      height: 613,
      alt: "Regulation 17: Premises in the tables of two HIQA inspection reports, from 3 October 2025 and 17 April 2026. It is Not compliant in both.",
    },
    hiqaNote: "The same regulation in two reports, one after the other",
    clearcare: {
      src: `${PICTURES}/step4-clearcare-repeat.png`,
      width: 1405,
      height: 197,
      alt: "The Premises row on ClearCare's Inspection history tab, with a symbol for each inspection from September 2023 to April 2026: Substantially compliant four times, not looked at once, then Not compliant in October 2025 and April 2026.",
    },
    clearcareNote: (
      <>
        Every inspection of that regulation in one row, on the <Tab section="inspections" /> tab
      </>
    ),
  },
  response: {
    hiqa: {
      src: `${PICTURES}/step5-hiqa-response.png`,
      width: 1394,
      height: 975,
      alt: "The compliance plan in a HIQA report. Under Regulation 17: Premises, Not Compliant, the home lists what it will do, such as a maintenance plan, repainting, repairing wardrobes and replacing worn equipment. The name of a part of the building is blacked out.",
    },
    hiqaNote: "The home's compliance plan, at the end of the report",
    clearcare: {
      src: `${PICTURES}/step5-clearcare-response.png`,
      width: 1560,
      height: 1536,
      alt: "The same plan on ClearCare's Nursing Home Responses tab: Premises, Regulation 17, Not compliant, found 3 October 2025, then Not compliant again, and under it what the compliance plan says, with the date to put it right. The name of a part of the building is blacked out.",
    },
    clearcareNote: (
      <>
        The same plan on the <Tab section="how-the-home-responded" /> tab
      </>
    ),
  },
} satisfies Record<string, ComparisonProps>;

// Side by side from desktop width, the report on the left, now that the sections take the page's
// whole width; one under the other on narrower screens, where side by side each would be too narrow
// for a report's words to be read. Each opens full size when selected.
function Comparison({ hiqa, clearcare, hiqaNote, clearcareNote }: ComparisonProps) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
      <figure className="flex flex-col gap-2">
        <span className="text-sm font-bold tracking-wider text-ink-muted uppercase">In a HIQA report</span>
        <ImageViewer {...hiqa} priority={false} />
        <figcaption className="flex flex-col gap-0.5 text-sm">
          <span>{hiqaNote}</span>
          <span className="text-ink-muted">{HIQA_CREDIT}</span>
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <span className="text-sm font-bold tracking-wider text-(--step) uppercase">On ClearCare</span>
        <ImageViewer {...clearcare} priority={false} />
        <figcaption className="text-sm">{clearcareNote}</figcaption>
      </figure>
    </div>
  );
}

function Prose({ children }: { children: ReactNode }) {
  return <div className="flex max-w-3xl flex-col gap-3 leading-relaxed">{children}</div>;
}

// One part of the guide as a plain section across the page's whole width (CCARE-325), headed by its
// title and parted from the one before by a line, rather than a numbered step in a card beside a
// tracker, so its words and pictures have the room. They once opened one at a time (CCARE-164).
function Step({ number, children }: { number: number; children: ReactNode }) {
  return (
    <section
      id={`step-${number}`}
      aria-labelledby={`step-${number}-h`}
      className="flex scroll-mt-[calc(var(--header-offset)+1.5rem)] flex-col gap-4 border-t border-line pt-8 first:border-t-0 first:pt-0"
    >
      <h2 id={`step-${number}-h`} className="font-heading text-2xl font-semibold md:text-3xl">
        {STEPS[number - 1]}
      </h2>
      {children}
    </section>
  );
}

// The tabs of a home's page on ClearCare, each in its tab's colour (centreTabs, lib/centre-record.ts)
// and with what it shows in the words of its own page, so a reader knows where each part of a
// report ends up (CCARE-325).
const TABS: { label: string; band: string; shows: string }[] = [
  {
    label: "Overview",
    band: "bg-page",
    shows: "The home at a glance: what has changed lately, about the home, and what it offers, such as its types of care, rooms, activities and facilities.",
  },
  {
    label: CENTRE_SECTION_TITLES.inspections,
    band: "bg-band",
    shows: "What has happened at the home over time, such as each inspection and changes to its registration, and how each regulation it has fallen short on was judged at every inspection.",
  },
  {
    label: CENTRE_SECTION_TITLES["issues-found"],
    band: "bg-tint-gold",
    shows: "The findings from the home's reports most worth reading first, in the inspector's own words.",
  },
  {
    label: CENTRE_SECTION_TITLES["how-the-home-responded"],
    band: "bg-tint-sage",
    shows: "For each issue found: what the inspector found, what the compliance plan says, and how it was next judged, if it has been.",
  },
  {
    label: CENTRE_SECTION_TITLES["what-to-ask"],
    band: "bg-tint-blue",
    shows: "Questions to take with you when you visit or call the home, to print or keep on your phone.",
  },
];

// The first section: the tabs, each a tab shape sitting on the line under it, as on a home's page,
// with what it shows beside it from tablet width and under it on phones.
function TabsSection() {
  return (
    <section aria-labelledby="tabs-h" className="flex flex-col gap-4">
      <h2 id="tabs-h" className="font-heading text-2xl font-semibold md:text-3xl">
        How ClearCare summarises reports
      </h2>
      {/* Lines of even length, so no word or two is left alone on the last (CCARE-325). */}
      <p className="leading-relaxed text-balance">
        Each home on ClearCare has five tabs. They set out what HIQA&apos;s inspection reports say about the home in
        different ways:
      </p>
      <dl className="flex flex-col gap-4 md:gap-3">
        {TABS.map((tab) => (
          <div key={tab.label} className="flex flex-col gap-2 border-b border-ink/30 md:flex-row md:items-end md:gap-6">
            <dt className="shrink-0 md:w-60">
              <span className={`inline-flex rounded-t-xl border border-b-0 border-ink/40 px-4 py-2 font-semibold ${tab.band}`}>
                {tab.label}
              </span>
            </dt>
            <dd className="pb-2 leading-relaxed text-balance">{tab.shows}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function ReadingInspectionReportsGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* The sections one after another, then the quick checklist to tick through (CCARE-325). */}
      <div style={BRAND} className="flex flex-col gap-10">
      <div className="flex flex-col gap-8">
        <TabsSection />
        <Step number={1}>
          <Prose>
            <p>
              On the first page of a HIQA report, find the nursing home or centre name, the inspection date, and
              whether the inspection was announced or unannounced.
            </p>
            <p>
              On ClearCare, the home&apos;s name is at the top of its page, and its <Tab section="inspections" /> tab
              lists each inspection with its date, whether it was announced, and a link to the full report on
              HIQA&apos;s website while HIQA still has it online.
            </p>
          </Prose>
        </Step>

        <Step number={2}>
          <Prose>
            <p>
              HIQA uses judgements to show how the service met the relevant requirement at the time of
              inspection<Cite reference={REFS.hiqaFramework} />.
              ClearCare shows every judgement with its own symbol, so you can spot them at a glance on a home’s{" "}
              <strong>{CENTRE_SECTION_TITLES.inspections}</strong> tab. Its symbols are:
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
              Always read the exact wording and context in the report. Do not treat one judgement as a complete summary of
              every aspect of a home’s care.
            </p>
            <p className="text-sm text-ink-muted">
              These are ClearCare&apos;s plain words for HIQA&apos;s judgements. HIQA&apos;s own definitions are in its
              assessment-judgment framework<Cite reference={REFS.hiqaFramework} />, and inspectors judge homes against
              its National Standards<Cite reference={REFS.hiqaStandards} /> as well as the regulations.
            </p>
          </Prose>
          <Comparison {...COMPARE.judgements} />
        </Step>

        <Step number={3}>
          <Prose>
            <p>
              The findings section explains why inspectors reached a judgement. Look for specific observations, records
              reviewed, risks identified, and whether an issue was corrected during the inspection.
            </p>
          </Prose>
          <Comparison {...COMPARE.finding} />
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
              On ClearCare, a home’s <strong>{CENTRE_SECTION_TITLES.inspections}</strong> tab shows, side by side, how
              each regulation it has fallen short on was judged at every inspection we have, and lists the regulations
              it was always found to meet.
            </p>
          </Prose>
          <Comparison {...COMPARE.repeat} />
        </Step>

        <Step number={5}>
          <Prose>
            {/* From the reports' own compliance plans (CCARE-325), which only a report with a regulation not
                fully met has: each such regulation, how the provider will comply, and a date, set by the
                inspector where the risk is high; and HIQA's note where a plan "does not adequately assure
                the Chief Inspector". */}
            <p>
              A report that finds a regulation not fully met ends with the provider&apos;s compliance plan. The
              provider is the company or organisation that runs the home. For each regulation it didn&apos;t fully
              meet, the plan sets out what it will do to put things right, and a date to have it done by. Where the risk
              is high, the inspector sets that date.
            </p>
            <p>
              Read the plan as a promise, not proof. HIQA may add a note that a plan doesn&apos;t give enough assurance
              that the home will comply. Whether the work was done only shows at a later inspection, so check the next
              report where there is one.
            </p>
            <p>
              On ClearCare, a home&apos;s <Tab section="how-the-home-responded" /> tab puts the plan for each
              issue listed between what the inspector found and how the regulation was next judged, if it has been.
            </p>
          </Prose>
          <Comparison {...COMPARE.response} />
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
      </div>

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

      {/* The one thing to remember, set apart in the brand colour. */}
      <section aria-labelledby="takeaway-h" className="brand-band flex max-w-4xl flex-col gap-3 rounded-lg p-5 md:p-6">
        <h2 id="takeaway-h" className="font-heading text-2xl font-semibold text-ink md:text-3xl">
          Final takeaway
        </h2>
        <p className="text-ink md:text-lg">
          Read the inspection date, judgement and supporting evidence together. Use the report to understand
          documented findings and prepare informed questions, rather than relying on a single judgement to make a
          decision.
        </p>
      </section>

      {/* The sources cited above, in full, folded (CCARE-299). */}
      <References references={REFS.list} />

      <GuideEnding current={guide} />
    </>
  );
}
