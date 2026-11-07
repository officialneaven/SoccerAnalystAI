# CYCLE — Triển khai thiết kế chạy chỗ M1–M4

- **Lệnh ba:** 2026-11-03 17:00 +07 "Triển khai đi" = duyệt triển khai thiết kế đã PASS QC vòng 3 (cycle-offball-runs-2026-11-03). Không tự sửa thiết kế trong lúc code; thay đổi nào so với thiết kế phải ghi rõ là implementation choice trong phạm vi thiết kế cho phép.
- **Backup:** `sim.ts.pre-implement-bak` (167,064 bytes, xác nhận trên disk trước khi sửa). Luật backup: cp trước, xác nhận xong, rồi mới edit — không cp + edit song song.
- **Trạng thái:** ☐ Not done (chờ đo + QC độc lập).

## Ma trận REQ → TASK → implementation → TEST → evidence → gate

| REQ (design) | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| M1 run vector, cấp lại liên tục | Module pure + tích hợp movement loop | `src/offball.ts` + sim.ts same-side branch | test/offball-runs.test.ts (pure) + suite 87 | test log | QC độc lập |
| M2 anticipation top-K, lag 1 chu kỳ | Store top-K ở decide() + gán run từ store | decide() sau scoring loop; movement loop M2 issue | như trên + timing test | test log | QC |
| M3 giữ shift tiền vệ, không shift tiền đạo | Shift cũ → BuildUp direction + fallback (back line giữ code cũ) | offball.shiftedReference + m1Direction BuildUp | như trên | test log | QC |
| M4 walk thành ngoại lệ | Sửa fallthrough assignEffort | assignEffort: có run → runSpeed, else luật cũ | suite 87 | test log | QC |
| Đo 10 seeds, cổng §7 | Đo như vong10 (stand ≤40.0%, recvStatic ≤49.4%, recvDisp median >0, headline bands, offsides ≤4.5) | script đo (tái dùng vong10-engine-final.ts + outOfShape/energy phụ) | — | measure json | QC |

## Implementation choices (trong phạm vi thiết kế, ghi rõ)

- M2 cap = 3m (trong band 2–5m của thiết kế, chọn giữa band; PROVISIONAL).
- M1 cap = 10m, horizon target = 10m (thiết kế: giới hạn 10m/run).
- BuildUp direction = normalize(shiftedRef − carrier); nếu vector <1m hoặc cách carrier <5m → lateral về biên gần nhất. (Thiết kế: "chéo về phía carrier nhưng giữ ≥5m".)
- Progress flank = biên gần nhất (y < 34 → −1, else +1).
- Edge rule: hướng chạm biên trong 2m thì phản xạ thành phần đó (tránh target trùng vị trí = đứng yên).
- Roles ngoài Attack/Progress/BuildUp và hàng hậu vệ (DC/DL/DR/WBL/WBR) + GK: giữ code cũ (anchor drift + run offset cũ). Wingback overlap vẫn point-based — giới hạn đã biết, không giấu.
- Run state: runKind/runDir/runStart/runCap/runSpeed/runCarrier/runPossSide trên SimPlayer; anticipation store trên Sim; invalidate khi đổi possession hoặc đổi carrier.
- M2 guard: endpoint attackX ≤ secondLastAttackX (mọi khu vực sân); M1 Attack được vượt line (through-ball + band offsides §7).

## Tiến trình

- [x] Backup sim.ts (xác nhận disk)
- [x] Đọc code vùng liên quan (movement loop, decide scoring, offside, movePlayer, SimPlayer)
- [x] Viết src/offball.ts (pure helpers)
- [x] Tích hợp sim.ts (branch, assignEffort, decide store)
- [x] Test mới (14 test offball) + chạy suite → 100 pass, 3 fail (d3/d4)
- [x] Đo A/B seeds 42,1,2 (script measure-ab.ts) → thiết kế bị falsify trên 4 trục (xem dưới)
- [x] REVERT engine về pre-implement (sim.ts hiện tại = backup, grep xác nhận 0 tham chiếu offball/currentRun); suite xanh lại 101/101, exit 0
- [ ] CHỜ BA QUYẾT hướng sửa thiết kế (không tự sửa thiết kế đã QC-PASS)

