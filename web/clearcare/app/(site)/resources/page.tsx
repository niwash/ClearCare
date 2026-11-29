import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DraftLabel } from "@/components/guides/guide-header";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { ReturnLink } from "@/components/guides/return-link";
import { ContactsBanner } from "@/components/layout/contacts-banner";
import { comingSoonClass, eyebrowClass, fullWidthClass, linkCardClass, stretchedActionClass } from "@/components/ui/classes";
import { ExternalIcon } from "@/components/ui/external-icon";
import { OrganisationIcon, type OrganisationKind } from "@/components/ui/organisation-icon";
import { SlideUp } from "@/components/ui/slide-up";
import { GUIDES, type Guide } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Resources · ClearCare",
  description: "Guides to choosing and paying for a nursing home in Ireland.",
};

type OfficialLink = {
  title: string;
  publisher: string;
  summary: string;
  href: string;
};

// The kind of each publisher, for its generic icon (components/ui/organisation-icon.tsx).
const PUBLISHER_KINDS: Record<string, OrganisationKind> = {
  HSE: "public-body",
  "Citizens Information": "public-body",
  "Competition and Consumer Protection Commission": "public-body",
  HIQA: "regulator",
};

// Every link answered on 12 Nov 2026 (CCARE-233).
const OFFICIAL_LINKS: OfficialLink[] = [
  {
    title: "Fair Deal scheme",
    publisher: "HSE",
    summary: "Applying, assessments and costs.",
    href: "https://www2.hse.ie/services/schemes-allowances/fair-deal-scheme/",
  },
  {
    title: "Finding the right nursing home",
    publisher: "HSE",
    summary: "Researching homes, costs and inspection reports.",
    href: "https://www2.hse.ie/services/schemes-allowances/fair-deal-scheme/finding-the-right-nursing-home/",
  },
  {
    title: "Moving from home to long-term care",
    publisher: "Citizens Information",
    summary: "Your options when moving into care.",
    href: "https://www.citizensinformation.ie/en/health/health-services/health-services-for-older-people/moving-from-home-to-long-term-care/",
  },
  {
    title: "Moving into a nursing home",
    publisher: "Competition and Consumer Protection Commission",
    summary: "Choosing a home, managing money, your rights and how to complain.",
    href: "https://www.ccpc.ie/manage-your-money/planning-for-the-future/how-to-plan-for-the-future/moving-into-a-nursing-home",
  },
  {
    // HIQA's national standards page still lists the 2016 standards as current: checked 19 Oct 2026,
    // and confirmed by the team on hiqa.ie on 12 Nov 2026, as its pages refuse automated requests
    // (https://www.hiqa.ie/reports-and-publications/standard/national-standards-residential-care-settings-older-people-ireland).
    title: "Your guide to the National Standards, 2016 (PDF)",
    publisher: "HIQA",
    summary: "What good care in a nursing home looks like. Published in 2016, and still the current standards.",
    href: "https://www.hiqa.ie/sites/default/files/2017-01/National-Standards-for-Older-People-Guide.pdf",
  },
  {
    // The framework ClearCare quotes for each regulation and judgement (REGULATIONS_SOURCE in
    // lib/regulations.ts, JUDGEMENT_MEANINGS in components/centre/judgement-icon.tsx).
    title: "Assessment-judgment framework, 2025 (PDF)",
    publisher: "HIQA",
    summary: "How inspectors judge a home against each regulation, and what compliant, substantially compliant and not compliant mean.",
    href: "https://www.hiqa.ie/sites/default/files/2025-03/AJF-DCOP-Guidance.pdf",
  },
];

type ReferenceLink = {
  title: string;
  summary: string;
  href: string;
  action: string;
};

// ClearCare's own pages to look a word up in (CCARE-283), apart from the guides, which are read
// through, and National Figures. It is listed here and in the footer, not in the header's menu: the
// figures across every home are background, not a step in choosing one (CCARE-179, CCARE-312).
const REFERENCE_LINKS: ReferenceLink[] = [
  {
    title: "Glossary",
    summary: "What words like “substantially compliant”, “full weekly cost” and “Fair Deal” mean.",
    href: "/resources/glossary",
    action: "See the glossary",
  },
  {
    title: "Regulations Explained",
    summary: "What each regulation a home is inspected against is about, such as Premises or Staffing, in HIQA’s words.",
    href: "/resources/regulations",
    action: "See the regulations",
  },
  {
    title: "National Figures",
    summary: "Figures across every home on how results changed at the next inspection.",
    href: "/national-figures",
    action: "See the figures",
  },
];


