// Stat provenance (Law 2, BA direction 2026-10-31): the engine must
// run on REAL stats, and every place a stat is missing must say so
// instead of silently treating a fallback as data (file 62: missing
// = BLANK, never 0, never a proxy presented as measured).
//
// Verified 2026-10-31 against player-database/pl-players-full.json
// (1462 players, FM84, 52 attributes) and
// engine/fixtures-mu-vs-arsenal.json (22 players): the fixture is a
// 29-attribute SUBSET of the DB. All 10 spot-checked keys for Senne
// Lammens match the DB exactly (handling 13, reflexes 15,
// positioning 14, aerial_reach 16, one_on_ones 14, command_of_area
// 13, decisions 14, anticipation 15, pace 11, passing 14), so the
// fixture's 29 values ARE real FM84 values — but the other 23 DB
// attributes are BLANK in the engine's view until the fixture is
// re-cut from the DB (a data job, not something the sim invents).
//
// NEUTRAL FALLBACK RULE: existing sim code defaults missing attrs
// to 10 (`?? 10`). 10 is the MIDPOINT of the 1-20 scale, and every
// existing formula places 10 at (or very near) its neutral point
// (e.g. injury risk factor 0.5 + 10/20 = 1.0; penalty pScore
// 0.55 + 10/20*0.3 = 0.70, the middle of [0.55, 0.85]). The fallback
// is therefore a NEUTRAL placeholder, not data: it keeps old
// fixtures loadable without pretending the player measures 10.
// NEW code must use attrOrNull() and handle null explicitly in a
// documented BLANK mode — never read a fallback as if it were a
// measurement, and never let a BLANK-mode feature drive a decision
// as if the stat existed (aggression -> flat pCard is the standing
// example: dormant until aggression data arrives).

import type { Attributes } from "./types.ts";

/** Attributes the MU-vs-Arsenal fixture actually carries (REAL). */
export const FIXTURE_REAL_ATTRS: readonly string[] = [
  "acceleration", "aerial_reach", "anticipation", "command_of_area",
  "composure", "crossing", "decisions", "dribbling", "finishing",
  "first_touch", "handling", "heading", "jumping_reach", "long_shots",
  "marking", "off_the_ball", "one_on_ones", "pace", "passing",
  "penalty_taking", "positioning", "reflexes", "stamina", "strength",
  "tackling", "teamwork", "technique", "vision", "work_rate",
];

/** DB attributes ABSENT from the fixture (BLANK in the engine). */
export const FIXTURE_BLANK_ATTRS: readonly string[] = [
  "aggression", "agility", "balance", "bravery", "communication",
  "concentration", "consistency", "corners", "determination",
  "dirtiness", "eccentricity", "flair", "free_kick_taking",
  "important_matches", "injury_proneness", "kicking", "leadership",
  "long_throws", "natural_fitness", "punching", "rushing_out",
  "throwing", "versatility",
];

/** Neutral midpoint fallback (NOT data). See header rule. */
export const NEUTRAL_FALLBACK = 10;

export function attrProvenance(key: string): "REAL" | "BLANK" {
  return (FIXTURE_REAL_ATTRS as readonly string[]).includes(key)
    ? "REAL"
    : "BLANK";
}

/** Real value or null when the fixture does not carry the key. */
export function attrOrNull(
  attrs: Attributes,
  key: keyof Attributes,
): number | null {
  const v = attrs[key];
  return v === undefined || v === null ? null : v;
}

// GK input table (fixture reality, 2026-10-31):
//   REAL: handling, reflexes, positioning, aerial_reach, one_on_ones,
//     command_of_area (all 6 drive gk.ts; verified present for both
//     GKs in the fixture).
//   BLANK -> BLANK mode (documented, not invented):
//     rushing_out -> Coming Out uses one_on_ones + pace instead.
//     punching -> no punch option; save resolves catch vs parry on
//       handling only.
//     kicking/throwing -> distribution uses passing (REAL) instead.
//     communication -> no organisation bonus is modelled.
//     eccentricity -> no GK error model (no invented blunders).
//     concentration -> no concentration decay on the GK.
export const GK_REAL_ATTRS: readonly string[] = [
  "handling", "reflexes", "positioning", "aerial_reach", "one_on_ones",
  "command_of_area",
];
export const GK_BLANK_ATTRS: readonly string[] = [
  "rushing_out", "punching", "kicking", "throwing", "communication",
  "eccentricity", "concentration",
];
