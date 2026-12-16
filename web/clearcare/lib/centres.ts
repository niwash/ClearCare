// lib/centres.ts
// What the centre page shows: the register entry from GET /centres/{centre_id}, and what the
// inspection reports say. Dates are ISO strings ("2026-04-10").
// Anything the page can work out itself (latest report, "same"/"worse" labels, links
// between the grid of judgments and the promise trails) is derived, not sent.
import { cache } from "react";
import { getCentreEvents, noLongerOnlineReportIds } from "./events";
import { toJudgement, type CentreFindingsResult, type Finding } from "./findings";
import { SEVERITY } from "./judgements.ts";

// Still exported from here, where they were before lib/judgements.ts held them, so a file that
// imports them from "@/lib/centres" keeps working.
export { SEVERITY, changeFrom, type Change } from "./judgements.ts";
export { formatWeeklyPrice } from "./centre-format.ts";
import { apiUrl, type CentreSummary, type RegisterSnapshot } from "./search";

export type ISODate = string;

export type Judgement = "compliant" | "substantially-compliant" | "not-compliant" | "not-assessed";

export interface Regulation {
  number: number;
  title: string;
}

// Where a line came from, e.g. "Inspector · report p. 10" or "Plan pp. 10–11".
export interface SourceRef {
  document: "report" | "plan";
  page: number;
  lastPage?: number; // when the passage runs onto later pages
  context?: string;
  url?: string;
}

export interface Inspection {
  id: string;
  date: ISODate;
  type: string; // as HIQA labels it: "Unannounced", "Announced", "Thematic"…
  provider?: string; // the registered provider, as the report prints it
  publishedDate?: ISODate; // the API doesn't serve it yet
  // HIQA's file. Left out when HIQA no longer has the report online (CCARE-236): what was read from
  // it is still shown, but hiqa.ie answers 403 for the file. Every link to the report follows this.
  reportUrl?: string;
  // Thematic inspections are judged against the National Standards, so they have no
  // regulation judgements. The summary is shown in their column instead.
  regulationJudgements: boolean;
  summary?: string;
}

export interface RegulationHistory {
  regulation: Regulation;
  // Keyed by inspection id. A missing entry means not assessed at that inspection.
  results: Record<string, Exclude<Judgement, "not-assessed">>;
}

// "not-rejudged" is an earlier finding: no later report judges its regulation (CCARE-385). The other
// two are current issues.
export type HighlightRule = "not-compliant-latest" | "repeated" | "not-rejudged";

export interface Highlight {
  rule: HighlightRule;
  judgement: Exclude<Judgement, "not-assessed">; // latest judgement, for the marker
  dates: ISODate[];
  regulation: Regulation;
  text: string; // the inspector's own words
  // The inspector's whole passage, when text is the opening of it, for reading in full.
  passage?: string[];
  sources: string[];
  reportUrl?: string;
}

// A commitment in the provider's response that states a deadline, as written (lib/findings.ts).
export interface CompliancePromise {
  label: string; // "A", "B"…
  title?: string;
  quote: string;
  due: string; // as written in the plan: "25 Jul 2025", "Q2 2026"
  source: SourceRef;
}

export interface PromiseTrail {
  regulation: Regulation;
  finding: {
    inspectionId: string;
    judgement: Judgement;
    risk?: string;
    quotes: string[];
    source: SourceRef;
  };
  promises: CompliancePromise[];
  // The provider's whole response, as printed, and HIQA's comment on the plan where it has one.
  response?: { quotes: string[]; hiqaComment?: string; source: SourceRef };
  datesToComply?: ISODate[]; // from the compliance plan's own table
  // When the regulation was next judged (ADR-0024), or the first later inspection when none did.
  followUp?: {
    inspectionId: string;
    date?: ISODate; // for a report that isn't on the timeline
    judgement: Judgement;
    printedJudgement?: string; // as printed, when it isn't one of HIQA's three
    quotes?: string[];
    source?: SourceRef;
    between?: number; // inspections in between that didn't assess the regulation
    notAssessedSince?: number; // later inspections that didn't assess it either
  };
  // Two reports share the date the regulation was next judged, so which came first isn't known.
  orderUnknown?: boolean;
  // When this trail starts from the finding before the latest (addFindings): the latest finding's
  // own trail, for the plan that answers it (CCARE-386).
  latest?: PromiseTrail;
}

