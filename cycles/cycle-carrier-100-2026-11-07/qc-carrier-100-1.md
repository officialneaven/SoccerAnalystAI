# QC độc lập — CARRIER-100.md (vòng 1)

- **Ngày:** 2026-11-07
- **QC:** subagent QC độc lập (verify-only, không sửa file)
- **File QC:** `cycles/cycle-carrier-100-2026-11-07/CARRIER-100.md` (1.041 dòng, draft v1)
- **Đối chiếu:** `modern-football/off-ball-movement-around-carrier-spec.md` (747 dòng, §0–§8),
  `cycles/cycle-press-gsr-2026-11-07/DIAG-PRESS-GSR.md`,
  `engine/src/offball.ts`, `engine/src/sim.ts`, `engine/src/pass.ts`,
  `engine/src/team-roles.ts`, `chains/phase-of-play.js`, `CYCLE.md` của cycle này
- **Phương pháp:** đếm lại bằng script (grep + Python) thay vì tin bảng tổng;
  mọi con số đối chiếu về nguồn gốc (spec/GSR/code); mọi mapping engine kiểm tra
  bằng grep vào code live (engine L5b+§1+§2, md5 sim.ts `5df6eeb0…`).

## VERDICT: ❌ FAIL — 1 finding chặn (B1), 8 finding không chặn (N1–N8)

Bản nháp đúng ở phần lớn: đếm đủ 100, đủ 7 trường, không số bịa, T4/T5/T6 và
Q1–Q5 đều đúng, 2 con số footer (72/100, 61/100) đếm lại đúng. Nhưng có **1 sai
sự thật về trạng thái engine hiện tại** (B1) — phải sửa trước khi coi là final,
vì nó sẽ làm lệch phạm vi vòng L7 nếu implementer đọc theo. Các N1–N8 sửa cùng
lúc, không cần QC lại toàn bộ — chỉ cần re-QC tập trung vào B1 + N1–N8 sau khi sửa.

---

## B — FINDING CHẶN (phải sửa trước khi final)

### B1 — C-052 (và C-053/C-054/C-055): "hiện engine không có cover" là SAI — engine đã có cover một phần

- **Vị trí:** C-052, dòng ~551: "**Engine mapping:** NEW: mode COVER trong
  `offball.ts`/`sim.ts` pressing — hiện engine không có cover (presser chạy
  thẳng vào bóng). Vòng: L7 (pressing gate)."
  Cùng tiền đề sai lặp lại ở C-054 ("NEW: mode COVER…", ngụ ý chưa có gì) và
  C-053 ("NEW: mode COVER + phân biệt role guard/mark (I04)").
- **Bằng chứng (đọc từ code live):**
  - `engine/src/sim.ts:239` — `defState` có giá trị `"Covering"` trong type
    comment: `defenders: Jockeying/Covering/Marking/Guarding/Pressing`.
  - `engine/src/sim.ts:1304–1312` — movement loop gán thật:
    `// Covering: a fellow back-line defender presses, so drop 2 m toward
    own goal to cover the space behind the press.` → `tx = ax - dir * 2`,
    `p.defState = "Covering"`.
  - `engine/src/sim.ts:1115–1129` — Stage E pre-pass tính `backLineEngaged`
    cho mỗi bên để "a covering defender drops deeper only when a fellow
    back-line defender presses" (không lag 1 tick sau pressing).
  - `engine/src/team-roles.ts:29` — TeamRole có `"Cover"` (khai báo; lưu ý:
    `roleOutOfPossession` hiện chỉ trả HoldLine/Guard/Press/Mark, chưa trả
    Cover — xem N6 về cách ghi cho chính xác).
  - Movement loop cũng đã phân biệt `Guarding` (sim.ts:1320, 1335) và
    `Marking` (sim.ts:1327) ở mức defState.
- **Cái gì thật sự thiếu (và vẫn biện minh cho NEW):** mode COVER theo §5.2
  của spec — người thứ hai **cắt hướng thoát** của carrier + vào tư thế
  side-on containment cùng presser (movement OP-3), cover cho cầu thủ
  KHÔNG thuộc hàng thủ, và luân chuyển cover (I05). Cover hiện tại chỉ là:
  hậu vệ biên (DC/DL/DR) lùi 2 m về phía cầu môn mình khi đồng đội cùng hàng
  thủ đang press — không cắt hướng thoát, không side-on, không ngoài hàng thủ.
