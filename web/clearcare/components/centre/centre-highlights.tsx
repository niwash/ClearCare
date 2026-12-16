// components/centre/centre-highlights.tsx
// Issues found (CCARE-207, CCARE-212): the regulations a family should read about before
// anything else, each as an open block rather than a row of a table, so it reads as something
// found at the home rather than a record. Each has the judgement as a chip and why it's here in
// plain words, the inspector's own words as a quote, and a line saying what the plan for it promised
// and how it stands, which links to the full story on How the home responded. Under them, each closed
// to a line, the earlier findings no later report judges again (CCARE-385).
import {
  formatDate,
  formatMonth,
  highlightAnchor,
  trailAnchor,
  type Highlight,
  type Inspection,
  type ISODate,
  type PromiseTrail,
  type RegulationHistory,
} from "@/lib/centres";
import Link from "next/link";
import { RecordPrintButton } from "@/components/centre/record-print";
import { SectionAccordion } from "@/components/guides/section-accordion";
import { ShowHide } from "@/components/ui/chevron";
import { RegulationThemeIcon } from "./regulation-theme-icon";
import { EarlierFindings, FullText, JudgementChip, OutcomePill, SourceLink, trailOutcome } from "./finding-bits";
import { sectionCardClass, sectionHeadingClass, sectionScrollMargin } from "./section-icon";

const COUNT_WORDS = ["", "one", "two", "three", "four", "five", "six"];

// Why the regulation is here, in plain words.
function reason({ rule, dates }: Highlight, datesToComply: ISODate[] = []) {
  switch (rule) {
    case "not-compliant-latest":
      return `At the latest inspection, ${formatDate(dates[0])}`;
    case "repeated":
      // With the span they cover, oldest to latest, so "in a row" has dates to go by.
      return `Not fully compliant at ${COUNT_WORDS[dates.length] ?? dates.length} inspections in a row · ${formatMonth(dates[0])} – ${formatMonth(dates.at(-1)!)}`;
    case "not-rejudged": {
      // The plan's table gives each part of the regulation a date, so there can be several.
      const last = [...datesToComply].sort().at(-1);
      return `${formatDate(dates[0])}${last ? ` · ${datesToComply.length > 1 ? "Latest date" : "Date"} to comply ${formatDate(last)}` : ""}`;
    }
  }
}

type CentreHighlightsProps = {
  highlights: Highlight[];
  trails: PromiseTrail[];
  inspections: Inspection[];
  history: RegulationHistory[];
  hiqaCheckedAt: string | null;
  // The page the trails are on, How the home responded (CCARE-212).
  trailsHref: string;
  // The inspection history, where every regulation is (CCARE-212).
  inspectionsHref: string;
};

