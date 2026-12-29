import { describe, expect, test } from "bun:test";
import { formatTemperature, messageForError, unitLabel, weatherCodeLabel } from "../../src/utils/format";

describe("unitLabel", () => {
  test("devuelve °C para celsius y °F para fahrenheit", () => {
    expect(unitLabel("celsius")).toBe("°C");
    expect(unitLabel("fahrenheit")).toBe("°F");
  });
});

describe("formatTemperature", () => {
  test("mantiene enteros sin decimales", () => {
    expect(formatTemperature(0)).toBe("0");
    expect(formatTemperature(21)).toBe("21");
    expect(formatTemperature(-5)).toBe("-5");
  });

  test("redondea a un decimal", () => {
    expect(formatTemperature(21.24)).toBe("21.2");
    expect(formatTemperature(21.26)).toBe("21.3");
    expect(formatTemperature(-3.14)).toBe("-3.1");
    expect(formatTemperature(19.99)).toBe("20");
  });
});

describe("weatherCodeLabel", () => {
  test("devuelve etiquetas conocidas", () => {
    expect(weatherCodeLabel(0)).toBe("Cielo despejado");
    expect(weatherCodeLabel(3)).toBe("Nublado");
    expect(weatherCodeLabel(61)).toBe("Lluvia leve");
    expect(weatherCodeLabel(95)).toBe("Tormenta");
  });

  test("usa fallback para códigos desconocidos", () => {
    expect(weatherCodeLabel(999)).toBe("Clima (código 999)");
  });
});

describe("messageForError", () => {
  test("extrae el mensaje de Error", () => {
    expect(messageForError(new Error("Fallo de red"))).toBe("Fallo de red");
  });

  test("usa mensaje genérico para errores sin mensaje o valores no Error", () => {
    expect(messageForError(new Error(""))).toBe("Ocurrió un error inesperado.");
    expect(messageForError("texto")).toBe("Ocurrió un error inesperado.");
    expect(messageForError(null)).toBe("Ocurrió un error inesperado.");
    expect(messageForError(42)).toBe("Ocurrió un error inesperado.");
  });
});
