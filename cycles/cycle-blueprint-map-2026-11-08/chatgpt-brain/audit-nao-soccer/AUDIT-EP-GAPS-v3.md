# AUDIT v3 — Re-audit danh mục EP "Não Soccer" đối chiếu toàn văn + hệ thống (sau P0-1a)

- Ngày audit: 2026-11-08 (tối, sau 21:37 +07). Cycle: `cycle-blueprint-map-2026-11-08/chatgpt-brain/audit-nao-soccer/`.
- File này: `AUDIT-EP-GAPS-v3.md`. Audit trước: `AUDIT-EP-GAPS.md` (v2, 83 gap: 22 Chặn / 46 Cần sửa / 15 Khuyến nghị) + `PLAN-BO-SUNG-v2.md` (khung xếp việc FINAL).
- Phạm vi v3: CHỈ phân tích + ghi findings. KHÔNG sửa engine, KHÔNG deploy, KHÔNG tự sửa catalog (chỉ ghi findings để parent/Danny quyết).
- Trạng thái: **PROVISIONAL toàn bộ. Không ghi ☑ Done / green_bug_free.** Mọi kết luận EP vẫn PROVISIONAL cho tới khi đo kiểm chứng.

## 0. Cái gì đã đổi từ audit v2 (cơ sở của vòng re-audit này)

| # | Thay đổi | Bằng chứng |
|---|---|---|
| 1 | P0-1a XONG 2026-11-08 21:06: toàn văn EP01–EP54 về disk; mọi file trong `nao-soccer-fulltext/` không còn `[...]` trong nội dung (chỉ còn `[...]` trong ghi chú header lịch sử — grep xác minh §9) | `nao-soccer-fulltext/` (47 file EP01–EP47 + 1 file Integration contract + 7 file REPLY; EP48–EP54 nằm chung trong REPLY-NEW-01 — tổng 55 file) |
| 2 | Đếm tin đoạn cũ chốt 22 tin = 11 người dùng + 11 ChatGPT (đếm trực quan từng bong bóng 21:18–21:34); reply map đúng: 9 = EP29–EP33, 10 = EP34–EP44, 11 = EP45–EP47 outline; tin "Tiếp" 10:53 tách EP33/EP34 | Catalog + header EP29/EP34/EP44/EP45 (ghi "thứ chín"/"thứ mười") |
| 3 | Catalog đã sửa theo số 22: EP05 + "Interaction", EP48 NS01–NS10, EP49–EP54 sửa mã bảng, BRAIN-SUMMARY 22 tin + tiêu đề EP33 đúng | `nao-soccer-EP-catalog.md`, `BRAIN-SUMMARY.md` |
| 4 | Engine L8 v10 STOPPED: sim.ts md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (xác minh lại trên disk trong vòng này), suite 164/168, A/B 3 seed FAIL; chẩn đoán: ramp L8 v1–v8 là nguồn hồi quy chính, pivot là cứu cánh, G-L8-4 đo nhầm đối tượng, G-L8-4b lỗi hiệu chuẩn | `cycles/cycle-l8-accel-ramp-2026-11-07/IMPLEMENT-L8-v10.md:1,8` (VERDICT: STOP), `DIAG-L8-v10-REGRESSION.md` (md5 `f1658d55…`) |
| 5 | Quyết P0 (1 trong 7 phương án) ĐANG CHỜ Danny — audit theo trạng thái v10 hiện tại; mọi mục phụ thuộc quyết P0 ghi PROVISIONAL, không tự chọn phương án | `learning-watcher/policy.json` (round "P0", outcome STOPPED, 19:09 → 20:13) |
| 6 | FIFA plan P0–P8 đã ra (Danny lệnh triển khai tuần tự 19:09) — thứ tự thực thi mới, chồng lên Phase 3 của plan v2 | `chatgpt-brain/PLAN-ENGINE-MISSING-FIFA.md:9,36,85` |
| 7 | RL harness + dashboard đã build (learning-watcher) — KHÔNG phải backtest harness B20, không được nhầm lẫn | `learning-watcher/watcher.py`, `steps.json` (P0 stopped — chờ ba quyết) |
| 8 | EP55+ CHƯA ra: watch lần 19 (21:34) đoạn mới "Não Soccer (1)" vẫn 2 tin; P0-1b chưa kích | `~/workspace/goals/socceranalystai-football-simulation/hidden_files/chatgpt-brain-watch-state.md` (đuôi file) |

## 1. Tổng hợp findings v3

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn | 8 | V3-A-01 – V3-A-08 |
| Cần sửa | 13 | V3-B-01 – V3-B-13 |
| Khuyến nghị | 6 | V3-C-01 – V3-C-06 |
| **Tổng findings mới** | **27** | |
| Gap v2 re-homed | 83/83 (0 homeless) | §6 |
| Measurement items còn consumer | 39/39 (0 mồ côi) | §7 |

## 2. Findings CHẶN (8)

### V3-A-01 — Catalog ghi SP01–SP10 của EP46 là SAI namespace: SP01–SP10 thật là mã Space của Player-Level spec, còn 10 tên catalog ghi ("Passing Velocity"…) không tồn tại ở đâu trên disk

- **Bằng chứng:**
  - Catalog `nao-soccer-EP-catalog.md:61` ghi EP46 "(SP01–SP10: Passing Velocity, Passing Priority, Passing Speed, Target Evaluation, Wing Swap & Ball Transfer, Pass Trajectory & Lane Geometry, Ball Contact Sequence, Possession Habit Formation, Information Exposure, Communication Contract; khung 46.1–46.14; bảng thống kê WP50–WP54, SP51–SP53)".
  - Toàn văn EP46 `nao-soccer-fulltext/EP46-possession-structure-passing-network-circulation-intelligence.md`: grep `SP` = **0 hit**; grep `wing|habit|communication|velocity|swap|ball transfer` = **0 hit**; cấu trúc thật là §46.1–46.14 + test PS-T01–PS-T20 (dòng 336–358) + G1–G3 (dòng 359–377). Không có bảng SP nào, không có khái niệm wing-swap / habit / communication trong thân EP46.
  - SP01–SP10 THẬT nằm ở `nao-soccer-fulltext/REPLY-05-player-level-spec-items-1-13.md:283–292` — mã Space của Player-Level spec: SP01 Space Occupancy, SP02 Space Control, SP03 Space Accessibility, SP04 Space Exploitability, SP05 Space Pressure, SP06 Space Value, SP07 Space Ownership Prediction, SP08 Lane Availability, SP09 Defensive Coverage Map, SP10 Dynamic Space Recalculation. (EP02:101 cũng trích "SP01–SP10" đúng nghĩa Space này.)
  - 10 tên catalog ghi không xuất hiện ở bất kỳ file fulltext nào (grep toàn `chatgpt-brain/` chỉ trả về catalog + file audit v2) — nguồn duy nhất là lần trích khung bằng browser (~491KB), không neo được vào toàn văn đã xác minh bằng mắt.
- **Hệ quả:** gap v2 **B-43** và toàn bộ homing plan v2 tách theo mã SP (R-SPACE SP01–SP04/SP06–SP10, R-WING SP05, R-PHYSICS SP01/SP03, R-MEMORY SP08, R-COMM SP10 — plan v2 §4/§5) là **vô hiệu như đã viết** — phải re-anchor theo mục EP46 thật (§46.x) + mã SP nghĩa Space, xem V3-B-01. Các gap engine nền (third-man/support = 0, M1 nhiễm wing, tốc độ chuyền cố định, B6 MISSING) vẫn thật, chỉ neo mã sai.
- **Nhà:** catalog (finding — không tự sửa) + plan v3 (viết lại B-43 + các cột Gap §4) + R-THIRD/R-SPACE/R-WING/R-PHYSICS/R-MEMORY/R-COMM.

### V3-A-02 — WP50–WP54 và SP51–SP53 là mã ma: 0 hit ở mọi file fulltext

