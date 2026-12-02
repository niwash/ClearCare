// lib/page-search.ts
// The search as the page address holds it, and what it sends to GET /centres. It lives here, apart
// from lib/search.ts, because that file reads the API (next/server) and the tests load this one as it
// is (tests/page-search.test.ts), so its imports are named with their extension.
import { ANY_COUNTY, COUNTIES } from "./counties.ts";
import { asEircode } from "./eircode.ts";
import { countyPath } from "./home-address.ts";
import { apiNear } from "./landmarks.ts";
import { readNear } from "./near.ts";
import { readWithin } from "./search-distance.ts";
import { filterCount, readSelection, selectionParams, SORTS, type FilterSelection, type SortValue } from "./search-filters.ts";

// Straight from the URL, so the API does the validating, apart from eircode, which asEircode has
// already read from the place, and near, which readNear has rounded, or which is a town's landmark
// (apiNear). within_km is the distance the page lists homes within, which it works out itself
// (lib/distance-in-use.ts).
export interface SearchQuery {
  name?: string;
  address?: string;
  county?: string;
  eircode?: string;
  near?: string;
  within_km?: string;
  page?: string;
  page_size?: string;
  sort?: string;
}

// How the results are shown on a screen too narrow for both: the list of cards, or every matching
// home as a pin on a map (CCARE-229). A wide screen shows the two side by side whichever this is
// (CCARE-230).
export type SearchView = "list" | "map";

// The name, the town, area or Eircode (place), the point distances are measured from (near) and the
// distance chosen from it (within), the county, the care and amenity filters, the order, the view and
// the page. Without near, place goes to the API as an Eircode if it looks like one, otherwise as an
// address; links from before it, with address or eircode, still work. With near, place is only the
// name of the point (CCARE-228), and the homes are those within a distance of it (CCARE-342).
export interface PageSearch {
  query: SearchQuery; // for GET /centres, with the filters sent separately (apiFilterParams)
  name: string;
  place: string;
  near: string; // "53.35,-6.26", or "" for none
  // "5" to "50" kilometres or "all", as chosen; "" when none was, and the page picks one.
  within: string;
  county: string; // "" for any county
  selection: FilterSelection;
  sort: SortValue;
  view: SearchView; // the page's own: GET /centres is not sent it
}

type PageParams = Record<string, string | string[] | undefined>;

