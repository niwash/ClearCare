// components/home/sample-centre.tsx
// The start page's example home, beside the search on the first screen (CCARE-327), under the
// heading "An example: one home's latest inspection", so its own headings are a level down. Rendered
// on the server inside <Suspense>, so the rest of the page arrives first and this streams in when
// the home has been picked.
//
// The home, then its latest inspection: the three counts, and what wasn't fully compliant, each
// regulation's name with its judgement in a column of its own, so every judgement starts at one
// edge. Each judgement has one sign throughout, the counts' mark. Everything else is on the home's
// own page.
//
// Every home takes the same space: each line that could grow with its home is reserved a fixed
// number of text lines and cut there, and the findings are always three slots and an "and N more"
// line, blank ones invisible. A minimum height can't do this, as text size and width both change
// how tall the content is; this holds at any width and in Easier to read, so "Show another home"
// moves nothing around the card. SampleCentreFallback below copies these bones by hand: a change
// to the card's structure or classes goes there too, or the first load jumps again.
import Link from "next/link";
import { JUDGEMENT_LABELS, JudgementIcon } from "@/components/centre/judgement-icon";
import { ShowAnotherHome } from "@/components/home/show-another-home";
import { actionLinkClass } from "@/components/ui/classes";
import { Definition } from "@/components/ui/definition";
import { formatDate, formatWeeklyPrice } from "@/lib/centres";
import { judgementMeaning } from "@/lib/glossary";
import { homePath } from "@/lib/home-address";
import { getSampleCentre } from "@/lib/sample-centre";

// Findings listed before "and N more". The card always holds three slots, so every home takes the
// fullest home's height: at 1280 x 900 the heading, search and findings are on the first screen,
// and the buttons sit just below it.
const SHORT_LIST = 3;

const COUNT_ORDER = ["not-compliant", "substantially-compliant", "compliant"] as const;

// A finding's judgement as plain words in its own colour, beside its mark. Compliant is never a finding.
const FINDING_COLOURS = {
  "not-compliant": "text-not-compliant",
  "substantially-compliant": "text-substantially",
} as const;

// The home's name, two lines of its heading size: lh follows the heading's own line height, at
// every width and text size. In Easier to read the link is an atomic tap-target box, so the clamp
// sits on a span inside it, where it still counts lines.
const NAME_LINE_CLASS = "min-h-[2lh] font-heading text-xl font-semibold md:text-2xl";

// The county and price line: one line, except on narrow phones, where the longest county and
// price can wrap in Easier to read, so a second line is reserved there.
const PLACE_LINE_CLASS = "text-sm leading-6 text-ink-muted max-sm:min-h-12";

// A finding slot: two leading-6 lines for the name, py-3, and a border (transparent when it
// shouldn't show). A blank slot is built the same way, not given a height, so filled and blank
// measure alike to the pixel.
const SLOT_CLASS = "border-b py-3";
const SLOT_SPACE_CLASS = "block min-h-12 leading-6";

const MORE_LINE_CLASS = "py-3 text-sm leading-6 text-ink-muted";

