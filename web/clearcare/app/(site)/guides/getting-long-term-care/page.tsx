import { GeneralGuideNote } from "@/components/guides/general-guide-note";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ProcessDiagram, stepColour, stepId, type ProcessFlow, type ProcessStep } from "@/components/guides/process-diagram";
import { StepTracker } from "@/components/guides/step-tracker";
import { Section } from "@/components/layout/section";
import { getGuide } from "@/lib/guides";
import { Icon } from "@/components/ui/icons";

const guide = getGuide("getting-long-term-care");

export const metadata = guideMetadata(guide);

// The six steps (CCARE-325, CCARE-338), once seven in a flowchart picture (CCARE-97, CCARE-208):
// deciding what matters is part of the first talk, and the Care Needs Assessment is part of applying
// for Fair Deal, which starts it. After the talk there are two paths at the same time, Fair Deal and
// finding a home, which meet at the contract (FLOW), and moving in is a step of its own. The diagram
// and the cards below it are drawn from these. Links are where ClearCare has a page that helps with the step
// (CCARE-233), each saying where it goes; the cards don't show them for now. The facts match Fair Deal Explained ("How to apply",
// "How much will you pay?", "What does Fair Deal cover?"). The contract and the care plan are
// separate, each with a regulation of its own: "Contract for the provision of services" and
// "Individual assessment and care plan" (lib/regulations.ts).
const STEPS: ProcessStep[] = [
  {
    title: "Discuss Nursing Home Preferences",
    short: "Discuss preferences",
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
      { href: "/guides/long-term-care-checklist#step-1", label: "Questions to ask at this step" },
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
      ifNo: "If the HSE decides that long-term care is not needed, you can appeal within 8 weeks, or apply again after 6 months.",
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
      "Fair Deal can take some time, so look for a home while it goes on: you can start as soon as your Fair Deal form is sent. Search for homes based on your preferences and what their inspection reports say. Make a shortlist and call or visit selected homes for any bed availability and/or amenities.",
    ifNo: "If the home has no bed available, you can join its waiting list or go elsewhere for now and move later.",
    links: [
      { href: "/search", label: "Search for a home" },
      { href: "/compare", label: "Compare homes" },
      { href: "/guides/reading-inspection-reports", label: "How to read a HIQA report" },
    ],
  },
  {
    title: "Read and sign the contract",
    icon: "form",
    detail:
      "The home's contract sets out the room, the care and services it gives, its fees, and any extra charges Fair Deal doesn't cover, such as hairdressing or outings. Ask for a copy and agree these before you sign.",
    links: [
      { href: "/guides/long-term-care-checklist#step-5", label: "What to look for in a contract" },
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

// Steps 2 and 3 (Fair Deal) and 4 (finding a home) side by side, between the talk and the contract:
// Fair Deal takes a while, and families can look for a home while it goes on. The booklet gives no
// time, only that processing "can take some time" (p. 12), as Fair Deal Explained says.
const FLOW: ProcessFlow = [
  1,
  [
    { label: "Fair Deal can take some time", steps: [2, 3] },
    { label: "Meanwhile, find a home", steps: [4] },
  ],
  5,
  6,
];

// A step as a card: its number in a disc and its heading in the step's colour, the same as its card
// in the diagram and its disc in the tracker, which link here. Jumped to, it flashes a ring in that
// colour that fades (step-flash, globals.css), clear of the tracker's bar on smaller screens.
function StepCard({ step, number }: { step: ProcessStep; number: number }) {
  return (
    <li
      id={stepId(number)}
      style={stepColour(number)}
      className="flex scroll-mt-[calc(var(--header-offset)+6rem)] gap-4 rounded-2xl border border-line bg-linear-to-br from-(--step)/8 to-surface to-40% p-4 shadow-sm target:outline-3 target:outline-offset-2 target:outline-transparent target:animate-[step-flash_2.5s_ease-out] md:p-6 lg:scroll-mt-[calc(var(--header-offset)+1.5rem)] adult:bg-none adult:bg-surface adult:shadow-none"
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
            {step.part.ifNo && <IfNot text={step.part.ifNo} />}
          </div>
        )}
        {step.ifNo && <IfNot text={step.ifNo} />}
      </div>
    </li>
  );
}

function IfNot({ text }: { text: string }) {
  return <p className="rounded-xl border-2 border-dashed border-danger/70 bg-danger/5 px-3 py-2 text-sm">{text}</p>;
}

export default function LongTermCareGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      <GeneralGuideNote />

      <Section title="The steps at a glance" description="Select a step to read more about it.">
        <ProcessDiagram steps={STEPS} flow={FLOW} label="The steps at a glance" />
      </Section>

      <Section title="Step by step">
        {/* The tracker beside the steps from desktop width, staying in view as they scroll; above
            them on smaller screens, as a bar that stays under the header until the steps end. One
            step to a row, so the step being read is always clear. */}
        <div className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
          <div className="sticky top-(--header-offset) z-10 -mx-4 min-w-0 border-b border-line bg-page/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8 lg:top-[calc(var(--header-offset)+1.5rem)] lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <StepTracker
              items={STEPS.map((step, index) => ({ id: stepId(index + 1), title: step.short ?? step.title }))}
              label="Where you are in the steps"
            />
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
