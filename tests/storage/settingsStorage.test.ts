import { describe, expect, test } from "bun:test";
import { getCitiesData } from "../../src/storage/citiesStorage";
import { saveData } from "../../src/storage/dataFile";
import { getUnit, toggleUnit } from "../../src/storage/settingsStorage";
import { madrid, makeConfig, ottawa } from "../helpers/fixtures";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();

describe("settingsStorage", () => {
  test("getUnit devuelve celsius por defecto", async () => {
    expect(await getUnit()).toBe("celsius");
  });

  test("toggleUnit alterna entre celsius y fahrenheit y persiste el cambio", async () => {
    expect(await toggleUnit()).toBe("fahrenheit");
    expect(await getUnit()).toBe("fahrenheit");

    expect(await toggleUnit()).toBe("celsius");
    expect(await getUnit()).toBe("celsius");
  });

  test("toggleUnit conserva ciudades y ciudad por defecto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid], unit: "celsius" }));

    await toggleUnit();
    expect(await getUnit()).toBe("fahrenheit");
    expect(await getCitiesData()).toEqual({ cities: [ottawa, madrid], defaultCity: ottawa.name });
  });
});
