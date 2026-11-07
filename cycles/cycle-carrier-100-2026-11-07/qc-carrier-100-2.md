# Re-QC tập trung — CARRIER-100.md v1.1 (vòng 2)

- **Ngày:** 2026-11-07
- **QC:** subagent QC độc lập (verify-only, không sửa file)
- **File QC:** `cycles/cycle-carrier-100-2026-11-07/CARRIER-100.md` — **v1.1, 1.044 dòng, md5 `df78636b8d305e727f99a0acf5137ce1`** (khớp md5 brief giao)
- **Đối chiếu:** `qc-carrier-100-1.md` (báo cáo QC vòng 1: B1 + N1–N8),
  `fixReport-carrier-100-1.md` (báo cáo fix vòng 1),
  `engine/src/sim.ts` (md5 `5df6eeb0719b06cb97fb678509c2ea8c` — khớp md5 QC vòng 1 đã đối chiếu),
  `engine/src/team-roles.ts`,
  `cycles/cycle-press-gsr-2026-11-07/DIAG-PRESS-GSR.md`,
  `modern-football/off-ball-movement-around-carrier-spec.md`
- **Phạm vi:** CHỈ 9 điểm B1 + N1–N8 trong báo cáo QC vòng 1 + kiểm không có thay đổi ngoài ý muốn.
  Không đọc lại toàn bộ 100 item.
- **Phương pháp:** đọc lại từng dòng đã sửa trong file v1.1; tính lại từ nguồn
  (grep code live, đếm bằng script Python, đối chiếu section GSR/spec) thay vì
  tin lời fixer; `diff -u` với backup `CARRIER-100.md.pre-fix1-bak` để kiểm
  thay đổi ngoài ý muốn.

## VERDICT: ✅ PASS — cả 9 điểm B1 + N1–N8 đều ĐẠT, không thay đổi ngoài ý muốn

---

## 1. B1 (chặn) — C-052/C-053/C-054/C-055: thừa nhận cover có sẵn một phần — ✅ ĐẠT

**File v1.1 — cả 4 item đều viết lại theo đúng mẫu QC yêu cầu:**

- **C-052, dòng 550:** "Có sẵn một phần: `sim.ts` Covering state + drop 2 m
  (Stage E pre-pass `backLineEngaged`, sim.ts:1115–1129, 1304–1312), chỉ cho
  hàng thủ. Thiếu (NEW, L7): mode COVER §5.2 — cắt hướng thoát + side-on
  containment (OP-3) + cover ngoài hàng thủ + luân chuyển I05."
- **C-053, dòng 559:** "Có sẵn một phần: Guard/Mark đã tồn tại ở mức role
  (`team-roles.ts` — `Guard`/`Mark` trong type TeamRole;
  `roleOutOfPossession` trả Guard cho DM, Mark cho MF) và mức defState
  (`Guarding` sim.ts:1320, `Marking` sim.ts:1327). Thiếu (NEW, L7): hành vi
  cover chọn guard thay vì mark khi presser bị vượt qua — mode COVER §5.2."
- **C-054, dòng 568:** cùng mẫu C-052 (Covering state + drop 2 m có sẵn, chỉ
  hàng thủ; thiếu mode COVER §5.2).
- **C-055, dòng 577:** cùng mẫu, thiếu (NEW, L7) mode COVER §5.2 — luân
  chuyển cover I05 + cover ngoài hàng thủ.

**Đối chiếu từng dòng với code live (tính lại, không tin fixer):**

- `sim.ts:239` — comment type defState có `Covering`:
  `defenders: Jockeying/Covering/Marking/Guarding/Pressing` ✓