export async function SampleCentre({ total }: { total: number | null }) {
  const sample = await getSampleCentre(total);
  // Nothing could be read: leave the space empty rather than show a broken example.
  if (!sample) return null;

  const { centre, latest, counts, findings } = sample;
  const shown = findings.slice(0, SHORT_LIST);
  const extra = findings.length - shown.length;
  // As the search card shows it (card-result.tsx); a home with no price listed has none here.
  const price = centre.contract_price;

  return (
    <article
      aria-labelledby="sample-h"
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm adult:rounded-lg adult:shadow-none"
    >
      {/* The home and its latest inspection in figures, on a muted panel over the findings. */}
      <div className="flex flex-col gap-5 border-b border-line-soft bg-surface-muted px-4 py-5 md:px-7 md:py-7">
        <div className="flex flex-col gap-1">
          <h3 id="sample-h" className={NAME_LINE_CLASS}>
            {/* Underlined on hover only in the standard design (CCARE-214); always in Easier to read.
                A longer name is cut at two lines; it is in full on the home's page. */}
            <Link href={homePath(centre)} className="text-ink no-underline tap-target hover:underline adult:underline">
              <span className="line-clamp-2">{centre.centre_name}</span>
            </Link>
          </h3>
          <p className={PLACE_LINE_CLASS}>
            Co. {centre.county}
            {typeof price === "number" && (
              <>
                {" "}
                · Fair Deal price <strong className="font-semibold text-ink">{formatWeeklyPrice(price)}</strong> a week
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p>Inspected {formatDate(latest.date)}</p>
          {/* Equal thirds with a hairline between them. Each word opens its meaning, as the key over a
              home's inspection history does (judgement-grid.tsx). */}
          <ul aria-label="Judgements at the latest inspection" className="grid grid-cols-3">
            {COUNT_ORDER.map((judgement) => (
              <li key={judgement} className="flex flex-col gap-1 border-line not-first:border-l not-first:pl-3">
                <span className="flex items-center gap-2 font-heading text-2xl font-semibold">
                  <JudgementIcon judgement={judgement} size={18} />
                  {counts[judgement]}
                </span>
                {/* "Substantially" is wider than a third on a narrow phone in Easier to read: hyphenated
                    where the browser can, broken where it can't. */}
                <span className="text-sm leading-snug wrap-anywhere text-ink-muted hyphens-auto">
                  <Definition title={JUDGEMENT_LABELS[judgement]} meaning={judgementMeaning(judgement)}>
                    {JUDGEMENT_LABELS[judgement]}
                  </Definition>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 py-5 md:px-7 md:py-7">
        <h4 className="font-heading text-lg font-semibold md:text-xl">What wasn&apos;t fully compliant</h4>
        <ul className="flex flex-col">
          {Array.from({ length: SHORT_LIST }, (_, i) => {
            const finding = shown[i];
            if (!finding) {
              // The first slot of a home with nothing to list carries the sentence; the rest
              // keep their space and say nothing.
              return i === 0 ? (
                <li key="all-compliant" className={`${SLOT_CLASS} border-transparent`}>
                  <span className={`${SLOT_SPACE_CLASS} text-ink-muted`}>All assessed regulations were compliant.</span>
                </li>
              ) : (
                <li key={`blank-${i}`} aria-hidden className={`${SLOT_CLASS} border-transparent`}>
                  <span className={SLOT_SPACE_CLASS} />
                </li>
              );
            }
            const { regulation, judgement } = finding;
            // A line under a row only where something follows it in the list.
            const divided = i < shown.length - 1 || extra > 0;
            return (
              // The judgement's column is one width for every row, so a long name wraps in its own
              // column rather than pushing the judgement along.
              <li
                key={regulation.number}
                className={`${SLOT_CLASS} grid grid-cols-[minmax(0,1fr)_7.5rem] gap-x-4 sm:grid-cols-[minmax(0,1fr)_12rem] ${divided ? "border-line-soft" : "border-transparent"}`}
              >
                {/* line-clamp sets its own display, so this doesn't share SLOT_SPACE_CLASS's block. */}
                <span className="line-clamp-2 min-h-12 leading-6 font-semibold">{regulation.title}</span>
                <span className={`flex items-start gap-2 text-sm leading-6 font-semibold ${FINDING_COLOURS[judgement]}`}>
                  <span className="mt-1">
                    <JudgementIcon judgement={judgement} size={16} />
                  </span>
                  {JUDGEMENT_LABELS[judgement]}
                </span>
              </li>
            );
          })}
        </ul>
        {/* Not a link: the rest are on the home's page, a button below. Kept, invisibly, when
            there is no rest, so it never changes the card's height. */}
        <p className={`${MORE_LINE_CLASS} ${extra > 0 ? "" : "invisible"}`}>and {Math.max(extra, 1)} more</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line-soft pt-4">
          {/* The card's call to action, as a button (CCARE-214). "This home's page", not "full
              record": the word record threw a participant in user testing (P2_1, CCARE-258). */}
          <Link href={homePath(centre)} className={actionLinkClass}>
            See this home&apos;s page<span className="sr-only">: {centre.centre_name}</span>
            <span aria-hidden>→</span>
          </Link>
          {/* Picks again on the server without reloading the page, so the reader keeps their place. */}
          <ShowAnotherHome currentName={centre.centre_name} />
        </div>
      </div>
    </article>
  );
}

// Shown while the home is being picked: the card's own bones — the reserved name and place lines,
// the counts, three blank slots, the "and N more" line and the buttons — invisible, with the
// message over them. The same classes measure the same, so the card arrives at exactly this height
// at any width and text size and nothing jumps.
export function SampleCentreFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Randomly picked centre"
      className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-sm adult:rounded-lg adult:shadow-none"
    >
      <div aria-hidden className="invisible">
        <div className="flex flex-col gap-5 border-b border-line-soft bg-surface-muted px-4 py-5 md:px-7 md:py-7">
          <div className="flex flex-col gap-1">
            <p className={NAME_LINE_CLASS}>&nbsp;</p>
            <p className={PLACE_LINE_CLASS}>&nbsp;</p>
          </div>
          <div className="flex flex-col gap-3">
            <p>&nbsp;</p>
            <ul className="grid grid-cols-3">
              {COUNT_ORDER.map((judgement) => (
                <li key={judgement} className="flex flex-col gap-1 border-line not-first:border-l not-first:pl-3">
                  <span className="flex items-center gap-2 font-heading text-2xl font-semibold">0</span>
                  <span className="text-sm leading-snug wrap-anywhere text-ink-muted hyphens-auto">{JUDGEMENT_LABELS[judgement]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-3 px-4 py-5 md:px-7 md:py-7">
          <p className="font-heading text-lg font-semibold md:text-xl">What wasn&apos;t fully compliant</p>
          <ul className="flex flex-col">
            {Array.from({ length: SHORT_LIST }, (_, i) => (
              <li key={i} className={`${SLOT_CLASS} border-transparent`}>
                <span className={SLOT_SPACE_CLASS} />
              </li>
            ))}
          </ul>
          <p className={MORE_LINE_CLASS}>&nbsp;</p>
          <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-4">
            <span className={actionLinkClass}>
              See this home&apos;s page<span aria-hidden>→</span>
            </span>
            <span className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold">
              <span className="size-4 shrink-0" />
              Show another home
            </span>
          </div>
        </div>
      </div>
      <p className="absolute inset-0 flex items-center justify-center p-6 text-sm text-ink-muted">Picking a home at random…</p>
    </section>
  );
}
