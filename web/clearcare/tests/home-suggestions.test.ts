// tests/home-suggestions.test.ts
// The homes the search box suggests (lib/home-suggestions.ts, CCARE-350): homes with the same name
// say their town when it tells them apart, and are otherwise one suggestion, as they always were.
// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { homeSuggestions } from "../lib/home-suggestions.ts";

function home(centre_name: string, address: string, county: string) {
  return { centre_name, address, county };
}

test("a home whose name no other suggested home shares has no town", () => {
  assert.deepEqual(
    homeSuggestions([
      home("Elm Green Nursing Home", "New Dunsink Lane, Castleknock, D15 E403", "Dublin"),
      home("Elm Hall Nursing Home", "Elm Hall Nursing Home, Loughlinstown Road, Celbridge, W23 P6EX", "Kildare"),
    ]),
    [
      { name: "Elm Green Nursing Home", town: null },
      { name: "Elm Hall Nursing Home", town: null },
    ],
  );
});

test("homes with the same name in different places each have their town, as their cards show it", () => {
  assert.deepEqual(
    homeSuggestions([
      home("St Joseph's Care Centre", "Dublin Road , Longford , N39 ER84", "Longford"),
      home("St Joseph's Community Hospital", "Millstreet, P51 TV27", "Cork"),
      home("St Joseph's Community Hospital", "Mullindrait, Stranorlar, F93 FCR6", "Donegal"),
    ]),
    [
      { name: "St Joseph's Care Centre", town: null },
      { name: "St Joseph's Community Hospital", town: "Millstreet, Co. Cork" },
      { name: "St Joseph's Community Hospital", town: "Stranorlar, Co. Donegal" },
    ],
  );
});

test("names are the same whatever the case, accents and punctuation", () => {
  assert.deepEqual(
    homeSuggestions([
      home("St. Joseph’s Nursing Home", "Main Street, Drumcondra", "Dublin"),
      home("ST JOSEPHS NURSING HOME", "Bridge Street, Trim", "Meath"),
      home("Áras Mhuire", "Main Street, Tuam", "Galway"),
      home("Aras Mhuire", "Church Road, Swinford", "Mayo"),
    ]),
    [
      { name: "St. Joseph’s Nursing Home", town: "Drumcondra, Co. Dublin" },
      { name: "ST JOSEPHS NURSING HOME", town: "Trim, Co. Meath" },
      { name: "Áras Mhuire", town: "Tuam, Co. Galway" },
      { name: "Aras Mhuire", town: "Swinford, Co. Mayo" },
    ],
  );
});

test("homes with the same name and the same town line are left as they are", () => {
  assert.deepEqual(
    homeSuggestions([
      home("Our Lady's Manor", "Bulloch Castle, Dalkey", "Dublin"),
      home("Our Ladys Manor", "Harbour Road, Dalkey", "Dublin"),
      home("Sonas Nursing Home", "Main Street, Belmullet", "Mayo"),
      home("Sonas Nursing Home", "Church Road, Belmullet", "Mayo"),
    ]),
    [
      { name: "Our Lady's Manor", town: null },
      { name: "Our Ladys Manor", town: null },
      { name: "Sonas Nursing Home", town: null },
    ],
  );
});

test("a home with the same name and town as another is one suggestion with it, its town said for a third elsewhere", () => {
  assert.deepEqual(
    homeSuggestions([
      home("Sonas Nursing Home", "Main Street, Belmullet", "Mayo"),
      home("Sonas Nursing Home", "Church Road, Belmullet", "Mayo"),
      home("Sonas Nursing Home", "Waterford Road, Carrick-on-Suir", "Tipperary"),
    ]),
    [
      { name: "Sonas Nursing Home", town: "Belmullet, Co. Mayo" },
      { name: "Sonas Nursing Home", town: "Carrick-on-Suir, Co. Tipperary" },
    ],
  );
});
