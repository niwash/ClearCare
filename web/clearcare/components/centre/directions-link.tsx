// components/centre/directions-link.tsx
// "Directions" to a home in Google Maps (CCARE-349), on its search result and beside the map on its
// page. A new tab, with the arrow and the hidden words the site's other links to another website have.
// Nothing for a home with neither a Google listing nor an Eircode (lib/directions.ts).
import { ExternalIcon } from "@/components/ui/external-icon";
import { directionsHref } from "@/lib/directions";

export function DirectionsLink({
  home,
  placeId = null,
}: {
  home: { centre_name: string; address: string; eircode: string | null };
  placeId?: string | null;
}) {
  const href = directionsHref(home, placeId);
  if (!href) return null;
  return (
    // noreferrer: Google is not told which page the link was on. A search page's address holds the
    // place searched from.
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1 tap-target">
      Directions
      <span className="sr-only"> to {home.centre_name} on Google Maps (opens in a new tab)</span>
      <ExternalIcon />
    </a>
  );
}
