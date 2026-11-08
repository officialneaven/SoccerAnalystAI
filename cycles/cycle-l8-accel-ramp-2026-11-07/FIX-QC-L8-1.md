# FIX REPORT — Sửa DRAFT L8 theo QC vòng 1 (QC-DRAFT-L8-1.md, verdict FAIL)

- Ngày: 2026-11-07. Vòng sửa: draft v1 → v2 (CHƯA implement engine, CHƯA chạy A/B).
- Draft v1: `DRAFT-L8.md` md5 `1707b8c4fddd189451228e4c80a2856d`, 263 dòng.
- QC vòng 1: `QC-DRAFT-L8-1.md` md5 `98cd5f9c99ed0087648a673419d9e69f`, verdict FAIL — 4 Chặn / 8 Cần sửa / 4 Khuyến nghị.
- Phương pháp sửa: đối chiếu lại code engine (`engine/src/sim.ts`, `engine/src/pass.ts`) tại mọi dòng QC trích trước khi sửa — không sửa theo lời QC suông; tính lại số bằng script nháp (xem §2).
- Kết quả: **16/16 findings đã sửa** (4 C + 8 M + 4 R, không finding nào bỏ lại). Draft v2 chờ QC vòng 2.

## §1. Bảng mapping finding → sửa → vị trí trong draft v2

### Chặn (4/4 đã sửa)

| Finding | Vấn đề (tóm tắt) | Sửa trong v2 | Vị trí draft v2 | Bằng chứng tính lại |
|---|---|---|---|---|
| C-01 | G-L8-1 không đạt được với episode jog-cap: exponential về effort cap 4,5 + deadband tuyệt đối 0,05 → t_to_jog ≈ 4,5τ ≈ 6,09 s, cổng [0,8, 1,6] s; 51,8% episode không bao giờ đạt 7 m/s | **Đổi asymptote ramp từ `vWant` (effort cap) sang `vTop` (sprint cap, không phụ thuộc effort), clip tại `vWantEff`; deadband tuyệt đối 0,05 → tương đối 5% của `vTop`; công thức τ KHÔNG ĐỔI.** Cầu thủ jog-cap vượt 4,5 trong thời gian hữu hạn vì đường cong vẫn đi lên về phía 8,1 — đúng như thật (peak episode thật median 5,21). Dự báo mới: t_to_jog p50 **1,10 s**, t_to_sprint p50 **2,73 s** (pace 15/acc 14,1) | §4.2 (bước 3 + deadband + dự báo), §5 (TAU_ACC), §9.1 G-L8-1/2, §9.3, §11 T-L8-02a (thêm test hồi quy jog-cap) | §2.1 + §2.2: GSR effort-split t(4,5) jog-only 1,24 s vs sprint 1,00 s — đường cong không phụ thuộc effort đích |
| C-02 | G-L8-4/4b không đo giảm tốc; DECEL_MULT=1,9 hiệu chuẩn sai mô hình; vAllow không sửa được đuôi decel-tới-dừng 4,4 s | **Bỏ G-L8-4/4b dạng cũ.** G-L8-4 mới = t 4,5→2,5 mid-flight [0,25, 0,65] s (thật 0,40 s, tính lại từ GSR); G-L8-4b mới = tốc độ lúc cách đích 1 m [2,0, 3,5] m/s (dự báo 2,83, ABRAKE=4,0); decel-tới-dừng rút khỏi cổng → watch (là decision-layer); **DECEL_MULT=1,9 BỎ**, thay bằng **TAU_DEC=0,25 s** hằng số hiệu chuẩn trực tiếp (0,40/1,609=0,249); T-L8-02b ablation thiết kế lại (tắt vAllow → G-L8-4b trượt, G-L8-4 không đổi → phân biệt được) | §4.2 bước 2, §5 (TAU_DEC + DECEL_MULT bỏ), §9.1 G-L8-4/4b, §9.2 (watch decel-tới-dừng + sprint-decel), §11 T-L8-02b, §13 Q-OPEN-7/8 | §2.3: GSR mid-flight 4,5→2,5 p50 0,40 s (n=1111); 7,0→2,5 p50 1,54 s (n=198); vAllow chỉ rút quãng 2,5 m cuối 1,25→1,12 s |
| C-03 | Snap-reset §4.5 + sửa peak §7 đặt trong `movePlayer` nơi điều kiện không bao giờ thỏa (disp ≤ 0,315 m/tick); `peakSpeedInstant` chưa từng nhiễm snap — số 40–43 m/s là của script v1 đo từ `vx` | **Reset chuyển ra caller sau backstop** (`sim.ts:1578–1582`, chỉ khi `clampedX !== p.x`): trueDisp > 0,35 → reset 0/null; trueDisp ≤ 0,35 → state theo displacement thật. **REQ-L8-07 viết lại: KHÔNG sửa field** `peakSpeedInstant` (ghi ở `:729` từ dx,dy pre-clamp, max 9,45 — đã sạch); sửa bằng test cleanliness T-L8-07a (assert ≤ 9,45 + ε sau trận có snap) + script đo dùng peakClean | §3 (bảng 5 điểm + §7-note), §4.2 bước 4, §4.5 (viết lại toàn bộ), §7 (viết lại toàn bộ), §8 REQ-L8-05/07 | Đối chiếu code: `sim.ts:696–740` (movePlayer cap 0,315), `:729` (peak write), `:1578–1580` (backstop tạo snap sau movePlayer) — khớp QC |
| C-04 | `movePlayer` KHÔNG phải điểm đổi vị trí duy nhất; backstop không có reset; §4.2 bước 5 "state theo chuyển động THẬT" sai trên tick backstop | **Liệt kê đủ 5 điểm ghi vị trí** trong §3 (movePlayer `:717–718`, kickoff `:1074–1077`, backstop `:1578–1580`, penalty `:2992–3004`, wall `:3191–3194`); reset tường minh sau backstop (§4.5); §4.2 bước 4 sửa thành displacement THẬT post-clamp (post-pitch-clamp trong movePlayer, post-backstop ở caller); **Q-OPEN-1 tách khỏi phạm vi §4.5** (mover chưa biết → không tuyên bố bao phủ) | §1 (entities), §3 (bảng 5 điểm), §4.1, §4.2 bước 4, §4.5, §13 Q-OPEN-1 | Đối chiếu code: grep `p.x/p.y` toàn `engine/src/` — chỉ 5 chỗ trong `sim.ts`, khớp QC |

