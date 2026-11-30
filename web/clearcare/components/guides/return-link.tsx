"use client";

// "← Back to How to navigate ClearCare": shown on a page opened from one of that guide's cards, which
// sends ?from=using-clearcare&step=N (CCARE-164): under a guide's banner and before its "Other
// guides", and under the banner of Search, Compare and Resources, and at the top of Support Services'
// first section (CCARE-325, CCARE-332). It goes back to the same step. Or "← Back to the home: What to ask", on a guide
// opened from a home's record (CCARE-212, lib/return-to-centre.ts), back to the tab it came from.
// Read in the browser, so the guides stay prerendered (wrap it in <Suspense>); only those two are
// accepted as "from", so the address can't point the link anywhere else. Without either, the page it
// was opened from (CCARE-332): "← Back to Kilminchy Lodge Nursing Home".
import { useSearchParams } from "next/navigation";
import { returnToCentre } from "@/lib/return-to-centre";
import { BackLink, TrailBackLink, useTrail } from "@/components/layout/back-trail";

const back = { href: "/guides/using-clearcare", label: "Back to How to navigate ClearCare" };

// frameClassName: a box around the link, drawn only when there is a link, for a page that places it
// inside a section, so the room for it isn't kept when there is none (Support Services, CCARE-332).
export function ReturnLink({ frameClassName }: { frameClassName?: string }) {
  const link = useReturn();
  if (!link) return null;
  return frameClassName ? <div className={frameClassName}>{link}</div> : link;
}

function useReturn() {
  const params = useSearchParams();
  const trail = useTrail();
  const centre = returnToCentre(new URLSearchParams(params.toString()));
  if (centre) return <BackLink href={centre.href} label={centre.label} />;
  // A plain comparison, not a lookup in an object: "?from=constructor" would match an inherited key.
  if (params.get("from") !== "using-clearcare") {
    // Otherwise the page it was opened from, as a home's pages have (CCARE-332, back-trail.tsx).
    return trail ? <TrailBackLink trail={trail} /> : null;
  }
  const step = params.get("step");
  const href = step && /^\d{1,2}$/.test(step) ? `${back.href}#step-${step}` : back.href;
  return <BackLink href={href} label={back.label} />;
}
