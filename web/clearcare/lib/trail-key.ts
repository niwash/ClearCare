// lib/trail-key.ts
// Which page an address is, for the way back to where a visitor came from (CCARE-332,
// components/layout/back-trail.tsx): a home by its ID, whatever the tab and whichever of its
// addresses (/centres/68 sends on to its page); a guide or a page under Resources by its path. null
// for the pages that don't offer a way back, such as Search, Compare and the home page. Loaded as it
// is by the tests, so its imports are named with their extension.
import { homeInPath } from "./home-address.ts";

export function trailKey(pathname: string): string | null {
  const home = homeInPath(pathname)?.id ?? /^\/centres\/(\d+)\/?$/.exec(pathname)?.[1];
  if (home) return `home:${home}`;
  const path = pathname.replace(/\/$/, "");
  if (/^\/guides\/[a-z-]+(\/[a-z-]+)?$/.test(path) || /^\/resources\/[a-z-]+$/.test(path)) return path;
  return null;
}
