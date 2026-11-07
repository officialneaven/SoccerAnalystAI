# QC-D3 — PASS (2026-11-01, QC độc lập verify-only)

- Diff sạch: sim-post-d4 → sim-post-d3 đúng 3 hunk (import gkTargetPenalty; block ban final-third sau khi tính carrierAttack; gkPenalty tại điểm chấm); pass-pre-d3 → pass-post-d3 đúng 3 hunk (field optional, hàm thuần, trừ trong score). Không đụng comment cũ, không align ngưỡng 37/73, không TEMP, không thay đổi logic/RNG khác. Live file byte-identical với backup post-d3.
- Test tự chạy bởi QC: 87/87 PASS; riêng d3-gk.test.ts 4/4 gọi tên đầy đủ.
- Đo lại byte-identical với log đã lưu: toGK 12 att / 11 succ / 1 fail (8.3%); 20–30m 11/10, 30–40m 1/1, 0 attempt ≥ 40m; own 11/11, mid 1/0, final 0; fail duy nhất build_up + 20–30m + notReached (nhất quán nội bộ: chính là attempt mid duy nhất ở bucket 20–30m). HEADLINE + FAILMODES + substitution từng số đều khớp (tổng substitution 5648, succ 4482 = 79.4%).
- Lever check cả 3 PASS: (a) ban phủ kín 100% đường thành target chuyền (vòng chọn trong decide() là duy nhất; clearance không có target; set-piece là kind riêng, không qua scorePassTarget); (b) penalty curve đúng anchor (45 → 0.2); (c) "lever không thể loại target GK own-third ≤ 30m" ĐÚNG, không lỗ hổng thực chất (penalty = 0 chính xác; ban dùng cùng biểu thức biên 73.33 với third của pass event; GK carrier không tự target; fuzz lead-vs-GK ~0–3m nằm cạnh gap trống 40–70m nên không cứu được hoof dài).
- Dự đoán ghi trước vs thực tế: hướng đúng, giải thích của parent (short giảm theo động lực học bậc hai) được QC xác nhận là hệ quả logic bắt buộc từ code, không phải rationalize sau. Bucket 30–40m 8 → 1 có phần lever trực tiếp (số học kiểm chứng: 40m penalty 0.133 lật GK 0.47 → 0.337 dưới forward bị kèm 0.42).

## Finding: không có finding chặn. Minor — xử lý bởi parent

- M1 — Comment ban của chính D3 sai số 1: viết "10 outfield mates always remain" nhưng carrier là outfielder thì mates = 9 outfield + GK, sau ban còn **9** outfield (carrier là GK thì ban không áp). Bản chất đúng (không kẹt), chỉ con số sai. XỬ LÝ: gộp sửa thành "9 outfield mates" vào batch sửa comment sau (cùng types.ts lead comment, intent comment cũ, ngưỡng 37/73) — KHÔNG sửa ngay để khỏi phá trạng thái QC vừa verify.

## Quan sát (không phải finding, không cần sửa)

- O1 — Over-ban góc hiếm, trade-off chấp nhận được của luật carrier-based: final-third carrier + GK dâng cao đứng gần (ví dụ sau corner bóng bật ra) cũng bị ban dù recycle đó hợp lý. Engine không model GK dâng cao kiểu đó; không gây hại đo được (pass% tăng, bàn về gần target). Nếu sau này thành vấn đề thì sửa bằng ngoại lệ theo khoảng cách.
- O2 — Fuzz lead-vs-GK ~0–3m: không đáng kể tại các anchor, không cần hành động.

Cycle vẫn ☐ Not done tổng thể (LAP-10X vòng 7–10, calibration còn lại); QC này chỉ kết luận cho riêng D3. (Một exec tool call của QC bị lỗi exitCode 1 trong lúc chạy nhưng báo cáo đầy đủ; parent đã tự đo trùng các số này trước đó nên coi là tooling noise, như QC-D2.)
