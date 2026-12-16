// lib/findings.ts
// What the inspectors found and what providers promised, from GET /centres/{centre_id}/findings
// (CentreFindingsResult in api/openapi.yaml, CCARE-206), turned into the centre page's highlights
// and promise trails (CCARE-207). Every quote is the report's own words: the rules below only
// choose which findings come first. No runtime imports, so the tests can load it as it is.
import type { CentreReports, Highlight, Inspection, ISODate, Judgement, PromiseTrail, Regulation, SourceRef } from "./centres";

// A passage of a report, verbatim, with the PDF pages it spans (cover included).
export interface ReportText {
  text: string;
  first_page: number;
  last_page: number;
}

// A commitment in the provider's response with the deadline it states. A span can combine
// actions or carry context (ADR-0017), so it is shown as written, not as one tidy promise.
export interface StatedDeadline {
  text: string;
  stated_deadline: ISODate;
  stated_deadline_text: string;
  deadline_precision: "day" | "month";
  page: number;
  last_page: number;
}

export type ReAssessmentStatus = "re-assessed" | "not re-assessed" | "no later report" | "order unknown";

// When the regulation was next judged (ADR-0024). Everything but status is null unless it was
// re-assessed. Any later judgment counts, not only Compliant.
export interface ReAssessment {
  status: ReAssessmentStatus;
  report_id: number | null;
  inspection_date: ISODate | null;
  report_url: string | null;
  judgment: string | null;
  reports_between: number | null;
  inspector: ReportText | null;
}

export interface Finding {
  report_id: number;
  inspection_date: ISODate | null;
  report_url: string;
  regulation: string; // "Regulation 28"
  title: string;
  judgment: string; // as printed, in any case
  compliance_items: { regulation: string; risk_rating: string | null; date_to_comply: ISODate | null }[];
  inspector: ReportText | null;
  provider_response: ReportText | null;
  stated_deadlines: StatedDeadline[] | null; // null when there's no response or it wasn't split
  re_assessment: ReAssessment;
}

export interface CentreFindingsResult {
  centre_id: string;
  findings: Finding[];
}

type Judged = Exclude<Judgement, "not-assessed">;

// The reports print judgments in either case ("Not compliant", "Not Compliant"). Anything else
// is not one of HIQA's three.
export function toJudgement(judgment: string): Judged | undefined {
  switch (judgment.trim().toLowerCase().replace(/\s+/g, " ")) {
    case "compliant":
      return "compliant";
    case "substantially compliant":
      return "substantially-compliant";
    case "not compliant":
      return "not-compliant";
  }
}

const RANK: Record<Judged, number> = { compliant: 0, "substantially-compliant": 1, "not-compliant": 2 };
const RULE_ORDER: Highlight["rule"][] = ["not-compliant-latest", "repeated", "not-rejudged"];

// --- The report text -------------------------------------------------------------------------

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Words that may wrap onto a new line in the PDF.
const words = (text: string) => text.trim().split(/\s+/).map(escape).join("\\s+");
const collapse = (text: string) => text.replace(/\s+/g, " ").trim();

// The heading the extractor starts each passage with, "Regulation 28: Fire precautions". The
// report's own heading can word the title differently from Appendix 1, so failing that, the
// first line goes if it is a regulation heading.
function withoutHeading(text: string, regulation: string, title: string) {
  const exact = new RegExp(`^\\s*${words(regulation)}\\s*:\\s*${words(title)}`, "i");
  if (exact.test(text)) return text.replace(exact, "");
  return text.replace(/^\s*Regulation\s+\d+\s*:[^\n]*/i, "");
}

