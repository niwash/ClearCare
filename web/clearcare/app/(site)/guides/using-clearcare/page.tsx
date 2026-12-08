import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { smallLinkButtonClass } from "@/components/ui/classes";
import { Icon, type IconName } from "@/components/ui/icons";
import { CENTRE_SECTION_TITLES } from "@/lib/centre-record";
import { MAX_COMPARED } from "@/lib/compare";
import { getGuide } from "@/lib/guides";

const guide = getGuide("using-clearcare");

export const metadata = guideMetadata(guide);

// The site is still changing, so the guide says when it was last checked against it. Update this
// whenever the site's parts change.
const LAST_UPDATED = { iso: "2026-11-29", label: "29 November 2026" };


// What ClearCare offers, a card each (CCARE-325): once a route through the site in numbered steps,
// now what each part of the site is for, so a reader can see what is here and go to it. Each card's
// id stays step-1 to step-7, which a guide opened from here links back to (return-link.tsx).
type Feature = {
  title: string;
  icon: IconName;
  detail: ReactNode;
  // Says where it goes, never just "Read the guide".
  link?: { href: string; label: string };
  // A screenshot of where to find it on the site, beside the words from tablet width.
  picture?: { src: string; width: number; height: number; alt: string };
  // A wide picture, such as a row of tabs, goes under the words across the card, not beside them.
  wide?: boolean;
};

const FEATURES: Feature[] = [
  {
    title: "Easier to read",
    icon: "vision",
    detail: (
      <>
        Select <strong>Display options</strong> at the top of any page, then <strong>Easier to read</strong>, for
        larger text, underlined links and less movement. <strong>Dark mode</strong> is there too.
      </>
    ),
    // Captured from the site's header with the menu open (CCARE-325). Retake it if the menu changes.
    picture: {
      src: "/guides/navigate-display-options.png",
      width: 688,
      height: 676,
      alt: "The Display options menu open at the top of a page, with the Easier to read button outlined, and a Dark mode button under it.",
    },
  },
  {
    title: "Search homes",
    icon: "search",
    detail:
      "Search by a home’s name, a town, a county or an Eircode.",
    link: { href: "/search", label: "Search for a home" },
  },
  {
    title: "Each home’s page",
    icon: "home",
    // A home's tabs, captured from a home's page without its name (CCARE-325). Retake it if they change.
    picture: {
      src: "/guides/navigate-home-tabs.png",
      width: 1678,
      height: 144,
      alt: "The row of tabs on a home's page: Overview, Inspection History, Key Issues Found, Nursing Home Responses and What to Ask, each in its own colour, like folder tabs.",
    },
    wide: true,
    // The record's tabs by their own names (lib/centre-record.ts), so this follows them if they change.
    detail: (
      <>
        Its <strong>Overview</strong> has the home&apos;s details, what it offers and its phone number. Its tabs set out
        what HIQA&apos;s inspections found: <strong>{CENTRE_SECTION_TITLES.inspections}</strong>,{" "}
        <strong>{CENTRE_SECTION_TITLES["issues-found"]}</strong>,{" "}
        <strong>{CENTRE_SECTION_TITLES["how-the-home-responded"]}</strong>, and <strong>{CENTRE_SECTION_TITLES["what-to-ask"]}</strong>{" "}
        for questions to take on a visit. If you log in, you can get an email when a new report is added.
      </>
    ),
  },
  {
    title: "Compare homes",
    icon: "chart",
    detail: (
      <>
        Choose <strong>Save home</strong>, with the heart, on a home&apos;s page or in the search results. Save as
        many as you like, then tick up to {MAX_COMPARED} on <strong>Compare Homes</strong> to see them side by side:
        the cost, the home and what HIQA found.
      </>
    ),
    link: { href: "/compare", label: "Open Compare Homes" },
  },
  {
    title: "Fair Deal",
    icon: "cost",
    detail: (
      <>
        Fair Deal Explained covers how the scheme works, who qualifies and how to apply. The <strong>Fair Deal calculator</strong> gives a rough weekly figure.
      </>
    ),
    link: { href: "/guides/fair-deal", label: "Open Fair Deal Explained" },
  },
  {
    title: "Guides",
    icon: "guides",
    detail:
      "The Process for Getting Long-Term Care, The Long-Term Care Checklist, and Understanding Inspection Reports, all under Resources.",
    link: { href: "/resources", label: "See all guides" },
  },
  {
    title: "Support Services",
    icon: "people",
    detail: "Who to contact for help: HIQA, the Fair Deal offices, dementia services, and support and advocacy groups.",
    link: { href: "/support-services", label: "See support services" },
  },
];

