import Link from "next/link";
import type { ReactNode } from "react";
import { actionLinkClass } from "@/components/ui/classes";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { SectionAccordion } from "@/components/guides/section-accordion";
import { sectionScrollMargin, StepNumber } from "@/components/guides/step-number";
import { getGuide } from "@/lib/guides";
import { OrganisationIcon, type OrganisationKind } from "@/components/ui/organisation-icon";
import { Icon } from "@/components/ui/icons";
import { ShowHide } from "@/components/ui/chevron";
import { Cite, References } from "@/components/ui/references";
import { pageReferences } from "@/lib/references";

const guide = getGuide("fair-deal");

export const metadata = guideMetadata(guide);

// Text from Research/fair-deal-guide.md (CCARE-86, PR #47), checked against the HSE's pages and
// the current application form, with the same corrections made in both (CCARE-129).
//
// Checked again on 12 Nov 2026 (CCARE-233), against the HSE's Fair Deal pages and the form below:
// - The form moved: the address it had answers 404. The page numbers cited here still hold in the
//   one the HSE links to now (40 pages).
// - The loan is repaid within 18 months of a death on or after 5 September 2026, 12 months before,
//   and the form now says 18 months too.
// - The rates, the disregards, the 3-year cap, the appeal and re-application times, HSE Live's
//   number and hours, and every link were as written here.
// - The State Pension (Contributory) is 299.30 a week through 2026 and 309.30 from January 2027
//   (Budget 2027, on gov.ie). The first example gives both years. The worked examples keep the
//   2026 rate: move them to the 2027 one, and drop the 2026 figure, in January 2027.
//
// The nursing home loan, checked again on 30 Nov 2026 (CCARE-325), against the HSE's loan, financial
// assessment and 3-year cap pages and the form (pp. 26-29): the deadlines, the CPI, interest, deferral
// and the cap are as written. Neither says who the contribution is paid to without the loan: that
// comes from Citizens Information's Fair Deal page (private homes are paid directly; public and
// voluntary homes through the HSE). No daily interest rate is given, as Revenue's published figure
// dates from 2023.

// Shown at the foot of the guide, so readers can see how current it is: the rules change, as the loan's
// did on 5 September 2026. Update it whenever the guide is checked or changed.
const LAST_UPDATED = { iso: "2026-11-30", label: "30 November 2026" };

const HSE_OFFICES = "https://www2.hse.ie/services/schemes-allowances/fair-deal-scheme/contact/";

// Every source the guide cites, listed once in its numbered References (CCARE-299). In the text each
// citation is the source's number, raised, with the page where it rests on one, as in the other guides
// (CCARE-325); the list gives each in full. The organisations under "Who to contact" are where to get help, not sources, so they are
// left out.
const REFS = pageReferences([
  "hseNhss",
  "hseApplicationForm",
  "hseFinancialAssessment",
  "hseThreeYearCap",
  "hseNursingHomeLoan",
  "hseCareNeeds",
  "hseFindingAHome",
  "cagSpecialReport110",
  "dailWrittenAnswer2024",
  "budget2026",
  "budget2027",
  "nhiChargesGuide",
  "ciPublicHealthServices",
  "ciFairDeal",
  "dssBecomingRepresentative",
]);