### Cần sửa (8/8 đã sửa)

| Finding | Sửa trong v2 | Vị trí draft v2 | Bằng chứng tính lại |
|---|---|---|---|
| M-01 | `v0 = m.vCurr` (không đọc `m.vx/m.vy` — `vx` tới 593 m/s sau backstop, overstated ở biên sân); export `accelTau(acc)` + `TAU_DEC`; thêm `rampedAvgSpeedClipped` (clip tại vCap, t_x) | §6 (bước 1 + code block) | §2.4: vAvg1 standing receiver sprint/jog = 2,38 m/s (mới) vs jog 1,32 (coupling v1) |
| M-02 | Phase 2 ramped đầy đủ: `v1` (tốc độ cuối phase 1), `τ_2` (τ_acc nếu jog ≥ v1, TAU_DEC nếu không), `vAvg2`; truyền qua field `jogSpeedMS` (đổi ngữ nghĩa thành tốc độ trung bình phase 2, không đổi chữ ký `computeLeadPoint`); kiểm tra hội tụ fixed-point (hệ số co ≤ 0,405) | §6 (bước 3), §12 R1, §8 T-L8-06c | §2.4: v1 = 4,24 (đứng yên) / 6,38 (sprint đang chạy); vAvg2 = 4,28 / 5,31; sai số nếu giữ jog thô = 0,11 m / 0,41 m |
| M-03 | TURN_MAX=300, TURN_K=2,0 (cap 2 m/s = 150 °/s ≈ p99 thật 144; 92 ở 4,5; 67 ở 7; 57 ở 8,5); G-L8-6 mới = turn per-tick p99 ≤ 200 °/s (thay frac > 360 rỗng — tham số v1 cho 324 °/s → trượt, tham số v2 cho ≤ 150 → pass) | §4.3, §5, §9.1 G-L8-5/6 | §2.5 |
| M-04 | Định nghĩa G-L8-9 (snap ≤ 203/trận), G-L8-10 (mean lead ≤ 6,31), G-L8-11 (NOT_REACHED ≤ 12) trong §9.2; đánh lại TEST: T-L8-09 = A/B 3 seed, T-L8-10 = 10 seed, T-L8-11 = QC (không còn nhảy 08a→12); thêm T-L8-01b (reset penalty/wall) | §8, §9.2, §11 | Snap mean (155+184+214)/3 = 184,3 → cap 184,3×1,1 = 202,8 ≈ 203 |
| M-05 | Thêm §9.3 bảng dự báo thuận từng cổng; sửa số R3 (0,5 s → 0,67 m sprint/jog, 0,64 m walk; 1 s → 2,38 m / 1,64 m — v1 ghi "~1 m" sai 1,5–2,7× và bỏ sót ca walk); ghi rõ τ nhắm vào số GSR chưa trừ bias; thêm lưu ý selection bias (báo n kèm p50, flag nếu n giảm > 30%) | §9.3 (mới), §12 R3, §5 (TAU_ACC), §11 | §2.6 |
| M-06 | Phân rã reselection theo thành phần: jog-run (58,7%) gần như không đổi (v0 ≈ exec) — lỗi +0,79 m của L5c KHÔNG được sửa bởi L8; sprint-run/moving ~không đổi; đuôi đứng yên rút ngắn (jog −2,1 m, sprint −5,7 m phase 1 ở t0 = 1 s); dự báo mean lead 6,1–6,3 m, cổng borderline; coupling là damage-control, không phải bản sửa mean lead | §6 (mục "Tác động reselection"), §9.3 | §2.4; L5c mix jog-run 58,7% / sprint-run 32,8% (`measure-l5c-lead.json`, QC đã verify) |
| M-07 | Thêm T-L8-00 (fail-check: unit test mới phải FAIL trên control L5b+§1+§2+§3); T-L8-03b (pivot headingCurr=null); diagnostic D-GK + D-CAR trong T-L8-09; T-L8-08a/b/c cơ học (golden vWant / nhịp decide 90 tick / drain) thay review bằng mắt; T-L8-02b thiết kế lại (xem C-02) | §8, §11 | — (thiết kế test, không có số mới) |
| M-08 | Lượng hóa G-L8-8: step accel tối đa 0,20 m/s; step decel jog→walk 0,33, sprint→walk 0,81 nhưng chỉ 1–2 tick đầu hard decel (~0,2% tổng tick → p99 an toàn); tại switch: arrival-coincident ~6% (< 50%) → switch p50 dự báo ≤ ~0,5; thêm diagnostic frac tick \|Δv\| > 0,5 (kỳ vọng < 1%) | §9.1 G-L8-8, §9.3 | §2.7: 5.232 episode/3 trận ≈ 79 arrival/cầu thủ/trận vs 1.268 switch → ~6%; hard-decel tick ~0,2% |

