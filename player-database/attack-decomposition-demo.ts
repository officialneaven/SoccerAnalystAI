// Demo phân rã hàng 6 (file 55). Chạy: node attack-decomposition-demo.ts
import { DECOMP, validateDecomp } from "./attack-decomposition.ts";
for (const cls of Object.keys(DECOMP) as (keyof typeof DECOMP)[]) {
  const v = validateDecomp(cls);
  console.log(`${cls}: ${DECOMP[cls].map((g) => `[${g.join("+")}]`).join(" ")} (kiểm chứng: ${v.ok ? "ĐỦ 6, mỗi người 1 lần" : "SAI"})`);
}
