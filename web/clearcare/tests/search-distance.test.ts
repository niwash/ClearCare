// tests/search-distance.test.ts
// How far from a place a search lists homes (lib/search-distance.ts, CCARE-342): the distances a
// visitor can choose, and the one the page picks when they have chosen none.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { distanceStep, fewerNearby, readWithin, STEPS_KM } from "../lib/search-distance.ts";

// Metres from the place to each home, in no order, as the points come in name order.
const km = (...distances: number[]) => distances.map((distance) => distance * 1000);

describe("the distance in use when none is chosen", () => {
  test("is the smallest step that holds at least five homes", () => {
    // Blessington: none within 5 km, one within 10, six within 15.
    const blessington = km(22, 8.9, 13, 10.5, 30, 12.8, 10.7, 14.1);

    assert.equal(distanceStep(blessington, STEPS_KM, 5), 15);
  });

  test("counts a home exactly at a step as within it", () => {
    assert.equal(distanceStep(km(1, 2, 3, 4, 5), STEPS_KM, 5), 5);
  });

  test("goes out to 50 km when fewer than five are nearer", () => {
    // Dingle: three within 25 km, eleven within 50.
    const dingle = km(0.7, 22.3, 24.5, 27.6, 31, 33, 38, 40, 44, 46, 49, 80);

    assert.equal(distanceStep(dingle, STEPS_KM, 5), 50);
  });

  test("is all of Ireland when even 50 km holds fewer than five", () => {
    assert.equal(distanceStep(km(12, 49, 51, 120, 200, 300), STEPS_KM, 5), null);
    assert.equal(distanceStep([], STEPS_KM, 5), null);
  });
});

describe("the line under the heading", () => {
  test("says how few are within 25 km when the page had to go out to 50", () => {
    assert.equal(fewerNearby(km(0.7, 22.3, 24.5, 27.6, 31, 33), 50), "Only 3 within 25 km.");
    assert.equal(fewerNearby(km(27.6, 31, 33, 38, 40), 50), "None within 25 km.");
  });

  test("says how few are within 50 km when the page lists all of Ireland", () => {
    assert.equal(fewerNearby(km(12, 49, 51, 120), null), "Only 2 within 50 km.");
    assert.equal(fewerNearby(km(51, 120), null), "None within 50 km.");
  });

  test("is not there when 25 km or less held enough", () => {
    for (const step of [5, 10, 15, 25]) assert.equal(fewerNearby(km(1, 2, 3, 4, 5), step), null);
  });
});

describe("the distance in the page address", () => {
  test("is one of the select's choices", () => {
    for (const within of ["5", "10", "15", "25", "50", "all"]) assert.equal(readWithin(within), within);
  });

  test("is dropped when it is anything else, as an unknown order is", () => {
    for (const within of ["", "7", "100", "05", "15km", "All", "1e1"]) assert.equal(readWithin(within), "", within);
  });
});
