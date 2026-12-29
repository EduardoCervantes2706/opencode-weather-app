import { getCurrentWeather } from "../api/weather";
import { printCityWeather, printCityWeatherError, printCityWeatherLine, printError, printLine } from "../presentation/output";
import { findDefaultCity, getCitiesData, isDefaultCity } from "../storage/citiesStorage";
import { getUnit } from "../storage/settingsStorage";
import type { City } from "../types/City";
import type { Unit } from "../types/Config";
import { messageForError } from "../utils/format";

const NO_DEFAULT_MESSAGE = "\nNo hay una ciudad por defecto configurada. Usa la opción 5 para establecerla.";

async function showCityWeather(city: City, unit: Unit): Promise<void> {
  const weather = await getCurrentWeather(city.latitude, city.longitude, unit);
  printCityWeather(city, weather);
}

export async function showDefaultWeather(): Promise<void> {
  const state = await getCitiesData();
  const city = findDefaultCity(state);
  if (!city) {
    printError(NO_DEFAULT_MESSAGE);
    return;
  }

  const unit = await getUnit();
  try {
    await showCityWeather(city, unit);
  } catch (error) {
    printError(`\n${messageForError(error)}`);
  }
}

export async function showAllCitiesWeather(): Promise<void> {
  const state = await getCitiesData();
  if (state.cities.length === 0) {
    printError("\nNo hay ciudades guardadas. Usa la opción 3 para agregar una.");
    return;
  }

  const unit = await getUnit();
  printLine();
  for (const city of state.cities) {
    try {
      const weather = await getCurrentWeather(city.latitude, city.longitude, unit);
      printCityWeatherLine(city, weather, isDefaultCity(city, state));
    } catch (error) {
      printCityWeatherError(city, error);
    }
  }
}
