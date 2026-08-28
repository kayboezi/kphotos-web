export type SearchResultType = "location" | "aircraftType" | "airline" | "trip";

export type SearchResult = {
  type: SearchResultType;
  id: string;
  routeKey: string;
  label: string;
  sublabel: string | null;
  similarity: number;
};

export function searchResultHref(result: Pick<SearchResult, "type" | "routeKey">): string {
  switch (result.type) {
    case "location":
      return `/aviation/${result.routeKey}`;
    case "aircraftType":
      return `/aviation/type/${result.routeKey}`;
    case "airline":
      return `/aviation/airline/${result.routeKey}`;
    case "trip":
      return `/trips/${result.routeKey}`;
  }
}

export const SEARCH_TYPE_LABELS: Record<SearchResultType, string> = {
  location: "Ort",
  aircraftType: "Flugzeugtyp",
  airline: "Airline",
  trip: "Trip",
};
