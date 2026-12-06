// lib/sample-centre.ts
// The start page's example: a home picked at random on every load, with what its latest
// inspection found. Built from the same data as the centre page (getCentre, getCentreReports).
import { getCentre, getCentreReports, type CentreDetail, type Inspection, type Judgement, type Regulation } from "./centres";
import { SEVERITY } from "./judgements";
import { searchCentres } from "./search";

// Homes tried before giving up, in case the first picks have no reports loaded yet.
const ATTEMPTS = 5;

type Judged = Exclude<Judgement, "not-assessed">;

export interface SampleFinding {
  regulation: Regulation;
  judgement: Exclude<Judged, "compliant">;
}

export interface SampleCentre {
  centre: CentreDetail;
  latest: Inspection;
  counts: Record<Judged, number>;
  findings: SampleFinding[]; // not fully compliant at the latest inspection, worst first
}

export async function getSampleCentre(total: number | null): Promise<SampleCentre | null> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const id = await randomCentreId(total);
    if (!id) return null;
    const sample = await summarise(id);
    if (sample) return sample;
  }
  return null;
}

async function randomCentreId(total: number | null): Promise<string | null> {
  if (!total) return null;
  const page = 1 + Math.floor(Math.random() * total);
  const result = await searchCentres({ page: String(page), page_size: "1" });
  return result.ok ? (result.data.centres[0]?.centre_id ?? null) : null;
}

async function summarise(id: string): Promise<SampleCentre | null> {
  const [lookup, reports] = await Promise.all([getCentre(id), getCentreReports(id)]);
  if (lookup.status !== "found" || !reports) return null;
  const latest = reports.inspections.filter((inspection) => inspection.regulationJudgements).at(-1);
  if (!latest) return null;

  const counts: Record<Judged, number> = { compliant: 0, "substantially-compliant": 0, "not-compliant": 0 };
  const findings: SampleFinding[] = [];
  for (const row of reports.history) {
    const judgement = row.results[latest.id];
    if (!judgement) continue;
    counts[judgement]++;
    if (judgement !== "compliant") findings.push({ regulation: row.regulation, judgement });
  }
  findings.sort((a, b) => SEVERITY[b.judgement] - SEVERITY[a.judgement] || a.regulation.number - b.regulation.number);

  return { centre: lookup.centre, latest, counts, findings };
}
