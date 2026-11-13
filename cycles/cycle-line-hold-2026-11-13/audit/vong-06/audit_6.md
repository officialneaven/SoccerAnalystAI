# Audit vòng 6 — Design line-hold 4-2-3-1, fix round 5 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người audit**: QC độc lập (subagent riêng, không viết design, không viết fix)
- **ref**: `CYCLE-README.md` (REQ-LH-01..LH-07; cổng T1 "independent QC PASS
  (0 Chặn)") + `SHAPE-LINES-4-2-1-3.md` §1–§2 (21-line law + phase
  deformations, READ-ONLY) + `MAU-AUDIT-VONG.md` (template) +
  `engine/src/sim.ts` / `engine/src/gk.ts` (đối chiếu mọi trích dẫn code) +
  instruction mirror 2026-10-16 (C15)
- **Phạm vi**: toàn bộ `DESIGN-LINE-HOLD-4231.md` sửa sau fix round 5 (1815 dòng)
  + `LAP-10X-DESIGN.md` (vòng 23 + chốt sau fix round 5) +
  `audit/vong-04/fixReport_4.md` (ghi chú ERRATA thêm ở cuối file) — verify
  từng claim của fixReport_5, finding by finding (R5-01), kiểm hồi quy
  những gì vòng 1–5 đã thấy đúng, và tìm finding mới trong phần rework
  (§6.1 kind `"ball"` :1457-1501).
- **Vòng trước**: `audit/vong-05/audit_5.md` (FAIL theo bar 0 blocker + 0 major
  + 0 open minor: 3/3 phần còn lại của vòng 3 CLOSED, 6/6 findings vòng 4
  CLOSED, 0 REOPENED, 1 finding mới R5-01 (minor)) +
  `audit/vong-05/fixReport_5.md` (fix round 5, designer).
- **Bar áp cho verdict vòng này (theo task giao)**: PASS = 0 blocker, 0 major,
  AND 0 open minor findings — tức đồng thời thỏa (i) cổng cycle "0 Chặn" và
  (ii) định nghĩa done của instruction (vòng audit cuối 0 finding mở).

## Phương pháp (độc lập, không tin claim của designer hay của fix report)

- Code: đọc trực tiếp bằng `awk` có in số dòng — `sim.ts` (clamp điểm đích
  `:3990-3991`, `flight = null` `:4122`, catch open-play `:4250`,
  `resolvePenaltyFlight` `:4394+`, catch penalty `:4437`,
  `gkCatchSave` `:4863+` + `carrier = gk` `:4867` + bóng về GK `:4869-4870`
  + `receiptX/Y` `:4872-4873`, clamp biên `:3903-3904` → null `:3914`,
  `resolveShotFlight` `:4119+`, `resolvePassFlight` `:3997+`,
  `advanceFlight` `:3883+`, `headingCurr` `:961` / `runStartX` `:967`,
  `anticipationContext` `:1781`, `gkDist` `:4210`, không có lần gán
  `ballX/ballY` nào giữa `:4122` và `:4250`), `gk.ts` (`gkReachM`
  `:50+`, ~1.3–3.9 m, fixture GKs 3.26 m; `beyond = max(0, gkDist −
  reachM)` + saveProb giảm theo `beyond`).
- Grep: mọi chuỗi fixReport_5 claim đã sửa (`head rule nay khớp chúng`,
  `thủ môn bắt gọn`, `R5-01`, `B-18 được đo xong`, `B-18 được`,
  `0 finding mở từ audit vòng 5`, `sim.ts:967`, `CHO MỖI ĐỘI`, `P4b`,
  `g_pull`, `6 tick đầu`, `điểm bóng dừng`, `startLooseBall`).
- Python: parse bảng diện tích §1.3 (10 tam giác duy nhất), parse ma trận
  §3.8 (25 hàng), đếm B-01..B-23 trong §7.1.

## A. Verify fix round 5 — finding R5-01

