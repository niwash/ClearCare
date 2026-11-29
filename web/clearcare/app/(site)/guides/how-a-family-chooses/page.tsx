import Link from "next/link";
import { GeneralGuideNote } from "@/components/guides/general-guide-note";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ProcessDiagram, stepColour, stepId, type ProcessCheck, type ProcessStep } from "@/components/guides/process-diagram";
import { StepTracker } from "@/components/guides/step-tracker";
import { Section } from "@/components/layout/section";
import { getGuide } from "@/lib/guides";
import { smallLinkButtonClass } from "@/components/ui/classes";
import { Icon } from "@/components/ui/icons";

const guide = getGuide("how-a-family-chooses");

export const metadata = guideMetadata(guide);

// The six steps (CCARE-325), once seven in a flowchart picture (CCARE-97, CCARE-208): deciding
// what matters is now part of the first talk, the Care Needs Assessment is part of applying for
// Fair Deal, which starts it, and moving in is a step of its own. The diagram and the cards below
// it are drawn from these. Links are where ClearCare has a page that helps with the step
// (CCARE-233), each saying where it goes. The facts match Fair Deal Explained ("How to apply",
// "How much will you pay?", "What does Fair Deal cover?"). The contract and the care plan are
// separate, each with a regulation of its own: "Contract for the provision of services" and
// "Individual assessment and care plan" (lib/regulations.ts).
const STEPS: ProcessStep[] = [
  {
    title: "Talk with your loved one about preferences",
    short: "Talk about preferences",
    icon: "talk",
    detail: "Talk with your loved one, and as a family, about what they want from a nursing home:",
    points: [
      { text: "The area" },
      { text: "The care they need" },
      { text: "Their daily routine" },
      { text: "The amenities that matter to them:", sub: ["Facilities", "Services", "Activities"] },
    ],
    after:
      "Their GP or nurse can help you decide if a nursing home is right. If it isn't yet, help at home, day care or short stays may suit instead.",
    links: [
      { href: "/guides/choosing-a-nursing-home#stage-1", label: "Questions to ask at this stage" },
      { href: "/guides/choosing-a-nursing-home#stage-4", label: "Questions about what you want" },
    ],
  },
  {
    title: "Apply for Fair Deal",
    icon: "form",
    detail: "Send one form to your local Nursing Homes Support Office. Applying starts the Care Needs Assessment.",
    part: {
      title: "Care Needs Assessment",
      icon: "heart",
      detail:
        "A healthcare professional sent by the HSE, such as a public health nurse, visits to see whether the person needs long-term nursing home care.",
      check: { question: "Is long-term care needed?", ifNo: "Appeal within 8 weeks, or apply again after 6 months." },
    },
    links: [{ href: "/guides/fair-deal#how-to-apply", label: "How to apply for Fair Deal" }],
  },
  {
    title: "Fair Deal Assessment",
    icon: "cost",
    detail:
      "The HSE looks at your income and what you own, and works out what you will pay each week towards your care. The HSE pays the rest of the nursing home's fee.",
    links: [{ href: "/guides/fair-deal#how-much-will-you-pay", label: "How much you will pay" }],
  },
  {
    title: "Search, compare and visit homes",
    short: "Search, compare and visit",
    icon: "search",
    detail:
      "With the preferences from step 1 in mind, search for homes and compare them, including what HIQA found. Add the best to your shortlist, then call or visit them. You can start as soon as your Fair Deal form is sent.",
    check: { question: "Room at your top choice?", ifNo: "Join its waiting list, or go elsewhere for now and move later." },
    links: [
      { href: "/search", label: "Search for a home" },
      { href: "/compare", label: "Compare homes" },
      { href: "/guides/reading-inspection-reports", label: "How to read a HIQA report" },
    ],
  },
  {
    title: "Read the contract",
    icon: "form",
    detail:
      "The home's contract sets out the room, the care and services it gives, its fees, and any extra charges Fair Deal doesn't cover, such as hairdressing or outings. Ask for a copy and agree these before you sign.",
    links: [
      { href: "/guides/choosing-a-nursing-home#stage-5", label: "What to look for in a contract" },
      { href: "/guides/fair-deal#what-does-fair-deal-cover", label: "What Fair Deal doesn't cover" },
    ],
  },
  {
    title: "Move in",
    icon: "beds",
    detail:
      "The home writes a care plan with your loved one, and the family if they wish, and reviews it as their needs change. Fair Deal pays from the date your application is approved, not from the day you move in.",
  },
];

