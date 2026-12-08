// components/home/sample-centre.tsx
// The start page's example home, beside the search on the first screen (CCARE-327), under the
// heading "An example: one home's latest inspection", so its own headings are a level down. Rendered
// on the server inside <Suspense>, so the rest of the page arrives first and this streams in when
// the home has been picked.
//
// The card says how much the latest inspection found, not what: the name, the county and Fair Deal
// price, the date, the three judgement counts, and the two buttons. The findings themselves are on
// the home's page. A list of them lived here first, but its height followed the home, and holding
// the page still around it took more than the list gave: every card is one shape now by having
// nothing that grows.
import Link from "next/link";
import { JUDGEMENT_LABELS, JudgementIcon } from "@/components/centre/judgement-icon";
import { ShowAnotherHome } from "@/components/home/show-another-home";
import { actionLinkClass } from "@/components/ui/classes";
import { Definition } from "@/components/ui/definition";
import { formatDate, formatWeeklyPrice } from "@/lib/centres";
import { judgementMeaning } from "@/lib/glossary";
import { homePath } from "@/lib/home-address";
import { getSampleCentre } from "@/lib/sample-centre";

const COUNT_ORDER = ["not-compliant", "substantially-compliant", "compliant"] as const;

// The three counts sit in one row, divided by hairlines, only where the row is at least 22.5em of
// the labels' text wide: room for "Not compliant" and "Compliant" on one line each and
// "Substantially compliant" on two, with the padding, measured at 22.2em in the standard design and
// 21.9em in Easier to read. The row is a container in the labels' font size (text-sm), so the
// threshold follows Easier to read's larger text. Narrower, on a phone or in the 40% column at
// about 1024px, the counts wrap onto a second row with a gap between them instead of hairlines, as
// a hairline would otherwise open the second row. Squeezing them into one row broke
// "Substantially" mid-word ("Substantiall / y" at 1024px, four places at 320px) (CCARE-373).
// Tailwind reads class names whole from the source, so the @min-[22.5em]: prefix is written out.
const judgementListClass = "flex flex-wrap gap-x-5 gap-y-3 @min-[22.5em]:flex-nowrap @min-[22.5em]:gap-x-0";

// In the row, "Not compliant" and "Compliant" keep one line and "Substantially compliant" gives way,
// down to its longest word. Wrapped, each is as wide as its words.
function judgementItemClass(judgement: (typeof COUNT_ORDER)[number]) {
  const base =
    "flex flex-col gap-1 @min-[22.5em]:border-line @min-[22.5em]:pr-4 @min-[22.5em]:last:pr-0 @min-[22.5em]:not-first:border-l @min-[22.5em]:not-first:pl-4";
  return judgement === "substantially-compliant" ? base : `${base} @min-[22.5em]:shrink-0`;
}

// Labels break between words. break-words, unlike wrap-anywhere or hyphenation, doesn't let a label
// shrink below its longest word, so a word breaks only if it can't fit on a line of its own.
const judgementLabelClass = "text-sm leading-snug text-ink-muted break-words";