- **Bằng chứng:** grep `WP50|SP51|WP5[0-9]|SP5[0-9]` trên toàn `nao-soccer-fulltext/` = 0 kết quả; grep toàn `chatgpt-brain/` chỉ trả về catalog + `scratch-gaps-C.md`. EP46 thật không có bảng thống kê nào mang mã WP/SP (test matrix của EP46 là PS-T01–PS-T20).
- **Hệ quả:** mọi câu trong audit v2 / plan v2 trích WP50–WP54/SP51–SP53 như nội dung EP46 đều không có nguồn. Xóa khỏi C-13 và khỏi mọi tiền đề R- (finding, chờ plan v3).
- **Nhà:** catalog + plan v3 (C-13 re-scope, xem V3-B-05).

### V3-A-03 — D-1 MỞ LẠI: P0 v10 STOPPED, "R-L8 pass" chưa từng xảy ra — mọi vòng phụ thuộc R-L8 pass đều PROVISIONAL, không mở vòng mới

- **Bằng chứng:** `IMPLEMENT-L8-v10.md:8` VERDICT: STOP — suite 164/168, A/B 3-seed FAIL, không 10-seed, không export/deploy, không tự revert. Engine giữ v10 (sim.ts `d91d11b6…` xác minh lại trong vòng này). `policy.json` round P0 outcome STOPPED, chờ ba quyết 1 trong 7 phương án (`DIAG-L8-v10-REGRESSION.md` §5).
- **Hệ quả:** plan v2 §3/§3.1 định nghĩa "R-L8 pass = suite xanh + A/B baseline 3 seed" — điều kiện này hiện KHÔNG thỏa và không có lộ trình tự thỏa (cần quyết của ba trước). Các vòng có tiền đề "R-L8 pass" (R-LOCO, R-PRESS phần A/B, R-RESOLVER phần arrival, R-REACH phần hiệu chuẩn, R-UTILITY, R-HARNESS pha (b), R-ANALYTICS pha triển khai) đều ở trạng thái chờ, không vòng nào được mở bằng cách giả định ba sẽ chọn hướng (a)/(b)/(c). Nhánh (d) trong v2 §3.1 vẫn đúng định nghĩa và nay là phương án 2 trong 7 lựa chọn đang chờ ba — không tự kích hoạt.
- **Nhà:** quyết của ba (D-1, xem §8) + plan v3 (cập nhật trạng thái tiền đề).

### V3-A-04 — C-15 / P0-3: bảng "EP ↔ 5 cổng FAIL L5c" đã stale — tập cổng trượt của v10 khác hẳn, và 2 cổng mới là lỗi hiệu chuẩn cổng, không phải lỗi engine

- **Bằng chứng:** L5c (12 PASS / 5 FAIL): offsides 14,33, throw-in 59, save 63,3%, lead 6,31, stand 28,8%. V10 (theo `IMPLEMENT-L8-v10.md` + `DIAG-L8-v10-REGRESSION.md`): stand **46,2%** (tệ hơn), offsides **19,67** (tệ hơn), throw-in **26,67** (cải thiện nhưng vẫn trượt cổng [4,12]), save **50%** (tệ hơn), lead **6,61**, goals 2,0, shots 14. Thêm 2 cổng trượt mới ở tầng cổng: G-L8-4 **2,17s** vs [0,25, 0,65] — đo nhầm đối tượng (arm→walk p50 3,13s là chờ decision-layer; walk→fire p50 0,30s ≈ ramp đạt); G-L8-4b **1,986** vs [2,0, 4,2] — lỗi hiệu chuẩn bảng/cổng (residual −0,166 → +0,002 khi dùng cap per-player; engine hoàn hảo cũng trượt cổng này trên fixture MU–Arsenal).
- **Hệ quả:** deliverable P0-3 (i) "bảng EP ↔ 5 cổng FAIL" phải viết lại theo tập cổng v10 (kèm phân loại cổng-nào-là-lỗi-engine vs cổng-nào-là-lỗi-hiệu-chuẩn); dùng bảng L5c cũ để xếp EP sẽ xếp sai ưu tiên (vd. throw-in đã cải thiện 59 → 26,67 nhờ v10, không còn là cổng chặn số 1).
- **Nhà:** P0-3 (plan v3 viết lại bảng) + D-1 (quyết P0 sẽ đổi tập cổng tiếp).

### V3-A-05 — MAPPING.md snapshot engine đã stale (L8-v8, suite 139/141) — mọi trích `file:dòng` của audit v2 từ MAPPING phải re-grep trước khi dùng làm yêu cầu triển khai

- **Bằng chứng:** `MAPPING.md:18–26` ghi snapshot lúc mapping 2026-11-08 ~01:30: sim.ts md5 `a3c0faf3…` (L8 v8), suite 139/141, "L8 đang implement". Hiện tại sim.ts `d91d11b6…` (v10), suite 164/168. MAPPING.md có **0** tham chiếu EP (grep `EP[0-9]` = 0) — liên kết EP↔B-module chỉ sống trong plan v2, không sống trong MAPPING.
- **Đã re-grep các neo chính trong vòng này (v10, để dùng tiếp):** offside RNG `rng.chance(0.25)` nay ở `engine/src/sim.ts:2614` (v2 ghi :2124 — số dòng đổi, cơ chế còn nguyên); ANCHORS `sim.ts:171`, `anchorFor` `:188` (M1 còn nguyên); `PASS_SPEED_M_S = 20` ở `engine/src/pass.ts:13`; `energyFactor` ở `sim.ts:512`; `toGK` chỉ còn là comment ở `sim.ts:2500` (không có recycle — A-19 còn nguyên). Các neo khác của v2 (vd. `sim.ts:996-1034` press block, `sim.ts:2180` decide 90 tick) CHƯA re-grep trong vòng này — ghi rõ, không tự khẳng định.
- **Nhà:** plan v3 (ghi chú re-grep bắt buộc trước mọi vòng dùng trích dòng v2) + MAPPING addendum (xem V3-C-04).

### V3-A-06 — FIFA plan P0–P8 (Danny lệnh 19:09, triển khai tuần tự) chồng thứ tự Phase 3 của plan v2 — cần chốt plan nào cầm lái sequencing

- **Bằng chứng:** `PLAN-ENGINE-MISSING-FIFA.md:9` — thứ tự P0 gỡ kẹt → P1 perception → P2 space → P3 decision → P4 conflict + GK → P5 locomotion làm lại → P6 restart → P7 harness → P8 feel, "Không làm ngược thứ tự"; `:85` EP55+ không vào hàng đợi implementation tới khi P0–P2 xong. Plan v2 §4 xếp vòng theo thứ tự khác (R-HARNESS/R-ANALYTICS thiết kế ngay, R-L8/R-LOCO sớm, R-PERCEPTION sau M-03…). Hai khung cùng đúng ở mức gap→vòng, nhưng khác nhau ở mức thứ tự chạy — và chỉ một thứ tự được chạy.
- **Hệ quả:** plan v3 phải ghi rõ: FIFA plan cầm sequencing (lệnh trực tiếp của ba, mới hơn), plan v2 giữ vai trò khung gap→vòng→owner→cổng. Đặc biệt: FIFA P5 "locomotion làm lại cho đúng" đặt SAU P1–P4, trong khi plan v2 đặt R-L8/R-LOCO ở đầu hàng đợi — vòng locomotion nào chạy trước đều phải chờ quyết P0 + P1–P4 theo FIFA plan, không tự chạy R-LOCO sau D-1.
- **Nhà:** quyết của ba (xác nhận FIFA plan cầm sequencing) + plan v3 (đối chiếu 2 thứ tự thành 1 bảng).

### V3-A-07 — A-01: P0-1a đã đóng (toàn văn về disk), nhưng P0-2 re-audit hẹp từng EP vẫn chưa có file nào — audit v3 này chỉ ở mức danh mục, không thay thế RE-AUDIT-EPnn.md

