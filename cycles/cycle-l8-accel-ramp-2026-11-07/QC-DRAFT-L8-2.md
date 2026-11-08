# QC ĐỘC LẬP — DRAFT L8 accel ramp v2 (vòng 2)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` **v2** (md5 `d39fe48cbf2c98c19307aaf4d6cfd6d9`, 364 dòng).
- Đối chiếu: `QC-DRAFT-L8-1.md` (md5 `98cd5f9c99ed0087648a673419d9e69f`, verdict FAIL — 4 Chặn / 8 Cần sửa / 4 Khuyến nghị), `FIX-QC-L8-1.md` (md5 `f3285059c3857af2553aa86a7226ad97`), `BASELINE-L8.md` (md5 `c2805e679a8c9ad9f0f62477ad17eb74`), `IMPLEMENT-L5c.md` BƯỚC 5 + `measure-l5c-ab.json` + `measure-l5c-lead.json`, code `engine/src/sim.ts`, `engine/src/pass.ts`.
- Trạng thái: ☐ Not done — QC vòng 2, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: PASS (không còn Chặn) — implement được SAU KHI áp 7 amendment M-new-01→07 (§3, mỗi điểm vài dòng + test, đã ghi rõ cách sửa).** Nếu parent muốn chắc, mở v3 + QC vòng 3 chỉ cho 7 điểm này. Không tuyên bố `green_bug_free` (còn implement + A/B + QC sau implement).

## Phương pháp QC vòng 2 (không tin lời fix report suông)

1. **Chạy lại cả hai script GSR mới** (`gsr-effort-split.py`, `gsr-midflight-decel.py`) trên cùng file GSR thô — mọi số khớp từng chữ số với FIX-QC-L8-1.md §2 (xem §1).
2. **Tính lại toàn bộ số học bằng Python độc lập** (t_to, vAvg1/v1/vAvg2, TURN, quãng đường R3, step Δv, G-L8-4b, band) — khớp draft trong sai số làm tròn ≤ 0,01, trừ các điểm ghi ở §3.
3. **Đọc lại code engine tại mọi dòng draft trích:** `sim.ts` :696–740 (movePlayer), :717–718, :721, :729 (peak), :1074–1077 (kickoff), :1557–1582 (non-carrier loop + backstop), :1704 (carrier movePlayer), :1881 (decide 90 tick), :2116–2132 (decide lead), :2992–3004 (penalty), :3191–3194 (wall); `pass.ts` :49–58, :72–94 (`unreachableLeadDiscount`), :121–141 (`LeadPointOptions`), :152–221 (`pointAtTwoPhase`), :224–293 (`computeLeadPoint`); grep toàn `engine/src/` cho `p.x/p.y` và `peakSpeedInstant`.
4. **Mô phỏng bias làm mịn GSR** (đường cong exponential thật → lượng tử hoá lưới 1,05 m → sai phân trung tâm ±6 frame) để kiểm tra con số bias +0,24 s mà draft/FIX dùng làm lập luận.
5. **Đối chiếu số L5c** trong `measure-l5c-ab.json` / `IMPLEMENT-L5c.md` BƯỚC 5: mean lead 6,31 (6,52/6,20/6,23), jog-run 58,7% +0,79 m, sprint-run 9,75 m, NOT_REACHED 10,0 (8/11/11), stand 28,8%, recvStatic 20,7%, save 63,3%, throw-in 59,0 (63/54/60), offsides 14,33 (18/12/13), through 102,7, pass% 77,6%, shots 24,0, goals 3,67, JN 2, RS 19, energyEndMean 42,5/42,2/41,7, wallBackstop 2.966/2.428/2.809 — **tất cả khớp draft §9.2**.

---

## §1. Bảng verify 16 findings vòng 1

