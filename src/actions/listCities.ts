import { pickListIndex } from "../presentation/input";
import { printCityList, printError, printLine } from "../presentation/output";
import { getCitiesData } from "../storage/citiesStorage";
import type { CityState } from "../types/Config";

export async function listCities(): Promise<CityState> {
  const state = await getCitiesData();
  printCityList(state);
  return state;
}

export async function pickCityIndex(actionLabel: string): Promise<number | null> {
  const state = await getCitiesData();
  if (state.cities.length === 0) {
    printError("\nNo hay ciudades guardadas.");
    return null;
  }

  printLine("\nCiudades guardadas:");
  printCityList(state);
  return pickListIndex(state.cities.length, actionLabel);
}