export function CentreHighlights({ highlights, trails, inspections, history, hiqaCheckedAt, trailsHref, inspectionsHref }: CentreHighlightsProps) {
  if (highlights.length === 0) return null;

  const current = highlights.filter(({ rule }) => rule !== "not-rejudged");
  const earlier = highlights.filter(({ rule }) => rule === "not-rejudged");
  const trailOf = ({ regulation }: Highlight) => trails.find((trail) => trail.regulation.number === regulation.number);
  // The inspection the rules for current issues go by (addFindings). A highlight comes from an
  // inspection that judged regulations, so there is one.
  const latestJudged = inspections.filter((inspection) => inspection.regulationJudgements).at(-1)!;
  const judged = history.filter(({ results }) => results[latestJudged.id]).length;

  return (
    <section id="first" aria-labelledby="first-h" className={`${sectionScrollMargin} flex flex-col gap-6`}>
      <div className="flex flex-col gap-1.5">
        {/* Every regulation is on the inspection history, for anyone who wants more than these. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="first-h" className={sectionHeadingClass}>
            Key Issues Found
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <RecordPrintButton />
            <Link
            href={inspectionsHref}
            className="inline-flex min-h-11 items-center gap-1.5 self-center rounded-full border border-line bg-surface px-4 text-sm font-semibold whitespace-nowrap text-ink no-underline hover:border-primary hover:text-ink adult:rounded-md adult:underline print:hidden"
          >
            See all regulations <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
        {/* What makes a current issue, in the order of the rules in addFindings (lib/findings.ts), so
            the name isn't read as only repeats (CCARE-374). */}
        <p className="max-w-3xl text-ink">
          Regulations found Not compliant at the latest inspection, or not fully compliant at the last two or more
          inspections in a row.
        </p>
      </div>

      {current.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {current.map((highlight) => (
            // The id is what the regulation's trail links back up to.
            <li
              key={highlight.regulation.number}
              id={highlightAnchor(highlight.regulation)}
              className={`${sectionScrollMargin} flex flex-col gap-4 rounded-2xl bg-surface p-5 shadow-sm break-inside-avoid md:p-7 adult:rounded-lg adult:border adult:border-line adult:shadow-none`}
            >
              <HighlightHeading highlight={highlight} trail={trailOf(highlight)} />
              <HighlightBody highlight={highlight} trail={trailOf(highlight)} trailsHref={trailsHref} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={`${sectionCardClass} max-w-3xl p-5 md:p-6`}>
          Nothing from the latest inspection, {formatDate(latestJudged.date)}, meets the rules for this page. We have its
          judgements on {judged} {judged === 1 ? "regulation" : "regulations"}.
        </p>
      )}

      {earlier.length > 0 && (
        <EarlierFindings hiqaCheckedAt={hiqaCheckedAt}>
          {/* Opens the one a link points at. */}
          <SectionAccordion />
          {earlier.map((highlight) => (
            // Closed to a line, so a finding of years ago doesn't look as pressing as a current one.
            <details
              key={highlight.regulation.number}
              id={highlightAnchor(highlight.regulation)}
              className={`group/section ${sectionScrollMargin} ${sectionCardClass}`}
            >
              <summary className="flex cursor-pointer list-none flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7 [&::-webkit-details-marker]:hidden">
                <HighlightHeading highlight={highlight} trail={trailOf(highlight)} />
                <ShowHide group="section" className="print:hidden" />
              </summary>
              <div className="flex flex-col gap-4 border-t border-line-soft px-5 py-6 md:px-7">
                <HighlightBody highlight={highlight} trail={trailOf(highlight)} trailsHref={trailsHref} />
              </div>
            </details>
          ))}
        </EarlierFindings>
      )}
    </section>
  );
}

type HighlightProps = { highlight: Highlight; trail?: PromiseTrail };

// What it is first, as the block's heading, then how it was judged and when, both in full ink so
// neither is missed.
function HighlightHeading({ highlight, trail }: HighlightProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      {/* Its theme's icon before it (CCARE-298), as on the regulations page. */}
      <div className="flex items-start gap-3">
        <RegulationThemeIcon number={highlight.regulation.number} size="small" className="md:mt-0.5" />
        <h3 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="font-heading text-xl font-semibold text-ink md:text-2xl">{highlight.regulation.title}</span>
          <span className="text-sm font-medium text-ink-muted">Regulation {highlight.regulation.number}</span>
        </h3>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <JudgementChip judgement={highlight.judgement} />
        <span className="font-semibold text-ink">{reason(highlight, trail?.datesToComply)}</span>
      </div>
    </div>
  );
}

// The inspector's words, where they are in the report, and what happened next.
function HighlightBody({ highlight, trail, trailsHref }: HighlightProps & Pick<CentreHighlightsProps, "trailsHref">) {
  const quoted = highlight.sources.length > 0;

  return (
    <>
      <figure className="flex flex-col gap-2 border-l-2 border-line pl-4 md:pl-5">
        <blockquote className={quoted ? "max-w-3xl text-lg leading-relaxed text-ink" : "text-ink-muted"}>{highlight.text}</blockquote>
        {/* The whole passage, when the quote is only its opening. */}
        {highlight.passage && /…”?$/.test(highlight.text) ? <FullText what="passage" quotes={highlight.passage} /> : null}
        <figcaption>
          {highlight.sources.map((source) => (
            <SourceLink key={source} source={source} href={highlight.reportUrl} />
          ))}
          {!quoted && highlight.reportUrl && (
            <a href={highlight.reportUrl} className="text-small">
              Open the report
            </a>
          )}
        </figcaption>
      </figure>

      {trail && <NextLine trail={trail} href={`${trailsHref}#${trailAnchor(highlight.regulation)}`} />}
      {/* On paper, room for notes, for talking it through with the home. */}
      <div aria-hidden className="hidden pt-2 text-sm print:block">
        Notes
        <div className="mt-8 border-b border-dotted border-black" />
      </div>
    </>
  );
}

// How the home responded, in a line: what the plan for this finding promised, with how the finding
// stands and a link to the whole story.
function NextLine({ trail, href }: { trail: PromiseTrail; href: string }) {
  // The words above are the latest inspector's, so a repeated issue's line is the latest plan's too,
  // not that of the finding before, which its trail starts from (CCARE-386).
  const own = trail.latest ?? trail;
  const promise = own.promises[0];
  const { followUp } = own;

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between adult:rounded-md">
      <p className="line-clamp-2 min-w-0 text-sm leading-relaxed">
        {promise ? (
          <>
            <span className="font-semibold">Compliance plan{promise.due ? `, by ${promise.due}` : ""}:</span>{" "}
            <span className="text-ink-muted">“{promise.quote}”</span>
          </>
        ) : trail.latest || (followUp && !followUp.printedJudgement) ? (
          <span className="text-ink-muted">See what the compliance plan says.</span>
        ) : !followUp && !own.orderUnknown ? (
          <span className="text-ink-muted">Found at the latest inspection, so it hasn&apos;t been checked again yet.</span>
        ) : (
          <span className="text-ink-muted">See how this was followed up.</span>
        )}
      </p>
      {/* flex-wrap: on a phone in Easier to read, "To be checked at next inspection" left no room for
          Full story, and the page scrolled sideways. */}
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <OutcomePill outcome={trailOutcome(own)} />
        <a href={href} className="text-sm font-semibold whitespace-nowrap tap-target print:hidden">
          Full story <span aria-hidden>→</span>
        </a>
      </div>
    </div>
  );
}
