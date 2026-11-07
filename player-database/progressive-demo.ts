// Demo composite chuyền tịnh tiến (file 50). Chạy: node progressive-demo.ts
import { readFileSync } from "node:fs";
import { fmProxy, compositeFromEvents } from "./progressive.ts";
const full = JSON.parse(readFileSync(new URL("./pl-players-full.json", import.meta.url).pathname, "utf8"));
const players = full.players;
const want = ["Kobbie Mainoo", "Carlos Baleba", "Bruno Fernandes", "Bryan Mbeumo", "Mason Mount", "Manuel Ugarte", "Matheus Cunha"];
console.log("MU 2025 — proxy FM (chưa có dưới-áp-lực / cự ly / 1/3 sân):");
for (const p of players.filter((x: any) => want.includes(x.name) && x.club.uid === 680)) {
  const s = p.stats_2025_league[0], r = fmProxy(s);
  console.log(`${p.name} (${s.minutes} phút): prog ${r.progPer90.toFixed(2)}/90 | key ${r.keyPer90.toFixed(2)}/90 | prog+key ${r.progPlusKeyPer90.toFixed(2)}/90 | passAcc ${(r.passAcc * 100).toFixed(1)}% | progShare ${(r.progShare * 100).toFixed(1)}% | possLost ${r.possLostPer90.toFixed(2)}/90 | vision ${p.attributes.vision} passing ${p.attributes.passing} composure ${p.attributes.composure}`);
}
// Minh họa cách tính composite từ event log (chuỗi minh họa, KHÔNG phải số thật của cầu thủ nào).
const demo = compositeFromEvents([
  { dist: 8, progressive: false, underPressure: true, completed: true, breaksPress: false, third: "own", isKey: false },
  { dist: 20, progressive: true, underPressure: true, completed: true, breaksPress: true, third: "mid", isKey: false },
  { dist: 30, progressive: true, underPressure: true, completed: false, breaksPress: false, third: "mid", isKey: false },
  { dist: 12, progressive: true, underPressure: false, completed: true, breaksPress: false, third: "final", isKey: true },
  { dist: 40, progressive: true, underPressure: false, completed: true, breaksPress: false, third: "own", isKey: false },
], 90);
console.log("\nComposite từ event log minh họa (KHÔNG phải số thật):", JSON.stringify(demo));
