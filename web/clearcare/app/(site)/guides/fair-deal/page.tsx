import Link from "next/link";
import type { ReactNode } from "react";
import { actionLinkClass } from "@/components/ui/classes";
import { GuideEnding } from "@/components/guides/guide-ending";
import { guideMetadata } from "@/components/guides/guide-header";
import { GuideHero } from "@/components/guides/guide-hero";
import { ImageViewer } from "@/components/guides/image-viewer";
import { SectionAccordion } from "@/components/guides/section-accordion";
import { StepTracker } from "@/components/guides/step-tracker";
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
// - The pension and savings examples were the guide's own working, so are gone (CCARE-336).
//
// Fair Deal Assessment, checked on 2 Dec 2026 (CCARE-336), against the HSE's Financial assessment page
// and the form (pp. 7-8, 20-22, 24-25): the worked examples are now the HSE's own, the form's
// safeguards are added, and what no source says (how home rental income is counted without the
// exemption) is removed. The form says that income "may be assessed at a lower rate"; the HSE's page,
// followed here, says it can be made exempt.
//
// The nursing home loan is no longer a section of its own (CCARE-336), after the experienced-user
// interviews: its rules need a solicitor's or accountant's advice, so the section before How to Apply is
// kept short: what the loan is, and to get a solicitor's or accountant's advice. The full section is in git history (CCARE-325).

// Shown at the foot of the guide, so readers can see how current it is: the rules change, as the loan's
// did on 5 September 2026. Update it whenever the guide is checked or changed.
const LAST_UPDATED = { iso: "2026-12-02", label: "2 December 2026" };

const HSE_OFFICES = "https://www2.hse.ie/services/schemes-allowances/fair-deal-scheme/contact/";

// Every source the guide cites, listed once in its numbered References (CCARE-299). In the text each
// citation is the source's number, raised, with the page where it rests on one, as in the other guides
// (CCARE-325); the list gives each in full. The organisations under "Who to contact" are where to get help, not sources, so they are
// left out.
const REFS = pageReferences([
  "hseAboutFairDeal",
  "hseApplicationForm",
  "hseFinancialAssessment",
  "hseCareNeeds",
  "hseFindingAHome",
  "cagSpecialReport110",
  "dailWrittenAnswer2024",
  "ciPublicHealthServices",
  "ciFairDeal",
  "dssBecomingRepresentative",
]);

// Each section's description is what its header says while closed, so the guide can be scanned
// without opening anything. Keep it to what the section itself says.
const SECTIONS = [
  {
    id: "what-is-fair-deal",
    // In the tracker beside the sections (CCARE-336).
    short: "What is Fair Deal?",
    title: "What is Fair Deal?",
    description: "The scheme in brief: you pay what you can afford, and the HSE pays the rest.",
  },
  {
    id: "who-can-apply",
    short: "Who can apply?",
    title: "Who Can Apply?",
    description: "Anyone who ordinarily lives in Ireland and needs full-time nursing home care.",
  },
  {
    id: "what-does-fair-deal-cover",
    short: "What it covers",
    title: "What Does Fair Deal Cover?",
    description: "What the scheme pays for and the extras you pay for.",
  },
  {
    id: "fair-deal-assessment",
    short: "Fair Deal assessment",
    title: "Fair Deal Assessment",
    description: "How the financial assessment works out your contribution, with worked examples.",
  },
  {
    id: "three-year-cap",
    short: "The 3-year cap",
    title: "The 3-Year Cap: Protecting Your Family Home",
    description: "How your home is counted, and why that stops after three years in care.",
  },
  {
    id: "nursing-home-loan",
    short: "The nursing home loan",
    title: "The Nursing Home Loan",
    description: "An optional loan. Get expert advice before you decide.",
  },
  {
    id: "how-to-apply",
    short: "How to apply",
    title: "How to Apply: Step by Step",
    description: "From getting the form to approval. Funding starts from approval, so apply early.",
  },
  {
    id: "contacts",
    short: "Useful contacts",
    title: "Useful Contacts and Where to Get Help",
    description: "Who can answer your questions and help with the forms.",
  },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

// Ids sections once had, and the section each now is, so old links still open it (CCARE-336): How
// much will you pay? became Fair Deal assessment. Links on the site use the new id.
const OLD_IDS: Readonly<Record<string, SectionId>> = { "how-much-will-you-pay": "fair-deal-assessment" };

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
    who: "A solicitor",
    kind: "legal",
    what: "Advice on the nursing home loan, Power of Attorney, and estate planning",
    link: { href: "https://www.lawsociety.ie", label: "lawsociety.ie" },
  },
  // As step 1 of How to Apply names an accountant, for a farm or business (CCARE-336). The link is the
  // professional body, to find one, as the Law Society is for a solicitor.
  {
    who: "An accountant",
    kind: "finance",
    what: "Advice on a farm or business, and the 3-year cap",
    link: { href: "https://www.charteredaccountants.ie", label: "charteredaccountants.ie" },
  },
];

