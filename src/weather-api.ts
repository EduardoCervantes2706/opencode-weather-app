import type { City, Unit } from "./types";

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  current?: {
    temperature_2m?: number;
  };
  current_units?: {
    temperature_2m?: string;
  };
  error?: boolean;
  reason?: string;
}

function buildDisplayName(name: string, admin1: string | undefined, country: string | undefined): string {
  const parts = [name, admin1, country].filter((part): part is string => Boolean(part && part.trim()));
  // Avoid repeating the same label (some responses duplicate name/admin1/country)
  return [...new Set(parts)].join(", ");
}

export async function geocodeCity(query: string): Promise<City> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo buscar la ciudad (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const result = data.results?.[0];
  if (!result) {
    throw new Error(`No se encontró la ciudad "${query}".`);
  }

  return {
    name: buildDisplayName(result.name, result.admin1, result.country),
    country: result.country ?? "",
    latitude: result.latitude,
    longitude: result.longitude,
  };
}

export interface CurrentWeather {
  temperature: number;
  unit: string;
}

export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  unit: Unit,
): Promise<CurrentWeather> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m");
  url.searchParams.set("temperature_unit", unit);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo obtener el clima (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as ForecastResponse;
  if (data.error) {
    throw new Error(data.reason ?? "No se pudo obtener el clima.");
  }

  const temperature = data.current?.temperature_2m;
  const unitLabel = data.current_units?.temperature_2m ?? (unit === "celsius" ? "°C" : "°F");

  if (typeof temperature !== "number") {
    throw new Error("La respuesta del clima no contiene la temperatura actual.");
  }

  return { temperature, unit: unitLabel };
}
