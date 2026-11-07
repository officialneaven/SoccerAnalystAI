// Demo phase shapes (file 55). Chạy: node phase-shapes-demo.ts
import { SHAPES_4231, validateShape, CITY_ALLOUT_3133, validateAllOut } from "./phase-shapes.ts";
const slots = ["LB", "LCB", "RCB", "RB", "DM1", "DM2", "LW", "AM", "RW", "ST"] as const;
for (const phase of Object.keys(SHAPES_4231) as (keyof typeof SHAPES_4231)[]) {
  const v = validateShape(phase);
  console.log(`${phase}: 4-2-3-1 -> ${SHAPES_4231[phase].shape} (kiểm chứng: ${v.ok ? "ĐỦ 10" : "SAI"}, DEF=${v.counts.DEF} MID=${v.counts.MID} ATT=${v.counts.ATT})`);
  const moved = slots.filter((s) => SHAPES_4231[phase].map[s] !== ({ LB: "DEF", LCB: "DEF", RCB: "DEF", RB: "DEF", DM1: "MID", DM2: "MID", LW: "ATT", AM: "ATT", RW: "ATT", ST: "ATT" } as const)[s]);
  console.log(`  đổi line: ${moved.map((s) => `${s}->${SHAPES_4231[phase].map[s]}`).join(", ") || "không ai"}`);
}
const a = validateAllOut();
console.log(`\nallOutAttack (bằng chứng video Pep): ${CITY_ALLOUT_3133.shape} (kiểm chứng: ${a.ok ? "ĐỦ 10" : "SAI"}, ${CITY_ALLOUT_3133.strata.map((s) => `${s.line}=${s.n}`).join(" ")}; hàng 6 trên = class phân rã ${CITY_ALLOUT_3133.frontSixDecomp})`);