### Khuyến nghị (4/4 đã xử lý)

| Finding | Xử lý | Vị trí draft v2 |
|---|---|---|
| R-01 (drain–ramp watch) | Thêm hàng watch `energyEndMean` vào §9.2 (L5c mean 42,1 — per-seed 42,5/42,2/41,7 trong `measure-l5c-ab.json`; flag nếu < 40) | §9.2, §4.6 |
| R-02 (turn-cap ↔ backstop + thứ tự cập nhật state) | Ghi rõ thứ tự tick: ramp → xoay (dùng vCurr MỚI) → displacement; headingCurr=null gán hWant trước cap; watch `wallBackstopCount` (trung bình 2.734/trận) | §4.3, §9.2 |
| R-03 (band cổng từ GSR amateur chưa lý giải định lượng) | Phân rã band: bias làm mịn 0,24 s + pro nhanh hơn ~20% + H2/amateur chậm. G-L8-1 [0,8, 1,6] = 1,2−0,24−0,16 / 1,2+0,24+0,16; G-L8-2 [2,0, 4,0] = 3,0×0,8−0,24 (làm tròn) / 3,0+0,24+0,76 | §9.1 (ghi chú G-L8-1/2) |
| R-04 (wording §0 "0 occurrence") | Viết rõ "0 occurrence liên quan tới profile tăng tốc" + chú thích "tier" vẫn xuất hiện ở ngữ cảnh khác (two-tier shooting, `delta_tier2`) | §0 bằng chứng 1 |

