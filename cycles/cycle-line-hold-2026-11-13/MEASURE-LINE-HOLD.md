# T3 — Đo chất lượng shape: line-hold T2 (ee7b290)

- **Cycle:** `cycle-line-hold-2026-11-13` — T3 (measurement)
- **Đối tượng đo:** engine line-hold T2, commit `ee7b290`, branch `feat/line-hold-4231`,
  deploy live 19:18 13/11, version `271e54c0`, seed 8, MU 0–1 Arsenal (Eze 8:39)
- **Câu hỏi của ba (19:26, sau khi xem live trên Find N5):** "Khối đội hình tệ quá.
  Còn chưa thấy shape đâu."
- **Kết quả đo:** đúng — khối đội hình tệ ở mức đo được, và tệ nhất đúng ở chỗ ba nhìn thấy.
  Báo cáo này biến verdict đó thành số: tệ ở đâu, line nào, phase nào, cầu thủ nào.
- **Trạng thái cycle:** ☐ Not done (QC vòng 7 FAIL — xem `audit/vong-07/audit_7.md`).
  T3 này là đo, không phải fix; không sửa code/design/IMPLEMENT.

## 0. Kiểm instruction + phương pháp

- **Instruction check (19:28):** đã đọc lại cả hai nguồn trước khi đo — Drive `.instruction`
  `AGENTS.md` (md5 `a97ea92186d5745812e84744b34c8b77`, tải qua Google Drive CLI) byte-identical
  với mirror local `~/workspace/instruction/` (mirror 2026-10-16). **Không mâu thuẫn.**
- **Phạm vi cây đo:** mọi số trong báo cáo này đo trên cây **đã commit ee7b290**
  (probe chạy 19:28–19:30; timeline deploy 271e54c0). Trong lúc T3 đo, working tree
  đang có **fix round 7 chưa commit** (sửa theo QC vòng 7: `REST_DEFENCE_BOX`,
  `isSetPieceFrozen`, `restDefenceWarnings` trong `engine/src/line-hold.ts` /
  `sim.ts` / `types.ts` — không phải do T3 sửa, T3 không chạm engine).
  Fix round 7 chạm đúng 2 caveat của T3 (cờ frozen F-09, warning rest-defence F-08)
  nên sau khi round đó commit, các số liên quan set piece + rest-defence warning
  cần đo lại — các số khác (P1, break, D1–D8) không bị ảnh hưởng vì chúng đo trên
  ee7b290 đã deploy.
- **Phạm vi đo theo QC vòng 7 (audit_7.md, FAIL):** chỉ P1/P4/P4b/D1–D8.
  - **P2/P3: KHÔNG ĐO ĐƯỢC** — 0 prediction trong trace (design không có quy tắc sinh
    prediction, QC F-02). Không báo hit rate 0, không bỏ trống.
  - **D9: KHÔNG chọn gain** — mọi gain đều tệ đi; nhãn D9 trong báo cáo B-21 là sai phép đo
    (đo drift chung, không phải hiệu ứng sau-kéo; ở g=0 vẫn báo 68,7%). D9 ở đây chỉ báo
    dưới tên **drift proxy** (QC F-04).
  - **F-01** (công thức kéo anti-restoring) đang chờ ba quyết — chưa có gì thay đổi cho phép đo.
- **Dữ liệu dùng (không chạy lại suite / A/B 10 seed — đã có sẵn):**
  - `ab-linehold.json` + `ab-baseline.json` (A/B 10 seed [42,1..9], g_pull=0)
  - `b21.json` (B-21: D9 theo gain)
  - `t3-probe-seed8.json` — probe T3 tự chạy: seed 8, full match 5.400 s, g_pull=0
    (116.911 transitions, 1.306.775 samples, 10.800 summaries; chạy 60,2 s; script
    `probe-t3-perline.ts`). Đây là lần chạy mới DUY NHẤT, vì dữ liệu per-line/per-phase
    chưa có sẵn — mọi thứ khác đều tái dùng dữ liệu cũ.
  - Timeline deploy seed 8 `viewer-3d/timelines/mu-ars-full-seed8-l5c.json`
    (5.401 frame, 1 Hz) + timeline backup P1 `mu-ars-full-seed8-p1s7-live-backup-20261113.json`.
  - Script phân tích: `t3-analyze.py` (output đầy đủ: `t3-analysis.txt`, 647 dòng).
- **Quy ước đo (ghi rõ, không giấu):**
  - Nhãn phase trong timeline = phase của đội CÓ BÓNG. Đội không bóng được suy ra:
    opp. organised_attack/progression/build_up → organised_defence;
    opp. attacking_transition → defensive_transition (xấp xỉ — xem §11).
  - Khung home: MU x = frame_x + 55, y = frame_z + 34; ARS mirror x' = 55 − frame_x,
    y' = 34 − frame_z. Slot theo số áo; DC trái/phải gán theo y trung bình (de Ligt/Saliba = LCB).
  - Kênh T/TG/G/PG/P: dải proxy ±8 m quanh mốc anchor (T<18, TG 18–30, G 30–38, PG 38–50,
    P>50) — **B-22 BLANK** nên biên kênh chưa có; verdict chỉ tính khi lệch lớn (>1 dải),
    lệch sát biên (±2 m) không tính là finding.
  - Độ dài nghỉ của line = khoảng cách giữa 2 anchor §1.1 (proxy cho L0; **L0 thật BLANK B-01**).
  - Đứng yên = speed < 0,5 m/s (cùng ngưỡng với exporter).
  - Cửa sổ set piece = [t, t+10 s] sau free_kick/corner/throw_in/goal_kick/kickoff —
    **627/5.401 frame (11,6%) bị loại khỏi thống kê shape** (F-09: không có cờ frozen,
    trạng thái trong set piece vẫn tính như đá mở nếu không loại).
  - Ma trận §3.8 = trạng thái nghỉ DỰ KIẾN để đối chiếu, không phải output code phải trả ra.
    Phép so sánh actual-vs-matrix cho P1/D5: tỉ lệ sample ở đúng trạng thái nghỉ của ma trận
    (§3.8), tính từ `sampleAgg` — xem §7.
  - recvDisp/recvStatic đo từ timeline 1 Hz: vị trí lúc đá = frame cuối TRƯỚC lúc đá
    (sớm tới 1 s) → recvDisp là cận trên, lead là cận dưới; xem §9.