| Mã | Kết quả | Bằng chứng xác minh (độc lập) |
|---|---|---|
| **C-01** | **ĐÃ SỬA ĐÚNG** | Tính lại: pace 15/acc 14,1, vTop = 8,07, τ = 1,35 → t(4,5) = −1,35·ln(1−4,5/8,07) = **1,10 s** ∈ [0,8, 1,6]; t(7,0) = **2,73 s** ∈ [2,0, 4,0]. Cực: pace 17/acc 17 → 0,87/1,97 s; pace 12/acc 12 → 1,44/5,00 s — khớp draft §4.2/§9.3. Chạy lại `gsr-effort-split.py`: jog-only t(4,5) p50 **1,24 s (n=669)**, sprint t(4,5) p50 **1,00 s (n=154)**, t(7,0) p50 2,96 s, peak sprint p50 7,16 — khớp FIX §2.2 từng chữ số; 669+154 = 823 = tổng episode baseline ✓. Logic episode mirror đúng `measure-l8-real-gsr.py` (cùng start = frame cuối <0,5, timeout 15 s; quirk không-reset `acc_start` sau timeout có ở cả hai script nhưng không bao giờ kích hoạt vì duration max thật 14,96 s < 15 s). T-L8-02a có test hồi quy jog-cap (v1 cho 6,07 s, tính lại — phải FAIL) ✓. Xem caveat ở M-new-03 (lý giải 0,24 s sai, kết luận thiết kế vẫn đứng) và ghi chú deadband cuối §1. |
| **C-02** | **ĐÃ SỬA ĐÚNG** | Chạy lại `gsr-midflight-decel.py`: decel jog 4,5→2,5 p50 **0,40 s (n=1111)**; 4,5→3,0 p50 **0,04 s (n=1111)** — loại đúng (1,5 m/s trong 0,04 s = 37 m/s², bất khả thi; mean 0,11 s, p90 0,24 s cho thấy ngưỡng hẹp bị trigger bởi nhiễu lượng tử hoá); sprint 7,0→2,5 p50 **1,54 s (n=198)**; accel →4,05 p50 0,92 s (mô hình 0,94 s ✓), →4,275 p50 0,96 s (mô hình 1,02 s, chênh 0,06 s, đã ghi) — khớp FIX §2.3 từng chữ số. n=1111/198 khớp decel-to-walk đã verify trong `measure-l8-real-gsr-v2b.log` ✓ (đúng episode set; lưu ý n khớp là hệ quả tất yếu vì episode nào kết thúc <2,0 cũng phải cắt 2,5/3,0 — kiểm chứng set, không phải kiểm chứng độc lập). TAU_DEC: 0,25·ln(2,5/0,5) = 0,25×1,609 = **0,402 s** ✓. G-L8-4 mới [0,25, 0,65] + G-L8-4b mới [2,0, 3,5] (dự báo √8 = 2,83) đã định nghĩa; DECEL_MULT=1,9 đã bỏ; decel-tới-dừng xuống watch với lý do đúng (vAllow chỉ rút quãng 2,5 m cuối 1,25→1,12 s, tính lại khớp FIX §2.3). T-L8-02b phân biệt được thật: tắt vAllow → G-L8-4b ≈ 4,5 (jog)/8,1 (sprint), ngoài band [2,0, 3,5] → trượt, trong khi G-L8-4 ở lại ~0,40 s trong band ✓ (xem M-new-07 về wording "không đổi"). Việc bỏ decel-tới-dừng xuống watch không che hồi quy: metric đó đo decision-layer (khoảng cách tới đích), không đo phanh; các hệ quả của nó (stand, recvStatic — watch; mean lead, NOT_REACHED — cổng) vẫn được đo (xem R-new-04: watch này chưa có ngưỡng flag). |
| **C-03** | **ĐÃ SỬA ĐÚNG** | Đọc code: backstop `if (clampedX !== p.x)` ở `:1577`, `p.x = clampedX` ở **`:1578`** ✓ đúng dòng draft trích; `preX/preY` có sẵn trong scope caller (gán ngay trước `movePlayer`, ~:1556–1557) ✓. Điều kiện kích hoạt được: `p.vx` sau backstop được tính đúng bằng `(p.x − preX)×30` (:1579) và baseline đo được tới **593 m/s = 19,8 m/tick** — tức `trueDisp = hypot(p.x−preX, p.y−preY)` vượt 0,35 m thật trên snap lớn (median snap (a) 3,9 m) ✓. REQ-L8-07 viết lại đúng: field `peakSpeedInstant` chỉ ghi ở **`:729`** duy nhất trong `sim.ts` (grep toàn `engine/src/`), từ `dx,dy` pre-clamp trong `movePlayer`, max 9,45 m/s (pace 20) — đã sạch, không sửa code, chỉ thêm test cleanliness T-L8-07a (assert ≤ 9,45+ε) ✓. |
| **C-04** | **ĐÃ SỬA ĐÚNG** | Grep toàn `engine/src/` cho `p.x =`/`p.y =`: **chỉ 5 chỗ, tất cả trong `sim.ts`** — movePlayer :717–718, kickoff :1074–1075 (+`vx=vy=0` :1076–1077), backstop :1578, penalty :2992–3004 (ghi ở :2992, :2997–2998, :3001–3002 + `vx=vy=0`), wall :3191–3192 (+`vx=vy=0` :3193–3194) — khớp bảng §3 draft ✓. Không file nào khác (`throwin/corner/goalkick/freekick/penalty/offball/gk.ts`) ghi vị trí; không có `p.x +=`/`-=` hay teleport cầu thủ nào khác (chỉ comment) ✓. Reset sau backstop (§4.5) + §4.2 bước 4 dùng displacement THẬT (post-pitch-clamp trong `movePlayer`, hiệu chỉnh post-backstop ở caller) nhất quán với nhau ✓. Q-OPEN-1 đã tách khỏi phạm vi §4.5 (§4.5 + §13 ghi rõ "KHÔNG bao phủ") ✓ — xem R-new-02 (trigger cause-blind). Carrier không qua backstop (chỉ non-carrier loop có backstop; carrier `movePlayer` ở :1704 không có clamp sau đó) nên §4.5 đặt đúng chỗ "caller non-carrier" ✓. |
| **M-01** | **SỬA CHƯA ĐỦ** | Vế magnitude ĐÃ SỬA ĐÚNG: §6 bước 1 `v0 = m.vCurr` ✓; `accelTau` + `TAU_DEC` export + `rampedAvgSpeedClipped` đã thêm ✓. **Nhưng vế direction CHƯA SỬA:** `computeLeadPoint` vẫn được gọi với `(m.vx, m.vy)` làm `rvx/rvy`, và `pass.ts:249–257` dùng chính chúng để lấy **hướng** lead (`speedNow > 1e-9` → `dir = (rvx, rvy)/speedNow`, chỉ fallback `runDir` khi ~đứng yên). `decide()` chạy **sau** movement loop trong cùng tick (`sim.ts:1881`, sau backstop :1578) nên decide ở đúng tick có snap sẽ đọc `vx` nhiễm snap (tới 593 m/s, hướng ≈ ±x thuần thay vì hướng chạy thật). Tần suất ~52 snap/trận × 1/90 ≈ **0,6 lần/trận**, 1 candidate/lần — nhỏ nhưng là đúng kênh nhiễm mà M-01 sinh ra để diệt. → **M-new-02**. |
| **M-02** | **ĐÃ SỬA ĐÚNG** | Tính lại (t0 = 1 s, τ = 1,35, vTop = 8,1): `v1` đứng yên = **4,24** ✓; `vAvg2` = **4,28**, sai số vs jog thô **0,11 m** ✓; sprint đang chạy (v0 = 4,5): `v1` = **6,38**, `vAvg2` = **5,31**, sai số **0,41 m** ✓; `vAvg1` đứng yên = **2,38** ✓; hội tụ 0,405^8 ≈ 7×10⁻⁴ ✓ (`PASS_SPEED_M_S` = 20, `pass.ts:13`). Phase 2 ramped đầy đủ + đổi ngữ nghĩa field `jogSpeedMS` (không đổi chữ ký) ✓. Caveat: hàm `rampedAvgSpeedClipped` có lỗi biên (T=0, vCap≥vTop, v0>vCap) — xem **M-new-01** (không làm sai các số phase 2 đã tính, vì các ca đó đều có v0 < vCap, T > 0). |
| **M-03** | **ĐÃ SỬA ĐÚNG** | TURN_RATE = 300/(1+v/2): 240 ở 0,5; **150 ở 2** (≈ p99 thật 144); 92 ở 4,5; 67 ở 7; 57 ở 8,5 m/s — tính lại khớp ✓. G-L8-6 mới = turn/tick p99 ≤ 200 °/s (speed > 2): đo được bằng script v2 (đo turn/tick khi speed > 2 ở cả 2 đầu, BASELINE §1) ✓; phân biệt được tham số (v1 cho max 324 °/s ở v=2 → trượt; v2 cho ≤150 → pass) ✓; G-L8-5 p99 ≤ 200 có chặn trên cấu trúc ~150 °/s (draft ghi "~180" là đệm lỏng, vô hại). Caveat: ngưỡng unit test T-L8-03a quá lỏng — xem **M-new-04**. |
| **M-04** | **ĐÃ SỬA ĐÚNG** | G-L8-9 (snap ≤ 203/trận — tính lại (155+184+214)/3 = 184,3 × 1,1 = 202,8 ≈ 203 ✓), G-L8-10 (mean lead ≤ 6,31), G-L8-11 (NOT_REACHED ≤ 12) đã định nghĩa trong §9.2 ✓. TEST đánh lại: T-L8-09 = A/B 3 seed, T-L8-10 = 10 seed, T-L8-11 = QC — không còn nhảy 08a→12 ✓; T-L8-01b (reset penalty/wall) đã thêm ✓. Caveat: G-L8-8 chưa có REQ nào map tới (§8 REQ-L8-02 chỉ ghi "G-L8-1..4b") — xem **M-new-06**. |
| **M-05** | **ĐÃ SỬA ĐÚNG** | §9.3 bảng dự báo thuận đã có, từng cổng ✓. Tính lại R3: d(0,5 s) = 8,07·[0,5 − 1,35·(1−e^(−0,5/1,35))] = **0,66 m** (draft ghi 0,67 — lệch làm tròn 0,01, vô hại); walk 0,63 (draft 0,64); d(1 s) 2,37/1,63 (draft 2,38/1,64) — khớp trong 0,01 ✓. τ nhắm vào số GSR chưa trừ bias đã ghi rõ (§5) ✓. Selection bias đã xử lý: báo n kèm p50, flag nếu n giảm > 30% (§9.3 + §11) ✓. Ghi chú nhỏ: G-L8-3 "t(4,5) nhỏ nhất 0,76 s (pace 20)" dùng pace 20 ngoài fixture; trong fixture là 0,87 s (pace 17/acc 17) — cả hai > 0,1 s nên kết luận ~0% không đổi. |
| **M-06** | **ĐÃ SỬA ĐÚNG** | Phân rã theo thành phần đã có (§6): jog-run 58,7% gần như không đổi (v0 ≈ exec), sprint-run ~không đổi, đuôi đứng yên rút ngắn (jog −2,1 m / sprint −5,7 m phase 1 ở t0 = 1 s — kiểm tra: lead cũ jog 4,5×1 = 4,5 m vs mới 2,38 m → −2,12 m ✓; sprint 8,1 vs 2,38 → −5,72 m ✓); dự báo mean lead **6,1–6,3 m**, cổng borderline, coupling là damage-control không phải bản sửa — đã ghi rõ + hướng chẩn đoán nếu trượt (tách reselection theo run-kind như L5c chẩn đoán A) ✓. Lưu ý: dải 6,1–6,3 là phán đoán có căn cứ, không phải số học có trọng số — draft đã tự ghi "borderline, reselection là ẩn số lớn nhất", chấp nhận được. |
| **M-07** | **ĐÃ SỬA ĐÚNG** | T-L8-00 fail-check trên control ✓; T-L8-03b pivot (`headingCurr=null` → gán `hWant`, pivot tự do khi vCurr < 0,5) ✓; diagnostic D-GK + D-CAR trong T-L8-09 ✓; T-L8-08a/b/c cơ học (golden `vWant`, đếm decide/90 tick, drain) thay review bằng mắt ✓; T-L8-02b thiết kế lại ✓ (xem C-02 + M-new-07). |
| **M-08** | **ĐÃ SỬA ĐÚNG** | Đã lượng hóa. Kiểm tra lại bằng số exact (không phải xấp xỉ tuyến tính của draft — xem R-new-03): step accel tối đa 0,197 (draft 0,20); decel jog→walk 0,312 (draft 0,33); sprint→walk 0,761 (draft 0,81) — kết luận không đổi. p99 an toàn: hard-decel tick |Δv|>0,5 ≈ 3,2 tick/episode sprint→walk × ~4.922 episode/3 trận ≈ 0,14% tổng tick + arrival-drop ~0,05% ≈ 0,2% < 1% → p99 ≤ 0,5 ✓. Switch p50: arrival-coincident ~6% < 50% ✓; gate là ≤ 1,0 nên vẫn pass ngay cả khi median là step sprint→walk 0,76 (xem R-new-03). |
| **R-01** | **ĐÃ XỬ LÝ** | Hàng watch `energyEndMean` đã thêm vào §9.2 (L5c 42,1 = (42,5+42,2+41,7)/3 = 42,13 ✓, flag nếu < 40) + §4.6 ✓. |
| **R-02** | **ĐÃ XỬ LÝ** | Thứ tự tick ghi rõ (§4.3): ramp → xoay (dùng `vCurr` MỚI) → displacement ✓; `headingCurr=null` gán `hWant` trước cap ✓; watch `wallBackstopCount` (2.734/trận = (2.966+2.428+2.809)/3 ✓) ✓. |
| **R-03** | **ĐÃ XỬ LÝ MỘT PHẦN** | Phân rã band đã có (§9.1): G-L8-1 [0,8, 1,6] = 1,2−0,24−0,16 / 1,2+0,24+0,16 ✓ số học; G-L8-2 biên dưới 3,0×0,8−0,24 = 2,16 làm tròn xuống 2,0 (nới band, đã ghi "làm tròn") — chấp nhận được. **Nhưng thành phần 0,24 s ghi là "bias làm mịn" là sai bản chất** (xem R-new-01): mô phỏng của QC cho thấy phần hệ thống chỉ ~+0,07 s, ±0,24 s là độ rải nhiễu lượng tử hoá. Số band không đổi, chỉ cần sửa nhãn/lập luận. |
| **R-04** | **ĐÃ XỬ LÝ** | §0 đã viết rõ "0 occurrence liên quan tới profile tăng tốc" + chú thích "tier" có xuất hiện ở ngữ cảnh khác ✓. |

