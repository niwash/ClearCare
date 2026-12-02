import Link from "next/link";
import type { ReactNode } from "react";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { stepColour, stepId } from "@/components/guides/process-diagram";
import { ChecklistBox, ChecklistIntro, PrintedOn, StageProgress } from "@/components/guides/question-checklist";
import { StepTracker } from "@/components/guides/step-tracker";
import { Placeholder } from "@/components/placeholder/placeholder";
import { ShowHide } from "@/components/ui/chevron";
import { Icon } from "@/components/ui/icons";
import { References } from "@/components/ui/references";
import { getGuide } from "@/lib/guides";
import { pageReferences } from "@/lib/references";

const guide = getGuide("long-term-care-checklist");

export const metadata = guideMetadata(guide);

type Question = {
  question: string;
  // Shown when the question is expanded; until it's written, a placeholder shows instead
  answer?: ReactNode;
};

type Stage = {
  title: string;
  // The few words in the tracker, when the title is too long for it.
  short?: string;
  questions: Question[];
};

// Each answer is a short starting point, not advice for a particular person. Facts about Fair Deal
// are the Fair Deal guide's, which cites the HSE for each; link there rather than repeat the detail.
// The six steps of The Process for Getting Long-Term Care, with the same titles, colours and
// addresses (#step-1 to #step-6), so the two guides line up: the questions for each step of the
// process (CCARE-325).
const STAGES: Stage[] = [
  {
    title: "Discuss Nursing Home Preferences",
    short: "Discuss preferences",
    questions: [
      {
        question: "Have you decided whether a nursing home is the right next step, rather than home care or another option?",
        answer: (
          <>
            It&apos;s worth ruling other options in or out first. The HSE&apos;s home support service, day centres and
            respite stays can help someone stay at home for longer. A nursing home is usually right when someone needs
            care or nursing around the clock that can&apos;t safely be given at home. Their GP, public health nurse or
            a hospital social worker can help you weigh this up.
          </>
        ),
      },
      {
        question: "Do you know whose decision this is, and is the person involved in making it?",
        answer: (
          <>
            It&apos;s the person&apos;s own decision, with support from family if they want it. Even if they find
            decisions hard, the law expects them to be helped to decide for themselves, and their wishes to be
            respected. If they can&apos;t decide, the{" "}
            <a href="https://www.decisionsupportservice.ie">Decision Support Service</a> explains who can help, such as
            someone they named in an enduring power of attorney.
          </>
        ),
      },
      {
        question: "Do you know which area or county you want to search in?",
        answer: (
          <>
            Many families look near where the person has lived, or near the people who will visit most. Think about
            familiar places, their GP and local friends too. You can{" "}
            <Link href="/search">search for a home by town or county</Link>.
          </>
        ),
      },
      {
        question: "Have you thought about how often family will visit and how far is realistic?",
        answer: (
          <>
            Regular visits can matter a great deal to the person moving in. Work out how long the journey is for the people who
            will visit most, by car and by public transport, and whether that will still work in winter or as they get
            older themselves.
          </>
        ),
      },
      {
        question: "Do you know what amenities matter most to the person moving in?",
        answer: (
          <>
            Ask the person what would make a place feel like home: a single room, a garden, somewhere quiet to read, or
            space to bring their own things. Pick a few that matter most and ask about them on each visit.
          </>
        ),
      },
      {
        question: "Have you thought about their daily routine, social preferences, and any cultural, religious, or language needs?",
        answer: (
          <>
            Think about how they like to spend their day, when they get up, what they enjoy, and whether they like
            company or quiet. Ask homes about activities, mealtimes, religious services, and any language, food or
            cultural needs, and whether they can be met.
          </>
        ),
      },
    ],
  },
  {
    title: "Apply for Fair Deal",
    questions: [
      {
        question: "Do you know about the Fair Deal scheme and whether you qualify?",
        answer: (
          <>
            Fair Deal is the government scheme that helps pay for nursing home care. You pay a contribution based on
            your income and what you own, and the State pays the rest. Anyone who ordinarily lives in Ireland and is
            assessed as needing long-term nursing home care can apply.{" "}
            <Link href="/guides/fair-deal#who-can-apply">Who can apply →</Link>
          </>
        ),
      },
      {
        question: "Do you know what the application process involves and how long it takes?",
        answer: (
          <>
            You send one form to your local Nursing Homes Support Office, and the HSE then carries out the Care Needs
            Assessment and the Fair Deal Assessment of your income and assets. It can take some time, so apply early:
            Fair Deal is only paid from the date your application is approved, not from when the person moves in.{" "}
            <Link href="/guides/fair-deal#how-to-apply">The steps to apply →</Link>
          </>
        ),
      },
      {
        question: "Has the HSE's Care Needs Assessment been done, or do you know how to get one?",
        answer: (
          <>
            The Care Needs Assessment checks whether someone needs long-term nursing home care. If you apply for Fair
            Deal, the HSE arranges it for you, with a visit from a healthcare professional such as a public health
            nurse. If the person is in hospital, ask their social worker or care team.{" "}
            <Link href="/guides/fair-deal#how-to-apply">How to apply for Fair Deal →</Link>
          </>
        ),
      },
      {
        question: "Do you know what level of care is needed, whether that is personal care, nursing care, or specialist dementia care?",
        answer: (
          <>
            The Care Needs Assessment, the person&apos;s GP and their care team are the best guides. Some people mainly
            need help with washing, dressing and meals; others need nursing care, such as for wounds or medication.
            Someone living with dementia may be best in a home with a dedicated dementia unit, so ask each home what it
            can offer.
          </>
        ),
      },
    ],
  },
  {
    title: "Fair Deal Assessment",
    questions: [
      {
        question: "Do you know what the HSE will look at to work out what you pay, and what documents to send?",
        answer: (
          <>
            The HSE looks at your income and what you own to work out your weekly contribution, and pays the rest of
            the nursing home&apos;s fee. You send documents with your form, such as bank statements for the last 6 months,
            a valuation of any property from a registered auctioneer or valuer, and your latest Notice of Assessment
            from Revenue.{" "}
            <Link href="/guides/fair-deal#how-to-apply">How to apply →</Link>
          </>
        ),
      },
      {
        question: "Do you know roughly how your weekly contribution is worked out?",
        answer: (
          <>
            You pay 80% of your assessable income and 7.5% a year of the value of your assets, but the first €36,000
            of your assets (€72,000 for a couple) isn&apos;t counted. You always keep at least 20% of your income, or
            20% of the maximum State Pension (Non-Contributory) if that is more, and nobody pays more than the actual
            cost of their care.{" "}
            <Link href="/guides/fair-deal#how-much-will-you-pay">How much you will pay →</Link>
          </>
        ),
      },
    ],
  },
  {
    title: "Search, compare and visit homes",
    short: "Search, compare and visit",
    questions: [
      {
        question: "Do you know what HIQA is and how to read an inspection report?",
        answer: (
          <>
            HIQA, the Health Information and Quality Authority, is the independent body that registers and inspects
            nursing homes in Ireland and publishes a report after each inspection. ClearCare brings a home&apos;s
            reports together in one record, where we have them.{" "}
            <Link href="/guides/reading-inspection-reports">How to read a report and use what it found →</Link>
          </>
        ),
      },
      {
        question: "Do you know what questions to ask when you visit a home?",
        answer: (
          <>
            Read the home&apos;s latest inspection report first, and ask about anything it found. Then ask about staff
            and how long they stay, a typical day, activities, food, visiting, and how the home handles a concern or
            complaint. Visit more than once if you can, at different times of day.
          </>
        ),
      },
      {
        question: "Do you know whether their care needs are likely to change, and have you thought about a home that can grow with them?",
        answer: (
          <>
            Needs often grow over time, and moving homes later can be unsettling. Ask the person&apos;s doctor what to
            expect, and ask each home whether it can keep caring for someone as their needs increase, including at
            the end of life.
          </>
        ),
      },
    ],
  },
  {
    title: "Read and sign the contract",
    questions: [
      {
        question: "Do you know what to look for in a contract before signing?",
        answer: (
          <>
            {/* The 2013 care and welfare regulations (S.I. 415/2013): a contract agreed with each resident on
                admission, with the services and the fees for them. Notice and leaving are in HIQA's
                National Standards. */}
            The home must agree a written contract with the person when they move in, setting out the services and
            the fees. Check the weekly fee, what it includes, what extra charges there are, what happens if fees
            change or they need to leave, and how to make a complaint. The CCPC&apos;s
            guide,{" "}
            <a href="https://www.ccpc.ie/manage-your-money/planning-for-the-future/how-to-plan-for-the-future/moving-into-a-nursing-home">Moving into a nursing home</a>, explains
            your rights.
          </>
        ),
      },
      {
        question: "Do you understand what costs Fair Deal does not cover?",
        answer: (
          <>
            Fair Deal covers standard care, but not extras such as hairdressing, some therapies, outings charged by the
            home, personal items, or respite. Ask each home for a written list of its extra charges before you
            decide.{" "}
            <Link href="/guides/fair-deal#what-does-fair-deal-cover">What Fair Deal covers →</Link>
          </>
        ),
      },
    ],
  },
  {
    title: "Move in",
    questions: [
      {
        question: "Do you know how the home will plan their care once they move in?",
        answer: (
          <>
            {/* The 2013 care and welfare regulations (S.I. 415/2013): a care plan prepared after consultation
                with the resident and, where appropriate, their family (Individual assessment and care plan). */}
            The home writes a care plan with your loved one, and the family if they wish, based on an assessment of
            their needs and wishes, and reviews it as their needs change. Ask how you can be involved.
          </>
        ),
      },
      {
        question: "Have you asked what they can bring from home, such as furniture, photos and keepsakes?",
        answer: (
          <>
            Familiar things can help a room feel like home. Ask how much space there is, whether they can bring a
            favourite chair or other furniture, and whether anything, such as electrical items, needs to be checked
            first.
          </>
        ),
      },
      {
        question: "Have you asked whether they can decorate their room?",
        answer: (
          <>
            Ask whether they can put up pictures, bring their own bedding or a few plants, and how much they can
            change if they share a room.
          </>
        ),
      },
      {
        question: "Have you planned how and when family and friends will visit?",
        answer: (
          <>
            Ask the home about its visiting arrangements, any times kept free for meals or care, and whether visitors
            can join them for a meal or take them out. Agreeing who visits when, as a family, can help the first weeks
            feel less lonely and spreads the visits out.
          </>
        ),
      },
      {
        question: "Do you know who to talk to if you have a concern once they have moved in?",
        answer: (
          <>
            Every home must have a complaints procedure. Ask who to speak to day to day, and who deals with
            complaints if a concern isn&apos;t sorted out.
          </>
        ),
      },
    ],
  },
];

