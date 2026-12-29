import { printSuccess } from "../presentation/output";
import { getCitiesData, setDefaultCityName } from "../storage/citiesStorage";
import { pickCityIndex } from "./listCities";

export async function setDefaultCity(): Promise<void> {
  const index = await pickCityIndex("establecer como default");
  if (index === null) return;

  const state = await getCitiesData();
  const city = state.cities[index];
  if (!city) return;

  await setDefaultCityName(city.name);
  printSuccess(`\nCiudad default establecida: ${city.name}`);
}
