# QC-DRAFT-L8-9 — Review độc lập draft L8 v9 (close-range pivot + run-boundary snap + T8 ramp-aware)

- Ngày QC: 2026-11-08. QC: subagent độc lập (không phải designer v9, không sửa draft, không sửa code).
- Đối tượng: `cycles/cycle-l8-accel-ramp-2026-11-07/DRAFT-L8.md` v9 — 674 dòng, md5 `767dbd3bca1c885654cf2eb747c0dbf9` (đã xác minh bằng md5sum).
- Đối chiếu: `DRAFT-L8.md.v8-bak` — 515 dòng, md5 `281358003ccc026bf4caf2cc868bc86a` (đã xác minh).
- Code đối chiếu: `engine/src/sim.ts` md5 `a3c0faf3f45339f656311a645419d3a3` (trạng thái L8, đã xác minh).
- Chẩn đoán gốc: `IMPLEMENT-L8.md` (§4 stall, §4.5 T6/T8, §7 khuyến nghị).

## VERDICT: PASS — 0 finding Chặn / 5 Cần sửa / 4 Khuyến nghị

Draft v9 **được phép đi implement sau khi sửa 5 mục Cần sửa** (M9-01→M9-05). Không có finding nào làm đổ quyết định thiết kế (D_PIVOT = 3,0 m, pivot snap, run-boundary snap, T8 30 tick/1,5 m) hay làm đổ cổng nào: mọi sai số tìm được đều ở phía **bảo thủ** (bound vẫn an toàn) hoặc ở cột minh họa, trừ M9-05 là thiếu spec đo lường cần bổ sung trước khi A/B chạy. Không tuyên bố Done/green_bug_free — đó là việc của cổng §9 + QC sau implement.

## §1. Phương pháp — cái gì tôi tự chạy/tính, cái gì chỉ đọc

**Tự chạy/tính độc lập (không tin lời designer):**
1. Tính lại toàn bộ bảng §4.7.1 bằng Python từ công thức gốc (`TURN_RATE(v) = 300/(1+v/2)`, `vAllow = √(8d)`): từng ô r(d), d\* ≈ 5,2367, r(1,5 m), vTurn(d) + hằng số 10,472.
2. Mô phỏng 1-D đóng 3,0 → 1,5 m **viết lại từ đầu** theo đúng code `movePlayer` (§4.2: asymptote vTop, clip tại `vWantEff`, nhánh decel TAU_DEC = 0,25, dt = 1/30) — cả 16 ô bảng §4.7.3, hai mô hình asymptote để đối chiếu.
3. Tính lại T8 rời rạc từng tick (vTop = 6,97, τ = 1,48, |sin h| = 0,943) + cột instant-speed.
4. Chạy lại trace T6 (`/tmp/diag-l8-t6.ts`, replicate đúng `t6Window` của `amend-d.test.ts:187–216`) trên engine L8 hiện tại.
5. Chạy lại trace GK stall (`/tmp/qc9-gk.ts` tự viết, mở rộng `diag-l8-gk.ts` tới tick 9700, đo per-tick): pending tick, tick đầu d ≤ 3,0, dmin + tick, vmax, x/d @9650.
6. Chạy replicate T8 (`/tmp/qc9-t8.ts` tự viết, đúng setup `amend-d.test.ts:387–404`): y0, dy @20/@30, heading, effort, gkState, sweep counter.
7. Quét goal_kick pending đầu tiên của trận seed 42 (`/tmp/qc9-gkfirst.ts`).
8. Đối chiếu code bằng grep/sed từng anchor: hằng số, `distToTarget`, nhánh xoay, `issue()`, `currentRun`, callers, pickup, `RUN_CAP_M1_M`, `runTarget`, test T8/T6, `snapTicks`, `this.tick`.
9. Diff v8→v9 toàn bộ (hunk list) để chắc không có thay đổi lén ngoài changelog.

