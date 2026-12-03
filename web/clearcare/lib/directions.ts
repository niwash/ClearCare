// lib/directions.ts
// The Directions link on a search result and on a home's page (CCARE-349). Distances on the site are
// in a straight line; the route is worked out by Google Maps on the visitor's own device, so the
// visitor's location never goes to Google from our server. Google's documented Maps URLs form for
// directions (developers.google.com/maps/documentation/urls/get-started): no origin, so Google starts
// from the device's location or asks for one. The tests load this file as it is, so its import is
// named with its extension.
import { asEircode } from "./eircode.ts";

// The link's address, or null for no link: a link that may lead to the wrong home is worse than none.
// placeId: the home's Google listing (CCARE-209, ADR-0030), or null when the site holds none, as for
// every search result. With it, the destination is the home's name and address, so Google shows the
// home by name; the register's address sometimes starts with the name already. Without it, the
// Eircode alone, which is one building: given the name and address, or the address alone, Google
// sometimes chose another place on the same street or in the same town. The API's Eircode, not the
// address's: the register prints two with a letter O for 0.
export function directionsHref(
  { centre_name, address, eircode }: { centre_name: string; address: string; eircode: string | null },
  placeId: string | null,
) {
  if (placeId) {
    const named = address.toLowerCase().startsWith(`${centre_name},`.toLowerCase());
    return link({ destination: named ? address : `${centre_name}, ${address}`, destination_place_id: placeId });
  }
  const whole = eircode && asEircode(eircode);
  if (whole?.length !== 7) return null;
  // Written as Eircode writes it, "D03 PF68".
  return link({ destination: `${whole.slice(0, 3)} ${whole.slice(3)}` });
}

function link(destination: Record<string, string>) {
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", ...destination })}`;
}
