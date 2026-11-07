// Team role assignment (Stage F, pure module). Deterministic
// rules: formation + phase + press instruction → one role each.
import test from "node:test";
import assert from "node:assert/strict";
import { assignRoles } from "../src/team-roles.ts";

const XI = ["GK", "DC", "DC", "DL", "DR", "DM", "MC", "MC", "WBL", "WBR", "STC"];
// A full XI in fixture order (11 distinct slots; the duplicate DC
// entries stand for the two centre-backs).

test("build_up: back builds, midfield progresses, front attacks", () => {
  const roles = assignRoles(XI, "build_up", 0.5);
  assert.equal(roles.length, 11);
  assert.equal(roles[0], "Goalkeeper");
  assert.equal(roles[1], "BuildUp"); // DC
  assert.equal(roles[5], "BuildUp"); // DM builds in build_up
  assert.equal(roles[6], "Progress"); // MC
  assert.equal(roles[10], "Attack"); // STC
});

test("organised_defence: back holds, DM guards, front presses", () => {
  const roles = assignRoles(XI, "organised_defence", 0.5);
  assert.equal(roles[1], "HoldLine");
  assert.equal(roles[5], "Guard");
  assert.equal(roles[10], "Press");
  assert.equal(roles[6], "Mark"); // MC marks under a low press
});

test("organised_defence under a high press: midfield presses", () => {
  const roles = assignRoles(XI, "organised_defence", 0.7);
  assert.equal(roles[6], "Press");
  assert.equal(roles[8], "Press"); // WBL presses too
});

test("attacking_transition: back pushes up, rest attacks", () => {
  const roles = assignRoles(XI, "attacking_transition", 0.5);
  assert.equal(roles[1], "Progress");
  assert.equal(roles[10], "Attack");
});

test("defensive_transition: counter-press shape", () => {
  const roles = assignRoles(XI, "defensive_transition", 0.5);
  assert.equal(roles[1], "HoldLine");
  assert.equal(roles[5], "Guard");
  assert.equal(roles[6], "Press");
});

test("unknown positions fall back without crashing; assignment is deterministic", () => {
  const weird = ["GK", "XXX", "DC", "DM", "MC", "AMC", "STC", "YYY", "DL", "DR", "WBL"];
  const a = assignRoles(weird, "build_up", 0.5);
  const b = assignRoles(weird, "build_up", 0.5);
  assert.deepEqual(a, b);
  assert.equal(a.length, 11);
  assert.equal(a[1], "Progress"); // unknown in attack → Progress
  const d = assignRoles(weird, "organised_defence", 0.5);
  assert.equal(d[1], "Mark"); // unknown in defence → Mark
});