**Chỉ đọc / lý luận, không chạy:**
- Fail-check của T-L8-03c/d, T-L8-12 trên control/L8-v8 (chưa implement v9 nên không chạy được; chỉ kiểm tính khả thi bằng đọc code + cơ chế).
- Số recovery T6 −10,87 m (lấy từ IMPLEMENT-L8 §3, không chạy lại ca recovery; cơ chế đối xứng với ca chính đã chạy).
- Toàn bộ nội dung v1→v8 (đã qua QC vòng 1→8 PASS/FAIL, chỉ đối chiếu diff v8→v9).

## §2. Bảng kiểm chứng — draft nói gì vs tôi đo/tính được gì

| # | Nội dung kiểm chứng | Draft nói | Tôi đo/tính được | Kết luận |
|---|---|---|---|---|
| V-01 | Bảng §4.7.1 r(d)/vTurn(d) | r(1,5)=1,81; r(3,0)=3,23; r(5,0)=5,03; r(5,85)=5,78; vTurn(1,5)=3,09; vTurn(3,0)=4,69 | Khớp từng ô tới 0,01 (vd r(1,5)=1,808; r(3,0)=3,23; vTurn(1,5)=3,09) | ✅ Khớp |
| V-02 | Ngưỡng hội tụ d\* | ≈ 5,23 m | 5,2367 m | ✅ Khớp |
| V-03 | Hằng số vTurn 10,472 | `−1 + √(1 + 10,472·d)` | 2 × 300°→rad = 10,47198 | ✅ Khớp |
| V-04 | Bảng §4.7.3, hàng sprint | Lammens 26/23/16/10; pace15 24/22/16/10 | Mô phỏng độc lập (asymptote vTop, đúng §4.2): khớp **từng ô** | ✅ Khớp |
| V-05 | Bảng §4.7.3, hàng jog | Lammens 37/31/20/11; pace15 34/29/19/11 | Mô phỏng độc lập (asymptote vTop): **26/23/16/11 và 24/22/16/11**; mô hình asymptote=vWant (v1/C-01) tái tạo đúng từng ô của draft | ❌ Sai mô hình — xem M9-01 |
| V-06 | D_PIVOT = 3,0 m | d_min orbit = 2,60 @t=9445; biên 0,40 m; r(3,0)=3,23 > 3,0 | Trace chạy lại: dmin = **2,60 @t=9445** ✅; biên 0,40 ✅ | ✅ Khớp |
| V-07 | §4.7.4 entry + pickup | d chạm 2,65 @~9435 (81 tick) → pivot → đóng ~7 tick → pickup ~9442 (~88 tick) | Trace per-tick: d ≤ 3,0 lần đầu **@9419 (65 tick)**; đóng 2,8→1,5 ≈ 9 tick → pickup **~9428 (~74 tick)** | ❌ Sai ~14 tick, phía bảo thủ — xem M9-02 |
| V-08 | Changelog GK | t=9354 (2,98, 38,00) h=3,14 v=2,98 d=3,92; t=9470 (5,75, 38,16) h=−2,91 v=4,76 d=2,85; vmax 6,97; x≈0,44 @9650 d=5,92 | Trace chạy lại: vmax = **6,97**; x@9650 = **0,44**; d@9650 = **5,92**; hai điểm tick khớp IMPLEMENT-L8 §4.2 | ✅ Khớp |
| V-09 | T6 chạy thẳng | heading 0,00; pathLen = netX = distStart; y = 26,00 | Trace chạy lại seed 1/2: t=15/30/45/60/75 pathLen = netX = distStart từng tick (0,65/2,27/4,41/6,57/8,74); y = 26,00; h = 0,00 | ✅ Khớp — đính chính IMPLEMENT-L8 §4.5 **đứng** |
| V-10 | T6 re-issue + lag | re-issue @t=85, runStartX 26,00→36,04, runDir (−1,00, 0,06); net 10,18→10,89 (+0,71); TURN_RATE(4,33) ≈ 3,2°/tick | Trace chạy lại: re-issue @85 đúng từng số; h @t=90 = 0,33 rad (= 0,06 + 5 × 3,16°/tick); v = 4,33; seed 42 skip (CB in anticipation store) | ✅ Khớp |
| V-11 | T6 overshoot ngoài cửa sổ | ~+2,5 m, đỉnh net ≈ 12,7 m; ~27 tick qua 90° | Tích phân độc lập: +2,69 m / 29 tick, đỉnh ≈ 12,87 m | ✅ Khớp trong sai số "~" |
| V-12 | T6 net dự báo với snap | ≈ 9,46 m (10,18 − 0,72) | **≈ 9,18 m** — snap ở tick 85 đổi luôn displacement tick 85 (+0,14 → −0,14) vì issue() chạy cùng tick trước movePlayer (:1515 → :1829) | ❌ Thiếu 1 tick — xem M9-03 |
| V-13 | T8 rời rạc | dy 0,89 @20 tick; 1,85 @30 tick; |sin h| = 0,94 | Replicate chạy thật: y0 = **34,00**; dy @20 = **0,89**; dy @30 = **1,85**; h = −1,91; effort sprint; state Diving; sweep +20/+30 | ✅ Khớp tới 0,01 m |
| V-14 | T8 cột instant-speed | 4,65 m @20; 6,57 m @30; "thấp hơn 4,6×" | Tính lại: @20 = 6,97×(20/30)×0,943 = **4,38 m**; @30 = 6,57 ✅; 6,57/1,5 = **4,38×** | ❌ @20 + tỉ lệ sai — xem M9-04 |
| V-15 | T8 ngưỡng mới | 1,5 m/30 tick, biên 0,35 m | 1,85 − 1,5 = 0,35 ✅; vẫn << instant 6,57 | ✅ Khớp (quyết không đổi) |
| V-16 | Anchor hằng số | block `:157–164` | Hằng số thật ở :157–161 (ABRAKE/TURN_MAX/TURN_K/SNAP_M/DEADBAND_REL); :162 blank, :163–165 là hàm `turnRateDegPerSec` | ⚠️ Lệch dải trích — xem R9-02 |
| V-17 | Anchor nhánh xoay | `:940–951`, điều kiện `p.vCurr < 0.5 \|\| distToTarget <= D_PIVOT` | Nhánh thật :940–952 (`if null` :940, `vCurr < 0.5` :943, snap :944, turn cap :946–950); `distToTarget` định nghĩa :879, trong scope, **không shadow** (khác lỗi `dist` ở implement v8); `headingCurr`/`hWant` đúng tên | ✅ Khớp (dải trích lệch 1 dòng đóng ngoặc) |
| V-18 | Anchor `issue()` | closure `:605–630`; `currentRun` gọi ở `:1515`; `runTarget` offball :288–299 | `issue()` thật :605–634 (đóng ở :634; 4 dòng cuối :628–632 là if backline-count); gán `runDirX/Y` ở :614–615 nằm trong dải trích; `currentRun` gọi ở **:1515 đúng**; `runTarget` offball :288–299 đúng; hướng đã reflect `(rx, ry)` ở :613–615 đúng | ✅ Khớp (dải trích thiếu 4 dòng cuối) |
| V-19 | Anchor pickup | step() `:1920–1921`; `startRestart` `:3981–3982`, ngưỡng 1,5 m | **:1920–1921 đúng** (`if dist < 1.5` :1920, `pickupRestart` :1921); **:3981–3982 đúng** (`if` :3981, `pickupRestart` :3982) | ✅ Khớp |
| V-20 | Anchor callers | `:1829` non-carrier, `:2003` carrier | **:1829 và :2003 đúng** (`this.movePlayer(p, tx, ty)` / `this.movePlayer(c, gx, PITCH_WIDTH / 2)`) | ✅ Khớp |
| V-21 | Liveness run cap | kiểm tra `dist < runCapM` ở `currentRun` `:599–602` | `if` thật ở :600, return :601, đóng :602 (comment :597–599); `RUN_CAP_M1_M = 10` ở offball.ts:14 ✅ | ✅ Khớp |
| V-22 | `snapTicks` đã được định nghĩa? | §4.7.6 + REQ-L8-11: "Implementer thêm log debug-only `snapTicks: number[]`" | grep `snapTicks` toàn `engine/src/sim.ts` = **0 kết quả**; không có field, không có push site, không tách được kind pivot/run | ❌ Chưa định nghĩa đủ — xem M9-05 |
| V-23 | Diff v8→v9 | Changelog liệt kê D9-01→D9-04 | 15 hunks, tất cả trong phạm vi changelog (§4.3 bước 3, §4.7+§4.8 mới, §5 D_PIVOT, §8 REQ-L8-03/11/12/13, §9.1 G-L8-5/6, §9.2 G-L8-12/13, §9.3, §11, §13 Q-OPEN-9/10/11, §14, status/footer) | ✅ Không có thay đổi lén |
| V-24 | T8 test hiện tại | 20 tick, ≥ 1 m, sweep ≤ 20 | `amend-d.test.ts:387–404`: vòng 20 tick, `y0 − gk.y >= 1` (:401), sweep `<= 20` (:403) — đúng như draft mô tả; chỉ cần đổi test, không đổi code engine | ✅ Khớp |
| V-25 | Goal kick đầu tiên seed 42 | T-L8-03c đo "goal_kick đầu tiên", dự báo theo trajectory 9354 | Quét tới t=9600: goal_kick pending đầu tiên **duy nhất @9354** → test đo đúng trajectory đã hiệu chuẩn | ✅ Khớp |
| V-26 | Q-OPEN-9 có bị che trong G-L8-12? | §4.7.4 + Q-OPEN-9 nói rõ định lý chỉ bao phủ từ lúc vào pivot | Draft ghi rõ "Lưu ý trung thực" ở §4.7.4 và Q-OPEN-9; G-L8-12 là regression test trên trajectory seed 42, không giả vờ là chứng minh tổng quát | ✅ Trung thực, không che giấu |

