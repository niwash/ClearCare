// tests/findings.test.mjs
// The centre page's highlights and promise trails from GET /centres/{centre_id}/findings
// (lib/findings.ts, CCARE-207). Node strips the file's types, so it is loaded as it is.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { addFindings, commitment, excerpt, passage, toTrail } from "../lib/findings.ts";

const URL_ = (id) => `https://www.hiqa.ie/report-${id}.pdf`;

const inspection = (id, date) => ({ id, date, type: "Unannounced", reportUrl: URL_(id), regulationJudgements: true });

// Three inspections, oldest first, as getCentreReports returns them.
function reports(rows) {
  return {
    inspections: [inspection("1", "2023-05-10"), inspection("2", "2024-08-16"), inspection("3", "2025-06-25")],
    history: rows.map(([number, title, results]) => ({ regulation: { number, title }, results })),
    highlights: [],
    visitQuestions: [],
    trails: [],
  };
}

const NONE = { report_id: null, inspection_date: null, report_url: null, judgment: null, reports_between: null, inspector: null };

function finding(overrides) {
  const reportId = overrides.report_id ?? 3;
  return {
    report_id: reportId,
    inspection_date: { 1: "2023-05-10", 2: "2024-08-16", 3: "2025-06-25" }[reportId],
    report_url: URL_(reportId),
    regulation: "Regulation 28",
    title: "Fire precautions",
    judgment: "Not compliant",
    compliance_items: [],
    inspector: {
      text: "Regulation 28: Fire precautions\nThe kitchen ductwork had not\nbeen cleaned.\nJudgment: Not compliant",
      first_page: 11,
      last_page: 12,
    },
    provider_response: null,
    stated_deadlines: null,
    re_assessment: { status: "no later report", ...NONE },
    ...overrides,
  };
}

test("drops the heading and the Judgment line, and joins lines the PDF broke", () => {
  const text = "Regulation 28: Fire\nprecautions\nThe kitchen ductwork had not\nbeen cleaned.\n\nFire drills were late.\nJudgment: Not compliant";
  assert.deepEqual(passage(text, "Regulation 28", "Fire precautions", "inspector"), [
    "The kitchen ductwork had not been cleaned.",
    "Fire drills were late.",
  ]);
});

test("falls back to the first line when the report words the title differently", () => {
  const text = "Regulation 23: Governance\nThe provider had no audit.\nJudgment: Substantially compliant";
  assert.deepEqual(passage(text, "Regulation 23", "Governance and management", "inspector"), ["The provider had no audit."]);
});

test("drops the judgment and form wording at the top of a response", () => {
  const text =
    "Regulation 28: Fire precautions Not Compliant\nOutline how you are going to come into compliance with Regulation 28: Fire precautions:\nThe ductwork will be cleaned by 30/09/2024.";
  assert.deepEqual(passage(text, "Regulation 28", "Fire precautions", "response"), ["The ductwork will be cleaned by 30/09/2024."]);
});

test("an excerpt keeps whole sentences and marks where it stops", () => {
  assert.equal(excerpt(["Short one."]), "“Short one.”");
  const long = ["First sentence here.", "x".repeat(300) + "."];
  assert.equal(excerpt(long), "“First sentence here. …”");
  assert.equal(excerpt([`${"word ".repeat(80)}end.`]).endsWith("word…”"), true);
});

// As the extractor serves them: the PDF's line breaks, no blank lines, Word's bullet glyphs.
test("rebuilds paragraphs and list items from the PDF's lines", () => {
  const text = [
    "Regulation 28: Fire precautions",
    "Assurances regarding residents' safety in the event of a fire in the centre were not",
    "adequate as follows;",
    " The inspectors found gaps in the closure of a number of cross-",
    "corridor fire doors.",
    "• Intumescent strips were painted over.  Doors were wedged open.",
    "Staff had completed fire training and knew the evacuation procedures in the",
    "centre.",
    "Judgment: Substantially compliant",
  ].join("\n");
  assert.deepEqual(passage(text, "Regulation 28", "Fire precautions", "inspector"), [
    "Assurances regarding residents' safety in the event of a fire in the centre were not adequate as follows;",
    "• The inspectors found gaps in the closure of a number of cross-corridor fire doors.",
    "• Intumescent strips were painted over.",
    "• Doors were wedged open.",
    "Staff had completed fire training and knew the evacuation procedures in the centre.",
  ]);
});

