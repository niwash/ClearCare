// lib/sample-centre.ts
// The start page's example: a home picked at random on every load, with how many regulations each of
// its last few inspections judged each way (CCARE-327). Built from the same data as the home's page
// (getCentre, getCentreReports).
import { getCentre, getCentreReports, type CentreDetail, type Judgement } from "./centres";
import { searchCentres } from "./search";

// Homes tried before giving up, in case the first picks have no reports loaded yet.
const ATTEMPTS = 5;
// The inspections shown, newest first.
export const RECENT_SHOWN = 3;

export type Judged = Exclude<Judgement, "not-assessed">;

export interface SampleInspection {
  id: string;
  date: string;
  counts: Record<Judged, number>;
}

export interface SampleCentre {
  centre: CentreDetail;
  reportCount: number; // every inspection loaded, judged against the regulations or not
  firstDate: string; // the first of them
  recent: SampleInspection[]; // the last judged against the regulations, newest first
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
  // Thematic inspections are judged against the National Standards, not the regulations.
  const judged = reports.inspections.filter((inspection) => inspection.regulationJudgements);
  if (judged.length === 0) return null;

  const recent = judged
    .slice(-RECENT_SHOWN)
    .reverse()
    .map((inspection) => {
      const counts: Record<Judged, number> = { compliant: 0, "substantially-compliant": 0, "not-compliant": 0 };
      for (const row of reports.history) {
        const judgement = row.results[inspection.id];
        if (judgement) counts[judgement]++;
      }
      return { id: inspection.id, date: inspection.date, counts };
    });

  return { centre: lookup.centre, reportCount: reports.inspections.length, firstDate: reports.inspections[0].date, recent };
}