// "public" for a public nursing home, "private" for a private or voluntary one (CCARE-133).
export type HomeType = "public" | "private";

export const HOME_TYPE_LABELS: Record<HomeType, string> = {
  public: "Public",
  private: "Private or voluntary",
};

// The home's registration, as the register prints its dates.
export interface Registration {
  registered_from: ISODate;
  registered_until: ISODate;
}

// A condition of registration beyond the three nearly every home has, in HIQA's words.
export interface ExtraCondition {
  number: number;
  text: string;
}

// What GET /centres/{centre_id} gives beside the centre itself, from the same register snapshot and
// from the HSE's price lists. All but the snapshot are missing from an API older than the field.
interface CentreResultFields {
  register_snapshot: RegisterSnapshot;
  // The newest contract price the HSE published for the home, in euro per resident per week, and
  // whether it came from the public or the private list (CCARE-76, CCARE-133). null when no list
  // has been loaded for it; missing from an API without them, so the page leaves the rows out.
  contract_price?: number | null;
  home_type?: HomeType | null;
  // The date of the list the price is from: the day a public list's prices start, or the day a
  // private list was published (CCARE-235).
  contract_price_date?: ISODate | null;
  // The median price in force for homes of the same type. Without it the Overview leaves the note out.
  typical_contract_price?: number | null;
  // The registration as it stands, its extra conditions in the order of their numbers, and the
  // Chief Inspector's note on it (CCARE-235). null, or empty, when the register gives none.
  registration?: Registration | null;
  extra_conditions?: ExtraCondition[];
  chief_inspector_note?: string | null;
}

// GET /centres/{centre_id} (CentreResult in api/openapi.yaml): the centre's register entry, the
// fields of a search result and the centre's phone, with the fields above beside it.
// The API returns 404 for an unknown ID or a centre that isn't on the current register.
interface CentreResult extends CentreResultFields {
  centre: Omit<CentreDetail, keyof CentreResultFields>;
}

// What the page uses: the centre with the fields beside it, flattened from CentreResult.
export interface CentreDetail extends CentreSummary, CentreResultFields {
  // The centre's own line, as the register prints it: usually one number, sometimes "TBC" or two
  // ("01 555 0123 / 01 555 0124"). null when the register gives none. Missing from an API without
  // CCARE-118 (PR #72), so the page leaves the row out rather than saying "Not stated".
  centre_phone?: string | null;
  // Google's identifier for the home's listing, which the overview renders the photo from through
  // Google's Places UI Kit (CCARE-209, ADR-0030). null when no listing was matched, so the page
  // shows its placeholder; missing from an API without db/V20, which the page treats the same way.
  place_id?: string | null;
}

// How to show a centre's phone: a tap-to-call link for one number, anything else as printed, and
// "Not stated" for none or HIQA's "TBC" placeholder. null when the API doesn't send the field.
export function centrePhone(printed: string | null | undefined): { text: string; tel?: string } | null {
  if (printed === undefined) return null;
  const value = printed?.trim();
  if (!value || /^tbc$/i.test(value)) return { text: "Not stated" };
  const digits = value.replace(/[\s()-]/g, "");
  return /^\+?\d{7,13}$/.test(digits) ? { text: value, tel: digits } : { text: value };
}

