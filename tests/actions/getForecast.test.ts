import { describe, expect, test } from "bun:test";
import { showDailyForecast } from "../../src/actions/getForecast";
import { saveData } from "../../src/storage/dataFile";
import { dailyForecastResponse, makeConfig, ottawa } from "../helpers/fixtures";
import { fetchCallUrl, mockFetch, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("showDailyForecast", () => {
  test("informa si no hay ciudad por defecto", async () => {
    await showDailyForecast();

    expect(output.plain()).toContain("No hay una ciudad por defecto configurada.");
  });

  test("muestra el pronóstico de 7 días para la ciudad por defecto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa], unit: "celsius" }));
    const fetchSpy = mockFetch({ body: dailyForecastResponse() });

    await showDailyForecast();

    expect(fetchCallUrl(fetchSpy).searchParams.get("forecast_days")).toBe("7");
    expect(output.plain()).toContain(`Cargando pronóstico de 7 días para ${ottawa.name}...`);
    expect(output.plain()).toContain(`Pronóstico 7 días para ${ottawa.name}:`);
    expect(output.plain()).toContain("- 2026-12-29: mín -3 °C / máx 5 °C (Cielo despejado)");
    expect(output.plain().match(/- 20\d\d-\d\d-\d\d:/g)).toHaveLength(7);
  });

  test("muestra el error si la API falla", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));
    mockFetch({ body: {}, status: 503 });

    await showDailyForecast();

    expect(output.plain()).toContain("No se pudo obtener el pronóstico (HTTP 503).");
  });
});
