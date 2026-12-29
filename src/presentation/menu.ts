import { addCity } from "../actions/addCity";
import { showDailyForecast } from "../actions/getForecast";
import { showAllCitiesWeather, showDefaultWeather } from "../actions/getWeather";
import { removeCity } from "../actions/removeCity";
import { setDefaultCity } from "../actions/setDefaultCity";
import { toggleUnit } from "../actions/toggleUnit";
import { getCitiesData } from "../storage/citiesStorage";
import { getUnit } from "../storage/settingsStorage";
import type { Unit } from "../types/Config";
import type { MenuOption } from "../types/MenuOption";
import { EXIT_OPTION } from "../utils/constants";
import { unitLabel } from "../utils/format";
import { ask, pause } from "./input";
import { printError, printInfo, printLine } from "./output";

function buildOptions(): MenuOption[] {
  return [
    { key: "1", label: "Clima de ciudad default", execute: showDefaultWeather },
    { key: "2", label: "Clima de todas las ciudades", execute: showAllCitiesWeather },
    { key: "3", label: "Buscar y agregar ciudad", execute: addCity },
    { key: "4", label: "Eliminar ciudad", execute: removeCity },
    { key: "5", label: "Establecer ciudad default", execute: setDefaultCity },
    { key: "6", label: "Ajustes", execute: toggleUnit },
    { key: "7", label: "Pronóstico 7 días (ciudad default)", execute: showDailyForecast },
    { key: EXIT_OPTION, label: "Salir", execute: () => printLine("\n¡Hasta luego!") },
  ];
}

function printMenu(options: readonly MenuOption[], unit: Unit, count: number): void {
  const lines = options.map((option) => {
    if (option.key === "2") return `  ${option.key}. ${option.label} (${count})`;
    if (option.key === "6") return `  ${option.key}. ${option.label} (${unitLabel(unit)})`;
    return `  ${option.key}. ${option.label}`;
  });

  printInfo(`
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
${lines.join("\n")}
════════════════════════════════════════`);
}

export async function run(): Promise<void> {
  const options = buildOptions();

  while (true) {
    const state = await getCitiesData();
    const unit = await getUnit();
    printMenu(options, unit, state.cities.length);
    const option = ask("  Selecciona una opción: ");

    if (option === null) {
      printError("\nEntrada cerrada. Saliendo.");
      return;
    }

    const selected = options.find((item) => item.key === option);
    if (!selected) {
      printError("\nOpción inválida. Selecciona una opción del 1 al 8.");
      pause();
      continue;
    }

    await selected.execute();
    if (option === EXIT_OPTION) return;
    pause();
  }
}