- **Cách sửa đề xuất:** viết lại trường Engine mapping của C-052, C-053,
  C-054, C-055 theo mẫu: "Có sẵn một phần: `sim.ts` Covering state + drop
  2 m (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ
  cho hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — cắt hướng thoát +
  side-on containment (OP-3) + cover ngoài hàng thủ + luân chuyển I05."
  Riêng C-053: ghi rõ Guard/Mark đã tồn tại ở mức role (`team-roles.ts`)
  và defState (`Guarding`/`Marking`); cái NEW là hành vi cover chọn guard
  thay vì mark khi presser bị vượt qua.
- **Vì sao chặn:** đây là sai sự thật về trạng thái engine — đúng loại lỗi
  mà check 6 của brief QC nhắm tới (mapping phải phản ánh đúng module/cơ
  chế thật). Implementer L7 đọc "không có cover" sẽ định phạm vi sai
  (làm lại thứ đã có, hoặc bỏ sót việc mở rộng cover ra ngoài hàng thủ).

---

## N — FINDING KHÔNG CHẶN (sửa cùng lúc với B1)

### N1 — Footer dòng 1018: breakdown "12 + 16 = 28" sai thành phần (số đầu 72/100 thì đúng)

- **Vị trí:** dòng 1018: "(28 item còn lại: 12 item validation V1–V12 có số
  đo thật làm gốc + 16 item dạng tính toán/ràng buộc có cơ chế engine hiện
  hữu làm gốc…)"
- **Bằng chứng (đếm lại bằng script):** item KHÔNG chứa từ PROVISIONAL ở bất
  cứ trường nào = 28 item: [56, 58, 60, 64, 65, 66, 67, 70, 71, 72, 73, 76,
  77, 78, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 93, 94, 99]. Trong đó
  item validation (C-089–C-100) chỉ có **5** (C-089, C-090, C-093, C-094,
  C-099); 7 item validation còn lại (C-091, C-092, C-095, C-096, C-097,
  C-098, C-100) CÓ mang PROVISIONAL. Thành phần đúng là **5 validation +
  23 item khác**, không phải 12 + 16 (tổng 28 thì đúng, thành phần thì sai).
- **Cách sửa:** "28 item còn lại: 5 item validation (C-089, C-090, C-093,
  C-094, C-099) có số đo thật làm gốc + 23 item dạng tính toán/ràng buộc/
  mode phòng ngự có cơ chế engine hiện hữu làm gốc…"

### N2 — Header quy tắc 3 (dòng 13): "Chỉ có C-099" mâu thuẫn với footer (đúng là 2 item)

- **Vị trí:** dòng 13: "…Chỉ có C-099 (V11) đếm + ghi nhãn GIẢ ĐỊNH nếu
  engine sinh ra."
- **Bằng chứng:** C-081 (ràng buộc 6) cũng đếm V11 + ghi nhãn GIẢ ĐỊNH
  (dòng ~798–801), và footer dòng ~1021 ghi đúng: "2 item ghi nhãn GIẢ ĐỊNH:
  C-081 (ràng buộc 6) và C-099 (V11)". Ngoài ra C-067 cũng viện tới nhãn V11.
- **Cách sửa:** dòng 13 sửa thành "…C-081 (ràng buộc 6) và C-099 (V11) đếm
  + ghi nhãn GIẢ ĐỊNH nếu engine sinh ra."

### N3 — C-076 (dòng 784): trích dẫn dòng code `sim.ts:2124` đã lệch (hiện là 2192)

- **Vị trí:** C-076: "L6 AMEND-E §1 (bỏ `rng.chance(0.25)` ở `sim.ts:2124`,
  việt vị deterministic)…"