## 1. Headline — khối đội hình tệ ở đâu (7 điểm)

| # | Phát hiện | Số |
|---|-----------|-----|
| 1 | **Trục giữa sập thành một đường thẳng.** Cả 4 người trục giữa (LDM, RDM, CAM, ST) đứng ở y≈34 trong MỌI phase — 2 pivot không tách ngang bao giờ. Đây là failure mode design đã đặt tên từ trước (Q-03 / LD-1: "MID 4 giả — chỉ 3 người thật") và T3 xác nhận nó xảy ra ở mọi bucket có kênh cố định. | LDM/RDM sai kênh 16/16 bucket; y pivot 32,9–37,4 (tâm 34) |
| 2 | **Khung hình ba xem (t=2706 s, 45:06): 5 cầu thủ MU chồng lên nhau tại đúng 1 điểm** — LB, LCB, LDM, RDM, CAM cùng đứng trong vòng 2,1 m quanh bóng; LB—LCB dài 0,0 m, LDM—RDM 0,1 m. Không phải 1 frame lạ: 41,3% số frame có ≥1 cặp cùng đội đứng cách nhau <1 m; ≥5 người cùng đội vây bóng trong 5,2% số frame. | §2 |
| 3 | **Line pivot LDM—RDM "đứt" 401 lần/trận (66,5% tổng số break), gấp 13 lần line đứng thứ hai** — nhưng 89% thời gian phòng ngự nó đứt vì lý do cấu trúc (tam giác duy nhất của nó suy biến + 2 cạnh kề bị N-rest ở organised_defence), không phải vì pivot đứng sai. Đo break mà không tách cơ chế này sẽ đọc sai hoàn toàn. | §4 |
| 4 | **Line chỉ ở đúng trạng thái nghỉ của ma trận §3.8 khoảng 1/3 thời gian** (33–40% tùy phase; tốt nhất defensive_transition 58%). Còn lại là excursion — block sống trong trạng thái lệch nhiều hơn ở trạng thái nghỉ. GIỮ chỉ 13,8% ở organised_defence. | §7 |
| 5 | **Hàng công đứng yên khi tấn công:** LW/CAM/RW đứng yên 45–50% thời gian ở organised_attack. Toàn đội đứng yên 24–26% (thật 7,5%). Hậu vệ cánh không dâng khi tấn công (x≈30–33, ngang CB, thay vì vào hàng 6 của 2-2-6); cặp CB bó lại còn 8–11 m khi phòng ngự (nghỉ 16 m). | §3, §9 |
| 6 | **Nhấp nháy (flicker) nặng:** 49.236/116.911 transition (42,1%) là flip-back trong 5 s; không có hysteresis (OF-4, N=1). D7 không đo được như thiết kế — mọi line đều "phản ứng" sau 2,6 s như nhau, không có thứ tự lan truyền nào. | §7 |
| 7 | **Build-up gần như không tồn tại:** 76/5.401 frame (1,4%); MU chỉ 8 frame. Line phase KÍCH HOẠT chỉ 5,3% số sample build-up; build-up cũng là phase có tỉ lệ NGẮT-đứt cao nhất (10,9%). | §4, §7 |

**Kết luận một câu:** shape không thấy được vì (a) trục giữa không có chiều rộng,
(b) cả khối đổ dồn về bóng thay vì giữ vị trí, (c) hàng công đứng yên khi có bóng.
Cả ba đều nằm NGOÀI tầm của line-hold v1: (a) cần anchor biến dạng theo phase (B-19,
hiện null) + quyết F-01; (b) cần lớp pressing/contain; (c) cần off-ball movement.
Line-hold v1 chỉ đo — với g_pull=0 nó không kéo gì cả, và A/B chứng minh nó không làm
thay đổi trận đấu (bit-identical với baseline).

## 2. Khung hình ba xem — t=2706 s (45:06), ARS tấn công, organised_attack

Bóng ở chân Saka (frame (−30,8; −7,5)). Vị trí MU theo khung home:

| Slot | Cầu thủ | x | y | v (m/s) | Ghi chú |
|------|---------|---|---|---------|---------|
| GK | Lammens | 2,0 | 30,0 | 0,14 | |
| LB | Shaw | 23,8 | 26,0 | 3,54 | **trùng vị trí LCB** |
| LCB | de Ligt | 23,8 | 26,0 | 3,55 | **trùng vị trí LB** |
| RCB | Yoro | 17,4 | 35,8 | 0,06 | đứng yên |
| RB | Mazraoui | 26,4 | 56,9 | 1,74 | |
| LDM | Baleba | 25,9 | 26,0 | 3,71 | **trùng cụm** |
| RDM | Mainoo | 25,9 | 26,0 | 4,03 | **trùng cụm** |
| CAM | Fernandes | 26,2 | 25,9 | 4,68 | **trùng cụm** |
| LW | Rashford | 42,0 | 21,0 | 3,63 | gần ST |
| RW | Amad | 62,0 | 55,7 | 0,00 | đứng yên, một mình |
| ST | Šeško | 43,3 | 22,6 | 3,95 | gần LW |