| ID | Fix claim (fixReport_5) | Verify độc lập | Trạng thái |
|----|------------------------|----------------|------------|
| R5-01 (minor) | CHỌN (A): GK bắt gọn là trường hợp (a) — receiver = GK, điểm = vị trí GK tại tick bắt. (1) Head rule (a) thêm "thủ môn bắt gọn thuộc (a), không thuộc (b)"; head rule (b) thu hẹp thành "không ai nhận (và thủ môn không bắt gọn)". (2) Gloss GK bắt rút khỏi danh sách điểm theo (b), thay bằng ghi chú sửa R5-01 nêu rõ vì sao vị trí cũ sai. (3) Câu cũ "head rule nay khớp chúng" BỎ — ghi rõ là SAI ở đúng trường hợp GK bắt. (4) T2 đọc vị trí GK tại tick bắt (`ballX/ballY` sau `gkCatchSave`, hoặc `gk.receiptX/Y` `:4872-4873`), không đọc `ballX/ballY` tại `flight` → null. (5) Cùng lựa chọn áp cho penalty được GK cứu: cứu bắt gọn → `gkCatchSave` `:4437` thuộc (a); parry → `startLooseBall` (bóng lỏng) thuộc (b), điểm = điểm đích đã clamp đọc tại `flight` → null | **ĐÚNG TOÀN BỘ — kiểm từng điểm bằng đọc trực tiếp code + grep DESIGN §6.1 kind `"ball"` (:1457-1501):** (a) `awk 'NR>=4863 && NR<=4875' sim.ts` → `gkCatchSave`: `carrier = gk` (`:4867`), `ballX = gk.x; ballY = gk.y;` (`:4869-4870`), `gk.receiptX = gk.x; gk.receiptY = gk.y;` (`:4872-4873`) ✓ — GK trở thành carrier mới nên thuộc (a) theo đúng định nghĩa nhánh (a) "có receiver nhận bóng → vị trí receiver tại tick nhận (carrier mới = receiver)"; lựa chọn (A) coherent với code, lựa chọn (B) sẽ mâu thuẫn `carrier = gk` như fix report lập luận ✓. (b) `awk 'NR==3990\|\|NR==3991'` → clamp điểm đích trong `advanceFlight`; `awk 'NR==4122'` → `this.flight = null;` trong `resolveShotFlight` (`:4119+`); `awk 'NR>=4122 && NR<=4250' + /ballX\|ballY/` → 0 lần gán — tại `flight` → null `ballX/ballY` vẫn là điểm đích đã clamp, chưa về vị trí GK ✓; `gkDist` định nghĩa ở `:4210` (`dist(gk.x, gk.y, f.targetX, f.targetY)`), `gk.ts` `beyond = max(0, gkDist − reachM)` + saveProb giảm theo `beyond` nên lệch có thể vượt reach ✓; reach ~1.3–3.9 m, fixture GKs 3.26 m (`gk.ts` comment + `gkReachM` `:50+`) ✓. (c) `awk 'NR==4250'` → `this.gkCatchSave(tick, gk, saveProb);` trong `resolveShotFlight` (open-play) ✓. (d) `awk 'NR==4394'` → `private resolvePenaltyFlight(tick: number, f: Flight)`; `awk 'NR==4437'` → `this.gkCatchSave(tick, gk, f.penaltySaveProb!);` trong nhánh `saved && !parried`; nhánh parry (`:4438-4442`) gọi `startLooseBall(tick, "parried save")` ✓; `resolveShotFlight` gọi `resolvePenaltyFlight` ngay sau `flight = null` (`:4122-4128`) nên penalty đi chung đường `flight` → null ✓. (e) DESIGN :1457-1459: "(a) có receiver nhận bóng → vị trí receiver tại tick nhận (carrier mới = receiver) — thủ môn bắt gọn thuộc (a), không thuộc (b) ... receiver = thủ môn, điểm = vị trí thủ môn tại tick bắt" ✓; :1459-1462: "(b) không ai nhận (và thủ môn không bắt gọn) → vị trí bóng tại THỜI ĐIỂM `flight` → null" ✓; gloss GK bắt không còn trong danh sách điểm theo (b) — `grep -n "thủ môn bắt gọn" DESIGN` → đúng 2 hit (:1457, :1475), cả hai trong đoạn sửa R5-01, không còn gloss live nào ✓; ghi chú sửa :1475-1484 nêu đúng cơ chế sai (`:4122` ball vẫn là điểm đích đã clamp `:3990-3991`, GK cách `gkDist`, bóng chỉ về vị trí GK sau đó trong `gkCatchSave` `:4869-4870` + `carrier = gk`) ✓; câu "head rule nay khớp chúng" — `grep` → chỉ còn 1 hit (:1483) là câu trích lịch sử trong chính ghi chú sửa, ghi rõ là bản cũ SAI — không còn câu khẳng định live nào ✓; T2 read rule :1496-1500: "TRỪ trường hợp GK bắt gọn (kể cả penalty): đọc vị trí thủ môn tại tick bắt (`ballX/ballY` sau `gkCatchSave`, hoặc `gk.receiptX/Y` — `sim.ts:4872-4873`), không đọc `ballX/ballY` tại thời điểm `flight` → null" ✓; penalty :1486-1491: "cứu bắt gọn thì gọi `gkCatchSave` (`:4437`) nên thuộc (a), điểm = vị trí thủ môn tại tick bắt; penalty bị parry thì `startLooseBall` (bóng lỏng) nên thuộc (b), điểm = điểm đích đã clamp đọc tại `flight` → null" ✓; câu kết :1500-1501 "GK bắt gọn thuộc (a), các trường hợp còn lại không ai nhận thuộc (b)" ✓. Không có số mới trong rework — mọi số trong :1457-1501 đều là trích dẫn code đã có (`:3990-3991`, `:4122`, `:4250` ngầm, `:4394`, `:4437`, `:4869-4873`, `:3903-3904`, `:5012-5013`, (55, 34) từ R4-03). | **CLOSED** |

