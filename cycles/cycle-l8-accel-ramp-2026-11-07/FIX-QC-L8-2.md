# FIX REPORT — Sửa DRAFT L8 theo QC vòng 2 (QC-DRAFT-L8-2.md, verdict PASS)

- Ngày: 2026-11-07. Vòng sửa: draft v2 → v3 (CHƯA implement engine, CHƯA chạy A/B).
- Draft v2: `DRAFT-L8.md` md5 `d39fe48cbf2c98c19307aaf4d6cfd6d9`, 364 dòng.
- QC vòng 2: `QC-DRAFT-L8-2.md` md5 `7a3df504f5a538cefa254a06cc81c62e`, verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị.
- Phương pháp sửa: đối chiếu lại code engine (`engine/src/sim.ts`, `engine/src/pass.ts`) tại mọi dòng QC trích trước khi sửa — không sửa theo lời QC suông; tính lại số bằng Python (xem §2).
- Kết quả: **11/11 findings đã áp** (7 M-new + 4 R-new, không finding nào bỏ lại). Draft v3 chờ QC vòng 3 hẹp 7 amendment, rồi mới implement.

## §1. Bảng mapping finding → sửa → vị trí trong draft v3

### Cần sửa (7/7 đã áp)

| Finding | Vấn đề (tóm tắt) | Sửa trong v3 | Vị trí draft v3 | Bằng chứng tính lại |
|---|---|---|---|---|
| M-new-01 | `rampedAvgSpeedClipped` thiếu guard 3 biên: T=0 → NaN; vCap≥vTop + v0=vTop → NaN (ca thường gặp: receiver sprint ở cap, v0=vTop do deadband snap); v0>vCap → sai lặng 2,11 thay vì 5,11 m/s; `tFlight` không có ở call site | Thêm guard vào cả hai hàm, đúng thứ tự: `T ≤ 0 → v0`; `vCap ≥ vTop → rampedAvgSpeed(v0, vTop, τ, T)` (không tính t_x); `v0 ≥ vCap → rampedAvgSpeed(v0, vCap, TAU_DEC, T)` (decel, không tính t_x). Ghi rõ `tFlight` tự tính ở call site: `hypot(mLead.x−c.x, mLead.y−c.y)/PASS_SPEED_M_S`. Thêm 3 ca test vào T-L8-06a | §6 (code block + bước 3–4), §8 REQ-L8-06, §11 T-L8-06a | §2.1: naive clipped 2,11 vs decel đúng 5,11; t_x = −1,60 s vô nghĩa vật lý |
| M-new-02 | Hướng lead vẫn đọc `m.vx/m.vy` nhiễm snap (`computeLeadPoint` pass.ts:249–257; `decide()` sim.ts:1881 chạy sau movement loop + backstop cùng tick → vx tới 593 m/s, ~0,6 lần/trận) | Chọn cách **(a)** theo QC2 khuyên: §4.5 nhánh snap khôi phục `p.vx/p.vy` về giá trị trước backstop (lưu `preVx/preVy` trước dòng `p.x = clampedX`). Lý do chọn: sửa một chỗ, sạch cho mọi reader của `vx` (kể cả reader tương lai); cách (b) — truyền hướng từ `headingCurr`/`vCurr` ở call site decide — ĐÃ BÁC vì chỉ vá một call site và để `vx` nhiễm snap tồn tại cho mọi reader khác. Cập nhật §4.2 bước 4 + §6 bước 1 cho nhất quán; thêm ca test hướng lead sau snap vào T-L8-06b; REQ-L8-05 ghi rõ khôi phục | §4.2 bước 4, §4.5, §6 bước 1, §8 REQ-L8-05/06, §11 T-L8-05a/T-L8-06b | Đối chiếu code: pass.ts:249–257 (hướng từ rvx/rvy, fallback runDir chỉ khi speedNow ≤ 1e-9); sim.ts:1881 (decide sau backstop :1578); sim.ts:1579 (vx tính lại từ preX) — khớp QC2 |
| M-new-03 | Lập luận effort-split sai: chênh 0,24 s KHÔNG phải "đúng bằng bias làm mịn" | Viết lại đoạn bằng chứng §4.2: bias hệ thống chỉ ~+0,07 s; ±0,24 s là độ rải nhiễu lượng tử hoá; bias trừ như nhau cho cả hai nhóm nên chênh vẫn 0,24 s; chênh hợp lý nhất là selection + nhiễu. Kết luận thiết kế (asymptote vTop) vẫn đứng — chỉ sửa lập luận, không đổi số/cổng | §4.2 | §2.2: số nhóm 1,24/1,00 s không đổi (QC2 chạy lại khớp); mô phỏng QC2: bias hệ thống ~+0,07 s, trung bình qua 11 pha lưới 1,015 s, độ rải 0,76–1,24 s |
| M-new-04 | Ngưỡng T-L8-03a quá lỏng: "xoay 180° ở sprint ≥ ~1,1 s" pass được cả với tham số v1 (1,23 s) | Siết về ≥ ~2,7 s (dự báo v2: 2,70 s ở 7 m/s; 3,02 s ở 8,07 m/s) + assert trực tiếp `TURN_RATE ≤ ~70 °/s` ở sprint | §8 REQ-L8-03, §11 T-L8-03a | §2.3: v2 180° @7 = 2,70 s, @8,07 = 3,02 s; v1 @8,07 = 1,23 s |
| M-new-05 | Hook đo G-L8-4b chưa định nghĩa đủ: thiếu state `prevDist` + điểm ghi + kỳ vọng 2,83 lệch | Định nghĩa đủ hook: state debug-only `prevDist` per-player; trong `movePlayer`, trước khi tính displacement, nếu `prevDist ≥ 1,0` và `dist < 1,0` thì ghi `vCurr` (sau bước ramp, trước displacement) vào mảng debug per-player; cập nhật `prevDist = dist` cuối tick; reset cùng run mới. Sửa dự báo thành ~2,9–3,1 m/s (2,83 chỉ là `vAllow` tại đúng dist = 1,0); band [2,0, 3,5] giữ nguyên | §5 (ABRAKE), §9.1 G-L8-4b, §9.3, §11 (metric mới) | §2.4: vAllow tại dist 1,27 m = 3,19 m/s; sau 1 tick decel ~3,14 m/s |
| M-new-06 | G-L8-8 không có REQ nào map tới trong ma trận §8 | REQ-L8-02 gate → "G-L8-1..4b + G-L8-8 (§9.1)" | §8 REQ-L8-02 | — (traceability, không có số mới) |
| M-new-07 | T-L8-02b: "G-L8-4 không đổi" khi tắt vAllow là nói quá | Sửa wording: "G-L8-4 p50 ở lại trong band [0,25, 0,65]" (không khẳng định "không đổi") | §8 REQ-L8-02, §11 T-L8-02b | QC2: episode đơn lẻ với asymptote 1,0 m/s cho t = 0,21 s, dưới biên dưới band — khẳng định "không đổi" sai theo nghĩa đen |

