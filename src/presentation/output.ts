import type { City } from "../types/City";
import type { CityState } from "../types/Config";
import type { CurrentWeather, DailyForecast } from "../types/Weather";
import { cyan, green, red, yellow } from "../utils/colors";
import { formatTemperature, messageForError, weatherCodeLabel } from "../utils/format";

export function printLine(message = ""): void {
  console.log(message);
}

export function printInfo(message: string): void {
  console.log(cyan(message));
}

export function printSuccess(message: string): void {
  console.log(green(message));
}

export function printError(message: string): void {
  console.log(red(message));
}

export function printCityWeather(city: City, weather: CurrentWeather): void {
  printLine(`\n${city.name}: ${yellow(`${formatTemperature(weather.temperature)} ${weather.unit}`)}`);
}

export function printCityWeatherLine(city: City, weather: CurrentWeather, isDefault: boolean): void {
  const marker = isDefault ? " (default)" : "";
  printLine(`- ${city.name}${marker}: ${yellow(`${formatTemperature(weather.temperature)} ${weather.unit}`)}`);
}

export function printCityWeatherError(city: City, error: unknown): void {
  printError(`- ${city.name}: ${messageForError(error)}`);
}

export function printDailyForecast(cityName: string, forecast: DailyForecast): void {
  printLine(`\nPronóstico 7 días para ${cityName}:`);
  for (const day of forecast.days) {
    const min = yellow(`${formatTemperature(day.min)} ${forecast.unit}`);
    const max = yellow(`${formatTemperature(day.max)} ${forecast.unit}`);
    printLine(`- ${day.date}: mín ${min} / máx ${max} (${weatherCodeLabel(day.weatherCode)})`);
  }
}

export function printCityList(state: CityState): void {
  printLine();
  state.cities.forEach((city, index) => {
    const marker =
      state.defaultCity && city.name.toLowerCase() === state.defaultCity.toLowerCase()
        ? " (default)"
        : "";
    printLine(`  ${index + 1}. ${city.name}${marker}`);
  });
}

export function printMatchList(results: readonly City[]): void {
  printLine("\nSe encontraron varias coincidencias:");
  results.forEach((result, index) => {
    printLine(`  ${index + 1}. ${result.name}`);
  });
}