- **5 người (LB, LCB, LDM, RDM, CAM) đứng trong vòng 2,1 m quanh điểm (25,9; 26,0) —
  đúng vị trí bóng theo khung home (24,2; 26,5).** Cả 5 cùng chạy về bóng (v 3,5–4,7 m/s),
  không ai giữ shape, không khoảng contain.
- Line dài: LB—LCB **0,0 m** (nghỉ 16,0), LDM—RDM **0,1 m** (nghỉ 14,0),
  LDM—CAM **0,3 m** (nghỉ 27,0), RDM—CAM **0,3 m** (nghỉ 13,0), LW—ST 2,1 m (nghỉ 26,6).
- Tam giác: LB—LCB—LDM **0,0 m²** (nghỉ 116), LDM—CAM—LW **0,3 m²** (nghỉ 297),
  LDM—LW—LB 4,9 m² (nghỉ 467), RDM—CAM—RW 4,9 m² (nghỉ 143).
  Chỉ CAM—ST—RW (313,4; nghỉ 165) và RDM—RW—RB (550,3; nghỉ 453) còn diện tích.
- Hull MU **1.282 m²** (ARS cùng frame: 2.531 m²); x-spread 60,0 m, z-spread 35,9 m.
- ARS cùng frame giữ shape tốt hơn hẳn: mọi line 0,85–1,28× nghỉ trừ LDM—CAM 1,71×,
  RDM—CAM 2,47× (Eze đã dâng cao x=89,8); LDM—RDM đúng 14,0 m = nghỉ.
- **Đây không phải 1 frame lạ** — xem §8 (swarm/stack): ≥5 người cùng đội vây bóng
  trong 5,2% số frame; cặp cùng đội <1 m trong 41,3% số frame.

## 3. P1 — từng cầu thủ so với vai trò + line kỳ vọng (§3)

110 slot-bucket (10 bucket × 11 slot; bucket build_up bị loại vì <50 frame sau khi
trừ set piece): **OK 71, WRONG-CHANNEL 23, WRONG-X 16** (35% lệch).
Chỉ tính lệch lớn; lệch sát biên kênh (±2 m) không tính.

### 3.1 Pivot không tách ngang — failure mode Q-03/LD-1, xảy ra 16/16 bucket có kênh cố định

| Bucket | LDM (x, y) | RDM (x, y) | Kỳ vọng (§3) | Kết quả |
|--------|-----------|-----------|--------------|---------|
| ARS att. transition | (50,7; 34,5) | (63,5; 34,3) | TG / PG | cả hai G |
| ARS organised_attack | (56,6; 33,6) | (69,0; 32,9) | TG / PG (HOLD) | cả hai G |
| ARS progression | (48,3; 34,8) | (60,9; 33,8) | TG / PG | cả hai G |
| ARS def. transition | (40,7; 34,5) | (49,8; 33,7) | bóng-tương đối (§3.5) | cả hai G — đúng (không có kênh cố định) |
| ARS organised_defence | (35,2; 33,9) | (43,2; 33,9) | TG / PG (§3.4) | cả hai G |
| MU att. transition | (54,5; 34,5) | (59,8; 34,3) | TG / PG | cả hai G |
| MU organised_attack | (63,5; 36,9) | (63,7; 37,4) | TG / PG (HOLD) | cả hai G |
| MU progression | (53,7; 34,5) | (58,5; 35,1) | TG / PG | cả hai G |
| MU def. transition | (42,0; 34,3) | (47,7; 34,1) | bóng-tương đối (§3.5) | cả hai G — đúng (không có kênh cố định) |
| MU organised_defence | (32,2; 34,5) | (40,7; 34,3) | TG / PG (§3.4) | cả hai G |

- **y trung bình của pivot luôn 32,9–37,4 — tức trong vòng ~3 m quanh đường giữa y=34,
  ở mọi phase, cả hai đội.** Design §3.4 quy định rõ DM→TG, MC→PG ở organised defence
  ("không có tách này thì MID 4 chỉ có 3 người thật"); §3.3 quy định HOLD: LDM (TG),
  RDM (PG); §3.2 progression: LDM (TG), RDM (PG). Không bucket nào đạt.
- Hệ quả hình học: tam giác LDM—RDM—CAM có diện tích ≈ 0 trong suốt trận
  (cả 3 đều ở y≈34) — đúng như design đã cảnh báo ở §5.5c (DESIGN:417).
  Đây là **nguyên nhân gốc của finding #3 (§4)**, không phải hệ quả của nó.
- Hai pivot chỉ tách nhau theo x (chiều sâu: LDM sâu hơn RDM 0–13 m, trung bình ~8 m);
  ở MU organised_attack hai pivot gần như trùng nhau — cách nhau **0,5 m**
  (LDM (63,5; 36,9), RDM (63,7; 37,4)).
  Đảo chiều (RDM sâu hơn LDM, shear |góc|>90°) xảy ra **18,0%** số team-frame —
  không có thứ tự sâu/cao ổn định (xem D2, §6).
- Ngoại lệ duy nhất theo design: build_up LDM lùi về G (giữa 2 CB) — đúng; RDM giữ PG.
  Bucket build_up quá nhỏ (MU 8 frame, ARS 46 frame) nên không đủ mẫu để verdict.

### 3.2 Hậu vệ cánh không dâng khi tấn công; cặp CB bó lại khi phòng ngự

- **Organised_attack:** LB/RB ở x≈30–33 (ARS 30,5/30,9; MU 32,5/32,6) — ngang CB
  (LCB/RCB x≈30–32), trong khi shape 2-2-6 đòi FB thuộc hàng 6 (dâng cao, x 40–65).
  Thực tế khối tấn công là **4-2-4** (back 4 phẳng + 2 pivot + 4 tiền đạo), không phải 2-2-6.
