// lib/search-distance.ts
// How far from a place a search lists homes (CCARE-342). The visitor can choose a distance, kept in
// the page address as within; without one, the page uses the smallest that holds a few homes, so a
// search from a town opens on the homes around it rather than on every home in Ireland. No
// imports, so the tests load this file as it is.

// The distances the select offers, in kilometres, smallest first.
export const STEPS_KM = [5, 10, 15, 25, 50];
// The fewest homes the distance the page picks must hold.
export const FEWEST_HOMES = 5;
// Past this, the page says how few homes were nearer.
const NEARER_KM = 25;

// within in the page address: a distance in kilometres, or "all" for all of Ireland.
export const WITHIN_CHOICES = [
  ...STEPS_KM.map((km) => ({ value: String(km), label: `Within ${km} km` })),
  { value: "all", label: "All of Ireland" },
];

// within as the page address holds it, or "" for anything else, as an unknown order is dropped.
export function readWithin(text: string) {
  return WITHIN_CHOICES.some((choice) => choice.value === text) ? text : "";
}

function countWithin(metres: number[], km: number) {
  return metres.filter((distance) => distance <= km * 1000).length;
}

// The smallest step that holds at least fewest of the homes, or null for all of Ireland.
// metres: how far each home the search matches is from the place.
export function distanceStep(metres: number[], steps: number[], fewest: number): number | null {
  return steps.find((km) => countWithin(metres, km) >= fewest) ?? null;
}

// The line under the heading when the page had to go past 25 km to find enough homes: how many were
// within the step before the one in use. km: the step in use, or null for all of Ireland.
export function fewerNearby(metres: number[], km: number | null): string | null {
  if (km !== null && km <= NEARER_KM) return null;
  const nearer = km === null ? STEPS_KM[STEPS_KM.length - 1] : STEPS_KM[STEPS_KM.indexOf(km) - 1];
  const count = countWithin(metres, nearer);
  return count === 0 ? `None within ${nearer} km.` : `Only ${count} within ${nearer} km.`;
}