**Ghi chú thêm cho C-01 (deadband):** deadband tương đối 5% vTop không ảnh hưởng t_to_jog (ngưỡng snap 0,95×vTop ≥ 6,37 > 4,5 với mọi pace trong fixture) và không ảnh hưởng p50 t_to_sprint (snap ở 7,67 > 7,0 với vTop 8,07). Nhưng với cầu thủ vTop thấp, deadband rút ngắn t_to_sprint ở đuôi phân phối: pace 12 (vTop 7,25, snap ở 6,89 < 7,0) → t(7,0) đo được ≈ 4,44 s thay vì 5,00 s như §9.3 ghi. p50 không đổi, kết luận không đổi — chỉ cần sửa con số cực trong §9.3/§12 R8 khi áp amendment. Ngoài ra điều kiện deadband "vWantEff = vTop" viết dạng so sánh bằng float là mong manh — nên viết thành kiểm tra `effort === 'sprint' && vAllow >= vWant` (cùng ý nghĩa, không phụ thuộc bit float).

---

## §2. Trả lời trực tiếp các câu hỏi kiểm tra của task

- **Asymptote vTop có làm cầu thủ jog-cap vượt quá `vWantEff` trong tick clip không?** Không. Thứ tự §4.2 bước 3: ramp về `vTop` rồi `clip: vCurr = min(vCurr, vWantEff)` trong cùng tick; bước 4 ghi đè `vCurr = displacement/dt` với displacement ≤ `vCurr×dt` (cap bởi `dist`) nên cũng không vượt. Không có đường nào `vCurr` vượt `vWantEff` sau bước 3.
- **Deadband tương đối 5% vTop có làm t_to định nghĩa đổi không?** Không đổi ở p50 (xem ghi chú C-01 trên). Chỉ rút ngắn t_to_sprint ở đuôi pace thấp (pace 12: 5,00 → ~4,44 s).
- **Q-OPEN-8 (sprint-decel thật 1,54 s vs dự báo 0,58 s) có đe dọa cổng nào không?** Không đe dọa cổng cứng nào: G-L8-4 chỉ đo decel jog (4,5→2,5); sprint-decel chỉ là watch. Nhưng nó làm yếu độ chính xác phase-2 của coupling với receiver đang sprint: nếu τ_dec-sprint thật ≈ 0,67 s (suy từ 1,54 s) thì `vAvg2` ca sprint-đang-chạy là ~5,83 thay vì 5,31, sai số dư 0,66 m thay vì 0,41 m — vẫn trong dung sai NOT_REACHED +2. Ghi nhận là caveat, theo dõi qua diagnostic ở A/B; không cần gate mới.
- **Selection bias t_to_sprint:** đã xử lý (báo n kèm p50, flag nếu n giảm > 30% so với baseline 2.522/3 trận).

