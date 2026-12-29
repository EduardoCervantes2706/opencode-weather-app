import { afterEach, beforeEach, mock, spyOn } from "bun:test";

export interface FetchReply {
  body: unknown;
  status?: number;
}

export function stripAnsi(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

export function useMockRestore(): void {
  afterEach(() => {
    mock.restore();
  });
}

export function useOutputCapture() {
  const state = {
    lines: [] as string[],
    text: () => state.lines.join("\n"),
    plain: () => stripAnsi(state.lines.join("\n")),
  };

  beforeEach(() => {
    state.lines.length = 0;
    spyOn(console, "log").mockImplementation((...args: unknown[]) => {
      state.lines.push(args.map((arg) => String(arg)).join(" "));
    });
  });

  return state;
}

export function mockFetch(...replies: FetchReply[]) {
  const spy = spyOn(globalThis, "fetch");
  for (const reply of replies) {
    spy.mockImplementationOnce((async () =>
      new Response(JSON.stringify(reply.body), {
        status: reply.status ?? 200,
        headers: { "Content-Type": "application/json" },
      })) as unknown as typeof fetch);
  }
  return spy;
}

export function mockPrompt(answers: readonly (string | null)[]) {
  const queue = [...answers];
  return spyOn(globalThis, "prompt").mockImplementation(() => queue.shift() ?? null);
}

export function fetchCallUrl(spy: { mock: { calls: unknown[][] } }, index = 0): URL {
  const call = spy.mock.calls[index];
  if (!call?.[0]) throw new Error(`No se encontró la llamada a fetch #${index}`);
  return new URL(String(call[0]));
}