- `sim.ts:1115–1129` — Stage E pre-pass tính `backLineEngaged` cho mỗi bên
  ("A covering defender drops deeper only when a fellow back-line defender
  presses") ✓
- `sim.ts:1304–1312` — movement loop gán thật: `tx = ax - dir * 2`,
  `p.defState = "Covering"` (chỉ khi `isBackLine && backLineEngaged[p.side]`) ✓
- `team-roles.ts:29–31` — type TeamRole có `"Cover"`, `"Guard"`, `"Mark"` ✓
- `team-roles.ts:87, 94` — `roleOutOfPossession` trả `"Guard"` cho DM ✓
- `team-roles.ts:96` — trả `"Mark"` cho MF khi `pressIntensity < 0.7`
  (organised defence; pressIntensity mặc định 0,5) ✓
- `sim.ts:1320` (`Guarding`), `sim.ts:1327` (`Marking`) — defState đã phân
  biệt Guarding/Marking ✓ (xác nhận bằng grep; C-053 trích đúng số dòng)
- Giới hạn NEW đúng như QC: cắt hướng thoát + side-on OP-3 + ngoài hàng thủ
  + luân chuyển I05 — không claim lại thứ đã có ✓

**Quét tàn dư:** `grep -i 'không có cover|chưa có cover'` trên toàn file chỉ
còn **1 hit duy nhất, dòng 861 (C-084)** — tiêu chí thành công của tầng ưu
tiên 3: "Cover có mặt trước khi cầu thủ đó chạy lên (đếm số lần chạy lên
không có cover = 0)". Đây là **chỉ tiêu đo** (đếm lần chạy lên thiếu cover),
không phải khẳng định về trạng thái engine — không phải tàn dư B1.
Câu cũ "hiện engine không có cover (presser chạy thẳng vào bóng)" đã bị
xóa (xác nhận trong diff: dòng cũ C-052 bị gỡ). Không còn chỗ nào viết hoặc
ngụ ý engine chưa có gì về cover.

---

## 2. N1 — Footer breakdown "5 validation + 23 item khác" — ✅ ĐẠT

**File v1.1, dòng 1020:** "(28 item còn lại: 5 item validation (C-089,
C-090, C-093, C-094, C-099) có số đo thật làm gốc + 23 item dạng tính toán/
ràng buộc/mode phòng ngự có cơ chế engine hiện hữu làm gốc…)" — đúng chữ
QC yêu cầu.

**Tính lại bằng script (không tin con số trong báo cáo fix):** item không
chứa "PROVISIONAL" ở bất cứ trường nào = **28 item**: C-056, C-058, C-060,
C-064, C-065, C-066, C-067, C-070, C-071, C-072, C-073, C-076, C-077, C-078,
C-079, C-081, C-082, C-083, C-084, C-085, C-086, C-087, C-088, C-089, C-090,
C-093, C-094, C-099 — khớp chính xác danh sách QC vòng 1. Trong đó item
validation (C-089–C-100) = đúng **5**: C-089, C-090, C-093, C-094, C-099.
5 + 23 = 28 ✓. Tổng 72 item mang PROVISIONAL cũng đếm lại đúng.

---

## 3. N2 — Header quy tắc 3 đã ghi "C-081 và C-099" — ✅ ĐẠT

**File v1.1, dòng 13:** "…Chỉ có C-081 (ràng buộc 6) và C-099 (V11) đếm +
ghi nhãn GIẢ ĐỊNH nếu engine sinh ra." — đúng chữ QC yêu cầu, khớp footer
dòng 1023 ("2 item ghi nhãn GIẢ ĐỊNH: C-081 (ràng buộc 6) và C-099 (V11)").

---

## 4. N3 — C-076 trích `sim.ts:2192`, không còn `sim.ts:2124` — ✅ ĐẠT

**File v1.1, dòng 786 (C-076):** "…bỏ `rng.chance(0.25)` ở `sim.ts:2192`,
việt vị deterministic…" ✓

**Grep code live:** `rng.chance(0.25)` còn đúng 3 chỗ — sim.ts:1776 (box
foul), **sim.ts:2192** (cờ việt vị:
`attackFrame(target) > 55 && attackFrame(target) > secondLast &&
!offsideExemptDelivery && this.rng.chance(0.25)`), sim.ts:2870. Số 2192 là
đúng vị trí hiện tại của cờ việt vị.
`grep -c 'sim.ts:2124' CARRIER-100.md` = **0** — không còn trích dẫn lệch
nào trong file.

---

## 5. N4 — C-065 tách rõ 2 mẫu số — ✅ ĐẠT

