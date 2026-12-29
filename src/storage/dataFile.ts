import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import type { City } from "../types/City";
import type { Config, Unit } from "../types/Config";
import { getDataFile } from "../utils/constants";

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

export async function loadData(): Promise<Config> {
  const file = Bun.file(getDataFile());
  if (!(await file.exists())) {
    await saveData(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, cities: [] };
  }

  try {
    const data = await file.json();
    const config = normalizeConfig(data);
    // If the file was malformed/partial, persist a clean version.
    await saveData(config);
    return config;
  } catch {
    await saveData(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG, cities: [] };
  }
}

export async function saveData(config: Config): Promise<void> {
  const file = getDataFile();
  await mkdir(dirname(file), { recursive: true });
  await Bun.write(file, JSON.stringify(config, null, 2) + "\n");
}
