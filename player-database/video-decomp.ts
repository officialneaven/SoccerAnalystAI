// HỆ PHÂN RÃ VIDEO → HIỂU VẤN ĐỀ CỐT LÕI → HỌC TĂNG CƯỜNG.
// Pipeline 4 tầng. Tầng 1 (trích xuất frame/caption/transcript
// tự động) HIỆN CHƯA CÓ — với ảnh chụp màn hình thì claims
// nhập tay từ caption đọc được; không được ghi là "đã xử lý
// video tự động" khi thực chất là nhập tay. Tầng 2–4 đã có code
// dưới đây.
// Tầng 2: claims — mỗi claim là một khẳng định có bằng chứng
// (thời điểm + text caption) và phase gắn kèm. Claim không có
// phase là claim chưa đủ điều kiện đối chiếu.
// Tầng 3: đối chiếu với mô hình — 4 verdict:
//   CO = mô hình đã có đúng claim này (khẳng định lại).
//   THIEU = mô hình chưa có claim này (yêu cầu bổ sung).
//   SAI = claim mâu thuẫn mô hình (cần phân xử: video sai,
//     mô hình sai, hay khác phase — không tự kết luận).
//   GIAI_QUYET = mâu thuẫn bề ngoài nhưng hết mâu thuẫn khi
//     gắn đúng phase (ví dụ Rodri giữ pivot lúc build-up nhưng
//     dâng cao lúc all-out — khác phase nên không phải SAI).
// Tầng 4: vòng học tăng cường (RL-flavored, không phải agent
// neural): mỗi video là một tín hiệu reward — CO cộng điểm
// xác nhận cho node mô hình, THIEU tạo yêu cầu bổ sung (chưa
// tự chấp nhận thành luật), SAI tạo task phân xử. Một video
// đơn lẻ không bao giờ lật mô hình: node cần N nguồn độc lập
// mới thành "established" (N=3 mặc định, provisional).
import { matchContent, normCompact } from "../engine/src/safe-key.ts";

export type Verdict = "CO" | "THIEU" | "SAI" | "GIAI_QUYET";
export interface VideoClaim { id: string; phase: string; content: string; evidence: string; }
export interface ModelNode { id: string; content: string; confirmations: number; }
export interface Comparison { claim: VideoClaim; verdict: Verdict; note: string; }
export function compareClaim(claim: VideoClaim, nodes: ModelNode[]): Comparison {
  // Safe key: content khớp sau chuẩn hoá (case/dấu/khoảng trắng)
  // thì vẫn là CO — nhập tay khác case không được rơi thành THIEU oan.
  const hit = nodes.find((n) => matchContent(n.content, claim.content));
  if (hit) return { claim, verdict: "CO", note: `mô hình đã có node ${hit.id} (${hit.confirmations} xác nhận trước đó)` };
  return { claim, verdict: "THIEU", note: "mô hình chưa có claim này" };
}
// Phân xử mâu thuẫn bề ngoài: nếu claim và node chỉ khác
// phase thì verdict là GIAI_QUYET, không phải SAI.
export function adjudicate(claim: VideoClaim, nodeContent: string, nodePhase: string): Comparison {
  // Safe key: phase so sau chuẩn hoá compact ("build-up" =
  // "buildup" = "build_up") — khác cách ghi không phải khác phase.
  if (normCompact(claim.phase) !== normCompact(nodePhase)) return { claim, verdict: "GIAI_QUYET", note: `khác phase (${nodePhase} vs ${claim.phase}) nên không mâu thuẫn` };
  return { claim, verdict: "SAI", note: `cùng phase ${claim.phase} nhưng mâu thuẫn node: ${nodeContent}` };
}
export interface ModelUpdate { nodeId: string; action: "reward" | "add-request" | "correct-task"; detail: string; }
export function learnFrom(comparisons: Comparison[]): ModelUpdate[] {
  return comparisons.map((c) => {
    if (c.verdict === "CO") return { nodeId: c.claim.id, action: "reward", detail: `+1 xác nhận cho claim ${c.claim.id}` };
    if (c.verdict === "THIEU") return { nodeId: c.claim.id, action: "add-request", detail: `yêu cầu bổ sung claim ${c.claim.id} (chưa thành luật)` };
    if (c.verdict === "SAI") return { nodeId: c.claim.id, action: "correct-task", detail: `task phân xử: video hay mô hình sai` };
    return { nodeId: c.claim.id, action: "reward", detail: `mâu thuẫn đã giải quyết bằng phase, +1 xác nhận cho luật phase` };
  });
}
