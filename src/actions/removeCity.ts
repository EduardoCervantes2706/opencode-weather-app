import { printError, printSuccess } from "../presentation/output";
import { removeCity as removeSavedCity } from "../storage/citiesStorage";
import { pickCityIndex } from "./listCities";

export async function removeCity(): Promise<void> {
  const index = await pickCityIndex("eliminar");
  if (index === null) return;

  const { removed, config } = await removeSavedCity(index);
  if (!removed) return;

  printSuccess(`\nCiudad eliminada: ${removed.name}`);
  if (config.defaultCity) {
    printSuccess(`Ciudad default actual: ${config.defaultCity}`);
  } else {
    printError("No hay ciudad default configurada.");
  }
}
