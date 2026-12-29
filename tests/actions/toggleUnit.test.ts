import { describe, expect, test } from "bun:test";
import { toggleUnit } from "../../src/actions/toggleUnit";
import { saveData } from "../../src/storage/dataFile";
import { getUnit } from "../../src/storage/settingsStorage";
import { makeConfig } from "../helpers/fixtures";
import { useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("toggleUnit", () => {
  test("cambia de celsius a fahrenheit y muestra la etiqueta", async () => {
    await toggleUnit();

    expect(output.plain()).toContain("Unidad actualizada: °F");
    expect(await getUnit()).toBe("fahrenheit");
  });

  test("cambia de fahrenheit a celsius", async () => {
    await saveData(makeConfig({ unit: "fahrenheit" }));

    await toggleUnit();

    expect(output.plain()).toContain("Unidad actualizada: °C");
    expect(await getUnit()).toBe("celsius");
  });
});
