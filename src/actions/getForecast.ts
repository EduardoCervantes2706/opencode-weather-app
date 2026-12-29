import { getDailyForecast } from "../api/weather";
import { printDailyForecast, printError, printInfo } from "../presentation/output";
import { findDefaultCity, getCitiesData } from "../storage/citiesStorage";
import { getUnit } from "../storage/settingsStorage";
import { FORECAST_DAYS } from "../utils/constants";
import { messageForError } from "../utils/format";

const NO_DEFAULT_MESSAGE = "\nNo hay una ciudad por defecto configurada. Usa la opción 5 para establecerla.";

export async function showDailyForecast(): Promise<void> {
  const state = await getCitiesData();
  const city = findDefaultCity(state);
  if (!city) {
    printError(NO_DEFAULT_MESSAGE);
    return;
  }

  const unit = await getUnit();
  printInfo(`\nCargando pronóstico de 7 días para ${city.name}...`);
  try {
    const forecast = await getDailyForecast(city.latitude, city.longitude, unit, FORECAST_DAYS);
    printDailyForecast(city.name, forecast);
  } catch (error) {
    printError(`\n${messageForError(error)}`);
  }
}