// As the live data has them: the splitter's first commitment can start at the top of the form.
test("a commitment drops the form's words at the top, and keeps a bullet within it as •", () => {
  const first =
    "Regulation 9: Residents' rights\nSubstantially Compliant\nOutline how you are going to come into compliance with Regulation 9: Residents' rights:\nCare plans will be reviewed by 15th September 2026.";
  assert.equal(commitment(first, "Regulation 9", "Residents' rights"), "Care plans will be reviewed by 15th September 2026.");
  assert.equal(
    commitment("Checks will include:\n the call-bell\n the alarm, by May 2026.", "Regulation 9", "Residents' rights"),
    "Checks will include: • the call-bell • the alarm, by May 2026.",
  );
  assert.equal(commitment("Regulation 9: Residents' rights", "Regulation 9", "Residents' rights"), "Regulation 9: Residents' rights");
});

// As the live data has them: Word's "o" sub-bullet, at 149 homes.
test("Word's o sub-bullet starts a list item, and becomes • within one stretch of text", () => {
  assert.equal(
    commitment("o Residents guide will be updated by May 2026.", "Regulation 20", "Information for residents"),
    "Residents guide will be updated by May 2026.",
  );
  assert.equal(
    commitment("Completed on 08/01/2024\no PICS will check the rota.", "Regulation 24", "Contract for the provision of services"),
    "Completed on 08/01/2024 • PICS will check the rota.",
  );
  assert.deepEqual(passage("Doors were opened.\no The call bells were fixed.\no Staff were told.", "Regulation 17", "Premises", "response"), [
    "Doors were opened.",
    "• The call bells were fixed.",
    "• Staff were told.",
  ]);
});

// As the live data has them: the PDF repeats the form's heading where a response runs over a page,
// and Word's other bullets (square, tick, dot, diamond) start items too.
test("a response loses the form's heading where the PDF repeats it, and Word's other bullets start items", () => {
  const text = [
    "Regulation 4: Written policies and",
    "procedures",
    "Substantially Compliant",
    "Outline how you are going to come into compliance with Regulation 4: Written policies and procedures:",
    "All policies are being reviewed.",
    "Regulation 4: Written policies and procedures Substantially Compliant",
    `${String.fromCodePoint(0xf0a7)} The fire policy is updated.`,
    `${String.fromCodePoint(0xf0fc)} The complaints policy is updated.`,
    // Repeated without its judgment, then the "Outline how" line on its own.
    "Regulation 4: Written policies and procedures",
    "Outline how you are going to come into compliance with Regulation 4: Written policies and procedures:",
    // A bullet with no space after it.
    `${String.fromCodePoint(0xf0d8)}All staff have read them.`,
  ].join("\n");
  assert.deepEqual(passage(text, "Regulation 4", "Written policies and procedures", "response"), [
    "All policies are being reviewed.",
    "• The fire policy is updated.",
    "• The complaints policy is updated.",
    "• All staff have read them.",
  ]);
  // The provider quoting the regulation itself, after the form's words, is their own words, so it stays.
  const quoting = [
    "Regulation 4: Written policies and procedures",
    "Not Compliant",
    "Outline how you are going to come into compliance with Regulation 4: Written policies and procedures:",
    "Regulation 4: The registered provider shall prepare policies.",
  ].join("\n");
  assert.deepEqual(passage(quoting, "Regulation 4", "Written policies and procedures", "response"), [
    "Regulation 4: The registered provider shall prepare policies.",
  ]);
  // So is a sentence that the PDF breaks just before the regulation's name (CCARE-388).
  const naming = [
    "Regulation 23: Governance and management",
    "Substantially Compliant",
    "Outline how you are going to come into compliance with Regulation 23: Governance and management:",
    "Audits will ensure that compliance with",
    "Regulation 23: Governance and Management is sustained.",
  ].join("\n");
  assert.deepEqual(passage(naming, "Regulation 23", "Governance and management", "response"), [
    "Audits will ensure that compliance with Regulation 23: Governance and Management is sustained.",
  ]);
});

