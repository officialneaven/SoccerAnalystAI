# QC ĐỘC LẬP — DRAFT L8 accel ramp v3 (vòng 3, HẸP)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` **v3** (md5 `5a8f01f3df4caef131a5e21038dd6600`, 408 dòng).
- Checklist: `QC-DRAFT-L8-2.md` (md5 `7a3df504f5a538cefa254a06cc81c62e`, verdict PASS — 0 Chặn / 7 Cần sửa / 4 Khuyến nghị).
- Đối chiếu: `FIX-QC-L8-2.md` (md5 `1f2dcc19ecd99ec133b9f8e726dd931c`, 107 dòng); nền `QC-DRAFT-L8-1.md`, `FIX-QC-L8-1.md` (md5 `f3285059c3857af2553aa86a7226ad97`), `BASELINE-L8.md`; code `engine/src/sim.ts`, `engine/src/pass.ts`.
- Phạm vi: **chỉ 7 amendment M-new-01→07 + 4 R-new-01→04** (vòng 2 đã PASS toàn draft, không review lại toàn draft).
- Trạng thái: ☐ Not done — QC vòng 3, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: FAIL — 1 Chặn (C-3-01, hiệu chuẩn cổng cứng G-L8-4b), 2 Cần sửa, 5 Khuyến nghị.** 10/11 điểm đã áp đúng; điểm còn lại (M-new-05) áp chưa đủ: kỳ vọng ~2,9–3,1 m/s sai theo đúng cơ chế của draft, band [2,0, 3,5] chưa được chứng minh là pass. Cần v4 sửa hẹp 3 mục (C-3-01 + M3-01 + M3-02) rồi re-QC hẹp phần đó trước khi implement.

## Phương pháp QC vòng 3 (không tin lời fix report suông)

1. **Tính lại toàn bộ số học bằng Python độc lập** (guard 3 biên, TURN 180°, vAllow, step exact, τ-spread, kỳ vọng G-L8-4b) — không dùng số của FIX-QC-L8-2.md làm đầu vào.
2. **Mô phỏng trung thực cơ chế draft §4.2** (ramp về vTop, clip tại `vWantEff = min(vWant, vAllow)`, decel TAU_DEC = 0,25, dt = 1/30) trên các ca tiếp cận 2–20 m × jog/sprint/walk, ghi `vCurr` đúng điểm hook M-new-05 (sau ramp, trước displacement, tick đầu `dist < 1,0`).
3. **Đọc lại code engine tại mọi dòng draft trích:** `sim.ts` :696–740 (movePlayer), :1074–1077, :1557–1582 (non-carrier loop + backstop), :1882 (`decide`), :2116–2173 (decide lead + `unreachableLeadDiscount` call site), :2243 (RNG việt vị); `pass.ts` :70–94 (`unreachableLeadDiscount`), :240–295 (`computeLeadPoint`); grep toàn `engine/src/` cho `p.vx`/`prevDist`.
4. **Grep toàn draft v3** cho các câu/số sai cũ (`0,96/2,76`, `τ đúng ≈ 1,2`, `G-L8-4 không đổi`, `nằm giữa`) để kiểm tra còn sót không.

---

## §1. Bảng verify 11 điểm

