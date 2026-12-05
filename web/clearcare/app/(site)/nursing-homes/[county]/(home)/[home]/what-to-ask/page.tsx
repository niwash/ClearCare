// app/(site)/nursing-homes/[county]/(home)/[home]/what-to-ask/page.tsx
// What to ask (CCARE-212, CCARE-343): the questions to take on a visit, in one short list a family can
// print or keep on a phone. First what the latest inspection found: one question about all of it,
// then a row for each regulation it found not compliant or substantially compliant, with the date the
// home gave to put it right and the regulations page's question for it. Then those good to ask any
// home, less any a finding has already asked.
import { Band } from "@/components/centre/centre-band";
import { RecordPrintButton } from "@/components/centre/record-print";
import { JudgementChip } from "@/components/centre/finding-bits";
import { sectionCardClass, sectionHeadingClass } from "@/components/centre/section-icon";
import { getCentreRecord, homeFromParams, homeMetadata, type HomeParams } from "@/lib/centre-record";
import { formatLongDate, getCentreFindings, highlightAnchor } from "@/lib/centres";
import { homePath } from "@/lib/home-address";
import { latestFindings } from "@/lib/latest-findings";
import { REFERENCES } from "@/lib/references";
import { REGULATION_GUIDE } from "@/lib/regulation-guide";
import Link from "next/link";
import { notFound } from "next/navigation";

interface QuestionsPageProps {
  params: HomeParams;
}

export async function generateMetadata({ params }: QuestionsPageProps) {
  return homeMetadata(params, "what-to-ask");
}

// Worth asking any home, whatever its reports say. Four are the regulation guide's questions for
// staffing (15), visits (11), charges (24) and complaints (34), taken from it so a finding's question
// and this list can't word the same thing two ways.
const ANY_HOME = [
  REGULATION_GUIDE[15].ask!,
  "How do residents spend a typical day?",
  REGULATION_GUIDE[11].ask!,
  REGULATION_GUIDE[24].ask!,
  REGULATION_GUIDE[34].ask!,
  "How long is the waiting list?",
  "How many beds are kept for the HSE?",
];

const cardHeadingClass = "font-heading text-xl font-semibold text-ink break-after-avoid";

export default async function QuestionsPage({ params }: QuestionsPageProps) {
  const id = await homeFromParams(params, "what-to-ask");
  // The layout has already answered a home that isn't found or can't be read.
  const record = await getCentreRecord(id);
  if (record.status !== "found") notFound();
  const { centre, reports } = record;
  // The dates the home gave are in the findings, which the record has already read for this request.
  const latest = latestFindings(reports, await getCentreFindings(id));
  const onIssuesFound = (number: number) => reports?.highlights.some((highlight) => highlight.regulation.number === number);
  // A question a finding has already asked isn't asked again under Good to ask any home.
  const askedAbove = new Set(latest?.findings.map(({ regulation }) => REGULATION_GUIDE[regulation.number]?.ask));
  const anyHome = ANY_HOME.filter((question) => !askedAbove.has(question));

  return (
    <Band tint="blue">
      <section aria-labelledby="questions-h" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 id="questions-h" className={sectionHeadingClass}>
            What to ask
          </h2>
          <RecordPrintButton />
        </div>

        {latest && (
          <div className={`${sectionCardClass} p-5 md:p-7`}>
            <h3 className={cardHeadingClass}>Found at the inspection on {formatLongDate(latest.date)}</h3>
            <ul className="mt-3 flex flex-col divide-y divide-line-soft">
              <QuestionRow question="Which of these have been put right?" />
              {latest.findings.map(({ regulation, judgement, dueBy }) => {
                const ask = REGULATION_GUIDE[regulation.number]?.ask;
                return (
                  <li key={regulation.number} className="flex gap-3 py-4 break-inside-avoid first:pt-1 last:pb-0">
                    {ask && <TickBox />}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm">
                        {/* To the regulation's block on Issues found, which has one only for a regulation
                            it picks out (addFindings). Any other is not on that tab, so the link goes to
                            Inspection history, which lists the latest inspection's judgements. */}
                        <Link
                          href={
                            onIssuesFound(regulation.number)
                              ? `${homePath(centre, "issues-found")}#${highlightAnchor(regulation)}`
                              : homePath(centre, "inspections")
                          }
                          className="tap-target"
                        >
                          {regulation.title}
                        </Link>
                        <JudgementChip judgement={judgement} />
                        {dueBy && <span className="text-ink-muted">to be done by {formatLongDate(dueBy)}</span>}
                      </p>
                      {ask && (
                        <>
                          <p className="text-lg leading-relaxed text-ink">{ask}</p>
                          <NotesLine />
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className={`${sectionCardClass} p-5 md:p-7`}>
          <h3 className={cardHeadingClass}>Good to ask any home</h3>
          <ul className="mt-3 flex flex-col divide-y divide-line-soft">
            {anyHome.map((question) => (
              <QuestionRow key={question} question={question} />
            ))}
          </ul>
        </div>

        <p className="text-sm text-ink-muted">
          Written from{" "}
          <a href={REFERENCES.hiqaAssessmentGuidance.url} target="_blank" rel="noopener noreferrer">
            HIQA&apos;s guidance<span className="sr-only"> (opens in a new tab)</span>
          </a>{" "}
          for inspectors.
        </p>
      </section>
    </Band>
  );
}

// A question on its own line, with no topic over it.
function QuestionRow({ question }: { question: string }) {
  return (
    <li className="flex gap-3 py-3 break-inside-avoid first:pt-1 last:pb-0">
      <TickBox />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-lg leading-relaxed text-ink">{question}</p>
        <NotesLine />
      </div>
    </li>
  );
}

// On paper, a box to tick once the question is asked.
function TickBox() {
  return <span aria-hidden className="mt-1 hidden size-4 shrink-0 border border-black print:block" />;
}

// On paper, room to write the answer.
function NotesLine() {
  return <div aria-hidden className="hidden h-12 border-b border-dotted border-black print:block" />;
}