---

## §3. Findings MỚI trong v2 (không có Chặn mới)

### Cần sửa

#### M-new-01 — `rampedAvgSpeedClipped` thiếu guard ở 3 biên: T=0 → NaN; vCap ≥ vTop + v0 = vTop → NaN; v0 > vCap → sai số lặng (2,11 thay vì 5,11)

- **File/mục:** `DRAFT-L8.md` §6 (code block `rampedAvgSpeed` / `rampedAvgSpeedClipped`, bước 2–4); `T-L8-06a`.
- **Bằng chứng (tính lại):**
  1. **T=0 → NaN.** Công thức `vAvg = vA − (vA−v0)·(τ/T)·(1−e^(−T/τ))`: tại T=0, `(τ/0)·(1−1) = ∞×0 = NaN` trong JS. Draft §6 bước 3 **bắt buộc** gọi với `T2 = 0` ở lần lặp đầu (`t = t0`): `vAvg2 = NaN` → `pointAtTwoPhase` nhận `jog = NaN` → `disp = vAvg1×t0 + NaN×0 = NaN` → lead NaN ngay lần tính đầu tiên của mọi pass. Draft có ghi chú giới hạn "(T → 0: vAvg → v0)" và T-L8-06a có test "biên T→0" — hai lưới an toàn này có thật, nhưng spec phải ghi guard thành yêu cầu code, không để dạng chú thích.
  2. **vCap ≥ vTop + v0 = vTop → NaN.** `t_x = τ·ln((vTop−v0)/(vTop−vCap))`: với vCap = vTop và v0 = vTop thì `(0)/(0) = NaN`. Trường hợp này **thường gặp, không phải biên hiếm**: receiver sprint đang chạy ở cap sẽ có `v0 = vTop` chính xác (deadband snap ở §4.2 bước 3 gán `vCurr = vTop`), và với exec = sprint thì `vCap = sprintSpeedMS = vTop` theo định nghĩa — tức bước 2 (§6) gọi `rampedAvgSpeedClipped(vTop, vTop, vTop, τ, t0)` ở mọi decide có receiver sprint ở cap. Parenthetical "(∞ nếu vCap ≥ vTop)" trong draft nêu đúng ý đồ nhưng công thức viết ra không thực thi được ý đồ đó khi v0 = vTop — implementer chép công thức y nguyên sẽ ra NaN.
  3. **v0 > vCap → sai số lặng, không NaN nên test không bắt được.** Ví dụ tính lại: v0 = 7, vTop = 8,1, vCap = 4,5 (exec jog), τ = 1,35, T = 1: `t_x` = 1,35·ln(1,1/3,6) = **−1,60 s** (âm — vô nghĩa vật lý); công thức cho **2,11 m/s**, trong khi trung bình đúng của decel từ 7 về 4,5 với TAU_DEC = 0,25 là `4,5 + 2,5×0,25×(1−e^(−4))` = **5,11 m/s** — sai **3,0 m/s** (≈ 3 m lead ở t0 = 1 s). Draft không hề nêu tiền điều kiện `v0 ≤ vCap`, cũng không có nhánh giảm tốc cho hàm clipped. Ca này xảy ra khi receiver đang chạy nhanh (vCurr cao sau sprint/press) nhưng exec là jog — hiếm nhưng có thật, và sai số lặng này đi thẳng vào lead → NOT_REACHED / mean lead (đúng 2 cổng nhạy nhất).
  4. **Bước 4 (§6): `tFlight` không có ở call site.** Draft viết "thay `sprintSpeedMS(...)` bằng `rampedAvgSpeedClipped(v0, vTop_m, sprint, τ_m, tFlight)` (tFlight đã tính trong hàm)" — nhưng `tFlight` chỉ được tính **bên trong** `unreachableLeadDiscount` (`pass.ts:84–86`), caller (`sim.ts:2165–2173`) không có nó. Implementer phải tự tính `tFlight = hypot(mLead.x−c.x, mLead.y−c.y)/PASS_SPEED_M_S` ở call site — spec phải ghi rõ.
