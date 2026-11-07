# BASELINE L8 — Tăng tốc / giảm tốc / tốc độ xoay HIỆN TẠI (giai đoạn 1: chỉ đo)

- Ngày đo: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07` (Phần 2 của quyết định "P15 + L8 trước, L6 sau, L7 sau L6", ba chốt "Con quyết đi" 2026-11-07 16:00).
- Engine đo: L5b+§1+§2+§3, md5 lúc đo — sim `cd3b734a059d6df78652caab9e54ecd4`, offball `20d90a4bd13684d5a411aa0c7a9dd1ef`, pass `0850f8c7a3eddc30e14cc9d4d2274e0a`, throwin `3bf96fbb125b01a047ccf7a1117da685` (khớp md5 trong lệnh task; không đổi trong lúc đo).
- Fixture: MU–Arsenal 4-2-3-1, 5400 s, seeds 42/1/2 (cùng setup A/B L5c). Suite không chạy lại trong vòng này (L5c đã ghi 139/141, chỉ 2 d3-gk đỏ đã biết).
- Trạng thái: ☐ Not done — đây là đo + draft, CHƯA implement, CHƯA QC, không tuyên bố Done/green_bug_free.

## §0. Kết luận trước (headline)

| Chỉ số (p50 trừ khi ghi khác) | Engine (sạch, v2/v2b) | Thật (GSR) | Kết luận |
|---|---|---|---|
| t tới jog 4,5 m/s (từ < 0,5) | **0,067 s** (2 tick) | **1,2 s** | Engine nhanh hơn ~18× — tăng tốc tức thì |
| t tới sprint 7,0 m/s (từ < 0,5) | **0,067 s** (2 tick) | **3,0 s** | Engine nhanh hơn ~45× |
| % episode tới jog trong ≤ 0,1 s | **65,7%** | **0,0%** | 2/3 lần tăng tốc là "bật" ngay |
| Giảm tốc tới đi bộ (< 2,0) từ jog | **1,87 s** | **0,64 s** | Engine chậm hơn ~3× (đuôi đi bộ dài) |
| Giảm tốc tới dừng hẳn (< 0,5) từ jog | **4,4 s** | **1,2 s** | Engine chậm hơn ~3,7× |
| Xoay 0,5 s (p90 / p99) | **265 / 360 °/s** | **75 / 144 °/s** | Engine xoay gắt hơn ~3,5× ở đuôi |
| % tick xoay > 360 °/s (lúc chạy > 2 m/s) | **1,57%** | — (xem §5) | Đảo hướng tức thì cả ở tốc độ sprint |
| Tốc độ đỉnh sạch / cầu thủ / trận (median) | **8,34 m/s** | **9,15 m/s** (smoothed) | Đỉnh KHÔNG thấp — chỉ thiếu ramp |
| Sprint tick share | 9,6% | — | — |
| Effort switch / cầu thủ / trận | 1.268 lần | — | Mỗi lần switch là 1 cú nhảy tốc độ (xem §3) |

**Câu kết luận:** tốc độ tối đa của engine đã đúng tầm (8,3 vs 9,2 m/s); cái sai là **hình dạng đường cong**: lên tức thì (2 tick), xuống lê thê (đuôi đi bộ 4,4 s tới dừng hẳn), xoay đảo hướng trong 1 tick. Đây đúng là cơ chế S-12 / FC27 #4 ("ramp tách khỏi tốc độ tối đa") — và số liệu dưới đây chứng minh **ramp tuyến tính (gia tốc hằng số) KHÔNG tái hiện được số thật** (tỉ lệ t_sprint/t_jog thật là 2,5×, tuyến tính chỉ cho 1,56×); phải là đường cong lõm xuống (exponential approach hoặc 2 pha). Xem §6.

## §1. Định nghĩa đo (ghi TRƯỚC khi đo)

Ngưỡng lấy theo thang tốc độ engine hiện tại (movePlayer: walk ~2,0, jog ~4,5, sprint ~8,1 m/s ở pace 15): đứng yên < 0,5; jog 4,5; sprint 7,0 m/s. Tất cả ngưỡng PROVISIONAL.

- **Accel episode:** bắt đầu ở tick cuối cùng speed < 0,5; kết thúc ở tick đầu tiên speed lại < 0,5 (timeout 15 s thì bỏ episode). Chỉ tính episode có peak ≥ 4,5 m/s. Ghi t_to_jog (lên ≥ 4,5 lần đầu), t_to_sprint (lên ≥ 7,0 lần đầu), peak, thời lượng.
- **Decel episode:** bắt đầu ở tick cuối cùng speed ≥ 7,0 (bản sprint) hoặc ≥ 4,5 (bản jog); kết thúc ở tick đầu tiên speed < 0,5 (dừng hẳn) — v2; và bản **decel-to-walk** (v2b): kết thúc ở tick đầu < 2,0 m/s (phanh về tốc độ đi bộ).
- **Turn rate:** |Δheading| °/s giữa 2 tick liên tiếp khi speed > 2 ở cả 2 tick; cộng dồn cả turn cửa sổ 0,5 s (15 tick) khi speed > 2 suốt. Heading = hướng displacement khi speed > 0,5.
- **Effort switch:** số lần effort đổi + |Δv| ngay tại tick đổi.
- **Snap tick:** displacement > 0,35 m/tick (cap vật lý: sprint tối đa 9,45 m/s ở pace 20 → 0,315 m/tick; 0,35 có biên). Snap được ĐẾM RIÊNG và LOẠI khỏi mọi thống kê khác (lý do §2).
- **Sustained 1 s:** displacement mỗi 30 tick; giây nào chứa snap thì loại (đếm riêng).

## §2. Phát hiện trong lúc đo — số v1 bị nhiễm snap, phải đo lại bằng displacement (v2)

### 2.1 V1 đo từ `p.vx/p.vy` — SAI

`measure-l8-baseline.ts` (v1) đọc `p.vx/p.vy` sau mỗi `step()`. Kết quả: `peakSpeedInstant` median 40–43 m/s (seed 42/1), |Δv| max 576 m/s. Vô lý vật lý → chẩn đoán bằng `diag-teleport.ts` (seed 42, quét tick đầu tiên có |v| > 12 m/s):

- Tick 9969 Mainoo: 91,7 → 87,7 (4,0 m trong 1 tick = 118 m/s), ngay sau pass dài; tick 10531 Šeško 94 m/s; tick 10927 Rice 143 m/s — tất cả đều là runner m1 ngay sau pass, bị **snap ngược về vạch việt vị** (wall/retreat backstop, AMEND-D, `sim.ts` ~1574–1582: `p.x = clampedX`, `p.vx` tính lại từ `preX`).
- File v1 (`measure-l8-baseline.json`, md5 `01fbfdbf…`) được **GIỮ LẠI để đối chiếu nhưng GHI RÕ KHÔNG DÙNG** cho peak/dv/turn. Hai lỗi của v1: (1) đo từ `vx` (nhiễm snap backstop); (2) stepping tay **quên half-time rest +12 energy ở tick 81000** (lỗi IMPLEMENT-L5c BƯỚC 5 đã cảnh báo; v2 đã sửa, mirror `Sim.run()`).

### 2.2 Snap tách làm 3 loại (`diag-snap-split.ts`, seed 42, 155 snap tick)

| Loại | Cách nhận diện | n/trận (seed 42) | Độ lớn p50 / max |
|---|---|---|---|
| (a) backstop snap | \|vx\| ≈ tốc độ displacement (vx tính lại sau clamp) | 52 | 118 / 593 m/s (3,9 / 19,8 m trong 1 tick) |
| (b) restart placement | \|vx\| ≈ 0 sau step (kickoff/penalty/wall đặt lại vị trí rồi reset vx=0) | 75 | 309 / 1.740 m/s (tới 58 m — đặt lại đội hình) |
| (other) pass-tick receiver | displacement ~13–16 m/s, \|vx\| ~7,5–8,1, đúng tick pass tới cầu thủ đó | 28 | 13–16 m/s (~0,5 m/tick: gấp đôi 1 bước sprint) |

- (b) là **by design** (kickoff 4 lần/trận seed 42 = start + 3 bàn; penalty 1) — không phải bug, nhưng làm mọi metric "peak tức thời" đo từ displacement đều nhiễm nếu không loại.
- (other) **CHƯA giải thích được bằng đọc code tĩnh**: receiver của pass vừa phát di chuyển ~0,5 m trong đúng tick đó (gấp đôi 1 bước sprint 0,257 m), trong khi `movePlayer` chỉ gọi 1 lần cho non-carrier (`sim.ts:1557`; lần 2 ở `:1704` chỉ cho carrier) và `launchFlight` không đổi vị trí cầu thủ. Ghi là **câu hỏi mở Q-OPEN-1** cho implementer/QC (xem DRAFT-L8 §8). Không ảnh hưởng baseline sạch vì các tick này đã bị loại khỏi v2/v2b (disp > 0,35 m).
- Hệ quả cho metric cũ: **`peakSpeedInstant` (Stage K, đo từ `vx`) là metric NHIỄM** — nó ghi snap backstop (a), không phải tốc độ chạy. Mọi cổng dùng peak phải dùng **peakClean đo từ displacement, loại snap** (v2), và L8 phải sửa `peakSpeedInstant` để loại snap tick (xem DRAFT-L8 REQ-L8-07).

### 2.3 V2 đo từ displacement + loại snap — số chính

`measure-l8-baseline-v2.ts` (+ `measure-l8-baseline-v2b.ts` bổ sung decel-to-walk / tỉ lệ accel tức thì / turn theo band / snap theo vị trí). Snap/trận: 155/184/214 (seeds 42/1/2; tổng 553, tỉ lệ 0,005% số player-tick — ít nhưng đủ nhiễm mọi metric max/median peak nếu không loại).

## §3. Số liệu engine (sạch — v2/v2b, 3 seed, 10.692.000 player-tick)

| Metric | n | mean | p50 | p90 | p99 | max |
|---|---|---|---|---|---|---|
| t_to_jog (s) | 5.232 | 1,44 | **0,067** | 3,73 | 21,6 | 117,1 |
| t_to_sprint (s) | 2.522 | 1,17 | **0,067** | 3,53 | 12,6 | 60,9 |
| peak episode (m/s) | 5.232 | 6,93 | 6,97 | 8,01 | 8,56 | 10,47 |
| duration episode (s) | 5.232 | 7,98 | 7,53 | 13,5 | 21,6 | 117,1 |
| decel tới dừng, từ sprint (s) | 3.864 | 6,50 | 4,6 | 14,6 | 36,6 | 91,7 |
| decel tới dừng, từ jog (s) | 8.563 | 6,66 | **4,4** | 15,7 | 39,2 | 93,0 |
| decel tới đi bộ, từ jog (s) | 11.102 | 3,61 | **1,87** | 9,8 | 24,0 | 69,0 |
| decel tới đi bộ, từ sprint (s) | 4.922 | 3,59 | **2,13** | 9,4 | 20,7 | 77,2 |
| turn / tick (°/s) | 5.514.658 | 61,4 | 0 | 10,9 | 3.110 | 5.400 |
| turn 0,5 s (°/s) | 5.112.376 | 47,7 | 0 | **265** | 360 | 360 |
| \|Δv\| / tick (m/s) | 10.691.447 | 0,032 | 0 | 0 | 1,67 | 8,62 |
| \|Δv\| tại effort switch (m/s) | 83.653 | 2,52 | 2,29 | 3,79 | 6,56 | 8,62 |
| sustained 1 s (m/s) | 355.811 | 2,21 | 2,00 | 4,21 | 7,08 | 8,62 |
| peakClean / cầu thủ / trận (m/s) | 66 | 8,38 | **8,34** | 9,98 | 10,47 | 10,47 |
| peakRaw / cầu thủ / trận (m/s, có snap) | 66 | 848 | 786 | 1.579 | 1.751 | 1.751 |

- Tỉ lệ accel tức thì (v2b): t_to_jog ≤ 0,1 s: **65,7%**; ≤ 0,5 s: 70,3%; ≤ 1 s: 76,0%. t_to_sprint ≤ 0,1 s: 65,1%; ≤ 1 s: 77,4%.
- Turn theo band tốc độ (v2b, p99): 2–4,5 m/s: 3.359 °/s; 4,5–7: 2.700 °/s; > 7: 2.700 °/s — **đảo hướng tức thì xảy ra ở MỌI band, kể cả sprint** (p90 theo band chỉ 9/32/47 °/s: đa số tick không xoay, nhưng đuôi 1% là đảo hướng 90–180° trong 1 tick).
- Tỉ lệ tick xoay (lúc chạy > 2 m/s): > 90 °/s: 2,46%; > 180 °/s: 1,84%; > 360 °/s: 1,57%.
- Effort switch: **83.653 lần / 3 trận = 1.268 / cầu thủ / trận**; |Δv| tại switch p50 2,29 m/s — mỗi lần đổi effort là 1 cú nhảy tốc độ ~2,3 m/s trong 1 tick (bằng đúng chênh lệch cap jog→sprint / walk→jog).
- Speed histogram theo effort (v2b, bin 0,5 m/s): jog tập trung 3,0–4,5 m/s; walk có 2,79M tick ở 0–0,5 m/s (đứng yên nhưng mang nhãn walk) + 1,59M tick ở 1,5–2,0; sprint rải 2,5–8,5 m/s, có ~135k tick mang nhãn sprint nhưng speed < 2,5 m/s (tới đích rồi, displacement nhỏ).
- Sprint tick share 9,6% (khớp L5c A/B: 0,095–0,096).
- Snap / cầu thủ / trận theo vị trí (v2b): MF 13,6; FW 9,6; DF 4,8; GK 3,7 — MF/FW snap nhiều nhất (backstop + kickoff placement).
- peakClean max 10,47 m/s **vượt cap sprint lý thuyết 8,62 m/s của fixture này** (pace max 17 → (0,073+17/20×0,102)×1,8×30 = 8,62): phần vượt là clamp backstop dưới ngưỡng snap (0,35 m/tick) cộng vào displacement — caveat phương pháp, không phải tốc độ chạy thật. Cap locomotion thật của fixture = 8,62 m/s (khớp sustained-1s max = 8,62 đúng từng chữ số).

Per-seed (ổn định qua 3 seed — không phải nhiễu 1 seed): t_to_jog p50 = 0,067 cả 3 seed; decel-tới-đi-bộ từ jog p50 = 1,93 / 1,80 / 1,90 s; snap = 155 / 184 / 214; wallBackstop = 2.966 / 2.428 / 2.809; retreatBackstop = 170 / 127 / 102.

## §4. Số liệu thật (SoccerTrack GSR, match 117093 H1, phút 1:00–11:00)

Nguồn: `cycles/cycle-press-gsr-2026-11-07/gsr-window-press-10min.json` (15.001 frame @25 fps, 22 track — cùng cửa sổ DIAG-PRESS-GSR). Script: `measure-l8-real-gsr.py` (+ bổ sung `measure-l8-real-gsr-v2b.log`).

- Vận tốc: sai phân trung tâm ±6 frame (0,48 s). Lưới lượng tử hoá ~1,05×0,68 m nên KHÔNG dùng frame-to-frame. **Bias: làm mịn kéo dài thời gian tăng/giảm tốc đo được ~0,24 s (nửa cửa sổ); số báo cáo KHÔNG trừ bias** — tức số thật "đúng" còn nhanh hơn số ghi ~0,24 s, và gap vs engine (0,067 s) vẫn lớn hơn bias 5–10 lần.
- Trận amateur (SoccerTrack), KHÔNG phải pro — peak thấp hơn pro là bình thường; nhưng **hình dạng đường cong** (tỉ lệ t_sprint/t_jog, tỉ lệ decel/accel) ít phụ thuộc trình độ hơn giá trị tuyệt đối.

| Metric (thật) | n | mean | p50 | p90 | p99 | max |
|---|---|---|---|---|---|---|
| t_to_jog (s) | 823 | 1,47 | **1,2** | 2,88 | 5,16 | 6,84 |
| t_to_sprint (s) | 154 | 3,50 | **3,0** | 6,32 | 10,72 | 11,08 |
| peak episode (m/s) | 823 | 5,72 | 5,21 | 7,16 | 9,20 | 11,26 |
| duration episode (s) | 823 | 6,42 | 5,8 | 11,84 | 14,44 | 14,96 |
| decel tới dừng, từ sprint (s) | 189 | 4,33 | 3,24 | 8,32 | 20,32 | 28,48 |
| decel tới dừng, từ jog (s) | 892 | 1,55 | **1,2** | 3,12 | 5,48 | 9,6 |
| decel tới đi bộ, từ jog (s) | 1.111 | 0,83 | **0,64** | 1,52 | 2,92 | 3,92 |
| decel tới đi bộ, từ sprint (s) | 198 | 2,68 | **2,08** | 5,56 | 8,64 | 13,44 |
| turn 0,5 s (°/s) | 129.314 | 34,9 | 30,0 | **75,3** | 144,1 | 360 |
| peak / cầu thủ (smoothed, m/s) | 22 | 9,15 | 9,20 | 9,73 | 11,26 | 11,26 |
| peak / cầu thủ (cửa sổ 1 s, m/s) | 22 | 8,11 | 8,41 | 9,06 | 9,55 | 9,55 |

- Tỉ lệ accel tức thì (thật): t_to_jog ≤ 0,1 s: **0,0%**; ≤ 0,5 s: 19,6%; ≤ 1 s: 44,0%. t_to_sprint ≤ 0,1 s: 0,0%; ≤ 1 s: 8,4%.
- Chỉ 154/823 episode (19%) đạt tới 7 m/s — ở giải amateur, sprint 7 m/s là hiếm; p50 t_to_sprint 3,0 s đo trên nhóm nhỏ này.
- Turn per-frame (25 fps) KHÔNG dùng được: p50 0, p90 414 °/s — nhiễu lượng tử hoá (heading nhảy khi vận tốc làm mịn đổi hướng giữa các frame). Chỉ turn cửa sổ 0,5 s là so được.

## §5. Bảng gap (engine sạch vs thật — cùng định nghĩa, cùng ngưỡng)

| # | Chỉ số | Engine | Thật | Gap |
|---|---|---|---|---|
| G1 | t_to_jog p50 | 0,067 s | 1,2 s | **17,9×** |
| G2 | t_to_sprint p50 | 0,067 s | 3,0 s | **44,8×** |
| G3 | t_to_jog ≤ 0,1 s | 65,7% | 0,0% | +65,7pp |
| G4 | decel tới đi bộ từ jog p50 | 1,87 s | 0,64 s | **2,9×** |
| G5 | decel tới dừng từ jog p50 | 4,4 s | 1,2 s | **3,7×** |
| G6 | decel tới đi bộ từ sprint p50 | 2,13 s | 2,08 s | ~bằng (xem §6) |
| G7 | turn 0,5 s p90 / p99 | 265 / 360 °/s | 75 / 144 °/s | **3,5× / 2,5×** |
| G8 | peak / cầu thủ median | 8,34 m/s | 9,15 m/s (smoothed) | engine thấp hơn 9% — trong biên (amateur vs FM pro) |
| G9 | sustained 1 s p99 | 7,08 m/s | 9,55 m/s max (cửa sổ 1 s) | engine thấp hơn — nhưng fixture pace max 17 cap 8,62 (xem §3) |

Lưu ý G6: decel từ sprint về đi bộ ở p50 thì ~bằng thật (2,13 vs 2,08), nhưng mean (3,59 vs 2,68) và p90 (9,4 vs 5,6) thì engine tệ hơn nhiều — đuôi dài do "đuôi đi bộ" (cầu thủ engine sau khi hết sprint thì jog/walk lòng vòng rồi mới dừng; xem §3 decel-tới-dừng p90 15,7 s).

## §6. Suy luận thiết kế rút ra từ baseline (để DRAFT-L8 dùng — không phải đoán mò)

1. **Ramp tuyến tính bị loại bằng số liệu.** Với gia tốc hằng số a: t_jog = 4,5/a, t_sprint = 7/a → tỉ lệ 1,56×. Thật: 3,0/1,2 = **2,5×**. Với exponential approach v(t) = vMax(1−e^{−t/τ}) về đích sprint 8,1 m/s: t(4,5) = 0,81τ, t(7) = 2,0τ → tỉ lệ **2,46× ≈ 2,5× thật**. → L8 dùng exponential approach (hoặc tương đương 2 pha), KHÔNG dùng gia tốc hằng số.
2. **τ suy ra từ số thật:** t_to_jog 1,2 s = 0,81τ → τ ≈ 1,48 s (chưa trừ bias làm mịn +0,24 s → τ "đúng" ≈ 1,2 s). DRAFT-L8 lấy τ theo FM acceleration (xem DRAFT §4) và hiệu chuẩn lại trong lúc implement.
3. **Giảm tốc nhanh hơn tăng tốc ~1,9× (thật):** decel-tới-đi-bộ từ jog 0,64 s vs accel-tới-jog 1,2 s → DECEL_MULT ≈ 1,9 PROVISIONAL.
4. **Xoay phải phụ thuộc tốc độ:** engine đảo hướng 90–180° trong 1 tick ở cả band sprint (p99 2.700 °/s ở > 7 m/s). Thật: turn 0,5 s p99 chỉ 144 °/s. Cần cap tốc độ xoay theo tốc độ chạy (chạy càng nhanh càng khó xoay).
5. **Dừng hẳn phải có phanh đón đầu (arrival braking):** engine decel-tới-dừng p50 4,4 s vì cầu thủ chỉ dừng khi đã tới đích (displacement = 0 khi hết đường đi), không phanh trước. Cần giới hạn tốc độ theo khoảng cách tới đích (vAllow = √(2·a·d)).
6. **Đỉnh không phải vấn đề:** peakClean 8,34 vs thật 9,15 — ramp KHÔNG được hạ tốc độ tối đa (bất biến: τ chỉ đổi cách tiếp cận vWant, không đổi vWant). Đây cũng là bài học FC27 (profile lấn pace thô là lỗi EA đã phải sửa — xem DRAFT-L8 §2).
7. **Lead projection bị ảnh hưởng trực tiếp:** `computeLeadPoint` (AMEND-B §1.2) dùng `jogSpeedMS/sprintSpeedMS` = tốc độ tức thì. Khi receiver còn đang ramp, tốc độ trung bình trong flight thấp hơn exec → lead tính xa hơn thực tế → NOT_REACHED có thể tăng (L5c đang đúng biên 10,0). L8 phải coupling lead với ramp (xem DRAFT-L8 REQ-L8-06), không được ship ramp mà giữ lead cũ.

## §7. Cross-check timeline seed 8 (live, L5b+§1) — chỉ để tham chiếu, KHÔNG dùng làm số chính

- File: `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (5.401 frame @1 s, md5 `82f10080…`).
- Trường `speed_m_s` trong timeline **nhiễm teleport**: max 60,6 m/s, |Δv| max 56,9 m/s. Đếm từ vị trí (x,z): 47 player-second displacement > 12 m; 64 lần 9–12 m; 1.437 lần 7–9 m (restart repositioning + snap, xem §2.2).
- Tính lại từ vị trí, loại teleport > 12 m (`measure-l8-seed8-timeline-v2.py`): peak 1 s median 8,6 m/s (max 11,99 — vẫn nhiễm near-teleport 9–12 m, không tin được); turn 1 s p90 163 °/s, 18,7% số giây chạy xoay > 90° (cùng hướng với per-tick: xoay gắt). **Kết luận: timeline 1 s KHÔNG đo được ramp (độ phân giải 1 s nuốt mọi tăng tốc < 1 s); số chính là per-tick v2/v2b.**

