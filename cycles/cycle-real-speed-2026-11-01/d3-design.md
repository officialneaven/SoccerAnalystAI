# D3 DESIGN (chuẩn bị — CHƯA implement, chờ ba chọn thứ tự cường độ vs D3)

Nguồn: vong-03.md (trace toGK, A vs B, 10 seed). Cơ chế đã xác nhận: target selection chấm TẤT CẢ đồng đội kể cả GK; GK thắng khi forwards bị kèm vì open×0.35 lấn progress (GK điển hình ~0.47 vs forward bị kèm ~0.42).

## Dữ liệu neo (từ trace, không suy thêm)

- Thành công toGK: 14/14 ở khoảng 15–35m, 100% own third, 100% underPressure, 0% progressive.
- Thất bại toGK (A, 402): AMR 175, AML 149, STC 48, AMC 27, MC 3; phase progression 271, build_up 129, attacking_transition 2; mode notReached 274 (68%), kickFailed 106 (26%), intercepted 22 (5%).
- THIẾU (trace không đo): phân bố khoảng cách của attempts thất bại — pass_failed không mang distance (đó là gap D4). Vì vậy anchor của penalty KHÔNG chốt từ trace cũ mà phải đo ở bước 0 dưới đây.

## Sửa anchor của vong-03

- vong-03 đề xuất penalty 0 ở <20m → −0.4 ở 60m+. SAI so với trace: thành công đã quan sát tới 35m, nên penalty bắt đầu ở 20m sẽ phạt cả attempts trong vùng từng thành công. Anchor đúng: penalty = 0 tới hết vùng thành công đã quan sát (35m), rồi dốc lên.
- Curve đề xuất (PROVISIONAL, chốt anchor sau bước 0): penalty(dist) = 0 nếu dist ≤ 35m; tuyến tính tới −0.4 ở dist ≥ 60m; giữa 35–60m nội suy tuyến tính. −0.4 đủ lật GK ~0.47 xuống dưới forward bị kèm ~0.42 ở chuyền dài, nhưng không đủ lật GK khi forward hoàn toàn bịt kín (open ~0 → ~0.41 + roleBonus; xem lại sau đo).
- Ban final-third (riêng, không phải score term): nếu carrier ở final third (attack-coord > 2/3 sân, tức attackX > 73.33), LOẠI GK khỏi mates trước khi chấm — không có lý do bóng đá nào recycle về GK từ final third khi bị press. Ban này chỉ bắt một tập con attempts (fail phase progression 271 gồm cả mid + final third — tỉ lệ final-third trong đó chưa đo, đo ở bước 0).

## Điểm implement (quyết)

- `scorePassTarget` (pass.ts) hiện nhận {relProg, open, roleBonus, lateralShare} — không có distance, không có cờ GK. Scoring thuộc về pass.ts (một job một owner) nên:
  - Thêm field optional `gkPenalty?: number` vào PassTargetScoreInput, trừ trực tiếp trong return. sim.ts tính giá trị này (từ dist carrier→GK) và chỉ truyền khi target là GK. Field optional → test pass.ts hiện tại không vỡ.
  - Ban final-third đặt ở sim.ts phía trước khi gọi scoring (luật chọn, không phải số điểm): mates = same side trừ carrier, trừ GK khi carrier final-third. Ghi comment rõ đây là luật chọn, tách khỏi score term.
- Test mới kèm theo (khi implement): pass.ts — score có/không gkPenalty; sim — carrier final-third thì GK không bao giờ được chọn; carrier own-third ngắn thì GK vẫn chọn được khi open.

## Bước 0 — ĐÃ ĐO 2026-11-01 (d3-step0-20261101.md, script d3-step0.ts)

- Phân bố BIMODAL, gap 40–70m trống hoàn toàn: recycle ngắn ≤40m (28 attempts, own-third 87% succ, bucket 20–30m 89.5%) vs hoof dài ≥70m (449 attempts, 0 succ). Final-third (449) ⟺ chuyền dài (449) trùng nhau tuyệt đối trên mẫu — hai lever dư thừa nhau, implement CẢ HAI (ban theo luật bóng đá, penalty theo cơ chế).
- Anchor CHỐT (sửa design cũ 35m → 30m): penalty 0 tới 30m, tuyến tính tới −0.4 ở 60m. Lý do: bảo toàn nguyên vẹn bucket 89.5%; bucket 30–40m (37.5%) chịu penalty một phần là đúng vì đã là bet xấu; ramp 30→60 đi qua vùng gap không có attempt nên không kiểm chứng được nhưng vô hại.
- Dự đoán kiểm chứng sau D3 (ghi trước khi implement): attempts 477 → ~28/10 trận, succ giữ ~20, fail rate 95.8% → ~29%. Sai lệch khỏi dự đoán này = D3 có vấn đề, không rationalize sau.

## Đo substitution sau D3 (bắt buộc, theo vong-03)

- Cùng 10 seed, so trước/sau: toGK attempts, fail rate, phaseFail split; pass mix tổng thể (short recycle tới MC/DM/WBL/WBR từ cùng nhóm carrier AMR/AML/STC có tăng không? intercepted/kickFailed có tăng không?); goals/shots/pass% side effects.
- Ràng buộc bảo toàn: số lần recycle ngắn own-third thành công về GK không được về 0 (mục tiêu: giữ hoặc tăng so với 14/10 trận, vì attempts dài bị chặn sẽ dồn về ngắn).

## Không làm trong D3

- Không sửa hành vi GK receiver (không đuổi lead) — đó là gap riêng, đo sau.
- Không cấm GK tuyệt đối (naive ban) — recycle ngắn own-third là bóng đá thật, phải giữ.
- Không đổi passProb, tốc độ bóng, hay bất kỳ số nào khác — một thay đổi một lần đo.
