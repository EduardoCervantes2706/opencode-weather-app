import { describe, expect, test } from "bun:test";
import { ask, pause, pickListIndex } from "../../src/presentation/input";
import { mockPrompt, useMockRestore, useOutputCapture } from "../helpers/mocks";

useMockRestore();
const output = useOutputCapture();

describe("input", () => {
  test("ask recorta espacios y devuelve null si la entrada se cierra", () => {
    const promptSpy = mockPrompt(["  Ottawa  ", null]);

    expect(ask("Ciudad: ")).toBe("Ottawa");
    expect(promptSpy.mock.calls[0]?.[0]).toBe("Ciudad: ");
    expect(ask("Ciudad: ")).toBeNull();
  });

  test("pause muestra el mensaje de continuar", () => {
    const promptSpy = mockPrompt([""]);

    pause();
    expect(promptSpy).toHaveBeenCalledTimes(1);
    expect(promptSpy.mock.calls[0]?.[0]).toBe("\nPresiona Enter para continuar...");
  });

  test("pickListIndex convierte a índice base 0", () => {
    mockPrompt(["1", "3"]);

    expect(pickListIndex(3, "eliminar")).toBe(0);
    expect(pickListIndex(3, "eliminar")).toBe(2);
  });

  test("pickListIndex rechaza entrada vacía, no numérica o fuera de rango", () => {
    mockPrompt(["", "abc", "0", "4"]);

    for (let i = 0; i < 4; i++) {
      expect(pickListIndex(3, "eliminar")).toBeNull();
    }
    expect(output.plain().match(/Selección inválida\./g)).toHaveLength(3);
  });
});