## §8. File đo (cycle dir — KHÔNG sửa file chung nào)

| File | Nội dung | md5 |
|---|---|---|
| `measure-l8-baseline.ts` | v1: đo từ vx/vy — NHIỄM SNAP, chỉ giữ để đối chiếu | — (xem §2.1) |
| `measure-l8-baseline.json` | v1 output — KHÔNG DÙNG cho peak/dv/turn | `01fbfdbfd175b43a175d9b48cdb75a2c` |
| `measure-l8-baseline-v2.ts` | v2: displacement + loại snap + half-time rest | — |
| `measure-l8-baseline-v2.json` | **v2 output — SỐ CHÍNH engine** | `a876844aeea93efeaa302c002de584f5` |
| `measure-l8-baseline-v2b.ts` | v2b: decel-to-walk, tỉ lệ accel, turn theo band, snap theo vị trí | — |
| `measure-l8-baseline-v2b.json` | **v2b output — SỐ CHÍNH engine (bổ sung)** | `35423c9daa4a7b922ddf599e90852528` |
| `measure-l8-real-gsr.py` | Đo thật từ GSR (±6 frame central difference) | — |
| `measure-l8-real-gsr.json` | **Output thật (chính + supplement v2b)** | `3cbda5724d151680dedaca7ae9beddc2` |
| `measure-l8-seed8-timeline.py` / `-v2.py` | Cross-check timeline seed 8 (v1 dùng speed_m_s nhiễm; v2 tính lại từ vị trí) | — |
| `measure-l8-seed8-timeline-v2.json` | Output cross-check seed 8 | `7bacf82e414e9f1daf154b41f450428c` |
| `diag-teleport.ts` / `.log` | Chẩn đoán snap đầu tiên (seed 42) | log `660605582af8404418a72d557a41ce0a` |
| `diag-snap-split.ts` / `.log` | Phân tách snap (a)/(b)/(other), seed 42 | log `bb1b06bbe7267a5443a6804442929c81` |
| `measure-l8-real-gsr-v2b.log` | Số thật bổ sung (decel-to-walk + tỉ lệ accel) | — |

