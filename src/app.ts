import { geocodeCity, getCurrentWeather } from "./weather-api";
import { loadConfig, sameCity, saveConfig } from "./storage";
import type { City, Config, Unit } from "./types";

function ask(question: string): string | null {
  const answer = prompt(question);
  if (answer === null) return null;
  return answer.trim();
}

function pause(): void {
  prompt("\nPresiona Enter para continuar...");
}

function unitLabel(unit: Unit): string {
  return unit === "celsius" ? "°C" : "°F";
}

function formatTemperature(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function printMenu(config: Config): void {
  const unit = unitLabel(config.unit);
  const count = config.cities.length;
  console.log(`
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (${count})
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  6. Ajustes (${unit})
  7. Salir
════════════════════════════════════════`);
}

function findDefaultCity(config: Config): City | undefined {
  if (!config.defaultCity) return undefined;
  return config.cities.find(
    (city) => city.name.toLowerCase() === config.defaultCity!.toLowerCase(),
  );
}

async function showCityWeather(city: City, unit: Unit): Promise<void> {
  const weather = await getCurrentWeather(city.latitude, city.longitude, unit);
  console.log(`\n${city.name}: ${formatTemperature(weather.temperature)} ${weather.unit}`);
}

async function showDefaultWeather(config: Config): Promise<void> {
  const city = findDefaultCity(config);
  if (!city) {
    console.log("\nNo hay una ciudad por defecto configurada. Usa la opción 5 para establecerla.");
    return;
  }

  try {
    await showCityWeather(city, config.unit);
  } catch (error) {
    console.log(`\n${messageForError(error)}`);
  }
}

async function showAllCitiesWeather(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log("\nNo hay ciudades guardadas. Usa la opción 3 para agregar una.");
    return;
  }

  console.log("");
  for (const city of config.cities) {
    try {
      const weather = await getCurrentWeather(city.latitude, city.longitude, config.unit);
      const marker = config.defaultCity && city.name.toLowerCase() === config.defaultCity.toLowerCase() ? " (default)" : "";
      console.log(`- ${city.name}${marker}: ${formatTemperature(weather.temperature)} ${weather.unit}`);
    } catch (error) {
      console.log(`- ${city.name}: ${messageForError(error)}`);
    }
  }
}

async function addCity(config: Config): Promise<void> {
  const name = ask("\nNombre de la ciudad: ");
  if (!name) {
    console.log("Operación cancelada.");
    return;
  }

  try {
    const city = await geocodeCity(name);
    const exists = config.cities.some((saved) => sameCity(saved, city) || saved.name.toLowerCase() === city.name.toLowerCase());
    if (exists) {
      console.log(`\nLa ciudad "${city.name}" ya está guardada.`);
      return;
    }

    config.cities.push(city);
    if (!config.defaultCity) {
      config.defaultCity = city.name;
      console.log(`\nCiudad agregada: ${city.name} (establecida como default).`);
    } else {
      console.log(`\nCiudad agregada: ${city.name}`);
    }
    await saveConfig(config);
  } catch (error) {
    console.log(`\n${messageForError(error)}`);
  }
}

function listCities(config: Config): void {
  console.log("");
  config.cities.forEach((city, index) => {
    const marker = config.defaultCity && city.name.toLowerCase() === config.defaultCity.toLowerCase() ? " (default)" : "";
    console.log(`  ${index + 1}. ${city.name}${marker}`);
  });
}

function pickCityIndex(config: Config, actionLabel: string): number | null {
  if (config.cities.length === 0) {
    console.log("\nNo hay ciudades guardadas.");
    return null;
  }

  console.log(`\nCiudades guardadas:`);
  listCities(config);
  const answer = ask(`\nSelecciona la ciudad para ${actionLabel}: `);
  if (!answer) return null;

  const index = Number.parseInt(answer, 10);
  if (!Number.isInteger(index) || index < 1 || index > config.cities.length) {
    console.log("Selección inválida.");
    return null;
  }
  return index - 1;
}

async function deleteCity(config: Config): Promise<void> {
  const index = pickCityIndex(config, "eliminar");
  if (index === null) return;

  const [removed] = config.cities.splice(index, 1);
  if (!removed) return;

  if (config.defaultCity && removed.name.toLowerCase() === config.defaultCity.toLowerCase()) {
    config.defaultCity = config.cities[0]?.name ?? null;
  }

  await saveConfig(config);
  console.log(`\nCiudad eliminada: ${removed.name}`);
  if (config.defaultCity) {
    console.log(`Ciudad default actual: ${config.defaultCity}`);
  } else {
    console.log("No hay ciudad default configurada.");
  }
}

async function setDefaultCity(config: Config): Promise<void> {
  const index = pickCityIndex(config, "establecer como default");
  if (index === null) return;

  const city = config.cities[index];
  if (!city) return;

  config.defaultCity = city.name;
  await saveConfig(config);
  console.log(`\nCiudad default establecida: ${city.name}`);
}

async function toggleUnit(config: Config): Promise<void> {
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveConfig(config);
  console.log(`\nUnidad actualizada: ${unitLabel(config.unit)}`);
}

function messageForError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Ocurrió un error inesperado.";
}

export async function run(): Promise<void> {
  const config = await loadConfig();

  while (true) {
    printMenu(config);
    const option = ask("  Selecciona una opción: ");

    switch (option) {
      case "1":
        await showDefaultWeather(config);
        pause();
        break;
      case "2":
        await showAllCitiesWeather(config);
        pause();
        break;
      case "3":
        await addCity(config);
        pause();
        break;
      case "4":
        await deleteCity(config);
        pause();
        break;
      case "5":
        await setDefaultCity(config);
        pause();
        break;
      case "6":
        await toggleUnit(config);
        pause();
        break;
      case "7":
        console.log("\n¡Hasta luego!");
        return;
      case null:
        console.log("\nEntrada cerrada. Saliendo.");
        return;
      default:
        console.log("\nOpción inválida. Selecciona una opción del 1 al 7.");
        pause();
        break;
    }
  }
}
