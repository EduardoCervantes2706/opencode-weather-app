import { describe, expect, test } from "bun:test";
import { listCities, pickCityIndex } from "../../src/actions/listCities";
import { saveData } from "../../src/storage/dataFile";
import { makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("listCities", () => {
  test("imprime la lista y devuelve el estado", async () => {
    const config = makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] });
    await saveData(config);

    expect(await listCities()).toEqual({ cities: [ottawa, madrid], defaultCity: ottawa.name });
    expect(output.lines).toContain(`  1. ${ottawa.name} (default)`);
    expect(output.lines).toContain(`  2. ${madrid.name}`);
  });
});

describe("pickCityIndex", () => {
  test("informa si no hay ciudades guardadas", async () => {
    expect(await pickCityIndex("eliminar")).toBeNull();
    expect(output.plain()).toContain("No hay ciudades guardadas.");
  });

  test("devuelve el índice base 0 de la ciudad elegida", async () => {
    await saveData(makeConfig({ cities: [ottawa, madrid] }));
    mockPrompt(["2"]);

    expect(await pickCityIndex("eliminar")).toBe(1);
    expect(output.plain()).toContain("Ciudades guardadas:");
  });

  test("devuelve null para selección inválida", async () => {
    await saveData(makeConfig({ cities: [ottawa] }));
    mockPrompt(["7"]);

    expect(await pickCityIndex("eliminar")).toBeNull();
    expect(output.plain()).toContain("Selección inválida.");
  });
});
