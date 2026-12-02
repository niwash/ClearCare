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
//   (Budget 2027, on gov.ie). The first example gives both years: drop the 2026 figure in January 2027.
//
// Fair Deal Assessment, checked on 2 Dec 2026 (CCARE-336), against the HSE's Financial assessment page
// and the form (pp. 7-8, 20-22, 24-25): the worked examples are now the HSE's own, the form's
// safeguards are added, and what no source says (how home rental income is counted without the
// exemption) is removed. The form says that income "may be assessed at a lower rate"; the HSE's page,
// followed here, says it can be made exempt.
//
// The nursing home loan, checked again on 30 Nov 2026 (CCARE-325), against the HSE's loan, financial
// assessment and 3-year cap pages and the form (pp. 26-29): the deadlines, the CPI, interest, deferral
// and the cap are as written. Neither says who the contribution is paid to without the loan: that
// comes from Citizens Information's Fair Deal page (private homes are paid directly; public and
// voluntary homes through the HSE). No daily interest rate is given, as Revenue's published figure
// dates from 2023.

// Shown at the foot of the guide, so readers can see how current it is: the rules change, as the loan's
// did on 5 September 2026. Update it whenever the guide is checked or changed.
const LAST_UPDATED = { iso: "2026-12-02", label: "2 December 2026" };

const HSE_OFFICES = "https://www2.hse.ie/services/schemes-allowances/fair-deal-scheme/contact/";