export default function FairDealGuide() {
  return (
    <>
      <GuideHero guide={guide} />

      {/* The booklet and the calculator side by side from desktop width, each with its text above its
          button there; one above the other, text beside button, on narrower screens (CCARE-336). */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* The booklet the reader applies with, named as the guide opens (CCARE-336), so they know from the
            start which document Fair Deal is applied for with: a link to it, and to How to Apply. */}
        <section
          aria-labelledby="booklet-card-h"
          className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between md:p-6 lg:flex-col lg:items-start"
        >
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-gold text-on-tint-gold">
              <Icon name="form" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 id="booklet-card-h" className="font-heading text-xl font-semibold tracking-tight md:text-2xl">
                The application form
              </h2>
              <p className="text-ink-muted">
                You apply with the HSE&apos;s booklet, <em>Nursing Homes Support Scheme: Application form and support
                information</em>. It has the form and a checklist of the documents to send.{" "}
                <a href="#how-to-apply">How to apply</a>
              </p>
            </div>
          </div>
          <a
            href={REFS.hseApplicationForm.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${actionLinkClass} shrink-0`}
          >
            <Icon name="download" />
            Download the form (PDF)
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </section>

        {/* The calculator in view as the guide opens, not only inside Fair Deal Assessment (CCARE-237). */}
        <section
          aria-labelledby="calculator-card-h"
          className="flex flex-col items-start gap-4 rounded-lg border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between md:p-6 lg:flex-col lg:items-start"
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
      </div>

      {/* The eight sections as an accordion, closed to begin with and one open at a time: their
          headers are the contents, so the whole guide fits on a screen and each part is one tap
          away (CCARE-146). */}
      {/* A tracker beside the sections from desktop width, as in the other guides (CCARE-336), in the
          site's colour, each a link that opens its section. Not on smaller screens: the eight discs
          would not fit a phone's width, and there the closed headers are already the contents. */}
      <div className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <div className="hidden print:hidden lg:sticky lg:top-[calc(var(--header-offset)+1.5rem)] lg:block lg:self-start">
          <StepTracker
            items={SECTIONS.map((section) => ({ id: section.id, title: section.short }))}
            label="Sections of the guide"
            noun="Section"
            coloured={false}
            readFrom="top"
          />
        </div>
      <div className="flex flex-col gap-3">
        <SectionAccordion aliases={OLD_IDS} />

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
            Anyone who may need long-term nursing home care can apply
            <Cite reference={REFS.hseApplicationForm} at="p. 3" />. You must meet two conditions:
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
                <NotCovered>
                  Social programmes and activities<Cite reference={REFS.cagSpecialReport110} at="p. 25" />
                </NotCovered>
                <NotCovered>
                  Personal items such as dry cleaning, toiletries, or newspapers
                  <Cite reference={REFS.cagSpecialReport110} at="p. 25" />
                </NotCovered>
                <NotCovered>Short-term care like respite stays or day care</NotCovered>
              </ul>
            </div>
          </div>
          <p>
            Ask the nursing home what extra fees you will need to pay. These will be included in your contract with
            them<Cite reference={REFS.hseAboutFairDeal} />.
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

          {/* What counts, what doesn't, and how much of the rest goes toward the contribution, a point each
              (CCARE-325). */}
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
              all<Cite reference={REFS.hseApplicationForm} at="p. 24" />.
            </li>
            <li>
              <strong>What is counted:</strong> 7.5% of the value of what you own above the disregard goes toward your
              contribution each year (3.75% if you are part of a couple)
              <Cite reference={REFS.hseApplicationForm} at="p. 24" />.
            </li>
            <li>
              <strong>What else to declare:</strong> any gifts you made in the last 5 years
              <Cite reference={REFS.hseApplicationForm} at="pp. 7, 8, 22" /> and any loans or borrowings you still owe
              <Cite reference={REFS.hseApplicationForm} at="pp. 7–8" />, on the same form.
            </li>
          </ul>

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
              <strong>If you have the nursing home loan,</strong> it then has to be repaid
              <Cite reference={REFS.hseApplicationForm} at="p. 27" />.
            </li>
          </ul>

        </GuideSection>

        {/* Short, and only what the reader needs to know to get advice (CCARE-336): the experienced-user
            interviews found the loan is for a solicitor or accountant to advise on, so the detail is theirs. */}
        <GuideSection id="nursing-home-loan">
          <p>
            Fair Deal has an optional nursing home loan, which you can ask for on the same application form<Cite reference={REFS.hseApplicationForm} at="p. 26" />. Whether it suits you, and
            what it means for your home and your estate, depends on your own situation.
          </p>
          <p>
            <strong>Talk to a solicitor before you decide</strong> (see{" "}
            <a href="#contacts">who to contact</a>).
          </p>
        </GuideSection>

        <GuideSection id="how-to-apply">
          {/* Numbered, as these are steps to take in order (CCARE-325), each with its heading and the
              detail in short points. */}
          <ol className="flex flex-col gap-3">
            <ApplyStep number={1} title="Complete the application form">
              {/* Advice first, for those whose case isn't simple, with the experts the booklet names (pp. 4, 26,
                  34), checked on 2 Dec 2026 (CCARE-336). The booklet names no tax advisers, so neither does this. */}
              <p>
                Before you fill it in, think about getting advice if your situation isn&apos;t simple: for example, if
                you own property, a farm or a business, or are thinking about the nursing home loan.
              </p>
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>
                  <strong>A solicitor,</strong> for legal advice on the nursing home loan. The HSE suggests you may wish
                  to<Cite reference={REFS.hseApplicationForm} at="p. 26" />.
                </li>
                <li>
                  <strong>An accountant or solicitor,</strong> if you are applying for the 3-year cap on a farm or
                  business<Cite reference={REFS.hseApplicationForm} at="p. 34" />.
                </li>
                <li>
                  <strong>A friend, relative, decision-making assistant or co-decision-maker</strong> can help you fill
                  it in<Cite reference={REFS.hseApplicationForm} at="p. 4" />.
                </li>
              </ul>
              <p>
                {/* Straight to the booklet's PDF (CCARE-336), not the scheme's home page. The HSE's own address,
                    which redirects to wherever it keeps the current version, so the link outlives a new version. */}
                Then <Source href={REFS.hseApplicationForm.url}>download the application form (PDF)</Source> from the
                HSE, or collect it from your{" "}
                {/* Straight to the Support Services page's county finder (CCARE-258). */}
                <Link href="/support-services#offices">local Nursing Homes Support Office</Link>, and use its
                checklist to gather your documents.
              </p>
              {/* The booklet's page 11, the checklist of documents to send with the form (CCARE-336). Rendered
                  from Version 5, October 2026; replace it if the HSE issues a new version. Opens full size. */}
              <figure className="mx-auto flex w-full max-w-2xl flex-col gap-2">
                <ImageViewer
                  src="/guides/fair-deal/booklet-checklist.png"
                  width={1400}
                  height={990}
                  alt="Page 11 of the booklet, Checklist: the supporting documents to send with the form, with a tick box for each, grouped by the part of the form they go with"
                  priority={false}
                />
                <figcaption className="text-center text-sm text-ink-muted">
                  The checklist of documents to send with the form. From page 11 of the HSE&apos;s booklet, Nursing Homes
                  Support Scheme: Application form and support information (Version 5, October 2026).
                </figcaption>
              </figure>
              <p>
                See <a href="#contacts">who to contact</a> for more help.
              </p>
            </ApplyStep>
            <ApplyStep number={2} title="Send it to your local Nursing Homes Support Office">
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>
                  The staff at your local office can also help you complete it
                  <Cite reference={REFS.hseApplicationForm} at="p. 3" />.
                </li>
                <li>
                  <strong>Someone can apply for you:</strong> your spouse or partner, a child or step-child aged 18 or
                  over, a registered doctor, nurse or social worker, someone with a Registered Enduring Power of Attorney,
                  or a Decision-Making Representative appointed by the Circuit Court
                  <Cite reference={REFS.hseApplicationForm} at="p. 25" />
                  <sup>; </sup>
                  <Cite reference={REFS.dssBecomingRepresentative} />.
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
                visit can be at home or in hospital<Cite reference={REFS.hseApplicationForm} at="p. 17" />.
              </p>
            </ApplyStep>
            {/* The outcome either way, after the experienced-user interviews (CCARE-336): approval, or an appeal
                and when to apply again, from the booklet (pp. 3, 12, 32), checked on 2 Dec 2026. */}
            <ApplyStep number={4} title="The outcome">
              <h4 className="font-semibold">If you are approved</h4>
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>
                  <strong>Choose any home approved for Fair Deal:</strong> public, voluntary, or a private home on the
                  HSE&apos;s approved list.
                </li>
                <li>
                  <strong>Contact your preferred home soon,</strong> as there can be waiting lists
                  <Cite reference={REFS.hseFindingAHome} />.
                </li>
              </ul>
              <h4 className="font-semibold">If you are not approved</h4>
              <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
                <li>
                  <strong>You can appeal within 40 working days</strong> of the decision: for example, against the result
                  of your care needs assessment, your application for State Support or the nursing home loan
                  <Cite reference={REFS.hseApplicationForm} at="p. 12" />. Appeals go to the HSE&apos;s National Appeals
                  Office, at <a href="mailto:nationalappeals@hse.ie">nationalappeals@hse.ie</a>
                  <Cite reference={REFS.hseApplicationForm} at="p. 32" />.
                </li>
                <li>
                  <strong>If you don&apos;t qualify for nursing home care,</strong> you must wait 6 months to apply
                  again, unless your health or circumstances change
                  <Cite reference={REFS.hseApplicationForm} at="p. 12" />.
                </li>
              </ul>
            </ApplyStep>
          </ol>
          {/* A note at the foot of the steps, as the interviews asked (CCARE-336). The booklet gives no time, only
              that it "can take some time", so neither does this. */}
          <Callout title="Start looking early" note>
            Processing your application can take some time, depending on your circumstances
            <Cite reference={REFS.hseApplicationForm} at="p. 12" />, so start looking at and visiting nursing homes
            early: you can do this once your form is sent. If you move in before you are approved, you or your family
            pay the full cost in the meantime, as Fair Deal is only paid from the date of approval
            <Cite reference={REFS.hseApplicationForm} at="p. 3" />.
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
            The <strong>nursing home loan is optional</strong>. Get advice from a solicitor or accountant before you
            decide.
          </RememberCard>
          <RememberCard>
            If you need help filling in the forms, a solicitor can assist you.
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
