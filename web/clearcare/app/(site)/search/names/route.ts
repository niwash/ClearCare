// app/(site)/search/names/route.ts
// The homes whose name matches what is typed in the search box (SearchBox): its suggestions, with
// the town of a home that shares its name with another (lib/home-suggestions.ts, CCARE-350), and
// whether any home's name matches, which Search asks before it takes the text for a place
// (settleBox, lib/search-box.ts). Asked of the API here, as the counts are (../count/route.ts).
import { homeSuggestions } from "@/lib/home-suggestions";
import { searchCentres } from "@/lib/search";

// As many homes as the box suggests.
const NAMES_OFFERED = "5";

export async function GET(request: Request) {
  const text = new URL(request.url).searchParams.get("text")?.trim() ?? "";
  // The API takes an empty name as no name, and would answer with every home.
  if (!text) return Response.json({ detail: "text: expected the words typed in the search box." }, { status: 400 });
  const result = await searchCentres({ name: text, page: "1", page_size: NAMES_OFFERED });
  if (!result.ok) return Response.json({ detail: result.detail }, { status: result.status || 502 });
  return Response.json({ homes: homeSuggestions(result.data.centres) });
}
