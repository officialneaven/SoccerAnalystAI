# CYCLE L6 — Việt vị deterministic + chạy chỗ né việt vị (2026-11-06)

## Lệnh
- Ba 2026-11-06 21:51 (chat UI Game): "Áp đi" — bắt đầu áp toàn bộ cơ chế FC 27 + lineage vào engine NGAY, lấy HẾT, không chờ nữa.
- Nguồn: `~/workspace/your_files/fc27-engine-comparison/FC27-VS-SAKURA-MECHANISMS.md` (§2.13, §3 #1/#2) + `MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md` (Bài học 1, chân lý S-06).
- Thứ tự: L5c xong đã (re-QC 2 đang chạy) rồi triển khai L6; nháp L6 soạn song song ngay từ bây giờ, không chờ L5c đóng.

## Phụ thuộc nền
- Nền triển khai = engine sau khi L5c hạ cánh (L5b + AMEND-D). Nếu L5c revert hoặc AMEND-D đổi ở re-QC 2, nháp này phải rebase trước khi triển khai.

## Cơ chế (tóm tắt)
- (a) Bỏ `rng.chance(0.25)` ở sim.ts:2124 — việt vị thổi 100% khi đủ điều kiện (deterministic, đúng luật).
- (b) Chạy chỗ né việt vị: run direction tính từ khoảng trống + line việt vị (không chỉ hướng khung thành); runner chạy song song line, chỉ cong vào box khi bóng rời chân (pass-release trigger); run có quãng giới hạn rồi về vị trí.
- (c) Run-delay: không phát run goalward khi receiver sát vạch (nối tiếp M_GATE 0,55m của AMEND-D §2).

## Số nền (đã đo, DIAG-L5 Q2 + DIAG-L5b Q3)
- Offsides L5b: 15/16/17 (cổng một chữ số); 48 cờ: JOINT_NEITHER 21, RETREAT_SLOW 18, LINE_DROP 5, JOINT_BOTH 3, ALREADY_BEYOND 1, FLIGHT_CROSS 0, RUNNER 0. Tường kẹp 159.812 target/trận.
- Chẩn đoán gốc: tường kẹp TARGET, không giữ NGƯỜI; cổng phát run không biên an toàn; flight ghi đè retreat.

## Ma trận REQ → TASK (mở)
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| R1 việt vị deterministic | soạn AMEND-E | (nháp) | §4 + diagnostic | draft + qc | re-QC PASS |
| R2 run né việt vị + run-delay | soạn AMEND-E | (nháp) | §4 + diagnostic | draft + qc | re-QC PASS |
| R3 triển khai trên nền L5c | (sau L5c + re-QC PASS) | code | suite + A/B | logs | A/B qua |

## Trạng thái
- [x] Soạn AMEND-E (xong 2026-11-06 ~22:05 — `design-offball-runs-AMEND-E-DRAFT.md`, 355 dòng, §0–§7 + Phụ lục A/B; bằng chứng đo mới `compute-delay.py` trên `diag-l5b-raw.json`)
- [ ] Re-QC vòng 1 (chờ spawn)
- [ ] Triển khai (sau khi L5c hạ cánh + re-QC PASS)
- [ ] A/B 3 seed → deploy nếu qua

## Nháp AMEND-E tóm tắt (để re-QC đối chiếu)
- §1 DETERMINISTIC-OFFSIDE: bỏ `rng.chance(0.25)` ở `sim.ts:2124` + counter `offsideSituationCount` + chẩn đoán D1 (tỉ lệ tình huống thật trên nền L6; suy luận ~64/trận trên L5b — INFERENCE, D1 đo số thật). §1 không bao giờ A/B riêng.
- §2 OFFSIDE-AWARE-RUNS: (2a) lateral theo khoảng trống qua helper pure mới `spaceAwareFlank` (gate không đổi chữ ký); (2b) cong vào khi bóng rời chân = flight branch đã có, KHÔNG code mới cho target, non-target không đổi (BLANK second-ball); (2c) return leg sau run goalward không nhận bóng (field mới `runStartTick`, `runReturnLeg`; dùng `receiptTick` khởi tạo −100000).
- §3 RUN-DELAY: `DELAY_M = 1,0m` (M_GATE 0,55 + CROSS_MAX 0,38 đo được — margin vượt vạch max trên 30.658 crossings — làm tròn lên); goalward iff `d > DELAY_M`, cap `min(10, d − DELAY_M)` (dừng trước vạch, không chờ Ở vạch); Progress cũng bị delay; release cho non-target chỉ có line đủ xa (độ lệch khỏi brief ghi rõ §3.4).
- D2 go/no-go trước A/B: situations ≤ 13/3 seed (scratch, RNG còn giữ) — vượt thì dừng, làm AMEND-E1 (passer-side offside filter) trước khi A/B.
- Đính chính trong lúc soạn: decide mỗi **90 tick** (code), không phải 15 tick như tóm tắt cũ; series `slHome30/slAway30` bị nhiễm identity-switch nên không dùng làm nguồn DELAY_M.
