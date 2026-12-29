import { describe, expect, test } from "bun:test";
import { setDefaultCity } from "../../src/actions/setDefaultCity";
import { getCitiesData } from "../../src/storage/citiesStorage";
import { saveData } from "../../src/storage/dataFile";
import { makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("setDefaultCity", () => {
  test("informa si no hay ciudades", async () => {
    await setDefaultCity();

    expect(output.plain()).toContain("No hay ciudades guardadas.");
  });

  test("rechaza selección inválida sin cambiar el default", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));
    mockPrompt(["0"]);

    await setDefaultCity();

    expect(output.plain()).toContain("Selección inválida.");
    expect((await getCitiesData()).defaultCity).toBe(ottawa.name);
  });

  test("actualiza la ciudad por defecto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));
    mockPrompt(["2"]);

    await setDefaultCity();

    expect(output.plain()).toContain(`Ciudad default establecida: ${madrid.name}`);
    expect((await getCitiesData()).defaultCity).toBe(madrid.name);
  });
});