## §3. Findings

### Cần sửa

#### M9-01 (Cần sửa) — Bảng mô phỏng §4.7.3: 8 ô jog tính bằng asymptote sai (mô hình v1 đã bị C-01 bác)

- **Vị trí:** §4.7.3, bảng "Biên số tick", 2 hàng jog (Jog Lammens 37/31/20/11; Jog pace15 34/29/19/11); kéo theo câu "Ca xấu nhất 37 tick → test T-L8-03d lấy biên 45 tick (biên 8 tick)", hàng D9-01 changelog ("10–37 tick"), §11 T-L8-03d(ii) ("mô phỏng §4.7.3 cho tối đa 37 tick").
- **Bằng chứng (tính lại độc lập):** tôi viết lại mô phỏng 1-D từ đầu theo đúng code `movePlayer` (§4.2 + `sim.ts:900–914`: `vCurr += (vTop − vCurr)·(1 − e^{−dt/τ})`, clip tại `vWantEff = min(vWant, vAllow)`; asymptote là **vTop**, không phụ thuộc effort — chính là điểm C-01 sửa ở v2). Kết quả:
  - Jog Lammens (vTop 6,97 / vWant 3,87): **26 / 23 / 16 / 11** (v0 = 0 / 0,5 / 2,0 / 4,6).
  - Jog pace15 (vTop 8,07 / vWant 4,50): **24 / 22 / 16 / 11**.
  - Sprint khớp draft từng ô (26/23/16/10; 24/22/16/10) — vì với sprint vWant = vTop nên hai mô hình trùng nhau, lỗi chỉ lộ ở jog.
  - Đổi asymptote thành **vWant** (mô hình v1, C-01 đã bác vì "exponential không bao giờ chạm đích"): tái tạo **đúng từng ô** của draft (37/31/20/11; 34/29/19/11). Đây là bằng chứng gần như chắc chắn designer đã mô phỏng jog bằng asymptote cũ.