| Mã | Kết quả | Bằng chứng xác minh (độc lập) |
|---|---|---|
| **M-new-01** | **ĐÃ ÁP ĐÚNG** | Guard §6 đúng cả 3 biên, đúng thứ tự QC2 yêu cầu. Tính lại (v0=7, vTop=8,1, vCap=4,5, τ=1,35, T=1): `t_x` thuần = **−1,60 s** (âm, vô nghĩa); công thức thuần cho **2,11 m/s**; decel đúng `4,5 + 2,5×0,25×(1−e^(−4))` = **5,11 m/s** ✓. T=0 → `(τ/0)·(1−1) = ∞×0 = NaN` trong JS, guard `T ≤ 0 → v0` chặn được ✓. vCap=vTop, v0=vTop → `t_x = τ·ln(0/0) = NaN`, guard 2 trả `rampedAvgSpeed(vTop, vTop, τ, T) = vTop` ✓. Thứ tự guard (T → vCap≥vTop → v0≥vCap) đúng: v0 ≤ vTop luôn đúng do clip §4.2 nên guard 2 không che mất ca decel. `tFlight` ở call site §6 bước 4: `hypot(mLead.x−c.x, mLead.y−c.y)/PASS_SPEED_M_S` — khớp từng biến với công thức trong hàm (`pass.ts:84–86`, `hypot(leadX−carrierX, leadY−carrierY)/PASS_SPEED_M_S`) và với scope caller (`sim.ts:2120` `mLead`, `c` carrier, call site `:2165–2173` không có `tFlight`) ✓. T-L8-06a đủ 3 ca (§8 + §11): (v0=vTop, vCap=vTop), (v0=7, vCap=4,5) → ≈ 5,11, T=0 → v0 ✓. Xem Khuyến nghị R3-04 (§11 ghi ca 1 chỉ "không NaN", yếu hơn §8). |
| **M-new-02** | **ÁP CHƯA ĐỦ** (phần sửa đúng, phần test chưa đủ) | **Phần sửa ĐÃ ÁP ĐÚNG:** §4.5 ghi rõ cách (a) — lưu `preVx/preVy` trước dòng `p.x = clampedX`, nhánh snap khôi phục `p.vx = preVx, p.vy = preVy`; cách (b) ĐÃ BÁC với lý do đầy đủ (chỉ vá một call site, để `vx` nhiễm tồn tại cho mọi reader khác) — lý do này đúng: grep `sim.ts` cho thấy `vx` còn được đọc ở `:1950`, `:2012`, `:2311` (carrier — không qua backstop), `:2708–2711` (target) ngoài decide `:2120`. Đối chiếu code: giữa `movePlayer` trả về và khối backstop không có dòng nào chạm `p.vx` (`sim.ts:1557–1582` — `preX/preY` gán ngay trước `movePlayer`, clamp trong `if (clampedX !== p.x)`), nên vị trí lưu là khả thi và không có đường nào nhánh snap chạy mà `preVx` chưa gán (lưu và dùng trong cùng một `if`) ✓. `decide()` ở `:1882` (draft ghi `:1881`, lệch 1 dòng do drift file — vô hại) chạy sau movement loop trong cùng tick ✓; hướng lead từ `(rvx, rvy)` ở `pass.ts:249–257` ✓. **Phần test CHƯA ĐỦ → M3-02:** T-L8-06b (§8 + §11) chỉ ghi "lead sau snap-backstop cùng hướng với hướng chạy thật", **không ghi điều kiện decide ở đúng tick snap**. Test viết theo đó có thể setup snap rồi gọi decide/computeLeadPoint ở tick sau (sau khi `movePlayer` tiếp theo đã ghi đè `vx`) — pass tầm thường ngay cả khi không có fix. Điều kiện phân biệt ("decide ngay trong cùng tick snap, trước `movePlayer` tiếp theo") phải ghi vào test. (T-L8-05a kiểm tra trực tiếp việc khôi phục `vx/vy` nên fix vẫn có lưới bắt — đây là lỗi test, không phải lỗi fix.) |
| **M-new-03** | **ĐÃ ÁP ĐÚNG** | §4.2 viết lại đúng cả hai lớp: (1) bias trừ như nhau cho cả hai nhóm thì chênh vẫn 0,24 s (1,00 vs 0,76 sau trừ — tính lại đúng); (2) +0,24 s không phải bias hệ thống, bias hệ thống chỉ ~+0,07 s, ±0,24 s là độ rải nhiễu lượng tử hoá; chênh = selection + nhiễu; kết luận thiết kế vẫn đứng ✓. Đính chính đủ rõ: `FIX-QC-L8-1.md` **không sửa** (md5 giữ nguyên `f3285059c3857af2553aa86a7226ad97` ✓), câu sai của nó (`FIX-QC-L8-1.md:65`: *"Chênh t(4,5) giữa hai nhóm = 0,24 s = đúng bias làm mịn — tức sau khi trừ bias hai nhóm gần như trùng nhau"*) được trích nguyên văn và đính chính trong draft §4.2 + `FIX-QC-L8-2.md` §2.2 ✓. Grep toàn draft v3: không còn câu nào khẳng định "chênh = bias" ngoài ngữ cảnh đính chính ✓. (Số dây chuyền trong §5 còn một câu stale — xem Khuyến nghị R3-03, không thuộc M-new-03.) |
| **M-new-04** | **ĐÃ ÁP ĐÚNG** | Ngưỡng T-L8-03a siết về ≥ ~2,7 s + assert `TURN_RATE ≤ ~70 °/s` ở sprint, có ở cả §8 REQ-L8-03 và §11 ✓. Tính lại: v2 (300/2,0): TURN @7 = **66,7 °/s** → 180° = **2,70 s**; @8,07 = **59,6 °/s** → **3,02 s** ✓. v1 (540/3,0): @8,07 = **146,3 °/s** → **1,23 s**; @7 = **162,0 °/s** → **1,11 s** — trượt cả hai ngưỡng mới ✓ (ngưỡng cũ ≥ ~1,1 s pass được v1, ngưỡng mới phân biệt được). Assert ≤ 70: v2 pass (59,6–66,7), v1 fail (146–162) ✓. Xem Khuyến nghị R3-05 (assert chưa chốt tốc độ đo). |
| **M-new-05** | **ÁP CHƯA ĐỦ** (kỳ vọng sai + hook còn mơ hồ) | Định nghĩa hook đã có đủ 4 thành phần bề mặt: state debug-only `prevDist` per-player, điểm ghi (sau ramp, trước displacement, khi `prevDist ≥ 1,0` và `dist < 1,0`), cập nhật cuối tick, reset cùng run mới — có ở §9.1 G-L8-4b, §9.3, §11 ✓; band [2,0, 3,5] giữ nguyên ✓; số `vAllow` tại dist 1,27 m = **3,19** và sau 1 tick decel **~3,14** tính lại đúng phép tính (√(2·4·1,27) = 3,19; hệ số decel 1 tick `1−e^(−1/7,5)` = 0,125; 3,19 − 0,125×(3,19−2,83) = 3,14) ✓. **Nhưng tiền đề của phép tính đó sai → Chặn C-3-01 (§2):** nó giả định `vCurr` bước vào tick ghi **bằng** `vAllow` tại đầu tick (3,19). Mô phỏng trung thực cơ chế draft (§2) cho thấy `vCurr` luôn **lag trên** `vAllow` ~0,9–1,3 m/s trong suốt quá trình tiếp cận (vAllow rơi liên tục, tracker bậc nhất τ_dec = 0,25 s không đuổi kịp) → giá trị ghi thật là **3,56–4,10**, không phải ~2,9–3,1. **Và mơ hồ spec → Cần sửa M3-01 (§2):** "cập nhật `prevDist = dist` cuối tick" không nói rõ `dist` nào; đọc thành dist-sau-displacement thì hook **không bao giờ kích hoạt**; `prevDist` cũng không có trong danh sách state §4.1. |
| **M-new-06** | **ĐÃ ÁP ĐÚNG** | §8 REQ-L8-02 gate đã là **"G-L8-1..4b + G-L8-8 (§9.1)"** ✓ (dòng duy nhất cần sửa; không REQ nào khác cần map G-L8-8). |
| **M-new-07** | **ĐÃ ÁP ĐÚNG** | Wording đã đổi ở cả hai chỗ yêu cầu: §8 REQ-L8-02 (T-L8-02b: "G-L8-4 p50 ở lại trong band [0,25, 0,65] — M-new-07: không khẳng định 'không đổi'") và §11 T-L8-02b (cùng câu) ✓. Grep toàn draft: không còn khẳng định "G-L8-4 không đổi" nào ngoài dòng changelog mô tả chính việc sửa này ✓. |
| **R-new-01** | **ĐÃ ÁP ĐÚNG** | Nhãn đã sửa ở §5 (TAU_ACC: "phần hệ thống của làm mịn chỉ ~+0,07 s; ±0,24 s là **độ rải nhiễu lượng tử hoá**") và §9.1 G-L8-1 ("1,2 −0,24 (rải nhiễu đo) −0,16 (pro…)") + G-L8-2 ("Thành phần 0,24 ở đây cũng là rải nhiễu đo") ✓. Số dây chuyền đã sửa thành số trừ bias-hệ-thống: **1,13 s** (1,2 − 0,07) và **2,93 s** (3,0 − 0,07) trong §5 ✓; không còn `0,96/2,76 s` hay `τ đúng ≈ 1,2` trong draft v3 (grep 0 kết quả) ✓. Số band không đổi ✓. (Một câu trong cùng đoạn §5 còn dùng số spread của bias cũ — xem Khuyến nghị R3-03.) |
| **R-new-02** | **ĐÃ ÁP ĐÚNG** | Ghi chú cause-blind có trong §4.5: điều kiện `trueDisp > 0,35` "không phân biệt snap backstop với bất kỳ displacement lớn nào khác trong cùng caller, kể cả mover Q-OPEN-1", tác động "~28 lần/trận rồi tăng tốc lại", ghi để vòng sau khỏi hiểu nhầm ✓. |
| **R-new-03** | **ĐÃ ÁP ĐÚNG** | Số step exact có trong §9.1 G-L8-8 và §9.3: accel **0,197**, jog→walk **0,312**, sprint→walk **0,761** ✓. Tính lại: 8,07×(1−e^(−1/40,5)) = **0,1968**; 2,5×(1−e^(−1/7,5)) = **0,3121**; 6,1×(1−e^(−1/7,5)) = **0,7614** ✓. Dự báo switch p50 thành **"≤ ~0,8 (worst case sprint→walk)"** ở cả §9.1 và §9.3 ✓; gate ≤ 1,0 vẫn pass ngay cả khi median là 0,76 ✓. |
| **R-new-04** | **ĐÃ ÁP ĐÚNG** | Watch decel-tới-dừng §9.2 đã có ngưỡng flag: **"flag nếu p50 > 4,4 s (tệ hơn baseline)"** để chẩn đoán decision-layer ✓. |

