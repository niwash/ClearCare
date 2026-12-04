"use client";

// components/search/google-places.tsx
// Google's place suggestions for the search box (CCARE-228): Maps JavaScript with its places library,
// loaded with @vis.gl/react-google-maps, and the Place Autocomplete Data API's answers read into
// PlaceSuggestions (lib/search-box.ts). Nothing here runs until the visitor types in the box or
// arrives with text from the home page box (CCARE-230), or the page draws a map (CCARE-229), which needs Maps JavaScript too: of every home when the search
// page opens with nothing searched, and of a search's results beside the list on a wide screen, or
// on a narrower one once Map is chosen (list-beside-map.tsx).
//
// Maps JavaScript loads once on a page, so the search box and the map share one loader
// (GoogleMapsLoader). It mounts when the first of them needs it, beside the bar and the results
// rather than around them, so loading never remounts the input being typed in. What the search box
// needs of it is held above both (GoogleForSearch), since the box is in the bar and the loader is
// where the map is drawn.
import { APIProvider, useMapsLibrary } from "@vis.gl/react-google-maps";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { landmarkNamed } from "@/lib/landmarks";
import { nearFrom } from "@/lib/near";
import { readSuggestion, type PlaceSuggestion } from "@/lib/search-box";

// Towns (Cavan, Swords), city areas (Rathmines, Tallaght, Dublin 6), counties and full Eircodes, and
// no streets or businesses; five is Google's limit. "(regions)" misses Rathmines and Dublin 6.
// Streets are asked for on their own, as the last resort (asksStreets, lib/search-box.ts, CCARE-334):
// both types are in Google's Table B, which includedPrimaryTypes takes in Autocomplete (New).
const TYPES = {
  places: ["locality", "neighborhood", "postal_town", "postal_code", "administrative_area_level_2"],
  streets: ["route", "street_address"],
};

export interface PlaceFinder {
  suggest: (text: string, kind?: keyof typeof TYPES) => Promise<PlaceSuggestion[]>;
}

export interface GooglePlaces {
  finder: PlaceFinder | null; // once the library has loaded
  request: () => void; // on the first character typed
  // Google's first suggestion for text, which Search asks for to place text that wasn't picked
  // (settleBox); it answers null when there is none. Without a key, or once Google has failed to
  // load, there is nothing to ask.
  findFirst: ((text: string) => Promise<PlaceSuggestion | null>) | null;
  // The same for Google's first street, which Search asks for only after that (asksStreets).
  findStreet: ((text: string) => Promise<PlaceSuggestion | null>) | null;
}

// What the loader needs: the key, and whether a search box has asked for suggestions yet.
interface Loading {
  apiKey: string;
  placesWanted: boolean;
  onPlaces: (finder: PlaceFinder) => void;
  onError: () => void;
}

const Google = createContext<(GooglePlaces & { loading: Loading | null }) | null>(null);

// Around the bar and the results. apiKey is the browser key the page read on the server (not
// NEXT_PUBLIC_, so the Docker image doesn't carry it); null leaves the search box suggesting homes
// only, and the page without a map.
export function GoogleForSearch({ apiKey, children }: { apiKey: string | null; children: ReactNode }) {
  return <Google.Provider value={useGoogle(apiKey)}>{children}</Google.Provider>;
}

// Google for the search box in the bar.
export function useGooglePlaces(): GooglePlaces {
  const google = useContext(Google);
  if (!google) throw new Error("useGooglePlaces needs GoogleForSearch around it");
  return google;
}

