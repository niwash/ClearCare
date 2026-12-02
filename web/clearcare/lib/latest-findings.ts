// lib/latest-findings.ts
// What the latest inspection found, for What to ask (CCARE-343): every regulation it judged not
// compliant or substantially compliant, each with the latest date the home's compliance plan gives
// to put it right. All of them, not only the ones Issues found picks out (addFindings), as each is
// something to ask the home about. Loaded as it is by the tests, so its imports are named with
// their extension.
import type { CentreReports, ISODate } from "./centres";
import { regulationNumber, type Finding } from "./findings.ts";
import { inspectionFindings, type InspectionFinding } from "./judgements.ts";

export interface LatestFinding {
  regulation: InspectionFinding["regulation"];
  judgement: InspectionFinding["judgement"];
  dueBy?: ISODate;
}

// The latest inspection that judged regulations, as Issues found goes by: a thematic one after it
// judged the National Standards instead. null when it found nothing, or no reports were read.
// findings: from GET /centres/{centre_id}/findings, for the dates; null when they couldn't be read,
// and the regulations are listed without them.
export function latestFindings(
  reports: CentreReports | null,
  findings: Finding[] | null,
): { date: ISODate; findings: LatestFinding[] } | null {
  const latest = reports?.inspections.filter((inspection) => inspection.regulationJudgements).at(-1);
  if (!reports || !latest) return null;
  // Not compliant first, then by regulation number, as the inspection's row on the timeline lists them.
  const found = inspectionFindings(latest.id, reports.history, reports.inspections, [])?.findings ?? [];
  if (found.length === 0) return null;

  return {
    date: latest.date,
    findings: found.map(({ regulation, judgement }) => {
      const dueBy = latestDateToComply(findings ?? [], latest.id, regulation.number);
      return { regulation, judgement, ...(dueBy && { dueBy }) };
    }),
  };
}

// The compliance plan's table gives a date for each part of the regulation the home has to put
// right; the last of them is when the home said it would all be done.
function latestDateToComply(findings: Finding[], inspectionId: string, number: number): ISODate | undefined {
  return findings
    .filter((finding) => String(finding.report_id) === inspectionId && regulationNumber(finding.regulation) === number)
    .flatMap((finding) => finding.compliance_items.map((item) => item.date_to_comply))
    .filter((date) => date !== null)
    .sort()
    .at(-1);
}