- **Bằng chứng:** P0-1a xong 21:06 (36 điểm `[...]` đã vá; grep §9 xác minh 0 `[...]` trong nội dung). Thư mục `audit-nao-soccer/` không có file `RE-AUDIT-EP<nn>.md` nào (chỉ có AUDIT v2, PLAN v1/v2, scratch A/B/C + QC). Audit v3 này đối chiếu catalog ↔ toàn văn ↔ hệ thống ở mức danh mục + mã bảng + reply map, không phải re-audit nội dung chi tiết từng EP (công thức, trọng số, ngưỡng trong thân EP37–EP54 chưa được đối chiếu từng dòng với code).
- **Hệ quả:** A-01 chuyển trạng thái "P0-1a ĐÃ ĐÓNG; P0-2 ĐANG LÀM DỞ (v3 này là bước 1)". Không vòng thiết kế EP37–EP54 nào được mở chỉ vì "đã có toàn văn" khi chưa có RE-AUDIT-EPnn.md của EP đó.
- **Nhà:** P0-2 (vòng re-audit hẹp từng EP, sau v3).

### V3-A-08 — B-42 và A-11: chân "trùng lặp với EP46" là ma — EP46 không có nội dung communication / habit nào; chỉ chân engine-side còn đứng

- **Bằng chứng:** B-42 (v2): "EP46 SP10 'Communication Contract' có thể trùng EP44". A-11 (v2): EP58 chồng "EP46 SP08 Possession Habit Formation". Toàn văn EP46: grep `communication|habit` = 0 hit (xem V3-A-01); SP10 thật = Dynamic Space Recalculation, SP08 thật = Lane Availability (`REPLY-05:283–292`). Không có contract communication nào trong EP46 để trùng với EP44; không có habit formation nào trong EP46 để chồng với EP58.
- **Hệ quả:** B-42 thu hẹp còn chân 1: engine không có kênh tín hiệu giữa cầu thủ (B3 MISSING, perfect information) — EP44 là chủ duy nhất của communication contract, không còn "chờ P0-3 chốt owner EP44/SP10" vì SP10 không phải ứng viên. A-11 thu hẹp còn chân chính: EP58 "learning" chưa định nghĩa (D-4) — bỏ chân chồng EP46-SP08. P0-3 bảng owner sửa tương ứng.
- **Nhà:** plan v3 (sửa B-42/A-11 + P0-3 bảng owner) + R-COMM/R-MEMORY.

## 3. Findings CẦN SỬA (13)

### V3-B-01 — B-43: re-anchor toàn bộ theo mục EP46 thật (§46.x) + mã SP nghĩa Space — bỏ mọi tách vòng theo tên SP của catalog

- **Bằng chứng:** như V3-A-01. Cấu trúc EP46 thật: 46.1 Mục tiêu, 46.2 ba loại cấu trúc, 46.3 Possession Structure Model, 46.4 State, 46.5 Support Network, 46.6 Passing Network, 46.7 Circulation Intelligence, 46.8 Network Resilience, 46.9 Transformation, 46.10 Possession Quality, 46.11 Causal Ownership, 46.12 Failure Modes, 46.13 Test Matrix (PS-T01–T20), 46.14 Gates. EP46:267 trích "D23–D30 Defensive Intelligence" (D-codes ở `REPLY-02:146–153,260`, không phải SP).
- **Re-anchor đề xuất (để plan v3 chốt, không tự quyết):** (a) third-man/support → 46.5 Support Network + 46.6 Passing Network + PS-T04/PS-T15 → R-THIRD; (b) wing-swap: KHÔNG có trong EP46 — khái niệm wing thuộc EP04 + EP47/EP48 (NS-codes), không thuộc EP46 → R-WING bỏ tiền đề EP46, giữ M-21/M-09; (c) tốc độ chuyền cố định: sự thật engine (`pass.ts:13` PASS_SPEED = 20), không phải nội dung SP01/SP03 → R-PHYSICS giữ M-06; (d) habit formation: KHÔNG có trong EP46 → bỏ khỏi B-43, chuyển sang D-4/EP58 (R-MEMORY); (e) communication contract: KHÔNG có trong EP46 → EP44 chủ duy nhất (xem V3-A-08); (f) lane geometry: 46.6 Passing Network + B6 MISSING → R-SPACE, giữ M-34/M-37.
- **Nhà:** plan v3 (viết lại B-43 + cột Gap R-SPACE/R-THIRD/R-WING/R-PHYSICS/R-MEMORY/R-COMM) + M-37 (tiền đề đổi thành 46.5/46.6 + mã SP nghĩa Space).

### V3-B-02 — B-45: "DL01–DL10" là mã ma — EP49 thật dùng DL-F01–F10 / DL-T01–T18 + bảng so sánh Step-up/Drop-off

- **Bằng chứng:** grep `DL-F[0-9]+|DL-T[0-9]+` trên `REPLY-NEW-01-ep47-full-ep48-54.md` (sort -u): DL-F01–F10 (10 mã), DL-T01–T18 (18 mã); grep `DL0[1-9]|DL10` ngoài header ghi chú = 0. Catalog đã sửa đúng ("KHÔNG có bảng DL01–DL10 — chỉ có bảng so sánh Step-up/Drop-off ở 49.4 + bảng DL-F/DL-T").
- **Hệ quả:** v2 B-45 "hoãn DL01–DL10 tới sau khi ba quyết M1 và L6" và plan v2 R-LINE tiền đề "(DL01–DL10)" đều trỏ mã không tồn tại. Viết lại: hoãn **DL-F/DL-T** tới sau D-2 + L6 A/B. Nội dung gap (line geometry nhiễm M1 + offside RNG + khớp OFF-01–04 + contain 2 lớp) không đổi.
- **Nhà:** plan v3 (B-45 + R-LINE).

### V3-B-03 — B-46: "TI01–TI09" là mã ma — EP50 thật dùng bảng 4 lớp ở 50.2 + PB-F01–F08 / PB-T01–T12

- **Bằng chứng:** grep trên `REPLY-NEW-01-ep47-full-ep48-54.md` (sort -u): PB-F01–F08, PB-T01–T12; `TI0[1-9]|TI09` = 0 (ngoài ghi chú). Catalog đã sửa đúng. EP50 có §50.1–50.9 (đủ, không thiếu .1 như catalog ghi "50.2–50.9" — xem V3-B-12).
- **Hệ quả:** v2 B-46 "đo … trước khi lấy TI01–TI09; EP50 xếp sau L9/L10" viết lại thành "… trước khi lấy bảng 4 lớp + PB-F/PB-T". Nội dung gap (chồng EP22/EP23, phụ thuộc L9+L10, consistency chưa có substrate) không đổi.
- **Nhà:** plan v3 (B-46 + R-ROLES).

### V3-B-04 — C-02: "RE01–RE08" là mã ma đối với EP51 — EP51 thật dùng MF-F01–F08 / MF-T01–T14; đồng thời RE01–RE09 TỒN TẠI ở REPLY-05 với nghĩa khác (namespace collision)

- **Bằng chứng:** grep trên `REPLY-NEW-01-ep47-full-ep48-54.md` (sort -u): MF-F01–F08, MF-T01–T14; `RE0[1-9]|RE08` trong EP51 = 0. Ngược lại, `REPLY-05-player-level-spec-items-1-13.md:626–634` có bảng RE01–RE09 (Ball released / Ball intercepted / … / Defensive line broken) — đây là Reaction Events của Player-Level spec, KHÔNG phải rhythm events của EP51. Catalog đã sửa đúng ("KHÔNG có bảng RE01–RE08 — chỉ có bảng MF-F/MF-T").
- **Hệ quả:** C-02 viết lại: EP51 × EP45 × EP33 vẫn cần bảng ranh giới (P0-3), nhưng mã tham chiếu là MF-F/MF-T. Mọi grep "RE01" sau này phải ghi rõ namespace (REPLY-05 reaction vs EP51) để không lẫn.
- **Nhà:** plan v3 (C-02 + P0-3 bảng EP51×EP45×EP33).

