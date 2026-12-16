// components/centre/promise-trail.tsx
// One regulation's story on How the home responded (CCARE-207, CCARE-212): what the inspector found, what
// the compliance plan says, and how the regulation was next judged, told down a timeline rather than
// in three technical columns. One found again at the latest inspection ends with the plan that answers
// that (CCARE-386). Closed, it says the whole story in a line, with how it ended; open, each step has
// the report's own words and where they are.
import { formatDate, highlightAnchor, trailAnchor, type Inspection, type PromiseTrail as Trail } from "@/lib/centres";
import { CENTRE_SECTION_TITLES } from "@/lib/home-address";
import { ShowHide } from "@/components/ui/chevron";
import { ShowLess } from "@/components/ui/show-less";
import type { ReactNode } from "react";
import { askTheHome, FullText, inspectionDate, JudgementChip, OutcomePill, Quotes, RiskRating, SourceLink, trailOutcome } from "./finding-bits";
import { RegulationThemeIcon } from "./regulation-theme-icon";
import { sectionCardClass, sectionScrollMargin } from "./section-icon";

// One step of the timeline: a dot on the line, a heading with its date, and what happened.
function Step({ dot, title, date, last = false, children }: { dot: ReactNode; title: string; date?: string; last?: boolean; children: ReactNode }) {
  return (
    <li className="relative flex gap-4">
      {/* The line down to the next step. */}
      {!last && <span aria-hidden className="absolute top-8 bottom-0 left-[0.9375rem] w-px bg-line" />}
      <span aria-hidden className="relative grid size-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-muted">
        {dot}
      </span>
      <div className={`flex min-w-0 flex-1 flex-col gap-3 pt-1 ${last ? "" : "pb-8"}`}>
        <h4 className="flex flex-wrap items-baseline gap-x-2.5 font-semibold text-ink">
          {title}
          {date && <span className="text-sm font-normal text-ink-muted">{date}</span>}
        </h4>
        {children}
      </div>
    </li>
  );
}

type PlanStepProps = {
  title: string;
  date?: string;
  risk?: string;
  // The trail of the finding the plan answers.
  trail: Trail;
  inspections: Inspection[];
  last?: boolean;
  children?: ReactNode;
};

// What a compliance plan says: HIQA's comment on it first, out of a response that can run over pages;
// its passages that state a deadline, with the whole response to open under them, or else the whole
// response; and its dates to comply.
function PlanStep({ title, date, risk, trail, inspections, last, children }: PlanStepProps) {
  const { finding, promises, response, datesToComply } = trail;
  // The plan is of the provider that ran the home then, which may not be the one that runs it now.
  const provider = inspections.find((inspection) => inspection.id === finding.inspectionId)?.provider;
  const latestProvider = inspections.at(-1)?.provider;

  return (
    <Step dot={<SpeechDot />} title={title} date={date} last={last}>
      {risk && <RiskRating risk={risk} />}
      {provider && latestProvider && provider !== latestProvider && (
        <p className="text-small text-ink-muted">Registered provider at the time: {provider}</p>
      )}
      {response?.hiqaComment && (
        <div className={quotePanelClass}>
          <p className="text-sm font-semibold text-ink">HIQA&apos;s comment on the plan</p>
          <p className="leading-relaxed">“{response.hiqaComment}”</p>
        </div>
      )}
      {promises.map((promise) => (
        <div key={promise.label} className={quotePanelClass}>
          <p className="text-sm font-semibold text-ink">
            {promise.title ?? "Promised"}
            {promise.due && <span className="font-normal text-ink-muted"> · by {promise.due}</span>}
          </p>
          <p className="leading-relaxed">“{promise.quote}”</p>
          <SourceLink source={promise.source} />
        </div>
      ))}
      {response && (
        <>
          {promises.length > 0 ? <FullText what="response" quotes={response.quotes} /> : <Quotes quotes={response.quotes} />}
          <SourceLink source={response.source} />
        </>
      )}
      {promises.length === 0 && !response && (
        <p className="text-ink-muted">ClearCare doesn&apos;t have the home&apos;s response for this one.</p>
      )}
      {datesToComply && (
        <p className="text-small text-ink-muted">
          The compliance plan gives {datesToComply.map(formatDate).join(" and ")} as the
          date to put it right.
        </p>
      )}
      {children}
    </Step>
  );
}

const quotePanelClass = "flex max-w-3xl flex-col gap-1.5 rounded-xl bg-surface-muted px-4 py-3 adult:rounded-md";

type PromiseTrailProps = {
  trail: Trail;
  inspections: Inspection[];
  // Issues found, where the regulation's highlight is (CCARE-212).
  highlightsHref: string;
  // What to ask, the questions to take on a visit.
  questionsHref: string;
};