function first(params: PageParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function readSearch(params: PageParams): PageSearch {
  const name = first(params, "name");
  const place = first(params, "place") || first(params, "address") || first(params, "eircode");
  const near = readNear(first(params, "near"));
  const within = near ? readWithin(first(params, "within")) : "";
  const countyValue = first(params, "county");
  // In any case, as the API spells it: a county's address gives it in lower case (CCARE-297), and
  // ?county=cork is the same page as ?county=Cork.
  const county =
    countyValue === ANY_COUNTY ? "" : (COUNTIES.find((known) => known.toLowerCase() === countyValue.toLowerCase()) ?? countyValue);
  const sortValue = first(params, "sort");
  const known = SORTS.some((option) => option.value === sortValue) && (sortValue !== "distance" || near);
  const sort = (known ? sortValue : "name") as SortValue;

  const query: SearchQuery = {};
  if (name) query.name = name;
  const eircode = asEircode(place);
  if (near) query.near = apiNear({ place, near });
  else if (eircode) query.eircode = eircode;
  else if (place) query.address = place;
  if (county) query.county = county;
  if (sort !== "name") query.sort = sort;
  for (const key of ["page", "page_size"] as const) if (first(params, key)) query[key] = first(params, key);

  const view: SearchView = first(params, "view") === "map" ? "map" : "list";

  return { query, name, place, near, within, county, selection: readSelection(params), sort, view };
}

export function hasSearch(search: Pick<PageSearch, "name" | "place" | "near" | "county" | "selection">) {
  return Boolean(search.name || search.place || search.near || search.county || filterCount(search.selection) > 0);
}

// Whether the search can leave any home out, so that its count says something. A point (near) only
// orders the homes: with nothing else, every home in the register is listed, and "547 nursing homes"
// would read to someone who has just said where they are as if the place did nothing (CCARE-228).
// The distance from it that the list is cut to is the page's to word (CCARE-342).
export function leavesHomesOut(search: Pick<PageSearch, "name" | "place" | "near" | "county" | "selection">) {
  return Boolean(search.name || (search.place && !search.near) || search.county || filterCount(search.selection) > 0);
}

// view is left out by the links that only ever lead to the list, such as a saved search's, and within
// by those that never have a place.
type LinkedSearch = Pick<PageSearch, "name" | "place" | "near" | "county" | "selection" | "sort"> & { view?: SearchView; within?: string };

// The page address for a search, leaving out what's empty, so a shared link stays short. The map is
// a view of a search's results, so it is written only when there is a search: an emptied search
// leads to the same address from either view (filtersClearedHref).
export function searchHref(search: LinkedSearch, page = 1) {
  // A county and nothing else, in the list, is the county's own page (CCARE-297).
  const countyOnly =
    !search.name && !search.place && !search.near && filterCount(search.selection) === 0 && search.sort === "name" && search.view !== "map";
  if (countyOnly && COUNTIES.includes(search.county)) return countyPath(search.county, page);
  const params = new URLSearchParams();
  if (search.name) params.set("name", search.name);
  if (search.place) params.set("place", search.place);
  if (search.near) params.set("near", search.near);
  if (search.within) params.set("within", search.within);
  if (search.county) params.set("county", search.county);
  for (const [key, value] of selectionParams(search.selection)) params.set(key, value);
  if (search.sort !== "name") params.set("sort", search.sort);
  if (search.view === "map" && hasSearch(search)) params.set("view", "map");
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/search?${text}` : "/search";
}

// The address for a search that has just been emptied — "Clear all", or the last filter tag removed
// — which is the one page where a saved search must not open itself again. It says so in the address
// (?filtersCleared=true, read in app/(site)/search/page.tsx) so that leaving and coming back keeps it
// emptied.
export function filtersClearedHref(search: LinkedSearch) {
  const href = searchHref(search);
  return href === "/search" ? "/search?filtersCleared=true" : href;
}

// Whether the search is for a county and nothing else: no name, place, point, filter or other
// order. That search is the county's page (CCARE-303): its heading names the county and a search
// engine is given its address, where every other search is a question and is held as /search. The
// county is one the register has, as the API spells it, since any other gets no homes but a 400.
// A page_size in the address isn't one either: its page numbers are of other pages.
export function countyAlone(search: PageSearch) {
  const nothingElse = !search.name && !search.place && !search.near && filterCount(search.selection) === 0 && search.sort === "name";
  return nothingElse && COUNTIES.includes(search.county) && !search.query.page_size;
}

// The address a search engine holds a county's page under, or null for any other search: the
// county, and the page from the second on. The view is left out, as the map shows the same homes.
export function countyAloneHref(search: PageSearch) {
  if (!countyAlone(search)) return null;
  const page = Number(search.query.page);
  return searchHref({ ...search, view: "list" }, Number.isInteger(page) ? page : 1);
}

// What "Back to results for …" on a home's page names the search by (CCARE-332): "Co. Laois",
// "“aras” in Co. Mayo", "near D06 F2X3" or "near Rathmines, Dublin". "" when only filters were
// chosen, and the button then says "Back to your search results".
export function resultsLabel({ name, place, near, county, query }: Pick<PageSearch, "name" | "place" | "near" | "county" | "query">) {
  const eircode = query.eircode && (query.eircode.length === 7 ? `${query.eircode.slice(0, 3)} ${query.eircode.slice(3)}` : query.eircode);
  const where = near ? `near ${place || "your location"}` : place ? (eircode ? `near ${eircode}` : `“${place}”`) : "";
  const parts = [name && `“${name}”`, where, county && (name || where ? `in Co. ${county}` : `Co. ${county}`)];
  return parts.filter(Boolean).join(" ");
}
