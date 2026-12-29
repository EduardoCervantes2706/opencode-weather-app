import type { Unit } from "../types/Config";
import { loadData, saveData } from "./dataFile";

export async function getUnit(): Promise<Unit> {
  const config = await loadData();
  return config.unit;
}

export async function toggleUnit(): Promise<Unit> {
  const config = await loadData();
  config.unit = config.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveData(config);
  return config.unit;
}
