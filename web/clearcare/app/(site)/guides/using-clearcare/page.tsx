import Link from "next/link";
import type { ReactNode } from "react";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ImageViewer } from "@/components/guides/image-viewer";
import { StepNumber } from "@/components/guides/step-number";
import { smallLinkButtonClass } from "@/components/ui/classes";
import { Icon } from "@/components/ui/icons";
import { CENTRE_SECTION_TITLES } from "@/lib/centre-record";
import { MAX_COMPARED } from "@/lib/compare";
import { getGuide } from "@/lib/guides";

const guide = getGuide("using-clearcare");

export const metadata = guideMetadata(guide);

// The site is still changing, so the guide says when it was last checked against it. Update this
// whenever the steps change.
const LAST_UPDATED = { iso: "2026-11-12", label: "12 November 2026" };

// The "How to use the ClearCare website" flowchart, rendered to PNG at 2.5x. 3120 x 2925. Its third
// row has Compare homes as step 5 (CCARE-179); the optional guide is Making Sense of a HIQA
// Inspection Report, and Compare shows up to 5 homes (CCARE-214). The drawing is the inline SVG in
// the "Adult-centred User Design" artifact, with that third row added.
// A new name when the drawing changes, so no cached copy of the old one is shown. v3 says "By name,
// town, county or Eircode, with a map" at step 4, as the search has since CCARE-230 (CCARE-233):
// rendered from the same SVG with only that line changed, the drawing and a 24px white margin at
// 2.5x in the light theme. v4 names the last optional box Support Services, the page's name since
// CCARE-258, where it said Contacts (CCARE-314): rendered the same way, with v3's step 4 line and
// those two labels changed. The artifact's SVG still has the old wording in all three places.
const FLOWCHART = "/guides/using-clearcare-flowchart-v4.png";

// One route through the site, in the flowchart's order. An optional step has a question instead of
// a number: the reader decides whether they need it.
type Step = {
  title: string;
  detail: ReactNode;
  // Says where it goes, never just "Read the guide": several steps link to different guides.
  link?: { href: string; label: string };
  question?: string;
};

const STEPS: Step[] = [
  {
    question: "Is the website hard to read (e.g., colour, navigation)?",
    title: "Turn on Easier to read",
    detail: (
      <>
        Select <strong>Display options</strong> at the top of any page, then <strong>Easier to read</strong>. It makes the text
        larger and stronger, underlines the links, cuts down animation, and keeps the menu in view. <strong>Dark mode</strong> is there too.
        Your choice is remembered on this device.
      </>
    ),
  },
  {
    title: "Read The Process for Getting Long-Term Care",
    detail: "Start here. It shows every step, from the first conversation to moving in.",
    link: { href: "/guides/getting-long-term-care", label: "Open The Process for Getting Long-Term Care" },
  },
  {
    title: "Read Fair Deal Explained",
    detail: "How the scheme works, who qualifies and how to apply. It has its own link in the menu.",
    link: { href: "/guides/fair-deal", label: "Open Fair Deal Explained" },
  },
  {
    title: "Read The Long-Term Care Checklist",
    detail: "Questions to tick off at each step, from the first talk to moving in.",
    link: { href: "/guides/long-term-care-checklist", label: "Open The Long-Term Care Checklist" },
  },
  {
    question: "Do you want to make sense of inspection reports?",
    title: "Read Making Sense of a HIQA Inspection Report",
    detail: "How to use what HIQA found to compare homes and ask informed questions, and how ClearCare shows it.",
    link: { href: "/guides/reading-inspection-reports", label: "Open Making Sense of a HIQA Inspection Report" },
  },
  {
    title: "Search for the home",
    // The record's tabs by their own names (lib/centre-record.ts), so this follows them if they change.
    detail: (
      <>
        Search by the home’s name, a town, a county or an Eircode. The results come as a list, and on a map where
        the map is available. Select a result to open the home’s record. Its <strong>Overview</strong> has the
        home’s details and what it offers, and the tabs under the home’s name open{" "}
        <strong>{CENTRE_SECTION_TITLES["issues-found"]}</strong>, <strong>{CENTRE_SECTION_TITLES["how-the-home-responded"]}</strong>,{" "}
        <strong>{CENTRE_SECTION_TITLES.inspections}</strong> and <strong>{CENTRE_SECTION_TITLES["what-to-ask"]}</strong>.
      </>
    ),
    link: { href: "/search", label: "Search for a home" },
  },
  {
    title: "Compare homes",
    detail: (
      <>
        Choose <strong>Add to shortlist</strong> on a home’s page or in the search results to save up to{" "}
        {MAX_COMPARED}. <strong>Compare Homes</strong> shows them side by side: the cost, the home and what HIQA
        found.
      </>
    ),
    link: { href: "/compare", label: "Open Compare Homes" },
  },
  {
    title: "Call the home",
    detail: (
      <>
        Call the number on the home’s Overview: it is the Phone row under About this home. Ask your questions, such
        as how many beds are free. ClearCare doesn’t show free beds.
      </>
    ),
  },
  {
    question: "Do you wish to contact someone for help?",
    title: "Find who to contact",
    detail: "HIQA, the Fair Deal offices, dementia services, and support and advocacy groups.",
    link: { href: "/support-services", label: "See support services" },
  },
];

