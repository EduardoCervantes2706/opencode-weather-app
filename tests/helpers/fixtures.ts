import type { City } from "../../src/types/City";
import type { Config } from "../../src/types/Config";

export const ottawa: City = {
  name: "Ottawa, Ontario, Canadá",
  country: "Canadá",
  latitude: 45.41117,
  longitude: -75.69812,
};

export const madrid: City = {
  name: "Madrid, Comunidad de Madrid, España",
  country: "España",
  latitude: 40.4165,
  longitude: -3.70256,
};

export function makeConfig(overrides: Partial<Config> = {}): Config {
  return {
    defaultCity: null,
    cities: [],
    unit: "celsius",
    ...overrides,
  };
}

export function currentWeatherResponse(temperature = 21, unit = "°C") {
  return {
    current: { temperature_2m: temperature },
    current_units: { temperature_2m: unit },
  };
}

export function dailyForecastResponse(unit = "°C") {
  return {
    daily: {
      time: ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04"],
      temperature_2m_max: [5, 6, 4, 3, 2, 7, 8],
      temperature_2m_min: [-3, -2, -5, -4, -6, -1, 0],
      weather_code: [0, 1, 2, 3, 45, 61, 95],
    },
    daily_units: { temperature_2m_max: unit },
  };
}

export function geocodingResponse(
  results: Array<{
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
  }>,
) {
  return { results };
}
