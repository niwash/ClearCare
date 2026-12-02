// lib/distance-in-use.ts
// The distance a search from a place lists homes within (CCARE-342), worked out on the site's server
// for the search page and for the counts its filters show (/search/count). A distance the visitor
// chose is used as it is. Without one, the page takes the smallest step that holds a few homes
// (lib/search-distance.ts), counted from the points of the same search (ADR-0029): GET /centres
// answers one page, and the points carry the distance of every home the search matches. The tests
// load this file as it is (tests/distance-in-use.test.ts), so its imports are named with their
// extension.
import type { PageSearch, SearchQuery } from "./page-search.ts";
import { readPoints, type PointsAnswer } from "./points-api.ts";
import { distanceStep, FEWEST_HOMES, fewerNearby, STEPS_KM } from "./search-distance.ts";

export interface DistanceInUse {
  km: number | null; // the homes listed are within this many kilometres; null for all of Ireland
  note: string | null; // "Only 3 within 25 km.", when the page had to go past 25 km to find enough
  points: PointsAnswer | null; // the points it was counted from, for the map; null when none were read
}

const ALL_OF_IRELAND: DistanceInUse = { km: null, note: null, points: null };

export async function distanceInUse(search: Pick<PageSearch, "query" | "selection" | "near" | "within">): Promise<DistanceInUse> {
  if (!search.near || search.within === "all") return ALL_OF_IRELAND;
  if (search.within) return { km: Number(search.within), note: null, points: null };
  const points = await readPoints(search);
  // Without the points there is nothing to count, and every home is listed, as before CCARE-342.
  if (!points.ok) return { ...ALL_OF_IRELAND, points };
  const metres = points.points.flatMap((point) => (point.distance_m === null ? [] : [point.distance_m]));
  const km = distanceStep(metres, STEPS_KM, FEWEST_HOMES);
  return { km, note: fewerNearby(metres, km), points };
}

// The search's query for GET /centres, cut to the distance in use.
export function queryWithin(query: SearchQuery, km: number | null): SearchQuery {
  return km === null ? query : { ...query, within_km: String(km) };
}
