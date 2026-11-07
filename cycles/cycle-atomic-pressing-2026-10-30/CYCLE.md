# CYCLE cycle-atomic-pressing-2026-10-30 — vòng 1 (chưa green_bug_free)

Ngày: 2026-10-30. Mở theo luật core mới (AGENTS.md 2026-10-30).
Trạng thái: ☐ Not done — vòng 1, chưa LAP-10X đủ 10 vòng, chưa QC độc lập.

## REQ-ID → TASK-ID → implementation → TEST-ID → evidence → gate
- REQ-01 (ba 09:36): mọi kiến thức/thông số đều bổ sung, mọi thông số đều động, cách tính siêu logic vi mô nguyên tử phản ánh đúng nhất khả năng hiện tại.
  → TASK-01: atomic core. Implementation: engine/src/atomic.ts (L0-L5, governance rule). TEST: engine/current-ability.ts + node --test test/sim.test.ts (6/6 pass sau khi sửa import). Evidence: file 33, số kiểm chứng Bruno/Cunha/Šeško. Gate: chưa qua (cần 9 vòng nữa + QC độc lập).
- REQ-02 (ba 09:38): pressing hiệu quả / không hiệu quả, hình thái từng loại.
  → TASK-02: pressing outcomes trong sim. Implementation: sim.ts (pressEffective/pressBypassed/coordinated/solo, đếm đúng người). TEST: measure-metrics.ts trận seed 100. Evidence: file 34, MU eff 5.4% vs Arsenal 7.6%. Gate: chưa qua (như trên).
- REQ-03 (luật core mới): đọc lại hai nguồn instruction trước mọi việc.
  → GAP MỞ: vòng này chỉ đọc lại mirror local ~/workspace/instruction/ (cấu trúc + CHU-TRINH), chưa đọc lại Drive .instruction trong vòng này. Không tự nhận đã đủ chuẩn. Drive re-read là việc bắt buộc trước khi chốt gate.

## Owner / reviewer
- Owner: Minh Triết (build). Reviewer độc lập: CHƯA CÓ — cần subagent QC riêng hoặc ba review trước khi ghi green_bug_free.
