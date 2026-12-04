"use client";

// components/centre/home-map.tsx
// The map on a home's overview (CCARE-337), across the row above its facts: this home, named, among every other
// home. The points come from the page, which read them on the server (ADR-0029). The other homes are
// the search map's pins and clusters, and a pressed pin opens the search map's card, which leads to
// that home's page (Marks, results-map.tsx). This home is drawn apart from them (ThisHomePin).
//
// Two buttons stand on the map. One fits the view to this home and the homes listed beside the map
// (homes-nearby.tsx), and back. The other, for a home with a Google listing, opens Google's card of
// its photos beside the map, or under it on a phone. The map loads with the page; the photos only
// once Photos is pressed (GooglePhotoFrame, centre-photo.tsx).
import { GooglePhotoFrame } from "@/components/centre/centre-photo";
import { useListBesideMap } from "@/components/search/list-beside-map";
import { ThisHomePin } from "@/components/search/map-pins";
import { connectToMapHosts, EDGE, Marks, useMapFailed } from "@/components/search/results-map";
import { MapUnavailable } from "@/components/search/view-switch";
import { useShownTheme } from "@/components/theme/theme-toggle";
import { Icon } from "@/components/ui/icons";
import type { CentrePoint } from "@/lib/search-map";
import { APIProvider, ColorScheme, ControlPosition, Map, MapControl, useMap } from "@vis.gl/react-google-maps";
import { useId, useMemo, useRef, useState } from "react";

// The first view: close enough to read the streets round the home, and far enough to see its
// nearest neighbours in a town.
const FIRST_ZOOM = 14;
// The map's height. Shorter on a phone, where the row is narrow and the facts come after it, but
// tall enough there for this home's name to stay clear of the buttons, which Google stands above
// its logo.
const MAP_HEIGHT = "h-68 md:h-[300px] lg:h-[380px]";
// Google's card of the photos: under the map below lg, in the 4:3 of the photo's frame elsewhere on
// the record (centre-photo.tsx), as a wide and short frame cuts the photos off under Google's line;
// beside the map from lg, and as tall as it.
const PHOTOS_HEIGHT = "aspect-[4/3] lg:aspect-auto lg:h-[380px]";
// What the buttons at the map's foot take above its edge, so that a home the view is fitted to is not
// under one of them.
const BUTTON_ROW = 56;
// The page's outlined buttons, as Print overview is, with a shadow to stand on the map.
const BUTTON =
  "m-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink shadow-md hover:border-primary adult:rounded-md";

export function HomeMap({
  home,
  points,
  nearby,
  placeId,
  apiKey,
  mapId,
}: {
  home: CentrePoint;
  points: CentrePoint[]; // every home's, this one's too
  nearby: CentrePoint[]; // the homes listed beside the map
  placeId: string | null; // the home's Google listing, for its photos; null when it has none
  apiKey: string; // the browser key the page read on the server, as on the search page
  mapId: string; // advanced markers need one (README)
}) {
  connectToMapHosts();
  // The page's one loader of Google's script, set as the search page's is (GoogleMapsLoader,
  // google-places.tsx): Google gets the page's origin alone, and no usage label.
  return (
    <APIProvider apiKey={apiKey} authReferrerPolicy="origin" solutionChannel="">
      <MapAndPhotos home={home} points={points} nearby={nearby} placeId={placeId} mapId={mapId} />
    </APIProvider>
  );
}

