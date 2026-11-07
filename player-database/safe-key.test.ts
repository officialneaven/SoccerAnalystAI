import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeKey, normCompact, resolvePosition, resolveTeamKey,
  resolveRole, resolvePhase, pickField, fillSafeKeys,
  TEAM_STAT_ALIASES, findPlayer, findTeam, matchContent,
} from "../engine/src/safe-key.ts";
import { fromSimPassEvent, fromSimPassEvents } from "./progressive.ts";
import { fromSimShotEvent, runEngine } from "./data-engine.ts";
import { findRole } from "./roles.ts";
import { lineOfPhase, resolveShapePhase } from "./phase-shapes.ts";

test("normalizeKey strips diacritics, case, punctuation", () => {
  assert.equal(normalizeKey("Benjamin Šeško"), "benjamin sesko");
  assert.equal(normalizeKey("  Man Utd! "), "man utd");
  assert.equal(normCompact("build-up"), "buildup");
});

test("resolvePosition maps aliases, preserves unknown", () => {
  assert.equal(resolvePosition("ST"), "STC");
  assert.equal(resolvePosition("CDM"), "DM");
  assert.equal(resolvePosition("cam"), "AMC");
  assert.equal(resolvePosition("STC"), "STC");
  assert.equal(resolvePosition("XYZ"), "XYZ");
});

test("resolveTeamKey maps real variants, rejects unknown", () => {
  const teams = ["Arsenal", "Man City", "MU", "Nottingham", "Tottenham"];
  assert.equal(resolveTeamKey("Manchester United", teams), "MU");
  assert.equal(resolveTeamKey("Man U", teams), "MU");
  assert.equal(resolveTeamKey("Nott'm Forest", teams), "Nottingham");
  assert.equal(resolveTeamKey("Arsenal", teams), "Arsenal");
  assert.equal(resolveTeamKey("Real Madrid", teams), undefined);
});

test("resolveRole maps FM full names, rejects roles without def", () => {
  const known = ["BWM", "DLP", "BBM", "Anchor", "Ball Winning Midfielder", "Deep Lying Playmaker", "Box to Box Midfielder", "Anchor Man"];
  assert.equal(resolveRole("BWM", known), "BWM");
  assert.equal(resolveRole("Ball Winning Midfielder", known), "Ball Winning Midfielder");
  assert.equal(resolveRole("box-to-box midfielder", known), "Box to Box Midfielder");
  assert.equal(resolveRole("Regista", known), undefined);
});

test("resolvePhase maps spelling variants", () => {
  const phases = ["buildup", "progression", "establishedAttack", "defensiveTransition", "establishedDefence"];
  assert.equal(resolvePhase("build-up", phases), "buildup");
  assert.equal(resolvePhase("established attack", phases), "establishedAttack");
  assert.equal(resolvePhase("pressing", phases), undefined);
});

test("pickField tries exact, alias, normalized form", () => {
  assert.equal(pickField({ a: 1, b: 2 }, ["b", "a"]), 2);
  assert.equal(pickField({ goals: 10 }, ["g", "goals"]), 10);
  assert.equal(pickField({ "Key Passes": 5 }, ["key_passes"]), 5);
  assert.equal(pickField({ a: 1 }, ["zz"]), undefined);
});

test("fillSafeKeys never overwrites a present primary", () => {
  const a = fillSafeKeys({ goals: 10 }, TEAM_STAT_ALIASES);
  assert.equal(a.g, 10);
  const b = fillSafeKeys({ g: 5, goals: 10 }, TEAM_STAT_ALIASES);
  assert.equal(b.g, 5);
});

test("findPlayer: uid primary, name fallback, ambiguity blank", () => {
  const players = [
    { uid: 1, name: "Benjamin Šeško", club: "Manchester United" },
    { uid: 2, name: "Alex Scott", club: "Bournemouth" },
    { uid: 3, name: "Alex Scott", club: "Chelsea" },
  ];
  assert.equal(findPlayer(players, { uid: 1, name: "Wrong Name" })?.via, "uid");
  assert.equal(findPlayer(players, { name: "Benjamin Sesko" })?.player.uid, 1);
  assert.equal(findPlayer(players, { name: "Alex Scott", club: "Chelsea" })?.player.uid, 3);
  assert.equal(findPlayer(players, { name: "Alex Scott" }), undefined);
  assert.equal(findPlayer(players, { name: "Nobody Here" }), undefined);
});

test("findTeam exact and alias", () => {
  const teams = [{ team: "MU" }, { team: "Nottingham" }];
  assert.equal(findTeam(teams, "MU")?.team, "MU");
  assert.equal(findTeam(teams, "Manchester United")?.team, "MU");
  assert.equal(findTeam(teams, "Nottingham Forest")?.team, "Nottingham");
  assert.equal(findTeam(teams, "Real Madrid"), undefined);
});

test("matchContent ignores case and spacing", () => {
  assert.equal(matchContent("Rodri pushed high", "rodri  pushed HIGH"), true);
  assert.equal(matchContent("Rodri pushed high", "Rodri stayed deep"), false);
});

test("fromSimPassEvent maps sim keys, drops incomplete", () => {
  const p = fromSimPassEvent({ type: "pass", distance: 30.7, progressive: false, underPressure: true, breaksPress: true, third: "final", keypass: true });
  assert.equal(p?.dist, 30.7);
  assert.equal(p?.completed, true);
  assert.equal(p?.isKey, true);
  const f = fromSimPassEvent({ type: "pass_failed", dist: 12, progressive: true, underPressure: false, breaksPress: false, third: "mid" });
  assert.equal(f?.completed, false);
  assert.equal(fromSimPassEvent({ type: "pass", progressive: true, underPressure: false, breaksPress: false, third: "mid" }), null);
  const batch = fromSimPassEvents([
    { type: "pass", distance: 10, progressive: true, underPressure: false, breaksPress: false, third: "own" },
    { type: "pass", progressive: true, underPressure: false, breaksPress: false, third: "own" },
    { type: "tackle" },
  ]);
  assert.equal(batch.events.length, 1);
  assert.equal(batch.dropped, 1);
});

test("fromSimShotEvent keeps onTarget blank", () => {
  const s = fromSimShotEvent({ distance: 15.9, xg: 0.13, nearestDef: 2 }, true);
  assert.equal(s?.scored, true);
  assert.equal(s?.onTarget, null);
  assert.equal(fromSimShotEvent({ distance: 15.9, xg: 0.13 }, false), null);
});

test("runEngine rejects unknown kind instead of silent event", () => {
  const out = runEngine({ kind: "nope" } as never);
  assert.equal(out.ok, false);
});

test("findRole and lineOfPhase resolve runtime keys", () => {
  assert.equal(findRole("BWM")?.role, "BWM");
  assert.equal(findRole("Ball Winning Midfielder")?.role, "BWM");
  assert.equal(findRole("Regista"), undefined);
  assert.equal(lineOfPhase("LB", "build-up"), "ATT");
  assert.equal(lineOfPhase("LB", "pressing"), undefined);
  assert.equal(resolveShapePhase("established attack"), "establishedAttack");
});