- **Vì sao không phải Chặn:** sai số ở phía **bảo thủ** — cơ chế thật đóng nhanh hơn (tối đa ~26–27 tick, không phải 37), nên bound test 45 tick vẫn an toàn, thậm chí biên thật là ~18–19 tick thay vì 8 tick. Quyết định D_PIVOT, quy tắc pivot, cổng G-L8-12 đều không dựa vào số jog này (dự báo pickup dùng hàng sprint, đã đúng).
- **Cách sửa:** tính lại 2 hàng jog bằng asymptote vTop; sửa "10–37 tick" → "10–27 tick" (changelog D9-01, §4.7.3, §11); sửa "Ca xấu nhất 37 tick → biên 45 tick (biên 8 tick)" → "Ca xấu nhất ~27 tick → biên 45 tick (biên ~18 tick)". Giữ nguyên bound 45 tick (không cần siết — bound rộng hơn là an toàn, và là bound test chứ không phải dự báo điểm).

#### M9-02 (Cần sửa) — §4.7.4: thời điểm vào pivot và dự báo pickup sai ~14–16 tick (đọc nhầm điểm dmin thành điểm vào)

- **Vị trí:** §4.7.4 ("d chạm 2,65 @t≈9435 (81 tick sau khi `restartPending` đặt) → pivot vào → đóng 2,65 → 1,5 m trong ~7 tick → pickup dự báo ~t=9442, tức ~88 tick"); kéo theo §9.3 hàng G-L8-12 ("pickup ~88 tick sau pending; biên cổng 150 tick", "d chạm 2,65 @~81 tick → pivot vào → đóng trong ~7 tick").
- **Bằng chứng (trace per-tick chạy lại, `/tmp/qc9-gk.ts`):** pending @9354; **d ≤ 3,0 lần đầu @9419, tức 65 tick sau pending** — không phải @9435. Draft đã lấy điểm d ≈ 2,65 (gần dmin = 2,60 @9445, đã xác minh đúng) làm điểm vào pivot, trong khi pivot vào ngay khi d ≤ 3,0 — theo chính bảng IMPLEMENT-L8 §4.2, d đã đi từ 3,33 @9410 xuống 2,82 @9425, tức cắt 3,0 ở khoảng 9415–9420. Đóng 2,8 → 1,5 m ở sprint v0 ≈ 4,7–5,0 mất ~9 tick theo mô phỏng 1-D của tôi (không phải ~7). Pickup dự báo đúng là **~t=9428, tức ~74 tick sau pending**.
- **Vì sao không phải Chặn:** sai số ở phía **bảo thủ** — pickup thật tới sớm hơn dự báo ~14 tick, nên cổng G-L8-12 (150 tick) còn an toàn hơn draft tưởng (biên thật ~76 tick thay vì 62 tick). Test T-L8-03c không đổi.
- **Cách sửa:** sửa §4.7.4 thành: d ≤ 3,0 lần đầu @~9419 (65 tick sau pending) → pivot vào → đóng trong ~9 tick → pickup dự báo ~t=9428 (~74 tick sau pending); biên cổng 150 − 74 = 76 tick. Sửa tương ứng hàng G-L8-12 ở §9.3.

