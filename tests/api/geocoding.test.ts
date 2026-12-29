import { describe, expect, test } from "bun:test";
import { searchCities } from "../../src/api/geocoding";
import { fetchCallUrl, mockFetch, useMockRestore } from "../helpers/mocks";
import { geocodingResponse } from "../helpers/fixtures";

useMockRestore();

describe("searchCities", () => {
  test("envía los parámetros esperados y mapea los resultados", async () => {
    const fetchSpy = mockFetch({
      body: geocodingResponse([
        { name: "Ottawa", admin1: "Ontario", country: "Canadá", latitude: 45.41117, longitude: -75.69812 },
      ]),
    });

    const cities = await searchCities("Ottawa");
    const url = fetchCallUrl(fetchSpy);

    expect(url.origin + url.pathname).toBe("https://geocoding-api.open-meteo.com/v1/search");
    expect(url.searchParams.get("name")).toBe("Ottawa");
    expect(url.searchParams.get("count")).toBe("10");
    expect(url.searchParams.get("language")).toBe("es");
    expect(url.searchParams.get("format")).toBe("json");
    expect(cities).toEqual([
      {
        name: "Ottawa, Ontario, Canadá",
        country: "Canadá",
        latitude: 45.41117,
        longitude: -75.69812,
      },
    ]);
  });

  test("permite personalizar el límite y evita repetir etiquetas duplicadas", async () => {
    const fetchSpy = mockFetch({
      body: geocodingResponse([{ name: "Madrid", admin1: "Madrid", country: "Madrid", latitude: 40.4, longitude: -3.7 }]),
    });

    const cities = await searchCities("Madrid", 3);
    expect(fetchCallUrl(fetchSpy).searchParams.get("count")).toBe("3");
    expect(cities[0]?.name).toBe("Madrid");
    expect(cities[0]?.country).toBe("Madrid");
  });

  test("devuelve lista vacía cuando no hay resultados", async () => {
    mockFetch({ body: {} });
    expect(await searchCities("CiudadInexistente")).toEqual([]);
  });

  test("lanza error en respuesta HTTP no ok", async () => {
    mockFetch({ body: { error: true }, status: 500 });

    await expect(searchCities("Ottawa")).rejects.toThrow("No se pudo buscar la ciudad (HTTP 500).");
  });
});