### Khuyến nghị (4/4 đã xử lý)

| Finding | Xử lý | Vị trí draft v3 |
|---|---|---|
| R-new-01 (nhãn bias làm mịn +0,24 s sai bản chất) | Đổi nhãn: phần hệ thống chỉ ~+0,07 s; ±0,24 s là độ rải nhiễu lượng tử hoá. Phân rã band thành "±0,24 (rải nhiễu đo) ± 0,16 (pro/amateur)". Không đổi số cổng nào. (Hệ quả dây chuyền: §5 TAU_ACC sửa luôn câu "chưa trừ bias +0,24 s → τ đúng ≈ 1,2" và "số đã-trừ-bias 0,96/2,76 s" thành số trừ bias-hệ-thống 1,13/2,93 s) | §5 (TAU_ACC), §9.1 (ghi chú G-L8-1/2) |
| R-new-02 (trigger reset §4.5 cause-blind: nổ cả trên tick Q-OPEN-1 nếu mover lạ nằm trong caller này) | Ghi chú rõ trong §4.5: điều kiện `trueDisp > 0,35` không phân biệt snap backstop với displacement lớn khác trong cùng caller, kể cả mover Q-OPEN-1; tác động không đáng kể (receiver vừa nhận bóng bị reset `vCurr = 0` ~28 lần/trận rồi tăng tốc lại) — ghi để vòng sau khỏi hiểu nhầm là đã loại trừ được Q-OPEN-1 | §4.5 |
| R-new-03 (số M-08 xấp xỉ tuyến tính; dự báo switch-p50 "~0,5" bỏ sót step sprint→walk) | Sửa số step thành exact (exponential): accel 0,197 (v2: 0,20); jog→walk 0,312 (v2: 0,33); sprint→walk 0,761 (v2: 0,81); dự báo switch p50 thành "≤ ~0,8 (worst case sprint→walk)". Kết luận không đổi (gate ≤ 1,0 vẫn pass) | §9.1 G-L8-8, §9.3 |
| R-new-04 (watch decel-tới-dừng chưa có ngưỡng flag) | Thêm flag: p50 > 4,4 s (tệ hơn baseline) → flag để chẩn đoán decision-layer | §9.2 (watch decel-tới-dừng) |