**Tổng kết phần A: 1/1 finding vòng 5 CLOSED (R5-01), 0 REOPENED.**

## B. Verify errata fixReport_4 (không phải finding của design)

| Hạng mục | Fix claim | Verify độc lập | Trạng thái |
|----------|-----------|----------------|------------|
| Errata R4-06 (audit_5 §E) | Dòng verify R4-06 của fixReport_4 ghi số chưa chính xác: cụm "B-18 được đo xong" bị ngắt dòng DESIGN :337–:338 nên grep nguyên cụm cho 0 hit tổng cộng, không phải "0 + 1 hit ở :338"; đã thêm ghi chú ERRATA có ngày ở cuối `audit/vong-04/fixReport_4.md`, KHÔNG sửa lặng nội dung cũ; kết luận thực chất của R4-06 vẫn đúng | **ĐÚNG.** `grep -c "B-18 được đo xong" DESIGN` → 0 ✓; `grep -n "B-18 được" DESIGN` → :333 và :337 ✓ (khớp đúng claim errata); đọc trực tiếp DESIGN :331-340: :333 "khi B-14 VÀ B-18 được đo" (ngắt dòng, :334 "xong"), :337-338 "bản cũ chỉ ghi \"khi B-18 được / đo xong\"" — cụm bị ngắt dòng đúng như errata mô tả ✓; ghi chú ERRATA có mặt ở cuối fixReport_4, ghi rõ ngày 13/11/2026 + fix round 5 + "KHÔNG sửa nội dung cũ ở trên", nội dung cũ phía trên không đổi ✓; kết luận thực chất R4-06 vẫn đứng: §2A.1 :331-340 ghi "khi B-14 VÀ B-18 được đo xong" + "không còn bậc tự do nào ... ngoài v_exp (B-14) và chính ba ngưỡng B-18", và `grep` cụm cũ cho 0 hit khẳng định live ✓ | **ĐÃ XÁC NHẬN** |

## C. Findings mới (rework vòng 5 đưa vào hoặc vòng 1–5 bỏ sót)

| ID | Mô tả | ref yêu cầu | Thực tế | Mức độ | Bằng chứng |
|----|-------|-------------|---------|--------|------------|
| — | **0 finding mới.** Rework vòng 5 chỉ chạm §6.1 kind `"ball"` (:1457-1501) + LAP vòng 23 + errata fixReport_4. Đã quét toàn bộ đoạn sửa: (i) không còn gloss nào đặt GK bắt dưới (b) — `grep "thủ môn bắt gọn"` chỉ 2 hit trong đoạn R5-01, `grep "bắt gọn\|GK bắt\|vị trí thủ môn"` không còn hit nào ngoài đoạn đó; (ii) không còn câu khẳng định live nào "head rule nay khớp chúng" — 1 hit duy nhất :1483 trong ghi chú sửa, ghi rõ SAI; (iii) các trường hợp kind `"ball"` khác không đổi (ra ngoài clamp `:3903-3904` → null `:3914`; vào lưới clamp `:3990-3991` → null `:4122`; bóng lỏng/parry/block = vị trí dừng tại `flight` → null — parry open-play `:4265` và parry penalty `:4441` đều gọi `startLooseBall`, khớp phân loại (b)); (iv) không số bịa mới trong đoạn sửa; (v) LAP vòng 23 + chốt sau fix round 5 không chứa claim "0 finding mở" về audit vòng 5 — xem §D. | — | — | — | — |