- **Cách sửa (ghi sẵn để áp thẳng):** thêm guard vào cả hai hàm + test vào T-L8-06a:
  ```ts
  // T <= 0: giới hạn vAvg -> v0 (không để ∞×0 = NaN).
  // vCap >= vTop: cap == asymptote, clip không bao giờ bind -> trung bình không clip.
  // v0 >= vCap: đang giảm tốc về cap -> trung bình decel với TAU_DEC.
  if (T <= 0) return v0;
  if (vCap >= vTop) return rampedAvgSpeed(v0, vTop, tau, T);
  if (v0 >= vCap) return rampedAvgSpeed(v0, vCap, TAU_DEC, T);
  ```
  T-L8-06a thêm 3 ca: `rampedAvgSpeedClipped` với (v0=vTop, vCap=vTop), (v0=7, vCap=4,5) → ≈ 5,11, và T=0 → v0. Bước 4 ghi rõ công thức `tFlight` ở call site.

#### M-new-02 — M-01 sửa chưa đủ: hướng lead vẫn đọc `m.vx/m.vy` nhiễm snap (xem bảng §1, M-01)

- **Bằng chứng:** `pass.ts:249–257` — khi `execSpeedMS` được truyền, `computeLeadPoint` vẫn lấy **hướng** từ `(rvx, rvy)` (chỉ dùng `runDir` khi `speedNow ≤ 1e-9`); magnitude lấy từ `exec/jog` nên đã sạch, hướng thì chưa. `decide()` ở `sim.ts:1881` chạy **sau** movement loop + backstop trong cùng tick, nên decide ở đúng tick snap đọc `vx` vừa bị tính lại từ snap (tới 593 m/s, hướng ≈ ±x). Tần suất ~0,6 lần/trận.
- **Cách sửa (chọn 1 trong 2, ghi vào §6):** (a, khuyên dùng) §4.5, nhánh snap (`trueDisp > 0,35`): khôi phục `p.vx/p.vy` về giá trị trước backstop (giá trị `movePlayer` đã gán = tốc độ locomotion `dx×30`, lưu trước dòng `p.x = clampedX`) thay vì để giá trị snap `(p.x−preX)×30` — sửa một chỗ, sạch cho mọi reader của `vx`; hoặc (b) ở call site decide, truyền hướng từ state mới: `(cos(m.headingCurr)·m.vCurr, sin(m.headingCurr)·m.vCurr)` khi `headingCurr !== null`, fallback `runDir` như hiện tại. Thêm ca test vào T-L8-06b: lead sau snap-backstop phải cùng hướng với hướng chạy thật (không phải hướng ±x của snap).

