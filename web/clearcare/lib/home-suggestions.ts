// lib/home-suggestions.ts
// The homes the search box suggests (CCARE-350), from the homes whose name matches what is typed
// (app/(site)/search/names). Picking one searches for its name. Homes with the same name were one
// suggestion, so "St Joseph" offered St Joseph's Community Hospital once for the homes in Millstreet
// and Stranorlar. Now a home whose name another suggested home shares says its town, as its search
// card does, unless that is the other's town too. The tests load this file as it is
// (tests/home-suggestions.test.ts), so its imports are named with their extension.
import { addressWords } from "./home-address.ts";
import { townAndCounty } from "./town.ts";

export interface HomeSuggestion {
  name: string; // the home's name as the register has it, which picking searches for
  town: string | null; // "Millstreet, Co. Cork", or null when no other suggested home needs telling apart
}

export function homeSuggestions(homes: { centre_name: string; address: string; county: string }[]): HomeSuggestion[] {
  // Two names are the same when they make the same part of a home's address: the same words,
  // whatever the case, accents and punctuation, so "St. Joseph's" is "St Josephs". The words that
  // lib/named-like-place.ts reads would part "Joseph's" into "joseph" and "s".
  const read = homes.map((home) => ({ name: home.centre_name, words: addressWords(home.centre_name), town: townAndCounty(home) }));
  const suggestions = read.map((home) => ({
    name: home.name,
    town: read.some((other) => other.words === home.words && other.town !== home.town) ? home.town : null,
  }));
  // One suggestion for homes with the same name and town, since picking either searches for the name.
  return suggestions.filter(
    (suggestion, index) => suggestions.findIndex((first) => first.name === suggestion.name && first.town === suggestion.town) === index,
  );
}
