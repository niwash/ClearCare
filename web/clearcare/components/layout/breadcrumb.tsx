// components/layout/breadcrumb.tsx
// The trail at the top of a page below the top level: where the page sits in the site, from Home
// down to its parent. The page itself is left out, as its heading is right below; on phones only the
// parent shows, as "‹ Parent", so the trail never wraps. A page at the top level, whose trail would
// be Home alone, shows none (CCARE-332): the header's Home link and the logo already go home, and the
// navigation marks the page, so "‹ Home" said nothing new. Search engines get the full trail, the
// page included, as a BreadcrumbList (lib/breadcrumb-list.ts), on every page.
import Link from "next/link";
import { breadcrumbList, type Crumb } from "@/lib/breadcrumb-list";

// Labels for the pages in the site header, written the same as there so a crumb reads like the menu.
export const SEARCH_CRUMB: Crumb = { label: "Search Homes", href: "/search" };
export const RESOURCES_CRUMB: Crumb = { label: "Resources", href: "/resources" };

export function Breadcrumb({ trail, current }: { trail: Crumb[]; current: string }) {
  const crumbs = [{ label: "Home", href: "/" }, ...trail];
  const data = (
    <script
      type="application/ld+json"
      // "<" is escaped so a label can't close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbList(crumbs, current)).replaceAll("<", "\\u003c") }}
    />
  );
  if (trail.length === 0) return data;

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap gap-x-1.5">
          {crumbs.map((crumb, i) => (
            <li key={i} className={i < crumbs.length - 1 ? "max-sm:hidden" : undefined}>
              <span aria-hidden className="mr-1.5 sm:hidden">
                ‹
              </span>
              {i > 0 && (
                <span aria-hidden className="mr-1.5 max-sm:hidden">
                  ›
                </span>
              )}
              <Link href={crumb.href} className="inline-block py-1 tap-target">
                {crumb.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      {data}
    </>
  );
}