- **Bằng chứng (grep code live):** `rng.chance(0.25)` xuất hiện 3 chỗ:
  sim.ts:1776 (box foul), **sim.ts:2192** (cờ việt vị —
  `attackFrame(target) > 55 && attackFrame(target) > secondLast &&
  !offsideExemptDelivery && this.rng.chance(0.25)`), sim.ts:2870 (khác).
  Số 2124 đúng ở thời điểm AMEND-E soạn (2026-11-06, trước §2); §2 đã làm
  lệch dòng ~68 dòng. (QC-5 của AMEND-E đã cảnh báo trước về line drift.)
- **Cách sửa:** sửa thành `sim.ts:2192`, hoặc bỏ số dòng và chỉ ghi "cờ
  việt vị trong `decide()`" để khỏi lệch lại ở vòng sau.

### N4 — C-065: "60% của presser" gộp 2 mẫu số khác nhau, dễ đọc sai

- **Vị trí:** C-065, trường Thành công: "Tỉ lệ spells/episodes gần số thật
  0,74 (GSR: 105 spells vs 141 episodes; 75% coordinated, 60% của presser)."
- **Bằng chứng:** GSR §4.3 (spells): coordinated 79/105 = **75%** — đúng.
  Con **60%** không phải số của spell: nó là số của EPISODE (GSR §4.1,
  dòng 98: "Số presser lúc mở: 1: 85 (60%)") — tức 60% episode mở với 1
  presser. GSR §4.3 không có con số 60% nào cho spell. Đặt trong tiêu chí
  của một item contain-spell, người đọc sẽ hiểu 60% là thuộc tính của spell.
- **Cách sửa:** "…75% coordinated (spells); 60% episode mở với 1 presser
  (episodes — khác mẫu số, chỉ để tham chiếu)."

### N5 — Trích dẫn section GSR lệch ở 3 item (số thì đúng, section thì sai)

- **C-052** (dòng ~551): Nguồn ghi "GSR §4.3" cho số cover 57% — số này ở
  **GSR §4.2** (dòng 112: "Cover sau lưng presser: 80/141 (57%)"); §4.3 là
  containment spell. Sửa thành "GSR §4.2".
- **C-064** (dòng ~612): Nguồn ghi "GSR §4.3 (G6)" — nhãn **G6** là dòng
  của bảng gap ở **GSR §5** (dòng 147); dữ liệu spell thì ở §4.3. Sửa thành
  "GSR §4.3 (spells) + §5 (G6)".
- **C-058** (dòng ~578): Nguồn ghi "GSR §4.4" cho cả cặp V5/V6 — con 41%
  nằm ở **GSR §4.1** (dòng 97), chỉ 14,8%/38% mới ở §4.4. Sửa thành
  "GSR §4.1 (41%) + §4.4 (14,8%)".

### N6 — C-042/C-050/C-069/C-073: "team-roles.ts phase shape 3-2-5/2-3-5/4-4-2 (có sẵn)" — nói quá

- **Vị trí:** C-042 ("`team-roles.ts` phase shape 3-2-5 (có sẵn)"), C-050
  ("phase shape 2-3-5 (có sẵn)"), C-069 ("phase shape switch (4-4-2) — có
  sẵn khung"), C-073 ("`team-roles.ts` phase shapes (có sẵn khung)").
- **Bằng chứng (đọc code):** `engine/src/team-roles.ts` (118 dòng) KHÔNG
  chứa bất kỳ chuỗi "3-2-5"/"2-2-6"/"2-3-5"/"4-4-2" nào (grep = 0 hit).
  File này chỉ có mapping role theo vị trí×phase (`roleInPossession`,
  dòng 43; `roleOutOfPossession`) trả về BuildUp/Progress/Attack/HoldLine/
  Press/Guard/Mark — shape chỉ NỔI LÊN từ mapping đó. Shape 3-2-5/2-2-6/
  2-3-5/4-4-2 tồn tại ở file 55 (spec) + fixture formation, chưa có dạng
  code.
- **Cách sửa:** viết lại thành "role mapping theo phase (có sẵn —
  `roleInPossession`/`roleOutOfPossession`; shape 3-2-5/2-3-5/4-4-2 chỉ tồn
  tại ở file 55 + fixture, chưa có dạng hằng số code)".

### N7 — Ma trận mở rộng RECYCLE→PR và CONTAIN→DT vượt §5.2 nhưng không ghi là mở rộng

