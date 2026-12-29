import type { City, Unit } from "./types";

const GEOCODING_LIMIT = 10;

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

export async function searchCities(query: string, limit = GEOCODING_LIMIT): Promise<City[]> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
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

export interface DailyForecastDay {
  date: string;
  min: number;
  max: number;
  weatherCode: number;
}

export interface DailyForecast {
  days: DailyForecastDay[];
  unit: string;
}

interface DailyForecastResponse {
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    weather_code?: number[];
  };
  daily_units?: {
    temperature_2m_max?: string;
  };
  error?: boolean;
  reason?: string;
}

export async function getDailyForecast(
  latitude: number,
  longitude: number,
  unit: Unit,
  days = 7,
): Promise<DailyForecast> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,weather_code");
  url.searchParams.set("temperature_unit", unit);
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", String(days));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo obtener el pronóstico (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as DailyForecastResponse;
  if (data.error) {
    throw new Error(data.reason ?? "No se pudo obtener el pronóstico.");
  }

  const times = data.daily?.time;
  const maxes = data.daily?.temperature_2m_max;
  const mins = data.daily?.temperature_2m_min;
  const codes = data.daily?.weather_code;
  const unitLabel = data.daily_units?.temperature_2m_max ?? (unit === "celsius" ? "°C" : "°F");

  if (!times || !maxes || !mins || !codes) {
    throw new Error("La respuesta del pronóstico no contiene los datos diarios esperados.");
  }
  if (times.length !== maxes.length || times.length !== mins.length || times.length !== codes.length) {
    throw new Error("La respuesta del pronóstico tiene datos diarios incompletos.");
  }

  const daysOut: DailyForecastDay[] = times.map((date, index) => {
    const max = maxes[index];
    const min = mins[index];
    const weatherCode = codes[index];
    if (typeof max !== "number" || typeof min !== "number" || typeof weatherCode !== "number") {
      throw new Error("La respuesta del pronóstico tiene valores diarios inválidos.");
    }
    return { date, min, max, weatherCode };
  });

  return { days: daysOut, unit: unitLabel };
}
