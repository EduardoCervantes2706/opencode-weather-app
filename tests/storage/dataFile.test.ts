import { describe, expect, test } from "bun:test";
import { loadData, saveData } from "../../src/storage/dataFile";
import { dataFilePath, readRawData, useTempDataFile, writeRawData } from "../helpers/tempData";
import { madrid, makeConfig, ottawa } from "../helpers/fixtures";

useTempDataFile();

describe("dataFile", () => {
  test("si el archivo no existe crea la configuración por defecto", async () => {
    const config = await loadData();

    expect(config).toEqual({ defaultCity: null, cities: [], unit: "celsius" });
    expect(await Bun.file(dataFilePath()).exists()).toBe(true);
    expect(JSON.parse(await readRawData())).toEqual(config);
  });

  test("saveData y loadData conservan la configuración", async () => {
    const config = makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid], unit: "fahrenheit" });

    await saveData(config);
    expect(await loadData()).toEqual(config);
    expect(await readRawData()).toBe(JSON.stringify(config, null, 2) + "\n");
  });

  test("si el JSON está corrupto restablece la configuración por defecto", async () => {
    await writeRawData("{ json inválido");

    expect(await loadData()).toEqual({ defaultCity: null, cities: [], unit: "celsius" });
    expect(JSON.parse(await readRawData())).toEqual({ defaultCity: null, cities: [], unit: "celsius" });
  });

  test("normaliza ciudades inválidas, unidad inválida y defaultCity huérfana", async () => {
    await writeRawData(
      JSON.stringify({
        defaultCity: "Inexistente",
        cities: [ottawa, { name: "Sin coords" }, 123, null],
        unit: "kelvin",
      }),
    );

    const config = await loadData();
    expect(config).toEqual({ defaultCity: null, cities: [ottawa], unit: "celsius" });
    expect(JSON.parse(await readRawData())).toEqual(config);
  });

  test("conserva defaultCity si coincide sin distinguir mayúsculas", async () => {
    await writeRawData(
      JSON.stringify({
        defaultCity: "OTTAWA, ONTARIO, CANADÁ",
        cities: [ottawa],
        unit: "celsius",
      }),
    );

    expect(await loadData()).toEqual({ defaultCity: "OTTAWA, ONTARIO, CANADÁ", cities: [ottawa], unit: "celsius" });
  });

  test("descarta defaultCity si no es string", async () => {
    await writeRawData(JSON.stringify({ defaultCity: 42, cities: [ottawa], unit: "celsius" }));

    expect((await loadData()).defaultCity).toBeNull();
  });
});