- **Organised_defence:** LCB/RCB bó về giữa — MU LCB y=30,8 / RCB y=37,6 (cách nhau
  6,8 m; nghỉ 16 m); ARS 29,5/39,0 (cách 9,5 m). Cặp CB chỉ còn ~nửa chiều rộng nghỉ.
  FB thì giữ đúng kênh (LB y≈12, RB y≈56) — back 4 thành hình "FB rộng, CB chụm".
- **CAM ở organised_defence:** MU CAM x=44,9 (kỳ vọng 50–70, tiền đạo thứ hai) —
  lùi quá sâu, gần như tiền vệ thứ ba; ARS CAM x=55,1 đạt.

### 3.3 Hàng công đứng yên khi tấn công (stand% theo bucket)

| Bucket | LW | CAM | RW | ST |
|--------|----|-----|----|----|
| ARS organised_attack | 45,9% | 45,7% | 45,3% | 36,5% |
| MU organised_attack | 46,6% | 46,0% | 49,9% | 30,1% |
| ARS progression | 28,7% | 18,1% | 29,8% | 33,0% |
| MU progression | 33,2% | 17,4% | 32,9% | 30,2% |

- Hàng công đứng yên **gần nửa thời gian** trong organised_attack — không có off-ball
  movement cho tiền đạo/cánh ở 1/3 cuối. Ngược lại CB ở organised_attack chỉ đứng 6–17%
  (họ phải chạy theo), và pivot Baleba chỉ 9,2% cả trận (chạy nhiều nhất đội MU).
- Rank tốc độ trong bucket: ở organised_attack, LB/RB là nhanh nhất đội (2,5–2,8 m/s),
  LW/CAM/RW chậm nhất (1,2–1,5 m/s) — ngược với bóng đá thật (tiền đạo di chuyển
  không bóng liên tục, hậu vệ giữ vị trí).

## 4. P4 — line nào đứt, phase nào đứt (break = NGẮT-đứt)

Định nghĩa break theo code (`engine/src/line-hold.ts:212-219`): line thường trực là
NGẮT-đứt khi **không còn tam giác nào active** (tam giác active ⇔ diện tích > 0
VÀ mọi cạnh còn lại active). Đây là phán quyết hình học, không phải độ dài.

### 4.1 A/B 10 seed — break tập trung ở organised_defence (xác nhận)

| Phase | Breaks (10 trận) | Tỉ lệ |
|-------|------------------|-------|
| organised_defence | **5.359 (88,0%)** | 2,20–2,52% số transition |
| attacking_transition | 339 (5,6%) | 0,12–0,14% |
| defensive_transition | 235 (3,9%) | 0,05–0,13% |
| progression | 77 (1,3%) | 0,03–0,04% |
| organised_attack | 61 (1,0%) | 0,01–0,04% |
| build_up | 16 (0,3%) | 0,07–0,12% |
| **Tổng** | **6.087 / 1.199.700 transition (0,51%)** | |

### 4.2 Probe seed 8 — LDM—RDM chiếm 2/3 tổng số break

Tổng 603 break / 116.911 transition (0,52% — khớp A/B):

| Line | Breaks | Transitions | Tỉ lệ đứt |
|------|--------|-------------|-----------|
| **LDM—RDM** | **401** | 4.919 | **8,15%** |
| GK—LCB | 33 | 5.292 | 0,62% |
| GK—RCB | 30 | 5.036 | 0,60% |
| LCB—RCB | 23 | 5.362 | 0,43% |
| LCB—LDM | 12 | 5.409 | 0,22% |
| mọi line còn lại | ≤10 mỗi line | ~5.000–6.100 | ≤0,19% |

Break theo phase × line (top): defensive_transition LDM—RDM **208**,
organised_defence LDM—RDM **192**, organised_defence GK—LCB 23 / LCB—RCB 22 /
GK—RCB 22. **400/401 break của LDM—RDM xảy ra ở phase phòng ngự.**

### 4.3 Tách cơ chế: break của LDM—RDM chủ yếu là cấu trúc, không phải vị trí sai

LDM—RDM chỉ thuộc **một** tam giác duy nhất: LDM—RDM—CAM, diện tích nghỉ = **0 m²**
(suy biến, F-02 — QC vòng 7 xác nhận vẫn mở). Tỉ lệ sample NGẮT-đứt của line này:

| Phase | LDM—RDM NGẮT-đứt | LDM—CAM | RDM—CAM |
|-------|------------------|---------|---------|
| organised_defence | **89%** | NGẮT-rest 84% | NGẮT-rest 91% |
| defensive_transition | 6% (nhưng 208 lần chuyển trạng thái) | NGẮT-rest 7% | NGẮT-rest 7% |
| organised_attack | 1% | CĂNG 44% | CĂNG 53% |
| progression | 4% | CĂNG 45% | CĂNG 46% |

- **Organised_defence (192 break, 89% sample):** design tắt LDM—CAM/RDM—CAM ở phase
  này (N-rest, §3.8 — CAM thành tiền đạo thứ hai) → tam giác duy nhất của LDM—RDM
  không bao giờ active → luật hình học báo NGẮT-đứt **bất kể pivot đứng ở đâu**.
  Đây là tương tác F-02 × N-rest, không phải bằng chứng pivot đứng sai ở phòng ngự.
  Đọc 192 break này như "pivot vỡ" là đọc sai.
- **Defensive_transition (208 break, chỉ 6% sample):** flicker — line nhảy vào/ra
  NGẮT-đứt 208 lần trong lúc counter-press (tam giác bật/tắt theo từng nhịp khi
  pivot gần pressing / pivot xa giữ). Không phải vỡ kéo dài.
- **Khi tấn công, line gần như không bao giờ đứt** (1 break / cả trận) — rest defence
  giữ được khi có bóng. Lo ngại F-08 (rest-defence vỡ khi tấn công) **không được xác nhận**:
  4 line của box rest-defence (LCB—RCB, LCB—LDM, RCB—RDM, LDM—RDM) chỉ đứt **2 lần**
  trong lúc đội mình tấn công (tổng box-line break 441 lần, gần hết ở phase phòng ngự).
