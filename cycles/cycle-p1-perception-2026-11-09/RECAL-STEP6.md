# RECAL-STEP6 — Hiệu chuẩn T6/T7/T8 theo hướng (a) (Danny chọn 19:42 09/11)

Ngày: 2026-11-09. Branch `feat/p1-perception`, trên cây bước 6 chưa commit
(HEAD `3f43a41` + code bước 6: `engine/src/sim.ts`, `engine/src/offball.ts`,
`engine/test/p1-rec.test.ts` mới).

Chẩn đoán gốc: `DIAG-STEP6-T678.md` (QC độc lập PASS, `scratch-qc-p1-step6.md`).
Probe đo: `probe-step6-recal.ts` (chạy: `node probe-step6-recal.ts <engineRoot>`).

## Nguyên tắc (theo brief hướng (a))

- Mỗi hiệu chuẩn ghi rõ: đo cái gì thay vì cái gì, vì sao cái cũ không còn
  đo được dưới P1, và cái mới giữ được ý nghĩa gốc của test như thế nào.
- KHÔNG nới ngưỡng để cho qua, KHÔNG xóa assert mà không thay bằng assert
  tương đương có lý do.
- Không đụng thiết kế (hướng (b) đã loại), không đụng TURN/ABRAKE.

## T6 — CB build-up run

**Cái cũ:** net attack displacement 90 tick ∈ (0, 10.5 m].

**Vì sao không đo được nữa:** M1 leg bắn đúng tick 1 (dir +1.00) nhưng CB vào
top-K store ở tick 5 (micro-refresh đầu tiên của carrier) và luật chặn
§5.0(2)(B) cắt live M1; CB chạy M2/SUPPORT lùi về bóng → net 90 tick
−0.70 m. Net 90 tick giờ đo pull-back của P1-REC, không đo chân M1
theo role AMEND-D §3.6 nữa.

**Cái mới:** leg displacement tới store-entry stamp — `legNet = m2EntryX − x0`
(`m2EntryX` do `updateAnticipation` stamp tại tick vào store, trước
movement loop của tick đó). Assert có điều kiện:
- CB vào store trong cửa sổ → `legNet ∈ (0, 1.5 m]`.
- CB không vào store → net 90 tick ∈ (0, 10.5 m] như cũ (full M1 run,
  không bị chặn).

**Giữ ý nghĩa gốc như thế nào:** test vẫn chứng minh CB chạy M1 về phía
support point theo role (first leg tick 1, dir +1.00, và CB thực sự
dịch chuyển về phía trước trên chân đó). Phần sau cửa sổ (M2/SUPPORT)
thuộc về P1-REC, đã có test riêng (`p1-rec.test.ts` 5/5 pass).

**Số đo (probe-step6-recal.ts, cây bước 6):**

| | seed 1 | seed 2 | seed 42 |
|---|---|---|---|
| entryTick | 5 | 5 | 1 (đã trong store từ setup — P1 loại cửa sổ) |
| firstM1Tick / dir | 1 / +1.00 | 1 / +1.00 | — / — |
| legNet (m2EntryX − x0) | **0.06 m** | **0.06 m** | 0.00 |
| net 90 tick | −0.70 m | −0.70 m | −0.37 m |

**Derivation bound (0, 1.5 m]:** chân M1 chỉ sống 4 tick (tick 1–4, vào
store tick 5); dù ở sprint cap 9.45 m/s thì 4/30 s cũng chỉ ≈ 1.26 m —
1.5 m là bound hào phóng nhưng vẫn bắt được chạy loạn (nếu block hỏng
và chân chạy tiếp, legNet đo từ stamp không phình — nhưng đó là việc
của test P1-REC, không phải T6). Số đo thực 0.06 m nhỏ vì chân chạy từ
đứng yên dưới accel ramp (x: 26.00 → 26.01 → 26.02 → 26.04 → 26.06).

**Không đổi:** T6 recovery (net ∈ [−10.5, 0), vẫn pass — sau khi vào store,
M2/SUPPORT kéo CB lùi cùng chiều chân recovery) và T6 degenerate
(chỉ assert hướng chân, vẫn pass). Helper `t6Window` giữ nguyên
`net` trong return để 2 test đó dùng.

## T7 — CB Progress run, wall-clamped

**Cái cũ:** advance ≥ 1 m trong 90 tick + max overshoot ≤ 0.35 m.

**Vì sao không đo được nữa:** giống T6 — chân M1 bắn tick 1, CB vào store
tick 5, block cắt chân, M2/SUPPORT kéo lùi → advance 90 tick −1.56 m.

**Cái mới:** leg advance tới entry stamp — `legAdv = m2EntryX − x0`,
có điều kiện như T6: vào store → `legAdv ∈ (0, 1.5 m]`; không vào
store → advance ≥ 1 m như cũ. Assert max overshoot ≤ 0.35 m
**không đổi** (wall clamp vẫn làm việc).

