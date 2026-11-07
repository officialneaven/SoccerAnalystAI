# CYCLE-ID: cycle-real-speed-2026-11-01 — Sim bóng đá thực tế: tốc độ thật + calibration theo quyết của con

- Lệnh gốc: Danny 2026-11-01 08:37: "Tự suy đoán đi. Sim bóng đá thực tế mag" — con hiểu là ba giao con tự quyết các quyết calibration còn mở, mục tiêu là sim thực tế. Nếu ba có ý khác thì ba sửa, con đảo lại (reversal rẻ: mọi thay đổi đều có backup + đo trước/sau).
- Trạng thái: ☐ Not done (chưa LAP-10X đủ 10 vòng, chưa QC độc lập, không ghi green_bug_free).
- Owner triển khai: Minh Triết. Reviewer kiểm chứng: QC độc lập D1 PASS (qc-d1.md, 2026-11-01; 7 finding minor văn bản đã sửa, không cần đo lại).
- Phiên bản đầu vào: engine sakura-engine 0.7.0, fixture `fixtures-mu-vs-arsenal.json`, baseline khóa đợt 8h (giờ 3, 10 seed 42,1–9): bàn 1.70/trận, sút 24.50, save rate khóa 80.7%, chuyền 73.4%, tới GK hỏng 96.5%, GK phát bóng hỏng 78.3%.
- Instruction đã đọc (luật 2 nguồn + C15): mirror local `~/workspace/instruction/` (ngày đồng bộ ghi trong AGENTS.md: 2026-10-07; ngày đọc: 2026-11-01) — `framework/CHU-TRINH-XAY-DUNG.md` (6 giai đoạn, cổng G1/G2/G3), `docs/plan/architect/skills/QUY-TRINH-LAP-10X.md` (10 vòng, mỗi vòng .md), `AGENTS.md` của repo (C7/C11/C12/C15). Drive `.instruction` chưa đọc lại trong turn này — mâu thuẫn 2 nguồn (nếu có) sẽ báo ba trước khi khóa; quy trình vòng + cổng áp dụng đầy đủ cho deliverable này.
- Backup trước mọi sửa: `backup/sim-20261101-pre-speed.ts` (160399 bytes, đúng sim.ts trước sửa).

## Phân rã yêu cầu (C12, gọn cho cycle này)
- Ai: Minh Triết build, QC subagent verify, Danny duyệt cuối (khi con trình số).
- Cái gì: tốc độ cầu thủ về dải thực + calibration theo quyết dưới đây, mỗi thay đổi đo riêng trên cùng 10 seed.
- Dữ liệu: fixture MU–Arsenal; baseline khóa giờ 3; SoccerTrack GSR sau này để validate tốc độ (chưa có trong turn này).
- Luật: một thay đổi một lần đo (không gộp nhiều thay đổi rồi đo chung); thiếu = BLANK; hằng số PROVISIONAL ghi nguồn; test phải xanh (chỗ nào encode hằng số cũ thì sửa test kèm lý do, không làm ngơ).
- Xong: khi LAP-10X đủ vòng + QC độc lập PASS + số sau đo được báo (không tự ghi green_bug_free).
- Không làm: không sửa UI, không đụng chat Chiến thuật, không thanh toán/đăng/xóa/deploy.

