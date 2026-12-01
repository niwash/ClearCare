// components/home/sample-centre.tsx
// "A home's whole record on one page" on the start page (CCARE-327): what a home's page brings
// together, and how an inspector judges a regulation, beside an example home's last few inspections
// in a small table, and "Show another home". It took the place of the example with the home's photo
// and findings.
// The words arrive with the page; the example, a home picked at random on every load, streams in
// inside <Suspense>, as it needs the API.
//
// The judgements are shown as everywhere on ClearCare: each word with its shape (JudgementIcon), and
// never added into a score. The bar beside each inspection is as long as the regulations it judged,
// against the most of the inspections shown, in the order not compliant, substantially compliant,
// compliant, so the worst comes first.
import Link from "next/link";
import { Suspense } from "react";
import { JudgementIcon } from "@/components/centre/judgement-icon";
import { ShowAnotherHome } from "@/components/home/show-another-home";
import { Icon, type IconName } from "@/components/ui/icons";
import { formatDate } from "@/lib/centres";
import { homePath } from "@/lib/home-address";
import { getSampleCentre, type Judged, type SampleInspection } from "@/lib/sample-centre";
import { townAndCounty } from "@/lib/town";

const ORDER: { judgement: Judged; label: string; meaning: string; bar: string }[] = [
  { judgement: "not-compliant", label: "Not compliant", meaning: "not met, with major changes needed", bar: "bg-not-compliant" },
  {
    judgement: "substantially-compliant",
    label: "Substantially compliant",
    meaning: "mostly met, with something still to fix",
    bar: "bg-substantially",
  },
  { judgement: "compliant", label: "Compliant", meaning: "met", bar: "bg-ink-faint" },
];

const FEATURES: { icon: IconName; text: string }[] = [
  { icon: "calendar", text: "Every inspection in order, with how many regulations were met, mostly met and not met." },
  { icon: "report", text: "What inspectors wrote, what the home answered, and what the next inspection found." },
  { icon: "bell", text: "An email when HIQA publishes a new report on a home you follow." },
];

// The three judgements, largest first, as the record's key has them (the reverse of ORDER).
const MEANINGS: { judgement: Judged; label: string; meaning: string }[] = [
  { judgement: "compliant", label: "Compliant", meaning: "The regulation was met." },
  { judgement: "substantially-compliant", label: "Substantially compliant", meaning: "Mostly met, with something still to fix." },
  { judgement: "not-compliant", label: "Not compliant", meaning: "Not met, with major changes needed." },
];