- Kết luận P4: **break thật sự đáng kể nằm ở build_up (10,9% sample NGẮT-đứt, §7)
  và ở các line GK—CB / LCB—RCB khi phòng ngự (22–23 break mỗi line seed 8)** —
  chứ không phải ở con số 401 của LDM—RDM, mà phần lớn là artifact cấu trúc.

### 4.4 P4b — geometry warnings: 0 ở seed 8

- Probe seed 8: `phaseWarnings = []` (0 warning).
- A/B 10 seed: 15 warning, **tất cả ở build_up đội khách** (away:build_up p4b=15; home 0).
  Build-up là phase duy nhất có KÍCH HOẠT line, và là phase duy nhất sinh warning —
  nhưng với chỉ 15 warning / 10 trận, P4b không phải nơi shape vỡ chính.

## 5. P2/P3 — không đo được (0 prediction)

- `predictions = 0` trong probe seed 8 và trong mọi dòng A/B (10/10 seed).
  Design §2A.2 chỉ có định nghĩa + đo, **không có quy tắc sinh prediction** (QC F-02).
- Không báo hit rate 0, không báo accuracy — không có gì để đo.
- Hệ quả: §6.4 mục (5) của DESIGN ("mọi prediction trong trace đều được hạch toán")
  là vacuously true; mục P2/P3 của §5.7 không thực thi được ở v1.
- Đây cũng là lý do REQ-LH-06 ("giỏi hơn awareness là prediction") chưa đo được gì:
  engine v1 không có prediction để đo.

## 6. D1/D2/D3 — độ dài, góc, độ compact theo phase (timeline, trừ set piece)

Độ dài nghỉ = khoảng cách anchor §1.1 (proxy L0; L0 thật BLANK B-01).

### D1 — độ dài line vs nghỉ (lệch lớn nhất)

| Bucket | Line lệch nhất (timeline) |
|--------|---------------------------|
| MU organised_attack | LCB—LDM **37,5 m (2,32× nghỉ 16,1)**; LB—LDM 45,1 (1,65×); GK—LCB 31,7 (1,54×) |
| ARS organised_attack | LCB—LDM 31,4 (1,95×); LDM—RDM 23,2 (1,65×); RDM—CAM 19,7 (1,52×) |
| MU progression | LCB—LDM 26,7 (1,66×); GK—LCB 31,8 (1,54×) |
| ARS progression | GK—LCB 30,7 (1,49×); LCB—LDM 23,4 (1,45×) |
| MU organised_defence | LCB—RCB **8,3 m (0,52×)**; LDM—CAM 14,4 (0,53×); CAM—ST 20,5 (1,37×) |
| ARS organised_defence | LCB—RCB 10,8 (0,68×); LDM—RDM 10,4 (0,74×) |
| MU def. transition | LDM—CAM 14,8 (0,55×); LDM—RDM 9,9 (0,70×) |

- Góc nhìn từ module (`sampleAgg` lenMean) khớp hướng: organised_attack LCB—LDM 2,04×,
  LDM—RCB 2,01×; organised_defence LCB—RCB 0,57×.
- Mẫu số chung: **khi tấn công, nửa trái của HOLD bị kéo giãn gấp đôi** (LCB—LDM 31–38 m);
  **khi phòng ngự, block co lại quá mức** (CB cách nhau 8–11 m thay vì 16 m, LDM—CAM
  còn một nửa). Block không giữ được kích thước nghỉ ở cả hai hướng.

### D2 — góc shear pivot (LDM→RDM)

- Góc trung bình ≈ 0° mọi bucket (đúng hướng dọc theo trục x) nhưng p5/p95 trải
  **±110° đến ±150°** — hướng của line pivot đảo lộn liên tục.
- **Đảo chiều (RDM sâu hơn LDM, |góc| > 90°): 18,0% số team-frame** (1.945/10.802).
  Không có thứ tự sâu/cao ổn định giữa DM và MC.

### D3 — compactness (hull lồi, khoảng cách trung bình cặp, spread)

| Bucket | Hull (m²) | Mean pairwise (m) | x-spread (m) | z-spread (m) |
|--------|-----------|-------------------|--------------|--------------|
| organised_attack (MU/ARS) | 2.928 / 2.886 | 41,0 / 41,7 | 91,1 / 91,7 | 50,7 / 49,3 |
| progression | 2.429 / 2.396 | 35,8 / 36,2 | 77,6 / 77,2 | 49,8 / 48,8 |
| attacking_transition | 2.568 / 2.575 | 37,2 / 37,9 | 80,2 / 80,4 | 51,1 / 50,4 |
| defensive_transition | 2.264 / 2.382 | 32,8 / 34,8 | 71,9 / 74,8 | 50,5 / 49,6 |
| organised_defence | **1.985 / 2.081** | **30,4 / 32,6** | **66,7 / 70,8** | **46,1 / 44,6** |

- Hướng compact đúng như design §3.4 đòi (phòng ngự co lại so với tấn công).
  Vấn đề không phải độ compact tổng thể mà là **hình dạng bên trong khối co lại**:
  CB chụm (D1), trục giữa phẳng (P1), 5 người chồng lên bóng (§2).

## 7. D4/D5/D6/D7/D8 — break, thời gian ở trạng thái, tái lập, lan truyền

### D4 — tổng số break

- 603 break/trận (seed 8); 6.087 break / 10 trận A/B (0,51% transition).
  Phân bổ theo phase ở §4.1; theo line ở §4.2.

### D5 — thời gian ở trạng thái (sample, probe seed 8)