// A feature as a card, in the other guides' style: rounded, with a soft fade of the brand colour
// from its corner (plain in the adult-centred design), its icon in a circle, and its picture, if it
// has one, beside it from tablet width.
function FeatureCard({ feature, position }: { feature: Feature; position: number }) {
  // The page opened from here offers a way back to this card (components/guides/return-link.tsx):
  // the guides, and Search, Compare, Resources and Support Services (CCARE-325).
  const href =
    feature.link && `${feature.link.href}?${new URLSearchParams({ from: "using-clearcare", step: String(position) })}`;

  return (
    <li
      id={`step-${position}`}
      className="flex scroll-mt-[calc(var(--header-offset)+1.5rem)] flex-wrap gap-4 rounded-2xl border border-line bg-linear-to-br from-primary/8 to-surface to-40% p-4 shadow-sm md:flex-nowrap md:p-6 adult:bg-none adult:bg-surface adult:shadow-none"
    >
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-on-primary shadow-md md:size-12 adult:shadow-none">
        <Icon name={feature.icon} className="size-5 md:size-6" />
      </span>
      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5">
        <h3 className="font-heading text-lg font-semibold text-primary md:text-xl">{feature.title}</h3>
        <p className="max-w-3xl leading-relaxed">{feature.detail}</p>
        {feature.picture && feature.wide && (
          <Image
            src={feature.picture.src}
            alt={feature.picture.alt}
            width={feature.picture.width}
            height={feature.picture.height}
            sizes="(min-width: 1280px) 48rem, 100vw"
            className="mt-2 h-auto w-full max-w-3xl rounded-lg border border-line"
          />
        )}
        {feature.link && href && (
          // A button, as the site's other links to a page (CCARE-233).
          <Link href={href} className={`${smallLinkButtonClass} mt-1`}>
            {feature.link.label} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
      {/* Level with the top of the card's words, beside them from tablet width; under them on phones. */}
      {feature.picture && !feature.wide && (
        <Image
          src={feature.picture.src}
          alt={feature.picture.alt}
          width={feature.picture.width}
          height={feature.picture.height}
          sizes="16rem"
          className="h-auto w-full max-w-64 shrink-0 self-start rounded-lg border border-line md:w-64"
        />
      )}
    </li>
  );
}

export default function UsingClearCareGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* The site is still being built, so say so before anyone relies on the steps. An "i" in a light
          amber box, as the notes in the other guides (CCARE-233). */}
      <aside className="flex max-w-3xl items-start gap-3 rounded-lg border border-on-tint-gold/30 bg-tint-gold px-4 py-3 text-sm">
        <Icon name="info" className="size-5 shrink-0 text-on-tint-gold" />
        <div>
          <p>
            <span className="font-semibold">ClearCare is a work in progress.</span> Pages, buttons and menus may move
            or change, and we’ll update this guide when they do.
          </p>
          <p className="mt-1 text-ink-muted">
            Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>
          </p>
        </div>
      </aside>

      {/* What ClearCare offers, a card each (CCARE-325). */}
        <section aria-labelledby="offers-h" className="flex flex-col gap-4">
          <h2 id="offers-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            What ClearCare offers
          </h2>
          {/* Starts the welcome tour on arrival (components/home/welcome-tour.tsx). */}
          <p className="flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-2">
            Prefer to be shown around?
            <Link href="/?tour" className={smallLinkButtonClass}>
              Take the tour on the home page <span aria-hidden>→</span>
            </Link>
          </p>
          <ul className="flex flex-col gap-3">
            {FEATURES.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} position={index + 1} />
            ))}
          </ul>
          {/* On one line from desktop width: no 80-character limit (a div, not a paragraph). */}
          <div className="text-ink-muted">
            ClearCare does not rate or recommend homes. Lost? Select <strong>ClearCare</strong> at the top of any page to
            go back to the home page.
          </div>
        </section>

      <GuideEnding current={guide} />
    </>
  );
}