**File v1.1, dòng 676 (C-065, trường Thành công):** "Tỉ lệ spells/episodes
gần số thật 0,74 (GSR: 105 spells vs 141 episodes; 75% coordinated
(spells); 60% episode mở với 1 presser (episodes — khác mẫu số, chỉ để
tham chiếu))." — đúng chữ QC yêu cầu.

**Đối chiếu GSR:** §4.3 "Coordinated 79/105 (75%)" — số của **spell** ✓;
§4.1 "Số presser lúc mở: 1: 85 (60%)" — số của **episode** ✓. Hai mẫu số
đã tách rõ, không còn đọc sai thành "60% của presser" thuộc spell.

---

## 6. N5 — 3 trích dẫn GSR sửa đúng section — ✅ ĐẠT

- **C-052, dòng 551:** Nguồn ghi "GSR §4.2" ✓ — số cover 57% ở GSR
  §4.2, dòng 112: "Cover sau lưng presser: 80/141 (57%)"; header §4.2 ở
  dòng 106.
- **C-064, dòng 669:** Nguồn ghi "GSR §4.3 (spells) + §5 (G6)" ✓ —
  dữ liệu spell ở §4.3 (header dòng 116); nhãn G6 ở §5, dòng 147, bảng gap:
  "Containment spells / episodes | 105 / 141 = 0,74".
- **C-058, dòng 611:** Nguồn ghi "GSR §4.1 (41%) + §4.4 (14,8%)" ✓ —
  41% ở §4.1, dòng 97: "Vận tốc đóng trung bình: median 0,16 m/s; …
  ÂM trong 58/141 (41%)"; 14,8% ở §4.4 (header dòng 123; bảng gap G5
  "pressDist share @25m | 14,8% | 38%").

Cả 3 section đều đối chiếu đúng vị trí thật trong DIAG-PRESS-GSR.md, không
chỉ đổi theo lời fixer.

---

## 7. N6 — C-042/C-050/C-069/C-073 bỏ cách ghi quá về phase shape — ✅ ĐẠT

Cả 4 item đều viết lại thành "Role mapping theo phase (có sẵn —
`roleInPossession`/`roleOutOfPossession` trong `team-roles.ts`; shape …
chỉ tồn tại ở file 55 + fixture, chưa có dạng hằng số code)":

- **C-042, dòng 458** — shape 3-2-5 ✓
- **C-050, dòng 530** — shape 2-3-5 ✓
- **C-069, dòng 715** — shape 4-4-2 ✓
- **C-073, dòng 757** — "shape theo phase chỉ tồn tại ở file 55 + fixture" ✓

**Đối chiếu code:** `grep '3-2-5|2-2-6|2-3-5|4-4-2' team-roles.ts` = **0 hit**
✓. File chỉ có mapping role theo vị trí×phase (`roleInPossession` dòng 43,
`roleOutOfPossession` dòng 73). Không còn chỗ nào trong 4 item khẳng định
phase shape "có sẵn" trong `team-roles.ts`.