| Phase | GIỮ | CĂNG | CHÙNG | NGẮT-phase | NGẮT-đứt | NGẮT-rest | KÍCH HOẠT |
|-------|-----|------|-------|-----------|----------|-----------|-----------|
| build_up | 19,4% | 29,9% | 26,6% | 8,0% | **10,9%** | — | 5,3% |
| progression | 22,5% | 32,9% | 31,6% | 11,3% | 1,6% | — | 0,0% |
| organised_attack | **30,1%** | 33,5% | 27,0% | 9,0% | 0,4% | — | — |
| attacking_transition | 14,2% | 41,1% | 28,6% | 14,1% | 1,9% | — | 0,0% |
| organised_defence | **13,8%** | 24,6% | 34,5% | 14,8% | 5,4% | 7,0% | — |
| defensive_transition | 16,4% | 29,6% | 39,3% | 13,2% | 0,9% | 0,5% | — |

- **GIỮ chỉ 13,8–30,1%** — line hiếm khi ở trạng thái giữ. Ngay cả phase tốt nhất
  (organised_attack) cũng chỉ 30,1%.
- Tệ nhất theo từng nghĩa: build_up NGẮT-đứt 10,9% (cao nhất); organised_defence
  tổng NGẮT (phase+đứt+rest) **27,2%**; attacking_transition CĂNG 41,1%.

### D5 vs ma trận §3.8 — tỉ lệ sample ở đúng trạng thái nghỉ dự kiến

| Phase | Ở đúng rest | NGẮT-đứt | Trạng thái khác |
|-------|-------------|----------|-----------------|
| build_up | 33,4% | 10,9% | 55,7% |
| progression | 34,0% | 1,6% | 64,4% |
| organised_attack | 37,1% | 0,4% | 62,5% |
| attacking_transition | 40,1% | 1,9% | 58,0% |
| organised_defence | 39,1% | 5,4% | 55,5% |
| defensive_transition | **58,2%** | 1,5% | 40,3% |

- Line chỉ ở đúng rest **~1/3 thời gian** (trừ defensive_transition 58%).
  Đây là đối chiếu actual-vs-matrix mà QC yêu cầu ở steer (d): ma trận là rest state
  "line quay về và ở phần lớn thời gian trong phase" (§3.8) — thực tế line ở ngoài
  rest nhiều hơn ở trong rest.
- Lưu ý: cell `*` (phụ thuộc vai trò pressing) được tính khớp với mọi trạng thái
  không-NGẮT; cell N khớp cả NGẮT-phase lẫn NGẮT-rest (đã xác minh: phase line ngoài
  build-up log NGẮT-phase; line N-rest log NGẮT-rest 84–91%).
- Nhiễu biên: probe gán phase cho sample theo summary 1 Hz, còn state tính mỗi 6 tick —
  sample tính ngay trước khi đổi phase có thể bị gán nhầm phase mới (tới ~1 s).
  Đây là artifact của probe T3 (do con viết), giải thích vì sao line N-rest vẫn có
  6–13% sample GIỮ ở organised_defence; không phải lỗi engine. QC vòng 8 nên xác nhận.

### D6 — thời gian tái lập khối (proxy, summary 1 Hz)

Số giây từ khi đổi phase tới lúc số line GIỮ đạt max trong 10 s tiếp theo:

| Tới phase | n | Median | p25–p75 |
|-----------|---|--------|---------|
| attacking_transition | 457 | **6 s** | 4–8 s |
| build_up | 37 | 2 s | 0–7 s |
| defensive_transition | 457 | 3 s | 0–6 s |
| organised_attack | 357 | 2 s | 0–5 s |
| organised_defence | 326 | 3 s | 0–6 s |
| progression | 386 | 3 s | 0–7 s |

- Tái lập chậm nhất ở attacking_transition (median 6 s, p75 8 s — gần hết cửa sổ 0–10 s
  của §3.6). Không có lần nào quá 10 s không đạt max.
- Caveat: định nghĩa D6 ("đạt max GIỮ") đo đỉnh GIỮ chứ không đo "về đúng shape mới" —
  đây là proxy, không phải P5 (P5 không đo được, xem §11).

### D7 — độ trễ lan truyền: KHÔNG đo được như thiết kế

- Delay từ switch phase tới transition đầu tiên của từng line: **median 2,6 s cho
  cả 25 line** (2,4–2,8 s), tỉ lệ ≤1 s: 26–36% — **không có line nào phản ứng nhanh
  hơn line nào**, không có thứ tự lan truyền (gần bóng trước, xa bóng sau).
- Nguyên nhân: transition nền quá dày (~1 transition/s/line) nên "transition đầu tiên
  sau switch" chủ yếu là nhiễu nền, không phải phản ứng với switch. D7 theo định nghĩa
  §5.7 cần định nghĩa lại theo nhân quả (transition nào DO switch gây ra), không thì
  không đo được.

### D8 — chủ động vs bị động (proxy: phân bổ delay mọi transition sau switch)

- 0–1 s: 32,3%; 1–2 s: 11,3%; 2–5 s: 40,1%; >5 s: 16,3% (n=116.767).
- W (trọng số chủ động) là BLANK trong design — phân bổ này là proxy, không phải giá trị W.
  1/3 transition xảy ra trong 1 s sau switch, 1/6 xảy ra sau 5 s — không có ranh giới rõ.

### Flicker (OF-4) — đo thêm theo steer QC

- **49.236 flip-back trong 5 s / 116.911 transition = 42,1%.** Mọi line đều nhấp nháy
  ~2.400–2.600 lần/trận (LB—LCB 2.600, CAM—LW 2.593, RCB—RB 2.542…).
- Không có hysteresis (N=1 chu kỳ, `ticksInState` được chấp nhận nhưng chưa dùng —
  `line-hold.ts:185`). Bất kỳ lực kéo nào áp lên hệ này cũng sẽ chatter nếu không có
  hysteresis trước.

