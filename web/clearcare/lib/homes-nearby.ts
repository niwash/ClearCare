// lib/homes-nearby.ts
// The homes listed beside a home's map (CCARE-337), nearest first, and how far each is. Only type imports, so
// the tests load this file as it is (tests/homes-nearby.test.ts).
import type { CentrePoint } from "./search-map.ts";

// A nearby home as the list and the map need it: its point, how far it is, and its price when known.
export interface NearbyHome extends CentrePoint {
  distance_m: number;
  contract_price: number | null;
}

// The mean radius of the Earth, in metres. On the sphere rather than the spheroid the API measures
// on (ADR-0026): over the distances in the list the two differ by less than the tenth of a
// kilometre it prints.
const EARTH_RADIUS_M = 6371008.8;

function radians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

// The great-circle distance between two points, by the haversine formula.
function metresBetween(from: CentrePoint, to: CentrePoint) {
  const halfLat = Math.sin(radians(to.latitude - from.latitude) / 2);
  const halfLng = Math.sin(radians(to.longitude - from.longitude) / 2);
  const h = halfLat ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * halfLng ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

// The homes nearest to homeId in a straight line, nearest first, without that home itself.
// Each has distance_m filled, in whole metres. [] when homeId has no point. A home at the same
// spot, as when one building holds two registrations, is listed at 0 m. The points are copied, not
// changed: the map draws the same ones.
export function nearestHomes(points: CentrePoint[], homeId: string, count: number): (CentrePoint & { distance_m: number })[] {
  const home = points.find((point) => point.centre_id === homeId);
  if (!home) return [];
  return points
    .filter((point) => point.centre_id !== homeId)
    .map((point) => ({ ...point, distance_m: Math.round(metresBetween(home, point)) }))
    .sort((a, b) => a.distance_m - b.distance_m)
    .slice(0, count);
}

// "1.2 km". To a tenth, where a search's distances are whole kilometres (lib/near.ts): those are
// measured from a point rounded to about 1 km, and these from the home's own.
export function nearbyDistanceText(metres: number) {
  return `${(metres / 1000).toFixed(1)} km`;
}
