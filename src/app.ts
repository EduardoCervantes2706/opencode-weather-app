import { getCurrentWeather, getDailyForecast, searchCities } from "./weather-api";
import { loadConfig, sameCity, saveConfig } from "./storage";
import type { City, Config, Unit } from "./types";

const ansi = {
  reset: "\x1b[0m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
} as const;

const color = (text: string, code: string) => `${code}${text}${ansi.reset}`;
const cyan = (text: string) => color(text, ansi.cyan);
const yellow = (text: string) => color(text, ansi.yellow);
const green = (text: string) => color(text, ansi.green);
const red = (text: string) => color(text, ansi.red);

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
  console.log(
    cyan(`
════════════════════════════════════════
         WEATHER CLI
════════════════════════════════════════
  1. Clima de ciudad default
  2. Clima de todas las ciudades (${count})
  3. Buscar y agregar ciudad
  4. Eliminar ciudad
  5. Establecer ciudad default
  6. Ajustes (${unit})
  7. Pronóstico 7 días (ciudad default)
  8. Salir
════════════════════════════════════════`),
  );
}

function findDefaultCity(config: Config): City | undefined {
  if (!config.defaultCity) return undefined;
  return config.cities.find(
    (city) => city.name.toLowerCase() === config.defaultCity!.toLowerCase(),
  );
}

async function showCityWeather(city: City, unit: Unit): Promise<void> {
  const weather = await getCurrentWeather(city.latitude, city.longitude, unit);
  console.log(`\n${city.name}: ${yellow(`${formatTemperature(weather.temperature)} ${weather.unit}`)}`);
}

async function showDefaultWeather(config: Config): Promise<void> {
  const city = findDefaultCity(config);
  if (!city) {
    console.log(red("\nNo hay una ciudad por defecto configurada. Usa la opción 5 para establecerla."));
    return;
  }

  try {
    await showCityWeather(city, config.unit);
  } catch (error) {
    console.log(red(`\n${messageForError(error)}`));
  }
}

function weatherCodeLabel(code: number): string {
  const labels: Record<number, string> = {
    0: "Cielo despejado",
    1: "Mayormente despejado",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Niebla",
    48: "Niebla con escarcha",
    51: "Llovizna ligera",
    53: "Llovizna moderada",
    55: "Llovizna intensa",
    56: "Llovizna helada ligera",
    57: "Llovizna helada intensa",
    61: "Lluvia leve",
    63: "Lluvia moderada",
    65: "Lluvia intensa",
    66: "Lluvia helada ligera",
    67: "Lluvia helada intensa",
    71: "Nevada leve",
    73: "Nevada moderada",
    75: "Nevada intensa",
    77: "Granos de nieve",
    80: "Chubascos leves",
    81: "Chubascos moderados",
    82: "Chubascos violentos",
    85: "Chubascos de nieve leves",
    86: "Chubascos de nieve intensos",
    95: "Tormenta",
    96: "Tormenta con granizo leve",
    97: "Tormenta fuerte",
    99: "Tormenta con granizo fuerte",
  };
  return labels[code] ?? `Clima (código ${code})`;
}

async function showDailyForecast(config: Config): Promise<void> {
  const city = findDefaultCity(config);
  if (!city) {
    console.log(red("\nNo hay una ciudad por defecto configurada. Usa la opción 5 para establecerla."));
    return;
  }

  console.log(cyan(`\nCargando pronóstico de 7 días para ${city.name}...`));
  try {
    const forecast = await getDailyForecast(city.latitude, city.longitude, config.unit, 7);
    console.log(`\nPronóstico 7 días para ${city.name}:`);
    for (const day of forecast.days) {
      const min = yellow(`${formatTemperature(day.min)} ${forecast.unit}`);
      const max = yellow(`${formatTemperature(day.max)} ${forecast.unit}`);
      console.log(`- ${day.date}: mín ${min} / máx ${max} (${weatherCodeLabel(day.weatherCode)})`);
    }
  } catch (error) {
    console.log(red(`\n${messageForError(error)}`));
  }
}

