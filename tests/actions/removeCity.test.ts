import { describe, expect, test } from "bun:test";
import { removeCity } from "../../src/actions/removeCity";
import { getCitiesData } from "../../src/storage/citiesStorage";
import { saveData } from "../../src/storage/dataFile";
import { makeConfig, madrid, ottawa } from "../helpers/fixtures";
import { mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("removeCity", () => {
  test("informa si no hay ciudades", async () => {
    await removeCity();

    expect(output.plain()).toContain("No hay ciudades guardadas.");
    expect((await getCitiesData()).cities).toEqual([]);
  });

  test("cancela sin borrar si la selección está vacía o es inválida", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));
    mockPrompt(["", "9"]);

    await removeCity();
    await removeCity();

    expect(output.plain()).toContain("Selección inválida.");
    expect((await getCitiesData()).cities).toEqual([ottawa, madrid]);
  });

  test("elimina la ciudad y anuncia el nuevo default", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));
    mockPrompt(["1"]);

    await removeCity();

    expect(output.plain()).toContain(`Ciudad eliminada: ${ottawa.name}`);
    expect(output.plain()).toContain(`Ciudad default actual: ${madrid.name}`);
    expect(await getCitiesData()).toEqual({ cities: [madrid], defaultCity: madrid.name });
  });

  test("anuncia que no hay default al eliminar la última ciudad", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));
    mockPrompt(["1"]);

    await removeCity();

    expect(output.plain()).toContain("No hay ciudad default configurada.");
    expect(await getCitiesData()).toEqual({ cities: [], defaultCity: null });
  });
});
