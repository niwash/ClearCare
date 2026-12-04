// components/guides/guide-ending.tsx
// The end of a guide: when its facts were last checked, on a guide that carries the day
// (CCARE-310), then, so nobody finishes one with nowhere to go, the way back to How to navigate
// ClearCare when the guide was opened from it, the other guides as small photo cards, and the
// contacts banner, flush with the footer. A guide that isn't written yet has no link and the
// dashed coming-soon look, as on the resources page. The centre page uses the same band of guide
// cards.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CentreGuideLink } from "@/components/guides/centre-guide-link";
import { ReturnLink } from "@/components/guides/return-link";
import { ContactsBanner } from "@/components/layout/contacts-banner";
import { comingSoonClass, fullWidthClass, linkCardClass, stretchedActionClass } from "@/components/ui/classes";
import { LastChecked } from "@/components/ui/last-checked";
import { GUIDES, type Guide } from "@/lib/guides";

export function GuideEnding({ current }: { current: Guide }) {
  const others = GUIDES.filter((guide) => guide.slug !== current.slug);

  return (
    <>
      {/* The last of the guide's own content, under its References: the list is what the facts
          were checked against, so the day of the check follows it. */}
      <LastChecked date={current.lastChecked} lead="This guide's facts were last checked against its sources on" />

      <Suspense fallback={null}>
        <ReturnLink />
      </Suspense>

      {/* Not on paper (CCARE-325): ways on to other pages. */}
      <div className="contents print:hidden">
        <GuidesBand id="other-guides-h" title="Other guides" guides={others} />

        {/* The negative bottom margin cancels the page's padding, so it meets the footer. */}
        <ContactsBanner className="-mb-6 md:-mb-10" />
      </div>
    </>
  );
}

type GuidesBandProps = {
  id: string; // the heading's id, which labels the section
  title: string;
  intro?: string;
  guides: readonly Guide[];
  className?: string; // its bottom margin, for what comes after it
  centreId?: string;
};

// Guides as small photo cards on a tinted band the full width of the window, like the home page's
// welcome, so they stand apart from the page above. The default negative bottom margin cancels the
// page's gap between sections (app/(site)/layout.tsx), so the band meets the contacts banner after it.
// The heading and cards slide up on the pages that render <SlideUp /> (CCARE-186); elsewhere, such as
// the centre page, they simply show.
export function GuidesBand({ id, title, intro, guides, className = "-mb-6 md:-mb-8", centreId }: GuidesBandProps) {
  return (
    <section aria-labelledby={id} className={`${fullWidthClass} bg-band py-8 md:py-10 ${className}`}>
      {/* The same width and side padding as the page's column, so the cards line up with it. */}
      <div className="page-column flex flex-col gap-4 px-4 md:px-8">
        <div className="reveal flex max-w-3xl flex-col gap-2">
          {/* scroll-mt clears the centre page's sticky bar of section links, which links here. */}
          <h2 id={id} className="scroll-mt-24 font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            {title}
          </h2>
          {intro && <p className="text-ink-muted md:text-lg">{intro}</p>}
        </div>
        {/* Three cards fill a row of three; any other number goes four to a row. */}
        <ul className={`reveal-stagger grid gap-3 sm:grid-cols-2 md:gap-4 ${guides.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {guides.map((guide) => (
            <OtherGuideCard key={guide.slug} guide={guide} centreId={centreId} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function OtherGuideCard({ guide, centreId }: { guide: Guide; centreId?: string }) {
  const comingSoon = guide.status === "coming-soon";
  const href = `/guides/${guide.slug}`;
  const linkClass = `${stretchedActionClass} mt-2`;
  const linkText = (
    <>
      Read guide<span className="sr-only">: {guide.title}</span>
      <span aria-hidden>→</span>
    </>
  );

  return (
    <li
      className={`relative flex overflow-hidden sm:flex-col ${comingSoon ? `rounded-lg ${comingSoonClass}` : linkCardClass}`}
    >
      {/* A small square beside the words on phones, a shallow photo above them from sm up, so the
          band stays short (CCARE-164). */}
      <div className="relative w-24 shrink-0 sm:aspect-[2/1] sm:w-auto">
        <Image
          src={guide.photo}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 6rem"
          // A slow, slight zoom as the card lifts (linkCardClass); not for reduced motion or the
          // adult-centred design.
          className={`object-cover transition-transform duration-700 motion-safe:group-hover:scale-105 adult:transition-none adult:group-hover:scale-100 ${guide.photoFocus ?? "object-[50%_30%]"}`}
        />
      </div>
      <div className="flex flex-1 flex-col items-start gap-1 p-4">
        <h3 className="font-semibold text-ink">{comingSoon ? `${guide.title} (coming soon)` : guide.title}</h3>
        <p className="flex-1 text-sm text-ink-muted">{guide.summary}</p>
        {/* A button that says what the card does (CCARE-214). The whole card is the link (WCAG
            2.5.5): the button's link stretches over it, as on Resources. flex-1 on the summary
            keeps the buttons of a row level. */}
        {!comingSoon && (centreId ? (
          <CentreGuideLink href={href} centreId={centreId} className={linkClass}>{linkText}</CentreGuideLink>
        ) : (
          <Link href={href} className={linkClass}>{linkText}</Link>
        ))}
      </div>
    </li>
  );
}