## Quyết của con (Danny giao tự quyết — lý do kèm theo để ba đảo rẻ)
- **D1 TỐC ĐỘ — QUYẾT: về dải thực.** Sprint hiện 4.3 m/s (chéo 6.1) chỉ bằng nửa thực (~9.5); nó bóp pressing, tốc độ line việt vị, quãng đường (~7.2km vs thực ~10km). Đổi trong `movePlayer` duy nhất: base (0.05 + pace/20×0.07) → (0.073 + pace/20×0.102); effortMult sprint 1.2 → 1.8, walk 0.5 → 0.45, jog giữ 1; dải mới (energy 100): jog pace15 4.49 / pace20 5.25, sprint pace15 8.08 / pace20 9.45, walk pace15 2.02 / pace20 2.36; chuẩn hoá chéo (cap theo độ lớn vector, không clamp từng trục — trục cũ cho chéo nhanh hơn √2 lần, phi vật lý). Nguồn hằng số: dải locomotion thực (walk ~2, jog ~4–5.5, sprint ~9.5 top) — PROVISIONAL, chờ validate bằng tốc độ GSR SoccerTrack. energyFactor (fatigue 0.55–1.00, chấn thương halved) KHÔNG đổi.
- **D2 TRẦN FLIGHT — QUYẾT: scale theo vật lý (quãng đường/tốc độ bóng + biên), không giữ trần cứng 90 tick.** Làm SAU khi đo xong D1 (một thay đổi một lần đo).
- **D3 CHỌN GK LÀM ĐÍCH CHUYỀN — QUYẾT: cấm/phạt nặng chuyền dài cực đoan về GK (vượt ~50m, đặc biệt passer ở final-third).** Đây mới là lỗi bóng đá (không đội nào chuyền ngược 80m về GK từ cuối sân đối phương); trần flight chỉ là lưới an toàn. Làm SAU D2.
- **D4 WIRING — QUYẾT: LÀM.** Thêm field quan sát vào emit `pass_failed` (distance/underPressure/third/lead) và `foul` (third/chain/ticksSincePossession) — không đổi số engine, kèm test. Làm sau D1 (đo riêng). — ĐÃ LÀM 2026-11-01 (vong-05.md), làm trước D3 vì là hạ tầng quan sát chung; foul dùng `foulThird` (low/mid/high, defensive third của fouler) thay vì `third` để khỏi lẫn perspective với pass events.
- **D5 MỤC TIÊU — QUYẾT: đơn vị mỗi đội, theo plan (không theo header 90% completion kiểu FM).** Goals 1.25–1.5/đội, sút 11–14/đội, chuyền 80–85%, việt vị 2–3/trận, vàng 3–4/trận.
- **D6 pCard — QUYẾT: KHÔNG đổi.** Tái lập seed mới 26.2% vs nominal 28% (z = −0.47) — không có gap.
- **D7 FK/long 0 bàn — QUYẾT: CHƯA chỉnh save/accuracy.** Đo thêm seed trước.
- **D8 BUILDUP-STOP 0/195 — QUYẾT: đo bằng field mới (D4) rồi mới chẩn đoán.** Không sửa behaviour khi chưa biết cơ chế nào gãy.
- **D9 THỨ TỰ: D1 → đo → D2 → đo → D3 → đo → D4 → calibration theo D5.** Không gộp. — LỆCH CÓ GHI: D4 làm trước D3 (vong-05) vì behavior-neutral đã chứng minh + D3-bước-0 cần field distance của pass_failed; D3 implement đã chạy sau khi ba nói "Tiếp tục" 2026-11-01 18:48 (con hiểu là làm tiếp bước kế trong trình tự; nếu ba muốn cường độ trước thì D3 đảo được rẻ, backup còn nguyên).

## Flow movePlayer (C11, gọn — không có UI flow cho đổi hằng số engine)
- Happy path: target (tx,ty) → tính speed theo pace×effort×fatigue → vector tới đích, cap độ lớn = speed → dời (dx,dy) → vx,vy = dx,dy×30 → cộng distanceCovered/distSprint|Jog|Walk + press tracking.
- Nhánh lỗi: đích gần hơn speed → tới đích đúng (scale = 1); đích trùng vị trí → đứng yên (dx = dy = 0); chấn thương → energyFactor halved (đã có).

## Ma trận REQ → TASK → implementation → TEST → evidence → gate
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-1 tốc độ thực (D1) | TASK-1 recalibrate movePlayer | `engine/src/sim.ts` movePlayer (~502) | `node --test test/*.test.ts` + `measure-calib-10seed` + `diag2` cùng 10 seed | `runs-measure/` log trước/sau + backup | ☐ Not done (chờ LAP-10X + QC độc lập) |
| REQ-2 trần flight scale (D2) | TASK-2 | `engine/src/sim.ts` passFlightCap = max(90, dist/20×30×1.5) | `node --test test/*.test.ts` 80/80 + measure 10 seed + fresh 10 seed + verify-saves | `measure-calib-post-d2`, `measure-seeds10-19-D2/D1`, `verify-saves-post-d2`, `verify-seeds10-19-D2/D1` | ☐ Not done (chờ LAP-10X tiếp + QC D2) |
| REQ-3 cấm chuyền dài về GK (D3) | TASK-3 (sau TASK-2) | đã làm (vong-06) | test 87/87, toGK 477→12 att, fail 95.8%→8.3%, final-third 0, own-third 11/11 | vong-06.md + d3-post-20261101.log + d3-substitution-20261101.log + qc-d3.md (PASS) | ☐ Not done (cycle còn vòng 7–10) |
| REQ-4 wiring field (D4) | TASK-4 | đã làm (vong-05) | test 83/83, đo 10 seed khớp D2 tuyệt đối | vong-05.md + d4-verify-20261101.log + qc-d4.md (PASS) | ☐ Not done (cycle còn vòng 6–10) |
| REQ-5 calibration theo D5 | TASK-5 (sau TASK-1..4) | chưa làm | chưa chạy | — | ☐ Not done |

