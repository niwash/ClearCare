// components/home/home-hero.tsx
// The first screen (CCARE-327): what ClearCare shows and the search, and beside them an example of
// it, one home's latest inspection (sample-centre.tsx). The page's h1 is here. The search started
// 700 px down the page before, under a carousel, and in user testing a participant hadn't spotted it
// at first (P2_1). Both columns slide up as the page opens, the example a moment after the words
// (CCARE-186).
//
// On a warm band of its own, the full width of the window, meeting the header (home-welcome,
// globals.css). Side by side from desktop width, the search taking 60% and the example 40%
// (CCARE-373); the example under the search on smaller screens.
import { Suspense } from "react";
import { SampleCentre, SampleCentreFallback } from "@/components/home/sample-centre";
import { fullWidthClass } from "@/components/ui/classes";
import { Icon } from "@/components/ui/icons";
import { MAX_TEXT_LENGTH } from "@/lib/search";

// homes: how many homes are on the register, or null when the API couldn't say.
export function HomeHero({ homes }: { homes: number | null }) {
  return (
    // The negative top margin cancels the page's padding, so the band meets the header.
    <section aria-labelledby="home-h" className={`${fullWidthClass} home-welcome -mt-6 md:-mt-10`}>
      <div className="page-column grid gap-8 px-4 py-10 md:px-8 md:py-12 lg:grid-cols-[60fr_40fr] lg:gap-10">
        <div className="reveal flex min-w-0 flex-col items-start justify-center gap-5">
          {/* On two lines beside the example at 1280. */}
          <h1 id="home-h" className="font-heading text-3xl leading-tight font-semibold tracking-tight md:text-[2.5rem]">
            Read what inspectors found at nursing homes across Ireland
          </h1>
          {/* The same mark as under the other pages' headings (welcome-band, globals.css). */}
          <span aria-hidden className="reveal-bar -mt-2 h-1 w-12 origin-left rounded-full bg-accent adult:hidden" />
          {/* HIQA is spelt out at its first mention on the page: a participant in user testing didn't
              know what it was (P2_1, CCARE-258). */}
          <p className="max-w-xl text-ink-muted md:text-lg lg:max-w-none">
            The inspectors are from HIQA, the Health Information and Quality Authority. ClearCare puts their reports in
            plain words.
          </p>

          {/* A name, a town, a county or an Eircode here. The search page takes a county as the County
              filter and an Eircode as the place, and settles anything else in the browser by its own
              box's rule, which can ask Google where a town is (settleBox, lib/search-box.ts). A visible
              label, not a faded hint in the box: people read one as already filled in (CCARE-164).

              Made to stand out (CCARE-258): in user testing (P2_1) the participant went looking for
              the search and said a parent wouldn't know where to look. So a border in the primary
              colour, and a taller box and button than the site's usual ones. */}
          <form
            action="/search"
            method="GET"
            role="search"
            aria-label="Find a nursing home"
            className="flex w-full max-w-xl flex-col gap-3 rounded-2xl border-2 border-primary bg-surface p-5 shadow-lg md:p-6 lg:max-w-none adult:rounded-lg adult:shadow-none"
          >
            {/* How many homes there are, from the register the page has read. */}
            <label htmlFor="start-search" className="font-semibold">
              Search {homes === null ? "" : `${homes} `}registered nursing homes by name, town, county or Eircode
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              {/* The site's text field (textInputClass), taller, with a thicker border and larger text.
                  Written out, as there is nothing to merge a second height over the first.
                  sm:flex-1, not flex-1: in the phone's column a zero basis would squash its height. */}
              <input
                id="start-search"
                name="q"
                type="search"
                maxLength={MAX_TEXT_LENGTH}
                className="h-14 w-full min-w-0 rounded-lg border-2 border-field bg-surface px-4 text-lg text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary sm:flex-1"
              />
              {/* Without scripts nothing can ask Google, so the search page is told, and takes
                  anything that isn't a county or an Eircode as a name. */}
              <noscript>
                <input type="hidden" name="scripts" value="off" />
              </noscript>
              {/* The primary button (primaryButtonClass), as tall as the box beside it. */}
              <button
                type="submit"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-7 text-lg font-semibold text-on-primary shadow-sm transition hover:opacity-90 hover:shadow-md adult:rounded-md adult:shadow-none adult:transition-none adult:hover:bg-primary-hover adult:hover:opacity-100"
              >
                <Icon name="search" />
                Search
              </button>
            </div>
          </form>

          {/* What the site isn't, said once and plainly, so nobody comes looking for a rating. */}
          <p className="flex items-start gap-2 text-ink-muted">
            <Icon name="info" className="mt-0.5 size-5 shrink-0 text-primary" />
            <span>Free and independent. ClearCare doesn&apos;t rate or recommend homes.</span>
          </p>
        </div>

        {/* What a home's latest inspection looks like on ClearCare: a new home on every load. */}
        <div className="reveal flex min-w-0 flex-col gap-3 self-center [--slide-delay:0.08s]">
          {/* A heading in look as well as in markup (CCARE-373): it was small muted text. A step below
              the home's name in the card (text-2xl from md). */}
          <h2 id="example-h" className="font-heading text-lg font-semibold text-ink md:text-xl">
            An example: one home&apos;s latest inspection
          </h2>
          <Suspense fallback={<SampleCentreFallback />}>
            <SampleCentre total={homes} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
