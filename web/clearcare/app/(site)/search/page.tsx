import { Suspense } from "react";
// app/search/page.tsx
import { Alert } from "@/components/layout/alert";
import { AlertStrip } from "@/components/alerts/alert-strip";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ReturnLink } from "@/components/guides/return-link";
import { ContactsBanner } from "@/components/layout/contacts-banner";
import { SavedButton } from "@/components/compare/saved-button";
import { CardResult } from "@/components/search/card-result";
import { GoogleForSearch } from "@/components/search/google-places";
import { HomesNearMe } from "@/components/search/homes-near-me";
import { RememberSearch } from "@/components/search/last-search";
import { RememberResults } from "@/components/search/back-to-results";
import { ListBesideMap, MapWhereShown, ResultOnMap } from "@/components/search/list-beside-map";
import { ResultsMap } from "@/components/search/results-map";
import { DistanceSelect, SearchFilters, SortSelect } from "@/components/search/search-filters";
import { MapUnavailable, ViewSwitch } from "@/components/search/view-switch";
import { actionLinkClass, fullWidthClass, primaryButtonClass, widePageColumnClass, widerThanPageClass } from "@/components/ui/classes";
import { IconCircle } from "@/components/ui/icon-circle";
import { ICON_PATHS } from "@/components/ui/icons";
import { authRuntime } from "@/lib/auth";
import { authConfigured, sessionSubject } from "@/lib/auth-config";
import { alertsConfigured, listAlerts } from "@/lib/alerts-api";
import { countyId, followsCounty } from "@/lib/alerts";
import { formatDate } from "@/lib/centres";
import { centresByCounty } from "@/lib/counties";
import { getCountyFiguresCopy } from "@/lib/county-figures-api";
import { distanceInUse, queryWithin, type DistanceInUse } from "@/lib/distance-in-use";
import { countyFromSlug } from "@/lib/home-address";
import { searchLandmark } from "@/lib/landmarks";
import { namedLikePlace } from "@/lib/named-like-place";
import { hasSavedChoices, savedSearchHref, type SavedSearch } from "@/lib/preferences";
import { countyAlone, countyAloneHref, filtersClearedHref, hasSearch, leavesHomesOut, readSearch, resultsLabel, searchHref, type PageSearch } from "@/lib/page-search";
import { pointsConfigured, readPoints } from "@/lib/points-api";
import { preferencesConfigured, readSavedSearch } from "@/lib/preferences-api";
import { formatEircode, searchCentres, unavailableMessage, type RegisterSnapshot, type SearchResponse } from "@/lib/search";
import { editedText, NOBODY_TO_ASK, settleBox, withoutPlace } from "@/lib/search-box";
import { activeFilters, apiFilterParams, filterCount, NO_FILTERS } from "@/lib/search-filters";
import type { CentrePoint } from "@/lib/search-map";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// The results are one column of cards under the bar, with the map beside it on a wide screen. 24 to
// a page divides by 1, 2 and 3, should a grid come back, so every full page fills its last row. The
// API's default of 20 would leave gaps.
const RESULTS_PER_PAGE = "24";

function noun(count: number) {
  return count === 1 ? "nursing home" : "nursing homes";
}

// "matching “aras” in Co. Mayo": what the results were filtered by. A place with a point to measure
// from filters nothing (measuredFrom says where it is).
function describe({ name, place, near, county, query }: Pick<PageSearch, "name" | "place" | "near" | "county" | "query">) {
  const parts = [
    name && `matching “${name}”`,
    place && !near && (query.eircode ? `near ${formatEircode(query.eircode)}` : `in “${place}”`),
    county && `in Co. ${county}`,
  ].filter(Boolean);
  return parts.join(" ");
}

// What the headings and titles call a point: the place it was picked as, or "the chosen location" for
// the visitor's own location, which has no name.
function pointName(place: string) {
  return place || "the chosen location";
}

// "nearest to Rathmines, Dublin first", or "" without a point (CCARE-228). Never "near" or "in" the
// place: every matching home is listed, so the words must not read as if only nearby ones were.
function measuredFrom({ place, near, sort }: Pick<PageSearch, "place" | "near" | "sort">) {
  if (!near) return "";
  if (sort === "distance") return place ? `nearest to ${place} first` : "nearest first";
  return `with distances from ${pointName(place)}`;
}

