// Fixture loader: reads the MU vs Arsenal XI JSON extracted from the
// FM84 save (see fixtures-mu-vs-arsenal.json). The JSON is data, not
// code; changing it does not change the engine version.
import { readFileSync } from "node:fs";
import type { TeamInput } from "./types.ts";

export interface FixtureFile {
  source: string;
  home: TeamInput;
  away: TeamInput;
}

export function loadFixture(path: string): FixtureFile {
  return JSON.parse(readFileSync(path, "utf-8")) as FixtureFile;
}
