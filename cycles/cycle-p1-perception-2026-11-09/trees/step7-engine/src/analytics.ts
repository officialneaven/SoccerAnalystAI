// Analytics read the canonical event log. They never re-implement
// sim behaviour in a second version (spec rule).
import type { MatchResult, TeamSide } from "./types.ts";

export interface TeamAnalytics {
  goals: number;
  shots: number;
  passes: number;
  passesFailed: number;
  passCompletion: number | null;
  xgSum: number;
  possessionChanges: number;
}

export function analyse(result: MatchResult): Record<TeamSide, TeamAnalytics> {
  const acc: Record<TeamSide, TeamAnalytics> = {
    home: { goals: 0, shots: 0, passes: 0, passesFailed: 0, passCompletion: null, xgSum: 0, possessionChanges: 0 },
    away: { goals: 0, shots: 0, passes: 0, passesFailed: 0, passCompletion: null, xgSum: 0, possessionChanges: 0 },
  };
  for (const e of result.events) {
    if (!e.team) continue;
    const a = acc[e.team];
    if (e.type === "goal") a.goals++;
    if (e.type === "shot") {
      a.shots++;
      a.xgSum += e.xg ?? 0;
    }
    if (e.type === "pass") a.passes++;
    if (e.type === "pass_failed") a.passesFailed++;
    if (e.type === "possession_change") a.possessionChanges++;
  }
  for (const side of ["home", "away"] as const) {
    const a = acc[side];
    const total = a.passes + a.passesFailed;
    a.passCompletion = total > 0 ? a.passes / total : null;
  }
  return acc;
}
