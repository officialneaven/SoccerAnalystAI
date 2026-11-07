# Review checkpoint giờ 2 (soát độc lập, 2026-11-01 ~01:30 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour2-2026-11-01.md` + `runs/trace-gk-pass-20261101.log` + `runs/trace-gk-pass.ts` (đã xác nhận tồn tại) + đếm lại từ `runs/diag-events-20261101.json`.
- Kết luận chung: checkpoint giờ 2 ĐÁNG TIN, phát hiện timeout là phát hiện mới quan trọng nhất từ đầu đêm. Có 1 sửa về cách đọc event x (lỗi của chính giờ 0, xem mục Sửa #1) và 2 nit về chữ nghĩa. Không có kẹt cổng → KHÔNG ping ba (checkpoint file-only qua đêm).

## ĐÃ XÁC NHẬN
- Trace tái lập: 1 sim seed 42 → tỉ số 1-0, to-GK seed 42 fail 20 (notReached 16 + kickFailed 4), thành công 0 — khớp giờ 1 (0/20) ✓.
- 3 case trace (số từ log, không phải tóm tắt lại):
  - #1 Rashford → Lammens: launch ≈ t18900 bóng (85.0,24.4); resolve t18991 bóng (34.2,30.6); GK (6.8,33.8) vs anchor (7.0,34.0) — nhích ~0.3m; line OFF tới t18960 (danger 58.9), LINE-ON chỉ ở t18990 (danger 75.3).
  - #2 Amad → Lammens: launch ≈ t23850 bóng (84.3,43.5); resolve t23941 bóng (33.5,37.3); GK (6.8,34.2); line OFF tới t23910, LINE-ON ở t23940.
  - #3 Saka → Raya: launch ≈ t28620 bóng (24.8,34.0); resolve t28711 bóng (75.9,34.0); GK (105.2,34.0) vs anchor (105,34).
  - Tốc độ bóng từ snapshot: ~16.5–17.5 m/s đều (case #1: 17.5m, 16.5m, 16.4m mỗi giây) — bóng bay thật, không dừng.
  - Quãng đường ~76–80m ở 16.5 m/s cần ~4.6–4.8s > trần 90 tick (3s) → timeout là ràng buộc trội ✓. Ball còn cách GK ~28–30m lúc resolve, xa ngoài ARRIVAL_RADIUS_M = 2.0m ✓.
  - Hậu quả: bóng loose (27.1,34.0) / (83.2,34.0), đối phương nhận ngay snapshot sau (Havertz / Šeško) ✓ — mỗi lần hỏng này tặng bóng nguy hiểm, không chỉ là chuyền hỏng thường.
- "Line override bị bác cho 3 case này" là ĐÚNG về chất: GK đứng yên ở anchor suốt flight trong khi line OFF phần lớn flight (danger < 73 tới khi bóng vào < 37m) — line override không thể giải thích sự bất động của GK trong 2/3 đầu flight. GK không chạy đón lead vì state Standing, không phải vì bị kéo về line.
- Corner 4 + 8 = 12 — ĐÃ ĐẾM LẠI TỪ DUMP, KHỚP: 12 event 'corner kick'; 8 'corner cleared'; header shots riêng biệt = 4 (1 goal seed 42 t39056 Šeško + 1 on-target saveProb 0.84 seed 3 t79294 Šeško + 2 off-target seed 2 t126145 Šeško, seed 3 t28573 Havertz). Lưu ý đếm: goal event t39056 và shot onTarget t39056 là CÙNG 1 pha — đếm gộp naive sẽ ra 5, đếm pha riêng biệt mới ra 4; worker đếm đúng 4.
- 2 lần chuyền tới GK thành công — ĐÃ KIỂM LẠI TỪ DUMP, KHỚP: seed 3 Mainoo → Lammens dist=32m lead=(2,34) attacking_transition; seed 4 Rice → Raya dist=30m lead=(109,34) attacking_transition. 30–32m ở 16.5 m/s ≈ 1.9s < trần 3s → chỉ đường NGẮN mới sống, khớp lý thuyết timeout ✓.
- Worker tuân cổng: không sửa `src/`/`test/`, không đổi số engine, không làm UI. `MEMORY.md` KHÔNG bị sửa (mtime vẫn 16:23 UTC = lần sửa giờ 0); chỉ daily log `~/memory/2026-11-01.md` được ghi (đúng chỗ cho phép). Theo đúng hướng review giờ 1: không mở lại snapshot-energy, không chạy lại goal-breakdown.

## SỬA
1. **Sửa lỗi đọc event x của chính giờ 0 (quan trọng cho các giờ sau).** File giờ 0 ghi "vị trí người chuyền hỏng: x≈31–36" — SAI. Event x KHÔNG phải vị trí người chuyền: với `pass_failed`, x là vị trí bóng lúc resolve (bóng hỏng ở x≈31–36, còn cách GK ~28m); với `pass` thành công, x ≈ lead/reception (ví dụ Bruno x=44.4 = lead (44,34); Mainoo x=1.5 ≈ lead (2,34) trong khi dist=32m). Vị trí người chuyền thật trong 3 case trace là x≈81–85 (home) / ~25–28 (away) lúc launch — tức đây là những đường chuyền ngược TOÀN SÂN 76–80m, không phải chuyền ngắn 30m. Kết luận giờ 0 (chuyền về GK hỏng) vẫn đứng, nhưng mọi giờ sau KHÔNG được dùng event x làm vị trí người chuyền.
2. **Nit chữ nghĩa trong log trace:** câu bracket "flight age >= 121 ticks (launch after t18870, so age < 121 + 30 ticks)" tự mâu thuẫn. Đọc đúng: launch chỉ bracket được trong (18870, 18900] bằng snapshot 1s; kết hợp quỹ đạo (carrier còn bóng ở t18870, carrier=null + bóng ở điểm xa ở t18900, bay đều 16.5 m/s sau đó) thì launch ≈ t18900 → age ≈ 91 ở resolve. Kết luận timeout đứng; chỉ câu bracket trong log cần sửa chữ, không phải sửa số.
3. **Chi tiết chưa có bằng chứng trong log đã lưu:** checkpoint giờ 2 ghi passer "mang bóng từ (71,11) lên (85,24)" — log đã lưu bắt đầu ở t18840 với bóng (78.6,18.0), không có điểm (71,11). Coi đây là chi tiết chưa có bằng chứng trong log, không phải phát hiện; không ảnh hưởng kết luận timeout.

## Hướng cho run 02:22
1. Calibration design (chuẩn bị, chưa áp dụng): đo chung sút + GK + chặn trên 10 seed; đưa 2 quyết cần ba duyệt vào design: (i) trần flight 90 tick có scale theo quãng đường/tốc độ bóng không, (ii) target selection có cấm chuyền dài về GK (vượt ~50m) không. KHÔNG tự áp dụng trong đêm.
2. Foul/thẻ: volume foul 54 vs kỳ vọng 70.5 và cách đếm thẻ (second yellow → red 0.40/trận).
3. Backlog giữ nguyên: việt vị cuối, sút 2 tầng, fatigue, recycle, tốc độ, atlas.