export function PromiseTrail({ trail, inspections, highlightsHref, questionsHref }: PromiseTrailProps) {
  const { regulation, finding, followUp, orderUnknown, latest } = trail;
  const findingDate = inspectionDate(inspections, finding.inspectionId);
  const followUpDate = followUp && inspectionDate(inspections, followUp.inspectionId, followUp.date);
  const outcome = trailOutcome(trail);
  const question = askTheHome(outcome, findingDate);
  // The question to take to the home, which depends on how it ended. It closes the last step.
  const worthAsking = (
    <p className="flex max-w-3xl items-start gap-2.5 rounded-xl bg-tint-blue px-4 py-3 text-sm text-on-tint-blue adult:rounded-md adult:border adult:border-line">
      <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5" />
      </svg>
      <span>
        <span className="font-semibold">Worth asking the home:</span> {question}{" "}
        <a href={questionsHref} className="font-semibold whitespace-nowrap text-on-tint-blue print:hidden">
          All questions <span aria-hidden>→</span>
        </a>
      </span>
    </p>
  );

  return (
    // A card that opens, like a guide's section, but with no shared name, so opening one leaves the
    // others as they are. The id is what the highlights and the grid of judgments link to, from their
    // own pages (CCARE-212); SectionAccordion opens it on arrival. "group/section" keeps Show/Hide to it.
    <details id={trailAnchor(regulation)} className={`group/section ${sectionScrollMargin} ${sectionCardClass}`}>
      <summary className="flex cursor-pointer list-none flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7 [&::-webkit-details-marker]:hidden">
        {/* The same heading as the regulation's card on Key Issues Found (centre-highlights.tsx), so the
            two read as the same regulation: its theme's icon, the title with its number beside it, and
            the judgement with when it was found under them. */}
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex items-start gap-3">
            <RegulationThemeIcon number={regulation.number} size="small" className="md:mt-0.5" />
            <h3 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-heading text-xl font-semibold text-ink md:text-2xl">{regulation.title}</span>
              <span className="text-sm font-medium text-ink-muted">Regulation {regulation.number}</span>
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <JudgementChip judgement={finding.judgement} />
            <p className="font-semibold text-ink">
              {findingDate && `Found ${findingDate}`}
              <span className="sr-only">, then {outcome.label}</span>
            </p>
          </div>
        </div>
        {/* flex-wrap (CCARE-287): on a phone in Easier to Read, a long outcome ("To be checked at
            next inspection") left no room for Show, which ran out of the card. */}
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <OutcomePill outcome={outcome} />
          <ShowHide group="section" className="print:hidden" />
        </div>
      </summary>

      <div className="border-t border-line-soft px-5 pt-6 pb-6 md:px-7">
        <ol className="flex flex-col">
          <Step dot={<SearchDot />} title="What the inspector found" date={findingDate}>
            <div className="flex flex-wrap items-center gap-2">
              <JudgementChip judgement={finding.judgement} />
              {finding.risk && <RiskRating risk={finding.risk} />}
            </div>
            <Quotes quotes={finding.quotes} />
            <SourceLink source={finding.source} />
          </Step>

          <PlanStep title="What the compliance plan says" trail={trail} inspections={inspections} />

          <Step dot={<FlagDot />} title="What happened next" date={followUpDate} last={!latest}>
            {followUp ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {followUp.printedJudgement ? (
                    <span className="text-sm font-semibold">Judged “{followUp.printedJudgement}”</span>
                  ) : (
                    <JudgementChip judgement={followUp.judgement} />
                  )}
                  {/* Only when it adds to the judgement beside it, which the pill otherwise repeats. */}
                  {outcome.kind === "not-checked" && <OutcomePill outcome={outcome} />}
                </div>
                {/* Of the reports we have: a thematic inspection, which judges no regulations, can be on
                    the inspection history in between. */}
                {followUp.judgement === "not-assessed" && (
                  <p className="text-ink-muted">This inspection didn&apos;t judge the regulation again.</p>
                )}
                {(followUp.between ?? 0) > 0 && (
                  <p className="text-sm text-ink-muted">
                    {followUp.between === 1 ? "The report we have in between doesn't" : `The ${followUp.between} reports we have in between don't`} judge it.
                  </p>
                )}
                {(followUp.notAssessedSince ?? 0) > 0 && (
                  <p className="text-sm text-ink-muted">Nor does any later report we have.</p>
                )}
                {followUp.quotes && followUp.source && (
                  <>
                    <Quotes quotes={followUp.quotes} />
                    <SourceLink source={followUp.source} />
                  </>
                )}
              </>
            ) : (
              <p className="text-ink-muted">
                {orderUnknown
                  ? "Two reports share the date it was next looked at, so we can't tell which came first. Both are in the inspection history."
                  : "There hasn't been an inspection since, so we don't know yet."}
              </p>
            )}
            {!latest && worthAsking}
          </Step>

          {latest && (
            <PlanStep
              title="What the latest compliance plan says"
              date={inspectionDate(inspections, latest.finding.inspectionId)}
              risk={latest.finding.risk}
              trail={latest}
              inspections={inspections}
              last
            >
              {worthAsking}
            </PlanStep>
          )}
        </ol>

        {/* Back to the regulation's highlight on Issues found, so nobody has to look for
            where they came from. Every trail has one: trails are only made for highlighted regulations. */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 print:hidden">
          <a
            href={`${highlightsHref}#${highlightAnchor(regulation)}`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold tap-target"
          >
            <span aria-hidden>←</span> Back to {CENTRE_SECTION_TITLES["issues-found"]}
          </a>
          {/* Closes the story from its end, as it can be long. */}
          <ShowLess className="print:hidden" />
        </div>
      </div>
    </details>
  );
}

// The timeline's dots: a magnifier for the finding, a speech bubble for the promise, a flag for the outcome.
const dotProps = { viewBox: "0 0 24 24", className: "size-4", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function SearchDot() {
  return (
    <svg {...dotProps}>
      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
    </svg>
  );
}

function SpeechDot() {
  return (
    <svg {...dotProps}>
      <path d="M4 5h16v11H9l-5 4z" />
    </svg>
  );
}

function FlagDot() {
  return (
    <svg {...dotProps}>
      <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
    </svg>
  );
}
