import { describe, expect, test } from "bun:test";
import {
  printCityList,
  printCityWeather,
  printCityWeatherError,
  printCityWeatherLine,
  printDailyForecast,
  printError,
  printInfo,
  printLine,
  printMatchList,
  printSuccess,
} from "../../src/presentation/output";
import { ansi } from "../../src/utils/colors";
import { dailyForecastResponse, makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { stripAnsi, useOutputCapture } from "../helpers/mocks";

const output = useOutputCapture();

describe("output", () => {
  test("impresoras básicas aplican los colores correctos", () => {
    printLine("texto");
    printInfo("info");
    printSuccess("ok");
    printError("fallo");

    expect(output.lines[0]).toBe("texto");
    expect(output.lines[1]).toBe(`${ansi.cyan}info${ansi.reset}`);
    expect(output.lines[2]).toBe(`${ansi.green}ok${ansi.reset}`);
    expect(output.lines[3]).toBe(`${ansi.red}fallo${ansi.reset}`);
  });

  test("printCityWeather muestra temperatura en amarillo", () => {
    printCityWeather(ottawa, { temperature: 21.25, unit: "°C" });

    expect(output.lines[0]).toBe(`\n${ottawa.name}: ${ansi.yellow}21.3 °C${ansi.reset}`);
  });

  test("printCityWeatherLine marca la ciudad default", () => {
    printCityWeatherLine(ottawa, { temperature: 5, unit: "°C" }, true);
    printCityWeatherLine(madrid, { temperature: 20, unit: "°C" }, false);

    expect(stripAnsi(output.lines[0] ?? "")).toBe(`- ${ottawa.name} (default): 5 °C`);
    expect(stripAnsi(output.lines[1] ?? "")).toBe(`- ${madrid.name}: 20 °C`);
  });

  test("printCityWeatherError usa el mensaje del error", () => {
    printCityWeatherError(ottawa, new Error("Sin red"));

    expect(output.plain()).toBe(`- ${ottawa.name}: Sin red`);
  });

  test("printDailyForecast imprime cabecera y 7 días con etiquetas", () => {
    const response = dailyForecastResponse();
    const forecast = {
      days: response.daily.time.map((date, index) => ({
        date,
        min: response.daily.temperature_2m_min[index] ?? 0,
        max: response.daily.temperature_2m_max[index] ?? 0,
        weatherCode: response.daily.weather_code[index] ?? 0,
      })),
      unit: "°C",
    };

    printDailyForecast(ottawa.name, forecast);

    expect(output.lines).toHaveLength(8);
    expect(stripAnsi(output.lines[0] ?? "")).toBe(`\nPronóstico 7 días para ${ottawa.name}:`);
    expect(stripAnsi(output.lines[1] ?? "")).toBe("- 2026-12-29: mín -3 °C / máx 5 °C (Cielo despejado)");
    expect(stripAnsi(output.lines[7] ?? "")).toBe("- 2027-01-04: mín 0 °C / máx 8 °C (Tormenta)");
  });

  test("printCityList marca el default sin distinguir mayúsculas", () => {
    printCityList(makeConfig({ defaultCity: ottawa.name.toUpperCase(), cities: [ottawa, madrid] }));

    expect(output.lines[0]).toBe("");
    expect(output.lines[1]).toBe(`  1. ${ottawa.name} (default)`);
    expect(output.lines[2]).toBe(`  2. ${madrid.name}`);
  });

  test("printMatchList enumera las coincidencias", () => {
    printMatchList([ottawa, madrid]);

    expect(output.lines).toEqual([
      "\nSe encontraron varias coincidencias:",
      `  1. ${ottawa.name}`,
      `  2. ${madrid.name}`,
    ]);
  });
});