// The outside sources the answers link to: the Decision Support Service, on a person's right to be
// helped to decide, and the CCPC's guide to moving in. Listed in a folded References (CCARE-299).
const REFS = pageReferences(["dssHome", "ccpcMovingIn"]);

export default function LongTermCareChecklistGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* A note to take care, marked by an "i" in a light amber box, as the family guide's note. As
          wide as its words and no wider, so it is one line from tablet width; a div, as a paragraph
          is held to 80 characters in the adult-centred design and would wrap. */}
      <div className="flex w-fit items-start gap-3 rounded-lg border border-on-tint-gold/30 bg-tint-gold p-4 text-ink">
        <Icon name="info" className="mt-0.5 size-5 shrink-0 text-on-tint-gold" />
        <span>
          <span className="sr-only">Note: </span>
          Every family&apos;s situation is different, so check anything important with the HSE, your GP or the home.
        </span>
      </div>

      {/* The steps with a tracker that stays in view as they scroll, as in The Process for Getting
          Long-Term Care (CCARE-325), in the same colours: beside them from desktop width, a bar under
          the header above them on smaller screens until they end. One step to a row, so the one
          being read is always clear. */}
      <div className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <div className="print:hidden sticky top-(--header-offset) z-10 -mx-4 min-w-0 border-b border-line bg-page/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8 lg:top-[calc(var(--header-offset)+1.5rem)] lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <StepTracker
            items={STAGES.map((stage, index) => ({ id: stepId(index + 1), title: stage.short ?? stage.title }))}
            label="Where you are in the steps"
          />
        </div>
        <div className="flex flex-col gap-4">
        {/* Printable (CCARE-325): on paper, each step's questions with their boxes, ticked or not, and
            the answers open, under the guide's title and the day it was printed. */}
        <ChecklistIntro printLabel="Print checklist" />
        <PrintedOn />
        <ol className="flex flex-col gap-4">
        {STAGES.map((stage, index) => {
          return (
            // scroll-mt keeps the card's heading clear of the top of the window, and of the tracker's
            // bar on smaller screens, when jumped to. A soft fade of the step's colour from its corner,
            // as the step cards of The Process for Getting Long-Term Care; plain in the adult-centred
            // design.
            <li
              key={stage.title}
              id={stepId(index + 1)}
              style={stepColour(index + 1)}
              className="flex scroll-mt-[calc(var(--header-offset)+6rem)] flex-col gap-4 rounded-2xl border border-line print:bg-none print:bg-white bg-linear-to-br from-(--step)/8 to-surface to-40% p-5 shadow-sm md:p-6 lg:scroll-mt-[calc(var(--header-offset)+1.5rem)] adult:bg-none adult:bg-surface adult:shadow-none"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {/* Its number in the step's colour, as in The Process for Getting Long-Term Care. */}
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-(--step) font-heading text-lg font-semibold text-on-step shadow-md md:size-12 md:text-xl adult:shadow-none"
                >
                  {index + 1}
                </span>
                <h2 className="font-heading text-xl font-semibold text-(--step) md:text-2xl">
                  <span className="sr-only">Step {index + 1}: </span>
                  {stage.title}
                </h2>
                <StageProgress questions={stage.questions.map(({ question }) => question)} />
              </div>
              <ul className="divide-y divide-line-soft rounded-lg border border-line-soft">
                {stage.questions.map(({ question, answer }) => (
                  // A box to tick beside each question, outside the part that opens, so ticking it
                  // doesn't open it too. A ticked question's words turn muted.
                  <li key={question} className="group/q flex items-start pl-1 print:break-inside-avoid">
                    <ChecklistBox question={question} />
                    {/* "Show" or "Hide" as well as the arrow, as in the inspection report guide, so it is
                        clear each question opens. */}
                    <details className="group min-w-0 flex-1">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-3 pr-4 pl-1 group-has-[input:checked]/q:text-ink-muted [&::-webkit-details-marker]:hidden">
                        {question}
                        <ShowHide className="mt-0.5 print:hidden" />
                      </summary>
                      <div className="pr-4 pb-3 pl-1 text-sm text-ink-muted">
                        {answer ?? <Placeholder>Answer coming soon</Placeholder>}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
        </ol>
        </div>
      </div>

      {/* The outside sources the answers link to, in full, folded (CCARE-299). */}
      <References references={REFS.list} />

      <GuideEnding current={guide} />
    </>
  );
}