### V3-B-05 — C-13: viết lại deliverable P0-2 theo bảng mã ĐÃ XÁC MINH (không còn NU/DL/TI/RE/SB/FT/IG)

- **Bằng chứng (grep -o sort -u trên toàn văn):** EP47 SZ01–SZ10 (§47.1–47.13 đủ); EP48 NS01–NS10; EP49 DL-F01–F10 + DL-T01–T18 (không bảng số DL); EP50 PB-F01–F08 + PB-T01–T12 (không bảng số TI); EP51 MF-F01–F08 + MF-T01–T14 (không bảng số RE); EP52 SUB-F01–F09 + SUB-T01–T12; EP53 FL01–FL08 + FL-F01–F08 + FL-T01–T13; EP54 XC01–XC12 + XC-F01–F08 + XC-T01–T12; EP46 PS-T01–T20 (không bảng SP); EP45 TP-T01–T18 (theo header EP45: "45.13 đúng là TP-T01–TP-T18").
- **Hệ quả:** C-13 đổi thành: "mỗi mã trong bảng trên gắn 1 định nghĩa đo + 1 nguồn video thật; EP49/EP50/EP51 không có bảng số — định nghĩa đo lấy từ bảng so sánh F/T của chúng". Mọi trích "NU/DL/TI/RE/SB/FT/IG" trong plan v2 §1/P0-2/§4 đều phải thay ở plan v3.
- **Nhà:** plan v3 (C-13 + P0-2).

### V3-B-06 — A-07: "thiết kế NU01–NU10" đổi thành NS01–NS10; D-6 có đáp án sự thật từ toàn văn: EP48 GIỮ phạm vi defensive (§48.6)

- **Bằng chứng:** `REPLY-NEW-01-ep47-full-ep48-54.md:520` — "## 48.6. Defensive Numerical Recovery"; `:536` "Kết nối D23–D30, DB01–DB20, C07 Pressing Coordination, C08 Defensive Compactness và EP39." EP48 có §48.1–48.10 đủ. Tên mới bỏ chữ "Defensive" chỉ là rút gọn tiêu đề, không phải cắt scope — defensive numerical recovery là một mục riêng có tên.
- **Hệ quả:** A-07 viết lại: đo overload theo arrival time (M-09) trước khi thiết kế **NS01–NS10**. D-6 (xem §8): phần sự thật ĐÃ CÓ ĐÁP ÁN (defensive còn, qua 48.6); chỉ còn quyết định đặt tên (giữ tên mới hay khôi phục "Defensive") chờ ba.
- **Nhà:** plan v3 (A-07 + R-SPACE) + D-6 (§8).

### V3-B-07 — Số liệu v10 cập nhật cho A-03 / A-04 / A-12 / A-13 / A-17 / B-17 (nhà không đổi, bằng chứng đổi)

- **Bằng chứng (v10, `IMPLEMENT-L8-v10.md` + `DIAG-L8-v10-REGRESSION.md`):** A-03 offsides 14,33 → **19,67**/trận (cổng ≤4,5); A-04 suite 150/164 → **164/168**, deadlock goal-kick ĐÃ HẾT (pickup 60 tick ≤150) nhưng hồi quy mới xuất hiện; A-12 stand 28,8% → **46,2%** (thật 7,5%); A-13 throw-in 59 → **26,67** (cổng [4,12] — vẫn trượt); A-17 tập cổng trượt đổi (xem V3-A-04); B-17 save 63,3% → **50%**, on-target chưa đo lại ở v10 (BLANK — không tự suy từ save).
- **Hệ quả:** mọi vòng dùng số L5c làm baseline (R-L6, R-L8, R-PRESS, R-SHOT, R-PERCEPTION) phải ghi baseline kép L5c/v10 khi đo lại, không dùng số L5c như số hiện hành. Ablation v10 (ramp-only stand 79,3%; bỏ pivot → 77,2%; bỏ run snap → 44,4%) là bằng chứng mới cho A-04/A-12: ramp v1–v8 là nguồn hồi quy chính, pivot là cứu cánh — hướng sửa L8 tiếp theo phải nhắm ramp, không nhắm pivot.
- **Nhà:** plan v3 (cập nhật bảng số baseline) + các vòng liên quan.

### V3-B-08 — A-15 / B-23 / M-02: re-QC số GSR từ dữ liệu thô VẪN CHƯA CHẠY (dữ liệu có, script chưa chạy)

- **Bằng chứng:** `soccertrack-data/` có `ball-117093-1st.npz`, `bas-117093.json`, `gsr-window-117093-1st.json` (v2 đã xác minh có trên disk). Không có file log/script re-QC nào mới từ v2 tới nay; không có kết quả re-QC nào trong `learning-watcher/` hay cycle mới. Stand thật 7,5% / pressDist thật 14,8% / recvDisp median thật 2,3 m vẫn là số chưa re-QC gốc (MAPPING QC-1 F-R3 vẫn đứng).
- **Hệ quả:** A-15 (cầu nối fm3) và B-23 vẫn mở; P0-4 chưa có đầu vào M-02. Không vòng hiệu chuẩn nào (R-SHOT, R-PRESS, R-HARNESS bảng B-22) được khóa target trên các số này cho tới khi M-02 chạy.
- **Nhà:** vòng đo riêng Phase 1 (M-02) — theo plan v2 §0.8, không chạy trong vòng audit.

### V3-B-09 — M-01 (7 mục đo vòng 5) VẪN CHƯA CHẠY — R-REACH / R-RESOLVER vẫn bị chặn ở tầng đo, không phải tầng EP

- **Bằng chứng:** 7 mục (breakdown lead; NOT_REACHED theo runSpeed × d_short; t_start − t_kick; lane ngắn tại kick; reselection log; counterfactual classification; định nghĩa lead) — chỉ mục 7 ĐÃ TRẢ LỜI (lead 6,31m đo từ receiver lúc kick tới flight target, `measure-l5c-lead.ts:4,69` — BRAIN-SUMMARY vòng 5). 6 mục còn lại không có file kết quả đo nào từ v2 tới nay. EP37 toàn văn đã xác nhận tính cấp thiết: `EP37:14` "EP37 phải giải quyết được lỗi lead quá xa và NOT_REACHED bằng cơ chế nhân quả. Không được đơn giản giảm khoảng cách lead hoặc tăng tốc receiver để ép chỉ số đạt ngưỡng." + §37.4 Lead Point Resolution.
- **Hệ quả:** A-06 (resolver chạm 2 cổng L5c mở) vẫn chặn đúng như v2; R-REACH thiết kế được (độc lập hướng) nhưng hiệu chuẩn thì không — đúng như plan v2 đã xếp.
- **Nhà:** vòng đo riêng Phase 1 (M-01) + R-REACH (thiết kế) / R-RESOLVER.

### V3-B-10 — B-01 / B-20 / B-22 / B-29 / B-41: B20 backtest harness VẪN MISSING (grep `backtest` trong `engine/src/` = 0) — learning-watcher KHÔNG phải B20, cấm nhầm lẫn

- **Bằng chứng:** grep -ri `backtest` trên `engine/src/` = 0 hit (kiểm lại trong vòng này). `learning-watcher/` là harness của vòng lặp tri thức (state = config engine + số đo cổng; action = tập đề xuất có biên; reward = cải thiện cổng sau A/B) — nó đo/ghi nhận vòng lặp, không chạy scenario backtest, không có determinism 90' + state hash, không có fixture SCN-001→006. FIFA plan P7 xếp harness ở cuối (sau P0–P6).
- **Hệ quả:** R-HARNESS pha (a) thiết kế vẫn làm được ngay; pha (b) triển khai vẫn chờ R-L8 pass hoặc nhánh (d) — không được coi learning-watcher là pha (b). M-16 (đối chiếu 7 số analytics vs stats-pipeline) vẫn chưa chạy.
- **Nhà:** R-HARNESS (pha a) + FIFA P7 (pha b) + vòng đo M-16.