#### M9-03 (Cần sửa) — §4.8.1: dự báo net T6 ≈ 9,46 m thiếu 1 tick (off-by-one: snap đổi luôn displacement của tick re-issue)

- **Vị trí:** §4.8.1 ("tại re-issue t=85, heading snap về (−1,00, 0,06) → 5 tick còn lại đi −x ở 4,33 m/s → net cuối ≈ 10,18 − 0,72 ≈ 9,46 m"); kéo theo §9.2 hàng G-L8-13 ("Dự báo ~9,46 m") và §9.3 hàng G-L8-13 ("~9,46 m"); recovery "≈ −9,46".
- **Bằng chứng (đọc code + trace):** `issue()` chạy trong `currentRun` ở :1515, **cùng tick, cùng vòng lặp** trước `movePlayer` ở :1829 — nên snap ở tick 85 đổi luôn displacement của chính tick 85, không chỉ 5 tick sau. Không snap: tick 85 đi +0,14 (36,04 → 36,18, net 10,18 — đã đo trong trace). Có snap: tick 85 đi −0,14 (36,04 → 35,90, net 9,90), rồi 5 tick 86–90 đi −x (−0,72) → **net cuối ≈ 9,18 m**. Draft chỉ trừ 5 tick sau mà quên tick 85 đã lật dấu (chênh 0,28 m = 2 × 0,14 m).
- **Vì sao không phải Chặn:** 9,18 vẫn nằm gọn trong (0, 10,5] (biên 1,32 m tới ngưỡng trên); cổng G-L8-13 và test T6 không đổi. Đây là lỗi số học trong dự báo điểm, không phải lỗi cơ chế.
- **Cách sửa:** sửa "~9,46 m" → "~9,18 m" ở §4.8.1, §9.2, §9.3; recovery "≈ −9,46" → "≈ −9,18". Ghi rõ lý do (snap có hiệu lực ngay trong tick issue, gồm cả tick 85) để implementer/QC sau khỏi tính lại sai.