## §2. Bằng chứng tính lại (script nháp + tính tay)

### 2.1 C-01 — Thiết kế mới đạt được G-L8-1/G-L8-2 (pace 15, acc 14,1, vTop = 8,07 m/s, τ = 1,35 s)

| | Công thức | Kết quả | Cổng |
|---|---|---|---|
| t(4,5) jog-cap | −τ·ln(1−4,5/8,07) = 0,81τ | **1,10 s** | [0,8, 1,6] ✓ |
| t(7,0) sprint | −τ·ln(1−7/8,07) = 2,02τ | **2,73 s** | [2,0, 4,0] ✓ |
| Thiết kế v1 (đối chiếu) | τ·ln(4,5/0,05) = 4,50τ | 6,07 s | ✗ (QC tính 6,09 s với τ=1,35, vTop 8,1 — khớp trong sai số làm tròn) |
| Deadband tương đối 5% (đuôi sprint) | τ·ln(20) = 3,00τ | 4,04 s | Chỉ ảnh hưởng đuôi trên 7,7 m/s, không ảnh hưởng cổng đo ở 4,5/7,0 |

Dải theo pace/acc fixture: t(4,5): 0,87 s (pace 17/acc 17) → 1,44 s (pace 12/acc 12); t(7,0): 1,97 s → 5,00 s ở hai cực (pace 20/acc 17: 1,59 s — ngoài dải vì pace 20 không có trong fixture; pace 10/acc 12: vTop 6,70 < 7,0 nên không bao giờ đạt sprint — đã vậy ở baseline, không phải do L8). Cổng chỉ đặt trên p50 (dân số tập trung ở pace/acc giữa) — xem draft §12 R8.

### 2.2 C-01 — Bằng chứng GSR: đường cong tăng tốc không phụ thuộc effort đích

Script: `gsr-effort-split.py` (cùng định nghĩa episode với `measure-l8-real-gsr.py` đã verify — start = frame cuối < 0,5, timeout 15 s):

| Nhóm episode thật | n | t(4,5) p50 | t(7,0) p50 |
|---|---|---|---|
| Jog-only (peak 4,5–7,0) | 669 | **1,24 s** | — |
| Sprint (peak ≥ 7,0) | 154 | **1,00 s** | **2,96 s** (peak p50 7,16) |
| Tất cả (baseline JSON) | 823 | 1,20 s | 3,00 s |

Chênh t(4,5) giữa hai nhóm = 0,24 s = đúng bias làm mịn — tức sau khi trừ bias hai nhóm gần như trùng nhau. Một đường cong tăng tốc duy nhất cho mọi effort, effort chỉ đặt cap. Đây là cơ sở thực nghiệm của asymptote vTop (thay vì asymptote = effort cap như v1).

### 2.3 C-02 — Metric decel mới tính từ GSR thô

Script: `gsr-midflight-decel.py` (mirror đúng logic episode của `measure-l8-real-gsr.py`: decel start = frame cuối ≥ ngưỡng trước khi episode kết thúc; cùng episode set với decel-to-walk đã verify — kiểm chứng bằng n khớp: 1111 / 198 / 823):

