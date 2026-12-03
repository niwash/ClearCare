// tests/named-like-place.test.ts
// The homes named like the place a search is from (lib/named-like-place.ts, CCARE-351), and when the
// results offer them: "Sonas" is a village in Co. Limerick and also nursing homes far from it.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { namedLike, namedLikePlace, placeName } from "../lib/named-like-place.ts";

function home(centre_name: string, km: number) {
  return { centre_id: centre_name, centre_name, address: "Main Street", county: "Mayo", latitude: 54, longitude: -9, distance_m: km * 1000 };
}

const FROM_SONAS = { place: "Sonas, County Limerick", near: "52.52,-8.94", name: "" };

describe("the place's name", () => {
  test("is the place up to its first comma", () => {
    assert.equal(placeName("Sonas, County Limerick"), "Sonas");
    assert.equal(placeName("Finglas Road, Dublin 11"), "Finglas Road");
    assert.equal(placeName("Swords"), "Swords");
  });
});

describe("a home named like a place", () => {
  test("has every word of the place's name as a whole word of its own", () => {
    assert.equal(namedLike("Navan Road Community Unit", "Navan"), true);
    assert.equal(namedLike("Curam Care Home,  Navan Road", "Navan Road"), true);
    assert.equal(namedLike("Ballinasloe Care Centre", "Ballina"), false);
    assert.equal(namedLike("Finglas House", "Finglas Road"), false);
  });

  test("whatever the case and the accents", () => {
    assert.equal(namedLike("Sonas Nursing Home Knock", "sonas"), true);
    assert.equal(namedLike("Aras Mhuire Nursing Home", "Áras"), true);
    assert.equal(namedLike("Áras Ronáin Community Nursing Unit", "Aras Ronain"), true);
  });
});

describe("the homes named like the place", () => {
  test("are offered when one is farther than the distance listed, and all are counted", () => {
    const points = [home("Ennis Nursing Home", 3), home("Ennis Road Care Facility", 40), home("Elm Hall", 2)];

    assert.deepEqual(namedLikePlace({ ...FROM_SONAS, place: "Ennis, County Clare" }, 25, points), { name: "Ennis", count: 2 });
  });

  test("are not offered when every one is within the distance listed", () => {
    const points = [home("Swords Nursing Home", 1), home("Carechoice Swords", 2), home("Elm Hall", 30)];

    assert.equal(namedLikePlace({ ...FROM_SONAS, place: "Swords" }, 25, points), null);
  });

  test("are not offered when none is named like the place", () => {
    assert.equal(namedLikePlace({ ...FROM_SONAS, place: "Ballina" }, 5, [home("Ballinasloe Care Centre", 90)]), null);
  });

  test("are not offered when every home is listed", () => {
    assert.equal(namedLikePlace(FROM_SONAS, null, [home("Sonas Nursing Home Knock", 120)]), null);
  });

  test("are not offered from an Eircode, the visitor's own location, or with a name searched too", () => {
    const points = [home("Sonas Nursing Home Knock", 120), home("D02 X285 House", 80)];

    assert.equal(namedLikePlace({ ...FROM_SONAS, place: "D02 X285" }, 5, points), null);
    assert.equal(namedLikePlace({ ...FROM_SONAS, place: "" }, 5, points), null);
    // The link searches for the place's name in place of this one, so its page would not be the
    // homes it counted.
    assert.equal(namedLikePlace({ ...FROM_SONAS, name: "knock" }, 5, points), null);
  });
});