Ghi chú: 2 chỗ còn nhắc "phase shape" — C-028 (dòng 318) và C-046 (dòng
494) — đều là item **NEW** ("NEW: LB-1 width role…", "NEW: RD 3-CB
shape…"), không khẳng định đã có sẵn; QC vòng 1 đã ghi rõ giữ nguyên 2 chỗ
này, fixer không sửa — đúng theo hướng dẫn.

---

## 8. N7 — RECYCLE→PR và CONTAIN→DT ghi rõ là mở rộng — ✅ ĐẠT

- **Ghi chú dưới bảng ma trận, dòng 51–52 (mới thêm):** "> Ghi chú ma trận:
  RECYCLE→PR và CONTAIN→DT là mở rộng ngoài dòng 'Khi nào dùng' của §5.2
  (lấy từ logic mode, chưa có pattern §2 trực tiếp đỡ) — ghi rõ để vòng
  sau khỏi tưởng là trích nguyên văn spec." ✓
- **C-035, dòng 388** (trường Nguồn): "**Mở rộng:** RECYCLE→PR vượt dòng
  'Khi nào dùng' của §5.2 (lấy từ logic mode, chưa có pattern §2 trực
  tiếp đỡ)." ✓
- **C-064, dòng 669** (trường Nguồn): "**Mở rộng:** CONTAIN→DT vượt dòng
  'Khi nào dùng' của §5.2 (bằng chứng contain f300–f310 không được spec
  gắn nhãn phase DT)." ✓

Cả 3 vị trí đều ghi rõ mở rộng + cơ sở, đúng yêu cầu QC.

---

## 9. N8 — "Ngoài phạm vi" liệt kê đủ 11 pattern §2 không có mode — ✅ ĐẠT

**File v1.1, dòng 1044 (bullet mới thêm, cuối file):** "Các pattern §2
không có mode §5.2 tương ứng (B2, C5, F2, D2, D3, D4, PR-2, PR-3, LD-1,
C7, GP-2)" — kèm mô tả + section từng pattern + câu "không có item riêng
theo thiết kế ma trận mode×phase; nếu spec sau này gán mode cho chúng thì
bổ sung."

**Đếm:** đủ **11/11** pattern, không thiếu, không thừa. **Đối chiếu section
với spec §2 (tính lại):** B2 §2.2 (spec dòng 172, §2.2 dòng 165–178) ✓;
C5 §2.3 (dòng 193) ✓; F2 §2.3 (dòng 200) ✓; D2/D3/D4 §2.6 (dòng 252–254)
✓; PR-2/PR-3/LD-1/C7 §2.6 (dòng 256–259) ✓; GP-2 §2.4 (dòng 221, §2.4
dòng 208–228) ✓. Tất cả nhãn section đều đúng vị trí thật trong spec.

---

## 10. Không có thay đổi ngoài ý muốn — ✅ ĐẠT

- **Đúng 100 item:** `grep -c '^### C-'` = 100; script Python xác nhận số
  thứ tự C-001–C-100 đầy đủ, không thiếu, không trùng.
- **Diff với backup** (`diff -u CARRIER-100.md.pre-fix1-bak
  CARRIER-100.md`): 17 hunk, 37 dòng thay đổi, **tất cả** nằm tại các vị
  trí của 9 điểm trên (header v1.1; dòng 13; ghi chú ma trận dòng 51–52;
  C-035; C-042; C-050; C-052; C-053; C-054; C-055; C-058; C-064/C-065;
  C-069; C-073; C-076; footer dòng 1020; bullet N8 dòng 1044). Dòng cũ
  "hiện engine không có cover" đã gỡ; không có hunk nào ngoài phạm vi 9
  điểm. Số dòng 1.041 → 1.044 (+2 ghi chú ma trận, +1 bullet N8) khớp
  báo cáo fix.
- **Q4 ở C-081:** không sửa — đúng theo ghi chú QC vòng 1 (artifact đếm,
  file đúng; Q4 chỉ gắn C-082–C-088). Không tính là finding.
- **Không sửa:** báo cáo QC vòng 1, code engine/viewer (chỉ đọc để đối
  chiếu).

---

## Ghi chú (không phải finding)

- Báo cáo fix ghi "đúng 18 hunk" nhưng `diff -u` cho **17 hunk** — vì 2 cặp
  dòng thay đổi kề nhau gộp thành 1 hunk (C-052: engine mapping + nguồn;
  C-064/C-065: nguồn + tiêu chí thành công). Nội dung thay đổi đầy đủ,
  không thiếu điểm nào — đây chỉ là cách đếm hunk của báo cáo fix, không
  phải lỗi file.
- C-064 vẫn ghi "engine hiện KHÔNG có contain posture (GSR G6…)" — đây là
  khẳng định về **CONTAIN**, không phải cover; đúng theo GSR G6 ("Engine
  THIẾU posture contain") và không thuộc phạm vi B1.

---

## KẾT LUẬN

**PASS.** 9/9 điểm B1 + N1–N8 đã sửa đúng, có bằng chứng đối chiếu từ code
live / GSR / spec. File v1.1 đủ điều kiện coi là final ở tầng nội dung của
vòng này. Không tuyên bố Done/green_bug_free — đó là việc của ba sau QC.