**Tổng: 10/11 ĐÃ ÁP ĐÚNG; M-new-02 ÁP CHƯA ĐỦ (test); M-new-05 ÁP CHƯA ĐỦ (kỳ vọng + spec hook).**

---

## §2. Findings MỚI trong v3

### Chặn

#### C-3-01 — Kỳ vọng G-L8-4b ~2,9–3,1 m/s sai theo đúng cơ chế của draft; band [2,0, 3,5] chưa được chứng minh là pass

- **File/mục:** `DRAFT-L8.md` §5 (ABRAKE), §9.1 G-L8-4b, §9.3 (dòng G-L8-4b), §11 (metric mới); `FIX-QC-L8-2.md` §2.4.
- **Bằng chứng (mô phỏng trung thực cơ chế draft, Python độc lập):** mô phỏng §4.2 đúng từng bước — `vAllow = √(2·4·dist)`, `vWantEff = min(vWant, vAllow)`, tăng tốc về vTop (τ_acc = 1,35) rồi clip, giảm tốc về `vWantEff` với TAU_DEC = 0,25, dt = 1/30, displacement = `vCurr×dt` cap bởi `dist` — ghi `vCurr` sau ramp, trước displacement, ở tick đầu `dist < 1,0` (prevDist theo nghĩa literal, xem M3-01). Kết quả theo khoảng cách tiếp cận (từ đứng yên, vTop = 8,07):

  | Tiếp cận | jog (vWant 4,5) | sprint (vWant 8,07) |
  |---|---|---|
  | 2 m | **2,87** | 2,87 |
  | 3 m | **3,23** | 3,23 |
  | 5 m | **3,56** | 3,56 |
  | 10 m | **3,61** | **3,86** |
  | 20 m | **3,57** | **4,00** |
  | walk (vWant 2,0) | **2,00** (mọi khoảng cách — vWant bind, không phải vAllow) | — |

  Đã chạy từ trạng thái đang chạy (v0 = vWant): jog 5–20 m → 3,59–3,64; sprint 5–20 m → **3,88–4,10**. Chỉ tiếp cận ngắn (≤ 3 m) mới rơi vào dải ~2,9–3,1 của draft; mọi tiếp cận dài (≥ 5 m — đúng các ca vAllow thực sự chi phối) cho **3,56–4,10**, tức **tại hoặc vượt biên trên band 3,5** (jog dài 3,56–3,64 vượt nhẹ; sprint dài 3,86–4,10 vượt rõ).