// Word's Symbol and Wingdings bullets as the PDFs extract them, which show as boxes: U+F0B7 (the
// usual bullet), U+F0D8 (arrow), U+F0A7 (square), U+F0FC (tick), U+F06C (dot) and U+F076 (diamond),
// all found in the live reports. Built from code points, as the characters themselves are invisible.
const WORD_BULLETS = String.fromCodePoint(0xf0b7, 0xf0d8, 0xf0a7, 0xf0fc, 0xf06c, 0xf076);
// Any bullet starting a line: Word's, "•", "·", "▪", "●", Word's "o" sub-bullet, or a provider's "- ".
// Word's may come with no space after them, and a few items have two bullets in a row.
const BULLET = new RegExp(String.raw`^\s*(?:[${WORD_BULLETS}]\s*|[•·▪●o-]\s+)+`);
// Word's "o" sub-bullet starting a line within one stretch of text. Only at a line's start, where
// a lone "o" is never a word.
const LINE_O_BULLET = /\n\s*o\s+/g;
// A bullet partway along a line, where two items share one: only glyphs that are never punctuation.
const INLINE_BULLET = new RegExp(String.raw`\s+([${WORD_BULLETS}]\s*|•\s+)`, "g");
// Word's bullets within one stretch of text, which becomes one line.
const INLINE_WORD_BULLET = new RegExp(String.raw`\s*[${WORD_BULLETS}]\s*`, "g");
// The prefix a list item's paragraph carries, for the page to show it as a list.
export const LIST_ITEM = "• ";