// What follows "547 nursing homes" in the results heading, or "Nursing homes" in the page title:
// " matching “elm”, nearest to Rathmines, Dublin first", or "" when only filters were chosen.
function described(search: PageSearch) {
  const where = describe(search);
  const from = measuredFrom(search);
  return `${where ? ` ${where}` : ""}${from ? `, ${from}` : ""}`;
}

// The results heading and the page title for a point alone, which lists every home, so there is no
// count (leavesHomesOut): "Nursing homes nearest to Rathmines, Dublin".
function fromPointAlone({ place, sort }: Pick<PageSearch, "place" | "sort">) {
  const point = pointName(place);
  return sort === "distance" ? `Nursing homes nearest to ${point}` : `Nursing homes, with distances from ${point}`;
}

// The form was sent with every field empty: its fields arrive as "", so the keys are there.
async function sentEmpty(searchParams: SearchPageProps["searchParams"]) {
  const params = await searchParams;
  return ["name", "place", "county"].some((key) => key in params);
}

// The home page box sends q, and so does this page's box when its form is sent without scripts,
// beside the search it was drawn from and the filters chosen. The page goes on to the search the
// box's rule makes of the text (settleBox, lib/search-box.ts).
//
// Google is asked only in the browser, so here a town or an area can't be looked up as a place and
// would end as a name. Such text is returned for the browser to settle (SearchFilters), over the
// page for nothing searched. A form that says scripts are off gets the name search instead: both
// forms say so, the home page's in a <noscript>.
async function settleSentText(searchParams: SearchPageProps["searchParams"]) {
  const { q, scripts, ...sentWithIt } = await searchParams;
  if (q === undefined) return null;
  const text = ((Array.isArray(q) ? q[0] : q) ?? "").trim();
  const sent = readSearch(sentWithIt);
  const search = await settleBox(editedText(sent, text, sent), { ...NOBODY_TO_ASK, searched: sent });
  if (scripts !== "off" && search.name && search.name !== sent.name) return text;
  // An empty box goes on as an empty name, so it gets "Please enter something to search for"
  // (sentEmpty).
  redirect(hasSearch(search) ? searchHref(search) : "/search?name=");
}

