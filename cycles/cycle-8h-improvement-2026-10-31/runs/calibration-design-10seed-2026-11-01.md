# Calibration design — đo chung sút + GK + chặn trên 10 seed (chuẩn bị, CHƯA áp dụng)

- Trạng thái: ☐ Not done (design + baseline đo xong; chưa có duyệt của ba cho bất kỳ thay đổi số nào; chưa LAP-10X, chưa QC độc lập, không ghi green_bug_free).
- Cơ sở đo: `measure-calib-10seed.ts` (1 pass tuần tự, 10 seed 42,1–9, fixture MU–Arsenal, 90 phút, 31.2s) + `goal-details-10seed.ts` + `verify-saves-10seed.ts` (mỗi script 1 pass tuần tự riêng, ~77s). Không chạy sim song song (máy 2 CPU). Không sửa `src/`/`test/`.
- Log thô: `measure-calib-10seed-20261101.log`, `goal-details-10seed-20261101.log`, `verify-saves-10seed-20261101.log`.

## 1. Định nghĩa đã KHÓA cho calibration (dùng đúng các định nghĩa này, không trộn)

| Chỉ số | Định nghĩa khóa | Vì sao phải khóa |
|---|---|---|
| Save rate | save events / (save events + tổng bàn) | Tránh artefact giờ 1: đếm gkDist-only loại bàn header corner và penalty khỏi mẫu số. 10 seed: 71/(71+17) = 80.7%. |
| Shot split | blocked riêng; on-target = open gkDist + header onTarget + penalty onTarget; off-target = còn lại | Script đo chung ban đầu xếp penalty + header vào off-target (không có gkDist) — đã sửa bằng verify trực tiếp. Không dùng split cũ nữa. |
| Thẻ | (a) yellow_card events; (b) yellow-shown = yellow_card + second_yellow; (c) đuổi = red_card events. Báo cả 3, không gộp ngầm | second_yellow luôn kèm red_card cùng tick (sim.ts ~1348–1349) — đếm "thẻ" kiểu khác nhau ra số khác nhau. |
| Offside | presence = diag2 correct-frame (deepest attacker, đúng khung tấn công, > 55m và > second-last) | Khác presence "khung bất kỳ" 83.3% của diag-engine §6 — số đó không dùng cho calibration. |
| Pass_failed x/y | vị trí bóng lúc RESOLVE, không phải vị trí người chuyền, không phải lead point | Sửa của review giờ 2 — mọi giờ sau cấm suy khoảng cách chuyền từ event x. |
| Pass_failed thiếu field | distance / underPressure / third = BLANK cho pass_failed (pass thành công có, pass_failed không — đã verify từ dump 5 seed: union keys của pass_failed không có 3 field này) | Mọi split pass_failed theo khoảng cách/áp lực/1-3 sân đều là BLANK cho tới khi wiring emit xong (mục 4, cần duyệt). Không suy từ pass thành công. |
| Timeout attribution | chỉ seed 42 đã trace-attributed (giờ 2). Các seed khác: đếm notReached tới GK, attribution BLANK | Launch tick không có trong event — không suy flight time từ event. |

## 2. Baseline 10 seed (đã đo, chưa phải mục tiêu — mục tiêu cần ba duyệt)

| Hạng mục | 10 seed (tổng / trung bình) | Đối chiếu 5 seed cũ |
|---|---|---|
| Bàn | 17 / 1.70/trận | 8 / 1.60 ✓ khớp subset |
| Sút | 245 / 24.50; blocked 22 (9.0%); on-target 88; off-target 135 | 124 / 24.8; blocked 10 ✓ khớp subset |
| Sút split | open on-target 77 (66 saved + 11 bàn) + penalty 7 (5 bàn + 2 saved) + header corner 7 (1 bàn + 3 saved + 3 off) + open off 132 | shotGoals 7 + header 1 = 8 bàn ✓ khớp subset |
| Save rate (định nghĩa khóa) | 71/88 = 80.7% | cùng định nghĩa trên 5 seed: save events 35 / (35+8) = 81.4% (khác 80.5% gkDist-only của giờ 1 — khác định nghĩa, không mâu thuẫn) |
| xG (Sakura provisional, không phải Opta) | 14.60 / 1.46/trận | 5.65 / 1.13 (5 seed đầu) — seed 5–9 kéo lên, ghi rõ là variance mẫu, không phải drift |
| Chuyền | 7876 pass / 2852 fail = 73.4% success; mix: kickFailed 1024, controlLost 913, intercepted 631, notReached 284 | 3888/5345 = 72.7% ✓ khớp subset; mix 5 seed khớp từng số giờ 1 |
| Chuyền tới GK | 5 pass / 138 fail = 96.5% fail; mix notReached 93, kickFailed 44, intercepted 1; phase fail: build_up 92, progression 45, attacking_transition 1 | 2/68 = 97.1% (5 seed) ✓ — anomaly đứng trên 10 seed |
| GK phát bóng | 44 pass / 159 fail = 78.3% fail; mix notReached 111, kickFailed 44, controlLost 3, intercepted 1 | 18/85 = 82.5% (5 seed) ✓ khớp subset |
| Foul / thẻ | 122 foul (12.20/trận); (a) 21, (b) 24, (c) 3; kỳ vọng ở 0.28/foul = 34.2 thẻ (b) | 54 foul (10.80) ✓ khớp subset; foul/trận tăng lên 12.20 khi thêm seed 5–9 — variance mẫu, chưa phải xu hướng |
| Việt vị | events 35 (3.50/trận); presence correct-frame 7016/108040 = 6.5% | presence 5 seed 3472/54020 = 6.4% ✓ — offside "cuối": presence ổn định ~6.5%, không còn là việc mở lớn |
| Corner | 25 corner → 7 header shots (4 on-target, 1 bàn) | 12 → 4 header shots ✓ khớp subset (giờ 2 đã đối chiếu) |
| GK 8s corner | 8 (0.80/trận) | chưa có số cũ để đối chiếu — ghi nhận, không kết luận |

