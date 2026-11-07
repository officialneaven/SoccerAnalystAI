// Demo system-eval (file 57). Chạy: node system-eval-demo.ts
import { evaluateSystem } from "./system-eval.ts";
// (1) Kiểm chứng máy móc bằng số THẬT đã có trong file 46/47:
// MU 2026/27: kì vọng sức mạnh hạng 3 (file 22), thực tế hạng
// 16, tạo cơ hội xG hạng 8, execution xGoT−xG −3.22 (tổng
// G−xG −3.23 gồm execution −3.22 + finishing −0.01), GK −3.43,
// luck −5.28, 8 vòng. Đây KHÔNG phải đánh giá một hệ thống
// từ kênh nào — chỉ chứng minh bộ phân loại chạy đúng trên
// dữ liệu thật đã biết.
const mu = evaluateSystem({ system: "(kiểm chứng máy móc, chưa phải hệ thống kênh)", team: "MU 2026/27", expectedRank: 3, actualRank: 16, creationRank: 8, executionGap: -3.22, gkGap: -3.43, luckGap: -5.28, matches: 8 });
console.log(`MU 2026/27: ${mu.verdict} | luckFlag=${mu.luckFlag} | ${mu.reasoning}`);
// (2) Hai case MINH HỌA (số bịa để chứng minh luật phân loại,
// KHÔNG phải đội thật, KHÔNG phải kênh thật).
const illu1 = evaluateSystem({ system: "(minh họa) pressing tầm cao", team: "Đội A", expectedRank: 10, actualRank: 12, creationRank: 2, executionGap: -4.0, gkGap: -1.0, luckGap: -1.5, matches: 12 });
console.log(`Minh họa 1: ${illu1.verdict} | ${illu1.reasoning}`);
const illu2 = evaluateSystem({ system: "(minh họa) kiểm soát bóng chậm", team: "Đội B", expectedRank: 8, actualRank: 15, creationRank: 15, executionGap: -1.0, gkGap: 0.5, luckGap: -0.5, matches: 12 });
console.log(`Minh họa 2: ${illu2.verdict} | ${illu2.reasoning}`);
// (3) Ba nhánh còn lại (QC vòng 1 yêu cầu demo chạy tới):
const adds = evaluateSystem({ system: "(minh họa) phản công", team: "Đội C", expectedRank: 10, actualRank: 5, creationRank: 6, executionGap: 1.0, gkGap: 0.5, luckGap: 0.5, matches: 12 });
console.log(`Minh họa 3 (ADDS_VALUE): ${adds.verdict} | ${adds.reasoning}`);
const atExp = evaluateSystem({ system: "(minh họa) cân bằng", team: "Đội D", expectedRank: 8, actualRank: 8, creationRank: 8, executionGap: 0.0, gkGap: 0.0, luckGap: 0.0, matches: 12 });
console.log(`Minh họa 4 (AT_EXPECTATION): ${atExp.verdict} | ${atExp.reasoning}`);
const incon = evaluateSystem({ system: "(minh họa) mới đá 3 trận", team: "Đội E", expectedRank: 8, actualRank: 18, creationRank: 18, executionGap: -2.0, gkGap: -2.0, luckGap: -6.0, matches: 3 });
console.log(`Minh họa 5 (INCONCLUSIVE): ${incon.verdict} | luckFlag=${incon.luckFlag} | ${incon.reasoning}`);