| Metric thật (mới) | n | p50 | Dùng cho |
|---|---|---|---|
| Decel jog 4,5→2,5 | 1111 | **0,40 s** | G-L8-4 [0,25, 0,65]; TAU_DEC = 0,40/1,609 = 0,249 ≈ 0,25 s |
| Decel sprint 7,0→2,5 | 198 | **1,54 s** | Watch Q-OPEN-8 (dự báo mô hình 2,303×0,25 = 0,58 s — gap đã biết) |
| Accel <0,5→4,05 (90% jog cap) | 823 | 0,92 s | Kiểm chéo: mô hình v2 cho −1,35·ln(1−4,05/8,07) = 0,94 s ✓ |
| Accel <0,5→4,275 (95% jog cap) | 823 | 0,96 s | Kiểm chéo: mô hình v2 cho −1,35·ln(1−4,275/8,07) = 1,02 s ✓ (chênh 0,06 s) |

**Số đã tính nhưng LOẠI (ghi rõ để QC vòng 2 khỏi hỏi lại):** decel jog 4,5→3,0 p50 = 0,04 s (n=1111) — bất khả thi vật lý (1,5 m/s trong 0,04 s = 37 m/s²) và mâu thuẫn với 4,5→2,5 = 0,40 s. Nguyên nhân: nhiễu lượng tử hoá vị trí GSR (~1,05×0,68 m) làm tốc độ per-frame dao động ±1–2 m/s, ngưỡng hẹp 1,5 m/s bị trigger bởi nhiễu. Chỉ dùng gap ≥ 2,0 m/s (4,5→2,5) làm anchor. Decel-to-walk 0,64 s (JSON đã verify) vẫn đứng vì gap 2,5 m/s.

**vAllow không sửa được đuôi 4,4 s (tính tay):** quãng phanh từ 4,5 m/s với ABRAKE=4,0 là 2,53 m; thời gian đi hết 2,5 m cuối: có vAllow √(2·4·d) → 1,12 s; không vAllow ở 2,0 m/s → 1,25 s. Chênh chỉ 0,13 s — không thể rút 4,4 s về [0,8, 2,5] s. Đuôi 4,4 s là thời gian đi bộ tới đích xa (decision-layer), không phải phanh — nên decel-tới-dừng rút khỏi cổng, xuống watch (§13 Q-OPEN-7).

### 2.4 M-01/M-02/M-06 — Coupling (t0 = 1 s, τ = 1,35, vTop = 8,1)

| Ca | vAvg1 (phase 1) | v1 (cuối phase 1) | vAvg2 (phase 2, T2 = 0,5 s) | Sai số nếu giữ jog thô |
|---|---|---|---|---|
| Receiver đứng yên, exec jog (v2 mới) | 2,38 m/s | 4,24 m/s | 4,28 m/s | 0,11 m |
| Receiver đứng yên, exec jog (coupling v1) | 1,32 m/s | — | — | — (v1 không có phase 2) |
| Receiver đứng yên, exec sprint (v2 = v1) | 2,38 m/s | 4,24 m/s | 4,28 m/s | 0,11 m |
| Receiver sprint đang chạy (v0 = 4,5) | ~6,9 m/s | 6,38 m/s | 5,31 m/s | 0,41 m |
| Engine hiện tại (không ramp) | 4,5 / 8,1 m/s | — | 4,5 m/s | — |

Công thức: vAvg = vA − (vA−v0)·(τ/T)·(1−e^(−T/τ)); v1 = vTop − (vTop−v0)·e^(−t0/τ), clip tại exec.

### 2.5 M-03 — Cap xoay mới

TURN_RATE(v) = 300/(1+v/2): v=0,5 → 240; v=2 → **150** (≈ p99 thật 144); v=4,5 → 92; v=7 → 67; v=8,5 → 57 °/s. (v1: 540/(1+v/3): 463 / 324 / 216 / 162 / 141 — ở band 2–4,5 m/s gấp 1,5–2,25× p99 thật.)