// A step as a card: its number in a disc and its heading in the step's colour, the same as its card
// in the diagram and its disc in the tracker, which link here. Jumped to, it shows a ring in that
// colour, clear of the tracker's bar on smaller screens.
function StepCard({ step, number }: { step: ProcessStep; number: number }) {
  return (
    <li
      id={stepId(number)}
      style={stepColour(number)}
      className="flex scroll-mt-[calc(var(--header-offset)+6rem)] gap-4 rounded-2xl border border-line bg-linear-to-br from-(--step)/8 to-surface to-40% p-4 shadow-sm target:outline-3 target:outline-offset-2 target:outline-(--step) md:p-6 lg:scroll-mt-[calc(var(--header-offset)+1.5rem)] adult:bg-none adult:shadow-none"
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-(--step) font-heading text-lg font-semibold text-on-step shadow-md md:size-12 md:text-xl adult:shadow-none"
      >
        {number}
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-heading text-lg font-semibold text-(--step) md:text-xl">
          <span className="sr-only">Step {number}: </span>
          {step.title}
          {/* In the line, so it stays beside the last word when the title wraps. */}
          <Icon name={step.icon} className="ml-2 inline-block size-5 align-[-0.15em]" />
        </h3>
        <p className="leading-relaxed">{step.detail}</p>
        {step.points && (
          <ul className="flex list-disc flex-col gap-1 pl-5 leading-relaxed marker:text-(--step)">
            {step.points.map((point) => (
              <li key={point.text}>
                {point.text}
                {point.sub && (
                  <ul className="mt-1 flex list-[circle] flex-col gap-1 pl-5 marker:text-(--step)">
                    {point.sub.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
        {step.after && <p className="leading-relaxed">{step.after}</p>}
        {step.part && (
          <div className="flex flex-col gap-1.5 rounded-xl border border-(--step)/60 bg-(--step)/5 p-3 md:p-4">
            <h4 className="flex items-center gap-1.5 font-semibold">
              <Icon name={step.part.icon} className="size-4 text-(--step)" />
              {step.part.title}
            </h4>
            <p className="leading-relaxed">{step.part.detail}</p>
            {step.part.check && <IfNot check={step.part.check} />}
          </div>
        )}
        {step.check && <IfNot check={step.check} />}
        {step.links && (
          <div className="mt-1 flex flex-wrap gap-2">
            {step.links.map((link) => (
              <Link key={link.href} href={link.href} className={smallLinkButtonClass}>
                {link.label} <span aria-hidden>→</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

function IfNot({ check }: { check: ProcessCheck }) {
  return (
    <p className="rounded-xl border-2 border-dashed border-danger/70 bg-danger/5 px-3 py-2 text-sm">
      <span className="font-semibold">{check.question}</span> If not: {check.ifNo}
    </p>
  );
}

export default function LongTermCareGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      <GeneralGuideNote />

      <Section title="The steps at a glance" description="Select a step to read more about it.">
        <ProcessDiagram steps={STEPS} label="The steps at a glance" />
      </Section>

      <Section title="Step by step">
        {/* The tracker beside the steps from desktop width, staying in view as they scroll; above
            them on smaller screens, as a bar that stays under the header until the steps end. One
            step to a row, so the step being read is always clear. */}
        <div className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
          <div className="sticky top-(--header-offset) z-10 -mx-4 border-b border-line bg-page/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8 lg:top-[calc(var(--header-offset)+1.5rem)] lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <StepTracker titles={STEPS.map((step) => step.short ?? step.title)} label="Where you are in the steps" />
          </div>
          <ol className="flex flex-col gap-4">
            {STEPS.map((step, index) => (
              <StepCard key={step.title} step={step} number={index + 1} />
            ))}
          </ol>
        </div>
      </Section>

      <GuideEnding current={guide} />
    </>
  );
}
