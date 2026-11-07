// Build pl-suitability.json + pl-suitability.csv from pl-players-full.json.
// Usage: node build-suitability.ts
import { readFileSync, writeFileSync } from "node:fs";
import { positionSuitability, bestPositions, tacticSuitability, formValue, type PositionKey, type TacticProfile } from "./suitability.ts";

const db = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf-8"));
const profiles: { name: string; profile: TacticProfile }[] = [
  { name: "possession", profile: { style: "possession", pressIntensity: 0.7, lineHeight: 0.6, tempo: 0.4, width: 0.6 } },
  { name: "direct", profile: { style: "direct", pressIntensity: 0.5, lineHeight: 0.5, tempo: 0.8, width: 0.7 } },
  { name: "counter", profile: { style: "counter", pressIntensity: 0.4, lineHeight: 0.3, tempo: 0.9, width: 0.5 } },
  { name: "balanced", profile: { style: "balanced", pressIntensity: 0.5, lineHeight: 0.5, tempo: 0.5, width: 0.5 } },
];
const out = [];
for (const p of db.players) {
  const sp = { attributes: p.attributes, position_proficiency: p.position_proficiency };
  const best = bestPositions(sp);
  const positions: Record<string, number> = {};
  for (const b of best) positions[b.position] = b.score;
  const tactics: Record<string, number> = {};
  for (const pr of profiles) tactics[pr.name] = tacticSuitability(sp, pr.profile);
  out.push({
    uid: p.uid, name: p.name, common_name: p.common_name,
    club_current: p.club.name, natural_positions: p.natural_positions,
    best_position: best[0].position, best_score: best[0].score,
    top3: best.slice(0, 3),
    positions, tactics,
    form_grade: null, // placeholder: filled when Danny supplies the form-peak formula
    form_value: formValue(null), // 3 = neutral
  });
}
writeFileSync(new URL("./pl-suitability.json", import.meta.url).pathname, JSON.stringify({ source: "Sakura suitability v1, see 30-suitability-form.md. Form is placeholder (S=5,A=4,B=3,C=2,D=1, null->3).", count: out.length, players: out }, null, 0));
const header = "uid,name,club_current,best_position,best_score,second_position,second_score,third_position,third_score,tactic_possession,tactic_direct,tactic_counter,tactic_balanced,form_grade,form_value\n";
const lines = out.map((o: any) => [o.uid, `"${o.name}"`, `"${o.club_current}"`, o.best_position, o.best_score, o.top3[1].position, o.top3[1].score, o.top3[2].position, o.top3[2].score, o.tactics.possession, o.tactics.direct, o.tactics.counter, o.tactics.balanced, o.form_grade ?? "", o.form_value].join(","));
writeFileSync(new URL("./pl-suitability.csv", import.meta.url).pathname, header + lines.join("\n") + "\n");
console.log("suitability players:", out.length);
for (const name of ["Bruno Fernandes", "Benjamin Šeško", "Luke Shaw", "Patrick Dorgu", "Erling Haaland"]) {
  // Chuỗi này ĐÃ là safe-key pattern (không cần đổi sang helper:
  // out dùng club_current chứ không dùng field club của helper):
  // primary tên + club → safe tên trần.
  const o = out.find((x: any) => x.name === name && x.club_current === "Manchester United") ?? out.find((x: any) => x.name === name);
  if (o) console.log(`${o.name} (${o.club_current}): best ${o.best_position} ${o.best_score}, top3 ${o.top3.map((t: any) => `${t.position}:${t.score}`).join(" ")}, tactics P${o.tactics.possession}/D${o.tactics.direct}/C${o.tactics.counter}/B${o.tactics.balanced}`);
}