#### M9-04 (Cần sửa) — §4.8.2: cột instant-speed @20 tick và tỉ lệ "4,6×" sai số học (quên hệ số |sin h|)

- **Vị trí:** §4.8.2 bảng T8 ("Instant-speed (pre-L8)" 4,65 m @20 tick) + câu "Ngưỡng mới 1,5 m vẫn thấp hơn 4,6× so với giá trị instant-speed (6,57 m)"; hàng D9-03 changelog lặp lại "4,6×".
- **Bằng chứng (tính lại):** instant dy = vTop × t × |sin h|, |sin(−1,91)| = 0,943. @20 tick: 6,97 × (20/30) × 0,943 = **4,38 m** (draft ghi 4,65 — số này đúng bằng 6,97 × 20/30, tức **quên nhân |sin h|**). @30 tick: 6,97 × 1,0 × 0,943 = 6,57 ✅ (có nhân — hai mốc tính không nhất quán). Tỉ lệ: 6,57 / 1,5 = **4,38×** (draft ghi "4,6×" — 4,65 = 6,97/1,5, tức draft đã chia **vTop** chứ không chia dy instant).
- **Vì sao không phải Chặn:** số cốt lõi của quyết định (dy ramp 0,89/1,85) đã xác minh **đúng tới 0,01 m** bằng replicate chạy thật; ngưỡng 1,5 m (biên 0,35 m) và kết luận "T8 không còn phân biệt ramp vs instant" đều không đổi — chỉ sai số minh họa.
- **Cách sửa:** bảng §4.8.2: 4,65 → 4,38; "4,6×" → "4,4×" ở §4.8.2 và hàng D9-03.

#### M9-05 (Cần sửa) — Log `snapTicks` cho re-scope G-L8-5/6 chưa được định nghĩa đủ để implement và đo

- **Vị trí:** §4.7.6, hàng REQ-L8-11 (§8), hàng G-L8-5/6 (§9.1), §11 metric mới.
- **Bằng chứng:**
  1. `snapTicks` **không tồn tại** trong code: grep toàn `engine/src/sim.ts` = 0 kết quả. Draft chỉ nói "Implementer thêm log" mà không ghi field thuộc đâu, kiểu gì, init/reset ở đâu (tiền lệ có sẵn: `arrivalRecords` và `gkSweepTicks` là public field trên Sim — draft không viện tới).
  2. **Push site cho run-boundary snap bị thiếu:** chỉ hàng REQ-L8-11 nhắc log này ("ghi tick mỗi lần pivot snap **hoặc run-boundary snap**"); hàng **REQ-L8-12** (§8) và §4.8.1 **không nhắc** log — implementer làm theo REQ-L8-12 sẽ không log run snap, quần thể G-L8-5/6 loại thiếu.
  3. **Không tách được kind:** §11 yêu cầu script báo tách `pivotTicks/n_total` + `runSnapTicks/n_total`, nhưng log như định nghĩa chỉ là `number[]` tick index — một tick có thể chứa cả hai loại snap (nhiều cầu thủ), và mảng tick trần không mang kind → **không báo tách được như §11 yêu cầu**.
  4. movePlayer/issue() không nhận tham số tick — draft không ghi cách lấy tick. (Đã xác minh: `this.tick` có sẵn, set ở `step()` :1411 trước movement loop, dùng được — chỉ cần ghi rõ.)