test("a stated deadline drops its bullet and line breaks", () => {
  const base = reports([[28, "Fire precautions", { 1: "substantially-compliant" }]]);
  const deadline = {
    text: "- Works will be completed\nby 31/05/2025.",
    stated_deadline: "2023-05-31",
    stated_deadline_text: "31/05/2025",
    deadline_precision: "day",
    page: 22,
    last_page: 22,
  };
  const promised = finding({ report_id: 1, stated_deadlines: [deadline], re_assessment: { status: "not re-assessed", ...NONE } });
  const result = addFindings(base, [promised]);
  assert.equal(result.trails[0].promises[0].quote, "Works will be completed by 31/05/2025.");
});

test("no findings leaves the reports as they are", () => {
  const base = reports([]);
  assert.equal(addFindings(base, null), base);
  assert.equal(addFindings(base, []), base);
});

test("a regulation not compliant at the latest inspection gets a highlight and a trail", () => {
  const base = reports([[28, "Fire precautions", { 3: "not-compliant" }]]);
  const result = addFindings(base, [finding({})]);
  assert.equal(result.highlights.length, 1);
  const [highlight] = result.highlights;
  assert.equal(highlight.rule, "not-compliant-latest");
  assert.deepEqual(highlight.dates, ["2025-06-25"]);
  assert.equal(highlight.text, "“The kitchen ductwork had not been cleaned.”");
  assert.deepEqual(highlight.sources, ["Inspector · report pp. 11–12"]);
  assert.equal(highlight.regulation, base.history[0].regulation, "reuses the history table's title");

  const [trail] = result.trails;
  assert.equal(trail.finding.inspectionId, "3");
  assert.deepEqual(trail.finding.source, {
    document: "report",
    page: 11,
    lastPage: 12,
    context: "Inspector",
    url: `${URL_(3)}#page=11`,
  });
  assert.equal(trail.followUp, undefined, "no later report");
});

test("a regulation found at the last inspections in a row traces the finding before the latest", () => {
  const base = reports([[28, "Fire precautions", { 1: "compliant", 2: "substantially-compliant", 3: "not-compliant" }]]);
  const earlier = finding({
    report_id: 2,
    judgment: "Substantially compliant",
    compliance_items: [{ regulation: "Regulation 28(1)(a)", risk_rating: "Yellow", date_to_comply: "2024-10-16" }],
    stated_deadlines: [
      {
        text: "The ductwork will be cleaned by 30/09/2024.",
        stated_deadline: "2024-09-30",
        stated_deadline_text: "30/09/2024",
        deadline_precision: "day",
        page: 18,
        last_page: 18,
      },
    ],
    re_assessment: {
      status: "re-assessed",
      report_id: 3,
      inspection_date: "2025-06-25",
      report_url: URL_(3),
      judgment: "Not Compliant",
      reports_between: 0,
      inspector: { text: "Regulation 28: Fire precautions\nStill not cleaned.\nJudgment: Not compliant", first_page: 9, last_page: 9 },
    },
  });
  const result = addFindings(base, [finding({}), earlier]);
  assert.equal(result.highlights[0].rule, "repeated");
  assert.deepEqual(result.highlights[0].dates, ["2024-08-16", "2025-06-25"]);

  const [trail] = result.trails;
  assert.equal(trail.finding.inspectionId, "2");
  assert.equal(trail.finding.risk, "yellow");
  assert.deepEqual(trail.datesToComply, ["2024-10-16"]);
  assert.deepEqual(
    trail.promises.map(({ label, due, quote }) => ({ label, due, quote })),
    [{ label: "A", due: "30/09/2024", quote: "The ductwork will be cleaned by 30/09/2024." }],
  );
  assert.equal(trail.followUp.inspectionId, "3");
  assert.equal(trail.followUp.judgement, "not-compliant");
  assert.deepEqual(trail.followUp.quotes, ["Still not cleaned."]);
  assert.equal(trail.followUp.between, undefined);
});