- **Nguyên nhân sai:** phép tính QC2/FIX §2.4 giả định `vCurr` bước vào tick ghi **bằng** `vAllow` tại đầu tick (3,19) rồi decel 1 tick 12% về phía 2,83 → 3,14. Tiền đề đó mâu thuẫn với chính cơ chế draft: `vAllow` **rơi liên tục** trong lúc tiếp cận (tốc độ rơi `|dvAllow/dt| = (4/vAllow)·vCurr ≈ 4,8 m/s²` ở dist ~1 m), còn `vCurr` là tracker bậc nhất với τ_dec = 0,25 s nên **lag trên vAllow một lượng ≈ τ·|dvAllow/dt| ≈ 0,9–1,3 m/s** trong suốt quá trình — kiểm chứng bằng cả mô phỏng trên và tính giải tích (lag ≈ 0,25 × 4,8 ≈ 1,2 m/s). `vCurr` không bao giờ "đứng sẵn" ở `vAllow` để chỉ cần 1 tick decel nữa. Phép tính 3,14 tính đúng số học, sai vật lý.
- **Hệ quả:** (1) Kỳ vọng điểm "~2,9–3,1" chỉ đúng cho tiếp cận ngắn, không phải median chung — A/B đo 3,6–3,9 sẽ tưởng lệch trong khi cơ chế chạy đúng. (2) Khẳng định "Band giữ nguyên [2,0, 3,5] — vẫn pass" **chưa được chứng minh**: biên trên 3,5 cắt ngang giữa phân phối dự báo (jog dài ~3,6, sprint dài ~3,9–4,1), không nằm trên nó — median thực tế phụ thuộc mix tiếp cận/effort chưa từng đo, nên không thể kết luận pass. Chạy A/B với cổng này thì G-L8-4b có thể fail trên implementation đúng, kích hoạt luật dừng §9.4 một cách oan. (3) Dòng "Band tương đương ABRAKE ∈ [2,0, 6,1]" (§9.1) cũng sai theo cùng lý do: nó đồng nhất giá trị ghi với `vAllow` tại dist = 1,0, bỏ qua lag ~1 m/s — với lag, band [2,0, 3,5] tương đương ABRAKE thấp hơn nhiều.
- **Cách sửa (v4, sửa cả 4 chỗ §5 / §9.1 / §9.3 / §11):** (a) Viết lại kỳ vọng thành dải theo tiếp cận/effort: "~2,9 (tiếp cận ≤ 3 m) tới ~3,6 (jog dài) / ~3,9–4,1 (sprint dài); walk ~2,0" (số từ bảng trên, đã tính lại). (b) Nới biên trên band tới **~4,2** (provisional — bao được ca sprint dài 4,10 trong mô phỏng, còn biên dưới 2,0 giữ nguyên) **hoặc** tách metric theo effort (jog/sprint) + diagnostic theo khoảng cách tiếp cận để A/B chẩn đoán được mix thay vì đoán median. (c) Sửa/xoá dòng tương đương ABRAKE cho khớp với lag (hoặc ghi rõ nó chỉ đúng khi bỏ qua lag). (d) Ghi rõ mix tiếp cận là ẩn số: A/B phải báo phân phối giá trị ghi theo effort + khoảng cách tiếp cận kèm median, trước khi kết luận pass/fail G-L8-4b.