- **Vì sao không phải Chặn:** yêu cầu log **đã được nêu** ở §4.7.6 + REQ-L8-11 (không phải hứa suông hoàn toàn), và cách làm là cơ học theo tiền lệ có sẵn. Nhưng nếu implement đúng như draft hiện tại, A/B sẽ không đo được G-L8-5/6 theo đúng re-scope — nên phải sửa draft trước khi implement.
- **Cách sửa:** định nghĩa rõ: field public trên Sim, vd `snapTicks: Array<{ tick: number; kind: 'pivot' | 'run' }>` (hoặc hai mảng `pivotTicks`/`runSnapTicks`), reset ở kickoff/constructor; push `this.tick` ở **cả hai** site — nhánh pivot §4.3 (khi snap thật sự kích hoạt, tức `distToTarget <= D_PIVOT` và heading đổi) và `issue()` §4.8.1; bổ sung dòng log vào hàng REQ-L8-12 và §4.8.1; §11 sửa theo (script đọc field + kind).

### Khuyến nghị

#### R9-01 (Khuyến nghị) — T-L8-03c phải latch tick pickup đầu tiên quan sát được, không assert trạng thái ở cuối cửa sổ 150 tick

- **Vị trí:** §11 T-L8-03c ("assert `pickupRestart` đã chạy — `restartPending === null && carrier === taker` — trong vòng 150 tick").
- **Lý do:** sau pickup (~t=9428), taker giữ bóng tới kỳ `decide()` tiếp theo (~9450, nhịp 90 tick) rồi deliver — trạng thái `carrier === taker` chỉ tồn tại trong cửa sổ ~22 tick. Draft nói "quét mỗi tick" nhưng không ghi rõ phải **latch** (ghi lại tick đầu tiên điều kiện đúng). Nếu implementer viết assert ở đúng tick+150 thì test fail giả dù pickup đã xảy ra. Ghi rõ một câu: "ghi lại tick đầu tiên `restartPending === null && carrier === taker` đúng, assert tick đó − tick pending ≤ 150".

#### R9-02 (Khuyến nghị) — Sửa 2 dải trích dòng cho khớp code thật

- Block hằng số ":157–164" → ":157–161" (hằng số) + ghi chú hàm `turnRateDegPerSec` ở :163–165.
- Closure `issue()` ":605–630" → ":605–634" (đóng ở :634; 4 dòng cuối :628–632 là if backline-count). Điểm chèn snap (:614–615) nằm trong dải đã trích nên không sai vị trí — chỉ là vệ sinh trích dẫn.

#### R9-03 (Khuyến nghị) — Ghi giới hạn của Bổ đề 3 §4.7.3 (giả định clamp không ăn displacement)

- Bổ đề 3 lập luận "đoạn thẳng cầu thủ→target nằm trong sân nên pitch clamp không ăn displacement" — đúng cho target cố định trong sân (restart spot, anchor, loose ball) và restart override miễn backstop. Nhưng với lead point ngoài biên sân (`computeLeadPoint` có clamp hay không — QC chưa xác minh) hoặc run chạm backstop, `trueDisp` có thể nhỏ hơn `stepLen` (vCurr ghi đè nhỏ đi) — chỉ làm chậm hội tụ 1 tick, không phá định lý cho ca goal-kick (cổng G-L8-12). Ghi một câu giới hạn vào §4.7.3 hoặc Q-OPEN-9 để vòng sau khỏi áp định lý ra ngoài phạm vi đã chứng minh.

#### R9-04 (Khuyến nghị, ghi chú) — Hàng G-L8-12 ở §9.2 gộp hai metric khác nhau trong một ô

- Ô "Cổng L8" của hàng goal-kick no-stall chứa cả "> 12 goal kicks / 4×1800 s (test sim.test.ts)" và "Pickup ≤ 150 tick (T-L8-03c)". Không sai — nhưng tách thành hai dòng khi A/B báo cáo để khỏi đọc nhầm thành một số cổng duy nhất.

## §4. Những điểm đã xác minh là đúng (ghi để vòng sau khỏi kiểm lại)