test("a repeated issue also carries the plan that answers its latest finding (CCARE-386)", () => {
  const base = reports([[28, "Fire precautions", { 2: "not-compliant", 3: "not-compliant" }]]);
  const latest = finding({
    compliance_items: [{ regulation: "Regulation 28(1)(b)", risk_rating: "Red", date_to_comply: "2025-07-01" }],
    provider_response: { text: "Regulation 28: Fire precautions\nNot Compliant\nThe fire exit was repaired.", first_page: 22, last_page: 23 },
  });
  const before = finding({ report_id: 2, re_assessment: { ...NONE, status: "re-assessed", report_id: 3, judgment: "Not compliant" } });
  const [trail] = addFindings(base, [latest, before]).trails;
  assert.equal(trail.finding.inspectionId, "2", "the story still starts at the finding before");
  assert.equal(trail.latest.finding.inspectionId, "3");
  assert.equal(trail.latest.finding.risk, "red");
  assert.deepEqual(trail.latest.response, {
    quotes: ["The fire exit was repaired."],
    source: { document: "plan", page: 22, lastPage: 23, url: `${URL_(3)}#page=22` },
  });
  assert.deepEqual(trail.latest.datesToComply, ["2025-07-01"]);
  assert.equal(trail.latest.followUp, undefined);

  // Found once, the trail is the latest finding's own.
  const once = addFindings(reports([[28, "Fire precautions", { 3: "not-compliant" }]]), [latest]);
  assert.equal(once.trails[0].latest, undefined);
});

const deadline = (stated_deadline) => ({
  text: "Fire doors will be replaced.",
  stated_deadline,
  stated_deadline_text: stated_deadline,
  deadline_precision: "day",
  page: 15,
  last_page: 15,
});

const responseOf = (text, stated_deadlines = null) =>
  toTrail(
    finding({ provider_response: { text, first_page: 18, last_page: 18 }, stated_deadlines }),
    { number: 28, title: "Fire precautions" },
    reports([]).inspections,
  );

test("the whole response is kept beside the passages that state a deadline", () => {
  const trail = responseOf("Staff will be trained in evacuation.\nThis will be completed by 31 March 2026.", [
    { ...deadline("2026-03-31"), text: "This will be completed by 31 March 2026." },
  ]);
  assert.deepEqual(trail.promises.map(({ quote }) => quote), ["This will be completed by 31 March 2026."]);
  assert.deepEqual(trail.response.quotes, ["Staff will be trained in evacuation. This will be completed by 31 March 2026."]);
  assert.equal(trail.response.hiqaComment, undefined);
});

// As the live reports word it, among the provider's words.
test("HIQA's comment on a plan is quoted, and the response stays as it is printed", () => {
  const usual =
    "The compliance plan response from the registered provider does not adequately assure the chief inspector that the action will result in compliance with the regulations";
  for (const [text, comment] of [
    // At the end, broken over lines as the PDF has it.
    [`Doors will be replaced.\n${usual.replace("registered provider", "registered\nprovider")}.`, `${usual}.`],
    // In quotation marks of its own, or running into the provider's next words.
    [`'${usual}’\nDoors will be replaced.`, usual],
    [`${usual} Doors will be replaced.`, usual],
    // One on a single point of the plan, which would be cut short, then the one on the whole plan.
    [`Point 1 of ${usual.replace("The", "the")}.\n2. Doors will be replaced.\n${usual}.`, `${usual}.`],
    ...[
      "This action proposed to address the regulatory non-compliance does not adequately assure the chief inspector that the actions will result in compliance with the regulations.",
      "The compliance plan received did not adequately assure the Office of the Chief Inspector that the proposed actions will result in compliance with the regulations/standards.",
      "The compliance plan response from the Provider did not adequately assure the Health Information and Quality Authority that the actions will result in compliance with the Regulation 28.",
      "The compliance plan from the registered provider does not adequately assure the Chief Inspector that the action will result in compliance with Regulation 28: Fire precautions.",
    ].map((other) => [`Doors will be replaced.\n${other}`, other]),
  ]) {
    const { response } = responseOf(text);
    assert.equal(response.hiqaComment, comment, text);
    assert.deepEqual(response.quotes, passage(text, "Regulation 28", "Fire precautions", "response"), text);
  }

  // A provider's own assurance is the provider's.
  const own = "The registered provider assures the Chief Inspector that the actions will result in compliance with the regulations.";
  assert.equal(responseOf(own).response.hiqaComment, undefined);
});

