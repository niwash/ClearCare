// tests/distance-in-use.test.ts
// The distance a search from a place lists homes within (lib/distance-in-use.ts, CCARE-342): the one
// the visitor chose, or one counted from the points of the same search. The API is a fetch each test
// replaces.
// Run with: npm test
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, type TestContext } from "node:test";

import { distanceInUse } from "../lib/distance-in-use.ts";
import { readSearch } from "../lib/page-search.ts";

function point(distance_m: number) {
  return { centre_id: String(distance_m), centre_name: "A home", address: "Main Street", county: "Wicklow", latitude: 53, longitude: -6.5, distance_m };
}

// The API answering every request with these points, and the requests it was sent.
function api(context: TestContext, status: number, metres: number[]) {
  const requests: URL[] = [];
  context.mock.method(globalThis, "fetch", async (url: string) => {
    requests.push(new URL(url));
    return Response.json({ points: metres.map(point), register_snapshot: {} }, { status });
  });
  return requests;
}

describe("the distance in use", () => {
  const environment = { ...process.env };
  beforeEach(() => {
    process.env.API_URL = "http://api.test/";
    process.env.SITE_TOKEN = "the-sites-own-token";
  });
  afterEach(() => {
    process.env = { ...environment };
  });

  const fromRathmines = { place: "Rathmines, Dublin", near: "53.32,-6.27", sort: "distance" };

  test("is the one chosen, with nothing read to count it", async (context) => {
    const requests = api(context, 200, []);

    assert.deepEqual(await distanceInUse(readSearch({ ...fromRathmines, within: "25" })), { km: 25, note: null, points: null });
    assert.deepEqual(await distanceInUse(readSearch({ ...fromRathmines, within: "all" })), { km: null, note: null, points: null });
    assert.equal(requests.length, 0);
  });

  test("is counted from the points of the same search when none is chosen", async (context) => {
    const requests = api(context, 200, [700, 22_300, 24_500, 27_600, 31_000, 80_000]);

    const distance = await distanceInUse(readSearch({ ...fromRathmines, county: "Dublin" }));

    assert.equal(distance.km, 50);
    assert.equal(distance.note, "Only 3 within 25 km.");
    assert.equal(distance.points?.ok, true);
    assert.equal(requests[0].pathname, "/centres/points");
    assert.equal(requests[0].searchParams.get("county"), "Dublin");
  });

  test("is all of Ireland, as before, when the points can't be read", async (context) => {
    api(context, 503, []);

    const distance = await distanceInUse(readSearch(fromRathmines));

    assert.equal(distance.km, null);
    assert.equal(distance.note, null);
  });

  test("is no distance at all without a place", async (context) => {
    const requests = api(context, 200, []);

    assert.deepEqual(await distanceInUse(readSearch({ name: "elm" })), { km: null, note: null, points: null });
    assert.equal(requests.length, 0);
  });
});
