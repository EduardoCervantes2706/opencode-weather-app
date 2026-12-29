import { describe, expect, test } from "bun:test";
import { showAllCitiesWeather, showDefaultWeather } from "../../src/actions/getWeather";
import { saveData } from "../../src/storage/dataFile";
import { currentWeatherResponse, makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { fetchCallUrl, mockFetch, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("showDefaultWeather", () => {
  test("informa si no hay ciudad por defecto", async () => {
    await showDefaultWeather();

    expect(output.plain()).toContain("No hay una ciudad por defecto configurada.");
  });

  test("muestra el clima de la ciudad por defecto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa], unit: "celsius" }));
    const fetchSpy = mockFetch({ body: currentWeatherResponse(21.26) });

    await showDefaultWeather();

    const url = fetchCallUrl(fetchSpy);
    expect(url.searchParams.get("latitude")).toBe(String(ottawa.latitude));
    expect(url.searchParams.get("temperature_unit")).toBe("celsius");
    expect(output.plain()).toContain(`${ottawa.name}: 21.3 °C`);
  });

  test("muestra el error si la API falla", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));
    mockFetch({ body: {}, status: 500 });

    await showDefaultWeather();

    expect(output.plain()).toContain("No se pudo obtener el clima (HTTP 500).");
  });
});

describe("showAllCitiesWeather", () => {
  test("informa si no hay ciudades guardadas", async () => {
    await showAllCitiesWeather();

    expect(output.plain()).toContain("No hay ciudades guardadas. Usa la opción 3 para agregar una.");
  });

  test("muestra todas las ciudades y aísla fallos individuales", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));
    mockFetch({ body: currentWeatherResponse(10) }, { body: {}, status: 500 });

    await showAllCitiesWeather();

    expect(output.plain()).toContain(`- ${ottawa.name} (default): 10 °C`);
    expect(output.plain()).toContain(`- ${madrid.name}: No se pudo obtener el clima (HTTP 500).`);
  });
});