### V3-B-11 — D-3 vẫn "chưa đủ bằng chứng": M-20 KHÔNG THỂ chạy khi v10 STOPPED

- **Bằng chứng:** M-20 = đo lại 5 cổng FAIL L5c sau khi L8 qua cổng suite. L8 chưa qua cổng suite (v10 STOP, suite 164/168 + A/B FAIL). Không có run suite-xanh nào sau L5c để đo lại 5 cổng. Plan v2 §3 đã ghi D-3 ở trạng thái "chưa đủ bằng chứng" tới khi M-20 xong — trạng thái này VẪN ĐÚNG, không phải "chờ ba bấm".
- **Hệ quả:** thứ tự L6/L8/reachability vẫn giữ hàng đợi hiện tại (L8 → L6 → L7 theo quyết ba 2026-11-07, thắng QUEUE.md — plan v2 §0.9) cho tới khi ba quyết khác; không xếp vòng mới đè lên.
- **Nhà:** D-3 (§8) + M-20 (chờ suite pass — phụ thuộc quyết P0).

### V3-B-12 — Catalog ghi khoảng mục EP48–EP54 thiếu mục .1 (ghi "48.2–48.10" trong khi toàn văn có §48.1–48.10) — sai sót nhỏ, sửa ở lần bảo trì catalog tới

- **Bằng chứng:** grep headings `REPLY-NEW-01-ep47-full-ep48-54.md`: EP48 §48.1–48.10, EP49 §49.1–49.10, EP50 §50.1–50.9, EP51 §51.1–51.8, EP52 §52.1–52.7, EP53 §53.1–53.8, EP54 §54.1–54.8. Catalog ghi "48.2–48.10", "49.2–49.10", "50.2–50.9", "51.2–51.8", "52.2–52.7", "53.2–53.8", "54.2–54.8" — thiếu mục .1 (thường là "Mục tiêu"/"Phạm vi"). Ngược lại EP45 catalog ghi đúng 45.1–45.14 (xác minh đủ 14 mục) và EP47 ghi đúng 47.1–47.13.
- **Nhà:** catalog (finding — sửa ở lần bảo trì tới, không ưu tiên).

### V3-B-13 — Plan v2 §4: các cột Gap còn trích mã ma SP/DL/TI/NU phải viết lại ở plan v3 (bảo trì plan, không phải lỗi engine)

- **Bằng chứng:** plan v2 §4/§5 trích: R-SPACE "B-43 (SP01–SP04, SP06–SP10, trừ SP05)", R-WING "B-43 (phần SP05)", R-PHYSICS "B-43 (phần SP01/SP03 tốc độ chuyền (c))", R-MEMORY "B-43 (phần SP08)", R-COMM "B-43 (phần SP10)", R-LINE "(DL01–DL10)", R-ROLES "B-46 (phần EP50 TI01–TI09)", M-37 "tiền đề SP01–SP10". Tất cả các mã SP/DL/TI trong các trích này đều là mã ma theo V3-A-01/V3-A-02/V3-B-02/V3-B-03.
- **Hệ quả:** plan v3 phải viết lại các ô này theo V3-B-01/V3-B-02/V3-B-03/V3-B-05 trước khi dùng plan làm yêu cầu xếp vòng. Homing §6 của audit này đã ghi nhà đúng cho các gap liên quan; plan v2 tự nó không sai ở mức nhà, chỉ sai ở mức mã tham chiếu.
- **Nhà:** plan v3.

## 4. Findings KHUYẾN NGHỊ (6)

### V3-C-01 — (c) Khối "Phạm vi EP44:" 10 mục: GIỮ NGUYÊN quyết định loại khỏi toàn văn — nghiêng về "phantom", chưa đủ bằng chứng để kết luận tuyệt đối

- **Bằng chứng cả hai bên (ghi đủ, không tự chọn):**
  - Bên "không phải nội dung EP44 thật": khối chỉ xuất hiện trong khung xem văn bản toàn đoạn, KHÔNG xuất hiện trong phần EP44 chi tiết đã kiểm chứng bằng mắt (giữa tiêu đề EP44 và 44.1 không có, sau 44.4 cũng không có — `EP44…md` header, dòng "Lưu ý đối chiếu"); các lần tìm lại cụm từ chính xác sau đó không còn trả kết quả; câu chuyển tiếp của nó gọi EP45 là "Defensive Marking, Cover & Handover Systems" — mâu thuẫn với câu kết của chính phần EP44 chi tiết ("EP45 tiếp theo: Match Tempo, Possession Rhythm & Natural Flow") và tiêu đề EP45 thật trên trang.
  - Bên "có thể là nội dung thật ở đâu đó": đoạn cũ CÓ dùng mẫu khối "Phạm vi EPxx:" 10 mục — EP47 outline trong đoạn cũ gồm đúng mẫu này (tiêu đề + "Phạm vi EP47:" 10 mục + nguyên tắc kiến trúc + câu chuyển — `EP47-…-OUTLINE.md:5`). Không loại trừ khả năng khối EP44 nằm ở vị trí khác trong trả lời 10 mà lần trích bằng mắt chưa quét tới (vd. trước tiêu đề EP44).
- **Kết luận v3:** giữ nguyên trạng thái hiện tại — khối KHÔNG gộp vào toàn văn EP44; ghi chú đối chiếu trong header EP44 đã đủ. Chỉ mở lại nếu có lần đọc live mới trên trang (browser task của parent) quét lại toàn bộ trả lời 10 và tìm thấy khối ở vị trí xác định. Không ưu tiên.
- **Nhà:** header EP44 (đã ghi) + vòng đọc live tương lai (nếu có).

### V3-C-02 — Cross-reference D23–D30 / C08 / C12 trong EP48/EP49 GIẢI ĐƯỢC qua bảng feature của Benchmark Matrix + FM supplement — ghi đường giải vào catalog để người đọc sau khỏi tìm nhầm

- **Bằng chứng:** EP48:536 trích "D23–D30, DB01–DB20, C07, C08"; EP49:645 trích "D26, C08, C12, D30 và SP01–SP10". Đều giải được: C08 Defensive Compactness + C12 Rest Defence ở `REPLY-01-benchmark-matrix-v1.md:147,151`; D23 Intelligent Covering / D26 Defensive Stepping-up Logic / D30 Contextual Interception Reach ở `REPLY-02-fm26-fm27-supplement.md:146,149,153` (D23–D31 là nhóm Defence, `:260`); DB01–DB20 ở `REPLY-05:244–263`; SP01–SP10 (nghĩa Space) ở `REPLY-05:283–292`. Lần grep hẹp trước (chỉ REPLY-05/REPLY-03) tưởng là dangling — đã đính chính bằng grep toàn thư mục trong vòng này.
- **Nhà:** catalog (finding — bổ sung 1 dòng ghi đường giải cho các mã D/C/DB/SP khi bảo trì).

### V3-C-03 — EP55+ chưa ra (watch 21:34 vẫn 2 tin) — P0-1b chưa kích; mọi tiền đề "P0-1b (EPxx đã ra)" trong plan v2 vẫn là tiền đề tương lai, không phải việc đang làm

- **Bằng chứng:** watch state đuôi file: lần 19 (21:34) đoạn mới vẫn 2 tin nhắn, tin cuối kết thúc "...thay vì được tạo ra từ cách diễn giải thiếu nhất quán của từng module." — đúng mốc EP55 lead-in, chưa có EP55.
- **Nhà:** cron `chatgpt-brain-watch-30m` (tiếp tục theo dõi) + P0-1b (khi báo mới).

### V3-C-04 — MAPPING.md có 0 tham chiếu EP — liên kết EP↔B-module chỉ sống trong plan v2; nên có addendum MAPPING khi plan lên v3

- **Bằng chứng:** grep `EP[0-9]` trên `MAPPING.md` = 0 (xem V3-A-05). Người đọc MAPPING không thấy EP nào map vào B01–B24.
- **Nhà:** plan v3 (kèm bảng EP↔MAP-Bxx như addendum, hoặc ghi rõ "liên kết sống ở plan v3 §X").

