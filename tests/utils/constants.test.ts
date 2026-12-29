import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import {
  EXIT_OPTION,
  FORECAST_API_URL,
  FORECAST_DAYS,
  GEOCODING_API_URL,
  GEOCODING_LIMIT,
  getDataFile,
} from "../../src/utils/constants";

describe("constants", () => {
  test("valores de la aplicación", () => {
    expect(EXIT_OPTION).toBe("8");
    expect(FORECAST_DAYS).toBe(7);
    expect(GEOCODING_LIMIT).toBe(10);
    expect(GEOCODING_API_URL).toBe("https://geocoding-api.open-meteo.com/v1/search");
    expect(FORECAST_API_URL).toBe("https://api.open-meteo.com/v1/forecast");
  });

  test("getDataFile respeta WEATHER_DATA_FILE y usa weather-data.json por defecto", () => {
    const previous = process.env.WEATHER_DATA_FILE;
    try {
      delete process.env.WEATHER_DATA_FILE;
      expect(getDataFile()).toBe(resolve(process.cwd(), "weather-data.json"));

      process.env.WEATHER_DATA_FILE = "/tmp/opencode/otro-weather.json";
      expect(getDataFile()).toBe(resolve("/tmp/opencode/otro-weather.json"));

      process.env.WEATHER_DATA_FILE = "relativo.json";
      expect(getDataFile()).toBe(resolve(process.cwd(), "relativo.json"));
    } finally {
      if (previous === undefined) delete process.env.WEATHER_DATA_FILE;
      else process.env.WEATHER_DATA_FILE = previous;
    }
  });
});
