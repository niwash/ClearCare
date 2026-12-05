import { CareSteps } from "@/components/home/care-steps";
import { FairDealBand } from "@/components/home/fair-deal-band";
import { HomeHero } from "@/components/home/home-hero";
import { WelcomeTour } from "@/components/home/welcome-tour";
import { SlideUp } from "@/components/ui/slide-up";
import { searchCentres } from "@/lib/search";
import { siteIdentity } from "@/lib/site-identity";

// What the site is, for the tab and a search result, where "ClearCare" alone said nothing (CCARE-297).
export const metadata = { title: "ClearCare · Find and compare nursing homes in Ireland" };

export default async function StartPage() {
  // No filters and one result per page: only the total is needed, for the search's label and the
  // example's random pick.
  const count = await searchCentres({ page_size: "1" });
  const total = count.ok ? count.data.total : null;

  // The search and an example home's inspection first, then the steps of getting care and what it
  // costs (CCARE-327). The page was 6.5 screens long at 1280 and about 13 on a phone, and an
  // experienced user interviewed on 1 Dec 2026 asked whether all of it had to be there.
  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so text can't close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteIdentity()).replaceAll("<", "\\u003c") }}
      />

      {/* The sections slide up as they come into view (CCARE-186). */}
      <SlideUp />

      {/* Only the offer in the corner, and the tour it starts. */}
      <WelcomeTour />

      <HomeHero homes={total} />

      <CareSteps />

      {/* What Fair Deal is, in a band of its own (CCARE-278). */}
      <FairDealBand />
    </>
  );
}