### V3-C-05 — Kỷ luật nguồn: catalog đã ghi đúng "danh mục + khung mục trích từ browser, KHÔNG phải toàn văn" — giữ disclaimer này trong mọi tài liệu downstream trích catalog (plan v3, nháp vòng R-)

- **Bằng chứng:** V3-A-01/V3-A-02 là hậu quả trực tiếp của việc dùng số liệu khung (SP/WP) như thể toàn văn. Các file fulltext đã là nguồn chính xác hơn catalog ở mọi điểm mâu thuẫn kiểm tra trong vòng này (tiêu đề EP, mã bảng, reply map, TempoDirection).
- **Nhà:** plan v3 (ghi quy tắc: mâu thuẫn catalog ↔ fulltext thì fulltext thắng, catalog sửa sau).

### V3-C-06 — Bài học đếm tin: mọi lần đếm tin nhắn ChatGPT sau này phải đếm trực quan từng bong bóng, không đếm bằng text view (text view chỉ tải ~8 cặp tin mỗi cửa sổ cuộn)

- **Bằng chứng:** lịch sử đếm đoạn cũ: 16 (text view) → 18 → 20 (reply map) → 22 (đếm bong bóng trực quan 21:18–21:34, đúng). Catalog + BRAIN-SUMMARY + header các file EP29–EP47 đã sửa theo 22.
- **Nhà:** README-DRIVER / quy trình intake EP55+ (ghi chú phương pháp đếm cho P0-1b).

## 5. Adjudication 3 mâu thuẫn mở (nhiệm vụ 3)

### (a) EP45 TempoDirection — ĐÃ PHÂN XỬ: 3 giá trị (ACCELERATE / DECELERATE / MAINTAIN). Lần đọc bù ghi thêm "RESET" là ĐỌC NHẦM.

- **Bằng chứng quyết định (thân file, không phải header):** `EP45-match-tempo-possession-rhythm-natural-flow.md:60–63`:
  ```
  type TempoDirection =
    | "ACCELERATE"
    | "DECELERATE"
    | "MAINTAIN";
  ```
  Đây là khối code 45.3 đã đọc lại nguyên văn ở lượt 2 (phần 2, xác minh bằng mắt từng màn hình).
- **Nguồn nhầm lẫn đã xác định:** "RESET" chỉ xuất hiện trong `TempoState` (`EP45:192`: `type TempoState = "STABLE" | … | "RECOVERY" | "RESET"`) và "RESETTING" trong `rhythmState` (`EP45:89`). Lần đọc bù đã lẫn TempoState/rhythmState vào TempoDirection. Header EP45:6 tự nó đã ghi "giữ bản phần 2" — thân file xác nhận bản phần 2 đúng.
- **Kết luận:** giữ 3 giá trị; không cần đọc live lại (thân file là bằng chứng sơ cấp đủ mạnh). Ghi chú mâu thuẫn trong header EP45:6 được coi là ĐÃ GIẢI QUYẾT bởi audit này.

### (b) EP43 G3 — ĐÃ PHÂN XỬ: giữ bản trong file EP43. Câu trích trong báo cáo EP44 là TRÍCH SAI.

- **Bằng chứng:** file EP43 `EP43-full-match-causal-replay-debugger-interaction-explorer.md:315`: "G3: Mọi lỗi critical đều có thể tái hiện và truy nguyên đến module hoặc được đánh dấu unresolved có bằng chứng." — trích trực tiếp phần EP43, lượt 2 đọc lại bằng mắt (header EP43:5 ghi rõ quy trình đính chính).
- **Bên kia:** báo cáo trích EP44 trích dẫn G3 của EP43 là "G3: Mọi lỗi critical trong EP43 được xác minh bằng test và replay." — câu này chỉ là trích dẫn gián tiếp trong báo cáo EP44 (không phải lần đọc trực tiếp phần EP43), và không khớp văn phong/cấu trúc G3 của EP43 (G3 của EP43 nói về "tái hiện và truy nguyên đến module / unresolved có bằng chứng", không nói "xác minh bằng test và replay").
- **Kết luận:** file EP43 giữ nguyên (đúng như header EP44 đã ghi "File EP43 giữ nguyên theo bản trích trực tiếp"). Câu trích sai trong báo cáo EP44 được ghi nhận là misquote; sửa ghi chú header EP44 ở lần bảo trì catalog/fulltext tới (finding, không tự sửa file). Độ tin cậy: cao — nhưng 100% tuyệt đối chỉ có bằng lần đọc live lại dòng G3 trên trang; không ưu tiên vì không ảnh hưởng vòng nào đang mở.

### (c) Khối "Phạm vi EP44:" — GIỮ NGUYÊN (loại khỏi toàn văn), nghiêng phantom — xem V3-C-01 (đầy đủ bằng chứng hai bên).

## 6. Bảng gap homing v3 — toàn bộ 83 gap v2 + 27 findings mới (0 homeless)

Quy tắc: mỗi gap v2 xuất hiện đúng 1 lần dưới đây (mã tách nhiều nhà liệt kê đủ nhà trong 1 ô). Trạng thái v3: GIỮ NGUYÊN (nhà v2 không đổi) / CẬP NHẬT SỐ (nhà không đổi, bằng chứng đổi theo v10) / RE-SCOPE MÃ (nhà không đổi, mã tham chiếu sửa theo toàn văn) / MỞ LẠI (trạng thái thay đổi theo quyết P0).

### 6.1. Gap v2 giữ nguyên nhà (66 mã)

| Nhà v2 | Gap |
|---|---|
| R-HARNESS | B-01, B-19, B-20, B-21, B-22, B-29, B-41 |
| R-ANALYTICS | B-25 |
| R-M1 | A-02 |
| R-L6 | A-20 |
| R-REACH | A-06, B-18 |
| R-L8 (phần) + R-LOCO | B-39, B-04, B-40 |
| R-PRESS | B-07, B-13, B-14 |
| R-RESOLVER | A-10, A-18, B-33, B-34 |
| R-THIRD | A-14, B-11 |
| R-PERCEPTION + R-ORIENT | B-03 |
| R-UTILITY | A-22 |
| R-SPACE | B-06, B-08, B-44, C-12 |
| R-WING | B-10 |
| R-RESTART | B-15 |
| R-L10 | A-21, B-09, B-27, B-38, C-01, C-07 |
| R-ROLES | C-06 |
| R-FATIGUE-a / R-FATIGUE-b | B-05, A-09 |
| R-ATTR | B-26 |
| R-SUBS | A-08 |
| R-SCHEDULER | A-05, B-31, B-32, C-10 |
| R-PHYSICS | B-12, B-35, B-36, B-37 |
| R-FOUL (placeholder, chờ D-9) | B-16 |
| P0-2 (EP24 / EP26 / EP28) | B-02, B-28, B-30, C-08, C-09 |
| P0-3 (bảng owner / đồ thị) | C-03, C-04, C-05, C-11, C-14 |
| P0-4 (fm3) | A-15 |
| M-19 + d3-gk (§8 ngoài plan) | A-19 |
| M-24 / M-27 (đo) | B-24 |
| M-02 + P0-4 | B-23 |

Kiểm đếm nhóm này: A: A-02, A-05, A-06, A-08, A-09, A-10, A-14, A-15, A-18, A-19, A-20, A-21, A-22 (13) · B: B-01, B-02, B-03, B-04, B-05, B-06, B-07, B-08, B-09, B-10, B-11, B-12, B-13, B-14, B-15, B-16, B-18, B-19, B-20, B-21, B-22, B-23, B-24, B-25, B-26, B-27, B-28, B-29, B-30, B-31, B-32, B-33, B-34, B-35, B-36, B-37, B-38, B-39, B-40, B-41, B-44 (41) · C: C-01, C-03, C-04, C-05, C-06, C-07, C-08, C-09, C-10, C-11, C-12, C-14 (12) = **66 mã**.

### 6.2. Gap v2 thay đổi ở v3 (17 mã — nhà không đổi trừ khi ghi rõ)