// The whole section. total: how many homes the register has, to pick one of them at random.
export function SampleRecordSection({ total }: { total: number | null }) {
  return (
    <section aria-labelledby="example-h" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-16">
      <div className="reveal flex flex-col items-start gap-5">
        <div className="flex flex-col items-start gap-2">
          {/* The record card above (site-features.tsx) jumps here; the margin keeps the heading clear
              of the window's top edge. */}
          <h2 id="example-h" className="scroll-mt-6 font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            A home&apos;s whole record on one page
          </h2>
          <span aria-hidden className="reveal-bar h-1 w-12 origin-left rounded-full bg-accent adult:hidden" />
        </div>
        <p className="text-ink-muted md:text-lg">
          HIQA publishes each inspection as a separate PDF. ClearCare lines them up, so you can see what changed.
        </p>
        <ul className="flex flex-col gap-3">
          {FEATURES.map(({ icon, text }) => (
            <li key={icon} className="flex gap-3">
              <Icon name={icon} className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2">An inspector judges each regulation in one of three ways.</p>
        <dl className="flex flex-col gap-3">
          {MEANINGS.map(({ judgement, label, meaning }) => (
            <div key={judgement} className="flex items-start gap-3">
              <span className="mt-0.5">
                <JudgementIcon judgement={judgement} size={28} />
              </span>
              <div>
                <dt className="font-semibold">{label}</dt>
                <dd className="text-ink-muted">{meaning}</dd>
              </div>
            </div>
          ))}
        </dl>
        <p className="text-sm text-ink-muted">ClearCare does not show which homes have a free bed.</p>
      </div>

      <Suspense fallback={<SampleCentreFallback />}>
        <SampleCentre total={total} />
      </Suspense>
    </section>
  );
}

const NUMBER_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const MONTH_YEAR = new Intl.DateTimeFormat("en-IE", { month: "long", year: "numeric", timeZone: "UTC" });

// "Three inspections since September 2023", or "One inspection, in May 2024".
function inspectionsSince(count: number, firstDate: string) {
  const number = NUMBER_WORDS[count] ?? String(count);
  const month = MONTH_YEAR.format(new Date(firstDate));
  return count === 1 ? `${number} inspection, in ${month}` : `${number} inspections since ${month}`;
}

// The example home's card: its name, linking to its page, where it is and how long its record goes
// back, then its last few inspections, newest first.
async function SampleCentre({ total }: { total: number | null }) {
  const sample = await getSampleCentre(total);
  // Nothing could be read: leave the space empty rather than show a broken example.
  if (!sample) return null;
  const { centre, reportCount, firstDate, recent } = sample;
  const longest = Math.max(...recent.map(totalOf), 1);

  return (
    <figure className="reveal flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 shadow-lg md:p-7 adult:rounded-lg adult:shadow-none">
      {/* Keyed by the home, so a new one is drawn afresh and, after "Show another home", fades and
          slides up into place (sample-swap, globals.css). The button stays outside it, so it keeps its
          state and announces the new home. */}
      <div key={centre.centre_id} className="sample-swap flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="font-heading text-2xl font-semibold">
          <Link href={homePath(centre)}>{centre.centre_name}</Link>
        </h3>
        <p className="text-ink-muted">
          {townAndCounty(centre)}. {inspectionsSince(reportCount, firstDate)}.
        </p>
      </div>

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">
          How many regulations each of {centre.centre_name}&apos;s last inspections judged each way, newest first
        </caption>
        <thead>
          <tr className="border-b border-line align-bottom text-sm text-ink-muted">
            <th scope="col" className="py-2 pr-3 font-normal">
              Inspection
            </th>
            <th scope="col" className="w-full py-2 pr-3 font-normal">
              Regulations judged
            </th>
            {ORDER.map(({ judgement, label }) => (
              <th key={judgement} scope="col" className="py-2 text-center font-normal">
                {/* A set width, as the bars' column takes the rest of the row. */}
                <span className="inline-flex w-9 justify-center">
                  <JudgementIcon judgement={judgement} size={18} />
                </span>
                <span className="sr-only">{label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {recent.map((inspection, index) => (
            <tr key={inspection.id} className="border-b border-line last:border-b-0">
              <th scope="row" className="py-3 pr-3 text-left align-middle font-semibold whitespace-nowrap">
                {formatDate(inspection.date)}
                {index === 0 && <span className="block text-sm font-semibold text-primary">Latest</span>}
              </th>
              <td className="py-3 pr-3 align-middle">
                <Bar inspection={inspection} longest={longest} />
              </td>
              {ORDER.map(({ judgement }) => (
                <td
                  key={judgement}
                  className={`py-3 text-center align-middle tabular-nums ${inspection.counts[judgement] ? "font-semibold" : "text-ink-muted"}`}
                >
                  <span className="inline-block w-9">{inspection.counts[judgement]}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="flex flex-col gap-1.5 text-sm">
        {ORDER.map(({ judgement, label, meaning }) => (
          <li key={judgement} className="flex items-start gap-2">
            <span className="mt-0.5">
              <JudgementIcon judgement={judgement} size={14} />
            </span>
            <span>
              <strong>{label}</strong>: {meaning}
            </span>
          </li>
        ))}
      </ul>

      {/* "Show another home" picks again on the server without reloading the page, so the reader keeps
          their place (CCARE-179). */}
        <figcaption className="text-sm text-ink-muted">One home&apos;s record, as an example. Every home has a page like it.</figcaption>
      </div>
      <ShowAnotherHome currentName={centre.centre_name} />
    </figure>
  );
}

function totalOf(inspection: SampleInspection) {
  return ORDER.reduce((sum, { judgement }) => sum + inspection.counts[judgement], 0);
}

// Decorative: the counts beside it say the same in numbers.
function Bar({ inspection, longest }: { inspection: SampleInspection; longest: number }) {
  const total = totalOf(inspection);
  return (
    <div aria-hidden className="flex h-3 min-w-16 gap-0.5 overflow-hidden rounded-sm" style={{ width: `${(total / longest) * 100}%` }}>
      {ORDER.filter(({ judgement }) => inspection.counts[judgement] > 0).map(({ judgement, bar }) => (
        <span key={judgement} className={bar} style={{ width: `${(inspection.counts[judgement] / total) * 100}%` }} />
      ))}
    </div>
  );
}

function SampleCentreFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="An example home, picked at random"
      className="flex min-h-80 items-center justify-center rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted adult:rounded-lg"
    >
      Picking a home at random…
    </div>
  );
}
