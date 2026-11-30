// app/(site)/compare/homes/route.ts
// GET /compare/homes?ids=101,34: the few details each saved home's line shows on Compare Homes
// (CCARE-329), where it is, its weekly Fair Deal price and how many residents it holds, for homes
// saved before the heart kept them. JSON, one entry per home found, in the order asked. Cached for
// five minutes per home, as the register changes at most daily.
import { unstable_cache } from "next/cache";
import { getCentre } from "@/lib/centres";
import { townAndCounty } from "@/lib/town";

// More than a family would save at once; the rest are left out.
const MAX_IDS = 50;

type HomeDetails = { id: string; name: string; place: string; price: number | null; residents: number | null };

// Only a home that was found is cached: one the API couldn't give just now is asked for again.
const findDetails = unstable_cache(
  async (id: string): Promise<HomeDetails | null> => {
    const lookup = await getCentre(id);
    if (lookup.status === "unavailable") throw new Error(`Centre ${id} is unavailable`);
    if (lookup.status !== "found") return null;
    const { centre } = lookup;
    return {
      id,
      name: centre.centre_name,
      place: townAndCounty(centre),
      price: typeof centre.contract_price === "number" ? centre.contract_price : null,
      residents: centre.maximum_occupancy,
    };
  },
  ["saved-home-details"],
  { revalidate: 300 },
);

export async function GET(request: Request) {
  const ids = [
    ...new Set(
      (new URL(request.url).searchParams.get("ids") ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter((id) => /^\d+$/.test(id)),
    ),
  ].slice(0, MAX_IDS);
  const found = await Promise.all(ids.map((id) => findDetails(id).catch(() => null)));
  return Response.json(found.filter((home): home is HomeDetails => home !== null));
}
