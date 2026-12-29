import { resolve } from "node:path";

export function getDataFile(): string {
  return resolve(process.env.WEATHER_DATA_FILE ?? "weather-data.json");
}
export const GEOCODING_LIMIT = 10;
export const FORECAST_DAYS = 7;
export const EXIT_OPTION = "8";
export const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
export const FORECAST_API_URL = "https://api.open-meteo.com/v1/forecast";
