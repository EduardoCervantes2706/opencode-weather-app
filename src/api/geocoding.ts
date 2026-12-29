import type { City } from "../types/City";
import { GEOCODING_API_URL, GEOCODING_LIMIT } from "../utils/constants";

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }>;
}

function buildDisplayName(name: string, admin1: string | undefined, country: string | undefined): string {
  const parts = [name, admin1, country].filter((part): part is string => Boolean(part && part.trim()));
  // Avoid repeating the same label (some responses duplicate name/admin1/country)
  return [...new Set(parts)].join(", ");
}

export async function searchCities(query: string, limit = GEOCODING_LIMIT): Promise<City[]> {
  const url = new URL(GEOCODING_API_URL);
  url.searchParams.set("name", query);
  url.searchParams.set("count", String(limit));
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo buscar la ciudad (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const results = data.results ?? [];

  return results.map((result) => ({
    name: buildDisplayName(result.name, result.admin1, result.country),
    country: result.country ?? "",
    latitude: result.latitude,
    longitude: result.longitude,
  }));
}
