// components/centre/nothing-to-flag.tsx
// What Issues found and How the home responded show when they have nothing on them (CCARE-212).
// Their tabs are always there, so a family finds the same four on every home and doesn't wonder where
// one went; the page then says why it's empty, briefly, in one of three ways:
//   - no reports: ClearCare has no inspection reports of the home yet;
//   - unread: the findings couldn't be read just now, so the page can't say whether there are any to
//     list, and says that rather than that there are none;
//   - clear: the reports were read and no regulation met the rules of Issues found (addFindings,
//     lib/findings.ts). That doesn't show all is well (CCARE-383): a finding no later inspection
//     judged again can be left out. So the page says only that none are listed, and links to every
//     judgement and the visit questions.
import { Icon, type IconName } from "@/components/ui/icons";
import Link from "next/link";
import type { ReactNode } from "react";
import { sectionCardClass } from "./section-icon";

export type EmptyReason = "no-reports" | "unread" | "clear";

export function emptyReason(hasReports: boolean, findingsRead: boolean): EmptyReason {
  if (!hasReports) return "no-reports";
  return findingsRead ? "clear" : "unread";
}

type NothingToFlagProps = {
  reason: EmptyReason;
  page: "issues-found" | "how-the-home-responded";
  inspectionsHref: string;
  // What to ask, the questions to take on a visit.
  visitHref?: string;
  hiqaUrl: string;
};

export function NothingToFlag({ reason, page, inspectionsHref, visitHref, hiqaUrl }: NothingToFlagProps) {
  const history = <ActionLink href={inspectionsHref}>See inspection history</ActionLink>;

  if (reason === "no-reports") {
    return (
      <Card icon="report" title="No inspection reports yet">
        <p className="text-ink-muted">There&apos;s nothing to show until ClearCare has this home&apos;s reports.</p>
        <Actions>
          <a href={hiqaUrl} className={actionClass}>
            Check the HIQA website <span aria-hidden>→</span>
          </a>
        </Actions>
      </Card>
    );
  }
  if (reason === "unread") {
    return (
      <Card icon="info" title="We can't show this right now">
        <p className="text-ink-muted">Please try again in a little while.</p>
        <Actions>{history}</Actions>
      </Card>
    );
  }
  return (
    <Card icon="report" title={page === "issues-found" ? "No key issues listed" : "No responses to follow"}>
      <p className="text-ink-muted">
        {page === "issues-found"
          ? "No findings meet the rules for this page. Inspection History shows the judgements from each inspection report we have for this home."
          : "This page follows the findings listed in Key Issues Found, and there are none to follow for this home."}
      </p>
      <Actions>
        {history}
        {visitHref && <ActionLink href={visitHref}>Questions to ask on a visit</ActionLink>}
      </Actions>
    </Card>
  );
}

function Card({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className={`${sectionCardClass} flex max-w-2xl flex-col gap-3 p-5 md:p-6`}>
      <h3 className="flex items-center gap-3 text-lg font-semibold text-ink">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-tint-sage text-on-tint-sage adult:bg-surface-muted adult:text-ink">
          <Icon name={icon} className="size-5" />
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

const actionClass =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink no-underline hover:border-primary adult:rounded-md adult:underline";

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-1 flex flex-wrap gap-2 print:hidden">{children}</div>;
}

function ActionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={actionClass}>
      {children} <span aria-hidden>→</span>
    </Link>
  );
}
