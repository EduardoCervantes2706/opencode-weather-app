import { describe, expect, test } from "bun:test";
import { addCity } from "../../src/actions/addCity";
import { saveData } from "../../src/storage/dataFile";
import { getCitiesData } from "../../src/storage/citiesStorage";
import { geocodingResponse, makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { mockFetch, mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

const ottawaResult = {
  name: "Ottawa",
  admin1: "Ontario",
  country: "Canadá",
  latitude: ottawa.latitude,
  longitude: ottawa.longitude,
};
const madridResult = {
  name: "Madrid",
  admin1: "Comunidad de Madrid",
  country: "España",
  latitude: madrid.latitude,
  longitude: madrid.longitude,
};

describe("addCity", () => {
  test("cancela si el nombre está vacío", async () => {
    mockPrompt(["   "]);

    await addCity();

    expect(output.plain()).toContain("Operación cancelada.");
    expect((await getCitiesData()).cities).toEqual([]);
  });

  test("informa cuando no hay coincidencias", async () => {
    mockFetch({ body: geocodingResponse([]) });
    mockPrompt(["NoExiste"]);

    await addCity();

    expect(output.plain()).toContain('No se encontró la ciudad "NoExiste".');
    expect((await getCitiesData()).cities).toEqual([]);
  });

  test("agrega un único resultado y lo establece como default", async () => {
    mockFetch({ body: geocodingResponse([ottawaResult]) });
    mockPrompt(["Ottawa"]);

    await addCity();

    expect(output.plain()).toContain(`Ciudad agregada: ${ottawa.name} (establecida como default).`);
    expect(await getCitiesData()).toEqual({ cities: [ottawa], defaultCity: ottawa.name });
  });

  test("agrega ciudades adicionales sin reemplazar el default", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));
    mockFetch({ body: geocodingResponse([madridResult]) });
    mockPrompt(["Madrid"]);

    await addCity();

    expect(output.plain()).toContain(`Ciudad agregada: ${madrid.name}`);
    expect(output.plain()).not.toContain("(establecida como default)");
    expect(await getCitiesData()).toEqual({ cities: [ottawa, madrid], defaultCity: ottawa.name });
  });

  test("permite elegir entre coincidencias ambiguas", async () => {
    mockFetch({ body: geocodingResponse([ottawaResult, madridResult]) });
    mockPrompt(["Ciudad", "2"]);

    await addCity();

    expect(output.plain()).toContain("Se encontraron varias coincidencias:");
    expect(output.plain()).toContain(`Ciudad agregada: ${madrid.name} (establecida como default).`);
    expect(await getCitiesData()).toEqual({ cities: [madrid], defaultCity: madrid.name });
  });

  test("rechaza selección inválida o cancelada en coincidencias ambiguas", async () => {
    mockFetch(
      { body: geocodingResponse([ottawaResult, madridResult]) },
      { body: geocodingResponse([ottawaResult, madridResult]) },
    );
    mockPrompt(["Ciudad", "9", "Ciudad", ""]);

    await addCity();
    await addCity();

    expect(output.plain()).toContain("Selección inválida.");
    expect(output.plain()).toContain("Operación cancelada.");
    expect((await getCitiesData()).cities).toEqual([]);
  });

  test("evita duplicados por nombre (sin distinguir mayúsculas) o coordenadas", async () => {
    await saveData(
      makeConfig({
        defaultCity: ottawa.name,
        cities: [ottawa, { ...madrid, name: "Otro nombre" }],
      }),
    );
    mockFetch(
      { body: geocodingResponse([{ ...ottawaResult, name: "OTTAWA" }]) },
      { body: geocodingResponse([{ ...madridResult, name: "Madrid" }]) },
    );
    mockPrompt(["Ottawa", "Madrid"]);

    await addCity();
    await addCity();

    expect(output.plain().match(/ya está guardada/g)).toHaveLength(2);
    expect((await getCitiesData()).cities).toHaveLength(2);
  });

  test("muestra el error de la API", async () => {
    mockFetch({ body: {}, status: 500 });
    mockPrompt(["Ottawa"]);

    await addCity();

    expect(output.plain()).toContain("No se pudo buscar la ciudad (HTTP 500).");
  });
});