export async function SampleCentre({ total }: { total: number | null }) {
  const sample = await getSampleCentre(total);
  // Nothing could be read: leave the space empty rather than show a broken example.
  if (!sample) return null;

  const { centre, latest, counts } = sample;
  // As the search card shows it (card-result.tsx); a home with no price listed has none here.
  const price = centre.contract_price;

  return (
    <article
      aria-labelledby="sample-h"
      className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm adult:rounded-lg adult:shadow-none"
    >
      {/* The home and its latest inspection in figures, on a muted panel over the buttons.
          One gap throughout, so the name sits as close to its county as the county to the date. */}
      <div className="flex flex-col gap-3 border-b border-line-soft bg-surface-muted px-4 py-5 md:px-7 md:py-7">
        <h3 id="sample-h" className="font-heading text-xl font-semibold md:text-2xl">
          {/* Underlined on hover only in the standard design (CCARE-214); always in Easier to read.
              A longer name is cut at two lines; it is in full on the home's page. In Easier to read
              the link is an atomic tap-target box, so the clamp sits on a span inside it, where it
              still counts lines. */}
          <Link href={homePath(centre)} className="text-ink no-underline tap-target hover:underline adult:underline">
            <span className="line-clamp-2">{centre.centre_name}</span>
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
        <p>Inspected {formatDate(latest.date)}</p>
        {/* Side by side with a hairline between them where they fit, each as wide as its words, so
            the short "Not compliant" doesn't leave a gap before the next (CCARE-373); wrapped where
            they don't (judgementListClass). Each shrinking by its share broke them mid-word
            ("Compli / ant") in review. Each word opens its meaning, as the key over a home's
            inspection history does (judgement-grid.tsx). */}
        <div className="@container text-sm">
          <ul aria-label="Judgements at the latest inspection" className={judgementListClass}>
            {COUNT_ORDER.map((judgement) => (
              <li key={judgement} className={judgementItemClass(judgement)}>
                <span className="flex items-center gap-2 font-heading text-2xl font-semibold">
                  <JudgementIcon judgement={judgement} size={18} />
                  {counts[judgement]}
                </span>
                <span className={judgementLabelClass}>
                  <Definition title={JUDGEMENT_LABELS[judgement]} meaning={judgementMeaning(judgement)}>
                    {JUDGEMENT_LABELS[judgement]}
                  </Definition>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 py-4 md:px-7 md:py-5 [&>*]:grow [&>*]:justify-center">
        {/* Each button grows to fill its row, side by side where both fit and one to a row where
            they don't, so neither leaves a gap beside it in the example's narrower column (CCARE-373). */}
        {/* The card's call to action, as a button (CCARE-214). "Home details", shorter than
            "This home's page" (CCARE-373), and not "full record": the word record threw a participant
            in user testing (P2_1, CCARE-258). */}
        <Link href={homePath(centre)} className={actionLinkClass}>
          See home details<span className="sr-only">: {centre.centre_name}</span>
          <span aria-hidden>→</span>
        </Link>
        {/* Picks again on the server without reloading the page, so the reader keeps their place. */}
        <ShowAnotherHome currentName={centre.centre_name} />
      </div>
    </article>
  );
}

// Shown while the home is being picked: the card's own bones, blank and invisible, with the message
// over them, so the card arrives at this height and nothing jumps. The one drift left is the name,
// blank here and one or two lines on a real card.
export function SampleCentreFallback() {
  return (
    <section
      aria-busy="true"
      aria-label="Randomly picked centre"
      className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-sm adult:rounded-lg adult:shadow-none"
    >
      <div aria-hidden className="invisible">
        <div className="flex flex-col gap-3 border-b border-line-soft bg-surface-muted px-4 py-5 md:px-7 md:py-7">
          <p className="font-heading text-xl font-semibold md:text-2xl">&nbsp;</p>
          <p className="text-sm">&nbsp;</p>
          <p>&nbsp;</p>
          <div className="@container text-sm">
            <ul className={judgementListClass}>
              {COUNT_ORDER.map((judgement) => (
                <li key={judgement} className={judgementItemClass(judgement)}>
                  <span className="flex items-center gap-2 font-heading text-2xl font-semibold">0</span>
                  <span className={judgementLabelClass}>{JUDGEMENT_LABELS[judgement]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 py-4 md:px-7 md:py-5 [&>*]:grow [&>*]:justify-center">
          <span className={actionLinkClass}>
            See home details<span aria-hidden>→</span>
          </span>
          <span className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold">
            <span className="size-4 shrink-0" />
            Show another home
          </span>
        </div>
      </div>
      <p className="absolute inset-0 flex items-center justify-center p-6 text-sm text-ink-muted">Picking a home at random…</p>
    </section>
  );
}