#### M-new-03 — Lập luận bằng chứng effort-split sai số học: chênh 0,24 s KHÔNG phải "đúng bằng bias làm mịn"

- **File/mục:** `DRAFT-L8.md` §4.2 (đoạn "Bằng chứng đường cong không phụ thuộc effort đích"), `FIX-QC-L8-1.md` §2.2.
- **Bằng chứng:** số thì đúng (jog-only 1,24 s vs sprint 1,00 s, đã chạy lại), nhưng suy luận sai hai lớp. (1) Bias làm mịn áp dụng **như nhau cho cả hai nhóm** — trừ cùng 0,24 s khỏi cả hai thì chênh vẫn là 0,24 s (1,00 vs 0,76), hai nhóm không "trùng nhau sau khi trừ bias" như FIX viết. (2) Con số +0,24 s bản thân nó cũng không phải bias hệ thống: mô phỏng kiểm chứng của QC (đường cong exponential thật vTop = 8,07, τ = 1,35 → lượng tử hoá lưới 1,05 m → sai phân trung tâm ±6 frame, đo đúng định nghĩa episode) cho **bias hệ thống chỉ ~+0,07 s** (không lượng tử hoá: đo được 1,080 s vs thật 1,015 s); với lượng tử hoá, trung bình qua 11 pha lưới là **1,015 s (bias ~0,00)**, độ rải **0,76–1,24 s** — tức ±0,24 s là **độ rải nhiễu lượng tử hoá**, không phải bias hệ thống. Chênh 0,24 s giữa hai nhóm hợp lý nhất là **selection** (episode sprint chọn cầu thủ tăng tốc nhanh hơn / pace cao hơn) + nhiễu — không phải bias.
- **Hệ quả:** kết luận thiết kế (một đường cong chung, asymptote vTop) **vẫn đứng** — trên toán (v1 chứng minh không đạt được, v2 chứng minh đạt được cổng) + trên số (hai nhóm gần nhau: 1,24 vs 1,00, p90 2,94/2,44 chồng lấp lớn). Nhưng đoạn bằng chứng phải viết lại cho đúng, vì đây là cơ sở thực nghiệm nêu ra cho thay đổi cốt lõi C-01; để sai sẽ khiến implementer/vòng sau "sửa" nhầm chỗ.
- **Cách sửa:** viết lại đoạn §4.2 + FIX §2.2 theo hướng trên; giữ nguyên thiết kế và số cổng.

#### M-new-04 — Ngưỡng T-L8-03a quá lỏng: "xoay 180° ở sprint ≥ ~1,1 s" pass được cả với tham số v1