function MapAndPhotos({
  home,
  points,
  nearby,
  placeId,
  mapId,
}: {
  home: CentrePoint;
  points: CentrePoint[];
  nearby: CentrePoint[];
  placeId: string | null;
  mapId: string;
}) {
  // null until the page's theme is known: Google's map takes its colours when it is made.
  const theme = useShownTheme();
  const [drawn, setDrawn] = useState(false);
  // The home pointed at in the list beside the map, which the map marks.
  const { pointedId } = useListBesideMap();
  // The home whose pin was pressed, whose card the map shows. Not shared with the list, as the
  // search page's is: a pressed pin's row would scroll into view, which takes the page away from the
  // map, on a phone to below the facts.
  const [chosenId, choose] = useState<string | null>(null);
  // The pin the card was opened from, which gets the keyboard's focus back when the card is closed.
  const opener = useRef<HTMLElement | null>(null);
  // This home is drawn apart, so it is never inside a cluster.
  const others = useMemo(() => points.filter((point) => point.centre_id !== home.centre_id), [points, home.centre_id]);
  // Once opened, Google's card stays in the page while it is closed, so opening it again asks Google
  // for nothing more.
  const [photosShown, setPhotosShown] = useState(false);
  const [photosOpened, setPhotosOpened] = useState(false);
  const photosId = useId();
  const failed = useMapFailed();

  if (failed) {
    return (
      <div className="print:hidden">
        <MapUnavailable />
      </div>
    );
  }

  function close() {
    choose(null);
    opener.current?.focus({ preventScroll: true });
  }

  function togglePhotos() {
    setPhotosShown(!photosShown);
    setPhotosOpened(true);
  }

  return (
    <div className={`grid gap-3 print:hidden ${photosShown ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-4" : ""}`}>
      {/* The search map's frame: until Google's first tiles are drawn it says so, and the map then
          fades in over it. */}
      <div
        role="region"
        aria-label="Map of this home and the nursing homes around it"
        onKeyDown={(event) => {
          if (event.key === "Escape" && chosenId) close();
        }}
        className={`relative isolate ${MAP_HEIGHT} overflow-hidden rounded-2xl border border-line bg-surface-muted adult:rounded-lg`}
      >
        {!drawn && (
          <p className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-ink-muted">
            <Icon name="county" className="size-5" />
            Loading the map…
          </p>
        )}
        {theme && (
          <Map
            mapId={mapId}
            // The search map's settings, for the reasons given there (results-map.tsx): the site's
            // theme, no closer than two homes on one street, none of Google's buttons, two fingers to
            // move the map, and no cards for Google's own places.
            colorScheme={theme === "dark" ? ColorScheme.DARK : ColorScheme.LIGHT}
            defaultCenter={{ lat: home.latitude, lng: home.longitude }}
            defaultZoom={FIRST_ZOOM}
            maxZoom={18}
            disableDefaultUI
            gestureHandling="cooperative"
            clickableIcons={false}
            onTilesLoaded={() => setDrawn(true)}
            className={`relative size-full transition-opacity duration-500 motion-reduce:transition-none adult:transition-none ${drawn ? "opacity-100" : "opacity-0"}`}
          >
            <Marks
              points={others}
              from={null}
              place=""
              landmark={null}
              chosenId={chosenId}
              pointedId={pointedId}
              chosenPin={opener}
              onChoose={(point, pin) => {
                opener.current = pin;
                choose(point.centre_id);
              }}
              onClose={close}
            />
            <ThisHomePin point={home} />
            {nearby.length > 0 && <NearbyButton home={home} nearby={nearby} />}
            {/* Google places these above its logo and its line of terms, which must stay in view. */}
            {placeId && (
              <MapControl position={ControlPosition.INLINE_END_BLOCK_END}>
                <button
                  type="button"
                  onClick={togglePhotos}
                  aria-expanded={photosShown}
                  aria-controls={photosOpened ? photosId : undefined}
                  className={`${BUTTON} ${photosShown ? "border-primary" : ""}`}
                >
                  <Icon name="camera" />
                  Photos
                </button>
              </MapControl>
            )}
          </Map>
        )}
      </div>
      {placeId && photosOpened && (
        <div id={photosId} hidden={!photosShown}>
          <GooglePhotoFrame
            placeId={placeId}
            className={`home-photos ${PHOTOS_HEIGHT} w-full overflow-hidden rounded-2xl adult:rounded-lg`}
          />
        </div>
      )}
    </div>
  );
}

// "Show homes nearby" fits the view to this home and the homes listed beside the map, and the same
// button then reads "Back to this home", which goes back to the first view. Bottom left, where Google
// places it above its logo.
function NearbyButton({ home, nearby }: { home: CentrePoint; nearby: CentrePoint[] }) {
  const map = useMap();
  // The map the button was pressed on. Another theme makes the map again, on the first view, and
  // the button then offers the homes nearby again.
  const [nearbyOn, setNearbyOn] = useState<google.maps.Map | null>(null);
  const showingNearby = map !== null && nearbyOn === map;

  function toggle() {
    if (!map) return;
    if (showingNearby) {
      map.moveCamera({ center: { lat: home.latitude, lng: home.longitude }, zoom: FIRST_ZOOM });
      setNearbyOn(null);
      return;
    }
    const homes = new google.maps.LatLngBounds();
    for (const point of [home, ...nearby]) homes.extend({ lat: point.latitude, lng: point.longitude });
    map.fitBounds(homes, { top: EDGE, right: EDGE, bottom: EDGE + BUTTON_ROW, left: EDGE });
    setNearbyOn(map);
  }

  return (
    <MapControl position={ControlPosition.INLINE_START_BLOCK_END}>
      <button type="button" onClick={toggle} className={BUTTON}>
        {showingNearby ? (
          <>
            <span aria-hidden>←</span> Back to this home
          </>
        ) : (
          "Show homes nearby"
        )}
      </button>
    </MapControl>
  );
}
