import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach } from "bun:test";
import { getDataFile } from "../../src/utils/constants";

const ENV_KEY = "WEATHER_DATA_FILE";

export function useTempDataFile(): void {
  let tempDir: string;
  let previousValue: string | undefined;

  beforeEach(() => {
    previousValue = process.env[ENV_KEY];
    tempDir = mkdtempSync(join(tmpdir(), "weather-cli-test-"));
    process.env[ENV_KEY] = join(tempDir, "weather-data.json");
  });

  afterEach(() => {
    if (previousValue === undefined) delete process.env[ENV_KEY];
    else process.env[ENV_KEY] = previousValue;
    rmSync(tempDir, { recursive: true, force: true });
  });
}

export function dataFilePath(): string {
  return getDataFile();
}

export async function writeRawData(content: string): Promise<void> {
  await Bun.write(dataFilePath(), content);
}

export function readRawData(): Promise<string> {
  return Bun.file(dataFilePath()).text();
}