// Each section's description is what its header says while closed, so the guide can be scanned
// without opening anything. Keep it to what the section itself says.
const SECTIONS = [
  {
    id: "what-is-fair-deal",
    title: "What is Fair Deal?",
    description: "The scheme in brief: you pay what you can afford, and the HSE pays the rest.",
  },
  {
    id: "who-can-apply",
    title: "Who Can Apply?",
    description: "Anyone who ordinarily lives in Ireland and needs full-time nursing home care.",
  },
  {
    id: "what-does-fair-deal-cover",
    title: "What Does Fair Deal Cover?",
    description: "What the scheme pays for, and the extras you pay for yourself.",
  },
  {
    id: "how-much-will-you-pay",
    title: "How Much Will You Pay?",
    description: "How the financial assessment works out your contribution, with worked examples.",
  },
  {
    id: "three-year-cap",
    title: "The 3-Year Cap: Protecting Your Family Home",
    description: "How your home is counted, and why that stops after three years in care.",
  },
  {
    id: "nursing-home-loan",
    title: "The Nursing Home Loan",
    description: "An optional loan for the part of your contribution linked to your home.",
  },
  {
    id: "how-to-apply",
    title: "How to Apply: Step by Step",
    description: "From getting the form to approval. Funding starts from approval, so apply early.",
  },
  {
    id: "contacts",
    title: "Useful Contacts and Where to Get Help",
    description: "Who can answer your questions and help with the forms.",
  },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

// As the scheme defines care: bed and board, nursing and personal care, laundry, and basic aids and
// appliances for daily living.
const COVERED = [
  "Your room and bed",
  "All your meals",
  "Laundry",
  "The nursing and personal care you need",
  "Basic aids and appliances for everyday living",
];

const CONTACTS: { who: string; kind: OrganisationKind; what: string; link?: { href: string; label: string }; phone?: string; note?: string }[] = [
  {
    who: "HSE Nursing Homes Support Scheme",
    kind: "public-body",
    what: "Applications, financial assessments, the nursing home loan",
    link: { href: "https://www.hse.ie/nhss/", label: "hse.ie/nhss" },
  },
  {
    who: "Your local Nursing Homes Support Office",
    kind: "public-body",
    what: "Starting your application, collecting forms",
    link: { href: HSE_OFFICES, label: "Find your local office on hse.ie" },
  },
  {
    who: "HSE Live",
    kind: "public-body",
    what: "Help with the application form and general Fair Deal questions",
    phone: "1800 700 700",
    note: "Free. Monday to Friday 8am to 8pm, Saturday 9am to 5pm",
  },
  {
    who: "Citizens Information",
    kind: "public-body",
    what: "Free, independent advice on Fair Deal",
    link: { href: "https://www.citizensinformation.ie", label: "citizensinformation.ie" },
    phone: "0818 07 4000",
  },
  {
    who: "ALONE",
    kind: "charity",
    what: "Free support and advocacy for older people",
    link: { href: "https://alone.ie", label: "alone.ie" },
    phone: "0818 222 024",
  },
  {
    who: "A solicitor",
    kind: "legal",
    what: "Advice on the nursing home loan, Power of Attorney, and estate planning",
    link: { href: "https://www.lawsociety.ie", label: "lawsociety.ie" },
  },
];

export default function FairDealGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* The whole scheme in a sentence, before the detail, in the light amber note with an "i" that
          the other guides use (CCARE-325). No wider than a comfortable line, so the eye doesn't travel
          the page's whole width to read it; as wide as its words where they are fewer. */}
      <div className="flex w-fit max-w-3xl items-start gap-3 rounded-lg border border-on-tint-gold/30 bg-tint-gold p-4 text-ink md:text-lg">
        <Icon name="info" className="mt-1 size-5 shrink-0 text-on-tint-gold" />
        <span>
          <strong>Fair Deal</strong> is the Irish government&apos;s scheme to help pay for long-term nursing home care.{" "}
          <strong>You pay what you can afford. The State (HSE) pays the rest.</strong>
        </span>
      </div>

      {/* The calculator in view as the guide opens, not only inside How Much Will You Pay? (CCARE-237). */}
      <section
        aria-labelledby="calculator-card-h"
        className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between md:p-6"
      >
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-blue text-on-tint-blue">
            <Icon name="cost" className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 id="calculator-card-h" className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
              Fair Deal Calculator
            </h2>
            <p className="text-ink-muted">
              Get a rough weekly figure from income, savings and property. A guide only: the HSE sets the real amount.
            </p>
          </div>
        </div>
        <Link href="/guides/fair-deal/calculator" className={`${actionLinkClass} shrink-0`}>
          Estimate your contribution <span aria-hidden>→</span>
        </Link>
      </section>

      {/* The eight sections as an accordion, closed to begin with and one open at a time: their
          headers are the contents, so the whole guide fits on a screen and each part is one tap
          away (CCARE-146). */}
      <div className="flex flex-col gap-3">
        <SectionAccordion />

        <GuideSection id="what-is-fair-deal">
          <p>
            <strong>You pay what you can reasonably afford, and the State (HSE) pays the rest.</strong> Your contribution
            is worked out by looking at your income and your savings or property. If the nursing home costs more than your
            contribution, the HSE makes up the difference.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Figure value="23,500" label="people supported by Fair Deal (November 2024)" />
            <p>
              Fair Deal supports about 23,500 people, according to the Minister of State at the Department of Health in
              November 2024<Cite reference={REFS.dailWrittenAnswer2024} />. It works for care in any nursing home approved for Fair Deal: public, voluntary (charitable), or a
              private home on the HSE&apos;s approved list<Cite reference={REFS.hseFindingAHome} />.
            </p>
          </div>
        </GuideSection>

        <GuideSection id="who-can-apply">
          <p>
            Anyone who lives in Ireland and needs long-term nursing home care can apply. There is no minimum age, though
            the scheme is most commonly used by older adults. You must meet two conditions:
          </p>
          <ol className="grid gap-3 md:grid-cols-2">
            <ListCard>
              <strong>You must ordinarily live in Ireland.</strong> This means you have been living in Ireland for at least
              one year, or you intend to live here for at least one year<Cite reference={REFS.ciPublicHealthServices} />.
            </ListCard>
            <ListCard>
              <strong>You must genuinely need full-time nursing home care.</strong> This is checked through a care needs
              assessment (explained in the application steps below).
            </ListCard>
          </ol>
          <p>
            There is no income or savings threshold that stops you from applying. Whether you are well-off or have very
            little, you can use Fair Deal. The difference is how much you are asked to contribute.
          </p>
        </GuideSection>

        <GuideSection id="what-does-fair-deal-cover">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <h3 className="font-semibold md:text-lg">Covered</h3>
              <p>Main costs such as:</p>
              <ul className="flex flex-col gap-2">
                {COVERED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Mark kind="yes" small />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <h3 className="font-semibold md:text-lg">Not Covered</h3>
              <p>Extras beyond standard care such as:</p>
              <ul className="flex flex-col gap-2">
                <NotCovered>Hairdressing</NotCovered>
                <NotCovered>
                  Therapies such as physiotherapy or occupational therapy<Cite reference={REFS.cagSpecialReport110} />
                </NotCovered>
                <NotCovered>Social activities or outings charged by the home</NotCovered>
                <NotCovered>Personal items such as clothing, toiletries, or newspapers</NotCovered>
                <NotCovered>Short-term care like respite stays or day care</NotCovered>
              </ul>
            </div>
          </div>
          <p>
            Always ask the nursing home to give you a written list of what extra charges may apply. These will be set out
            in your contract with them<Cite reference={REFS.nhiChargesGuide} />.
          </p>
        </GuideSection>

        <GuideSection id="how-much-will-you-pay">
          <p>
            The HSE works out how much you pay through a <strong>financial assessment</strong> of your{" "}
            <strong>assessable income</strong><Cite reference={REFS.hseApplicationForm} at="p. 24" /> and
            what you own.
          </p>

          <h3 className="font-heading text-lg font-semibold md:text-xl">Your income</h3>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            {/* No minimum width: on a phone the two columns wrap, rather than the table widening the page. */}
            <table className="w-full text-left">
              <thead className="bg-surface-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Situation</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Rate assessed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                <tr>
                  <td className="px-4 py-3 align-top">Single person</td>
                  <td className="px-4 py-3 align-top font-semibold">80% of weekly income</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 align-top">Couple (combined income)</td>
                  {/* The same weight as the single rate above it: semibold, not <strong>'s heavier bold. */}
                  <td className="px-4 py-3 align-top font-semibold">40% of the couple&apos;s combined weekly income</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 align-top">
                    Rental income from your family home (if rented while you are in care)
                  </td>
                  <td className="px-4 py-3 align-top">
                    {/* Semibold, as the rates above it. */}
                    <span className="font-semibold">You can apply to have it made exempt entirely</span>
                    <Cite reference={REFS.hseFinancialAssessment} />. If you don&apos;t, it is counted with your other income: 80% for a single person, 40% for a couple.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-ink-muted">
            For example: if you receive the State Pension (Contributory) of €299.30 per week in 2026
            <Cite reference={REFS.budget2026} />, about €239 of it goes toward your nursing home cost (
            <Calc>80% of €299.30</Calc>). From January 2027 the pension is €309.30 per week
            <Cite reference={REFS.budget2027} />, so that becomes about €247 (<Calc>80% of €309.30</Calc>). The worked
            examples below use the 2026 rate.
          </p>

          {/* What counts, what doesn't, and how much of the rest goes toward the contribution, a point each
              (CCARE-325), then an example in the same form as the pension one above. */}
          <h3 className="font-heading text-lg font-semibold md:text-xl">Your savings, assets and the disregard</h3>
          <p>The HSE also looks at what you own, but not all of it counts:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>What counts as an asset:</strong> cash savings, investments, and things such as property, land and
              business interests, whether in Ireland or abroad
              <Cite reference={REFS.hseApplicationForm} at="p. 21" />.
            </li>
            <li>
              <strong>The disregard:</strong> the first €36,000 of what you own (€72,000 for a couple) is not counted at
              all.
            </li>
            <li>
              <strong>What is counted:</strong> 7.5% of the value of what you own above the disregard goes toward your
              contribution each year (3.75% if you are part of a couple).
            </li>
            <li>
              <strong>What else to declare:</strong> any gifts you made in the last 5 years
              <Cite reference={REFS.hseApplicationForm} at="pp. 7, 8, 22" /> and any loans or borrowings you still owe
              <Cite reference={REFS.hseApplicationForm} at="pp. 7–8" />, on the same form.
            </li>
          </ul>
          <p className="text-ink-muted">
            For example: a single person with €100,000 in savings has €64,000 above the disregard.{" "}
            <Calc>7.5% of €64,000</Calc> is €4,800 a year, or about €92 a week, on top of what they pay from their
            income.
          </p>

          <Callout title="Your contribution is the same at every nursing home" note>
            Once the HSE calculates your weekly contribution,{" "}
            <strong>
              that amount stays the same at any nursing home approved for Fair Deal (public, voluntary, or a private home
              on the HSE&apos;s approved list).
            </strong>{" "}
            The HSE pays the difference between your contribution and what the nursing home charges<Cite reference={REFS.hseFindingAHome} />.
          </Callout>

          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-lg font-semibold md:text-xl">Worked examples</h3>
            <Example number={1} title="Single person" description="Mary: a State Pension, some savings and no home of her own">
              <p>
                Mary is a widow. Her State Pension is €299.30 per week and she has €20,000 in savings (below the €36,000
                disregard). Mary does not own a home. She lives in rented accommodation, so no property is included in her
                assessment.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Income contribution: <Calc>80% of €299.30</Calc> is €239.44, about <strong>€239 per week</strong>
                </li>
                <li>Asset contribution: €0 (savings are below the disregard)</li>
              </ul>
              <Total>
                <strong>Mary pays about €239 per week.</strong> If her nursing home costs €1,200 per week, the HSE pays
                the remaining €961 or so.
              </Total>
            </Example>

            <Example number={2} title="Couple" description="Tom and Anne: two pensions, savings and a home Anne still lives in">
              <p>
                Tom and Anne are married and have a combined weekly income of €598.60 (two State Pensions of €299.30). Tom moves into a
                nursing home. They have €50,000 in savings between them (below the €72,000 couple disregard), and they
                jointly own their family home, worth €300,000. Anne continues to live there.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Income contribution: <Calc>40% of €598.60</Calc> is €239.44, about <strong>€239 per week</strong>
                </li>
                <li>
                  Asset contribution<Cite reference={REFS.hseFinancialAssessment} />:
                  <Steps>
                    <li>Savings and home together: €350,000</li>
                    <li>Above the €72,000 couple disregard: €278,000</li>
                    <li>3.75% of that each year: €10,425, about €200 per week, for up to 3 years</li>
                  </Steps>
                </li>
              </ul>
              <p>
                The disregard comes off their savings first, then the home. The rate is 3.75% because they are a couple,
                not because Anne still lives there. This amount can be deferred using the nursing home loan (see below)
                while Anne continues to live in the home, so Tom and Anne don&apos;t have to pay it week to week.
              </p>
              <Total>
                <strong>
                  Tom&apos;s weekly contribution is about €239, plus the €200 asset-related amount which can be deferred via
                  the nursing home loan.
                </strong>{" "}
                The HSE pays the rest of the nursing home cost above that.
              </Total>
              <p className="text-sm text-ink-muted">
                Note: 40% (not 80%) is used for the couple&apos;s combined income because the HSE assesses each
                person&apos;s share of the combined income at the single rate of 80%, which works out to 40% of the total<Cite reference={REFS.hseApplicationForm} at="p. 25" />.
                This also applies to couples who have been living together as partners for at least 3 years, not just
                married couples<Cite reference={REFS.hseApplicationForm} at="p. 25" />.
              </p>
            </Example>

            <Example number={3} title="Renting out the family home" description="Brigid: single, with a home she rents out while in care">
              <p>
                Brigid is single and owns her family home, worth €300,000. She moves into a nursing home and decides to
                rent it out for €800 per month (about €185 per week) rather than leave it empty. Her State Pension is
                €299.30 per week.
              </p>
              <p>
                Because Brigid is renting out her family home while in care, she can apply to have that rental income
                made exempt from the financial assessment entirely<Cite reference={REFS.hseFinancialAssessment} />. If
                she doesn&apos;t apply for the exemption, the rental income is instead treated as general income:
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Pension contribution: <Calc>80% of €299.30</Calc> is €239.44, about €239 per week
                </li>
                <li>
                  Rental income contribution (if not exempted): <Calc>80% of €185</Calc> is €148 per week, because Brigid is
                  a single person (a couple&apos;s income, including rental income, is assessed at 40% instead)
                </li>
                <li>
                  Home contribution, for up to three years under the 3-year cap (explained below):
                  <Steps>
                    <li>Her home&apos;s value above the €36,000 disregard: €264,000</li>
                    <li>7.5% of that each year: €19,800, about €381 per week</li>
                  </Steps>
                </li>
              </ul>
              <Total>
                <strong>
                  Without the rental exemption, Brigid pays about €768 per week: €239 from her pension, €148 from the
                  rent and €381 from her home.
                </strong>{" "}
                With the exemption, the rent isn&apos;t counted, so she pays about €620 per week. Either way, the €381
                from her home can be deferred using the nursing home loan.
              </Total>
            </Example>
          </div>
        </GuideSection>

        <GuideSection id="three-year-cap">
          {/* In points, each fact once, then the example on its own (CCARE-325). */}
          <p>
            Many families worry that going into a nursing home means losing the family home. The 3-year cap is the rule
            that limits this.
          </p>
          <h3 className="font-heading text-lg font-semibold md:text-xl">How it works</h3>
          <p>If you own your home, it counts as one of your assets, but only for your first three years in care:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>Each year:</strong> 7.5% of your home&apos;s value above the disregard goes toward your contribution
              (3.75% if you are part of a couple). The disregard comes off your savings first, so if you also have
              savings, less of it is left to come off the home.
            </li>
            <li>
              <strong>After three years:</strong> the home is no longer counted at all, however long you stay in the
              nursing home. This is the <strong>3-year cap</strong>.
            </li>
            <li>
              <strong>At most:</strong> 22.5% of the home&apos;s value for a single person (<Calc>7.5% a year</Calc> for 3 years),
              or 11.25% for a couple (<Calc>3.75% a year</Calc> for 3 years)<Cite reference={REFS.hseFinancialAssessment} />.
            </li>
          </ul>
          <div className="grid gap-4 sm:grid-cols-2">
            <Figure value="22.5%" label="most of the home's value counted for a single person: 7.5% a year for 3 years" />
            <Figure value="11.25%" label="most of the home's value counted for a couple: 3.75% a year for 3 years" />
          </div>
          <div className="text-ink-muted">
            <p>For example, a home worth €300,000 that is your only asset:</p>
            <Steps>
              <li>Its value above the €36,000 disregard: €264,000</li>
              <li>7.5% of that each year: €19,800, or about €381 a week, for three years</li>
              <li>For a couple with the same home and nothing else: about €164 a week</li>
            </Steps>
          </div>

          <h3 className="font-heading text-lg font-semibold md:text-xl">What about the family farm or business?</h3>
          <p>Since 2021, the 3-year cap can also apply to a family farm or business, if:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              a family successor, aged 18 or over, commits to running it (not necessarily owning it) for at least six
              years<Cite reference={REFS.hseApplicationForm} at="p. 32" />
            </li>
            <li>it was actively running for at least 3 of the last 5 years before you went into care</li>
            <li>the successor is appointed once you are already in care</li>
          </ul>
          <p>
            The HSE places a charge on the property. Selling a farm or business is treated differently from selling a
            home, so a solicitor or the HSE can advise you on your own case.
          </p>

          <h3 className="font-heading text-lg font-semibold md:text-xl">If you sell your home while in care</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>The cap still applies:</strong> the money from the sale is covered by it too, but the three years
              still count from when you went into care, not from the date of the sale
              <Cite reference={REFS.hseThreeYearCap} />.
            </li>
            <li>
              <strong>Tell the HSE within 10 working days:</strong> let your local Nursing Homes Support Office know when
              you sell your home or any other asset, whether or not you have the nursing home loan
              <Cite reference={REFS.hseFinancialAssessment} />.
            </li>
            <li>
              <strong>If you have the nursing home loan,</strong> it then has to be repaid (see the next section).
            </li>
          </ul>
        </GuideSection>

        <GuideSection id="nursing-home-loan">
          {/* In points, each fact once (CCARE-325). Checked against the HSE's loan page and the form on 30 Nov
              2026: where the money goes is set out first, as P2_10 asked whether it goes to the HSE or the
              nursing home (Evaluation/User/Phase_2/participant_10.md). */}
          <p>
            Some people cannot cover their full contribution from income alone, particularly if most of what they own is
            their home. In that case, Fair Deal has an optional <strong>nursing home loan</strong>, officially called
            Ancillary State Support<Cite reference={REFS.hseApplicationForm} at="p. 26" />.
          </p>

          <h3 className="font-heading text-lg font-semibold md:text-xl">Two ways to pay the part based on your home</h3>
          <p>
            Part of your weekly contribution is worked out from your home or other property in the State (see the 3-year
            cap above). You can pay that part in one of two ways:
          </p>
          <ul className="grid gap-3 md:grid-cols-2">
            <ListCard>
              {/* Who it is paid to: Citizens Information's Fair Deal page, "Payment of your contribution"; the
                  HSE's pages and the form don't say (CCARE-325). */}
              <strong>Pay it yourself.</strong> You pay it each week with the rest of your contribution: to the nursing
              home if it is private, or to the HSE if it is public or voluntary<Cite reference={REFS.ciFairDeal} />.
              There is nothing to repay after you leave care or after your death.
            </ListCard>
            <ListCard>
              <strong>Take the nursing home loan.</strong> The State pays this part of your contribution while you&apos;re
              in care. It is repaid afterwards to the Revenue Commissioners, not to the HSE or the nursing home
              <Cite reference={REFS.hseApplicationForm} at="p. 27" />.
            </ListCard>
          </ul>
          <p>
            Either way, <strong>your home is not handed over</strong>. With the loan, the HSE registers a charge on it,
            which works like a mortgage, until the loan is repaid<Cite reference={REFS.hseApplicationForm} at="p. 26" />.
          </p>

          <h3 className="font-heading text-lg font-semibold md:text-xl">When it is repaid</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>While you are in care:</strong> nothing is repaid, though you can choose to repay it early at any
              time.
            </li>
            <li>
              <strong>If the property is sold or transferred while you are in care:</strong> tell your local Nursing Homes
              Support Office within 10 working days. The loan is due within 6 months of the sale or transfer.
            </li>
            <li>
              <strong>After your death:</strong> within 18 months if the death is on or after 5 September 2026, or within
              12 months if it was before that date
              <Cite reference={REFS.hseNursingHomeLoan} />
              {/* A semicolon between, as the second has a page: "12, 7, p. 27" would read as one. */}
              <sup>; </sup>
              <Cite reference={REFS.hseApplicationForm} at="p. 27" />. It is usually repaid from the estate, by the
              person dealing with it.
            </li>
            <li>
              <strong>Straight away</strong> if you or your spouse or partner declare bankruptcy, or if the application had
              false information<Cite reference={REFS.hseApplicationForm} at="p. 27" />.
            </li>
          </ul>

          <h3 className="font-heading text-lg font-semibold md:text-xl">How much is repaid</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>Adjusted for inflation:</strong> the amount owed goes up or down with the Consumer Price Index (CPI)
              until the day it is repaid<Cite reference={REFS.hseNursingHomeLoan} />.
            </li>
            <li>
              {/* No daily rate: Revenue's published figure dates from 2023 (CCARE-325). */}
              <strong>Interest only if it is late:</strong> if the deadline is missed, interest is charged from the date of
              death, or from 6 months after a sale<Cite reference={REFS.hseNursingHomeLoan} />.
            </li>
            <li>
              <strong>The 3-year cap applies</strong> to the loan on your family home, the money if you sell it, or a farm
              or business with an approved successor<Cite reference={REFS.hseApplicationForm} at="p. 30" />: 7.5% of
              the home&apos;s value a year, for at most 3 years, so 22.5% in all, or 11.25% for a couple. As the amount
              follows the CPI, what is repaid can be slightly more. A loan on any other land or property has no cap and
              keeps building for as long as you are in care.
            </li>
          </ul>

          <Callout title="This is not a commercial bank loan" note>
            There are no regular repayments while you are in care, and no interest unless it is repaid late. It is repaid
            to the Revenue Commissioners, not to a bank.
          </Callout>

          <h3 className="font-heading text-lg font-semibold md:text-xl">Key things to know</h3>
          <ul className="flex flex-col gap-3">
            <Tick>
              <strong>It is completely optional.</strong> You can pay that part of your contribution yourself instead.
            </Tick>
            <Tick>
              <strong>Apply for it with Fair Deal if you can.</strong> You can also apply later, once you are in a nursing
              home<Cite reference={REFS.hseApplicationForm} at="p. 26" />, but a loan applied for later is only paid from
              its own approval date, and approval can take several months
              <Cite reference={REFS.hseApplicationForm} at="p. 3" />.
            </Tick>
            <Tick>
              <strong>Repaying can be put off (deferred)</strong> only if the loan is on your main home, and only for
              someone who still lives there: your spouse or partner, or a &ldquo;connected person&rdquo;, such as a carer
              who looked after you before you went into care, or your child under 21
              <Cite reference={REFS.hseApplicationForm} at="p. 28" />. A connected person must have no other home and no
              interest in any other property, and must have lived there for at least 3 years before the loan was applied
              for<Cite reference={REFS.hseApplicationForm} at="p. 29" />. It isn&apos;t automatic: they apply to the
              National Nursing Homes Support Office, and the amount keeps following the CPI while it is deferred
              <Cite reference={REFS.hseNursingHomeLoan} />.
            </Tick>
          </ul>
        </GuideSection>

        <GuideSection id="how-to-apply">
          <Callout title="Funding cannot be backdated" note>
            Start the application as early as you can. It is only paid from the date your application is approved, not
            from when you moved in.
          </Callout>
          {/* Numbered, as these are steps to take in order (CCARE-325), each with its heading and the
              detail in short points. */}
          <ol className="flex flex-col gap-3">
            <ApplyStep number={1} title="Get the application form">
              <p>
                Download it from <Source href="https://www.hse.ie/nhss/">hse.ie/nhss</Source>, in Irish or English, or
                collect it from your{" "}
                {/* Straight to the Support Services page's county finder (CCARE-258). */}
                <Link href="/support-services#offices">local Nursing Homes Support Office</Link>.
              </p>
            </ApplyStep>
            <ApplyStep number={2} title="Send it to your local Nursing Homes Support Office">
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>You can fill it in yourself, or with help from a family member, solicitor or social worker.</li>
                <li>
                  <strong>Someone can apply for you:</strong> your spouse or partner, a child or step-child aged 18 or
                  over, a registered doctor, nurse or social worker, someone with a Registered Enduring Power of Attorney,
                  or a Decision-Making Representative appointed by the Circuit Court
                  <Cite reference={REFS.dssBecomingRepresentative} />.
                </li>
                <li>
                  <strong>The nursing home loan</strong> (see above) is asked for on the same form, if you want it. It is
                  optional and not automatic.
                </li>
              </ul>
            </ApplyStep>
            <ApplyStep number={3} title="Care needs assessment">
              <p>
                {/* Who does it in plain words, as P2_10 asked whether it must be someone the HSE sends (CCARE-325):
                    the HSE's page and Citizens Information's, checked on 30 Nov 2026. */}
                Once the HSE has your form, it contacts you to arrange a visit to see whether you need long-term nursing
                home care<Cite reference={REFS.hseCareNeeds} />. <strong>Only a healthcare professional sent by the HSE
                can do this assessment</strong>, such as a public health nurse<Cite reference={REFS.ciFairDeal} />. The
                visit can be at home or in hospital.
              </p>
            </ApplyStep>
            <ApplyStep number={4} title="Financial assessment">
              <p>
                The HSE looks at your income and what you own to work out your weekly contribution. You will need things
                like bank statements, details of any property you own, and your most recent tax notice from Revenue.
              </p>
            </ApplyStep>
            <ApplyStep number={5} title="Approval, and choosing a home">
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>
                  <strong>Start looking early:</strong> you can shortlist and visit homes once your form is sent, without
                  waiting for approval.
                </li>
                <li>
                  <strong>If you are approved,</strong> you are told your weekly contribution.
                </li>
                <li>
                  <strong>Choose any home approved for Fair Deal:</strong> public, voluntary, or a private home on the
                  HSE&apos;s approved list. Your contribution is the same whichever you pick.
                </li>
                <li>
                  <strong>Contact your preferred home soon,</strong> as there can be waiting lists
                  <Cite reference={REFS.hseFindingAHome} />.
                </li>
              </ul>
            </ApplyStep>
          </ol>
          <Callout title="Important" note>
            If you move into a nursing home before your Fair Deal is approved, you or your family will need to cover the
            full cost in the meantime. Fair Deal will not cover any costs from before your approval date.
          </Callout>
        </GuideSection>

        <GuideSection id="contacts">
          {/* Every row as tall as the tallest card (auto-rows-fr), not only the cards in one row, so all
              the cards are one height; the links and numbers sit at each card's foot (mt-auto). */}
          <ul className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONTACTS.map((contact) => (
              <li key={contact.who} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5">
                <h3 className="flex items-center gap-3 font-semibold md:text-lg">
                  <OrganisationIcon kind={contact.kind} size="large" />
                  {contact.who}
                </h3>
                <p className="text-ink-muted">{contact.what}</p>
                <div className="mt-auto flex flex-col gap-1 pt-1">
                  {contact.link && <Source href={contact.link.href}>{contact.link.label}</Source>}
                  {/* A tap-to-call link, for phones. */}
                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone.replaceAll(" ", "")}`}
                      className="inline-flex w-fit items-center gap-1.5 font-semibold tap-target"
                    >
                      <Icon name="phone" />
                      Call {contact.phone}
                    </a>
                  )}
                  {contact.note && <span className="text-sm text-ink-muted">{contact.note}</span>}
                </div>
              </li>
            ))}
          </ul>
        </GuideSection>

      </div>

      {/* The things to remember, as a section of their own after the guide's sections (CCARE-325),
          rather than a column beside them: across the page's width, two or three to a row. */}
      <section aria-labelledby="remember-h" className="flex flex-col gap-4 rounded-lg bg-band p-5 md:p-6 adult:border adult:border-line">
        <h2 id="remember-h" className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
          Key things to remember
        </h2>
        {/* Each row as tall as its own longest card, so the cards in a row match without the shorter row
            being stretched to the longer one's height. Keep the points about the same length. */}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <RememberCard>
            Apply <strong>as early as possible</strong>. Funding only starts from the date of approval.
          </RememberCard>
          {/* What the financial assessment asks for, as How to Apply and Your savings, assets and the
              disregard say (CCARE-325). */}
          <RememberCard>
            <strong>Gather your paperwork early</strong>: bank statements, details of your savings, assets and property,
            and your latest tax notice.
          </RememberCard>
          <RememberCard>
            You are free to choose <strong>any nursing home approved for Fair Deal</strong>. Your contribution does not
            change based on which one you pick.
          </RememberCard>
          <RememberCard>
            The <strong>family home is protected</strong> after three years in care.
          </RememberCard>
          <RememberCard>
            The <strong>nursing home loan is optional</strong> and is not a commercial bank loan.
          </RememberCard>
          <RememberCard>
            If you need help filling in the forms, Citizens Information, ALONE, or a solicitor can all assist you.
          </RememberCard>
        </ul>
      </section>

      <div className="flex flex-col gap-3">
        {/* After the things to remember, where a reader finishing the guide will see it. */}
        <p className="text-sm text-ink-muted">
          Fair Deal rules can change. Check <Source href="https://www.hse.ie/nhss/">hse.ie/nhss</Source> or call
          Citizens Information on{" "}
          <a href="tel:0818074000" className="tap-target">
            0818 07 4000
          </a>{" "}
          before making any decisions. Last updated <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.label}</time>.
        </p>

        {/* Every source cited above, in full, folded under the guide's last words (CCARE-299). */}
        <References references={REFS.list} />
      </div>

      <GuideEnding current={guide} />
    </>
  );
}

// One section of the guide, as a card that opens: its header has the title and what the section
// covers, with Show/Hide on the right, like the worked examples. No number (CCARE-325): the titles
// say what each is. The shared name makes the browser close the open section when another opens;
// the worked examples inside have none, so any number of them can be open. The id is the target of
// links into the guide, which SectionAccordion opens; scroll-mt keeps the header clear of the top
// of the window. "group/section", not "group", so the worked examples keep their own Show/Hide.
function GuideSection({ id, children }: { id: SectionId; children: ReactNode }) {
  const { title, description } = SECTIONS.find((section) => section.id === id)!;
  return (
    <details
      id={id}
      name="fair-deal-sections"
      className={`${sectionScrollMargin} group/section rounded-lg border border-line bg-surface open:border-primary`}
    >
      {/* A summary may hold a heading but no wrapping block, so its parts are its own grid items:
          the heading and description, and Show/Hide on the right. */}
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 p-4 md:p-5 [&::-webkit-details-marker]:hidden">
        <h2 className="col-start-1 font-heading text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
        <span className="col-start-1 text-ink-muted">{description}</span>
        <ShowHide group="section" className="col-start-2 row-span-2 row-start-1 print:hidden" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-line-soft px-4 pb-6 pt-4 leading-relaxed md:px-6">
        {children}
      </div>
    </details>
  );
}

// A link to a source, opening on its own site.
function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

// A number worth remembering, set large, on a card that shows on a tinted section or a plain one.
function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex shrink-0 flex-col gap-1 rounded-lg border border-line bg-surface px-5 py-4 sm:min-w-56">
      <span className="font-heading text-4xl font-semibold text-primary md:text-4xl">{value}</span>
      <span className="text-sm text-ink-muted">{label}</span>
    </div>
  );
}

// One of a list's items as a card, in order but not numbered (CCARE-325): each starts with its point
// in bold, which says what it is. The list around it is still an <ol>, so screen readers hear the order.
// One step of How to Apply: its number in a circle, its heading, and the detail under it (CCARE-325).
function ApplyStep({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-lg border border-line bg-surface p-5">
      <StepNumber number={number} size="small" />
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="font-semibold md:text-lg">
          <span className="sr-only">Step {number}: </span>
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}

function ListCard({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-lg border border-line bg-surface p-5">
      <p>{children}</p>
    </li>
  );
}

// A tick or a cross, always beside words that say the same, so it never relies on colour alone.
function Mark({ kind, small = false }: { kind: "yes" | "no"; small?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${small ? "mt-1 size-4" : "size-5"} ${kind === "yes" ? "text-success" : "text-danger"}`}
    >
      <path d={kind === "yes" ? "M5 12.5 10 17.5 19 7" : "M6 6l12 12M18 6 6 18"} />
    </svg>
  );
}