test("a report HIQA no longer has online keeps its passages but no link to it (CCARE-236)", () => {
  const base = reports([[28, "Fire precautions", { 2: "substantially-compliant", 3: "not-compliant" }]]);
  // getCentreReports leaves out the link of a report no longer online: here the one of 2024 and,
  // for the follow-up, the latest.
  const offline = (ids) => ({ ...base, inspections: base.inspections.map(({ reportUrl, ...rest }) => (ids.includes(rest.id) ? rest : { ...rest, reportUrl })) });
  const earlier = (followUpUrl) =>
    finding({
      report_id: 2,
      judgment: "Substantially compliant",
      re_assessment: {
        status: "re-assessed",
        report_id: 3,
        inspection_date: "2025-06-25",
        report_url: followUpUrl,
        judgment: "Not Compliant",
        reports_between: 0,
        inspector: { text: "Regulation 28: Fire precautions\nStill not cleaned.\nJudgment: Not compliant", first_page: 9, last_page: 9 },
      },
    });

  // The 2024 report is gone: its passage is quoted with no link, and the 2025 one keeps its own.
  const [trail] = addFindings(offline(["2"]), [finding({}), earlier(URL_(3))]).trails;
  assert.deepEqual(trail.finding.quotes, ["The kitchen ductwork had not been cleaned."]);
  assert.equal(trail.finding.source.url, undefined);
  assert.equal(trail.finding.source.page, 11, "still says where in the report");
  assert.equal(trail.followUp.source.url, `${URL_(3)}#page=9`);
  // Where the follow-up has no link of its own and the finding's stands in, that one is gone too.
  assert.equal(addFindings(offline(["2"]), [finding({}), earlier(null)]).trails[0].followUp.source.url, undefined);

  // The 2025 report is gone: the highlight and the follow-up lose their links, the 2024 passage keeps its.
  const latestOffline = addFindings(offline(["3"]), [finding({}), earlier(URL_(3))]);
  assert.equal(latestOffline.highlights[0].reportUrl, undefined);
  assert.equal(latestOffline.trails[0].followUp.source.url, undefined);
  assert.equal(latestOffline.trails[0].finding.source.url, `${URL_(2)}#page=11`);
});

// The rule for earlier findings (CCARE-385): not judged again in any later report.
const notJudgedSince = { status: "not re-assessed", ...NONE };

test("a Not compliant finding stays listed when later inspections skip the regulation", () => {
  const base = reports([[28, "Fire precautions", { 1: "not-compliant" }]]);
  const result = addFindings(base, [finding({ report_id: 1, re_assessment: notJudgedSince })]);
  const [highlight] = result.highlights;
  assert.equal(highlight.rule, "not-rejudged");
  assert.equal(highlight.judgement, "not-compliant");
  assert.deepEqual(highlight.dates, ["2023-05-10"]);
  assert.equal(highlight.text, "“The kitchen ductwork had not been cleaned.”");

  const [trail] = result.trails;
  assert.equal(trail.followUp.inspectionId, "2", "the first inspection after the finding");
  assert.equal(trail.followUp.judgement, "not-assessed");
  assert.equal(trail.followUp.notAssessedSince, 1);
});

test("a later judgement of any grade ends it", () => {
  for (const [judgment, result] of [
    ["Compliant", "compliant"],
    ["Substantially compliant", "substantially-compliant"],
    ["Not compliant", "not-compliant"],
  ]) {
    const base = reports([[28, "Fire precautions", { 1: "not-compliant", 2: result }]]);
    const old = finding({ report_id: 1, re_assessment: { ...NONE, status: "re-assessed", report_id: 2, judgment } });
    const later = result === "compliant" ? [] : [finding({ report_id: 2, judgment, re_assessment: notJudgedSince })];
    const dates = addFindings(base, [old, ...later]).highlights.flatMap((highlight) => highlight.dates);
    // Judged Not compliant again and then skipped, the later finding is the one listed.
    assert.deepEqual(dates, result === "not-compliant" ? ["2024-08-16"] : [], judgment);
  }
});