// Every source the guide cites, listed once in its numbered References (CCARE-299). In the text each
// citation is the source's number, raised, with the page where it rests on one, as in the other guides
// (CCARE-325); the list gives each in full. The organisations under "Who to contact" are where to get help, not sources, so they are
// left out.
const REFS = pageReferences([
  "hseNhss",
  "hseAboutFairDeal",
  "hseApplicationForm",
  "hseFinancialAssessment",
  "hseNursingHomeLoan",
  "hseCareNeeds",
  "hseFindingAHome",
  "cagSpecialReport110",
  "dailWrittenAnswer2024",
  "budget2026",
  "budget2027",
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
    description: "What the scheme pays for and the extras you pay for.",
  },
  {
    id: "fair-deal-assessment",
    title: "Fair Deal Assessment",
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
// appliances for daily living. Checked on 2 Dec 2026 (CCARE-336) against the C&AG's Figure 2.3 (p. 25),
// which is cited, and NHI's charges guide (p. 3). What isn't covered follows the HSE's About page, with
// dry cleaning, toiletries and newspapers from Figure 2.3; no source names clothing or outings.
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

      {/* The calculator in view as the guide opens, not only inside Fair Deal Assessment (CCARE-237). */}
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
          {/* The HSE's words, from its About the Fair Deal scheme page (CCARE-336), checked 2 Dec 2026: the
              first sentence as written; its "Your payment is a fixed amount. It will be the same…" joined into
              one; its €400/€1,200 example, between them, left out. With
              how many people the scheme supports beside them (under them on a phone). */}
          <div className="grid gap-4 sm:grid-cols-[3fr_2fr] sm:items-center">
            <p>
              If you&apos;re approved for Fair Deal, you pay a certain amount towards the total cost of nursing home care
              and HSE pays the balance. Your payment is a fixed amount and will be the same for any approved nursing home,
              no matter how much it charges.
              <Cite reference={REFS.hseAboutFairDeal} />
            </p>
            {/* A small card: the figure in a line, and where it comes from as a note under it.
                The paragraph takes 60% of the width and this 40%. */}
            <div className="flex flex-col gap-1 rounded-lg border border-line bg-surface px-4 py-3">
              <p className="font-semibold">
                Supported <span className="font-heading text-2xl text-primary">23,500</span> people
              </p>
              <p className="text-sm text-ink-muted">
                According to the Minister of State at the Department of Health, November 2024
                <Cite reference={REFS.dailWrittenAnswer2024} />
              </p>
            </div>
          </div>
        </GuideSection>

        <GuideSection id="who-can-apply">
          <p>
            There is no minimum age, though the scheme is most commonly used by older adults. You must meet two conditions:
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
        </GuideSection>

        <GuideSection id="what-does-fair-deal-cover">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5">
              <h3 className="font-semibold md:text-lg">Covered</h3>
              <p>
                Main costs such as<Cite reference={REFS.cagSpecialReport110} at="p. 25" />:
              </p>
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
              <p>
                Extras beyond standard care such as<Cite reference={REFS.hseAboutFairDeal} />:
              </p>
              <ul className="flex flex-col gap-2">
                <NotCovered>Hairdressing</NotCovered>
                <NotCovered>Therapies</NotCovered>
                <NotCovered>Social programmes and activities</NotCovered>
                <NotCovered>Personal items such as dry cleaning, toiletries, or newspapers</NotCovered>
                <NotCovered>Short-term care like respite stays or day care</NotCovered>
              </ul>
            </div>
          </div>
          <p>
            Always ask the nursing home to give you a written list of what extra charges may apply. These will be set out
            in your contract with them<Cite reference={REFS.hseAboutFairDeal} />.
          </p>
        </GuideSection>

        <GuideSection id="fair-deal-assessment">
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
                    <Cite reference={REFS.hseFinancialAssessment} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-ink-muted">
            For example: if you receive the State Pension (Contributory) of €299.30 per week in 2026
            <Cite reference={REFS.budget2026} />, about €239 of it goes toward your nursing home cost (
            <Calc>80% of €299.30</Calc>). From January 2027 the pension is €309.30 per week
            <Cite reference={REFS.budget2027} />, so that becomes about €247 (<Calc>80% of €309.30</Calc>).
          </p>

          {/* What counts, what doesn't, and how much of the rest goes toward the contribution, a point each
              (CCARE-325), then an example in the same form as the pension one above. */}
          <h3 className="font-heading text-lg font-semibold md:text-xl">Your savings, assets and the disregard</h3>
          <p>The HSE also looks at what you own, but not all of it counts:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>What counts as an asset:</strong> cash savings, investments, and things such as property, land and
              business interests, whether in Ireland or abroad
              <Cite reference={REFS.hseApplicationForm} at="pp. 21–22" />.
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

          {/* The form's safeguards (pp. 24–25), added on 2 Dec 2026 (CCARE-336). */}
          <h3 className="font-heading text-lg font-semibold md:text-xl">Safeguards</h3>
          <p>
            The financial assessment has safeguards built in<Cite reference={REFS.hseApplicationForm} at="pp. 24–25" />:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>Nobody pays more than the actual cost of their care.</li>
            <li>
              You keep at least 20% of your income, or 20% of the maximum State Pension (Non-Contributory) if that is
              more.
            </li>
            <li>
              A spouse or partner still living at home keeps at least half of the couple&apos;s income, or the maximum
              State Pension (Non-Contributory) if that is more.
            </li>
            <li>
              If both of a couple go into nursing home care, each keeps at least 20% of their income, or 20% of the
              maximum State Pension (Non-Contributory) if that is more.
            </li>
          </ul>

          {/* The HSE's own worked examples, from its Financial assessment page, checked on 2 Dec 2026
              (CCARE-336), in place of the three the guide had made up. Every sum checked: the HSE's Example 1
              prints its after-3-years figure as €192.94, which its own 80% line (€192.24) contradicts, so
              €192.24 is given here. */}
          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-lg font-semibold md:text-xl">
              Worked examples<Cite reference={REFS.hseFinancialAssessment} />
            </h3>
            <Example title="Single person" description="Applicant A: an income, no savings and a home">
              <p>
                Applicant A is single. They have an income of €240.30 per week, no savings and a home valued at
                €200,000.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Income: <Calc>80% of €240.30</Calc> is €192.24 per week
                </li>
                <li>
                  Home:
                  <Steps>
                    <li>Its value above the €36,000 disregard: €164,000</li>
                    <li>7.5% of that each year: €12,300, or €236.54 per week</li>
                  </Steps>
                </li>
              </ul>
              <Total>
                <strong>Applicant A pays €428.78 per week.</strong> If the nursing home charges €1,000 a week, the HSE pays the remaining €571.22.
              </Total>
              <p>
                <strong>After 3 years</strong> the home is no longer counted, so they pay €192.24 per week, from their
                income alone. As they have no savings, they may use the nursing home loan for the part of their
                contribution based on their home.
              </p>
            </Example>

            <Example title="Single person with savings" description="Applicant B: an income, savings and a home">
              <p>
                Applicant B is single. They have an income of €400 per week, savings of €100,000 and a home valued at
                €200,000.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Income: <Calc>80% of €400</Calc> is €320 per week
                </li>
                <li>
                  Savings:
                  <Steps>
                    <li>Above the €36,000 disregard: €64,000</li>
                    <li>7.5% of that each year: €4,800, or €92.31 per week</li>
                  </Steps>
                </li>
                <li>
                  Home:
                  <Steps>
                    <li>The disregard has been used on the savings, so the whole €200,000 counts</li>
                    <li>7.5% of that each year: €15,000, or €288.46 per week</li>
                  </Steps>
                </li>
              </ul>
              <Total>
                <strong>Applicant B pays €700.77 per week.</strong> If the nursing home charges €1,000 a week, the HSE pays the remaining €299.23.
              </Total>
              <p>
                <strong>After 3 years</strong> the home is no longer counted, so they pay €412.31 per week, from their
                income and savings. They may use the nursing home loan for the part based on their home.
              </p>
            </Example>

            <Example title="Couple" description="Applicant C: married, with a combined income, savings and a home">
              <p>
                Applicant C is married. The couple have a combined income of €800 per week, savings of €100,000 and a home
                valued at €200,000.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 tabular-nums">
                <li>
                  Income: <Calc>40% of €800</Calc> is €320 per week
                </li>
                <li>
                  Savings:
                  <Steps>
                    <li>Above the €72,000 couple disregard: €28,000</li>
                    <li>3.75% of that each year: €1,050, or €20.19 per week</li>
                  </Steps>
                </li>
                <li>
                  Home:
                  <Steps>
                    <li>The disregard has been used on the savings, so the whole €200,000 counts</li>
                    <li>3.75% of that each year: €7,500, or €144.23 per week</li>
                  </Steps>
                </li>
              </ul>
              <Total>
                <strong>Applicant C pays €484.42 per week.</strong> If the nursing home charges €1,000 a week, the HSE pays the remaining €515.58.
              </Total>
              <p>
                <strong>After 3 years</strong> the home is no longer counted, so they pay €340.19 per week, from their
                income and savings. They can apply for the nursing home loan at any stage.
              </p>
              <p className="text-sm text-ink-muted">
                Note: half of a couple&apos;s combined income is assessed, at the single rate of 80%, which works out to
                40% of the total. A couple is a married couple, or a couple who have lived together as partners for at
                least 3 years<Cite reference={REFS.hseApplicationForm} at="p. 25" />.
              </p>
            </Example>
          </div>
        </GuideSection>

        <GuideSection id="three-year-cap">
          {/* In points, each fact once (CCARE-325). Based on the HSE's booklet, the application form and
              support information (pp. 24, 27, 30-32), checked on 2 Dec 2026 (CCARE-336): what only the HSE's
              web pages say (the 22.5% and 11.25% totals, the disregard coming off savings first, when a farm's
              cap starts, a farm's sale), what no source says, and the guide's own worked example are gone. The
              rates are a table, single and couple a row each, rather than large figures. */}
          <p>
            Many families worry that going into a nursing home means losing the family home. The 3-year cap is the rule
            that limits this.
          </p>
          <h3 className="font-heading text-lg font-semibold md:text-xl">How it works</h3>
          <p>If you own your home, it counts as one of your assets, but only for your first three years in care:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>Each year:</strong> a share of your home&apos;s value above the disregard goes toward your
              contribution (see the table below)<Cite reference={REFS.hseApplicationForm} at="p. 24" />.
            </li>
            <li>
              <strong>After three years:</strong> the home is no longer counted at all, however long you stay in the
              nursing home. This is the <strong>3-year cap</strong>. It happens automatically, whether or not you take
              the nursing home loan<Cite reference={REFS.hseApplicationForm} at="p. 30" />.
            </li>
          </ul>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full text-left">
              <caption className="sr-only">How much of the home&apos;s value is counted, for a single person and a couple</caption>
              <thead className="bg-surface-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Who</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Counted each year, for at most 3 years</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft tabular-nums">
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-normal">Single person</th>
                  <td className="px-4 py-3">7.5% of the home&apos;s value above the €36,000 disregard</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-normal">Couple</th>
                  <td className="px-4 py-3">3.75% of the home&apos;s value above the €72,000 disregard</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="font-heading text-lg font-semibold md:text-xl">What about the family farm or business?</h3>
          <p>
            Since 2021, the 3-year cap can also apply to a family farm or business, but only if you apply for it
            <Cite reference={REFS.hseApplicationForm} at="p. 30" />. The conditions are
            <Cite reference={REFS.hseApplicationForm} at="pp. 31–32" />:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              a family successor, aged 18 or over, commits to running it for at least six years from the day the HSE
              appoints them
            </li>
            <li>
              it was actively run by you, your spouse or partner, or your successor for at least 3 of the 5 years
              before you went into care
            </li>
            <li>the successor can only be appointed once you are in care, so apply as soon as you can</li>
            <li>the HSE places a charge on the farm or business, which works like a mortgage</li>
          </ul>

          <h3 className="font-heading text-lg font-semibold md:text-xl">If you sell your home while in care</h3>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong>The cap still applies:</strong> the money from the sale is covered by it too
              <Cite reference={REFS.hseApplicationForm} at="p. 30" />.
            </li>
            <li>
              <strong>Tell the HSE within 10 working days:</strong> let your local Nursing Homes Support Office know when
              you sell your home or any other asset<Cite reference={REFS.hseApplicationForm} at="p. 24" />.
            </li>
            <li>
              <strong>If you have the nursing home loan,</strong> it then has to be repaid (see the next section)
              <Cite reference={REFS.hseApplicationForm} at="p. 27" />.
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
// note: the light amber box with an "i", the site's note to take in (CCARE-325).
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
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-lg border border-line bg-surface open:border-primary">
      {/* A summary may hold a heading but no wrapping block, so its parts are its own grid items:
          the heading and description down the left, Show/Hide right. */}
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 p-5 md:p-6 [&::-webkit-details-marker]:hidden">
        <h3 className="col-start-1 font-heading text-xl font-semibold">{title}</h3>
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