- **Bằng chứng (tính lại):** với tham số v2, 180° ở sprint 8,07 m/s mất 180/59,6 = **3,02 s** (7 m/s: 2,70 s); với tham số **v1** (540/3,0), 180° ở 8,07 m/s mất 180/146 = **1,23 s** — vẫn ≥ 1,1 s. Test như viết không phân biệt được v1/v2, tức không bắt được regression về tham số cũ. (Cổng A/B G-L8-6 vẫn bắt được — đây là lỗi test, không phải lỗi gate.)
- **Cách sửa:** T-L8-03a: "xoay 180° ở sprint (7–8 m/s) mất ≥ ~2,5 s (dự báo v2: 2,7 s ở 7 m/s; 3,0 s ở 8,07 m/s)" hoặc assert trực tiếp `TURN_RATE ≤ ~70 °/s` ở sprint.

#### M-new-05 — Hook đo G-L8-4b chưa định nghĩa đủ để implement: thiếu state phát hiện biên + điểm ghi trong tick + giá trị kỳ vọng lệch khỏi 2,83

- **File/mục:** `DRAFT-L8.md` §9.1 G-L8-4b, §11 (metric mới).
- **Bằng chứng:** (1) "khi `dist` lần đầu < 1,0 m trong tick đó, ghi `vCurr`" — "lần đầu" cần state `prevDist` per-player (debug-only) mà draft không hề nêu (reset khi nào? sống ở đâu?). Không có nó thì hook không implement được đúng nghĩa. (2) Điểm ghi không rõ: `vCurr` ghi trước hay sau bước ramp/displacement của tick đó? (3) Giá trị kỳ vọng 2,83 m/s là `vAllow` tại đúng `dist = 1,0 m`, nhưng tick đầu tiên `dist < 1,0` bắt đầu với `dist ∈ [1,0, 1,27]` (cộng tối đa 1 tick di chuyển 0,27 m) → `vAllow` lúc đó ∈ [2,83, 3,19], và 1 tick decel (TAU_DEC = 0,25) chỉ kéo `vCurr` ~12% về phía ≤ 2,83 → giá trị ghi được tới **~3,14 m/s**, median kỳ vọng ~2,9–3,1 chứ không phải 2,83. Band [2,0, 3,5] vẫn pass, nhưng spec phải nói đúng số kỳ vọng kẻo A/B đo 3,05 rồi tưởng lệch.
- **Cách sửa:** ghi rõ hook: "trong `movePlayer`, trước khi tính displacement: nếu `prevDist ≥ 1,0` và `dist < 1,0` thì ghi `vCurr` (sau bước ramp, trước displacement) vào mảng debug per-player; cập nhật `prevDist = dist` cuối tick (state debug-only, reset cùng run mới)"; sửa dự báo thành "~2,9–3,1 m/s (2,83 là giá trị tại đúng dist = 1,0)"; band giữ nguyên.

#### M-new-06 — Traceability: G-L8-8 không có REQ nào map tới trong ma trận §8

- **Bằng chứng:** §8 REQ-L8-02 ghi gate "G-L8-1..4b (§9.1)" — G-L8-8 (|Δv|/tick p99 + tại switch p50) không xuất hiện ở bất kỳ hàng REQ nào, dù §9.1 định nghĩa nó và §9.3 dự báo nó. Đây đúng là lỗi M-04 đã sửa cho G-L8-9/10/11 nhưng còn sót một cổng.
- **Cách sửa:** REQ-L8-02 gate → "G-L8-1..4b + G-L8-8 (§9.1)".

#### M-new-07 — T-L8-02b: "G-L8-4 không đổi" khi tắt vAllow là nói quá — phải là "ở lại trong band"

- **Bằng chứng:** với vAllow bật, episode decel gần đích có asymptote < 2,0 (vAllow nhỏ khi `dist` nhỏ) nên cắt 2,5 **nhanh hơn** 0,40 s — ví dụ asymptote 1,0 m/s: t = 0,25·ln(3,5/1,5) = 0,21 s, **dưới biên dưới band** [0,25, 0,65] cho episode đơn lẻ. p50 toàn tập vẫn ~0,40 s (phần lớn episode là effort-switch xa đích, vAllow không bind) nên ablation vẫn phân biệt được qua G-L8-4b, nhưng khẳng định "không đổi" là sai theo nghĩa đen.
- **Cách sửa:** T-L8-02b (và §8 REQ-L8-02/04): "G-L8-4b phải trượt khi tắt vAllow, G-L8-4 p50 ở lại trong band [0,25, 0,65]".

### Khuyến nghị

#### R-new-01 — Con số bias làm mịn +0,24 s là heuristic nửa-cửa-sổ, không phải bias hệ thống: sửa nhãn trong R-03, giữ nguyên band

- **Bằng chứng:** mô phỏng QC (§3 M-new-03): phần hệ thống ~+0,07 s; ±0,24 s là độ rải nhiễu lượng tử hoá (min 0,76 / max 1,24 s qua 11 pha lưới). Band [0,8, 1,6] = 1,2 ± 0,40 vẫn đứng — chỉ cần đổi cách phân rã thành "±0,24 (rải nhiễu đo) ± 0,16 (pro/amateur)" thay vì "−0,24 (bias) −0,16 (pro)". Không đổi số cổng nào.

#### R-new-02 — Trigger reset §4.5 là cause-blind: nó sẽ nổ cả trên tick Q-OPEN-1 nếu mover lạ nằm trong caller này