- **Vị trí:** bảng ma trận (RECYCLE: PR, OA; CONTAIN: DT, OD) + C-035, C-064/C-065.
- **Bằng chứng:** spec §5.2 ghi RECYCLE dùng ở "Final-third → giữa sân" và
  CONTAIN dùng ở "Phòng ngự tổ chức". Ma trận ghi phase áp dụng "theo §5.2
  'Khi nào dùng' + §2" — nhưng C-035 (recycle khi progression bế tắc) chỉ
  trích "Spec §5.2 (RECYCLE)", không có pattern §2 nào đỡ cho phase PR; và
  bằng chứng contain f300–f310 (C-064) không được spec gắn nhãn phase DT.
  (Các mở rộng khác thì có cơ sở §2 rõ: SUPPORT→OA/AT qua C2/TR-1,
  RUN_IN_BEHIND→AT qua TR-1, THIRD_MAN→PR/OA/AT qua LB-3/B1/TR-1,
  REST_DEFENCE→DT qua §2.5 "2 CB + 3 tiền vệ" — những cái này KHÔNG bị
  finding.)
- **Cách sửa:** thêm 1 dòng ghi chú dưới bảng ma trận (hoặc vào C-035,
  C-064): "RECYCLE→PR và CONTAIN→DT là mở rộng ngoài dòng 'Khi nào dùng'
  của §5.2 (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ) — ghi rõ
  để vòng sau khỏi tưởng là trích nguyên văn spec."

### N8 — Các pattern §2 không có mode §5.2 tương ứng bị vắng mặt mà không được liệt kê ở "Ngoài phạm vi"

- **Vị trí:** mục "Ngoài phạm vi" cuối file (không nhắc tới các pattern này).
- **Bằng chứng:** các pattern sau có trong spec §2 nhưng không có mode nào
  trong bảng §5.2 nhận chúng, nên không xuất hiện trong 100 item: **B2**
  (tiền đạo ngồi lên số 6, §2.2), **C5** (DM thành người tạt, §2.3),
  **F2** (lệch hàng tiền vệ, §2.3), **D2** (bẫy biên, §2.6), **D3** (giữ
  4-4-2, §2.6), **D4** (pressing kèm người ở phát bóng lên, §2.6),
  **PR-2** (pressing cao kèm người, §2.6), **PR-3** (chạy cong ép biên,
  §2.6), **LD-1** (low block half-space, §2.6), **C7** (CB thành LB tình
  huống, §2.6), **GP-2** (săn bóng hai, §2.4). Việc vắng mặt tuân theo
  thiết kế ma trận mode×phase — đây KHÔNG phải lỗi thiếu nội dung — nhưng
  mục "Ngoài phạm vi" hiện chỉ liệt kê set piece / §5.5 / duty / file 87 §2 /
  LB-4 / CA-1 / file 117, nên người đọc đối chiếu §2 sẽ tưởng các pattern
  trên bị sót.
- **Cách sửa:** thêm 1 dòng vào "Ngoài phạm vi": "Các pattern §2 không có
  mode §5.2 tương ứng (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1, C7,
  GP-2) — không có item riêng theo thiết kế ma trận mode×phase; nếu spec
  sau này gán mode cho chúng thì bổ sung."

---

## ĐÃ KIỂM VÀ ĐÚNG (không finding)

### 1. Đếm — đúng 100, ma trận khớp từng ô (đếm thật, không tin bảng tổng)

- `grep -c '^### C-'` = 100; số thứ tự 001–100 không thiếu, không trùng
  (kiểm bằng script Python).
- Block A = 41: SUPPORT 8 (C-001–008), RUN_IN_BEHIND 6 (009–014), THIRD_MAN 8
  (015–022), HOLD_WIDTH 8 (023–030), PIN 2 (031–032), LATE_RUN 2 (033–034),
  RECYCLE 4 (035–038), DECOY 3 (039–041).
- Block B = 14: REST_DEFENCE 10 (042–051), COVER 4 (052–055).
- Block C = 14: JOCKEY 4 (056–059), BACK_PRESSURE 4 (060–063), CONTAIN 4
  (064–067), TRACK_BACK 2 (068–069).
- Block D = 31: target 6 (070–075), constraints 6 (076–081), priority 7
  (082–088), validation 12 (089–100).
