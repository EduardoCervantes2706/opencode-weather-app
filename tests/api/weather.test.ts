import { describe, expect, test } from "bun:test";
import { getCurrentWeather, getDailyForecast } from "../../src/api/weather";
import { currentWeatherResponse, dailyForecastResponse } from "../helpers/fixtures";
import { fetchCallUrl, mockFetch, useMockRestore } from "../helpers/mocks";

useMockRestore();

describe("getCurrentWeather", () => {
  test("envía los parámetros esperados y devuelve temperatura y unidad", async () => {
    const fetchSpy = mockFetch({ body: currentWeatherResponse(18.6, "°C") });

    const weather = await getCurrentWeather(45.41117, -75.69812, "celsius");
    const url = fetchCallUrl(fetchSpy);

    expect(url.origin + url.pathname).toBe("https://api.open-meteo.com/v1/forecast");
    expect(url.searchParams.get("latitude")).toBe("45.41117");
    expect(url.searchParams.get("longitude")).toBe("-75.69812");
    expect(url.searchParams.get("current")).toBe("temperature_2m");
    expect(url.searchParams.get("temperature_unit")).toBe("celsius");
    expect(weather).toEqual({ temperature: 18.6, unit: "°C" });
  });

  test("usa la unidad por defecto si no viene en la respuesta", async () => {
    mockFetch({ body: { current: { temperature_2m: 70 } } });

    expect(await getCurrentWeather(0, 0, "fahrenheit")).toEqual({ temperature: 70, unit: "°F" });
  });

  test("lanza error si la respuesta HTTP falla", async () => {
    mockFetch({ body: {}, status: 503 });

    await expect(getCurrentWeather(0, 0, "celsius")).rejects.toThrow("No se pudo obtener el clima (HTTP 503).");
  });

  test("lanza error si Open-Meteo reporta error con o sin reason", async () => {
    mockFetch({ body: { error: true, reason: "Coordenadas inválidas" } });
    await expect(getCurrentWeather(0, 0, "celsius")).rejects.toThrow("Coordenadas inválidas");

    mockFetch({ body: { error: true } });
    await expect(getCurrentWeather(0, 0, "celsius")).rejects.toThrow("No se pudo obtener el clima.");
  });

  test("lanza error si falta la temperatura actual", async () => {
    mockFetch({ body: { current: {} } });

    await expect(getCurrentWeather(0, 0, "celsius")).rejects.toThrow(
      "La respuesta del clima no contiene la temperatura actual.",
    );
  });
});

describe("getDailyForecast", () => {
  test("envía los parámetros esperados y mapea los 7 días", async () => {
    const fetchSpy = mockFetch({ body: dailyForecastResponse("°C") });

    const forecast = await getDailyForecast(45.41117, -75.69812, "celsius");
    const url = fetchCallUrl(fetchSpy);

    expect(url.searchParams.get("latitude")).toBe("45.41117");
    expect(url.searchParams.get("longitude")).toBe("-75.69812");
    expect(url.searchParams.get("daily")).toBe("temperature_2m_max,temperature_2m_min,weather_code");
    expect(url.searchParams.get("temperature_unit")).toBe("celsius");
    expect(url.searchParams.get("timezone")).toBe("auto");
    expect(url.searchParams.get("forecast_days")).toBe("7");
    expect(forecast.unit).toBe("°C");
    expect(forecast.days).toHaveLength(7);
    expect(forecast.days[0]).toEqual({ date: "2026-12-29", min: -3, max: 5, weatherCode: 0 });
    expect(forecast.days[6]).toEqual({ date: "2027-01-04", min: 0, max: 8, weatherCode: 95 });
  });

  test("permite personalizar días y usa unidad por defecto", async () => {
    const fetchSpy = mockFetch({ body: { daily: dailyForecastResponse().daily } });

    const forecast = await getDailyForecast(1, 2, "fahrenheit", 3);
    expect(fetchCallUrl(fetchSpy).searchParams.get("forecast_days")).toBe("3");
    expect(forecast.unit).toBe("°F");
  });

  test("lanza error en respuesta HTTP no ok o error de la API", async () => {
    mockFetch({ body: {}, status: 400 });
    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow("No se pudo obtener el pronóstico (HTTP 400).");

    mockFetch({ body: { error: true, reason: "Fuera de rango" } });
    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow("Fuera de rango");

    mockFetch({ body: { error: true } });
    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow("No se pudo obtener el pronóstico.");
  });

  test("lanza error si faltan arreglos diarios", async () => {
    mockFetch({ body: { daily: { time: ["2026-12-29"] } } });

    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow(
      "La respuesta del pronóstico no contiene los datos diarios esperados.",
    );
  });

  test("lanza error si los arreglos tienen longitudes distintas", async () => {
    mockFetch({
      body: {
        daily: { time: ["2026-12-29", "2026-12-30"], temperature_2m_max: [5], temperature_2m_min: [1, 2], weather_code: [0, 1] },
      },
    });

    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow(
      "La respuesta del pronóstico tiene datos diarios incompletos.",
    );
  });

  test("lanza error si algún valor diario no es numérico", async () => {
    mockFetch({
      body: {
        daily: { time: ["2026-12-29"], temperature_2m_max: [5], temperature_2m_min: ["frío"], weather_code: [0] },
      },
    });

    await expect(getDailyForecast(0, 0, "celsius")).rejects.toThrow(
      "La respuesta del pronóstico tiene valores diarios inválidos.",
    );
  });
});