// What the inspection reports say, built from GET /centres/{centre_id}/reports and
// GET /reports/{report_id}. getCentreReports leaves highlights and trails empty; the centre page
// adds them from getCentreFindings with addFindings (lib/findings.ts). visitQuestions stays
// empty: nothing in the API says what to ask.
export interface CentreReports {
  inspections: Inspection[]; // oldest first
  history: RegulationHistory[];
  highlights: Highlight[];
  visitQuestions: string[];
  trails: PromiseTrail[];
}

export type CentreLookup =
  | { status: "found"; centre: CentreDetail }
  | { status: "not-found" }
  | { status: "unavailable"; httpStatus: number }; // e.g. 503 before the register is loaded

// Cached so the page and its metadata make one request between them.
export const getCentre = cache(async (id: string): Promise<CentreLookup> => {
  if (!/^\d+$/.test(id)) return { status: "not-found" }; // centre IDs are digits only
  const url = apiUrl();
  if (!url) return { status: "unavailable", httpStatus: 0 };

  let response: Response;
  try {
    response = await fetch(`${url}/centres/${id}`, { cache: "no-store" });
  } catch {
    return { status: "unavailable", httpStatus: 0 };
  }
  if (response.status === 404) return { status: "not-found" };
  if (!response.ok) return { status: "unavailable", httpStatus: response.status };
  const { centre, ...beside }: CentreResult = await response.json();
  return { status: "found", centre: { ...centre, ...beside, address: tidyAddress(centre.address) } };
});

// The register's address as printed, without the space it sometimes has before a comma
// ("Acres , Fermoy"), so every page and spreadsheet that shows it reads "Acres, Fermoy".
export function tidyAddress(address: string) {
  return address.replace(/\s+,/g, ",");
}

// GET /centres/{centre_id}/reports (CentreReportsResult in api/openapi.yaml), newest first.
interface CentreReportsResult {
  centre_id: string;
  reports: { report_id: number; inspection_date: ISODate | null }[];
  hiqa_checked_at?: string | null;
}