- Phase từng item khớp ma trận (đọc từng item): SUPPORT BU/PR/OA/AT,
  RUN_IN_BEHIND PR/OA/AT, THIRD_MAN BU/PR/OA/AT, HOLD_WIDTH BU/PR/OA/AT,
  PIN OA, LATE_RUN OA, RECYCLE PR/OA, DECOY PR/OA/AT, REST_DEFENCE
  BU/PR/OA/AT/DT, COVER DT/OD, JOCKEY DT/OD, BACK_PRESSURE DT/OD, CONTAIN
  DT/OD, TRACK_BACK DT. Tổng 41 + 14 + 14 + 31 = 100 ✓.

### 2. 7 trường — đủ 100/100 (kiểm bằng script)

Mỗi item đều có đủ: Phase / Vai trò / Nhiệm vụ ☐ / Conditions / Thành công
(đo được) / Engine mapping / Nguồn. Script kiểm tra 7 header trường trên
100 item: **không item nào thiếu trường nào**.

### 3. Không số bịa — quét toàn bộ token số trong file, tất cả đều có nguồn

- **Số đo thật có nguồn:** đứng yên 45,0% vs 7,5%; receiver 59,4% vs 17,1%
  (L5c 24,6%); pressing 16,0 vs 17,8 lần/phút (GSR §4.4 events/phút wall —
  lưu ý: 14,1/phút là EPISODES/phút, metric khác, draft dùng đúng số events
  theo spec §1.4); jockey 41% episode, vận tốc đóng 0,16 m/s; pressDist
  14,8% vs 38% (38/14,8 = 2,57 ≈ 2,6× ✓); cover 57% (80/141);
  spells/episodes 105/141 = 0,744 ≈ 0,74 ✓; spells coordinated 75%
  (79/105 ✓); window contain 6–11 s (spec §4.3, f300–f310 + f5395–f5405);
  spell band 5–15 m, ≥1 s, <5 m (định nghĩa đo GSR §4.3); peak 1380
  RD-(a) ~3–4, RD-(b) ~2–3 — ghi rõ là thời điểm PRESENCE, không phải lúc
  sút (spec §4.4 ✓); "4–5 người" vào box (B1, file 73 + file 75, spec §7.3
  xác nhận chỉ biết chừng đó ✓); "khu vực 11 m" (spec §2.3 C4, địa danh sân,
  không phải tham số ✓); GP-1 "6 người" không được draft dùng làm tham số
  (chỉ nhắc "thiếu cự ly và cửa sổ" — đúng theo spec §7.3).
- **Hằng số engine hiện hữu (đã grep code):** M_GATE_M 0,55 m
  (offball.ts:23), DELAY_M 1,0 m (AMEND-E, draft đã QC vòng 6 — chưa
  implement, draft ghi rõ "chờ L5c hạ cánh" ✓), LANE_RAY_M 5 m
  (offball.ts:17, "5m corridor PROVISIONAL" ✓), RUN_CAP_M2_M 3 m
  (offball.ts:15), M2_TOP_K 3 (offball.ts:22), shiftedReference cap 6 m
  (offball.ts:39) + shift 25% (vong-08), sprint pace ≥14 PROVISIONAL
  (sim.ts:632 comment), decide 90 tick (sim.ts:1830), mục tiêu việt vị
  2–3/trận (band hiệu chuẩn).
- **BLANK đúng chỗ:** mọi cự ly/tốc độ/ngưỡng trigger/số người tối thiểu
  khác đều ghi BLANK + cần đo gì (trừ D5 = 3 CB duy nhất có số trong
  dossier — spec §3 xác nhận ✓).
- **Lưu ý về 41% "jockey":** cách gọi "41% episode jockey" là cách gọi của
  CHÍNH spec (§1.4, §6 V5) và của GSR ("41% episode jockey/lùi", DIAG
  dòng 157) — draft chỉ trích lại, không tự suy diễn từ "41% vận tốc đóng
  âm". Không phải số bịa, không finding.
- **Không có số nào ngoài 3 loại trên.** (Các token "0 phút"/"2 s" trong
  lần quét thô là artifact của regex — thực chất là "3-0 phút 80" và
  "ghi 2 số RD-(a)/RD-(b)".)