### Ghi chú nhỏ QC2 (không lập finding riêng — đã xử lý hết)

| Ghi chú | Xử lý | Vị trí draft v3 |
|---|---|---|
| §10 trích RNG việt vị 25% ở `sim.ts:2124` — vị trí thật là `:2243` | Sửa `:2124` → `:2243` (verify bằng grep: `this.rng.chance(0.25)` ở dòng 2243, trong comment "caught 25% of the" ở 2211) | §10 mục 2 |
| §9.3/G-L8-3: "t(4,5) nhỏ nhất 0,76 s (pace 20)" dùng pace 20 ngoài fixture | Sửa thành 0,87 s (pace 17/acc 17, trong fixture); kết luận ~0% không đổi | §9.1 G-L8-3, §9.3 |
| Deadband float-equality: điều kiện "vWantEff = vTop" dạng so sánh bằng float là mong manh | Đổi thành kiểm tra `effort === 'sprint' && vAllow >= vWant` (cùng ý nghĩa, không phụ thuộc bit float) | §4.2 (deadband), §5 (DEADBAND_REL), §8 REQ-L8-02 |
| Deadband rút ngắn t_to_sprint ở đuôi pace thấp (ghi chú C-01 cuối §1 QC2) | Ghi rõ: pace 12 (vTop 7,25, snap ở 6,89 < 7,0) → t(7,0) đo được ≈ 4,44 s thay vì 5,00 s công thức thuần; p50 không đổi, kết luận không đổi | §4.2 (deadband + dự báo), §9.3, §12 R8 |

## §2. Bằng chứng tính lại (Python, tính tay — độc lập với QC2)

### 2.1 M-new-01 — Guard 3 biên (v0=7, vTop=8,1, vCap=4,5, τ=1,35, T=1)

| Ca | Công thức thuần cho | Đúng (sau guard) |
|---|---|---|
| T=0 | `(τ/0)·(1−1) = ∞×0 = NaN` trong JS → `vAvg2 = NaN` → lead NaN ngay lần tính đầu tiên của mọi pass (bước 3 §6 gọi với T2 = 0 ở lần lặp đầu) | Guard `T ≤ 0 → v0` |
| vCap=vTop=8,1, v0=vTop | `t_x = τ·ln(0/0) = NaN` | Guard `vCap ≥ vTop → rampedAvgSpeed(v0, vTop, τ, T)` = vTop |
| v0=7 > vCap=4,5 | `t_x` = 1,35·ln(1,1/3,6) = **−1,60 s** (âm, vô nghĩa); công thức thuần cho **2,11 m/s** | Decel về cap với TAU_DEC: 4,5 + 2,5×0,25×(1−e^(−4)) = **5,11 m/s** — sai **3,0 m/s** (≈ 3 m lead ở t0 = 1 s), lặng không NaN |

### 2.2 M-new-03 — Đính chính FIX-QC-L8-1.md §2.2 (file đó KHÔNG sửa)