## Kết quả đo A/B — thiết kế đúng như viết nhưng phá vỡ engine (seeds 42,1,2, full match)

| Chỉ số | Pre-implement | Post-implement | Cổng §7 / suite |
|---|---|---|---|
| toGK attempts | 1, 1, 2 | 0, 0, 0 | D3 test đòi >0 → FAIL |
| Own-third GK recycle thành công | 1, 1, 2 | 0, 0, 0 | D3 test đòi ≥1 → FAIL |
| pass_failed lead ngoài sân | 0, 0, 0 | 56, 65, 59 | D4 test đòi trong sân → FAIL (tick 691 đầu tiên) |
| Pass % | 0.756, 0.793, 0.777 | 0.638, 0.619, 0.672 (−13pp) | §7: giảm ≤2pp → VI PHẠM |
| Offsides / trận | 7, 4, 5 | 103, 95, 85 (~18×) | §7: ≤4.5 → VI PHẠM NẶNG |
| Goals / shots (tham chiếu) | 0,2,2 / 19,27,24 | 2,2,4 / 13,21,27 | trong nhiễu seed, không kết luận |

Cơ chế (phân tích từ code, đã đối chiếu số):
1. **Offside nổ:** M1 Attack chạy thẳng về goal, KHÔNG chặn line (thiết kế ghi "MAY cross, risk owned by through-ball mechanism") — nhưng mechanism offside chỉ flag 25% số situation, không giữ run ở line. Tiền đạo cắm luôn đứng sau line hậu vệ → gần như mọi chuyền lên đều thành situation → ~94 cờ/trận. Giả định "risk owned" của thiết kế là SAI (M2 có guard nên không phải nguồn nổ; chỉ M1 Attack vượt line tự do).
2. **Pass % rớt + lead ngoài sân:** vận tốc duy trì (sprint/jog liên tục) → lead = pos + vel×travelTime vọt ra ngoài sân (56–65/trận, giải thích phần lớn mức tăng fail +~80). Trước đây receiver giảm tốc về target tĩnh nên lead luôn trong sân — D4 test trước đây pass là nhờ may mắn đó, không phải lead luôn đúng.
3. **toGK chết:** target chạy lên có relProg + openness cao hơn → GK (chuyền ngược, đứng yên) không bao giờ thắng score nữa. Hành vi recycle thật (CB trả về GK) biến mất khỏi engine.

## Artifact giữ lại (không xóa)

- `src/offball.ts` (module pure, test 14/14 pass) + `test/offball-runs.test.ts` (smoke test đã sửa title cho đúng thực trạng revert).
- `sim.ts.post-implement-v1` / `sim.ts.post-implement-v1b` (bản triển khai đầy đủ, để sửa tiếp khi ba chọn hướng).
- `measure-ab.ts` (script A/B tái chạy được).
- Engine hiện tại = pre-implement, suite 101/101 xanh. KHÔNG có code chạy chỗ nào trong engine lúc này.

## Hướng sửa cần ba chọn (không tự quyết)

- **A. Attack chạy nhưng chặn ở line:** M1 Attack dùng guard như M2 (endpoint ≤ secondLast; chạm line thì giữ line/chạy ngang thay vì vượt). Đảo quyết "MAY cross" của thiết kế → cần sửa thiết kế + re-QC.
- **B. Thu hẹp phạm vi:** chỉ Progress/BuildUp chạy vector; Attack giữ offset điểm cũ (8m). Giữ engine xanh nhưng gap đứng yên của tiền đạo vẫn còn.
- Lưu ý: dù chọn A hay B, vẫn cần xử lý riêng 2 trục còn lại trong bản sửa: lead ngoài sân (lead của event vs flight target — câu hỏi thiết kế, không tự clamp) và recycle về GK (lever scoring mới, ngoài phạm vi thiết kế cũ).