### Cần sửa

#### M3-01 — Hook G-L8-4b: "cập nhật `prevDist = dist` cuối tick" mơ hồ về `dist` nào; `prevDist` không có trong danh sách state §4.1

- **Bằng chứng:** (1) `dist` trong `movePlayer` (§4.2 bước 2) là khoảng cách **đầu tick**. "Cập nhật `prevDist = dist` cuối tick" có hai cách đọc. Đọc A (literal — lưu biến `dist` đầu tick vào cuối `movePlayer`): hook kích hoạt đúng 1 lần mỗi lần tới đích (mô phỏng §2 xác nhận). Đọc B (tính lại dist sau displacement rồi lưu): hook **không bao giờ kích hoạt** — vì khi target không đổi và không có chuyển động xen giữa, `prevDist` (cuối tick trước) bằng đúng `dist` (đầu tick này), nên điều kiện `prevDist ≥ 1,0 và dist < 1,0` không thể đồng thời đúng (mô phỏng đọc B cho kết quả `None` trên mọi ca 2–20 m × jog/sprint/walk). Một implementer cẩn thận hoàn toàn có thể chọn đọc B ("cuối tick" gợi ý khoảng cách cuối tick). (2) §4.1 (danh sách state per-player) chỉ có `vCurr, headingCurr` — `prevDist` không có mặt ở đó, dù §9.1 gọi nó là "state debug-only per-player". (3) Chưa ghi rõ hành vi khi target đổi giữa chừng (`assignEffort` gán target mới mỗi tick): `prevDist` (target cũ) so với `dist` (target mới) có thể kích hoạt ghi nhầm / bỏ lỡ lần tới đích thật.
- **Cách sửa:** thêm `prevDist` vào §4.1 (khai báo, init, reset cùng run mới); ghi rõ một dòng: "`prevDist` lưu **dist đầu tick** (biến `dist` đã tính ở §4.2 bước 2), **không** tính lại sau displacement"; ghi rõ hook chỉ xét khi target không đổi trong tick đó (hoặc ghi rõ target-change được chấp nhận là nhiễu và diagnostic sẽ tách).

