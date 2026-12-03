// lib/named-like-place.ts
// The homes named like the place a search is from (CCARE-351). Text that is a place's whole name is
// searched from the place (settleBox, lib/search-box.ts), but a visitor who typed "Sonas" may have
// wanted the Sonas nursing homes rather than the village in Co. Limerick, and "Navan" may mean
// the two homes on the Navan Road in Dublin. No rule can tell, so the results offer the other reading
// when the list leaves any of those homes out. They are counted from the points the page has already
// read (lib/distance-in-use.ts), which carry each home's name and the search's filters. The tests load
// this file as it is (tests/named-like-place.test.ts), so its imports are named with their extension.
import { asEircode } from "./eircode.ts";
import type { PageSearch } from "./page-search.ts";
import type { CentrePoint } from "./search-map.ts";

// "Sonas" of Google's "Sonas, County Limerick".
export function placeName(place: string) {
  return place.split(",")[0].trim();
}

// Lower case, without accents, so "Áras" is "aras".
function words(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // the accents, which NFKD sets apart from their letters
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// Every word of the place's name is a whole word of the home's: "Navan Road Community Unit" is named
// like Navan, and "Ballinasloe Care Centre" is not named like Ballina.
export function namedLike(homeName: string, name: string) {
  const own = new Set(words(homeName));
  return words(name).every((word) => own.has(word));
}

// The name to search for and how many homes have it, or null when the list leaves none of them out:
// it lists every home (km is null), or every home named like the place is within km. A search with a
// name of its own is left alone, since the link would search for the place's name in its stead.
export function namedLikePlace(
  search: Pick<PageSearch, "place" | "near" | "name">,
  km: number | null,
  points: CentrePoint[],
): { name: string; count: number } | null {
  const name = placeName(search.place);
  if (!search.near || !name || search.name || asEircode(name) || km === null) return null;
  const named = points.filter((point) => namedLike(point.centre_name, name));
  const leftOut = named.some((point) => point.distance_m !== null && point.distance_m > km * 1000);
  return leftOut ? { name, count: named.length } : null;
}