export default function ResourcesPage() {
  return (
    <>
      {/* The headings and cards further down slide up as they come into view (CCARE-186). */}
      <SlideUp slideOnOpen={false} />

      <ResourcesHero />

      <section aria-labelledby="guides-h" className="flex flex-col gap-6">
        <div className="reveal flex max-w-3xl flex-col gap-2">
          <h2 id="guides-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            Our Guides
          </h2>
        </div>
        {/* Five cards, all the same size, three to a row from desktop width (CCARE-258): in user
            testing (P2_1) the participant found two big cards over three small ones "a little bit
            busy". The first, the overview, is marked as the place to start, as How to navigate
            ClearCare says it is. */}
        <ul className="reveal-stagger grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {GUIDES.map((guide, index) => (
            // The first card's photo is near the top of the page, so it loads first.
            <GuideCard key={guide.slug} guide={guide} priority={index === 0} startHere={index === 0} />
          ))}
        </ul>
      </section>

      <TermsAndFigures />

      <OfficialInformation />

      {/* At the foot of the page, after everything to read, as the guides end (CCARE-258). It meets
          the band above and the footer below, cancelling the page's gap and padding. */}
      <ContactsBanner className="-mb-6 -mt-6 md:-mb-10 md:-mt-8" />
    </>
  );
}

// The top of the page, flush under the header like the home page's hero: the heading and a
// line of welcome on the soft welcome band (welcome-band, globals.css).
function ResourcesHero() {
  return (
    <>
    <section aria-labelledby="resources-h" className={`${fullWidthClass} welcome-band -mt-6 md:-mt-10`}>
      <div className="page-column flex flex-col items-start gap-3 px-4 py-6 md:px-8 md:py-8">
        <Breadcrumb trail={[]} current="Resources" />
        <h1 id="resources-h" className="font-heading text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Resources
        </h1>
        <p className="max-w-3xl text-ink-muted md:text-lg">
          Help at every step, from the first conversation to moving in. Start with our guides.
        </p>
      </div>
    </section>

    {/* "← Back to How to navigate ClearCare" when opened from it, just under the banner, as on the
        guides (CCARE-325). */}
    <Suspense fallback={null}>
      <ReturnLink />
    </Suspense>
    </>
  );
}

