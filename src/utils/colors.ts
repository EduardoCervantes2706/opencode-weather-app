export const ansi = {
  reset: "\x1b[0m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
} as const;

export function color(text: string, code: string): string {
  return `${code}${text}${ansi.reset}`;
}

export const cyan = (text: string): string => color(text, ansi.cyan);
export const yellow = (text: string): string => color(text, ansi.yellow);
export const green = (text: string): string => color(text, ansi.green);
export const red = (text: string): string => color(text, ansi.red);
