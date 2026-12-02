// components/centre/homes-nearby.tsx
// The homes nearest this one (CCARE-337), in the overview's right column under its actions: each one's name as a
// link to its overview, its town and weekly price, and how far it is. Pointing at a row, or focusing
// its link, marks the home's pin on the map above, as a search result's card does, so the list is
// drawn inside the ListBesideMap it shares with the map. No imports that need the server, so it
// works on either side.
import Link from "next/link";

import { partHeadingClass } from "@/components/centre/section-icon";
import { ResultOnMap } from "@/components/search/list-beside-map";
import { formatWeeklyPrice } from "@/lib/centre-format";
import { homePath } from "@/lib/home-address";
import { nearbyDistanceText, type NearbyHome } from "@/lib/homes-nearby";
import { town } from "@/lib/town";

export function HomesNearby({ homes }: { homes: NearbyHome[] }) {
  if (homes.length === 0) return null;
  return (
    // An h2, as the alert box's heading just above it is: an h3 would read as part of the alerts.
    <section aria-labelledby="nearby-h" className="flex flex-col gap-3 print:hidden">
      <h2 id="nearby-h" className={partHeadingClass}>
        Homes nearby
      </h2>
      <ul className="divide-y divide-line-soft border-t border-line-soft">
        {homes.map((home) => (
          <li key={home.centre_id}>
            <ResultOnMap centreId={home.centre_id}>
              <div className="flex items-start justify-between gap-4 py-3.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Link href={homePath(home)} className="tap-target-top font-medium">
                    {home.centre_name}
                  </Link>
                  <span className="text-sm text-ink-muted">{placeAndPrice(home)}</span>
                </div>
                <span className="shrink-0 whitespace-nowrap text-ink tabular-nums">{nearbyDistanceText(home.distance_m)}</span>
              </div>
            </ResultOnMap>
          </li>
        ))}
      </ul>
    </section>
  );
}

// "Navan · €1,968 per week", or the town alone without a price. The county stands in for the town
// when the address names none.
function placeAndPrice(home: NearbyHome) {
  const place = town(home) ?? `Co. ${home.county}`;
  return home.contract_price === null ? place : `${place} · ${formatWeeklyPrice(home.contract_price)} per week`;
}