## 8. Swarm/stack — mẫu hình đằng sau khung hình ba xem (C8, timeline 1 Hz)

| Số người cùng đội trong 3 m quanh bóng | Frame | Tỉ lệ |
|---|---|---|
| 0 (bóng đang bay / lỏng) | 934 | 17,3% |
| 1 | 2.877 | 53,3% |
| 2 | 761 | 14,1% |
| 3 | 341 | 6,3% |
| 4 | 209 | 3,9% |
| 5 | 122 | 2,3% |
| 6 | 89 | 1,6% |
| 7 | 40 | 0,7% |
| 8–9 | 28 | 0,6% |

- **≥3 người vây bóng: 15,4% số frame; ≥5 người: 5,2%.** Khung hình §2 (5 người)
  là trường hợp thường gặp, không phải ngoại lệ.
- **Cặp cùng đội đứng cách nhau <1 m: 2.228/5.401 frame (41,3%).** Thường gặp nhất:
  de Ligt + Yoro **467 frame** (8,6% trận đứng trong 1 m của nhau),
  Mainoo + Fernandes 392, Rice + Eze 349, Šeško + Fernandes 349,
  Havertz + Eze 246, Baleba + Fernandes 208, Saliba + Gabriel 207, Baleba + Mainoo 195.
- Cặp CB đứng trong 1 m của nhau 467–674 frame/trận — đây là một phần nguyên nhân
  CB bó lại còn 8–11 m (§3.2, D1).

## 9. Thước đo yardstick — cầu thủ nhận bóng + đứng yên vs video thật

### 9.1 Nhận bóng: recvDisp / recvStatic (687/691 đường chuyền đo được)

| Chỉ số | Engine (seed 8) | Video thật | Đánh giá |
|--------|----------------|------------|----------|
| recvDisp median | **1,74 m** (mean 2,11; p90 3,81) | 2,3 m | ✅ gần thật |
| recvStatic (v<0,5 lúc nhận) | **10,3%** (71/687) | 17,1% | ✅ thậm chí ít đứng hơn thật |
| Lead (điểm lead − vị trí lúc đá) median | **0,94 m** (mean 1,39) | L5c đo 6,31 m (mean, tick) | ⚠️ lệch — xem dưới |

- Người nhận bóng di chuyển để đón bóng ở mức gần thật — **đây KHÔNG phải chỗ tệ**.
  (Ví dụ kiểm chứng tay: Fernandes → Šeško t=3,9 s, lead=(49,34): Šeško ở (51,1; 34,1)
  lúc đá, nhận bóng ở (48,9; 34,0) — chạy 2,2 m đón bóng.)
- **Lead lệch cần ghi, không được tự giải thích:** điểm lead trong note chỉ cách người
  nhận 0,94 m (median), trong khi đo L5c ở tick precision cho mean lead 6,31 m.
  Hai khả năng: (a) P1-USE (scorePassTargets theo vị trí cảm nhận) đã thu nhỏ lead thật;
  (b) điểm lead trong note không phải flight target mà L5c đo. Cần đo lại ở tick precision
  mới kết luận được — T3 không đo tick, không chọn khả năng nào.
- Caveat: vị trí lúc đá lấy từ frame cuối TRƯỚC lúc đá (sớm tới 1 s) nên recvDisp là
  cận trên và lead là cận dưới; 4/691 chuyền không tìm được điểm nhận trong 8 s.

### 9.2 Đứng yên toàn trận (yardstick: thật 7,5%)

| Đội | Stand% | Mean v |
|-----|--------|--------|
| MU | **25,5%** | 2,01 m/s |
| ARS | **24,2%** | 1,95 m/s |

Per cầu thủ (cao nhất): Lammens 62,9%, Raya 54,8% (GK — đứng nhiều là bình thường
nhưng 55–63% vẫn cao); Rashford 36,5%, Amad 35,6%, Tzolis 31,3%, Saka 30,3%,
Havertz 29,7% — **cánh/tiền đạo đứng nhiều nhất trong các cầu thủ ngoài GK**,
ngược với bóng đá thật. Thấp nhất: Baleba 9,2%, de Ligt 9,4%, Saliba 10,6%.

- Toàn đội đứng yên **3,3× video thật** (25% vs 7,5%). Kết hợp §3.3: phần lớn thời gian
  đứng yên của tiền đạo rơi vào organised_attack (45–50%) — đúng lúc cần di chuyển
  không bóng nhất.

### 9.3 Trận mới vs trận backup P1 (cùng seed 8)

- Mean |Δvị trí| giữa timeline mới và backup P1: **13,68 m** / player-frame
  (median 9,12; p90 31,83). Tỉ số 3–1 → 0–1.
- Đây là **orbit fix** (nằm giữa hai cây), không phải line-hold: A/B chứng minh
  line-hold bit-identical với baseline post-orbit ở g_pull=0. Không được quy tỉ số
  đổi cho line-hold.

## 10. Muốn shape hiện ra thì phải đổi cái gì (theo thứ tự)

1. **Anchor biến dạng theo phase (B-19 REST_POS) — gốc của finding #1, #5.**
   Hiện tại `adjustedAnchor(p)` = anchor mọi phase (B-19 null) + g_pull=0 → engine
   không hề "muốn" shape biến dạng: pivot không có lý do gì để tách TG/PG,
   FB không có lý do gì để dâng, CB không có lý do gì để giữ rộng 16 m.
   Cần: điền REST_POS theo §3 (kênh + line từng phase) — giá trị lấy từ tracking thật
   hoặc do ba/tactics chốt; sau đó lực kéo mới có mốc để kéo về.