| Gap | Nhà v2 | Trạng thái v3 | Ghi chú |
|---|---|---|---|
| A-01 | P0-1a + P0-2 | P0-1a ĐÃ ĐÓNG; P0-2 ĐANG LÀM DỞ | Toàn văn về disk 21:06; RE-AUDIT-EPnn.md chưa có file nào (V3-A-07) |
| A-03 | R-L6 | CẬP NHẬT SỐ | Offsides 14,33 → 19,67 (v10); RNG nay `sim.ts:2614` (V3-B-07) |
| A-04 | R-L8 (deadlock) + R-LOCO (EP34/EP36) | CẬP NHẬT SỐ + MỞ LẠI | Deadlock ĐÃ HẾT (pickup 60 tick); hồi quy mới do ramp (V3-B-07); hướng tiếp theo chờ quyết P0 (V3-A-03) |
| A-07 | R-SPACE | RE-SCOPE MÃ | "NU01–NU10" → NS01–NS10; D-6 có đáp án sự thật (V3-B-06) |
| A-11 | R-MEMORY | RE-SCOPE (bỏ chân chồng EP46) | Chân "chồng EP46 SP08" là ma (V3-A-08); còn chân chính: EP58 learning chưa định nghĩa (D-4) |
| A-12 | M-17a/b + R-L8 + R-PERCEPTION | CẬP NHẬT SỐ | Stand 28,8% → 46,2% (v10); ablation: ramp-only 79,3% (V3-B-07) |
| A-13 | M-18 + L5c/§3 + R-PRESS | CẬP NHẬT SỐ | Throw-in 59 → 26,67 (v10), vẫn trượt [4,12] (V3-B-07) |
| A-16 | M-20 + D-3 | MỞ LẠI / VẪN "CHƯA ĐỦ BẰNG CHỨNG" | M-20 không chạy được khi v10 STOPPED (V3-B-11) |
| A-17 | R-GATES + R-HARNESS | CẬP NHẬT SỐ | Tập cổng trượt đổi theo v10; G-L8-4/4b là lỗi cổng (V3-A-04) |
| B-17 | R-SHOT | CẬP NHẬT SỐ | Save 63,3% → 50% (v10); on-target v10 BLANK (V3-B-07) |
| B-42 | M-28 + P0-3 + R-COMM | RE-SCOPE (bỏ chân EP46) | "EP46 SP10" là ma (V3-A-08); EP44 chủ duy nhất communication |
| B-43 | R-SPACE/R-THIRD/R-WING/R-PHYSICS/R-MEMORY/R-COMM | RE-SCOPE TOÀN BỘ | Tách theo mã SP vô hiệu; re-anchor theo §46.x (V3-B-01) |
| B-45 | R-LINE + R-L6 | RE-SCOPE MÃ | "DL01–DL10" → DL-F01–F10 / DL-T01–T18 (V3-B-02) |
| B-46 | R-ROLES + R-L9 + R-L10 | RE-SCOPE MÃ | "TI01–TI09" → bảng 4 lớp + PB-F/PB-T (V3-B-03) |
| C-02 | P0-3 + R-RESTART | RE-SCOPE MÃ | "RE01–RE08" → MF-F/MF-T; collision REPLY-05 (V3-B-04) |
| C-13 | P0-2 | RE-SCOPE TOÀN BỘ | Mã NU/DL/TI/RE/SB/FT/IG → bảng mã đã xác minh (V3-B-05) |
| C-15 | P0-3 | CẬP NHẬT SỐ | Bảng EP ↔ 5 cổng FAIL viết lại theo v10 (V3-A-04) |

**Tổng: 66 + 17 = 83/83 gap v2 đã homed; 0 homeless; 0 phantom code còn dùng (mã ma chỉ còn xuất hiện trong các dòng ghi chú lịch sử của audit này).**

### 6.3. Homing cho 27 findings mới v3

| Finding | Nhà |
|---|---|
| V3-A-01, V3-A-02, V3-B-12 | Catalog (bảo trì — finding, không tự sửa) |
| V3-A-03, V3-A-06, V3-B-11 | Quyết của ba (D-1 / D-3 / xác nhận FIFA plan cầm sequencing) + plan v3 |
| V3-A-04, V3-B-07 | P0-3 (viết lại bảng cổng theo v10) + plan v3 |
| V3-A-05, V3-C-04 | Plan v3 (quy tắc re-grep + addendum MAPPING) |
| V3-A-07 | P0-2 (RE-AUDIT-EPnn.md) |
| V3-A-08, V3-B-01, V3-B-13 | Plan v3 (viết lại B-42/A-11/B-43 + các cột Gap §4) |
| V3-B-02, V3-B-03, V3-B-04, V3-B-05, V3-B-06 | Plan v3 (B-45/B-46/C-02/C-13/A-07 + R-LINE/R-ROLES/R-SPACE) |
| V3-B-08 | Vòng đo riêng Phase 1 (M-02) |
| V3-B-09 | Vòng đo riêng Phase 1 (M-01) + R-REACH |
| V3-B-10 | R-HARNESS pha (a) + FIFA P7 (pha b) + vòng đo M-16 |
| V3-C-01 | Header EP44 (đã ghi) + vòng đọc live tương lai (nếu có) |
| V3-C-02 | Catalog (bảo trì — 1 dòng đường giải mã D/C/DB/SP) |
| V3-C-03 | Cron `chatgpt-brain-watch-30m` + P0-1b |
| V3-C-05, V3-C-06 | Plan v3 + README-DRIVER (quy tắc nguồn + phương pháp đếm) |

## 7. Bảng measurement-consumer v3 — 39 mục đo (M-01–M-37, gồm M-05a/b, M-17a/b)

Kiểm chứng: script grep trên `PLAN-BO-SUNG-v2.md` (v2 file không đổi từ Appendix V) — cả 39 mục vẫn xuất hiện ở §2/§4 với consumer; 0 mục mồ côi. Trạng thái THỰC THI (mới ở v3 — v2 chỉ ghi consumer, chưa ghi đã chạy hay chưa):

| Trạng thái thực thi | Mục đo |
|---|---|
| ĐÃ TRẢ LỜI 1 PHẦN (chỉ mục 7/7: định nghĩa lead từ code) | M-01 (6/7 mục còn lại CHƯA CHẠY — V3-B-09) |
| DỮ LIỆU CÓ, SCRIPT CHƯA CHẠY | M-02 (file thô `soccertrack-data/` có đủ — V3-B-08) |
| BLOCKED (cần suite pass sau L8; v10 STOPPED) | M-20 (V3-B-11) |
| CHƯA CHẠY + TIỀN ĐỀ CHƯA RÕ (chờ quyết P0) | M-05b, M-17b |
| CHƯA CHẠY (consumer còn nguyên theo v2 §2) | M-03, M-04, M-05a, M-06, M-07, M-08, M-09, M-10, M-11, M-12, M-13, M-14, M-15, M-16, M-17a, M-18, M-19, M-21, M-22, M-23, M-24, M-25, M-26, M-27, M-28, M-29, M-30, M-31, M-32, M-33, M-34, M-35, M-36, M-37 |

Consumer từng mục: giữ nguyên plan v2 §2 (không đổi — đã kiểm chứng bằng script, xem Phụ lục). Lưu ý duy nhất đổi ở v3: M-37 "tiền đề SP01–SP10" đổi thành "46.5/46.6 + mã SP nghĩa Space" (V3-B-01); M-09 là tiền đề của D-6 (nay đã có đáp án sự thật từ EP48 §48.6 — M-09 vẫn cần chạy để đo, không phải để trả lời D-6 nữa).

## 8. Quyết định D-1–D-9 — trạng thái cập nhật ở v3

