import { printError } from "./output";

export function ask(question: string): string | null {
  const answer = prompt(question);
  if (answer === null) return null;
  return answer.trim();
}

export function pause(): void {
  prompt("\nPresiona Enter para continuar...");
}

export function pickListIndex(length: number, actionLabel: string): number | null {
  const answer = ask(`\nSelecciona la ciudad para ${actionLabel}: `);
  if (!answer) return null;

  const index = Number.parseInt(answer, 10);
  if (!Number.isInteger(index) || index < 1 || index > length) {
    printError("Selección inválida.");
    return null;
  }
  return index - 1;
}
