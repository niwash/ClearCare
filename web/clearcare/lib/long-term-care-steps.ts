// lib/long-term-care-steps.ts
// The steps of The Process for Getting Long-Term Care, which the guide draws its diagram, tracker and
// cards from, and the home page its row of steps (CCARE-327), so the two name them one way.
import type { ProcessStep } from "@/components/guides/process-diagram";

// The six steps (CCARE-325, CCARE-338), once seven in a flowchart picture (CCARE-97, CCARE-208):
// deciding what matters is part of the first talk, and the Care Needs Assessment is part of applying
// for Fair Deal, which starts it. After the talk there are two paths at the same time, Fair Deal and
// finding a home, which meet at the contract (FLOW, in the guide's page), and moving in is a step of its
// own. The guide's diagram and the cards below it are drawn from these. Links are where ClearCare has a page that helps with the step
// (CCARE-233), each saying where it goes; the cards don't show them for now. The facts match Fair Deal Explained ("How to apply",
// "Fair Deal assessment", "What does Fair Deal cover?"). The contract and the care plan are
// separate, each with a regulation of its own: "Contract for the provision of services" and
// "Individual assessment and care plan" (lib/regulations.ts).
export const LONG_TERM_CARE_STEPS: ProcessStep[] = [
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
    links: [{ href: "/guides/fair-deal#fair-deal-assessment", label: "Fair Deal assessment" }],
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
