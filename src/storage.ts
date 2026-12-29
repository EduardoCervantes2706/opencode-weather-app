import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { City, Config, Unit } from "./types";

// Stored in the project root (next to package.json). Resolved from cwd so it works
// both with `bun run index.ts` and the compiled binary when run from the project.
const DATA_FILE = resolve(process.cwd(), "weather-data.json");

const DEFAULT_CONFIG: Config = {
  defaultCity: null,
  cities: [],
  unit: "celsius",
};

function isUnit(value: unknown): value is Unit {
  return value === "celsius" || value === "fahrenheit";
}

function isCity(value: unknown): value is City {
  if (!value || typeof value !== "object") return false;
  const city = value as Record<string, unknown>;
  return (
    typeof city.name === "string" &&
    typeof city.country === "string" &&
    typeof city.latitude === "number" &&
    typeof city.longitude === "number"
  );
}

function normalizeConfig(value: unknown): Config {
  if (!value || typeof value !== "object") return { ...DEFAULT_CONFIG };
  const data = value as Record<string, unknown>;

  const cities = Array.isArray(data.cities) ? data.cities.filter(isCity) : [];
  const unit = isUnit(data.unit) ? data.unit : "celsius";
  const defaultCityName = typeof data.defaultCity === "string" ? data.defaultCity : null;
  const defaultCity =
    defaultCityName !== null &&
    cities.some((city) => city.name.toLowerCase() === defaultCityName.toLowerCase())
      ? defaultCityName
      : null;

  return { defaultCity, cities, unit };
}

export async function loadConfig(): Promise<Config> {
  const file = Bun.file(DATA_FILE);
  if (!(await file.exists())) {
    await saveConfig(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, cities: [] };
  }

  try {
    const data = await file.json();
    const config = normalizeConfig(data);
    // If the file was malformed/partial, persist a clean version.
    await saveConfig(config);
    return config;
  } catch {
    await saveConfig(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, cities: [] };
  }
}

export async function saveConfig(config: Config): Promise<void> {
  await mkdir(dirname(DATA_FILE), { recursive: true });
  await Bun.write(DATA_FILE, JSON.stringify(config, null, 2) + "\n");
}

export function sameCity(a: City, b: Pick<City, "latitude" | "longitude">): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

export { DATA_FILE };
