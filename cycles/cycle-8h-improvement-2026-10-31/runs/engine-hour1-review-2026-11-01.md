# Review checkpoint giờ 1 (soát độc lập, 2026-11-01 ~00:30 giờ Việt Nam)

- Đối tượng soát: `runs/engine-hour1-2026-11-01.md` + `runs/diag-engine-verify-20261101.log` + `runs/diag-events-20261101.json` (dump 5 trận, 4.3 MB).
- Phương pháp soát: đọc log + đếm lại trực tiếp từ dump bằng python (không chạy sim mới, không sửa code).
- Kết luận chung: checkpoint giờ 1 ĐÁNG TIN ở các số chính; có 2 điểm cần sửa hướng (mục Sửa) và 1 việc mở đã thừa (mục Sửa #1). Không có kẹt cổng → KHÔNG ping ba (theo luật checkpoint file-only qua đêm).

## ĐÃ XÁC NHẬN (đếm lại từ dump/log)
- Tỉ số 5 seed 1-0, 2-0, 0-3, 0-1, 1-0 → 8 bàn/5 = 1.60/trận ✓. Log §4 đếm 7 bàn gắn sút + 1 header từ corner = 8 ✓ (không mâu thuẫn, chỉ khác cách gắn).
- Sút 124/5 = 24.8/trận; split 7 saved? Không — split đúng: goals 7 (gắn sút) / saved 33 / blocked 10 / off-target 74 = 124 ✓. Blocks 10/124 = 8.1% ✓.
- Pass mix 5 seed GIỐNG HỆT coordinator: 3888/5345 = 72.7%, kickFailed 499 / controlLost 479 / intercepted 322 / notReached 157 ✓ (cùng code state + seed → tái lập deterministic; mix 10 seed của giờ 0 khác chỉ do mẫu seed).
- Fouls 54/5 = 10.80/trận; yellow 8 + second yellow 2 = 10 thẻ = 2.00/trận; kỳ vọng 54×0.28/5 = 3.02 ✓.
- FK: direct 53, trong tầm 24, ngoài tầm 29; FK shots 24, 0 bàn, wall blocks 0 ✓.
- **Chuyền VỀ GK hỏng 97.1% — ĐÃ ĐẾM LẠI, KHỚP TỪNG SỐ**: theo seed (pass,fail) = 42:(0,20), 1:(0,6), 2:(0,14), 3:(1,19), 4:(1,9); tổng pass 2 / fail 68 = 97.1%; mode notReached 48 + kickFailed/other 20, intercepted 0, controlLost 0; phase build_up 44 / progression 23 / attacking_transition 1; 2 lần thành công đều attacking_transition. 48 notReached tới GK = 30.6% của 157 notReached toàn bộ ✓.
- **GK phát bóng hỏng 82.5% — ĐÃ ĐẾM LẠI, KHỚP**: pass 18 / fail 85 = 82.5% ✓ (khớp claim coordinator 85/103).
- Worker tuân cổng: không sửa `src/`/`test/`, không đổi số engine, không làm UI. `MEMORY.md` KHÔNG bị worker sửa (mtime vẫn là lần sửa 23:23 của giờ 0; worker chỉ ghi daily log `~/memory/2026-11-01.md`, đúng chỗ cho phép). Dump được copy từ `/tmp` về workspace làm bằng chứng — đúng (tránh mất khi restart).

## SỬA (ghi rõ để giờ sau không làm lại sai hướng)
1. **Snapshot energy KHÔNG còn là việc mở — ĐÃ GIẢI QUYẾT từ diag2-verify giờ 0, worker giờ 1 chưa nhận ra.** Log diag-engine §5 ghi "snapshot HT 99.1 / FT 98.2" — đó chính là năng lượng ở 90s/180s (diag2 log: @90s=99.1, @180s=98.2), tức lỗi gắn nhãn tick cũ của diag-engine (dùng tick 2700/5400 rồi gọi là HT/FT). Năng lượng snapshot ở tick HT/FT THẬT (81000/162000) = 85.6/63.0 = đúng bằng metrics energyEnd (diag2-verify) → snapshot energy là LIVE, không có mâu thuẫn hai nguồn. Giờ sau BỎ mục mở #4 của giờ 1, không tốn giờ "hoà giải" nữa.
2. **Offside presence 83.3% (diag-engine §6) KHÁC với 6.4% của diag2 — khác định nghĩa, không mâu thuẫn.** 83.3% = presence ở khung bất kỳ; 6.4% = presence ở khung tấn công ĐÚNG (home 3.8% / away 9.1%, median margin 0.1m). Dùng 6.4% cho calibration. Holding Line 22241/158655 = 14.0% thì khớp cả hai.
3. **FK counting nuance (để khỏi đếm trùng sau này):** coordinator đếm 2 "blocked while onTarget" riêng (8 saved + 2 blocked + 14 off = 24); diag gộp 2 blocked đó vào off-target (8 + 16 = 24). Tổng 24 và 0 bàn là như nhau.
4. **GK save rate chốt dùng 80.5% (33/41), không dùng 82.5% của diag.** 82.5% = 33/(33+7) loại bàn header corner khỏi mẫu số on-target (artefact gắn sút); bàn header cũng là on-target nên mẫu số đúng là 41. Cách gỡ định nghĩa của worker là đúng — chốt số này.

## Hướng cho run 01:22 (theo thứ tự)
1. Trace 1–2 lần hỏng tới GK: snapshot quanh tick hỏng — GK ở đâu, lead point ở đâu, GK có đang bị line override (giả thuyết sim.ts ~1028–1040, dangerAttack > 73) không. Giả thuyết này vẫn CHƯA verify — trace mới được gọi là bug, không sửa code theo giả thuyết.
2. Đếm "4 header shots từ 12 corner" từ dump (không cần sim mới) — việc mở honest của giờ 1.
3. KHÔNG làm lại: snapshot-energy (đã giải quyết), goal-breakdown cho GK save (đã verify + chốt 80.5%), tỉ lệ hỏng về GK mọi phase (đã xong 97.1%).
4. Backlog giữ nguyên: foul/thẻ cách đếm, việt vị cuối, sút 2 tầng, fatigue, recycle, tốc độ, atlas.