### 4. T4/T5/T6 — không item nào yêu cầu sinh mặc định ✓

- Chỉ C-081 (ràng buộc 6) và C-099 (V11) đếm + ghi nhãn GIẢ ĐỊNH; C-067
  viện tới nhãn V11 ("press-out sinh ra phải ghi nhãn GIẢ ĐỊNH").
- C-064/C-066 dùng "press-out = 0" như **số đo quan sát được** (contain),
  không phải yêu cầu sinh hành vi. T4 chỉ xuất hiện ở footer (đúng: 0 item
  yêu cầu T4 mặc định).
- W-1 ở C-047 ghi đúng là CẢNH BÁO, không phải mẫu để sinh ra (spec §2.6 ✓).

### 5. Q1–Q5 — gắn đúng item, còn mở, không tự quyết ✓

Đếm bằng script, khớp **chính xác** CYCLE.md R6 và bảng "Quyết định mở"
cuối file:
- Q1: C-056, C-058, C-059, C-060, C-063, C-067, C-093.
- Q2: C-081, C-099.
- Q3: C-052, C-065.
- Q4: C-082–C-088 (cả 7 tầng, kèm blockquote cảnh báo Q4 MỞ ở đầu mục D3).
- Q5: C-007, C-008, C-013, C-021, C-022, C-029, C-030, C-041, C-048, C-049, C-098.
- Mọi câu hỏi đều còn mở ("Qn MỞ" trong trường Nguồn + bảng quyết định mở),
  không có quyết định nào được tự chốt trong file.
- **Ghi chú phương pháp (không phải lỗi file):** script đếm thô của QC ban
  đầu thấy "Q4 MỞ" dính vào item C-081 — đó là artifact của cách cắt chuỗi
  (blockquote giới thiệu mục D3 nằm giữa C-081 và C-082 nên bị tính vào phần
  C-081). Nội dung file là đúng: Q4 chỉ gắn C-082–C-088. Fixer KHÔNG sửa
  gì ở chỗ này.

### 6. Engine mapping — đã spot-check code, trừ B1/N6 thì đều đúng

- `laneClear` tồn tại (offball.ts:220), ray 5 m (offball.ts:17) ✓; chỉ kiểm
  ray chạy của runner, chưa kiểm tra spacing đồng đội (C-074 ✓).
- `attackRunGate` + M_GATE_M 0,55 m (offball.ts:198, :23) ✓; `m1Direction`
  (offball.ts:77) ✓; `roleInPossession` (team-roles.ts:43) ✓;
  `scorePassTarget` (pass.ts:330) — không có hạng tử tam giác (C-002 ✓);
  decide mỗi 90 tick (sim.ts:1830 ✓); cờ việt vị RNG
  `rng.chance(0.25)` còn trong code (sim.ts:2192 — xem N3 về số dòng);
  `assignEffort` cho presser sprint khi gần (sim.ts:802; GSR G8 xác nhận
  "assignEffort: presser sprint khi gần" ✓);
  `chains/phase-of-play.js` enforce cặp bất đối xứng (header comment dòng
  14–17: "detectMatchPhase throws on an equal non-null pair" — C-071 ✓).
- Các mapping NEW đều ghi rõ vòng (L7/L9/L10) và phân biệt "có sẵn một
  phần" vs "chưa có" — trừ các chỗ nêu ở B1/N6.
- Các khẳng định "đang chờ quyết" đều đúng trạng thái: L5c §3 (back-line
  runs) đang chờ ba quyết; L6 AMEND-E đã qua re-QC vòng 6, chờ L5c hạ cánh;
  W7 (probing → recycle) là ứng viên chờ ba quyết (C-037 ✓).

### 7. Hai con số footer — đếm lại đúng cả hai (chỉ breakdown của 72 là sai — xem N1)

- **72/100 item mang doctrine PROVISIONAL — ĐÚNG.** Đếm thật: item chứa từ
  "PROVISIONAL" ở bất cứ trường nào = 72. (71 item có PROVISIONAL trong
  trường Nguồn + C-074 có PROVISIONAL trong trường Engine mapping qua
  "laneClear ray 5 m, PROVISIONAL".)
