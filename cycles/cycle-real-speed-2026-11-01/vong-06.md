# Vòng 6 — D3: cấm/phạt chuyền về GK (IMPLEMENT + ĐO, 2026-11-01)

- Kích hoạt: ba nói "Tiếp tục" 2026-11-01 18:48 sau khi con báo QC-D4 PASS + D8 + câu hỏi thứ tự còn mở. Con hiểu "Tiếp tục" là làm tiếp bước kế trong trình tự (D3 — đã thiết kế + đo bước 0 sẵn, implement được ngay), không phải chọn nhánh cường độ. Nếu ba thực ra muốn cường độ trước thì nói con — D3 đảo được rẻ (backup sim-post-d4.ts + pass-pre-d3.ts còn nguyên) và D3 đằng nào cũng phải làm.
- Điểm implement đã quyết ở d3-design.md, tinh chỉnh 1 chỗ (ghi rõ, không đổi bản chất): hàm penalty thuần `gkTargetPenalty(distM)` đặt trong pass.ts (nơi sở hữu scoring) thay vì tính inline ở sim.ts như bản thiết kế viết — cùng đường cong, cùng anchor, owner đúng hơn, test trực tiếp được.

## Implement (diff vs sim-post-d4.ts + pass-pre-d3.ts)

- pass.ts: `PassTargetScoreInput` thêm field optional `gkPenalty` (0 khi absent); `scorePassTarget` trừ `(s.gkPenalty ?? 0)`; export `gkTargetPenalty(distM)`: 0 tới 30m, tuyến tính tới 0.4 ở 60m, phẳng 0.4 sau đó (anchor PROVISIONAL, bằng chứng d3-step0: bucket 20–30m 89.5% phải giữ nguyên; 30–40m 37.5% là bet xấu nên ramp bắt đầu ở 30; ≥70m 0/449 nên −0.4 phủ hết cụm dài).
- sim.ts: import `gkTargetPenalty`; trong vòng chọn target, sau khi tính `carrierAttack`: nếu target là GK và `carrierAttack >= (PITCH_LENGTH * 2) / 3` (73.33, đúng biên `third` của pass events) thì `continue` — luật chọn, tách khỏi score term, không bao giờ làm carrier kẹt (luôn còn 10 outfield mate). Tại điểm chấm: `gkPenalty = GK ? gkTargetPenalty(distToLead) : 0` (distToLead = carrier→lead, đúng đại lượng step-0 đã bucket).
- Không đụng comment cũ (intent comment, types.ts lead comment) và không align ngưỡng 37/73 — các fix đó gộp vào lần sửa sau để khỏi phá diff D3 mà QC-D3 sẽ verify.
- Test mới `engine/test/d3-gk.test.ts` (4 test): anchor penalty (0/20/30 → 0, 45 → 0.2, 60/90/110 → 0.4); score trừ đúng gkPenalty; trận seed 42: toGK từ final-third = 0 (cấu trúc, vì ban); seeds 42,1,2: own-third toGK succ ≥ 1 (recycle ngắn còn sống). Suite: **87/87 PASS** (83 cũ + 4 mới).

## Đo — 10 seed (42,1–9), D3 vs D2 (log d3-post-20261101.log + d3-substitution-20261101.log)

### Kiểm chứng dự đoán ghi TRƯỚC (d3-step0): attempts 477 → ~28, succ ~20, fail 95.8% → ~29%

- Thực tế: **attempts 12, succ 11, fail 1 → fail rate 8.3%.**
- Hướng ĐÚNG và mạnh hơn dự đoán, nhưng volume dư thấp hơn dự đoán (12 vs ~28) — con ghi rõ, không rationalize sau: dự đoán giả định short attempts giữ nguyên (~28), thực tế short cũng giảm (own 23 → 11). Phần giảm này KHÔNG thể là tác dụng lever: penalty = 0 chính xác tới 30m và ban chỉ áp final-third, nên một target GK own-third ≤ 30m không bao giờ bị lever loại — chỉ có thể là động lực học bậc hai (ít hoof turnover → ít tình huống scramble → ít recycle bị ép ở own-third). Bằng chứng phụ: tổng volume chuyền TĂNG (10526 → 10648) và pass% tăng — trận đấu không mất chuyền, nó phân phối lại (xem substitution). Bucket 30–40m giảm 8 → 1 thì CÓ phần lever (penalty 0→0.13 đủ lật GK ~0.47 xuống dưới forward bị kèm ~0.42 — đúng thiết kế ramp). Chất lượng recycle ngắn giữ nguyên: own-third 11/11 (100%, trước 87%), bucket 20–30m 90.9% (trước 89.5%).
- Bài học cho lần dự đoán sau: dự đoán lever phải model cả động lực học, không chỉ cộng trừ số học trên bucket cũ.

### ToGK chi tiết post-D3

- Theo khoảng cách: 20–30m 11 att / 10 succ (90.9%); 30–40m 1/1; **0 attempt ≥ 40m** (trước: 449 attempt ≥ 70m, 0 succ).
- Theo third carrier: own 11/11 (100%); mid 1/0; **final 0 attempt** (ban ✓ cấu trúc).
- Fail duy nhất: build_up, 20–30m, notReached.

### Substitution — các carrier cũ (AMR/AML/STC) chuyền đi đâu? (5648 attempts, 79.4% succ)

- STC 2511 (76.9%), AMC 1470 (81.0%), AML 802 (83.5%), AMR 602 (82.6%), DR 96, DL 72, MC 42, DC 34, DM 15, **GK chỉ 4 (100%)**.
- Kết luận: 372 hoof hỏng cũ của nhóm này KHÔNG biến thành intercepted/kickFailed hàng loạt — chúng thành recycle trong tuyến trên (tiền đạo chuyền cho nhau, tỉ lệ thành công khỏe 77–84%). GK gần như biến khỏi lựa chọn của nhóm này (4/5648 = 0.07%).

### Side effects (D2 → D3, 10 seed)

- Bàn 46 → **33 (3.30/trận; target 2.5–3.0 — gần hơn, vẫn trên)**; sút 397 → 394 (phẳng — vấn đề sút chưa đụng tới, như kỳ vọng).
- Chuyền 74.5% → **76.9%** (+2.4pp; target 80–85% — gần hơn). Fail mix: notReached 352 → **31** (notReached toGK đã xóa sạch — đúng cơ chế), kickFailed 1056 → 987, intercepted 521 → 593, controlLost 760 → 851, oob vẫn 0 (nhánh oob chưa từng chạy qua event — xem QC-D4 M2).
- Fouls 186 → 166; cards (b) 59 → **40 (4.00/trận — VÀO target 3–4 ✓)**; đỏ 13 → 8 (0.80 — vẫn cao); **pen 23 → 13 (1.30/trận — giảm một nửa, vẫn cao so với thật ~0.3, còn là item calibration)**.
- Corner 30 → 34; việt vị 38 → 36 (phẳng ✓); cứu 102 → 125 (ít bàn hơn trên cùng lượng sút — nhất quán); block 28 → 23.
- Đánh giá tổng: D3 = thắng ròng rõ rệt, không có side effect xấu nào đáng kể. Sút (394) và pen (13) còn lại cho calibration.

## Còn lại

- QC-D3 (độc lập, verify-only) chạy sau vòng này: diff chỉ-D3, test 87/87 tự chạy, đo lại step-0 + substitution đối chiếu số trên.
- Comment cũ + ngưỡng 37/73 vẫn chờ gộp vào lần sửa sau (không đụng trong D3).
- Cycle vẫn ☐ Not done (LAP-10X vòng 7–10, calibration).