#### M3-02 — T-L8-06b chưa ghi điều kiện decide ở đúng tick snap (xem bảng §1, M-new-02)

- **Cách sửa:** thêm vào T-L8-06b (§8 + §11): "setup backstop snap ở tick N, gọi `decide()` **ngay trong tick N, trước `movePlayer` tiếp theo**; lead phải cùng hướng với hướng chạy thật (không phải hướng ±x của snap)". Không có câu này, test có thể pass tầm thường mà không cần fix.

### Khuyến nghị

#### R3-01 — Coupling bỏ qua `vAllow`: guard decel `v0 ≥ vCap` (M-new-01) decel về `vCap` (= exec), trong khi `movePlayer` decel về `vWantEff = min(vWant, vAllow)`

- **Bằng chứng / lượng hóa:** khi `vAllow < vCap` (receiver đã gần target, dist ≲ 2,5 m ở jog), guard cho trung bình cao hơn thật. Ca v0=7, vCap=4,5, T=1: guard cho 5,11; thật với `vAllow` tại dist 2 m (= 4,0) là 4,74 (lệch 0,37); với `vAllow` tại dist 1 m (= 2,83) là 3,85 (lệch **1,26 m/s ≈ 1,3 m lead**). Nhánh tăng tốc cũng vậy: coupling clip tại exec, `movePlayer` clip tại `vWantEff` (thấp hơn khi gần đích). Ca thường gặp (receiver xa target, `vAllow ≥ exec`) thì không lệch — đây là xấp xỉ có biên, không phải lỗi guard.
- **Cách xử lý:** ghi chú trong §6 rằng coupling **không mô hình `vAllow`** (xấp xỉ có chủ ý, lệch tối đa ~1,3 m ở ca tới đích); theo dõi qua NOT_REACHED ở A/B, không cần sửa công thức trong v4.

#### R3-02 — Khôi phục `preVx` không làm sai `vCurr` ở tick sau snap (đã kiểm — không phải lỗi), nhưng comment code cũ tại backstop sẽ mâu thuẫn với fix

- **Đã kiểm:** nhánh snap §4.5 gán `vCurr = 0, headingCurr = null` **sau** bước 4 §4.2 (`vCurr` = displacement/dt trong `movePlayer`) nên không có xung đột thứ tự; tick sau `movePlayer` ramp lại từ 0 và ghi đè `vx/vy` bằng displacement mới — `vx` khôi phục chỉ sống đúng 1 tick tới `decide()` cùng tick, đúng mục đích. Không có lỗi ở đây.
- **Còn lại:** comment trong code tại backstop (`sim.ts`, trên khối clamp: *"vx,vy are recomputed from the CLAMPED displacement, so the next tick's lead projection sees the position the player actually reached"*) sẽ **sai** sau khi áp cách (a) — `vx/vy` sau snap sẽ là giá trị pre-backstop, không phải clamped displacement. Implementer cần cập nhật comment đó khi sửa code (ghi rõ `vx/vy` khôi phục về locomotion, vị trí thì vẫn là clamped).

#### R3-03 — §5 còn một câu dùng số spread của bias cũ (0,24 s): "nằm giữa" sai + "Chênh 0,15–0,28 s τ" chưa tính lại

- **Bằng chứng (tính lại):** §5 viết "dự báo v2 t_to_jog 1,10 s nằm giữa số đã-trừ-bias-hệ-thống (1,13 s) và số thô (1,2 s)" — **sai: 1,10 < 1,13**, không nằm giữa. "Chênh 0,15–0,28 s τ tương đương chênh ~0,12–0,23 s t_to_jog": với bias-hệ-thống đúng 0,07 s, spread τ thật là **0,035–0,086 s** (jog: 1,2/0,816 − 1,13/0,816 = 0,086; sprint: 3,0/2,021 − 2,93/2,021 = 0,035), tương đương **~0,07 s** t_to_jog — còn dải 0,15–0,28 / 0,12–0,23 khớp với phép tính dùng bias cũ 0,24 s (jog: 1,2/0,816 − 0,96/0,816 = 0,294; sprint: 0,119). Câu này là số học v2 chưa tính lại, không phải lỗi nhãn R-new-01 (nhãn + số 1,13/2,93 đã đúng).
- **Cách sửa:** "1,10 s thấp hơn số đã-trừ-bias-hệ-thống (1,13 s) 0,03 s"; "Chênh 0,03–0,09 s τ tương đương chênh ~0,07 s t_to_jog". Kết luận "nhỏ so với band cổng" vẫn đúng (thậm chí đúng hơn).