- **61/100 item có tham số BLANK — ĐÚNG.** Đếm thật: item nhắc "BLANK" ở
  bất cứ trường nào = 61; không có item nào chỉ nhắc BLANK trong trường
  Nguồn mà không có BLANK ở thân item (tức cả 61 đều là tham số BLANK thật,
  không phải nhắc tên).

### 8. Đối chiếu spec — khung §5/§6 được dùng đúng

- 13 mode §5.2 đủ cả trong ma trận (SUPPORT, RUN_IN_BEHIND, THIRD_MAN,
  HOLD_WIDTH, PIN, LATE_RUN, RECYCLE, REST_DEFENCE, COVER, JOCKEY,
  BACK_PRESSURE, CONTAIN, TRACK_BACK) ✓.
- §5.1: 8 input gộp thành 6 item đúng như draft ghi (carrier+bóng,
  đối phương+đồng đội) ✓.
- §5.3: 6 ràng buộc đúng thứ tự, kể cả ràng buộc 4 được ghi rõ là SUY LUẬN
  (C-079 ✓, khớp spec §5.3 #4).
- §5.4: 7 tầng đúng thứ tự 1→7, ghi rõ "đề xuất chưa đo" + Q4 MỞ ✓.
- §6: V1–V12 đúng định nghĩa + mục tiêu số của spec (kể cả V4: "RD-(a) ≥ 3
  và RD-(b) ≥ 2 ở thời điểm presence — ngưỡng chốt vẫn BLANK", C-092 trích
  nguyên văn spec; tension ≥/BLANK là của spec, không phải lỗi draft).
- §7 BLANK: draft tuân thủ (xem mục 3). §8: 5 câu hỏi trích đúng nội dung
  spec, không tự quyết (xem mục 5).
- Mục "Ngoài phạm vi" khớp spec §7.4/§7.5 (LB-4, CA-1, file 117, set
  piece, duty layer, file 87 §2) ✓ — trừ các pattern §2 vắng mặt chưa được
  liệt kê (xem N8).

---

## HƯỚNG SỬA (tóm tắt cho fixer)

1. **B1 (chặn):** viết lại Engine mapping C-052/C-053/C-054/C-055 — thừa nhận
   cover một phần đã có (sim.ts Covering state + drop 2 m, Stage E pre-pass;
   Guard/Mark đã có ở mức role + defState), và giới hạn NEW ở mode COVER
   §5.2 (cắt hướng thoát + side-on + ngoài hàng thủ + luân chuyển I05).
2. **N1:** sửa câu breakdown dòng 1018 thành "5 validation + 23 item khác".
3. **N2:** sửa dòng 13 thành "C-081 và C-099".
4. **N3:** sửa `sim.ts:2124` → `sim.ts:2192` ở C-076 (hoặc bỏ số dòng).
5. **N4:** sửa parenthetical C-065 — tách rõ 75% (spells) và 60% (episodes).
6. **N5:** sửa 3 trích dẫn GSR: C-052 §4.3→§4.2; C-064 "§4.3 (G6)"→
   "§4.3 + §5 (G6)"; C-058 §4.4→"§4.1 (41%) + §4.4 (14,8%)".
7. **N6:** sửa 4 chỗ "phase shape … (có sẵn)" thành "role mapping theo phase
   (có sẵn); shape chỉ ở file 55 + fixture".
8. **N7:** thêm ghi chú ma trận: RECYCLE→PR và CONTAIN→DT là mở rộng ngoài
   §5.2 (ghi rõ cơ sở).
9. **N8:** thêm 1 dòng vào "Ngoài phạm vi" liệt kê 11 pattern §2 không có
   mode (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1, C7, GP-2).
10. **Không sửa:** Q4 ở C-081 (artifact đếm của QC, file đúng); tension
    ≥/BLANK ở C-092 (nguyên văn spec); 41% "jockey" (cách gọi của spec/GSR).

Sau khi sửa 9 điểm trên: re-QC tập trung (chỉ B1 + N1–N8, không cần đọc lại
toàn bộ 100 item) rồi mới coi là final. Không tuyên bố Done/green_bug_free —
đó là việc của ba sau QC.
