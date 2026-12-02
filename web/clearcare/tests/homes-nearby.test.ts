// tests/homes-nearby.test.ts
// The homes listed beside a home's map (lib/homes-nearby.ts): the nearest few in a straight line,
// measured from the home's own point, and how far each is as the list prints it.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { nearbyDistanceText, nearestHomes } from "../lib/homes-nearby.ts";
import type { CentrePoint } from "../lib/search-map.ts";

// A home's point as GET /centres/points gives it without near: no distance.
function home(centre_id: string, latitude: number, longitude: number): CentrePoint {
  return { centre_id, centre_name: `Home ${centre_id}`, address: "Main Street, Navan", county: "Meath", latitude, longitude, distance_m: null };
}

const ids = (homes: CentrePoint[]) => homes.map((nearby) => nearby.centre_id);

describe("the homes nearest a home", () => {
  // Navan, with homes north of it one, two and three hundredths of a degree away, about 1.1 km apart.
  const navan = home("700", 53.65, -6.68);
  const first = home("1", 53.66, -6.68);
  const second = home("2", 53.67, -6.68);
  const third = home("3", 53.68, -6.68);

  test("are the nearest first, without the home itself, however the points are ordered", () => {
    // In name order, as the API gives them, with the home among them.
    const nearest = nearestHomes([third, navan, first, second], "700", 2);

    assert.deepEqual(ids(nearest), ["1", "2"]);
  });

  test("have their distance from the home in whole metres", () => {
    const nearest = nearestHomes([navan, first, second], "700", 2);

    assert.deepEqual(
      nearest.map((nearby) => nearby.distance_m),
      [1112, 2224],
    );
  });

  test("are measured on the sphere, where a degree of longitude in Ireland is shorter than one of latitude", () => {
    const east = home("4", 53.65, -6.66);

    const [nearby] = nearestHomes([navan, east], "700", 1);

    assert.equal(nearby.distance_m, 1318);
  });

  test("include a home at the same spot, at 0 m", () => {
    const sameSite = home("701", 53.65, -6.68);

    const nearest = nearestHomes([navan, first, sameSite], "700", 3);

    assert.deepEqual(ids(nearest), ["701", "1"]);
    assert.equal(nearest[0].distance_m, 0);
  });

  test("are what there is when there are fewer than asked for", () => {
    assert.deepEqual(ids(nearestHomes([navan, first], "700", 3)), ["1"]);
  });

  test("are none for a home without a point", () => {
    assert.deepEqual(nearestHomes([first, second, third], "700", 3), []);
  });

  test("leave the points they were read from as they were, for the map", () => {
    const points = [navan, first, second];

    nearestHomes(points, "700", 2);

    assert.deepEqual(
      points.map((point) => point.distance_m),
      [null, null, null],
    );
  });
});

describe("how far a nearby home is, as the list prints it", () => {
  test("is in kilometres to a tenth, since both points are exact", () => {
    assert.equal(nearbyDistanceText(1194), "1.2 km");
    assert.equal(nearbyDistanceText(5649), "5.6 km");
    assert.equal(nearbyDistanceText(23050), "23.1 km");
  });

  test("is a tenth of a kilometre or less for a home next door", () => {
    assert.equal(nearbyDistanceText(380), "0.4 km");
    assert.equal(nearbyDistanceText(0), "0.0 km");
  });
});
