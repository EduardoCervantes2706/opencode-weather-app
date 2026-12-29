import { describe, expect, test } from "bun:test";
import { ansi, cyan, color, green, red, yellow } from "../../src/utils/colors";

describe("colors", () => {
  test("color envuelve el texto con el código y el reset", () => {
    expect(color("hola", ansi.cyan)).toBe(`${ansi.cyan}hola${ansi.reset}`);
  });

  test("helpers aplican el color correspondiente", () => {
    expect(cyan("menú")).toBe(`${ansi.cyan}menú${ansi.reset}`);
    expect(yellow("21 °C")).toBe(`${ansi.yellow}21 °C${ansi.reset}`);
    expect(green("ok")).toBe(`${ansi.green}ok${ansi.reset}`);
    expect(red("error")).toBe(`${ansi.red}error${ansi.reset}`);
  });
});