**Tổng findings mới: 0 (0 blocker, 0 major, 0 minor).**

## D. Kiểm hồi quy (những gì vòng 1–5 đã thấy đúng — kiểm lại sau rework)

- **Triangle (topo + hình học):** parse bảng diện tích §1.3 bằng Python:
  **10 tam giác duy nhất**, diện tích khớp audit vòng 5 (152/116/228/165/
  165/297/143/467/453/0), nhỏ nhất > 0 là 116; defect LDM—RDM—CAM = 0
  vẫn ghi rõ, không bị sửa lặng. ✓ Không vỡ.
- **Ma trận §3.8:** parse riêng section §3.8 → **25 hàng dữ liệu** (21 thường
  trực + 2 phase + 2 mirror), không đổi so với vòng 5. ✓ Không vỡ.
- **§1.2 graph:** 21 line duy nhất, khớp spec §1 (19 + LDM—LW/RDM—RW);
  đối chiếu lại `SHAPE-LINES-4-2-1-3.md` §1–§2: luật 21 line + biến dạng
  phase của design vẫn là chuyển nguyên topology từ spec, chỉ đổi nhãn
  slot cho 4-2-3-1. ✓ Không vỡ.
- **§2A model / P1 reuse:** rework vòng 5 không chạm §2A.0–§2A.6
  (:246-456); `anticipationContext` `:1781` ✓ (3 hit trong DESIGN;
  `awk NR==1781 sim.ts` → đúng field `private anticipationContext...`;
  `:1779` chỉ còn 1 hit là câu ghi chú bản cũ trong §10 như audit vòng 5).
  ✓ Không vỡ.
- **Trích dẫn code (re-verify bằng đọc trực tiếp):** `headingCurr`
  `:961` ✓ (`awk` → `p.headingCurr = Math.atan2(ry, rx);`, `:967` là
  `p.runStartX = p.x;`); `grep -c "sim.ts:967" DESIGN` → 0 ✓;
  `PITCH_LENGTH/WIDTH` `:165-166` ✓; `anchorFor` `:230` ✓; `carrier`
  `:502` ✓; seed set `measure-goals-seeds.ts:12` đúng
  `[42, 1, 2, 3, 4, 5, 6, 7, 8, 9]` ✓ khớp §6.4 mục 6;
  `defPhaseClock` vẫn 8 occurrence trong DESIGN ✓; `RUN_CAP_M1_M/M2_M`
  10 m / 3 m (`offball.ts:14-15`) ✓ (không đổi từ vòng 5);
  `grep "6 tick đầu"` → 0 ✓; `grep "điểm bóng dừng"` → 1 hit duy nhất
  là câu meta "không còn 'điểm bóng dừng' mơ hồ" (:1501) ✓;
  `grep "CHO MỖI ĐỘI"` → 1 (§6.4 mục 4) ✓; §6.4 đủ mục 1–9, mục 9 ở
  :1710 (dời từ :1688 do fix round 5 thêm 22 dòng, nội dung không đổi)
  ✓; `grep -c "P4b"` → 10 ✓; `grep -c "g_pull"` → 2 ✓.
- **BLANK discipline:** B-01..B-23 đủ mặt trong §7.1 (23 ID, parse bằng
  máy). Quét số mới trong phần rework: 0 số đo bịa thêm — mọi số trong
  :1457-1501 đều là trích dẫn code đã có (xem §A). B-16 giữ BLANK ✓;
  B-21 (`g_pull`), B-22 (channel bounds), B-23 (deviation band) còn
  nguyên ✓.
- **§5.7-P4/P4b/P5 + §6.4 mục 9:** rework vòng 5 không chạm; P4b vẫn
  tách riêng, không đếm vào P4. ✓ Không vỡ.
- **LAP-10X (bài học R3-10):** vòng 23 có làm/found/sửa/còn lại, đúng nội
  dung fix round 5; chốt sau fix round 5 KHÔNG ghi claim "0 finding mở
  từ audit vòng 5" — `grep "0 finding mở từ audit vòng 5"` → 0 hit ở cả
  DESIGN và LAP ✓; chỉ ghi "CHỜ QC độc lập vòng 6 verify; designer không
  tự tuyên bố findings đã đóng" ✓. Các claim "0 finding mở" còn lại trong
  LAP đều là câu trích lịch sử trong các ghi chú sửa vòng 13/14–16/19
  (ghi rõ là SAI) hoặc dòng "Còn lại" của vòng 16 đã được audit vòng 3
  bác — không có claim khẳng định mới nào. ✓