// The extracted text keeps the PDF's line breaks and has no blank lines, so paragraphs are
// rebuilt: a bullet starts a list item, and a line that ends a sentence well short of the
// passage's full width ends its paragraph. A word hyphenated across lines is joined again.
function paragraphs(body: string): string[] {
  const lines = body
    // Two items can share a PDF line.
    .replace(INLINE_BULLET, "\n$1")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const width = Math.max(0, ...lines.map((line) => line.length));
  const result: string[] = [];
  let current = "";
  let item = false;
  let previous = "";
  const flush = () => {
    const text = collapse(current);
    if (text) result.push(item ? `${LIST_ITEM}${text}` : text);
    current = "";
  };
  for (const line of lines) {
    const bullet = line.match(BULLET);
    if (bullet) {
      flush();
      item = true;
      current = line.slice(bullet[0].length);
    } else if (current && /[.:;!?]["”’)]?$/.test(previous) && previous.length < width * 0.75) {
      flush();
      item = false;
      current = line;
    } else if (/[A-Za-z]-$/.test(current) && /^[a-z]/.test(line)) {
      current += line;
    } else {
      current = current ? `${current} ${line}` : line;
    }
    previous = line;
  }
  flush();
  return result;
}

// One stretch of text on its own: no line breaks, and no bullet at the start. A bullet within it
// (Word's glyphs, which show as boxes, or its "o" sub-bullet) becomes "•", as one line can't be a list.
export const plain = (text: string) =>
  collapse(text.replace(BULLET, "").replace(LINE_O_BULLET, " • ").replace(INLINE_WORD_BULLET, " • ")).replace(/([A-Za-z])- (?=[a-z])/g, "$1-");

// What the response form puts before the provider's own words: the regulation's heading, its
// judgment, and "Outline how you are going to come into compliance with Regulation N: Title:".
// The PDF repeats the form's header where a response runs over a page: the heading (when it matches
// the regulation exactly) with or without its judgment, and the "Outline how" line, so those come
// off at the start of any line. A heading with other words after it on its line is the provider's own
// sentence, broken there by the PDF, and stays (CCARE-388).
function withoutFormLead(text: string, regulation: string, title: string) {
  const outline = new RegExp(String.raw`^[ \t]*Outline how you are going to come into compliance with\s+Regulation\s+\d+\s*:[^:]*:`, "gim");
  const heading = new RegExp(
    String.raw`^[ \t]*${words(regulation)}\s*:\s*${words(title)}(?:\s+(?:(?:Not|Substantially)\s+)?Compliant\b)?[ \t]*$`,
    "gim",
  );
  return withoutHeading(text, regulation, title)
    .replace(/^\s*(?:Not|Substantially)?\s*Compliant\b/i, "")
    .replace(heading, "")
    .replace(outline, "");
}

// A commitment, as one line. The first one in a response can start at the top of the form, so
// the form's words come off it too, unless they're all there is.
export const commitment = (text: string, regulation: string, title: string) =>
  plain(withoutFormLead(text, regulation, title)) || plain(text);

// HIQA's comment on a plan it isn't assured by, which the report prints among the provider's words:
// "The compliance plan response from the registered provider does not adequately assure the chief
// inspector that the action will result in compliance with the regulations." Its first and last words
// vary, and the full stop can be missing. The capital keeps out "Point 1 of the compliance plan …", which
// would be quoted cut short. Right for all 317 on the site in December 2026.
const HIQA_COMMENT =
  /Th(?:e|is) (?:compliance plan|actions? proposed)[^.]*? not adequately assure the [^.]*? compliance with (?:the [Rr]egulation(?: \d+|s(?:(?:\/| and )standards)?)?|[^.]*)\.?/;

// The paragraphs of a passage, without the parts the page already says: the heading and the
// inspector's "Judgment:" line, or the form's words at the top of a response.
// List items start with LIST_ITEM.
export function passage(text: string, regulation: string, title: string, kind: "inspector" | "response"): string[] {
  const body =
    kind === "inspector"
      ? withoutHeading(text, regulation, title).replace(/\s*Judge?ment\s*:\s*(?:Not compliant|Substantially compliant|Compliant)\s*$/i, "")
      : withoutFormLead(text, regulation, title);
  return paragraphs(body);
}

// The opening of a passage for the short list: whole sentences up to about 240 characters, with
// an ellipsis where it stops early.
export function excerpt(paragraphs: string[], limit = 240): string {
  const text = paragraphs.map((paragraph) => paragraph.replace(LIST_ITEM, "")).join(" ");
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z“"(])/);
  let kept = sentences[0];
  if (kept.length > limit + 80) {
    kept = kept.slice(0, limit).replace(/\s+\S*$/, "");
  } else {
    for (const sentence of sentences.slice(1)) {
      if (kept.length + 1 + sentence.length > limit) break;
      kept += ` ${sentence}`;
    }
  }
  // After a whole sentence the ellipsis gets a space, so it doesn't run into the full stop.
  const more = kept.length < text.length ? (/[.!?]$/.test(kept) ? " …" : "…") : "";
  return `“${kept}${more}”`;
}

const pages = (first: number, last: number) => (first === last ? `p. ${first}` : `pp. ${first}–${last}`);
// The report opens at the page in most browsers' PDF viewers. None without a link to the report.
const pageUrl = (url: string | null, page: number) => (url ? `${url}#page=${page}` : undefined);

function source(document: SourceRef["document"], url: string | null, first: number, last: number, context?: string): SourceRef {
  return { document, page: first, ...(last > first && { lastPage: last }), ...(context && { context }), ...(url && { url: pageUrl(url, first) }) };
}

// A report's link, or none when the report is on the timeline without one because HIQA no longer
// has it online (CCARE-236): the passage is still quoted, but hiqa.ie answers 403 for the file.
function linkTo(reportId: number | null, url: string | null, inspections: Inspection[]) {
  const inspection = inspections.find((candidate) => candidate.id === String(reportId));
  return inspection && !inspection.reportUrl ? null : url;
}

// --- Highlights and trails -------------------------------------------------------------------

export const regulationNumber = (regulation: string) => Number(regulation.match(/\d+/)?.[0]) || undefined;

// Adds the highlights and promise trails to what the reports already say. Only findings of
// reports on the timeline are used, so every date and link on the page agrees.
export function addFindings(reports: CentreReports, findings: Finding[] | null): CentreReports {
  if (!findings?.length) return reports;
  const { inspections, history } = reports;
  const position = new Map(inspections.map((inspection, index) => [inspection.id, index]));

  // Each regulation's findings, newest inspection first.
  const byRegulation = new Map<number, Finding[]>();
  for (const finding of findings) {
    const number = regulationNumber(finding.regulation);
    if (!number || !position.has(String(finding.report_id)) || !toJudgement(finding.judgment)) continue;
    byRegulation.set(number, [...(byRegulation.get(number) ?? []), finding]);
  }
  for (const list of byRegulation.values()) {
    list.sort((a, b) => position.get(String(b.report_id))! - position.get(String(a.report_id))!);
  }

  const judged = inspections.filter((inspection) => inspection.regulationJudgements);
  const latestJudged = judged.at(-1);
  const highlights: Highlight[] = [];
  const trails: PromiseTrail[] = [];

  for (const [number, list] of byRegulation) {
    const row = history.find((candidate) => candidate.regulation.number === number);
    // The same title as the history table, where the regulation is in it.
    const regulation: Regulation = row?.regulation ?? { number, title: list[0].title };
    const atInspection = (inspection: Inspection) => list.find((finding) => String(finding.report_id) === inspection.id);

    // Not fully compliant at each of the last inspections that judged regulations, up to the latest.
    const run: Inspection[] = [];
    for (const inspection of [...judged].reverse()) {
      const result = row?.results[inspection.id];
      if (!result || result === "compliant") break;
      run.unshift(inspection);
    }

    const newest = list[0];
    let chosen: { highlight: Highlight; traced: Finding; latest?: Finding } | undefined;
    if (run.length >= 2) {
      const latest = atInspection(run.at(-1)!) ?? newest;
      const before = atInspection(run.at(-2)!);
      // The trail follows the finding before, so it shows what was promised and what the latest
      // inspection then found, and ends with the plan that answers the latest.
      chosen = {
        highlight: inspectorHighlight("repeated", latest, regulation, run.map((inspection) => inspection.date), inspections),
        traced: before ?? latest,
        ...(before && { latest }),
      };
    } else if (latestJudged && String(newest.report_id) === latestJudged.id && toJudgement(newest.judgment) === "not-compliant") {
      chosen = { highlight: inspectorHighlight("not-compliant-latest", newest, regulation, [latestJudged.date], inspections), traced: newest };
    } else if (isEarlierFinding(newest, inspections.at(-1)!)) {
      // A report without an inspection date isn't on the timeline, so this one has its date.
      chosen = { highlight: inspectorHighlight("not-rejudged", newest, regulation, [newest.inspection_date!], inspections), traced: newest };
    }
    if (!chosen) continue;

    highlights.push(chosen.highlight);
    const trail = toTrail(chosen.traced, regulation, inspections);
    const latest = chosen.latest && toTrail(chosen.latest, regulation, inspections);
    if (trail) trails.push({ ...trail, ...(latest && { latest }) });
  }

  // The current issues, then the earlier findings, newest first. Within each, worst first, then by
  // rule, then by regulation number.
  const earlierDate = ({ rule, dates }: Highlight) => (rule === "not-rejudged" ? dates[0] : "");
  highlights.sort(
    (a, b) =>
      Number(a.rule === "not-rejudged") - Number(b.rule === "not-rejudged") ||
      earlierDate(b).localeCompare(earlierDate(a)) ||
      RANK[b.judgement] - RANK[a.judgement] ||
      RULE_ORDER.indexOf(a.rule) - RULE_ORDER.indexOf(b.rule) ||
      a.regulation.number - b.regulation.number,
  );
  const order = new Map(highlights.map((highlight, index) => [highlight.regulation.number, index]));
  trails.sort((a, b) => order.get(a.regulation.number)! - order.get(b.regulation.number)!);

  return { ...reports, highlights, trails };
}

function inspectorHighlight(rule: Highlight["rule"], finding: Finding, regulation: Regulation, dates: ISODate[], inspections: Inspection[]): Highlight {
  const judgement = toJudgement(finding.judgment)!;
  const url = linkTo(finding.report_id, finding.report_url, inspections);
  const text = finding.inspector && passage(finding.inspector.text, finding.regulation, finding.title, "inspector");
  if (!finding.inspector || !text?.length) {
    return { rule, judgement, dates, regulation, text: "Read what the inspector wrote in the report.", sources: [], ...(url && { reportUrl: url }) };
  }
  const { first_page, last_page } = finding.inspector;
  return {
    rule,
    judgement,
    dates,
    regulation,
    text: excerpt(text),
    passage: text,
    sources: [`Inspector · report ${pages(first_page, last_page)}`],
    ...(url && { reportUrl: pageUrl(url, first_page) }),
  };
}

// Whether a regulation's newest finding is still worth reading about though later reports judged
// other regulations and not this one (CCARE-385): it was judged Not compliant, or the provider
// stated a deadline that had passed by the latest inspection. Nobody has said whether it was put
// right. Its date to comply plays no part: a finding due after the latest inspection would
// otherwise leave the page until another inspection.
function isEarlierFinding(newest: Finding, latest: Inspection) {
  return (
    newest.re_assessment.status === "not re-assessed" &&
    (toJudgement(newest.judgment) === "not-compliant" ||
      Boolean(newest.stated_deadlines?.some((candidate) => candidate.stated_deadline < latest.date)))
  );
}

// The trail of one finding: what the inspector found, what the provider said they would do, and
// when the regulation was next judged. None without the inspector's words to start from.
export function toTrail(finding: Finding, regulation: Regulation, inspections: Inspection[]): PromiseTrail | null {
  const quotes = finding.inspector && passage(finding.inspector.text, finding.regulation, finding.title, "inspector");
  if (!finding.inspector || !quotes?.length) return null;

  const url = linkTo(finding.report_id, finding.report_url, inspections);
  const risks = [...new Set(finding.compliance_items.map((item) => item.risk_rating?.trim().toLowerCase()).filter(Boolean))];
  const datesToComply = [...new Set(finding.compliance_items.map((item) => item.date_to_comply).filter((date) => date !== null))];
  const promises = (finding.stated_deadlines ?? []).map((deadline, index) => ({
    label: String.fromCharCode(65 + index), // "A", "B"…
    quote: commitment(deadline.text, finding.regulation, finding.title),
    due: deadline.stated_deadline_text,
    source: source("plan", url, deadline.page, deadline.last_page),
  }));
  const response = finding.provider_response;
  const responseText = response ? passage(response.text, finding.regulation, finding.title, "response") : [];
  const hiqaComment = response && plain(response.text).match(HIQA_COMMENT)?.[0];

  return {
    regulation,
    finding: {
      inspectionId: String(finding.report_id),
      judgement: toJudgement(finding.judgment)!,
      ...(risks.length > 0 && { risk: risks.join(" and ") }),
      quotes,
      source: source("report", url, finding.inspector.first_page, finding.inspector.last_page, "Inspector"),
    },
    promises,
    ...(response &&
      responseText.length > 0 && {
        response: {
          quotes: responseText,
          ...(hiqaComment && { hiqaComment }),
          // Not "Provider": the passage can end with the inspector's own comment on the plan.
          source: source("plan", url, response.first_page, response.last_page),
        },
      }),
    ...(datesToComply.length > 0 && { datesToComply }),
    ...followUp(finding, inspections),
  };
}

function followUp(finding: Finding, inspections: Inspection[]): Pick<PromiseTrail, "followUp" | "orderUnknown"> {
  const reAssessment = finding.re_assessment;
  switch (reAssessment.status) {
    case "re-assessed": {
      const judgement = toJudgement(reAssessment.judgment ?? "");
      const quotes =
        reAssessment.inspector && passage(reAssessment.inspector.text, finding.regulation, finding.title, "inspector");
      return {
        followUp: {
          inspectionId: String(reAssessment.report_id),
          date: reAssessment.inspection_date ?? undefined,
          judgement: judgement ?? "not-assessed",
          ...(!judgement && reAssessment.judgment && { printedJudgement: reAssessment.judgment }),
          ...(reAssessment.inspector &&
            quotes?.length && {
              quotes,
              source: source(
                "report",
                // Each link is checked against its own report, the finding's when it stands in.
                reAssessment.report_url
                  ? linkTo(reAssessment.report_id, reAssessment.report_url, inspections)
                  : linkTo(finding.report_id, finding.report_url, inspections),
                reAssessment.inspector.first_page,
                reAssessment.inspector.last_page,
                "Inspector",
              ),
            }),
          ...(reAssessment.reports_between ? { between: reAssessment.reports_between } : {}),
        },
      };
    }
    case "not re-assessed": {
      const index = inspections.findIndex((inspection) => inspection.id === String(finding.report_id));
      const later = inspections.slice(index + 1);
      if (later.length === 0) return {};
      return {
        followUp: {
          inspectionId: later[0].id,
          judgement: "not-assessed",
          ...(later.length > 1 && { notAssessedSince: later.length - 1 }),
        },
      };
    }
    case "order unknown":
      return { orderUnknown: true };
    default:
      return {};
  }
}
