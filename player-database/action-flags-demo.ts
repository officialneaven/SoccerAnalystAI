// Demo cờ action (file 54). Chạy: node action-flags-demo.ts
// LOG MINH HỌA — không phải dữ liệu trận thật của Rodri hay
// bất kỳ cầu thủ nào. Dùng để chứng minh cơ chế cờ, không dùng
// để kết luận về cầu thủ thật.
import { flagLineBreakPass, flagLongShot, flagEarlyCross, summarize } from "./action-flags.ts";
const flags = [
  flagLineBreakPass(true, true), flagLineBreakPass(true, false), flagLineBreakPass(true, true),
  flagLongShot(0.04, 0.30, true, 28), flagLongShot(0.06, 0.02, false, 30), flagLongShot(0.03, 0.25, false, 27),
  flagEarlyCross(true, true), flagEarlyCross(false, false), flagEarlyCross(true, false),
].filter((f) => f !== null);
for (const f of flags) console.log(`${f.kind}: ${f.success ? "SUCCESS" : "FAILED"} | kì vọng: ${f.expectation} | outcome: ${f.outcome}`);
console.log("\nTổng hợp (baseline PROVISIONAL, chưa phải baseline giải thật):");
for (const s of summarize(flags, { lineBreakPass: 0.35, longShot: 0.40, earlyCross: 0.30 })) console.log(`  ${s.kind}: n=${s.n}, successRate=${s.successRate}, baseline=${s.baseline}, excess=${s.excess}`);
console.log("\nHack xGoal ở tầng tổng hợp = excess của cờ hackXg; ở đây tỉ lệ cờ hackXg là 2/3, excess cần baseline riêng cho hackXg (chưa có).");