export async function generateMetadata({ searchParams }: SearchPageProps) {
  const search = readSearch(await searchParams);
  // After the site's name, as on its other pages (CCARE-297).
  const named = (title: string) => `${title} · ClearCare`;
  if (!hasSearch(search)) return { title: named("Find a nursing home") };
  if (!leavesHomesOut(search)) return { title: named(fromPointAlone(search)) };
  const what = described(search);
  const title = named(what ? `Nursing homes${what}` : "Search results");
  // A county's page has its own address for a search engine (CCARE-303, CCARE-297). Every other
  // search keeps the layout's, which is /search whatever the query (CCARE-301).
  const canonical = countyAloneHref(search);
  if (!canonical) return { title };
  const figures = await getCountyFiguresCopy(search.county);
  return { title, alternates: { canonical }, ...(figures && { description: figures.description }) };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const arrivedWith = await settleSentText(searchParams);
  const params = await searchParams;
  const search = readSearch(params);
  // Reached by a county's own address (app/(site)/nursing-homes/[county]/page.tsx), the county's search is shown
  // there, and an address that names no county is no page. Reached as /search?county=Cork, it is sent
  // on to that address for good, so a search engine holds each county once (CCARE-297).
  const atCounty = params.at === "county";
  if (atCounty && !countyFromSlug(String(params.county ?? ""))) notFound();
  const countyAddress = countyAloneHref(search);
  if (!atCounty && countyAddress && search.view === "list") permanentRedirect(countyAddress);
  // Read on each request, after the address made the page dynamic, rather than at build: the Docker
  // image is built once and must not carry it (README).
  const googleKey = process.env.GOOGLE_MAPS_BROWSER_KEY || null;
  // The map's pins are advanced markers, which Google draws only on a map with a map ID (README).
  const mapId = process.env.GOOGLE_MAPS_MAP_ID || null;
  // No home is listed until something is searched for (CCARE-164): a full list of every home
  // read as if the search had been done for them. The list still isn't shown; every home is on a
  // map instead, under the prompt or beside the ways to start (mapOfEveryHome, below).
  const searched = hasSearch(search);

  // The account's saved search, read here rather than in the browser (ADR-0025). A visitor with no
  // account makes no request at all, and one who keeps a search is sent straight to it below, so
  // they never see the prompt render and then be replaced. The bar is told what was found, so it
  // shows the button and "Forget my preferences" without asking again.
  const signedIn = authConfigured() ? sessionSubject(await authRuntime().auth()) : null;
  const kept = signedIn && preferencesConfigured() ? await readSavedSearch(signedIn) : null;
  const saved: SavedSearch | null = kept?.ok ? kept.saved : null;
  // The alert strip above the results (CCARE-271): a county when the search is filtered to one, and
  // every report otherwise. Whether the account already follows it is read here, so the strip says
  // so before the button is pressed. A signed-in visitor reads once, for whichever strip it shows;
  // a visitor signed out asks the API nothing.
  const alertCounty = search.county || null;
  const offerAlerts = authConfigured() && alertsConfigured();
  const alertsHere = signedIn && offerAlerts ? await listAlerts(signedIn) : null;
  const alertCountyId = alertCounty ? countyId(alertCounty) : null;
  const followedCountyId =
    alertsHere?.ok && alertCountyId !== null
      ? (alertsHere.subscriptions.find((row) => followsCounty(row, alertCountyId))?.id ?? null)
      : null;
  const followedAllId = alertsHere?.ok
    ? (alertsHere.subscriptions.find((row) => row.scope === "ALL")?.id ?? null)
    : null;
  const initialSaved = {
    status: !signedIn
      ? ("signed_out" as const)
      : kept?.ok
        ? ("ready" as const)
        : ("unavailable" as const),
    saved,
  };
  // A returning visitor who has asked for nothing opens the search they kept. "Nothing" is an
  // address with no query at all, not an address the API finds no search in: ?sort=latest_inspection
  // is somewhere a visitor arrived on purpose (Clear all with a changed order, or the last tag
  // removed), and opening the saved search over it would undo what they did. It would also loop when
  // the order is the only thing saved, since that is exactly the address it redirects to.
  if (Object.keys(params).length === 0 && saved && hasSavedChoices(saved)) redirect(savedSearchHref(saved));
  const isCountyAlone = countyAlone(search);
  // How far from the place the list goes (CCARE-342). Read before the homes, as without a distance
  // chosen it is counted from the points of the same search.
  const distance = await distanceInUse(search);
  // The distance's select shows the one in use, chosen or counted. A search without a place has none.
  const distanceShown = search.near ? search.within || (distance.km === null ? "all" : String(distance.km)) : null;
  // page_size isn't added to the query itself, so it stays out of the page links.
  const [result, figures] = await Promise.all([
    searched
      ? searchCentres(
          { ...queryWithin(search.query, distance.km), page_size: search.query.page_size ?? RESULTS_PER_PAGE },
          apiFilterParams(search.selection),
        )
      : null,
    isCountyAlone ? getCountyFiguresCopy(search.county) : null,
  ]);
  const data = result?.ok ? result.data : null;
  // Before a search, the filters still offer every option with its count across all homes, so
  // someone can start from the care they need. Only the counts are asked for: one result, not shown.
  const start = searched ? null : await searchCentres({ page: "1", page_size: "1" });
  // null only when the API couldn't be read: the filters then leave out the care and amenity groups,
  // and the page says the search is unavailable.
  const facets = (data ?? (start?.ok ? start.data : null))?.facets ?? null;

  // The page's map (CCARE-229), when this deployment can draw one: Google's key and map ID for the
  // map, and the token the API gives the points for (ADR-0029).
  const mapPossible = Boolean(googleKey && mapId && pointsConfigured());
  // A distance from a place that holds no home (CCARE-342): the place was found, and the distance is
  // only too small, so the page keeps the map of the homes around it, and the list says nothing.
  const nothingWithin = Boolean(data && data.total === 0 && distance.km !== null);
  // The results as a map, offered once there are results to show, or homes around a place. Only then
  // does view=map in the address mean anything, and only on a screen too narrow for the list and the
  // map together.
  const mapOffered = mapPossible && Boolean(data && (data.total > 0 || nothingWithin));
  const mapView = mapOffered && search.view === "map";
  // Before anything is searched, every home on a map, with no switch: there is no list to switch
  // to. It is under the prompt, or from xl up beside the ways to start (WaysToStart). Not while text
  // from the home page box is being settled in the browser: the page is about to be replaced by its
  // search, and the map would only flash up first (CCARE-373).
  const mapOfEveryHome = mapPossible && !searched && arrivedWith === null;
  // The points are every matching home's, not this page of the list's, and every home's when nothing
  // is searched. They are read on the server and handed to the map as props. That is for every
  // search with results, whatever the view: a wide screen has the map beside the list, and the
  // server can't know the screen's width. The map keeps every pin, whatever the distance: those the
  // distance was counted from, if it was.
  const points = mapOffered || mapOfEveryHome ? (distance.points ?? (await readPoints(search))) : null;
  const pins = points?.ok && points.points.length > 0 ? points.points : null;
  // The homes named like the place, from the points read for the distance or the map (CCARE-351).
  const pointsRead = points ?? distance.points;
  const named = namedLikePlace(search, distance.km, pointsRead?.ok ? pointsRead.points : []);
  // The list with the map beside it, from xl up (CCARE-230): the list in two fifths of the width,
  // and no less than its cards need, and the map in the rest, kept in view while the list scrolls.
  // The page is then wider than the site's column, the heading and the bar with it. Before anything
  // is searched, the ways to start have the list's place. Without the points there is nothing to
  // put beside either, and the page is as it is on a narrower screen.
  const besideMap = pins !== null;
  const listHref = searchHref({ ...search, view: "list" });
  // What the map is keyed by: the search without its order, as without its page. Neither changes the
  // pins, so sorting the list or turning its page leaves the map where the visitor had it.
  const mapKey = searchHref({ ...search, sort: "name", view: "list" });

  return (
    // What the search box in the bar and the page's map share of Google.
    <GoogleForSearch apiKey={googleKey}>
      {/* Notes these filters for "Search for other homes" on Compare Homes (CCARE-214). */}
      <RememberSearch />
      {/* Notes the search when a home in its results is opened, for that home's "Back to results"
          (CCARE-332). */}
      <RememberResults label={resultsLabel(search)} />
      {/* A county's page is headed by the county, in the title's words (generateMetadata). */}
      <SearchHero
        heading={isCountyAlone ? `Nursing homes${described(search)}` : "Find a nursing home"}
        figures={figures?.paragraph}
        wide={besideMap}
      />

      {/* The search box and the filters in a bar above the results, which have the page's width
          (CCARE-230). They were a column beside the results (CCARE-189) because a bar can't hold as
          many kinds of filter as there are (Baymard). So this one holds three kinds of control:
          where, the county and the care types. Every other filter is behind one button, "More
          filters". Below md, a Filters button opens them in a sheet. */}
      <SearchFilters
        search={search}
        facets={facets}
        total={data ? data.total : null}
        sortShown={data !== null && !mapView}
        distanceShown={distanceShown}
        besideMap={besideMap}
        initialSaved={initialSaved}
        arrivedWith={arrivedWith}
      />

      {/* Below xl, one column: what was found, then the list or the map. From xl, with the map
          beside the list, a grid: the list's parts down the first column and the map in the second,
          beside them all. The middle row takes what is left when the map is taller than the list. */}
      <section
        aria-label="Results"
        className={`flex min-w-0 flex-col gap-4 ${besideMap ? `${widerThanPageClass} xl:grid xl:grid-cols-[minmax(30rem,2fr)_minmax(0,3fr)] xl:grid-rows-[auto_1fr_auto] xl:items-start xl:gap-x-6` : ""}`}
      >
        <ListBesideMap>
          <div className="flex min-w-0 flex-col gap-4 xl:col-start-1">
            {/* Where the floating display button shows (phones and tablets, in either design), the
                row keeps clear of the bottom-right corner it sits in: on a short phone a corner
                button covered "Map" in the switch when the page first loaded (#182). The button is
                3.5rem wide and 1rem from the edge; less the page's 1rem gutter on phones, 4rem
                leaves the switch 0.5rem clear of it (more on tablets, where the gutter is wider).
                With the saved homes' short label, both still fit on one row from 360px, so the
                switch stays in view. */}
            <div className="flex flex-wrap items-center justify-between gap-3 pr-16 lg:pr-0">
              {/* "← Back to How to navigate ClearCare" when opened from it, before the saved homes, rather
                  than between the banner and the search box (CCARE-325). */}
              <div className="flex flex-wrap items-center gap-3">
                <Suspense fallback={null}>
                  <ReturnLink />
                </Suspense>
                <SavedButton variant="page" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {/* Not beside the map: both are in view there, whatever view the address has. */}
                {mapOffered && (
                  <div className={besideMap ? "xl:hidden" : undefined}>
                    <ViewSwitch search={search} />
                  </div>
                )}
                {/* The order, once there is a list to order; pins have none. On phones it's in the
                    bar with Filters. The distance from a place before it (CCARE-342). */}
                {data && (!mapView || besideMap) && (
                  <div className={`flex-wrap items-center gap-3 ${mapView ? "hidden xl:flex" : "hidden md:flex"}`}>
                    {distanceShown && <DistanceSelect search={search} shown={distanceShown} />}
                    <SortSelect search={search} />
                  </div>
                )}
              </div>
            </div>

            {/* The county the results are filtered to, offered as an alert above the list
                (CCARE-271): the strip says which county before the homes do, and on a phone the
                filter is behind "Filters", so this is the only place the county is named. */}
            {alertCounty && offerAlerts && (
              // Keyed by the county: the filters change the address with router.push, so the strip
              // stays mounted and would otherwise keep the previous county's followed id, showing
              // its state for this one and stopping the wrong row. A new key mounts it afresh
              // with the id the page read for this county (CCARE-271).
              <AlertStrip
                key={alertCounty}
                target={{ kind: "county", county: alertCounty }}
                followedId={followedCountyId}
                signedIn={Boolean(signedIn)}
              />
            )}
            {/* With no county narrowing it, the strip offers every report on the site, from the
                first visit to this page as well as from a search's results: the only other place
                that package is named is /alerts, and a visitor reading the register is already the
                one who wants it (CCARE-271). */}
            {!alertCounty && offerAlerts && (
              <AlertStrip target={{ kind: "all" }} followedId={followedAllId} signedIn={Boolean(signedIn)} />
            )}

            {result === null && arrivedWith !== null ? (
              // Text from the home page box, still to be settled in the browser (SearchFilters): a
              // town is looked up with Google first. Said here, in place of the prompt and the ways
              // to start, which showed for a moment before the results replaced them (CCARE-373).
              // Broken anywhere: the box takes 100 characters, and text without spaces ran off a
              // phone. Only the page's script replaces the line, so without scripts (a direct link
              // to /search?q=…, as the home page's form says when they're off) it offers the
              // search the server can do: the text as a name.
              <div className="flex flex-col items-start gap-2">
                <p role="status" className="text-lg wrap-anywhere text-ink-muted">
                  Searching for &ldquo;{arrivedWith}&rdquo;…
                </p>
                <noscript>
                  <Link href={`/search?${new URLSearchParams({ q: arrivedWith, scripts: "off" })}`} className="font-semibold">
                    Search by name
                  </Link>
                </noscript>
              </div>
            ) : result === null ? (
              <>
                {/* The prompt, and from xl up the ways to start in its place, when there is a map
                    to put beside them. The server can't know the screen's width, so both are in
                    the page and the classes show one. */}
                <div className={pins ? "xl:hidden" : undefined}>
                  <SearchPrompt empty={await sentEmpty(searchParams)} filters={facets !== null} />
                </div>
                {pins && (
                  <WaysToStart search={search} total={start?.ok ? start.data.total : null} points={pins} empty={await sentEmpty(searchParams)} />
                )}
              </>
            ) : result.ok ? (
              <ResultsHeading search={search} total={result.data.total} distance={distance} named={named} />
            ) : (
              <SearchError status={result.status} detail={result.detail} />
            )}
          </div>

          {/* Before the map in the page, so the keyboard reaches the list first. With view=map, a
              screen too narrow for both shows the map alone. */}
          {data && (!mapView || besideMap) && (
            <div className={`min-w-0 flex-col gap-4 xl:col-start-1 ${mapView ? "hidden xl:flex" : "flex"}`}>
              <ResultsList search={search} data={data} nothingWithin={nothingWithin} />
            </div>
          )}

          {/* Google's loader has this one place whatever else the page shows, since a search box can
              ask for it before any search. The map is drawn inside it; keyed by the search, so a new
              search opens on its own pins. Before a search it has no list to lead back to. Beside the
              list it stays in view, as tall as the window below the navigation band (--header-offset),
              while the list scrolls, so its foot and Google's attribution stay on screen. */}
          <div className={`empty:hidden ${besideMap ? "xl:sticky xl:top-[calc(var(--header-offset)+1rem)] xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:h-[calc(100dvh_-_var(--header-offset)_-_2rem)]" : ""}`}>
            <MapWhereShown everywhere={mapView || mapOfEveryHome}>
              {pins && mapId && (
                <ResultsMap key={mapKey} points={pins} county={search.county} near={search.near} place={search.place} landmark={searchLandmark(search)} withinKm={distance.km} mapId={mapId} listHref={searched ? listHref : undefined} />
              )}
            </MapWhereShown>
          </div>
          {/* Only for a map that was asked for. Before a search nobody asked for one, and without its
              points the page is the prompt alone. Nor did a wide screen ask for the map beside its
              list: without the points it has the list alone. */}
          {mapView && points && !pins && <MapUnavailable listHref={listHref} located={points.ok} />}

          {data && (
            <div className="xl:col-start-1">
              <Source snapshot={data.register_snapshot} />
            </div>
          )}
        </ListBesideMap>
      </section>

      {/* The negative bottom margin cancels the page's padding, so it meets the footer. */}
      <ContactsBanner className="-mb-6 md:-mb-10" />
    </GoogleForSearch>
  );
}

