"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { homeInPath, sectionFrom } from "@/lib/home-address";
import { returnQuery } from "@/lib/return-to-centre";

export function CentreGuideLink({ href, centreId, className, children }: {
  href: string;
  centreId: string;
  className: string;
  children: ReactNode;
}) {
  // The shared layout stays mounted between tabs, so read the current path here.
  const home = homeInPath(usePathname());
  const tab = home ? sectionFrom(home.tab) : null;

  return <Link href={`${href}?${returnQuery(centreId, tab ?? "overview")}`} className={className}>{children}</Link>;
}
