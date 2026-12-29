import { describe, expect, test } from "bun:test";
import {
  addCity,
  findDefaultCity,
  getCitiesData,
  isDefaultCity,
  removeCity,
  sameCity,
  setDefaultCityName,
} from "../../src/storage/citiesStorage";
import { saveData } from "../../src/storage/dataFile";
import { madrid, makeConfig, ottawa } from "../helpers/fixtures";
import { useTempDataFile } from "../helpers/tempData";

useTempDataFile();

describe("helpers de ciudades", () => {
  test("sameCity compara coordenadas", () => {
    expect(sameCity(ottawa, ottawa)).toBe(true);
    expect(sameCity(ottawa, { latitude: 45.41117, longitude: -75.69812 })).toBe(true);
    expect(sameCity(ottawa, madrid)).toBe(false);
  });

  test("isDefaultCity compara nombres sin distinguir mayúsculas", () => {
    expect(isDefaultCity(ottawa, { defaultCity: ottawa.name })).toBe(true);
    expect(isDefaultCity(ottawa, { defaultCity: ottawa.name.toUpperCase() })).toBe(true);
    expect(isDefaultCity(ottawa, { defaultCity: null })).toBe(false);
    expect(isDefaultCity(ottawa, { defaultCity: madrid.name })).toBe(false);
  });

  test("findDefaultCity devuelve la ciudad por defecto o undefined", () => {
    expect(findDefaultCity({ cities: [ottawa, madrid], defaultCity: madrid.name.toUpperCase() })).toEqual(madrid);
    expect(findDefaultCity({ cities: [ottawa], defaultCity: null })).toBeUndefined();
    expect(findDefaultCity({ cities: [ottawa], defaultCity: "No existe" })).toBeUndefined();
  });
});

describe("citiesStorage", () => {
  test("getCitiesData devuelve ciudades y default", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));

    expect(await getCitiesData()).toEqual({ cities: [ottawa], defaultCity: ottawa.name });
  });

  test("addCity establece como default la primera ciudad y no reemplaza una existente", async () => {
    const first = await addCity(ottawa);
    expect(first.cities).toEqual([ottawa]);
    expect(first.defaultCity).toBe(ottawa.name);

    const second = await addCity(madrid);
    expect(second.cities).toEqual([ottawa, madrid]);
    expect(second.defaultCity).toBe(ottawa.name);
  });

  test("removeCity elimina la ciudad y reasigna el default al primer resto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));

    const result = await removeCity(0);
    expect(result.removed).toEqual(ottawa);
    expect(result.config.cities).toEqual([madrid]);
    expect(result.config.defaultCity).toBe(madrid.name);
    expect(await getCitiesData()).toEqual({ cities: [madrid], defaultCity: madrid.name });
  });

  test("removeCity deja default en null al eliminar la última ciudad", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa] }));

    const result = await removeCity(0);
    expect(result.removed).toEqual(ottawa);
    expect(result.config.defaultCity).toBeNull();
  });

  test("removeCity con índice inválido no modifica nada", async () => {
    const initial = makeConfig({ defaultCity: ottawa.name, cities: [ottawa] });
    await saveData(initial);

    const result = await removeCity(5);
    expect(result.removed).toBeUndefined();
    expect(result.config).toEqual(initial);
    expect(await getCitiesData()).toEqual({ cities: [ottawa], defaultCity: ottawa.name });
  });

  test("setDefaultCityName actualiza la ciudad por defecto", async () => {
    await saveData(makeConfig({ defaultCity: ottawa.name, cities: [ottawa, madrid] }));

    const config = await setDefaultCityName(madrid.name);
    expect(config.defaultCity).toBe(madrid.name);
    expect((await getCitiesData()).defaultCity).toBe(madrid.name);
  });
});
