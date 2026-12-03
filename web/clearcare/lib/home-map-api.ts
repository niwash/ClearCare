// lib/home-map-api.ts
// The map on a home's overview and the homes listed beside it (CCARE-337), read on the Next server only. The
// points are Google's, which the API gives to nobody but the site (ADR-0029), so they are read for
// every overview the map can be drawn on, and never cached.
//
// Nothing here throws: without a map the overview is as it was before it, with the home's photo.
import { getCentre } from "./centres";
import { nearestHomes, type NearbyHome } from "./homes-nearby";
import { readSearch } from "./page-search";
import { readPoints } from "./points-api";
import type { CentrePoint } from "./search-map";

// How many of the nearest homes the list beside the map names.
const NEARBY_COUNT = 3;

export interface HomeMapPoints {
  home: CentrePoint;
  points: CentrePoint[]; // every home's, this one's too
  nearby: NearbyHome[]; // the nearest few, for the list
}

// null when there is no map to draw: this deployment has no token to read the points with, the
// points can't be read, or none of them is this home's. The page asks only when it has Google's
// key and map ID to draw the map with.
export async function readHomeMap(centreId: string): Promise<HomeMapPoints | null> {
  // Every home's points: nothing searched, nothing filtered.
  const answer = await readPoints(readSearch({}));
  if (!answer.ok) return null;
  const home = answer.points.find((point) => point.centre_id === centreId);
  if (!home) return null;

  const nearby = await Promise.all(
    nearestHomes(answer.points, centreId, NEARBY_COUNT).map(async (point) => ({ ...point, contract_price: await weeklyPrice(point.centre_id) })),
  );
  return { home, points: answer.points, nearby };
}

// The home's weekly price from its own record. null when it has none, or the record can't be read:
// its row then gives the town alone.
async function weeklyPrice(centreId: string) {
  const lookup = await getCentre(centreId).catch(() => null);
  return lookup?.status === "found" ? (lookup.centre.contract_price ?? null) : null;
}
