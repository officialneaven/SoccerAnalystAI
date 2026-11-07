// Demo hệ phân rã video (file 56) trên video Pep ba gửi.
// Claims nhập tay từ caption đọc được trong 2 ảnh (tầng 1
// tự động chưa có — ghi rõ, không ghi là xử lý video tự động).
// Mô hình "trước video" = trạng thái file 55 trước khi thêm
// all-out attack: đã có luật phase + class 3-3, chưa có phase
// all-out 3-1-3-3.
import { compareClaim, adjudicate, learnFrom, type ModelNode, type Comparison } from "./video-decomp.ts";
const nodesBefore: ModelNode[] = [
  { id: "phase-law", content: "formation biến đổi theo phase", confirmations: 1 },
  { id: "decomp-33", content: "hàng 6 phân rã class 3-3", confirmations: 0 },
];
const claims = [
  { id: "c1", phase: "allOutAttack", content: "shape tấn công tổng lực là 3-1-3-3", evidence: "ảnh 2 caption 'Forming a 3-1-3-3 with Gundo under Haaland'" },
  { id: "c2", phase: "allOutAttack", content: "Rodri dâng cao, chỉ còn Walker một mình ở tuyến giữa", evidence: "ảnh 1 caption 'even Rodri pushed high leaving just Walker in midfield'" },
  { id: "c3", phase: "allOutAttack", content: "Gundo đá dưới Haaland", evidence: "ảnh 2 caption 'with Gundo under Haaland'" },
  { id: "c4", phase: "allOutAttack", content: "formation biến đổi theo phase", evidence: "toàn video: shape đổi khi cần bàn thắng" },
  { id: "c5", phase: "allOutAttack", content: "hàng 6 phân rã class 3-3", evidence: "hàng 6 trên của 3-1-3-3 = MID 3 + ATT 3" },
];
const results: Comparison[] = claims.map((c) => compareClaim(c, nodesBefore));
// c0 kiểm chứng thêm: Rodri giữ pivot lúc build-up (file 53)
// tưởng mâu thuẫn với c2, nhưng khác phase nên giải quyết.
const pivotCheck = adjudicate(claims[1], "Rodri giữ pivot", "buildup");
console.log("Đối chiếu video Pep vs mô hình trước video:");
for (const r of results) console.log(`  [${r.verdict}] ${r.claim.content} — ${r.note} (bằng chứng: ${r.claim.evidence})`);
console.log(`  [${pivotCheck.verdict}] kiểm chứng Rodri: ${pivotCheck.note}`);
console.log("\nVòng học tăng cường (updates từ video này):");
for (const u of learnFrom([...results, pivotCheck])) console.log(`  ${u.action}: ${u.detail}`);
console.log("\nKết luận: CÓ = luật phase + class 3-3 được khẳng định lại; THIẾU = phase all-out 3-1-3-3 (đã bổ sung thành CITY_ALLOUT_3133 ở file 55); SAI = không có sau khi gắn đúng phase.");