### 2.6 M-05 — Số R3 đã sửa (từ đứng yên, τ = 1,35, vTop = 8,07)

d(t) = ∫v dt trên đường cong về vTop, clip tại vWant: sprint/jog (cùng đường cong tới 1,09 s) d(0,5 s) = **0,67 m**, d(1 s) = **2,38 m**; walk (clip 2,0 ở t_x = 0,38 s) d(0,5 s) = **0,64 m**, d(1 s) = **1,64 m**. v1 ghi "~1 m" ở 0,5 s (sai 1,5–2,7×, tính lại: d(0,5) = 8,1·[0,5 − 1,35·(1−e^(−0,5/1,35))] = 0,67) và bỏ sót ca walk. Kết luận "rủi ro thấp" giữ nguyên — nay có cả ca walk (1,64 m > 0,5 m).

### 2.7 M-08 — Lượng hóa G-L8-8

- Step accel tối đa 1 tick: (vTop−0)/τ/dt = 8,07/1,35/30 = **0,20 m/s**.
- Step decel jog→walk: 2,5/0,25/30 = **0,33 m/s**; sprint→walk: 6,1/0,25/30 = **0,81 m/s** — chỉ ở 1–2 tick đầu của hard decel; decel episode ~11.102/3 trận → ~20k tick / 10,7M tick ≈ **0,2% < 1%** → p99 ≤ 0,5 an toàn.
- Tại effort switch: arrival tick ≈ 5.232 episode/3 trận ≈ 79/cầu thủ/trận vs 1.268 switch/cầu thủ/trận → arrival-coincident ≈ **6% < 50%** → switch p50 dự báo ≤ ~0,5 m/s (median switch tick là ramp step thường ≤ 0,47).

## §3. Đối chiếu code đã làm (trước khi sửa)

| Dòng QC trích | Xác minh trên disk | Kết quả |
|---|---|---|
| `sim.ts:696–740` movePlayer | Đọc `:696–740` | ĐÚNG: speed = công thức cap, disp cap theo vector magnitude, max pace 20 → 0,315 m/tick |
| `sim.ts:729` peakSpeedInstant | Đọc `:723–730` | ĐÚNG: ghi từ `dx,dy` pre-clamp, max 9,45 — field sạch, QC đúng, v1 sai |
| `sim.ts:1578–1580` backstop | Đọc `:1557–1582` | ĐÚNG: snap tạo sau movePlayer, `p.x = clampedX`, `vx` tính lại từ `preX` |
| `sim.ts:1074–1077` kickoff | Đọc `:1065–1090` | ĐÚNG: placement + `vx = vy = 0` |
| `sim.ts:2992–3004` penalty | Đọc `:2985–3010` | ĐÚNG: đẩy khỏi vòng cấm + `vx = vy = 0` |
| `sim.ts:3191–3194` wall | Đọc `:3185–3205` | ĐÚNG: đặt hàng rào + `vx = vy = 0` |
| `sim.ts:2116–2132` decide | Đọc `:2108–2183` | ĐÚNG: `mExecSpeedMS` từ `sprint/jogSpeedMS`, `computeLeadPoint` + `unreachableLeadDiscount` dùng sprint cap |
| `pass.ts:224–292` pointAtTwoPhase | Đọc `:100–200` | ĐÚNG: `D(t) = exec·min(t,t0) + jog·max(0,t−t0)`; `LeadPointOptions.jogSpeedMS` là field có sẵn — v2 tái dùng field này cho vAvg2 thay vì thêm chữ ký mới |
| `sim.ts:1880` decide 90 tick, `:820` assignEffort, `:779–782` drain | QC đã verify, không trích lại | Giữ nguyên (không đụng trong v2) |

## §4. Phương án đã cân nhắc và bác (ghi để QC vòng 2 khỏi hỏi lại)