test("a finding whose date to comply is after the latest inspection is listed", () => {
  const base = reports([[28, "Fire precautions", { 2: "not-compliant" }]]);
  const item = { regulation: "Regulation 28(1)(a)", risk_rating: "Orange", date_to_comply: "2026-01-31" };
  const result = addFindings(base, [finding({ report_id: 2, compliance_items: [item], re_assessment: notJudgedSince })]);
  assert.deepEqual(result.highlights.map(({ rule }) => rule), ["not-rejudged"]);
  assert.deepEqual(result.trails[0].datesToComply, ["2026-01-31"]);
});

test("a Substantially compliant finding is listed once when the deadlines the provider stated have passed", () => {
  const base = reports([[28, "Fire precautions", { 1: "substantially-compliant" }]]);
  const promised = finding({
    report_id: 1,
    judgment: "Substantially compliant",
    stated_deadlines: [deadline("2023-07-31"), deadline("2023-09-30")],
    re_assessment: notJudgedSince,
  });
  const { highlights } = addFindings(base, [promised]);
  assert.deepEqual(highlights.map(({ rule, judgement }) => [rule, judgement]), [["not-rejudged", "substantially-compliant"]]);
});

test("a Substantially compliant finding with no stated deadline that has passed is not listed", () => {
  const base = reports([[28, "Fire precautions", { 1: "substantially-compliant" }]]);
  for (const stated_deadlines of [null, [deadline("2025-12-31")]]) {
    const open = finding({ report_id: 1, judgment: "Substantially compliant", stated_deadlines, re_assessment: notJudgedSince });
    assert.deepEqual(addFindings(base, [open]).highlights, []);
  }
});

test("current issues come first, then earlier findings, newest first", () => {
  const base = reports([
    [5, "Individual assessment and care plan", { 1: "not-compliant" }],
    [9, "Residents' rights", { 2: "substantially-compliant", 3: "substantially-compliant" }],
    [17, "Premises", { 2: "not-compliant" }],
    [28, "Fire precautions", { 3: "not-compliant" }],
  ]);
  const of = (number, report_id, overrides) => finding({ regulation: `Regulation ${number}`, report_id, ...overrides });
  const result = addFindings(base, [
    of(5, 1, { re_assessment: notJudgedSince }),
    of(9, 3, { judgment: "Substantially compliant" }),
    of(17, 2, { re_assessment: notJudgedSince }),
    of(28, 3, {}),
  ]);
  const numbers = (list) => list.map(({ regulation }) => regulation.number);
  assert.deepEqual(numbers(result.highlights), [28, 9, 17, 5]);
  assert.deepEqual(numbers(result.trails), [28, 9, 17, 5]);
});

test("findings of reports not on the timeline are left out", () => {
  const base = reports([[28, "Fire precautions", { 3: "not-compliant" }]]);
  assert.deepEqual(addFindings(base, [finding({ report_id: 99 })]).highlights, []);
});

test("the next judgment is shown as printed when it isn't one of HIQA's three, and ties are flagged", () => {
  const { inspections } = reports([]);
  const regulation = { number: 28, title: "Fire precautions" };
  const odd = toTrail(
    finding({ report_id: 1, re_assessment: { ...NONE, status: "re-assessed", report_id: 3, judgment: "Not applicable", reports_between: 1 } }),
    regulation,
    inspections,
  );
  assert.equal(odd.followUp.judgement, "not-assessed");
  assert.equal(odd.followUp.printedJudgement, "Not applicable");
  assert.equal(odd.followUp.between, 1);

  const tie = toTrail(finding({ report_id: 1, re_assessment: { ...NONE, status: "order unknown" } }), regulation, inspections);
  assert.equal(tie.followUp, undefined);
  assert.equal(tie.orderUnknown, true);
});

test("no trail without the inspector's words", () => {
  const { inspections } = reports([]);
  assert.equal(toTrail(finding({ inspector: null }), { number: 28, title: "Fire precautions" }, inspections), null);
});