**Giữ ý nghĩa gốc như thế nào:** test vẫn chứng minh CB thực sự chạy về
phía trước (chân M1 sống, dịch chuyển dương) VÀ bị wall-clamp ở
secondLast. Trên L5b CB không có chân chạy nào — drift lùi nên assert
advance FAIL; dưới P1 chân chạy vẫn có, chỉ ngắn lại vì block.

**Số đo (probe-step6-recal.ts, cây bước 6):**

| | seed 1 | seed 2 | seed 42 |
|---|---|---|---|
| entryTick | 5 | 5 | đã trong store từ setup — P1 loại cửa sổ |
| firstM1Tick | 1 | 1 | — |
| legAdv | **0.02 m** | **0.02 m** | — |
| advance 90 tick | −1.56 m | −1.56 m | — |
| maxOver | −2.00 m (≤ 0.35 ✔) | −2.00 m | — |

Bound (0, 1.5 m] derivation như T6. Số đo 0.02 m nhỏ vì chân chỉ sống
4 tick từ đứng yên (x: 84.00 → 84.00 → 84.00 → 84.01 → 84.02).

## T8 — GK sweep

**Cái cũ:** GK tới điểm cố định (1.5, 30) trong 150 tick (arrival tick 120
+ 30 margin), với giả định ngầm bóng kết quanh y≈20.

**Vì sao không đo được nữa:** cơ chế GK đúng cả hai bản, nhưng target
chuyền ở tick 90 đổi (bước 5 → Rashford, bóng kết y≈14.5 → ty=30;
bước 6 → Amad, bóng kết y≈55.8 → ty=38). Điểm cố định (1.5, 30) là
sai target — GK đang đuổi 38 một cách đúng đắn (tick 150 ở (1.61, 36.21)
đang đi về 38). Giả định "bóng ở yên quanh y≈20" thuộc về đường chuyền
của carrier, không thuộc về GK.

**Cái mới:** assert tracking thay vì điểm cố định — `ty_end =
clamp(ballY, 30, 38)` tại cuối cửa sổ, cùng tolerances ±1 m (y) /
±0.5 m (x); `gkSweepTicks` vẫn phải tăng. Cửa sổ 150 → **200 tick**
= arrival (~tick 170) + 30 margin, cùng cấu trúc với cửa sổ bước 5
(120 + 30 = 150).

**Giữ ý nghĩa gốc như thế nào:** test vẫn chứng minh đúng cơ chế nó đặt
tên — "GK sweeps sideways WITH the ball", ty = clamp(ballY, 30, 38).
Nó không còn giả định bóng kết ở đâu; đổi target chuyền hợp lệ ở hạ lưu
không làm test fail nữa.

**Số đo (probe-step6-recal.ts, cây bước 6, seed 42):**

| tick | ball | ty | GK | sweep |
|---|---|---|---|---|
| 30 | (62.3, 20.7) | 30.0 | (5.85, 33.17) | 60 |
| 60 | (67.0, 22.0) | 30.0 | (4.44, 32.14) | 120 |
| 90 | (71.3, 23.2) | 30.0 | (3.03, 31.12) | 180 |
| 120 | (66.3, 39.9) | 38.0 | (1.85, 32.34) | 240 |
| 150 | (61.4, 55.8) | 38.0 | (1.61, 36.21) | 300 |
| 165 | (47.0, 55.7) | 38.0 | (1.51, 37.87) | 330 |
| 170 | (46.8, 56.0) | 38.0 | **(1.50, 38.00)** | 340 |
| 200 | (47.0, 44.5) | 38.0 | (1.50, 38.00) | 400 |

Tick 30/60/90 khớp đúng calibration bước 5 — đường dribble của DM
giống hệt nhau hai bản. GK tới ty=38 ở ~tick 170 và giữ tới tick 210
(bóng vẫn y > 38); tick 200 ballY = 44.5, cách biên clamp (38) 6.5 m
nên assert ổn định, không nhạy biên.

**Không đổi:** T8 danger (line positioning, vẫn pass) và T8 shot
(shot-tracking, vẫn pass).

## Kết quả suite sau hiệu chuẩn

Full suite (`node --test --test-concurrency=1 test/*.test.ts`, log
`suite-step6-recal.log`, 452 s): **186 test, 185 pass, 1 fail.**
- T6 ✔, T7 ✔, T8 ✔ (chạy riêng trước: 3/3 pass).
- Fail duy nhất: d3-gk "no toGK attempt from the final third" (đã biết
  từ trước P1). gk.test.ts:95 và d3-gk recycle đã lật sang PASS
  trên cây bước 6 — ghi nhận, KHÔNG kết luận stall hết (cơ chế stall
  không bị đụng; xem DIAG-STEP6-T678.md §6).
