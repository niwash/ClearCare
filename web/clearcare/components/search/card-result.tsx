// components/search/card-result.tsx
// One search result (CCARE-189), laid out as in CCARE-329's sketch: the home's name, where it is and
// its size, how far it is from the place or landmark searched from (CCARE-228) and a link to
// directions in Google Maps (CCARE-349), and the heart to save it in the top-right corner. Under a
// line, two columns: its weekly Fair Deal price (CCARE-277) and
// its latest inspection, with a bar and the number of regulations it found each way once the API
// gives them (InspectionJudgements, lib/search.ts). A tick for each chosen filter it meets sits
// between. The filter ticks, Fair Deal and the inspection come from an API with the filters
// (lib/search.ts); before that, the card has the name, place and size.
import { DirectionsLink } from "@/components/centre/directions-link";
import { JudgementIcon } from "@/components/centre/judgement-icon";
import { SaveButton } from "@/components/compare/save-button";
import { Icon } from "@/components/ui/icons";
import { formatDate, formatWeeklyPrice, HOME_TYPE_LABELS, type Judgement } from "@/lib/centres";
import { distanceText } from "@/lib/near";
import type { CentreSummary, InspectionJudgements } from "@/lib/search";
import { matchedLabels, type FilterSelection } from "@/lib/search-filters";
import { townAndCounty } from "@/lib/town";
import Link from "next/link";
import { homePath } from "@/lib/home-address";

interface CardResultProps {
  centre: CentreSummary;
  selection: FilterSelection;
  // A town's search, measured from its landmark's own point: the distance is to a tenth of a
  // kilometre, by the pin (CCARE-342).
  fromLandmark?: boolean;
}

export function CardResult({ centre, selection, fromLandmark = false }: CardResultProps) {
  const href = homePath(centre);
  const distance = distanceText(centre.distance_m, fromLandmark);
  const ticks = matchedLabels(selection, centre.amenities);
  const inspection = centre.latest_inspection;
  // The price's column only for a home in the scheme, and the inspection's for one with a report.
  const price = centre.fair_deal ? centre.contract_price : undefined;
  const hasPrice = centre.fair_deal === true;

  return (
    // data-centre-id: back from the home's page, the list opens at this card (back-to-results.tsx).
    <article data-centre-id={centre.centre_id} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-surface p-5 md:px-6 md:py-5.5 adult:rounded-lg">
      {/* The heart in the top-right corner, beside the name, as property sites place it. */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-xl font-semibold md:text-[1.3125rem]">
            <Link href={href} className="tap-target-top">
              {centre.centre_name}
            </Link>
          </h3>
          {/* Where it is, then its size on a line of its own (CCARE-329). The most residents HIQA
              allows, not free beds; the register calls them residents. */}
          <p className="mt-1 text-ink-muted">
            {townAndCounty(centre)}
            {centre.maximum_occupancy !== null && (
              <span className="block">{centre.maximum_occupancy} residents</span>
            )}
          </p>
          {/* Directions on the distance's line, where it fits beside it (CCARE-349). The site's
              distances are in a straight line; Google works out the route. The search results
              carry no place id, so the link goes to the Eircode, and a home without one has none
              (lib/directions.ts). With neither a distance nor a link, the line is left out. */}
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-ink empty:hidden">
            {distance && (
              <span className="flex items-center gap-1.5">
                {fromLandmark && <Icon name="address" />}
                {distance}
              </span>
            )}
            <DirectionsLink home={centre} />
          </p>
        </div>
        <SaveButton
          home={{
            id: centre.centre_id,
            name: centre.centre_name,
            place: townAndCounty(centre),
            price: typeof centre.contract_price === "number" ? centre.contract_price : null,
            residents: centre.maximum_occupancy,
          }}
          variant="card"
        />
      </div>

      {ticks.length > 0 && (
        <div className="flex flex-col gap-2">
          <ul aria-label="Matches your filters" className="flex flex-wrap gap-2">
            {ticks.map((label) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-lg bg-tint-blue px-2.5 py-1 text-sm font-semibold text-on-tint-blue adult:rounded-md">
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {label}
              </li>
            ))}
          </ul>
          {/* Which report the ticks were read from: it can be older than the latest inspection below,
              as the newest report may not have been read yet. The link goes to the centre page's
              "What the home offers", with the passages behind each item. */}
          <p className="text-sm text-ink-muted">
            <Link href={`${href}#amenities-h`}>
              {centre.amenities?.inspection_date
                ? `From the ${formatDate(centre.amenities.inspection_date)} inspection report`
                : "From its inspection report"}
            </Link>
            , read by an AI tool
          </p>
        </div>
      )}

      {(hasPrice || inspection) && (
        <div className="flex flex-wrap gap-x-10 gap-y-4 border-t border-line-soft pt-3.5">
          {hasPrice && (
            <div className="flex flex-col gap-1">
              <span className="text-sm text-ink-muted">
                Fair Deal price
                {centre.home_type && ` · ${HOME_TYPE_LABELS[centre.home_type]}`}
              </span>
              {typeof price === "number" ? (
                <span>
                  <strong className="text-2xl font-bold text-ink">{formatWeeklyPrice(price)}</strong> a week
                </span>
              ) : price === null ? (
                // Not "Not available" alone, which a participant read as the home being free (P2_9).
                <span>
                  <strong className="text-ink">No price listed</strong>
                  <span className="block text-sm text-ink-muted">Ask the home</span>
                </span>
              ) : (
                // From an API without the price: only that it is in the scheme.
                <strong className="text-ink">In the scheme</strong>
              )}
            </div>
          )}
          {inspection && (
            <div className="flex min-w-0 max-w-sm flex-1 basis-48 flex-col gap-1">
              <span className="text-sm text-ink-muted">Latest inspection</span>
              <Link href={`${href}/inspections`} className="w-fit font-semibold">
                {inspection.date ? formatDate(inspection.date) : "Date not given"}
                <span className="sr-only">: see this home&apos;s inspections</span>
              </Link>
              {inspection.judgements && <JudgementBar judgements={inspection.judgements} />}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// The regulations the inspection judged, worst first: a bar split by how many it found each way,
// then the counts, each with the mark the home's inspection history uses for it. Only what that one
// inspection judged: inspections check different sets of regulations, so the counts say what was
// found, not a score to set beside another home's.
const SEGMENTS: { key: keyof InspectionJudgements; judgement: Judgement; label: string; bar: string }[] = [
  { key: "not_compliant", judgement: "not-compliant", label: "not compliant", bar: "bg-not-compliant" },
  { key: "substantially_compliant", judgement: "substantially-compliant", label: "substantially compliant", bar: "bg-substantially" },
  { key: "compliant", judgement: "compliant", label: "compliant", bar: "bg-ink-faint" },
];

function JudgementBar({ judgements }: { judgements: InspectionJudgements }) {
  const total = SEGMENTS.reduce((sum, { key }) => sum + judgements[key], 0);
  if (total === 0) return null;
  return (
    <div className="mt-1 flex flex-col gap-2">
      <div aria-hidden className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
        {SEGMENTS.filter(({ key }) => judgements[key] > 0).map(({ key, bar }) => (
          <span key={key} className={bar} style={{ width: `${(judgements[key] / total) * 100}%` }} />
        ))}
      </div>
      <ul className="flex flex-col gap-1 text-sm tabular-nums">
        {SEGMENTS.map(({ key, judgement, label }) => (
          <li key={key} className="flex items-center gap-2">
            <JudgementIcon judgement={judgement} size={14} />
            {judgements[key]} {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