- **Q-01..Q-06 / F-02 gốc:** không bị rework chạm tới; defect LDM—RDM ở
  anchor nghỉ vẫn mở theo thẩm quyền tactics/Danny như audit vòng 5 §E. ✓

## E. Ghi chú cho vòng sau (không phải finding của design — coordinator/parent sở hữu)

- **CYCLE-README.md chưa đồng bộ REQ mới** (đã nêu ở fixReport_1/2/3/4/5 +
  audit vòng 4 §E + audit vòng 5 §E; designer không tự sửa — đúng thẩm
  quyền): hàng T1 liệt kê LH-01/05/06 nhưng chưa có LH-07; hàng T3 liệt
  kê LH-02/04/05 nhưng chưa có LH-06 và LH-07. Coordinator cập nhật trước
  khi trình Danny.
- **F-02 (phần gốc — defect hình học ở anchor nghỉ):** tam giác duy nhất của
  LDM—RDM (LDM—RDM—CAM) vẫn suy biến diện tích 0 ở trạng thái nghỉ. Việc
  loại bỏ hẳn defect vẫn thuộc tactics chat / Danny, không phải của design
  này.
- **Lưu ý số dòng dịch chuyển:** fix round 5 thêm 22 dòng (1793 → 1815)
  nên các trích dẫn DESIGN theo số dòng tuyệt đối của audit vòng 5 đã
  dời tương ứng (vd §6.4 mục 9 :1688 → :1710; kind `"ball"` :1458 →
  :1457). QC vòng sau dùng số dòng hiện tại, không dùng số audit cũ.
- **Cổng áp dụng cho verdict:** task giao vòng này chốt bar PASS = 0 blocker,
  0 major, AND 0 open minor (đồng thời cổng cycle "0 Chặn" + định nghĩa
  done của instruction). Verdict dưới đây áp đúng bar đó.

## Kết luận vòng

- **Kết quả**: **PASS** (theo bar 0 blocker + 0 major + 0 open minor)
- **Findings mở**: **0** (0 blocker, 0 major, 0 minor)
  - Đã đóng trong vòng này: 1/1 finding vòng 5 (R5-01, minor), 0 REOPENED.
  - Errata fixReport_4 (R4-06) đã xác nhận: ghi chú ERRATA có mặt, số
    verify đã hiệu đính đúng (`grep -c "B-18 được đo xong"` → 0,
    `grep -n "B-18 được"` → :333 và :337), kết luận thực chất R4-06 vẫn
    đúng.
  - Mới trong vòng này: **0 finding mới**.
  - Hồi quy: không vỡ (triangle 10 tam giác, matrix 25 hàng, B-01..B-23,
    seed set, `defPhaseClock` 8, `:1781`, `:961`, P4b 10, §6.4 mục 9 —
    xem §D).
- **T1 có đóng không? CÓ — đóng theo CẢ HAI bar.** (i) Theo cổng cycle
  "independent QC PASS (0 Chặn)": đạt (0 blocker). (ii) Theo định nghĩa
  done của instruction (vòng audit cuối 0 finding mở): đạt — vòng audit
  cuối (vòng 6) có **0 finding mở** ở mọi mức độ. Design `DESIGN-LINE-HOLD-4231.md`
  đạt `green_bug_free` cho phạm vi T1 theo đúng bar đã chốt; T1 đóng,
  cycle tiến sang T2 implementation. Các mục CHỜ ngoài phạm vi T1
  (Q-01..Q-06, B-01..B-23, F-02 gốc thuộc tactics/Danny, đồng bộ
  CYCLE-README LH-06/07) vẫn mở theo thẩm quyền tương ứng, không phải
  finding của design này.
- **Ghi chú cho vòng sau**: T2 implementation theo `DESIGN-LINE-HOLD-4231.md`
  §6 (đặc biệt lưu ý read rule kind `"ball"` cho GK bắt gọn: đọc vị trí
  GK tại tick bắt qua `gkCatchSave` / `gk.receiptX/Y`, không đọc
  `ballX/ballY` tại `flight` → null; penalty cứu bắt gọn thuộc (a),
  parry thuộc (b)).