async function showAllCitiesWeather(config: Config): Promise<void> {
  if (config.cities.length === 0) {
    console.log(red("\nNo hay ciudades guardadas. Usa la opción 3 para agregar una."));
    return;
  }

  console.log("");
  for (const city of config.cities) {
    try {
      const weather = await getCurrentWeather(city.latitude, city.longitude, config.unit);
      const marker = config.defaultCity && city.name.toLowerCase() === config.defaultCity.toLowerCase() ? " (default)" : "";
      console.log(`- ${city.name}${marker}: ${yellow(`${formatTemperature(weather.temperature)} ${weather.unit}`)}`);
    } catch (error) {
      console.log(red(`- ${city.name}: ${messageForError(error)}`));
    }
  }
}

async function addCity(config: Config): Promise<void> {
  const name = ask("\nNombre de la ciudad: ");
  if (!name) {
    console.log(red("Operación cancelada."));
    return;
  }

  try {
    console.log(cyan("Buscando ciudades..."));
    const results = await searchCities(name);
    if (results.length === 0) {
      console.log(red(`\nNo se encontró la ciudad "${name}".`));
      return;
    }

    let city = results[0];
    if (!city) {
      console.log(red(`\nNo se encontró la ciudad "${name}".`));
      return;
    }

    if (results.length > 1) {
      console.log("\nSe encontraron varias coincidencias:");
      results.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.name}`);
      });

      const answer = ask("\nSelecciona la ciudad para agregar (Enter para cancelar): ");
      if (!answer) {
        console.log(red("Operación cancelada."));
        return;
      }

      const index = Number.parseInt(answer, 10);
      if (!Number.isInteger(index) || index < 1 || index > results.length) {
        console.log(red("Selección inválida."));
        return;
      }

      const selected = results[index - 1];
      if (!selected) {
        console.log(red("Selección inválida."));
        return;
      }
      city = selected;
    }

    const exists = config.cities.some((saved) => sameCity(saved, city) || saved.name.toLowerCase() === city.name.toLowerCase());
    if (exists) {
      console.log(red(`\nLa ciudad "${city.name}" ya está guardada.`));
      return;
    }

    config.cities.push(city);
    if (!config.defaultCity) {
      config.defaultCity = city.name;
      console.log(green(`\nCiudad agregada: ${city.name} (establecida como default).`));
    } else {
      console.log(green(`\nCiudad agregada: ${city.name}`));
    }
    await saveConfig(config);
  } catch (error) {
    console.log(red(`\n${messageForError(error)}`));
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
    console.log(red("\nNo hay ciudades guardadas."));
    return null;
  }

  console.log(`\nCiudades guardadas:`);
  listCities(config);
  const answer = ask(`\nSelecciona la ciudad para ${actionLabel}: `);
  if (!answer) return null;

  const index = Number.parseInt(answer, 10);
  if (!Number.isInteger(index) || index < 1 || index > config.cities.length) {
    console.log(red("Selección inválida."));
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
  console.log(green(`\nCiudad eliminada: ${removed.name}`));
  if (config.defaultCity) {
    console.log(green(`Ciudad default actual: ${config.defaultCity}`));
  } else {
    console.log(red("No hay ciudad default configurada."));
  }
}

async function setDefaultCity(config: Config): Promise<void> {
  const index = pickCityIndex(config, "establecer como default");
  if (index === null) return;

  const city = config.cities[index];
  if (!city) return;

  config.defaultCity = city.name;
  await saveConfig(config);
  console.log(green(`\nCiudad default establecida: ${city.name}`));
}

async function toggleUnit(config: Config): Promise<void> {
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveConfig(config);
  console.log(green(`\nUnidad actualizada: ${unitLabel(config.unit)}`));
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
        await showDailyForecast(config);
        pause();
        break;
      case "8":
        console.log("\n¡Hasta luego!");
        return;
      case null:
        console.log(red("\nEntrada cerrada. Saliendo."));
        return;
      default:
        console.log(red("\nOpción inválida. Selecciona una opción del 1 al 8."));
        pause();
        break;
    }
  }
}