// The top of the page, flush under the header as on the resources page (welcome-band, globals.css).
// The heading names the county on its own page (CCARE-303), and the figures give the reader an
// overview before the results.
// wide: the results have the map beside the list, and the page is wider than the site's column.
function SearchHero({ heading, figures, wide }: { heading: string; figures?: string; wide: boolean }) {
  return (
    <section aria-labelledby="search-h" className={`${fullWidthClass} welcome-band -mt-6 md:-mt-10`}>
      <div className={`page-column flex flex-col items-start gap-3 px-4 py-6 md:px-8 md:py-8 ${wide ? widePageColumnClass : ""}`}>
        <Breadcrumb trail={[]} current="Search Homes" />
        <h1 id="search-h" className="font-heading text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          {heading}
        </h1>
        {figures && <p className="max-w-2xl text-ink-muted md:text-lg">{figures}</p>}
      </div>
    </section>
  );
}

// In place of results before anything is searched for: what to enter, in a tinted panel like the
// no-results one, with the icon in a soft circle, and where to start for a family new to this. If
// the form was sent empty, it says so instead. filters: the care and amenity filters are offered.
// The map of every home, where there is one, comes under it; from xl up the ways to start take its
// place (WaysToStart).
function SearchPrompt({ empty, filters }: { empty: boolean; filters: boolean }) {
  return (
    <section
      aria-labelledby="prompt-h"
      className="flex flex-col items-start gap-4 rounded-2xl bg-tint-blue p-6 sm:flex-row md:p-8 adult:rounded-lg adult:bg-band"
    >
      <IconCircle path={ICON_PATHS.search} size="large" tint="band" />
      <div className="flex flex-col gap-2">
        <h2 id="prompt-h" className="font-heading text-xl font-semibold text-ink md:text-2xl">
          {empty
            ? "Please enter something to search for"
            : filters
              ? "Start with a name, a place or the care you need"
              : "Start with a name, a town or a county"}
        </h2>
        <p className="text-ink-muted">
          Not sure where to start?{" "}
          <Link href="/guides/getting-long-term-care" className="text-ink tap-target">
            Read the process for getting long-term care →
          </Link>
        </p>
      </div>
    </section>
  );
}

