// tests/directions.test.ts
// The Directions link's address (lib/directions.ts): Google Maps, with the home as the destination
// and the visitor's own device as the start.
// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { directionsHref } from "../lib/directions.ts";

const home = { centre_name: "Abbey Haven Care Centre & Nursing Home", address: "Saint Joseph's Avenue, Boyle, F52 AX24", eircode: "F52AX24" };

function destination(href: string | null) {
  assert.ok(href);
  const url = new URL(href);
  assert.equal(`${url.origin}${url.pathname}`, "https://www.google.com/maps/dir/");
  return [...url.searchParams];
}

test("with the home's Google listing, opens directions to its name and address and the listing, with no start", () => {
  assert.deepEqual(destination(directionsHref(home, "ChIJ0abc")), [
    ["api", "1"],
    ["destination", "Abbey Haven Care Centre & Nursing Home, Saint Joseph's Avenue, Boyle, F52 AX24"],
    ["destination_place_id", "ChIJ0abc"],
  ]);
});

test("names the home once when the register's address starts with its name", () => {
  const named = { centre_name: "Cherry Orchard Hospital", address: "Cherry Orchard Hospital, Ballyfermot, D10 Y821", eircode: "D10Y821" };
  assert.deepEqual(destination(directionsHref(named, "ChIJ0abc"))[1], ["destination", "Cherry Orchard Hospital, Ballyfermot, D10 Y821"]);
});

test("without a listing, opens directions to the home's Eircode alone, as the API gives it", () => {
  assert.deepEqual(destination(directionsHref(home, null)), [
    ["api", "1"],
    ["destination", "F52 AX24"],
  ]);
  // The register prints this one with a letter O; the API's field has the Eircode.
  const printedWithO = { centre_name: "Sugarloaf Care Centre", address: "Kilmacanogue South, Kilmacanogue, A98 C2CO", eircode: "A98C2C0" };
  assert.deepEqual(destination(directionsHref(printedWithO, null))[1], ["destination", "A98 C2C0"]);
});

test("is no link without a listing or a whole Eircode", () => {
  assert.equal(directionsHref({ ...home, eircode: null }, null), null);
  assert.equal(directionsHref({ ...home, eircode: "D6W" }, null), null);
});