// Nothing loads for the search boxes until request(), or until Search asks for a first suggestion.
function useGoogle(apiKey: string | null): GooglePlaces & { loading: Loading | null } {
  const [requested, setRequested] = useState(false);
  const [finder, setFinder] = useState<PlaceFinder | null>(null);
  const [failed, setFailed] = useState(false);
  // Settled once the library has loaded or failed, so a search sent while it loads can wait for it.
  const [ready] = useState(() => {
    let settle: (finder: PlaceFinder | null) => void = () => {};
    const promise = new Promise<PlaceFinder | null>((resolve) => (settle = resolve));
    return { promise, settle };
  });

  const onLoad = useCallback(
    (loaded: PlaceFinder) => {
      setFinder(loaded);
      ready.settle(loaded);
    },
    [ready],
  );
  const onError = useCallback(() => {
    setFailed(true);
    ready.settle(null);
  }, [ready]);
  const request = useCallback(() => setRequested(true), []);
  const findFirst = useCallback(
    async (text: string) => {
      // Text that arrives from the home page box was typed there, so no box here has asked yet.
      setRequested(true);
      const loaded = await ready.promise;
      return loaded ? ((await loaded.suggest(text))[0] ?? null) : null;
    },
    [ready],
  );
  // Asked after findFirst, which has started the library loading.
  const findStreet = useCallback(
    async (text: string) => {
      const loaded = await ready.promise;
      return loaded ? ((await loaded.suggest(text, "streets"))[0] ?? null) : null;
    },
    [ready],
  );

  const asking = apiKey && !failed;
  return {
    finder,
    request,
    findFirst: asking ? findFirst : null,
    findStreet: asking ? findStreet : null,
    loading: apiKey ? { apiKey, placesWanted: requested, onPlaces: onLoad, onError } : null,
  };
}

// The page's one loader of Maps JavaScript. It mounts once a search box has asked for suggestions or
// it is given a map to draw, and then stays: the places library joins a loader the map started, and
// a map opened later is drawn in the one the search box started. Each library is fetched when
// something first uses it, so the map alone loads no places library.
//
// The search's page address holds the name searched for and near, so Google is to get only the
// origin: authReferrerPolicy="origin" has Maps JavaScript check the key against the origin alone
// rather than the whole address. solutionChannel="" leaves out the usage label the package adds to
// every request.
export function GoogleMapsLoader({ children }: { children?: ReactNode }) {
  const loading = useContext(Google)?.loading;
  if (!loading || !(loading.placesWanted || children)) return null;
  return (
    <APIProvider apiKey={loading.apiKey} authReferrerPolicy="origin" solutionChannel="" onError={loading.onError}>
      {loading.placesWanted && <PlacesLibrary onLoad={loading.onPlaces} />}
      {children}
    </APIProvider>
  );
}

// Loads the places library and hands over a PlaceFinder. It draws nothing.
function PlacesLibrary({ onLoad }: { onLoad: (finder: PlaceFinder) => void }) {
  const places = useMapsLibrary("places");
  useEffect(() => {
    if (places) onLoad(placeFinder(places));
  }, [places, onLoad]);
  return null;
}

// One autocomplete session for each place looked for, as Google bills them: the requests share a
// token until a suggestion is located, which ends the session, and the next request starts another.
// A request for streets is one more in the same session.
function placeFinder(places: google.maps.PlacesLibrary): PlaceFinder {
  let session = new places.AutocompleteSessionToken();

  return {
    async suggest(text, kind = "places") {
      const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: text,
        includedRegionCodes: ["ie"],
        includedPrimaryTypes: TYPES[kind],
        sessionToken: session,
      });
      return suggestions.flatMap(({ placePrediction: prediction }) => {
        if (!prediction) return [];
        const read = readSuggestion({
          mainText: prediction.mainText?.text ?? prediction.text.text,
          secondaryText: prediction.secondaryText?.text ?? "",
        });
        return [
          {
            ...read,
            async locate() {
              const place = prediction.toPlace();
              session = new places.AutocompleteSessionToken();
              // The location only: it is all the search needs.
              await place.fetchFields({ fields: ["location"] });
              if (!place.location) return "";
              const at = { latitude: place.location.lat(), longitude: place.location.lng() };
              // A town with a landmark is measured from it, whichever of Google's suggestions for
              // the town this is: Google has them at different points (CCARE-322). A street is
              // never a town, so it is measured from where Google puts it.
              const landmark = kind === "places" ? landmarkNamed(read.main, at.latitude, at.longitude) : null;
              const from = landmark ?? at;
              return nearFrom(from.latitude, from.longitude);
            },
          },
        ];
      });
    },
  };
}
