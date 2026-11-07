// Demo liberation (file 53). Chạy: node liberation-demo.ts
import { RODRI_CANONICAL, liberationCapacity, marginalLiberation } from "./liberation.ts";
for (const [sit, duties] of Object.entries(RODRI_CANONICAL)) {
  const c = liberationCapacity(duties);
  console.log(`${sit}: gánh ${c.count} (capability ${c.capability}, risk ${c.risk})`);
  for (const d of duties) console.log(`  - ${d.teammate}: khỏi "${d.freedDuty}" -> "${d.newDuty}" [${d.effect}]`);
}
const m = marginalLiberation([
  { name: "Rodri", duties: RODRI_CANONICAL.buildup },
  { name: "CB trái", duties: [{ teammate: "Hậu vệ trái", freedDuty: "lùi về nhận bóng ngắn", newDuty: "dâng cao", effect: "capability" }] },
]);
console.log("\nMarginal (trừ trùng):", m.map((x) => `${x.name} +${x.marginal.length}`).join(", "));
console.log("\nChú ý: các số trên là đếm cấu trúc từ logic đội hình, KHÔNG phải số đo trận đấu thật.");