## 3. Quyết cần ba duyệt RIÊNG trước khi áp dụng (KHÔNG tự áp dụng trong đêm)

1. **Trần flight 90 tick (sim.ts ~2033/2048, `age > 90`):** có scale theo quãng đường/tốc độ bóng không, hay giữ trần cứng? Bằng chứng: 3 case seed 42 resolve đúng age=91 khi bóng còn cách GK ~28–30m, quãng 76–80m cần ~4.6s > 3s. Đây là ràng buộc trội của notReached tới GK.
2. **Target selection chuyền về GK:** có cấm chọn GK cho đường chuyền dài (vượt ~50m, từ cuối sân đối phương) không? Bằng chứng: passer ở x≈81–85 chuyền ngược toàn sân về GK; chỉ đường 30–32m mới sống qua trần 3s.
3. **Wiring field file-66 cho pass_failed:** thêm distance/underPressure/third (và lead point nếu có) vào emit pass_failed ở sim.ts ~2008–2156. Đây là thay đổi code nhưng KHÔNG đổi số engine (chỉ thêm field quan sát) — vẫn cần duyệt riêng vì chạm emit, kèm test.
4. **Thứ tự calibration sút+GK+chặn:** đo chung đã xong; khi duyệt, chỉnh theo lever đã chẩn đoán (kick base, control base, control radius, interception radius — header của measure-pass-failures.ts: KHÔNG yếu arrival contests). Chưa có mục tiêu số chốt cho save rate / block share / goals — mục tiêu cũ trong header sim.ts là **mỗi đội mỗi trận** (goals ~1.2–1.6, shots ~11–14, passes ~440–545, completion ~90%), còn baseline đo là **mỗi trận cả 2 đội** (24.50 sút, 1.70 bàn, 1072.8 chuyền, xG 1.46). Chia 2 ra mỗi đội: sút **12.25 ∈ [11,14] — ĐÚNG mục tiêu cũ**; chuyền ~536 ∈ [440,545] — đúng mục tiêu; bàn 0.85 < 1.2–1.6 — dưới mục tiêu; completion 73.4% < 90% — dưới mục tiêu; xG 0.73 < 1.3–1.6 — dưới mục tiêu. **Sửa theo review giờ 3 (2026-11-01 ~02:35): KHÔNG trình rằng "mục tiêu cũ mâu thuẫn với baseline" nói chung — chỉ gap bàn/completion/xG mỗi đội là thật.** Câu hỏi cho ba khi chốt mục tiêu phải dùng đơn vị mỗi đội này. (Chỉ sửa chữ theo review giờ 3; số đo baseline không đổi.)

## 4. Việc còn mở sau design này (theo thứ tự)

1. Chờ ba duyệt 4 quyết mục 3 — trong đêm không áp dụng thay đổi số nào.
2. Việt vị: chỉ còn kiểm tra margin distribution nếu cần (presence đã chốt 6.5%); không tốn thêm giờ lớn.
3. Sút 2 tầng (SHOT-TWO-TIER.md), fatigue, recycle, tốc độ, atlas — theo diagnostic, mỗi giờ một script, không chạy song song.
4. Foul volume: kỳ vọng 0.28/foul là hệ số chưa có nguồn thật gắn kèm trong log — khi calibration thẻ, cần nguồn/kỳ vọng riêng, không dùng 0.28 như số thật.
5. Save-kind detail: script verify ghi saveKind caught 53 / parried 13 / parriedBehind 5 (tổng 71, khớp on-target − bàn); prefix "parried header"/"parried penalty" không match detail thực tế — không dùng split kind này cho tới khi đọc lại emit path của save. Tổng save thì đã khớp, không ảnh hưởng baseline.
