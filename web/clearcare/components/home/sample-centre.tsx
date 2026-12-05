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
import Link from "next/link";
import { JUDGEMENT_LABELS, JudgementIcon } from "@/components/centre/judgement-icon";
import { ShowAnotherHome } from "@/components/home/show-another-home";
import { actionLinkClass } from "@/components/ui/classes";
import { Definition } from "@/components/ui/definition";
import { formatDate, formatWeeklyPrice } from "@/lib/centres";
import { judgementMeaning } from "@/lib/glossary";
import { homePath } from "@/lib/home-address";
import { getSampleCentre } from "@/lib/sample-centre";

// Findings listed before "and N more". With three, a home with many still fits the first screen at
// 1280 x 900, buttons and all.
const SHORT_LIST = 3;

const COUNT_ORDER = ["not-compliant", "substantially-compliant", "compliant"] as const;

// A finding's judgement as plain words in its own colour, beside its mark. Compliant is never a finding.
const FINDING_COLOURS = {
  "not-compliant": "text-not-compliant",
  "substantially-compliant": "text-substantially",
} as const;

export async function SampleCentre({ total }: { total: number | null }) {
  const sample = await getSampleCentre(total);
  // Nothing could be read: leave the space empty rather than show a broken example.
  if (!sample) return null;

  const { centre, latest, counts, findings } = sample;
  const shown = findings.slice(0, SHORT_LIST);
  // As the search card shows it (card-result.tsx); a home with no price listed has none here.
  const price = centre.contract_price;

  return (
    <article
      aria-labelledby="sample-h"
      // The card's height would otherwise follow the home, so "Show another home" moves the centred
      // heading and search at desktop width, and the steps on a phone. The minimum heights hold a
      // typical card's height (the fallback's at desktop width; phones wrap more, so theirs is
      // taller), and the lower half grows so the buttons stay at the bottom edge.
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm max-sm:min-h-[44rem] lg:min-h-[37rem] adult:rounded-lg adult:shadow-none"
    >
      {/* The home and its latest inspection in figures, on a muted panel over the findings. */}
      <div className="flex flex-col gap-5 border-b border-line-soft bg-surface-muted px-4 py-5 md:px-7 md:py-7">
        <div className="flex flex-col gap-1">
          <h3 id="sample-h" className="font-heading text-xl font-semibold md:text-2xl">
            {/* Underlined on hover only in the standard design (CCARE-214); always in Easier to read. */}
            <Link href={homePath(centre)} className="text-ink no-underline tap-target hover:underline adult:underline">
              {centre.centre_name}
            </Link>
          </h3>
          <p className="text-sm text-ink-muted">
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
        {findings.length === 0 ? (
          <p className="text-ink-muted">All assessed regulations were compliant.</p>
        ) : (
          <div>
            <ul className="flex flex-col divide-y divide-line-soft">
              {shown.map(({ regulation, judgement }) => (
                // The judgement's column is one width for every row, so a long name wraps in its own
                // column rather than pushing the judgement along.
                <li key={regulation.number} className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-x-4 py-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
                  <span className="font-semibold">{regulation.title}</span>
                  <span className={`flex items-start gap-2 text-sm leading-6 font-semibold ${FINDING_COLOURS[judgement]}`}>
                    <span className="mt-1">
                      <JudgementIcon judgement={judgement} size={16} />
                    </span>
                    {JUDGEMENT_LABELS[judgement]}
                  </span>
                </li>
              ))}
            </ul>
            {/* Not a link: the rest are on the home's page, a button below. */}
            {findings.length > shown.length && (
              <p className="border-t border-line-soft py-3 text-sm text-ink-muted">and {findings.length - shown.length} more</p>
            )}
          </div>
        )}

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

// Shown while the home is being picked.
// From desktop width the first screen's left column is centred against the example, so the
// placeholder takes about the height of a typical one: otherwise the heading and the search drop
// about 110px when the example arrives.
export function SampleCentreFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Randomly picked centre"
      className="flex min-h-64 items-center lg:min-h-[37rem] justify-center rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted"
    >
      Picking a home at random…
    </section>
  );
}
