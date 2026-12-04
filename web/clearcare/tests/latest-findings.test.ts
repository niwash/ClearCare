// tests/latest-findings.test.ts
// What the latest inspection found, for What to ask (lib/latest-findings.ts, CCARE-343): which
// findings, in what order, found on which day, and the date the home gave to put each right.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { CentreReports, Inspection, RegulationHistory } from "../lib/centres";
import type { Finding } from "../lib/findings";
import { latestFindings } from "../lib/latest-findings.ts";

const inspection = (id: string, date: string, regulationJudgements = true): Inspection => ({
  id,
  date,
  type: "Unannounced",
  regulationJudgements,
});

const row = (number: number, title: string, results: RegulationHistory["results"]): RegulationHistory => ({
  regulation: { number, title },
  results,
});

// Two inspections that judged regulations, oldest first, then a thematic one that judged none.
function reports(history: RegulationHistory[]): CentreReports {
  return {
    inspections: [inspection("1", "2025-09-26"), inspection("2", "2026-06-26"), inspection("3", "2026-10-01", false)],
    history,
    highlights: [],
    visitQuestions: [],
    trails: [],
  };
}

const HISTORY = [
  row(5, "Individual assessment and care plan", { "1": "compliant", "2": "substantially-compliant" }),
  row(9, "Residents' rights", { "1": "not-compliant", "2": "compliant" }),
  row(17, "Premises", { "1": "substantially-compliant", "2": "substantially-compliant" }),
  row(18, "Food and nutrition", { "2": "substantially-compliant" }),
  row(23, "Governance and management", { "1": "substantially-compliant", "2": "substantially-compliant" }),
  row(28, "Fire precautions", { "1": "compliant", "2": "not-compliant" }),
];

// A finding as GET /centres/{centre_id}/findings gives it, with the compliance plan's dates.
function finding(reportId: number, regulation: number, datesToComply: (string | null)[]): Finding {
  return {
    report_id: reportId,
    inspection_date: null,
    report_url: `https://www.hiqa.ie/report-${reportId}.pdf`,
    regulation: `Regulation ${regulation}`,
    title: "",
    judgment: "Substantially compliant",
    compliance_items: datesToComply.map((date) => ({ regulation: `Regulation ${regulation}(1)`, risk_rating: "Yellow", date_to_comply: date })),
    inspector: null,
    provider_response: null,
    stated_deadlines: null,
    re_assessment: { status: "no later report", report_id: null, inspection_date: null, report_url: null, judgment: null, reports_between: null, inspector: null },
  };
}

describe("what the latest inspection found", () => {
  test("is every finding of the latest inspection that judged regulations, not compliant first, then by regulation", () => {
    const latest = latestFindings(reports(HISTORY), []);

    assert.equal(latest?.date, "2026-06-26");
    assert.deepEqual(
      latest?.findings.map(({ regulation, judgement }) => [regulation.number, judgement]),
      [
        [28, "not-compliant"],
        [5, "substantially-compliant"],
        [17, "substantially-compliant"],
        [18, "substantially-compliant"],
        [23, "substantially-compliant"],
      ],
    );
  });

  test("gives each the latest date the home gave to put it right, and none where it gave none", () => {
    const findings = [
      finding(2, 28, ["2026-09-30", "2026-12-15", null]),
      finding(2, 17, [null]),
      finding(2, 5, []),
      // The same regulation's finding at the inspection before: not this one's date.
      finding(1, 23, ["2025-12-15"]),
    ];

    const latest = latestFindings(reports(HISTORY), findings);

    assert.deepEqual(
      latest?.findings.map(({ regulation, dueBy }) => [regulation.number, dueBy]),
      [
        [28, "2026-12-15"],
        [5, undefined],
        [17, undefined],
        [18, undefined],
        [23, undefined],
      ],
    );
  });

  test("still lists the findings, without dates, when the findings can't be read", () => {
    const latest = latestFindings(reports(HISTORY), null);

    assert.equal(latest?.findings.length, 5);
    assert.ok(latest?.findings.every((found) => found.dueBy === undefined));
  });

  test("is nothing when the latest inspection found nothing, or no reports were read", () => {
    assert.equal(latestFindings(reports([row(9, "Residents' rights", { "1": "not-compliant", "2": "compliant" })]), []), null);
    assert.equal(latestFindings(null, []), null);
  });
});