function NotCovered({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Mark kind="no" small />
      <span>{children}</span>
    </li>
  );
}

function Tick({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <Mark kind="yes" small />
      <span>{children}</span>
    </li>
  );
}

// A point set apart, with a bar down its left side; a warning one in the warning colour.
// note: the light amber box with an "i", the site's note to take in (CCARE-325), as the guide's opening line.
function Callout({
  title,
  warning = false,
  note = false,
  children,
}: {
  title: string;
  warning?: boolean;
  note?: boolean;
  children: ReactNode;
}) {
  if (note) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-on-tint-gold/30 bg-tint-gold p-4 text-ink">
        <Icon name="info" className="mt-0.5 size-5 shrink-0 text-on-tint-gold" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{title}</p>
          <p>{children}</p>
        </div>
      </div>
    );
  }
  return (
    <div
      className={`flex flex-col gap-1 rounded-lg border border-line border-l-4 bg-surface px-5 py-4 ${
        warning ? "border-l-warning" : "border-l-primary"
      }`}
    >
      <p className="font-semibold">{title}</p>
      <p>{children}</p>
    </div>
  );
}

// A worked example, as an accordion: its header says which kind of case it is and who it
// follows, and opening it shows the working and the highlighted total. Closed to begin with, so
// the three cases can be compared at a glance.
function Example({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-lg border border-line bg-surface open:border-primary">
      {/* A summary may hold a heading but no wrapping block, so its parts are its own grid items:
          the heading (with the example's number) and description down the left, Show/Hide right. */}
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 p-5 md:p-6 [&::-webkit-details-marker]:hidden">
        <h3 className="col-start-1 flex flex-col gap-1 font-heading text-xl font-semibold">
          <span className="font-sans text-sm uppercase tracking-wider text-primary adult:normal-case adult:tracking-normal">
            Worked example {number}
          </span>
          {title}
        </h3>
        <span className="col-start-1 text-ink-muted">{description}</span>
        <ShowHide className="col-start-2 row-span-2 row-start-1 print:hidden" />
      </summary>
      <div className="flex flex-col gap-3 border-t border-line-soft px-5 pb-5 pt-4 md:px-6 md:pb-6">{children}</div>
    </details>
  );
}

// Figures follow GOV.UK's style and the British Dyslexia Association's (CCARE-325): in the text's own
// font, upright, never italic, with tabular numbers (each digit the same width) in lists of figures
// but not in sentences, where they would sit unevenly beside the words, "of" or words rather than
// "x", and the result in bold.

// A sum kept on one line (CCARE-325): split over two, it is hard to follow. Only for short ones, which
// fit a phone in the larger text of the adult-centred design; a longer one goes in Steps.
function Calc({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

// A longer sum as steps, a line each, saying what each figure is (CCARE-325), so no line holds a sum
// that could break.
function Steps({ children }: { children: ReactNode }) {
  return <ul className="mt-1 flex list-[circle] flex-col gap-1 pl-5 tabular-nums">{children}</ul>;
}

function Total({ children }: { children: ReactNode }) {
  return <p className="rounded-md bg-band px-4 py-3">{children}</p>;
}

function RememberCard({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
      <Mark kind="yes" small />
      <span>{children}</span>
    </li>
  );
}