#### R3-04 — T-L8-06a §11 ghi ca biên 1 yếu hơn §8: chỉ "không NaN", thiếu giá trị kỳ vọng

- **Bằng chứng:** §8 REQ-L8-06 ghi ca 1 là "(v0=vTop, vCap=vTop) → không NaN, bằng `rampedAvgSpeed(vTop, vTop, τ, T)` = vTop"; §11 T-L8-06a chỉ ghi "→ không NaN" — test viết theo §11 sẽ pass với bất kỳ giá trị không-NaN nào (kể cả sai). Đồng bộ §11 với §8 (thêm "= vTop").

#### R3-05 — Assert `TURN_RATE ≤ ~70 °/s` ở sprint chưa chốt tốc độ đo

- **Bằng chứng:** TURN_RATE v2 giảm theo tốc độ: 70,6 °/s ở 6,5 m/s; 66,7 ở 7; 59,6 ở 8,07. Test 180° đã chốt 7–8 m/s, nhưng assert trực tiếp chỉ ghi "ở sprint" — nếu test đo ở 6,5 m/s thì v2 đúng vẫn trượt assert (70,6 > 70). Chốt assert ở **7–8 m/s** như test 180°.

### Ghi chú nhỏ (không lập finding riêng)

- `decide()` thật ở `sim.ts:1882`, draft ghi `:1881` (§4.5) / `:1880` (§3) — lệch 1–2 dòng do drift file, thứ tự (decide sau movement loop, step 3 trong `step()`) đã xác minh đúng; không cần sửa gấp, sửa kèm v4.
- Hàng changelog v1→v2 (§đầu file) còn ghi "(dự báo 2,83)" (C-02) và "switch p50 dự báo ≤ ~0,5" (M-08) — đó là **lịch sử v2**, không phải khẳng định của v3 (v3 đã sửa ở §9.1/§9.3); không cần sửa, chỉ ghi nhận để vòng sau khỏi đọc nhầm thành số hiện hành.
- RNG việt vị 25% ở `sim.ts:2243` ✓ (draft §10 đã sửa đúng; grep thấy thêm 2 lần `chance(0.25)` khác ở `:1827`, `:2921` nhưng không phải việt vị).

---

## §3. Trả lời trực tiếp 4 câu hỏi holes-mới của task

| Câu hỏi | Trả lời |
|---|---|
| Guard decel `v0 ≥ vCap` có tương tác sai với clip `vWantEff` không? | **Có, nhưng có biên và chỉ khi gần đích** — xem R3-01: coupling dùng `vCap` (= exec) làm asymptote decel, `movePlayer` dùng `vWantEff = min(vWant, vAllow)`; lệch 0 khi `vAllow ≥ exec`, tối đa ~1,3 m/s (≈ 1,3 m lead) khi receiver cách target ~1 m. Ghi chú là xấp xỉ có chủ ý, không sửa công thức v4. |
| Khôi phục `preVx` có làm sai `vCurr` ở tick sau snap không? | **Không** — xem R3-02: `vCurr = 0` được gán sau bước 4 §4.2 trong cùng nhánh snap; tick sau ramp lại từ 0, `vx/vy` bị ghi đè bởi `movePlayer`. Chỉ cần cập nhật comment code cũ tại backstop. |
| `prevDist` debug-only có rò rỉ vào logic chơi không? | **Không rò rỉ theo spec** — nó chỉ được đọc bởi điều kiện ghi hook và ghi vào mảng debug; không có dòng nào trong draft cho nó ảnh hưởng `vCurr`/`vWantEff`/displacement. Rủi ro thực tế là ngược lại: spec mơ hồ tới mức hook có thể không kích hoạt (đọc B, xem M3-01), và target-change chưa được xử lý. |
| Ngưỡng T-L8-03a mới có mâu thuẫn với G-L8-5/G-L8-6 không? | **Không.** T-L8-03a (180° ≥ ~2,7 s ở 7–8 m/s) tương đương TURN_RATE ≤ ~67 °/s ở 7 m/s — nằm dưới cap cấu trúc của G-L8-6 (turn/tick p99 ≤ 200 °/s, cap lớn nhất ở v > 2 là 150 °/s) và dưới chặn trên G-L8-5 (p99 turn 0,5 s ≤ 200 °/s, chặn trên cấu trúc ~180 °/s). Ba ngưỡng nhất quán theo chiều chặt dần: unit test (~67) < cap hàm (150) < cổng A/B (200). |

