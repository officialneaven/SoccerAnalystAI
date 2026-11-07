# QC-D4 — PASS (2026-11-01, QC độc lập verify-only)

- Diff sạch: sim-post-d2 → sim-post-d4 đúng 6 điểm (foulerThird annotation type-only; emit foul thêm 5 field; flight hỏng thêm passTags; 5 emit pass_failed spread tags + leadX/leadY đặt SAU tags nên không ghi đè expectation/outcomeFlag). types-pre-d4 → types-post-d4 đúng 7 field optional mới. Không thay đổi logic, không thêm/bớt lệnh RNG. Live file byte-identical với backup (diff -q đều identical). Không TEMP.
- Test tự chạy bởi QC: `node --test test/*.test.ts` từ engine/ → 83/83 PASS; riêng d4-fields.test.ts 3/3.
- Behavior-neutral: QC tự chạy lại d4-verify.ts, output byte-identical với log đã lưu — 13/13 anchor khớp tuyệt đối (bàn 46, pass 7837/10526, fail 2689, notReached 352, fouls 186, corner 30, offsides 38, shots 397, saves 102, cards 59, đỏ 13, pens 23, blocks 28) + toàn bộ histogram khớp.
- Field check trận seed 42 (3888 events, pass_failed 285, fouls 16): 0 violation field, 0 violation BLANK. Intent suy lại từ field khớp 16/16; foulThird tính lại từ vị trí bóng khớp 16/16.
- Quyết tên foulThird: ĐÚNG — fouler và carrier ngược phía nhau nên cùng vùng sân đọc ngược nghĩa giữa vocab tấn công (third own/mid/final) và vocab phòng ngự (foulThird low/mid/high); tách tên là cần thiết. Độ chính xác ghi rõ: foulThird lấy từ vị trí bóng/carrier (điểm phạm lỗi), không phải tọa độ riêng của fouler — chấp nhận được vì D4 chỉ expose biến intent đã có sẵn.
- QC corroborate D8: seed 42 buildup-stop 0; intent recompute khớp — chẩn đoán D8 đứng.

## Finding: không có finding chặn. Minor — xử lý bởi parent

- M1 — Comment types.ts gây hiểu lầm: viết arrival failures mang lead "the ball flew to (targetX/Y)" nhưng code cả 5 emit đều dùng `intendedX ?? targetX` và mọi pass flight đều set intendedX nên fallback thực tế không kích hoạt. XỬ LÝ: gộp sửa comment vào lần sửa sim.ts/types.ts tiếp theo (cùng với comment intent cũ — xem dưới). KHÔNG sửa ngay để khỏi phá trạng thái QC vừa verify byte-identical.
- M2 — Coverage: nhánh out-of-bounds pass_failed = 0 event trên cả 10 seed (seed 42: kickFailed 93 / intercepted 59 / notReached 41 / controlLost 92, oob 0). Nhánh này mới verify ở mức code (pattern hệt 4 nhánh kia). XỬ LÝ: ghi nhận; muốn khẳng định 5/5 emit ở mức event thì cần test synthetic ép flight ra biên — để backlog, không chặn.
- M3 — Quan sát có sẵn từ trước, KHÔNG phải lỗi D4: ngưỡng foulThird dùng 37/73 trong khi third của pass dùng 110/3 ≈ 36.67/73.33 (lệch 0.33m ở biên); comment intent ghi dangerous cần chain ≥ 2 / buildup chain ≥ 2 nhưng code thực tế dangerous = low + dist < 25 (không cần chain), buildup chain ≥ 3. XỬ LÝ: gộp sửa comment + xem xét align ngưỡng 0.33m vào lần sửa tiếp theo; không tính vào D4.

Cycle vẫn ☐ Not done tổng thể (LAP-10X vòng 6–10, D3, calibration còn lại); QC này chỉ kết luận cho riêng D4.