// The pages to look a word up in (CCARE-283) and National Figures (CCARE-312), a section of their
// own after the guides and before the official sites, whose pages use the same words. Cards without
// photos, as they are looked things up in rather than read, in the guides' grid so they line up
// with them; the whole card is the link. On a sage band of its own, which meets the official sites'
// band below (cancelling the page's gap); the adult-centred design draws every tint as the one band
// colour, so there a line keeps the two apart.
function TermsAndFigures() {
  return (
    <section
      aria-labelledby="terms-figures-h"
      className={`${fullWidthClass} -mb-6 bg-tint-sage py-8 md:-mb-8 md:py-12 adult:border-b adult:border-line`}
    >
      {/* The same width and side padding as the page's column, so the cards line up with it. */}
      <div className="page-column flex flex-col gap-6 px-4 md:px-8">
        <div className="reveal flex max-w-3xl flex-col gap-2">
          <h2 id="terms-figures-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            Terms and Figures
          </h2>
          <p className="text-ink-muted md:text-lg">
            Words you meet on ClearCare and in HIQA&apos;s reports, explained, and figures across every home.
          </p>
        </div>
        <ul className="reveal-stagger grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {REFERENCE_LINKS.map((link) => (
            <li key={link.href} className={`${linkCardClass} relative flex flex-col items-start gap-1.5 p-4`}>
              <h3 className="font-heading text-lg font-semibold text-ink">{link.title}</h3>
              <p className="flex-1 text-ink-muted">{link.summary}</p>
              <Link href={link.href} className={`${stretchedActionClass} mt-2`}>
                {link.action}
                <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// A photo card per guide, like the home page's. The whole card is the link, through "Read guide"
// stretched over it. Kept short (CCARE-164: less scrolling): on phones a row with a small square
// photo beside the words; from sm up a card with a wide, shallow photo, three to a row from lg. A
// guide that isn't written yet has no link, "Coming soon" in its place, and the dashed look of
// other unfinished features.
function GuideCard({
  guide,
  priority = false,
  startHere = false,
}: {
  guide: Guide;
  priority?: boolean;
  startHere?: boolean; // marks the guide to read first
}) {
  const comingSoon = guide.status === "coming-soon";

  return (
    <li
      className={`relative flex overflow-hidden sm:flex-col ${comingSoon ? `rounded-lg ${comingSoonClass}` : linkCardClass}`}
    >
      {/* 3:1 from sm up, shallower than the home page's cards: at 2:1 the five cards were most of a
          screen each on a laptop. */}
      <div className="relative w-28 shrink-0 sm:aspect-[3/1] sm:w-auto">
        <Image
          src={guide.photo}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 7rem"
          // A slow, slight zoom as the card lifts (linkCardClass); not for reduced motion or the
          // adult-centred design.
          className={`object-cover transition-transform duration-700 motion-safe:group-hover:scale-105 adult:transition-none adult:group-hover:scale-100 ${guide.photoFocus ?? "object-[50%_30%]"}`}
        />
      </div>
      <div className="flex flex-1 flex-col items-start gap-1.5 p-4">
        {startHere && <span className={eyebrowClass}>Start here</span>}
        <h3 className="font-heading text-lg font-semibold text-ink">{guide.title}</h3>
        {guide.status === "draft" && <DraftLabel />}
        <p className="flex-1 text-ink-muted">{guide.summary}</p>
        {comingSoon ? (
          <span className="mt-1 font-semibold text-ink-muted">Coming soon</span>
        ) : (
          // The same button as the guide cards elsewhere and the official sites below (CCARE-214).
          <Link href={`/guides/${guide.slug}`} className={`${stretchedActionClass} mt-2`}>
            Read guide<span className="sr-only">: {guide.title}</span>
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </li>
  );
}

// The official sites, in a tinted band like the home page's welcome: who publishes each one, the
// title and summary, then a button that opens it in a new tab. The whole card is the link (WCAG
// 2.5.5): the button's link stretches over it.
function OfficialInformation() {
  return (
    <section aria-labelledby="official-h" className={`${fullWidthClass} bg-band py-8 md:py-12`}>
      {/* The same width and side padding as the page's column, so the cards line up with it. */}
      <div className="page-column flex flex-col gap-6 px-4 md:px-8">
        <div className="reveal flex max-w-3xl flex-col gap-2">
          <h2 id="official-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            Official Information
          </h2>
          <p className="text-ink-muted md:text-lg">
            From the HSE, Citizens Information, the CCPC and HIQA.
          </p>
          <p className="text-sm text-ink-muted">
            These organisations do not endorse ClearCare.
          </p>
        </div>
        {/* Six cards, all the same size, three to a row from desktop width, like the guides above. */}
        <ul className="reveal-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICIAL_LINKS.map((link) => {
            const isPdf = link.href.toLowerCase().endsWith(".pdf");
            return (
              <li
                key={link.href}
                className={`${linkCardClass} relative flex flex-col items-start gap-2 p-5`}
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <OrganisationIcon kind={PUBLISHER_KINDS[link.publisher] ?? "public-body"} />
                  {link.publisher}
                </span>
                <h3 className="font-semibold md:text-lg">{link.title}</h3>
                <p className="text-ink-muted">{link.summary}</p>
                {/* mt-auto: the buttons line up along the bottom of each row of cards. */}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${stretchedActionClass} mt-auto`}
                >
                  {isPdf ? "See Document" : "See Website"}
                  <span className="sr-only">
                    : {link.title}, {link.publisher} (opens in a new tab)
                  </span>
                  <ExternalIcon />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
