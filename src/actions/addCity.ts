import { searchCities } from "../api/geocoding";
import { ask } from "../presentation/input";
import { printError, printInfo, printMatchList, printSuccess } from "../presentation/output";
import { addCity as saveNewCity, getCitiesData, sameCity } from "../storage/citiesStorage";
import { messageForError } from "../utils/format";

export async function addCity(): Promise<void> {
  const name = ask("\nNombre de la ciudad: ");
  if (!name) {
    printError("Operación cancelada.");
    return;
  }

  try {
    printInfo("Buscando ciudades...");
    const results = await searchCities(name);
    if (results.length === 0) {
      printError(`\nNo se encontró la ciudad "${name}".`);
      return;
    }

    let city = results[0];
    if (!city) {
      printError(`\nNo se encontró la ciudad "${name}".`);
      return;
    }

    if (results.length > 1) {
      printMatchList(results);

      const answer = ask("\nSelecciona la ciudad para agregar (Enter para cancelar): ");
      if (!answer) {
        printError("Operación cancelada.");
        return;
      }

      const index = Number.parseInt(answer, 10);
      if (!Number.isInteger(index) || index < 1 || index > results.length) {
        printError("Selección inválida.");
        return;
      }

      const selected = results[index - 1];
      if (!selected) {
        printError("Selección inválida.");
        return;
      }
      city = selected;
    }

    const selectedCity = city;
    const state = await getCitiesData();
    const exists = state.cities.some(
      (saved) =>
        sameCity(saved, selectedCity) ||
        saved.name.toLowerCase() === selectedCity.name.toLowerCase(),
    );
    if (exists) {
      printError(`\nLa ciudad "${selectedCity.name}" ya está guardada.`);
      return;
    }

    await saveNewCity(selectedCity);
    if (!state.defaultCity) {
      printSuccess(`\nCiudad agregada: ${selectedCity.name} (establecida como default).`);
    } else {
      printSuccess(`\nCiudad agregada: ${selectedCity.name}`);
    }
  } catch (error) {
    printError(`\n${messageForError(error)}`);
  }
}
