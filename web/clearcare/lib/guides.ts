export type Guide = {
  slug: string;
  title: string;
  summary: string;
  // Unset when the guide is finished. A draft is readable but still changing; a coming-soon
  // guide isn't written yet, so the resources page lists it without a link.
  status?: "draft" | "coming-soon";
  // Sets the mood on the guide's card and at the top of its page; its alt text is empty. The photos
  // are free to use without credit (Pexels licence), downloaded at 1600px wide:
  // report.jpg     SHVETS production, https://www.pexels.com/photo/elderly-woman-reading-a-document-7545330/
  // family.jpg     Kampus Production, https://www.pexels.com/photo/a-woman-and-an-elderly-man-in-the-living-room-7551665/
  // fair-deal.jpg  Kampus Production, https://www.pexels.com/photo/elderly-couple-sitting-at-the-table-with-documents-and-using-a-smartphone-7477702/
  // phone.jpg      Karolina Grabowska (kaboompics.com), https://www.pexels.com/photo/serious-lady-talking-on-smartphone-and-taking-notes-on-paper-4491477/
  // navigate.jpg   Andrea Piacquadio, https://www.pexels.com/photo/cheerful-senior-mother-and-adult-daughter-using-smartphone-together-3791664/
  photo: string;
  // Which part of the photo to keep when a wide frame crops it (the guide's banner, its cards),
  // written out in full for Tailwind. Unset keeps the default, about a third of the way down.
  photoFocus?: string;
  // Set when the site header's menu links to the guide, making it one of the site's main pages:
  // it has no breadcrumb, as the other main pages have none (CCARE-332), though the resources page
  // still lists it.
  inMenu?: true;
  // The day the guide's facts were last checked against its sources and agreed with them
  // ("2026-11-25"), shown at its foot (components/ui/last-checked.tsx, CCARE-310). The day of a
  // real check: change it only when the guide is checked again. A guide without it shows no note.
  lastChecked?: string;
};

// In the order a family needs them: the overview, what to ask, the reports, then paying.
export const GUIDES = [
  {
    slug: "getting-long-term-care",
    title: "The Process for Getting Long-Term Care",
    summary: "From the first conversation to moving into a nursing home.",
    photo: "/home/family.jpg",
    // The two of them are on the right, faces in the upper half.
    photoFocus: "object-[75%_30%]",
  },
  {
    slug: "long-term-care-checklist",
    title: "The Long-Term Care Checklist",
    summary: "Questions to tick off at each step, from the first talk to moving in.",
    lastChecked: "2026-11-25",
    photo: "/home/phone.jpg",
    // The woman is low on the right: keep her face, hand and notes.
    photoFocus: "object-[70%_75%]",
  },
  {
    slug: "reading-inspection-reports",
    title: "Understanding Inspection Reports",
    summary: "How to read a HIQA inspection report, and how ClearCare shows what it found.",
    lastChecked: "2026-11-29",
    photo: "/home/report.jpg",
    // Keep her glasses and the documents she is holding.
    photoFocus: "object-[50%_45%]",
  },
  {
    slug: "fair-deal",
    title: "Fair Deal Explained",
    summary: "How the scheme works, who qualifies and how to apply.",
    photo: "/home/fair-deal.jpg",
    // Keep both faces and the paperwork under their hands.
    photoFocus: "object-[50%_35%]",
    inMenu: true,
  },
  {
    slug: "using-clearcare",
    title: "How to navigate ClearCare",
    summary: "Where to find things on this site and how to use them.",
    photo: "/resources/navigate.jpg",
    // Keep both faces and the phone between them.
    photoFocus: "object-[50%_45%]",
    // Not marked "draft": its own note says the site is a work in progress, so a label as well
    // would say it twice (CCARE-233).
  },
] as const satisfies readonly Guide[];

export type GuideSlug = (typeof GUIDES)[number]["slug"];

// The slug type guarantees a match, so each guide page gets a Guide, not undefined.
export function getGuide(slug: GuideSlug): Guide {
  return GUIDES.find((guide) => guide.slug === slug)!;
}