1. **Deadband tương đối đơn thuần (QC gợi ý C-01b) + giữ asymptote = effort cap:** t_to_jog = τ·ln(20) = 3,0τ = 4,04 s ở τ=1,35 — vẫn trượt cổng [0,8, 1,6]. Chỉ đổi deadband mà không đổi asymptote là KHÔNG ĐỦ. Phải đổi asymptote (v2) hoặc đổi τ theo effort.
2. **τ tỉ lệ với vWant (τ = vWant/a0):** t_to_jog(95%) = 2,996·τ_jog và t_to_sprint(crossing 7,0) = 1,995·τ_sprint với τ_sprint/τ_jog = 8,1/4,5 = 1,8 → tỉ lệ hai cổng chỉ 1,20 trong khi cổng yêu cầu ~2,5 — hệ phương trình vô nghiệm (τ_jog cần ≤ 0,53 cho G-L8-1 nhưng ≥ 0,56 cho G-L8-2). Bác.
3. **Hai pha tuyến tính + exponential (QC gợi ý C-01c, vSwitch = 4,5 tuyệt đối, a0 = 3,75, τ_tail = 1,52):** khớp cả hai p50 (1,2 / 3,0 s) và tỉ lệ 2,5 — nhưng 4 tham số (a0, vSwitch, τ_tail, τ_dec) so với 1 tham số τ của v2, vSwitch = 4,5 trùng jog cap một cách đáng ngờ, và decel hai pha cũng cần thêm tham số. Bác trong v1 — ghi lại làm phương án dự phòng nếu A/B cho thấy đường cong v2 sai hình dạng (đặc biệt nếu t_to_sprint p50 lệch > 0,5 s khỏi dự báo 2,73 s).
4. **Giữ DECEL_MULT với giá trị khác (vd. 5,4 = 1,35/0,249):** tỉ lệ này so hai τ sống trong hai khung khác nhau (τ_acc về vTop, τ_dec về walk cap) nên không có nghĩa "decel nhanh hơn X lần" — giữ nó chỉ giữ lại confusion của v1. Bác; thay bằng TAU_DEC hiệu chuẩn trực tiếp.
5. **Giữ G-L8-4b decel-tới-dừng nhưng nới band:** band nào cũng không sửa được bản chất metric (đo khoảng cách tới đích, không đo phanh — §2.3: vAllow chỉ rút 0,13 s). Bác; thay bằng cổng arrival trực tiếp + watch.

## §5. Finding nào chưa sửa được — KHÔNG CÓ

16/16 findings đã sửa trong draft v2. Không finding nào bỏ lại với lý do. Các mục còn mở là câu hỏi đo lường cho implement/A/B (không phải finding chưa sửa): Q-OPEN-8 (gap sprint-decel, watch), selection bias t_to_sprint (báo n kèm p50), hiệu chuẩn τ theo pace/acc band trong lúc implement (BLANK đã ghi trong §5 draft).

## §6. File thay đổi trong vòng sửa này (chỉ trong cycle dir L8 — KHÔNG sửa engine, BASELINE, QC report)

| File | Thay đổi | md5 sau sửa |
|---|---|---|
| `DRAFT-L8.md` | Viết lại v2 (changelog đầu file + §0–§14; xem bảng §1) | (xem báo cáo cuối) |
| `FIX-QC-L8-1.md` | File này — mapping + bằng chứng tính lại | (xem báo cáo cuối) |
| `gsr-midflight-decel.py` | Mới — tính decel mid-flight thật từ GSR thô (mirror `measure-l8-real-gsr.py`) | — (script nháp, bằng chứng) |
| `gsr-effort-split.py` | Mới — t(4,5) theo nhóm episode jog-only vs sprint | — (script nháp, bằng chứng) |

Không sửa: `BASELINE-L8.md`, `QC-DRAFT-L8-1.md`, code engine, script đo baseline (chỉ mở rộng metric trong lúc implement theo §11 draft).

---
*Fix report v1→v2, 2026-11-07. Draft v2 chờ QC vòng 2 trước khi implement. Không tuyên bố Done/green_bug_free.*