- **Bằng chứng:** điều kiện duy nhất là `trueDisp > 0,35` trong caller non-carrier — nó không phân biệt snap backstop với bất kỳ displacement lớn nào khác trong cùng caller, kể cả mover chưa biết của Q-OPEN-1 (0,5 m/tick, 28 lần/trận). Tuyên bố "Q-OPEN-1 KHÔNG nằm trong phạm vi §4.5" đúng về ý đồ nhưng cơ chế như viết không thực thi được sự phân biệt đó. Tác động không đáng kể (receiver vừa nhận bóng bị reset `vCurr = 0` 28 lần/trận rồi tăng tốc lại) — chỉ cần ghi chú rõ trong §4.5 để vòng sau khỏi hiểu nhầm là đã loại trừ được Q-OPEN-1.

#### R-new-03 — Số M-08 dùng xấp xỉ tuyến tính; dự báo switch-p50 "~0,5" bỏ sót step sprint→walk

- **Bằng chứng:** step exact (exponential): accel 0,197 (draft 0,20 ✓); decel jog→walk **0,312** (draft 0,33); sprint→walk **0,761** (draft 0,81) — kết luận không đổi. Nhưng dự báo switch p50 "~0,5" chỉ tính arrival-coincident (6%) mà bỏ qua step đầu của switch sprint→walk (**0,76 m/s**, ~4 tick/switch vượt 0,5). Gate là ≤ 1,0 nên vẫn pass ngay cả khi median là 0,76 — chỉ cần sửa dự báo điểm thành "≤ ~0,8 (worst case sprint→walk)" để A/B khỏi tưởng lệch khi đo 0,7.

#### R-new-04 — Hàng watch decel-tới-dừng chưa có ngưỡng flag (không như `energyEndMean` có flag < 40)

- **Bằng chứng:** §9.2 watch decel-tới-dừng chỉ ghi "báo cáo, không dừng vòng", không có điều kiện flag — một ca tệ đi (p50 > 4,4 s baseline) sẽ chỉ nằm trong báo cáo mà không trigger điều tra. Đề xuất: flag nếu p50 > 4,4 s (tệ hơn baseline) để chẩn đoán decision-layer.

### Ghi chú nhỏ (không lập finding riêng)

- §10 mục 2 trích RNG việt vị 25% ở `sim.ts:2124` — vị trí thật là **`:2243`** (QC-1 đã nêu; draft v2 lặp lại số dòng sai của file lineage). Mục này là "không làm" nên vô hại, sửa một dòng khi áp amendment.
- §9.3/G-L8-3: xem M-05 trong bảng §1 (pace 20 ngoài fixture).
- Deadband float-equality: xem ghi chú C-01 cuối §1.

---

## §4. Đếm findings vòng 2

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn (mới) | **0** | — |
| Cần sửa (mới) | **7** | M-new-01, M-new-02, M-new-03, M-new-04, M-new-05, M-new-06, M-new-07 |
| Khuyến nghị (mới) | **4** | R-new-01, R-new-02, R-new-03, R-new-04 |
| Vòng 1: ĐÃ SỬA ĐÚNG | 14/16 | C-01, C-02, C-03, C-04, M-02, M-03, M-04, M-05, M-06, M-07, M-08, R-01, R-02, R-04 |
| Vòng 1: SỬA CHƯA ĐỦ / MỘT PHẦN | 2/16 | M-01 (→ M-new-02), R-03 (→ R-new-01) |

## Verdict: PASS (không còn Chặn)

Draft L8 v2 đã sửa đúng cả 4 Chặn vòng 1 — kiểm chứng độc lập bằng chạy lại script, tính lại số, và đọc code tại từng dòng trích: asymptote `vTop` cho t_to_jog/t_to_sprint 1,10/2,73 s trong cổng; G-L8-4/4b mới đo đúng giảm tốc (thật 0,40 s, n=1111, chạy lại khớp); reset snap đặt đúng caller sau backstop (`sim.ts:1577–1582`, `preX/preY` có sẵn, điều kiện kích hoạt được); đủ 5 điểm ghi vị trí, chỉ trong `sim.ts`. 11/16 findings vòng 1 còn lại cũng đã sửa đúng; 2 mục còn khiếm khuyết (M-01 hướng lead, R-03 nhãn bias) đã có finding mới tương ứng.

**Điều kiện implement:** áp 7 amendment M-new-01→07 (§3) vào draft trước khi implement — mỗi điểm đã ghi rõ cách sửa (guard + test + wording), không cần thiết kế lại, không cần vòng QC mới cho riêng chúng trừ khi parent muốn (v3 + QC vòng 3 chỉ cho 7 điểm này). R-new-01→04 ghi nhận kèm, không chặn.

**Không tuyên bố `green_bug_free`.** Còn lại phía trước: implement → T-L8-00 fail-check → suite 139/141 → A/B 3 seed (T-L8-09) → QC độc lập sau implement (T-L8-11).

---
*QC độc lập vòng 2, 2026-11-07. Không sửa DRAFT-L8.md, FIX-QC-L8-1.md hay bất kỳ file nào khác ngoài báo cáo này.*