2. **Quyết F-01 (công thức kéo).** Công thức hiện tại anti-restoring (QC F-01, Chặn):
   có kéo cũng đẩy line RA KHỎI mốc. Không quyết F-01 thì mọi gain đều vô nghĩa
   (B-21: meanAbsE tăng đơn điệu 4,78 → 5,79 m khi gain 0 → 1,0).
3. **Sửa luật hình học cho LDM—RDM (F-02 × N-rest).** Line này cần tam giác thứ hai
   còn sống ở organised_defence (vd LDM—RDM—LCB/RCB), hoặc luật phải coi cạnh
   N-rest là active cho mục đích tam giác. Nếu không, line sẽ báo "đứt" 89% thời gian
   phòng ngự dù pivot đứng đúng chỗ — và mọi đo break sau này đều nhiễm.
4. **Lớp pressing/contain (không phải việc của line-hold).** Swarm 5-người (§2, §8)
   là bài toán intent: chỉ 1–2 người pressing, còn lại giữ vị trí + contain distance.
   Cần B4 utility / thiết kế pressing vòng 3. Line-hold không sửa được vì intent
   PRESS của 5 người đều "đúng" theo logic hiện tại.
5. **Hysteresis (OF-4, B-03) trước mọi tuning gain.** 42% transition là flip-back;
   không có hysteresis thì pull sẽ chatter và D5/D7 không đo được gì ổn định.
6. **Off-ball movement cho hàng công ở 1/3 cuối (L9).** LW/CAM/RW đứng 45–50% ở
   organised_attack — shape tấn công không thể hiện ra nếu 4 người trước đứng yên.
7. **Build-up phải xảy ra đã.** 1,4% trận là build-up; máy móc KÍCH HOẠT gần như chưa
   bao giờ được thử bởi lối chơi thật. Nếu engine không vào build-up thì §3.1/§3.8
   cột build-up không có ý nghĩa đo.
8. **D7 cần định nghĩa lại theo nhân quả** (transition nào DO switch gây ra) trước khi
   đo tiếp; định nghĩa hiện tại bị nhiễu nền nuốt.

## 11. Giới hạn đo + câu hỏi mở

- **P5 không đo được như thiết kế** (B-19/B-20 BLANK — không có REST_POS để đo thời gian
  tái lập từng cầu thủ). D6 chỉ là proxy cấp khối.
- **D7 không đo được như thiết kế** (nhiễu nền; xem §7).
- **D9 chỉ là drift proxy** (QC F-04): mean |e| trên mọi sample + tỉ lệ cặp tăng
  (68,7% ở g=0 khi không có cú kéo nào). Không chọn gain, không gọi là "hiệu ứng sau-kéo".
- **Phase đội phòng ngự là suy ra**, không phải nhãn export (timeline chỉ có 4 nhãn tấn công).
  Mọi số "organised_defence / defensive_transition" đều mang xấp xỉ này; build_up của đội
  phòng ngự được gộp vào organised_defence.
- **Kênh là proxy** (B-22 BLANK): verdict kênh chỉ tính khi lệch lớn.
- **1 Hz timeline** cho recvDisp/lead (cận trên/cận dưới ±1 s); lead lệch vs L5c cần đo tick.
- **Một seed (8) cho probe + timeline** — A/B 10 seed chỉ có break/p4b/D9/runLog, không có
  per-line/per-phase. Các số per-line là seed 8; A/B xác nhận hướng break theo phase
  (88% ở organised_defence) trên 10 seed.
- **Cho QC vòng 8 xác minh:** (a) attribution phase 1 Hz của probe T3 (artifact GIỮ 6–13%
  trên line N-rest — do probe, không phải engine); (b) mapping N = NGẮT-phase hoặc
  NGẮT-rest trong B2c; (c) cơ chế 89% NGẮT-đứt của LDM—RDM ở organised_defence
  (F-02 × N-rest) có đúng là thiết kế chấp nhận hay cần sửa luật.
- **Không đo:** P2/P3 (0 prediction), gain D9, hiệu năng (QC F-05 đã có số: ~5,7× chậm hơn,
  trace ~233 MB/trận — không đo lại).

## 12. Evidence index

| File | Nội dung |
|------|----------|
| `MEASURE-LINE-HOLD.md` (file này) | Báo cáo T3 |
| `t3-analyze.py` | Script phân tích (A/B + probe + timeline), chạy lại được |
| `t3-analysis.txt` (647 dòng) | Output đầy đủ của script — mọi số trong báo cáo đều ở đây |
| `t3-probe-seed8.json` (18.809.471 B) | Probe seed 8: transitions / sampleAgg / summaries / switches |
| `probe-t3-perline.ts` | Script chạy probe (seed 8, full match, g_pull=0) |
| `t3-probe-seed8.log` | Log probe: exit 0, 60,2 s |
| `ab-linehold.json` / `ab-baseline.json` / `b21.json` | Dữ liệu A/B 10 seed + B-21 (tái dùng) |
| `DESIGN-LINE-HOLD-4231.md` §§1.1, 1.3, 2A, 3.1–3.8, 5.7, 6.4, 7.1 | Nguồn kỳ vọng + định nghĩa đo |
| `IMPLEMENT-LINE-HOLD.md` §6.3 | Số A/B + trace đã công bố |
| `audit/vong-07/audit_7.md` | QC vòng 7 (FAIL) — phạm vi T3 + các caveat F-01/F-02/F-04/F-08/F-09 |
| `engine/src/line-hold.ts:185-219` | Luật lineState (NGẮT-đứt = không tam giác active) + N_REST_CELLS (:136-139) |
| `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` | Timeline deploy seed 8 (5.401 frame) |
| `mu-ars-full-seed8-p1s7-live-backup-20261113.json` | Timeline backup P1 (so sánh §9.3) |

*— T3 measurer, 2026-11-13 ~19:45 +07. Không sửa code/design/IMPLEMENT; không commit/push/deploy.*
