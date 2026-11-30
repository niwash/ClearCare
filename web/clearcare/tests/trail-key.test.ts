// tests/trail-key.test.ts
// Which pages offer a way back, and which addresses count as the same page (lib/trail-key.ts,
// CCARE-332). Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { trailKey } from "../lib/trail-key.ts";

test("a home's tabs and its old address are one page", () => {
  const home = trailKey("/nursing-homes/laois/sliabh-bladhma-lodge-533");
  assert.equal(home, "home:533");
  assert.equal(trailKey("/nursing-homes/laois/sliabh-bladhma-lodge-533/inspections"), home);
  assert.equal(trailKey("/centres/533"), home);
});

test("guides, the calculator and pages under Resources, but not the lists", () => {
  assert.equal(trailKey("/guides/fair-deal"), "/guides/fair-deal");
  assert.equal(trailKey("/guides/fair-deal/calculator"), "/guides/fair-deal/calculator");
  assert.equal(trailKey("/resources/glossary/"), "/resources/glossary");
  for (const path of ["/", "/search", "/compare", "/resources", "/nursing-homes/laois"]) assert.equal(trailKey(path), null, path);
});