---

## §4. Đếm findings vòng 3

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn (mới) | **1** | C-3-01 (G-L8-4b: kỳ vọng + band sai/chưa chứng minh) |
| Cần sửa (mới) | **2** | M3-01 (spec `prevDist`), M3-02 (T-L8-06b thiếu điều kiện cùng-tick) |
| Khuyến nghị (mới) | **5** | R3-01 (coupling bỏ qua `vAllow`), R3-02 (comment backstop), R3-03 (§5 số spread cũ), R3-04 (§11 ca biên 1), R3-05 (assert TURN chưa chốt tốc độ) |
| Vòng 2: ĐÃ ÁP ĐÚNG | 10/11 | M-new-01, M-new-03, M-new-04, M-new-06, M-new-07, R-new-01, R-new-02, R-new-03, R-new-04 + M-new-02 (phần sửa) |
| Vòng 2: ÁP CHƯA ĐỦ | 2/11 | M-new-02 (test), M-new-05 (kỳ vọng + spec hook) |

## Verdict: FAIL (1 Chặn)

Draft L8 v3 đã áp đúng 10/11 điểm vòng 2 — kiểm chứng độc lập bằng tính lại số, mô phỏng cơ chế, và đọc code tại từng dòng trích: guard 3 biên đúng (naive 2,11 vs decel đúng 5,11); hướng lead khôi phục đúng vị trí trong code; lập luận effort-split viết lại đúng; ngưỡng xoay phân biệt được v1/v2 (2,70/3,02 s vs 1,23 s); traceability G-L8-8 đủ; wording T-L8-02b đúng; nhãn bias + số dây chuyền 1,13/2,93 s đúng; step exact 0,197/0,312/0,761 đúng; flag watch > 4,4 s có.

**Nhưng M-new-05 chưa đóng:** kỳ vọng G-L8-4b "~2,9–3,1 m/s" được suy từ tiền đề `vCurr` bước vào tick ghi bằng `vAllow` — tiền đề này mâu thuẫn với chính cơ chế draft (tracker bậc nhất τ_dec = 0,25 s đuổi theo `vAllow` đang rơi → lag ~0,9–1,3 m/s). Mô phỏng trung thực cho giá trị ghi 2,87 (tiếp cận 2 m) tới 4,10 (sprint dài), với jog dài 3,56–3,64 và sprint dài 3,86–4,10 **tại/vượt biên trên band [2,0, 3,5]** — khẳng định "band vẫn pass" là chưa chứng minh được, và dòng tương đương ABRAKE ∈ [2,0, 6,1] sai theo cùng lý do. Đây là lỗi hiệu chuẩn của một **cổng cứng**: chạy A/B với cổng này thì G-L8-4b có thể fail trên implementation đúng và kích hoạt luật dừng §9.4 một cách oan.

**Điều kiện implement:** sửa v4 hẹp 3 mục — C-3-01 (viết lại kỳ vọng G-L8-4b thành dải theo tiếp cận/effort + nới/tách band + sửa tương đương ABRAKE, ở §5/§9.1/§9.3/§11), M3-01 (ghi rõ `prevDist` = dist đầu tick + thêm vào §4.1 + target-change), M3-02 (thêm điều kiện cùng-tick vào T-L8-06b) — rồi **re-QC hẹp chỉ 3 mục này** (không cần QC lại toàn draft). R3-01→05 ghi nhận kèm trong v4, không chặn. Không tuyên bố `green_bug_free`.

---
*QC độc lập vòng 3 (hẹp 11 amendment), 2026-11-07. Không sửa DRAFT-L8.md, FIX-QC-L8-2.md hay bất kỳ file nào khác ngoài báo cáo này.*