// In the prompt's place from xl up, beside the map of every home (CCARE-230): ways to start that
// need no typing. The heading has the register's count. The counties' numbers are counted from the
// map's points, which the page already has, so no other request is made for them. If the form was
// sent empty, the heading says so instead, as the prompt's does.
// total: how many nursing homes the register has, or null when the API couldn't be read.
function WaysToStart({ search, total, points, empty }: { search: PageSearch; total: number | null; points: CentrePoint[]; empty: boolean }) {
  return (
    <section aria-labelledby="start-h" className="hidden flex-col gap-4 xl:flex">
      <div className="flex flex-col gap-1">
        <h2 id="start-h" className="font-heading text-2xl font-semibold leading-tight md:text-[1.625rem]">
          {empty ? "Please enter something to search for" : total === null ? "Nursing homes in Ireland" : `${total} ${noun(total)} in Ireland`}
        </h2>
        <p className="text-ink-muted">Type a place above, or start here:</p>
      </div>

      <HomesNearMe search={search} />

      {/* Every county, in two columns read downwards: 26 short rows are about as tall as the map
          beside them, so no county is behind a second press. */}
      <nav aria-labelledby="counties-h" className="rounded-2xl border border-line bg-surface px-4 pb-2 pt-4 adult:rounded-lg">
        <h3 id="counties-h" className="pb-2 text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
          Browse by county
        </h3>
        <ul className="columns-2 gap-x-8">
          {centresByCounty(points).map(({ county, centres }) => (
            <li key={county} className="break-inside-avoid border-t border-line-soft">
              {/* Wider than its text by the padding, so the focus outline stands clear of it. */}
              <Link href={searchHref({ ...search, county })} className="-mx-1.5 flex min-h-11 items-center justify-between gap-3 rounded px-1.5 no-underline">
                <span className="font-semibold">{county}</span>{" "}
                <span className="text-sm text-ink-muted">
                  {centres} {centres === 1 ? "home" : "homes"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link href="/guides/getting-long-term-care" className="self-start tap-target">
        Read the process for getting long-term care →
      </Link>
    </section>
  );
}

// What was found and the filters in use, over the list and over the map alike. named: the homes
// named like the place, when the list leaves some out (lib/named-like-place.ts).
function ResultsHeading({ search, total, distance, named }: { search: PageSearch; total: number; distance: DistanceInUse; named: { name: string; count: number } | null }) {
  const filters = activeFilters(search.selection);
  const landmark = searchLandmark(search);
  const where = describe(search);

  return (
    <>
      <h2 aria-live="polite" className="font-heading text-2xl font-semibold leading-tight md:text-[1.625rem]">
        {/* Within a distance of a place: "6 nursing homes within 15 km of Blessington" (CCARE-342).
            With only filters, no name, place or county: "12 nursing homes found". */}
        {distance.km !== null ? (
          <>
            {total} {noun(total)}
            {where && ` ${where}`} within {distance.km} km of {pointName(search.place)}
          </>
        ) : leavesHomesOut(search) ? (
          <>
            {total} {noun(total)}
            {described(search) || " found"}
          </>
        ) : (
          fromPointAlone(search)
        )}
      </h2>
      {/* "12 named Sonas": the search for the place's name, with the same filters (CCARE-351). */}
      {named && (
        <p className="text-sm">
          <Link href={searchHref({ ...withoutPlace(search), name: named.name })} className="tap-target">
            {named.count} named {named.name}
          </Link>
        </p>
      )}
      {/* When the page had to go past 25 km to find enough homes, how few were nearer (CCARE-342). */}
      {distance.note && <p className="text-sm text-ink-muted">{distance.note}</p>}
      {/* A town is a wide place to measure from, so the page says which point of it the distances
          are from (CCARE-322). */}
      {landmark && <p className="text-sm text-ink-muted">Distances are measured from this landmark: {landmark.landmark}.</p>}

      {/* The filters in use, each removable, as links so they work without scripts. On phones they
          scroll sideways in one row. */}
      {filters.length > 0 && (
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
          {filters.map((filter) => (
            <Link
              key={filter.id}
              href={filtersClearedHref({ ...search, selection: filter.without })}
              scroll={false}
              aria-label={`Remove filter: ${filter.label}`}
              className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-primary bg-surface pl-3 pr-2.5 text-[0.8125rem] font-medium text-ink no-underline hover:bg-surface-muted adult:rounded-md"
            >
              {filter.label}
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="size-3">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </Link>
          ))}
          {/* The distance too (CCARE-342), so the page's own is used again. */}
          <Link href={filtersClearedHref({ ...search, selection: NO_FILTERS, within: "" })} scroll={false} className="inline-flex min-h-8 shrink-0 items-center px-1.5 text-[0.8125rem]">
            Clear all
          </Link>
        </div>
      )}
    </>
  );
}

// The results as cards, a page at a time. Each card and its pin on the map beside the list mark one
// another (ResultOnMap). nothingWithin: no home is within the distance from the place, and the
// heading and the distance's select say all there is to say (CCARE-342).
function ResultsList({ search, data, nothingWithin }: { search: PageSearch; data: SearchResponse; nothingWithin: boolean }) {
  const { centres, page, page_size, total } = data;
  const lastPage = Math.max(1, Math.ceil(total / page_size));
  const where = describe(search);

  return (
    <>
      {total === 0 ? (
        filterCount(search.selection) > 0 ? (
          <NoMatches search={search} />
        ) : nothingWithin ? null : (
          // In a tinted panel like the resources page's official information, with a way back to every
          // home, so a search that finds nothing isn't a dead end.
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-band p-6 md:p-8 adult:rounded-lg">
            <p className="font-heading text-xl font-semibold text-ink md:text-2xl">
              We couldn&apos;t find a registered home {where || "for this search"}
            </p>
            <p className="text-ink-muted">A few things that often help:</p>
            <ul className="list-disc pl-5 text-ink-muted">
              <li>Check the spelling, or type the start of each word, e.g. &ldquo;elm&rdquo; for Elm Hall.</li>
              <li>&ldquo;St&rdquo; and &ldquo;Saint&rdquo; are searched separately, so try the other one.</li>
              <li>Many Dublin addresses don&apos;t include &ldquo;Dublin&rdquo;. Use the County filter instead.</li>
            </ul>
            <Link href="/search" className={`${actionLinkClass} mt-2`}>
              Start a new search <span aria-hidden>→</span>
            </Link>
          </div>
        )
      ) : centres.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl bg-band p-6 md:p-8 adult:rounded-lg">
          <p className="text-ink-muted">There&apos;s no page {page} for this search.</p>
          <Link href={searchHref(search)} className={actionLinkClass}>
            Go to the first page <span aria-hidden>→</span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {centres.map((centre) => (
            <ResultOnMap key={centre.centre_id} centreId={centre.centre_id}>
              <CardResult centre={centre} selection={search.selection} fromLandmark={searchLandmark(search) !== null} />
            </ResultOnMap>
          ))}
        </div>
      )}

      {lastPage > 1 && (
        <nav aria-label="Result pages" className="flex items-center justify-between gap-4 text-sm">
          {page > 1 ? <Link href={searchHref(search, page - 1)} className="tap-target">&larr; Previous</Link> : <span />}
          <span className="text-ink-muted">
            Page {Math.min(page, lastPage)} of {lastPage}
          </span>
          {page < lastPage ? <Link href={searchHref(search, page + 1)} className="tap-target">Next &rarr;</Link> : <span />}
        </nav>
      )}
    </>
  );
}

function Source({ snapshot }: { snapshot: RegisterSnapshot }) {
  return (
    <p className="text-xs text-ink-faint">
      Source:{" "}
      <a href={snapshot.url} className="text-ink-faint adult:text-primary">
        HIQA register
      </a>
      , downloaded {formatDate(snapshot.fetched_at)}.
    </p>
  );
}

// No home has everything ticked: the counts in the filters show which choice rules out the most, and
// one click clears them all.
function NoMatches({ search }: { search: PageSearch }) {
  const count = filterCount(search.selection);

  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-6 md:p-8 adult:rounded-lg">
      <h3 className="font-heading text-[1.375rem] font-semibold">
        No homes match all {count} {count === 1 ? "filter" : "filters"}
      </h3>
      <p className="text-ink-muted">Remove the filter that is ruling out the most homes, or clear them and start again.</p>
      <Link href={filtersClearedHref({ ...search, selection: NO_FILTERS, within: "" })} scroll={false} className={`${primaryButtonClass} inline-flex h-auto min-h-11 items-center py-2 no-underline`}>
        Clear all filters
      </Link>
    </div>
  );
}

function SearchError({ status, detail }: { status: number; detail: string }) {
  const message = status === 400 ? detail : unavailableMessage(status);

  return (
    <Alert title={status === 400 ? "Please check your search" : "Search unavailable"}>{message}</Alert>
  );
}