**Mâu thuẫn lệnh đã xử lý:** QC2 M-new-03 ghi "viết lại đoạn §4.2 + FIX §2.2", nhưng task vòng này cấm sửa `FIX-QC-L8-1.md`. Quyết định: **không sửa FIX-QC-L8-1.md** (md5 giữ nguyên `f3285059c3857af2553aa86a7226ad97` — xem §4), đính chính ghi tại đây + trong draft §4.2. Câu sai trong FIX-QC-L8-1.md §2.2 là: *"Chênh t(4,5) giữa hai nhóm = 0,24 s = đúng bias làm mịn — tức sau khi trừ bias hai nhóm gần như trùng nhau."* Sai hai lớp (theo QC2 §3 M-new-03, đã đối chiếu): (1) bias trừ như nhau cho cả hai nhóm thì chênh vẫn 0,24 s; (2) +0,24 s không phải bias hệ thống — mô phỏng QC2: bias hệ thống ~+0,07 s (không lượng tử hoá: đo 1,080 s vs thật 1,015 s), trung bình qua 11 pha lưới 1,015 s (bias ~0,00), độ rải 0,76–1,24 s. Chênh 0,24 s hợp lý nhất là selection + nhiễu. Số nhóm (1,24 s n=669 / 1,00 s n=154) không đổi — QC2 đã chạy lại `gsr-effort-split.py` khớp từng chữ số. Kết luận thiết kế (asymptote vTop) vẫn đứng.

### 2.3 M-new-04 — 180° ở sprint

| Tham số | TURN_RATE @8,07 m/s | 180° @8,07 | 180° @7 m/s |
|---|---|---|---|
| v2 (300/2,0) | 300/(1+8,07/2) = 59,6 °/s | **3,02 s** | 300/4,5 = 66,7 °/s → **2,70 s** |
| v1 (540/3,0) | 540/(1+8,07/3) = 146,3 °/s | **1,23 s** — vẫn ≥ 1,1 s, ngưỡng cũ không phân biệt được v1/v2 | — |

Ngưỡng mới ≥ ~2,7 s phân biệt được (v1 cho 1,23 s → trượt). Assert trực tiếp thay thế: `TURN_RATE ≤ ~70 °/s` ở sprint.

### 2.4 M-new-05 — Kỳ vọng G-L8-4b

Tick đầu tiên `dist < 1,0` bắt đầu với `dist ∈ [1,0, 1,27]` (cộng tối đa 1 tick di chuyển 0,27 m) → `vAllow` lúc đó ∈ [2,83, 3,19] (√(2·4·1,27) = 3,19). Sau 1 tick decel (TAU_DEC = 0,25, hệ số 1−e^(−1/7,5) ≈ 0,125): từ 3,19 → 3,19 − 0,125×(3,19−2,83) ≈ **3,14 m/s**. Median kỳ vọng ~2,9–3,1 m/s, không phải 2,83. Band [2,0, 3,5] vẫn pass.

### 2.5 R-new-03 — Step exact (exponential, không phải xấp xỉ tuyến tính)

| Step | Tuyến tính (v2) | Exact (v3) | Công thức |
|---|---|---|---|
| Accel tối đa 1 tick | 0,20 | **0,197** | 8,07×(1−e^(−1/40,5)) |
| Decel jog→walk | 0,33 | **0,312** | 2,5×(1−e^(−1/7,5)) |
| Decel sprint→walk | 0,81 | **0,761** | 6,1×(1−e^(−1/7,5)) |

Kết luận không đổi (p99 ≤ 0,5 an toàn; gate switch ≤ 1,0 vẫn pass ngay cả khi median là 0,76).

### 2.6 Deadband đuôi pace thấp

Pace 12: vTop = 7,25, τ = 1,48. Công thức thuần t(7,0) = −1,48·ln(1−7/7,25) = **4,98 ≈ 5,00 s**; deadband snap ở 0,95×7,25 = 6,89 → t = −1,48·ln(1−6,89/7,25) = **4,43 ≈ 4,44 s**. p50 không đổi (snap ở 7,67 > 7,0 với vTop 8,07).

## §3. Đối chiếu code đã làm (trước khi sửa)