| Mã | Quyết định | Trạng thái v2 | Trạng thái v3 | Bằng chứng / ghi chú |
|---|---|---|---|---|
| D-1 | Hướng sửa L8: (a)/(b)/(c)/(d) | Chờ ba | **ĐÃ QUYẾT (b) 19:09 → THỰC THI P0 v10 → STOP 20:13 → MỞ LẠI** | Pivot (b) đã implement (DRAFT-L8 v10, QC 9/9 PASS); A/B FAIL + chẩn đoán ramp; chờ ba chọn 1 trong 7 phương án (DIAG §5). Nhánh (d) trong v2 §3.1 vẫn đúng định nghĩa; phương án 2 = nhánh (d). Không tự chọn. |
| D-2 | M1 anchor: mở vòng sửa riêng? | Chờ ba | Chờ ba (không đổi) | M-21 chưa chạy; M1 còn nguyên ở v10 (`sim.ts:171–197`) |
| D-3 | Thứ tự L6/L8/reachability | "Chưa đủ bằng chứng" | "Chưa đủ bằng chứng" (không đổi) | M-20 BLOCKED (V3-B-11); giữ hàng đợi L8 → L6 → L7 |
| D-4 | EP58 "learning" là gì | Chờ ba | Chờ ba (không đổi) | EP58 chưa ra (P0-1b chưa kích); chân chồng EP46 đã bỏ (V3-A-08) |
| D-5 | EP53: scalar hay tích lũy | Chờ ba | Chờ ba (không đổi) | M-04 chưa chạy |
| D-6 | EP48 scope: còn "Defensive" không | Chờ ba | **SỰ THẬT ĐÃ RÕ — chỉ còn quyết định đặt tên** | EP48 §48.6 "Defensive Numerical Recovery" giữ phạm vi defensive (V3-B-06). Đề xuất ba đóng phần sự thật, chỉ chốt giữ tên mới hay khôi phục "Defensive". |
| D-7 | Tách 3 bucket L11+ | Chờ ba | Chờ ba (không đổi) | Chưa tách; làm việc dưới tên chưa đánh số |
| D-8 | Thiết kế bench/squad EP52 | Chờ ba | Chờ ba (không đổi) | M-08 chưa chạy |
| D-9 | Tactical foul / advantage | Chờ ba (queue D8 PARKED) | Chờ ba (không đổi) | M-30 chưa chạy; R-FOUL placeholder |

## 9. Thay đổi từ v2 (tóm tắt để đối chiếu nhanh)

1. **A-01 đóng một nửa:** P0-1a xong (toàn văn về disk, 0 `[...]` trong nội dung) — nhưng P0-2 re-audit hẹp từng EP chưa có file nào; audit v3 này là bước 1 ở mức danh mục.
2. **Đếm tin + reply map đã chốt 22** (catalog/BRAIN-SUMMARY/header các file đã sửa) — v3 xác minh lại: header EP29 ("thứ chín"), EP34/EP44 ("thứ mười"), EP45 (trả lời sau "Tiếp" 12:14) đều khớp catalog; 0 chuỗi stale "thứ chín (chứa EP29–EP47" còn lại.
3. **Tiêu đề EP01–EP47 đối chiếu toàn văn: KHỚP 47/47** (heading H1 từng file EP01–EP47 khớp catalog; EP33/EP40 đã sửa đúng từ trước). EP47–EP54: tiêu đề khớp; khoảng mục catalog thiếu .1 (V3-B-12).
4. **Mã bảng EP48–EP54 đã xác minh đầy đủ bằng grep** (NS/SUB-F/T/FL/XC/SZ/DL-F/T/PB-F/T/MF-F/T + PS-T01–T20 + TP-T01–T18) — nhưng phát hiện 2 họ mã ma trong catalog/plan v2: SP01–SP10 nghĩa catalog + WP50–WP54/SP51–SP53 (V3-A-01, V3-A-02).
5. **3 mâu thuẫn mở:** (a) TempoDirection PHÂN XỬ XONG (3 giá trị; "RESET" là đọc nhầm từ TempoState); (b) EP43 G3 PHÂN XỬ XONG (giữ bản file EP43; báo cáo EP44 trích sai); (c) khối "Phạm vi EP44:" GIỮ NGUYÊN loại khỏi toàn văn, nghiêng phantom.
6. **Số liệu engine cập nhật L5c → v10** cho 6 gap (V3-B-07) + bảng cổng FAIL viết lại (V3-A-04); D-1 mở lại sau P0 STOP.
7. **FIFA plan P0–P8 là thứ tự thực thi mới** (Danny lệnh) — plan v2 giữ vai trò khung gap→vòng; cần đối chiếu 2 thứ tự ở plan v3 (V3-A-06).
8. **Cross-reference D/C/DB/SP trong EP48/EP49 giải được** qua REPLY-01 (C08/C12) + REPLY-02 (D23/D26/D30) + REPLY-05 (DB01–DB20, SP01–SP10 nghĩa Space) — không còn dangling sau khi grep toàn thư mục.
9. **39/39 mục đo còn consumer; 0 mục đã chạy xong** (trừ M-01 mục 7 và M-02 pre-check dữ liệu) — backlog đo Phase 1 nguyên vẹn, M-20 blocked.
10. **D-6 có đáp án sự thật** (EP48 §48.6); các D còn lại không đổi trạng thái, trừ D-1 mở lại.

## Phụ lục — Kiểm chứng bằng script trong vòng này (không sửa nội dung khi kiểm chứng)

- `[...]`: grep toàn `nao-soccer-fulltext/` — tổng 55 hit, TẤT CẢ nằm trong ghi chú header/footer lịch sử (dòng 4–6 và 2 ghi chú cuối file REPLY-05:759, REPLY-NEW-01:1644) với nội dung "đã lấy bù hết" / "không còn [...] nào trong nội dung"; 0 hit trong thân nội dung.
- Tiêu đề EP: heading H1 của EP01–EP47 khớp catalog 47/47 (đọc bằng script `head` + grep `^#`).
- Mã bảng: `grep -o … | sort -u` — SZ01–SZ10, NS01–NS10, FL01–FL08, XC01–XC12, DL-F01–F10, DL-T01–T18, PB-F01–F08, PB-T01–T12, MF-F01–F08, MF-T01–T14, SUB-F01–F09, SUB-T01–T12, FL-F01–F08, FL-T01–T13, XC-F01–F08, XC-T01–T12, PS-T01–T20 — đủ khoảng, không thiếu không thừa. Mã ma: NU/DL/TI/RE/SB/FT/IG = 0 hit trong nội dung (chỉ RE01–RE09 ở REPLY-05:626–634, namespace khác — reaction events).
- SP: grep `SP` trên file EP46 = 0; grep `SP01` toàn `chatgpt-brain/` chỉ trả catalog + audit v2; SP01–SP10 thật ở REPLY-05:283–292 (Space). WP50/SP51 = 0 hit toàn fulltext.
- Homing v2: script Python trên `PLAN-BO-SUNG-v2.md` — §5 có đủ 83/83 mã (A-01–A-22, B-01–B-46, C-01–C-15), 0 thiếu 0 thừa; mọi mã xuất hiện ở §4 hoặc P0/P1/P2; M-items tìm thấy 41 token = 39 mục (M-01–M-37 + M-05a/b + M-17a/b).
- Engine v10: `md5sum engine/src/sim.ts` = `d91d11b6b410e4e96d8c7f3628b3dd67` ✓; `DRAFT-L8.md` = `67d80144…` ✓; `DIAG-L8-v10-REGRESSION.md` = `f1658d55…` ✓; `IMPLEMENT-L8-v10.md` = `0bd7c15e…` ✓ (khớp bản ghi P0). Neo code: offside RNG `sim.ts:2614`, ANCHORS `sim.ts:171`, PASS_SPEED `pass.ts:13`, energyFactor `sim.ts:512`, toGK comment-only `sim.ts:2500`; grep `backtest` trong `engine/src/` = 0.
- Watch: state file đuôi — lần 19 (21:34) đoạn mới vẫn 2 tin, EP55 chưa ra.
- Đếm dòng file này: xem §9 kiểm tra sau khi viết (ghi ở báo cáo cuối).