## §9. Lỗi phương pháp đã bắt trong lúc đo (ghi để vòng sau khỏi lặp)

1. **Đo từ `vx` thay vì displacement** (v1): `vx` là tốc độ "khai báo" sau clamp, không phải chuyển động thật; backstop snap làm `vx` tới 593 m/s. Bài học: baseline chuyển động luôn đo từ **vị trí trước/sau**, không tin trường vận tốc.
2. **Quên half-time rest khi stepping tay** (v1; v2 đã sửa): `Sim.run()` cộng +12 energy ở tick 81000 — script stepping tay phải mirror đúng dòng đó (IMPLEMENT-L5c BƯỚC 5 đã cảnh báo, v1 vẫn mắc).
3. **`pkill -f` giết luôn shell của mình** (lúc kill v2 để sửa lỗi 2): pattern match cả dòng lệnh chứa tên script. Bài học (đã có trong AGENTS.md): kill bằng PID cụ thể, không `pkill -f`.
4. **Turn per-frame trên GSR là nhiễu**: p50 0 / p90 414 °/s do lưới lượng tử hoá — chỉ turn cửa sổ 0,5 s mới so được. Bài học: metric xoay thật phải đo trên cửa sổ ≥ 0,5 s.
5. **Timeline 1 s không đo được ramp**: độ phân giải 1 s nuốt mọi tăng tốc < 1 s; trường `speed_m_s` nhiễm teleport tới 60 m/s. Bài học: cross-check timeline chỉ để xem hướng, không lấy số chính.
