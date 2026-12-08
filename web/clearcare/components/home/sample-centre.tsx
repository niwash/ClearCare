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

// The one count whose label may break, and that shrinks first when the three don't fit.
const SHRINKS = "substantially-compliant";

// Each count in the row. From sm the other two don't shrink, so they stay on one line beside the
// example's 40% column. On a phone that would squeeze "Substantially" to a sliver, so there they
// share the shrinking, but no narrower than their longest word (the flex default): "Not / compliant"
// breaks between its words.
function judgementItemClass(judgement: (typeof COUNT_ORDER)[number]) {
  const base = "flex flex-col gap-1 border-line pr-4 last:pr-0 not-first:border-l not-first:pl-4";
  return judgement === SHRINKS ? `${base} min-w-0` : `${base} sm:shrink-0`;
}

// "Substantially" is wider than its share on a narrow phone, more so in Easier to read: hyphenated
// where the browser can, broken where it can't (Safari won't hyphenate a capitalised word). The
// other two labels break only between words.
function judgementLabelClass(judgement: (typeof COUNT_ORDER)[number]) {
  const base = "text-sm leading-snug text-ink-muted";
  return judgement === SHRINKS ? `${base} wrap-anywhere hyphens-auto` : base;
}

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
        {/* Side by side with a hairline between them, each as wide as its words, so the short "Not
            compliant" doesn't leave a gap before the next (CCARE-373). Only "Substantially compliant"
            gives way when they don't fit (judgementItemClass): the other two keep at least their
            longest word, as each shrinking by its share broke them mid-word ("Compli / ant") in
            review. Each word opens its meaning, as the key over a home's inspection history does
            (judgement-grid.tsx). */}
        <ul aria-label="Judgements at the latest inspection" className="flex">
          {COUNT_ORDER.map((judgement) => (
            <li key={judgement} className={judgementItemClass(judgement)}>
              <span className="flex items-center gap-2 font-heading text-2xl font-semibold">
                <JudgementIcon judgement={judgement} size={18} />
                {counts[judgement]}
              </span>
              <span className={judgementLabelClass(judgement)}>
                <Definition title={JUDGEMENT_LABELS[judgement]} meaning={judgementMeaning(judgement)}>
                  {JUDGEMENT_LABELS[judgement]}
                </Definition>
              </span>
            </li>
          ))}
        </ul>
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
          <ul className="flex">
            {COUNT_ORDER.map((judgement) => (
              <li key={judgement} className={judgementItemClass(judgement)}>
                <span className="flex items-center gap-2 font-heading text-2xl font-semibold">0</span>
                <span className={judgementLabelClass(judgement)}>{JUDGEMENT_LABELS[judgement]}</span>
              </li>
            ))}
          </ul>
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