## LAP-10X (vòng 1 = turn này; vòng 2–10 tiếp theo, mỗi vòng .md)
- Vòng 1: đổi D1 → test suite → đo 10 seed + diag2 → đối chiếu baseline khóa → ghi `vong-01.md` (phát hiện gì, sửa gì, còn gì).
- Vòng 2: ablation 2×2 tốc độ × chuẩn hoá chéo → ghi `vong-02.md`. Kết quả: tăng notReached chủ yếu từ tương tác tốc độ × chuẩn hoá (149/275); hiệu ứng chéo điều kiện ở tốc độ mới +186; clamp chéo là trợ cấp phòng ngự ẩn (intercepted D 631 → C 378); toGK volume chỉ bùng ở A (416 vs B 115/C 194/D 143).
- Cập nhật D3 sau vòng 2: KHÔNG cấm đơn thuần đường về GK — phải trace cơ chế van áp lực (A-vs-B) trước, và D3 phải kèm lựa chọn recycle gần hoặc đo sự thay thế (GK-pass → intercepted).
- Vòng 3: trace toGK → ghi `vong-03.md`. Valve là thiết kế của trọng số điểm (open 0.35 lấn progress); valve nổ trên outlets tấn công (AML/AMR/STC), không phải CB. D3 options: penalty GK theo khoảng cách và/hoặc cấm GK khi carrier final-third.
- Vòng 7: chẩn đoán calibration → ghi `vong-07.md` (CHỈ ĐO). Sút 39.4 = box 26.8 + long 4.3 + FK 6.6 + pen 1.3 + header 0.4. Bí ẩn decide-shots gấp đôi ước lượng snapshot đã giải: decision tick có carrier 93% (không phải 58% carrier-seconds) + skew về trước (box share 23.3% vs 17.3%) — counter scratch copy chứng minh (boxDec 392 × 7% ≈ 27, longDec 215 × 2% = 4.3). Root chung: box foul 5.3/trận → pen 1.3 (roll 25% KHÔNG phải lỗi) + FK sút ~3.5 từ box foul (có 17 cú từ 0–5m). Hướng tuning vòng 8: caution trong box + box roll 7% → ~5%, đo lại chung; KHÔNG đụng roll pen, ngưỡng FK, save rate riêng lẻ.
- Vòng 8: C1 box caution → ghi `vong-08.md`. CHỈ 1 lever behaviour (foul roll trong box 0.15 → 0.0375) + batch 5 comment (20%→15%, intent chain, note 37/73, types lead, ban 9 outfield). Kết quả: box foul 53 → 13 (1.3/trận ✓), pen 13 → 3 (0.30 ✓), FK sút 66 → 41 — nhưng tổng sút chỉ 394 → 379 và bàn 33 → 33 do open play bù (box shots 268 → 283, long 43 → 47). Roll sút hoãn sang vòng 9 có chủ đích (cắt volume mù kéo bàn dưới target; cần giải chung với conversion). QC-C1 PASS (qc-c1.md): diff sạch 4+1 hunk, test 87/87, đo lại khớp hết, cards-variance đứng; minor M1/M2 đã ghi vào vong-08 (cầu nối 1 shot seed 4 tick 78493; bẫy `e.x` shot event là vị trí resolve).
- Vòng 9: C2 joint calibration → ghi `vong-09.md`, 2 pass. Pass 1 (roll 7% → 4% + base 0.83 → 0.79): sút 25.3 ✓ nhưng bàn 1.8 ✗ (save rate không nhích do composition shift + noise — solve neo delta base là sai). Pass 2 (C2b, base 0.79 → 0.69 neo vào realized 80.0%): bàn 27 (2.7 ✓) + sút 255 (25.5 ✓) — CẢ HAI TARGET ĐÓNG; conversion 10.6%, save khóa 69.3%, save rate box 69.8%. Còn mở: chuyền 76.4% (target 80–85%), việt vị 3.4/trận, thẻ 4.4/trận, pen 0.5/trận (n nhỏ), block 7.8% (gap cơ chế lane-blocking, hoãn có lý do). QC-C2 chạy sau.
- QC-C2 PASS (qc-c2.md): diff sạch (roll 0.07 → 0.04 + base 0.83 → 0.69), test 87/87, đo lại khớp hết, cả hai target D5 đóng; tuyên bố pass 1 corroborate bởi log c2-measure. Minor M1 (lỗi thao tác của parent, đã sửa): gk-pre-c2b.ts thực chất là bản sao post-C2b (cp chạy sau edit do gọi song song) — trạng thái code 0.79 không có artifact backup, chỉ còn log + comment; dòng backup trong vong-09 đã sửa ghi rõ sự thật + bài học (backup cp trước, xác nhận, rồi mới edit).
- Vòng 10: review tổng kết → ghi `vong-10.md` (KHÔNG đổi code). LAP-10X 10/10 vòng + QC 6/6 PASS. D5: bàn ✓, sút ✓, save ✓; chuyền ✗ (76.4% vs 80–85%), việt vị ✗ (3.4 vs 2–3), vàng/theo dõi, pen/theo dõi, block ✗ (gap lane-blocking). Cycle KHÔNG tự nhận green_bug_free (chuyền/việt vị/intensity/block/D8/backlog còn mở); phần calibration sút/bàn/pen/box-foul/save coi là đóng, gap còn lại thành item riêng. Flag Drive `.instruction` chưa đọc lại vẫn mở.
- Vòng 4: D2 → ghi `vong-04.md`. Hiệu ứng trực tiếp tái lập (notReached −34–37%, GK-dist hỏng 72–78%→26–31%, chuyền +2.3–2.9pp); surge bàn seed cũ là chaos (seed mới 36→37); pens cao từ D1-speed (seed mới D1 15 = D2 14), không phải D2.