// GET /reports/{report_id} (ReportResult in api/openapi.yaml), only the fields the page uses.
interface ReportResult {
  report: {
    report_id: number;
    inspection_type: string | null;
    inspection_date: ISODate | null;
    provider_name: string | null;
    report_file: { url: string };
    regulations: { regulation: string; title: string; judgment: string }[];
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

// The home's list of reports, read once for the reports themselves and for when HIQA was last read.
const getCentreReportList = cache(async (id: string): Promise<CentreReportsResult | null> => {
  const url = apiUrl();
  return url ? fetchJson<CentreReportsResult>(`${url}/centres/${id}/reports`) : null;
});

// When ClearCare last read the home's page on hiqa.ie for new reports (ISO date-time, UTC). null
// until it has, and from an API that doesn't serve it yet. Apart from getCentreReports, which is
// null for a home with no report: that is the home the page needs it for (CCARE-235).
export const getHiqaCheckedAt = cache(async (id: string): Promise<string | null> => {
  return (await getCentreReportList(id))?.hiqa_checked_at ?? null;
});

// The list keeps the latest date even when getCentreReports skips a report it can't read.
export const getLatestInspectionDate = cache(async (id: string): Promise<ISODate | null> => {
  const list = await getCentreReportList(id);
  return list?.reports.find((report) => report.inspection_date)?.inspection_date ?? null;
});

// The reports HIQA no longer has online, which keep everything but their link (CCARE-236). Only the
// events say which they are; when those can't be read, every report keeps its link.
const getNoLongerOnlineReportIds = cache(async (id: string): Promise<Set<number>> => {
  const [events, hiqaCheckedAt] = await Promise.all([getCentreEvents(id), getHiqaCheckedAt(id)]);
  return events ? noLongerOnlineReportIds(events, hiqaCheckedAt) : new Set();
});

// null when the home has no reports in ClearCare, or they can't be read right now; the page
// then points to hiqa.ie.
export const getCentreReports = cache(async (id: string): Promise<CentreReports | null> => {
  const url = apiUrl();
  if (!url) return null;

  const [list, noLongerOnline] = await Promise.all([getCentreReportList(id), getNoLongerOnlineReportIds(id)]);
  // A report without an inspection date can't go on the timeline.
  const listed = list?.reports.filter((report) => report.inspection_date) ?? [];
  if (listed.length === 0) return null;

  const results = await Promise.all(listed.map((report) => fetchJson<ReportResult>(`${url}/reports/${report.report_id}`)));
  // A report that can't be read is left out; the rest of the history still shows.
  const reports = results
    .filter((result): result is ReportResult => result !== null)
    .map((result) => result.report)
    .reverse(); // oldest first
  if (reports.length === 0) return null;

  const inspections: Inspection[] = reports.map((report) => ({
    id: String(report.report_id),
    date: report.inspection_date!,
    type: report.inspection_type ?? "Inspection",
    ...(report.provider_name && { provider: report.provider_name }),
    ...(!noLongerOnline.has(report.report_id) && { reportUrl: report.report_file.url }),
    regulationJudgements: report.regulations.length > 0,
  }));

  // One row per regulation number, titled as the latest report words it.
  const rows = new Map<number, RegulationHistory>();
  for (const report of reports) {
    for (const { regulation, title, judgment } of report.regulations) {
      const number = Number(regulation.match(/\d+/)?.[0]);
      const result = toJudgement(judgment);
      if (!number || !result) continue;
      const row = rows.get(number) ?? { regulation: { number, title }, results: {} };
      row.regulation.title = title;
      row.results[String(report.report_id)] = result;
      rows.set(number, row);
    }
  }

  // Most recently assessed first, worst first within an inspection, so the short list shows what
  // the latest inspection found before older findings.
  const lastAssessed = (row: RegulationHistory) => inspections.findLastIndex((inspection) => row.results[inspection.id]);
  const lastSeverity = (row: RegulationHistory) => SEVERITY[row.results[inspections[lastAssessed(row)].id]];
  const history = [...rows.values()].sort(
    (a, b) =>
      lastAssessed(b) - lastAssessed(a) ||
      lastSeverity(b) - lastSeverity(a) ||
      a.regulation.number - b.regulation.number,
  );

  return { inspections, history, highlights: [], visitQuestions: [], trails: [] };
});

// GET /centres/{centre_id}/findings (CCARE-206): each finding with the inspector's and the
// provider's words and when the regulation was next judged. null when it can't be read, including
// from an API without the endpoint; the page then shows no highlights or trails, as before.
export const getCentreFindings = cache(async (id: string): Promise<Finding[] | null> => {
  const url = apiUrl();
  if (!url) return null;
  const result = await fetchJson<CentreFindingsResult>(`${url}/centres/${id}/findings`);
  return Array.isArray(result?.findings) ? result.findings : null;
});

// A passage of the report that supports an amenity: its exact words, as the AI tool quoted them
// (not checked), and the pages it spans, counted from the PDF's first page, cover included.
export interface AmenityEvidence {
  quote: string;
  page_start: number;
  page_end: number; // the same as page_start for a passage on one page
}

// One item from the extractor's fixed list ("Respite care", "Garden"), with at least one passage.
export interface AmenityItem {
  item: string;
  evidence: AmenityEvidence[];
}

// What the home offers, as an AI tool (gpt-4o-mini) read it from one inspection report: from
// GET /centres/{centre_id}/amenities?version=amenities-v2 (CentreAmenitiesV2 in api/openapi.yaml,
// docs/amenities.md, CCARE-195). Not yet checked against the reports. A list only has what the
// report supports directly, so an item missing from it isn't confirmed, not known to be absent.
export interface CentreAmenities {
  report_id: number;
  inspection_date: ISODate | null;
  care_types: AmenityItem[];
  room_types: AmenityItem[];
  activities: AmenityItem[];
  facilities: AmenityItem[];
  extractor_version: string;
  model: string;
}

// Whether the amenities were read from the latest of the home's regulation reports ClearCare has read.
export function fromLatestReport(amenities: Pick<CentreAmenities, "report_id"> | null, inspections: { id: string }[] | undefined) {
  return !!amenities && inspections?.at(-1)?.id === String(amenities.report_id);
}

// What a list of the home's offers says when the AI tool found nothing for it (CCARE-278). It said
// "None found in the report"; in user testing (P2_3) the participant didn't know which report. It names
// the report by its date when the amenities have one, since "the latest" is judged only from the reports
// ClearCare has read, and a newer thematic or unread report would make it wrong. Without a date it says
// "the latest" only when fromLatest. Nothing found doesn't mean the home has none.
export function noneFoundWords(amenities: Pick<CentreAmenities, "inspection_date">, fromLatest: boolean) {
  if (amenities.inspection_date) return `None found mentioned in the ${formatDate(amenities.inspection_date)} inspection report`;
  return fromLatest ? "None found mentioned in the latest inspection report" : "None found mentioned in the inspection report";
}

interface CentreAmenitiesResult {
  centre_id: string;
  amenities: CentreAmenities | null;
}

const AMENITIES_VERSION = "amenities-v2";

// null when nothing has been read from the home's reports yet, or it can't be read right now. An
// API from before CCARE-195 ignores the version and answers in the v1 shape, so that counts as none.
export const getCentreAmenities = cache(async (id: string): Promise<CentreAmenities | null> => {
  const url = apiUrl();
  if (!url) return null;
  const result = await fetchJson<CentreAmenitiesResult>(`${url}/centres/${id}/amenities?version=${AMENITIES_VERSION}`);
  const amenities = result?.amenities;
  return amenities?.extractor_version === AMENITIES_VERSION ? amenities : null;
});

const DAY = new Intl.DateTimeFormat("en-IE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const LONG_DAY = new Intl.DateTimeFormat("en-IE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-IE", { month: "short", year: "numeric", timeZone: "UTC" });
const DAY_OF_YEAR = new Intl.DateTimeFormat("en-IE", { day: "numeric", month: "short", timeZone: "UTC" });
const SHORT_MONTH = new Intl.DateTimeFormat("en-IE", { month: "short", year: "2-digit", timeZone: "UTC" });

// "10 Apr 2026". en-IE writes "Sept", so trim it to match the other months.
export function formatDate(date: ISODate) {
  return DAY.format(new Date(date)).replace("Sept", "Sep");
}

// "26 June 2026": the month in full, for a date in a line of text rather than a table (What to ask).
export function formatLongDate(date: ISODate) {
  return LONG_DAY.format(new Date(date));
}

export function formatMonth(date: ISODate) {
  return MONTH.format(new Date(date)).replace("Sept", "Sep");
}

// "10 Apr", for a date under its year's heading.
export function formatDayOfYear(date: ISODate) {
  return DAY_OF_YEAR.format(new Date(date)).replace("Sept", "Sep");
}

// "Apr '26", for the head of a narrow column. The apostrophe says the number is a year: "Apr 26" read
// as the 26th of April (CCARE-258).
export function formatShortMonth(date: ISODate) {
  return SHORT_MONTH.format(new Date(date))
    .replace("Sept", "Sep")
    .replace(/ (\d{2})$/, " ’$1");
}

export function formatSource({ document, page, lastPage, context }: SourceRef) {
  const pages = lastPage && lastPage > page ? `pp. ${page}–${lastPage}` : `p. ${page}`;
  return context ? `${context} · ${document} ${pages}` : `${document[0].toUpperCase()}${document.slice(1)} ${pages}`;
}

export function trailAnchor(regulation: Regulation) {
  return `reg-${regulation.number}`;
}

// A regulation's highlight in "Issues found", which its trail links back up to.
export function highlightAnchor(regulation: Regulation) {
  return `first-reg-${regulation.number}`;
}