- **Hội tụ pivot (§4.7.1/§4.7.3):** bảng r(d) đúng từng ô; d\* = 5,2367 ≈ 5,23; r(1,5) = 1,81 > 1,5; D_PIVOT = 3,0 nằm trong vùng không-hội-tụ [1,5, 5,23], lớn hơn d_min quan sát 2,60 với biên 0,40 m; D = 2,0 không bao giờ kích hoạt trên ca stall (đúng), D = 5,0 quá rộng (đúng hướng). Các bổ đề 1–3 và định lý đúng cho target cố định (trừ ghi chú R9-03).
- **Đính chính T6 (§4.8.1):** trace chạy lại khớp từng điểm — run thẳng hoàn toàn, re-issue @85, +0,71 m → 10,89. Giả thuyết curved-path của IMPLEMENT-L8 §4.5 **bị bác bỏ đúng**. Hai phương án bị bác có lý do đúng (path-length cap không đổi gì vì pathLen = distStart; trừ hao 0,5 m chỉ vá cửa sổ test, overshoot thật ~+2,5–2,7 m còn nguyên).
- **Run-boundary snap (§4.8.1):** cơ chế khả thi tại đúng anchor — `issue()` có `rx/ry` đã reflect, `p.headingCurr` tồn tại, `vCurr` không bị reset; snap có hiệu lực ngay trong tick issue (xem M9-03 về số dự báo, cơ chế thì đúng). Không đổi `runCapM`/`RUN_CAP_M1_M`/liveness/`runTarget` — §10 NOT-CHANGED không bị đụng.
- **T8 (§4.8.2):** dy 0,89/1,85 xác minh bằng replicate chạy thật (khớp 0,01 m); ngưỡng 1,5 m/30 tick biên 0,35 m; sweep ≤ 30 khớp replicate (sweep +20/+30 là GK còn lại); chỉ đổi test, không đổi code engine — đã đối chiếu test hiện tại (20 tick, ≥ 1, sweep ≤ 20).
- **Ma trận §8:** đủ hàng REQ-L8-11/12/13 với implementation anchor + TEST + evidence + gate (REQ-L8-13 không có cổng §9 vì T8 là test hướng, không phải cổng — ghi rõ trong ma trận, chấp nhận được; gate của nó là chính test suite).
- **Cổng §9:** G-L8-12 (150 tick) có biên lớn trên dự báo đúng (~74 tick, xem M9-02); G-L8-13 (net ∈ (0, 10,5]) có biên lớn trên dự báo đúng (~9,18 m, xem M9-03); re-scope G-L8-5/6 đúng ý đồ (snap là cut, không phải turn) — chỉ thiếu spec log (M9-05).
- **Q-OPEN-9/10/11:** xử lý trung thực — Q-OPEN-9 nói rõ không có định lý tổng quát cho entry ngoài pivot và G-L8-12 không che điểm này; Q-OPEN-10 đặt ngưỡng watch PROPOSED (1%, chưa chốt cứng); Q-OPEN-11 ghi rõ rủi ro run ngoài T6 + phương án thu hẹp tương lai (snap chỉ khi góc > 90°).
- **BLANK giữ đúng:** ngưỡng pivot thật, τ theo acc, τ khi mệt vẫn BLANK; D_PIVOT ghi PROVISIONAL + nguồn số học, không bịa số thật.
- **Diff v8→v9:** không có thay đổi lén ngoài changelog D9-01→D9-04.

## §5. Điều kiện đi tiếp

1. Designer sửa M9-01→M9-05 trong draft (v10), QC re-check hẹp 5 mục đó (không cần QC lại toàn bộ — các số khác đã xác minh đúng).
2. Sau đó implement theo §14 (fail-check T-L8-00 trước, một REQ một commit, backup trước khi sửa).
3. Lưu ý cho vòng implement: T-L8-03d(ii) bound 45 tick vẫn giữ nguyên (M9-01 không siết bound); T-L8-03c latch theo R9-01; log `snapTicks` theo M9-05 trước khi chạy A/B (không có log thì G-L8-5/6 không đo được theo re-scope).

---
*QC-DRAFT-L8-9: verdict PASS — 0 Chặn / 5 Cần sửa (M9-01→M9-05) / 4 Khuyến nghị (R9-01→R9-04). Draft v9 chưa implement, không tuyên bố Done/green_bug_free.*