| Dòng QC trích | Xác minh trên disk | Kết quả |
|---|---|---|
| `pass.ts:84–86` (`tFlight` trong `unreachableLeadDiscount`) | Đọc `:70–94` | ĐÚNG: `tFlight = hypot(leadX−carrierX, leadY−carrierY)/PASS_SPEED_M_S` chỉ tồn tại bên trong hàm; caller `sim.ts:2165–2173` không có nó — QC2 đúng, draft v2 sai khi viết "(tFlight đã tính trong hàm)" |
| `pass.ts:249–257` (hướng lead từ rvx/rvy) | Đọc `:240–295` | ĐÚNG: `speedNow > 1e-9 → dir = (rvx, rvy)/speedNow`, chỉ fallback `runDir` khi ~đứng yên; magnitude lấy từ exec/jog nên đã sạch, hướng thì chưa |
| `sim.ts:1881` (decide sau movement loop + backstop) | Đọc `:1875–1890` | ĐÚNG: `if (tick % 90 === 0) this.decide(tick)` sau backstop `:1578`; decide ở đúng tick snap đọc vx nhiễm snap |
| `sim.ts:1578–1580` (backstop + vx tính lại) | Đọc `:1570–1585` | ĐÚNG: `p.x = clampedX; p.vx = (p.x−preX)×30` — giá trị pre-backstop (`dx×30` từ `movePlayer`) có thể lưu trước dòng này để khôi phục (cách (a) khả thi) |
| `sim.ts:2165–2173` (call site `unreachableLeadDiscount`) | Đọc `:2155–2185` | ĐÚNG: caller truyền `sprintSpeedMS(...)`, không có `tFlight` trong scope — phải tự tính `hypot(mLead.x−c.x, mLead.y−c.y)/PASS_SPEED_M_S` ở call site |
| `sim.ts:2243` (RNG việt vị 25%) | Grep `rng.chance(0.25)` | ĐÚNG: `if (attackFrame(target) > 55 && ... && this.rng.chance(0.25))` ở `:2243` — draft v2 ghi `:2124` là sai (số dòng của file lineage, QC-1 đã nêu, v2 lặp lại) |

## §4. File thay đổi trong vòng sửa này (chỉ trong cycle dir L8 — KHÔNG sửa engine, BASELINE, QC-1, QC-2, FIX-QC-L8-1)

| File | Thay đổi | md5 sau sửa |
|---|---|---|
| `DRAFT-L8.md` | Viết lại v3 (changelog v2→v3 đầu file + §1, §4.2, §4.5, §5, §6, §8, §9.1, §9.2, §9.3, §10, §11, §12 R8; 408 dòng) | `5a8f01f3df4caef131a5e21038dd6600` |
| `FIX-QC-L8-2.md` | File này — mapping + bằng chứng tính lại (107 dòng) | `acd1fc4a1ea857e20df47d05d4848a46` |

Không sửa: `BASELINE-L8.md` (md5 `c2805e679a8c9ad9f0f62477ad17eb74`), `QC-DRAFT-L8-1.md` (`98cd5f9c99ed0087648a673419d9e69f`), `QC-DRAFT-L8-2.md` (`7a3df504f5a538cefa254a06cc81c62e`), `FIX-QC-L8-1.md` (`f3285059c3857af2553aa86a7226ad97` — giữ nguyên theo lệnh task; đính chính §2.2 của nó ghi trong §2.2 trên đây), code engine, script đo baseline.

## §5. Finding nào chưa áp được — KHÔNG CÓ

11/11 findings đã áp trong draft v3 (7 M-new + 4 R-new + 4 ghi chú nhỏ QC2). Không finding nào bỏ lại với lý do. Các mục còn mở là câu hỏi cho QC vòng 3 / implement / A/B (không phải finding chưa sửa): QC vòng 3 kiểm hẹp 7 amendment; implement theo §14 draft; T-L8-00 fail-check trước implement.

---
*Fix report v2→v3, 2026-11-07. Draft v3 chờ QC vòng 3 hẹp 7 amendment trước khi implement. Không tuyên bố Done/green_bug_free.*
