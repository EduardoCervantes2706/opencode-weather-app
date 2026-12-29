import type { City } from "../types/City";
import type { CityState, Config } from "../types/Config";
import { loadData, saveData } from "./dataFile";

export function sameCity(a: City, b: Pick<City, "latitude" | "longitude">): boolean {
  return a.latitude === b.latitude && a.longitude === b.longitude;
}

export function isDefaultCity(city: City, state: Pick<CityState, "defaultCity">): boolean {
  return Boolean(state.defaultCity && city.name.toLowerCase() === state.defaultCity.toLowerCase());
}

export function findDefaultCity(state: CityState): City | undefined {
  if (!state.defaultCity) return undefined;
  const defaultCityName = state.defaultCity.toLowerCase();
  return state.cities.find((city) => city.name.toLowerCase() === defaultCityName);
}

export async function getCitiesData(): Promise<CityState> {
  const config = await loadData();
  return { cities: config.cities, defaultCity: config.defaultCity };
}

export async function addCity(city: City): Promise<Config> {
  const config = await loadData();
  config.cities.push(city);
  if (!config.defaultCity) {
    config.defaultCity = city.name;
  }
  await saveData(config);
  return config;
}

export async function removeCity(index: number): Promise<{ removed: City | undefined; config: Config }> {
  const config = await loadData();
  const [removed] = config.cities.splice(index, 1);
  if (!removed) return { removed, config };

  if (config.defaultCity && removed.name.toLowerCase() === config.defaultCity.toLowerCase()) {
    config.defaultCity = config.cities[0]?.name ?? null;
  }

  await saveData(config);
  return { removed, config };
}

export async function setDefaultCityName(name: string): Promise<Config> {
  const config = await loadData();
  config.defaultCity = name;
  await saveData(config);
  return config;
}