// A step as a card. Numbered steps are for everyone; an optional one is tinted, labelled
// "Optional" and opens with its question. Kept compact, one under another (CCARE-164: less
// scrolling).
// position counts every step, optional ones too: it names the card's id, step-1 to step-9, which a
// guide opened from here links back to.
function StepCard({ step, number, position }: { step: Step; number: number | null; position: number }) {
  const optional = number === null;
  // A guide opened from a step offers a way back to that step (components/guides/return-link.tsx).
  const href =
    step.link && step.link.href.startsWith("/guides/")
      ? `${step.link.href}?${new URLSearchParams({ from: "using-clearcare", step: String(position) })}`
      : step.link?.href;

  return (
    <li
      id={`step-${position}`}
      className={`flex scroll-mt-6 gap-4 rounded-lg border p-4 md:p-5 ${
        optional ? "border-line border-l-4 border-l-primary bg-surface-muted" : "border-line bg-surface"
      }`}
    >
      {number !== null && <StepNumber number={number} />}
      <div className="flex min-w-0 flex-col gap-1.5">
        {optional && (
          <span className="w-fit rounded border border-field px-1.5 py-0.5 text-xs text-ink-muted">Optional</span>
        )}
        {step.question && <p className="font-semibold">{step.question} If so:</p>}
        <h3 className="font-heading text-lg font-semibold md:text-xl">
          {number !== null && <span className="sr-only">Step {number}: </span>}
          {step.title}
        </h3>
        <p className="max-w-3xl leading-relaxed">{step.detail}</p>
        {step.link && href && (
          // A button, as the site's other links to a page (CCARE-233).
          <Link href={href} className={`${smallLinkButtonClass} mt-1`}>
            {step.link.label} <span aria-hidden>→</span>
          </Link>
        )}
      </div>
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

      {/* From desktop width the steps and the flowchart are side by side, the picture staying in view
          as the steps scroll, rather than far below a column that left the rest of its row empty
          (CCARE-233). On narrower screens the steps come first, in words (CCARE-164). */}
      <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="steps-h" className="flex flex-col gap-4">
          <h2 id="steps-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            Recommended steps
          </h2>
          {/* Starts the welcome tour on arrival (components/home/welcome-tour.tsx). */}
          <p className="flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-2">
            Prefer to be shown around?
            <Link href="/?tour" className={smallLinkButtonClass}>
              Take the tour on the home page <span aria-hidden>→</span>
            </Link>
          </p>
          <ol className="flex flex-col gap-3">
            {/* An optional step has no number, so the numbers run 1 to 6 past the optional steps. */}
            {STEPS.map((step, index) => (
              <StepCard
                key={step.title}
                step={step}
                number={step.question ? null : STEPS.slice(0, index).filter((s) => !s.question).length + 1}
                position={index + 1}
              />
            ))}
          </ol>
          <p className="max-w-3xl text-ink-muted">
            Then visit the homes on your list, ask your questions and decide. ClearCare does not rate or recommend homes.
            Lost? Select <strong>ClearCare</strong> at the top of any page to go back to the home page.
          </p>
        </section>

        {/* It opens full size when selected. */}
        <div className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--header-offset)+1.5rem)]">
          <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">The steps as a picture</h2>
          <figure className="flex flex-col gap-2">
            <ImageViewer
              src={FLOWCHART}
              alt="Flowchart of how to use ClearCare, from opening the site to visiting homes. The steps are written out above."
              width={3120}
              height={2925}
            />
            <figcaption className="text-ink-muted">Select the image to open it in full size.</figcaption>
          </figure>
        </div>
      </div>

      <GuideEnding current={guide} />
    </>
  );
}
