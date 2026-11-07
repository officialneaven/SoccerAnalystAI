// Ma tran lan toa: stats -> metrics -> advanced metrics (file 44).
// Luong chay: nguon (vd Opta xG) -> loadbalancer (trung binh) ->
// base stats -> metrics (ti le) -> advanced metrics.
// Doi 1 nguon thi mean doi, roi tat ca advanced phu thuoc vao mean
// do cung doi. Do thi co chon loc: chi dependents moi doi.

export interface TeamBase {
  goals: number; shots: number; sot: number; xg: number;
  ga: number; xga: number; bigCreated: number; bigConceded: number;
  games: number;
}

export interface Advanced {
  gPerShot: number; sotPct: number; gPerSot: number; xgPerShot: number;
  gMinusXg: number; gaMinusXga: number; xgDiff: number; bigDiff: number;
  shotsPer90: number; goalsPer90: number; xgPer90: number;
}

export function advancedFrom(b: TeamBase): Advanced {
  return {
    gPerShot: b.goals / b.shots,
    sotPct: (b.sot / b.shots) * 100,
    gPerSot: b.goals / b.sot,
    xgPerShot: b.xg / b.shots,
    gMinusXg: b.goals - b.xg,
    gaMinusXga: b.ga - b.xga,
    xgDiff: b.xg - b.xga,
    bigDiff: b.bigCreated - b.bigConceded,
    shotsPer90: b.shots / b.games,
    goalsPer90: b.goals / b.games,
    xgPer90: b.xg / b.games,
  };
}

// Ma tran fan-out: base nao -> advanced nao (doc theo hang = lan toa).
export const FANOUT: Record<keyof TeamBase, string[]> = {
  goals: ["gPerShot", "gPerSot", "goalsPer90", "gMinusXg"],
  shots: ["gPerShot", "sotPct", "xgPerShot", "shotsPer90"],
  sot: ["sotPct", "gPerSot"],
  xg: ["xgPerShot", "gMinusXg", "xgDiff", "xgPer90"],
  ga: ["gaMinusXga"],
  xga: ["gaMinusXga", "xgDiff"],
  bigCreated: ["bigDiff"],
  bigConceded: ["bigDiff"],
  games: ["shotsPer90", "goalsPer90", "xgPer90"],
};

export function show(label: string, a: Advanced): void {
  console.log(
    `${label}: G/Sh ${a.gPerShot.toFixed(3)} | SoT% ${a.sotPct.toFixed(1)} | G/SoT ${a.gPerSot.toFixed(3)} | xG/Sh ${a.xgPerShot.toFixed(3)} | G-xG ${a.gMinusXg.toFixed(2)} | GA-xGA ${a.gaMinusXga.toFixed(2)} | xGDiff ${a.xgDiff.toFixed(2)} | bigDiff ${a.bigDiff} | Sh/90 ${a.shotsPer90.toFixed(2)} | G/90 ${a.goalsPer90.toFixed(2)} | xG/90 ${a.xgPer90.toFixed(2)}`,
  );
}
