import { describe, expect, test } from "bun:test";
import { run } from "../../src/presentation/menu";
import { saveData } from "../../src/storage/dataFile";
import { getUnit } from "../../src/storage/settingsStorage";
import { madrid, makeConfig, ottawa } from "../helpers/fixtures";
import { mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();
useMockRestore();
const output = useOutputCapture();

describe("menu", () => {
  test("muestra las 8 opciones con contador y unidad, rechaza inválidas y sale con 8", async () => {
    mockPrompt(["9", "", "8"]);

    await run();

    const text = output.plain();
    expect(text).toContain("WEATHER CLI");
    expect(text).toContain("1. Clima de ciudad default");
    expect(text).toContain("2. Clima de todas las ciudades (0)");
    expect(text).toContain("3. Buscar y agregar ciudad");
    expect(text).toContain("4. Eliminar ciudad");
    expect(text).toContain("5. Establecer ciudad default");
    expect(text).toContain("6. Ajustes (°C)");
    expect(text).toContain("7. Pronóstico 7 días (ciudad default)");
    expect(text).toContain("8. Salir");
    expect(text).toContain("Opción inválida. Selecciona una opción del 1 al 8.");
    expect(text).toContain("¡Hasta luego!");
  });

  test("sale con mensaje cuando la entrada se cierra", async () => {
    mockPrompt([null]);

    await run();

    expect(output.plain()).toContain("Entrada cerrada. Saliendo.");
  });

  test("refleja el número de ciudades y la unidad configurada", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid], unit: "fahrenheit" }));
    mockPrompt(["8"]);

    await run();

    expect(output.plain()).toContain("2. Clima de todas las ciudades (2)");
    expect(output.plain()).toContain("6. Ajustes (°F)");
  });

  test("ejecuta la opción seleccionada y vuelve a mostrar el menú", async () => {
    mockPrompt(["6", "", "8"]);

    await run();

    expect(output.plain()).toContain("Unidad actualizada: °F");
    expect(await getUnit()).toBe("fahrenheit");
  });
});
