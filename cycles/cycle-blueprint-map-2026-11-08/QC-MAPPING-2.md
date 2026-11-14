# QC độc lập vòng 2 — Mapping Blueprint ChatGPT × Engine Sakura (QC-MAPPING-2)

- **Đối tượng kiểm:** `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md`
  (bản ĐÃ SỬA theo QC-1) + `QC-MAPPING-1.md` (danh sách findings phải kiểm lại).
- **QC:** subagent độc lập, verify-only, hẹp — không sửa file nào.
- **Ngày:** 2026-11-08 (~01:50 +07). **Chuẩn đối chiếu:** code thật tại
  `engine/src/` (working tree lúc QC-2) + backup L5c tại
  `cycles/cycle-l8-accel-ramp-2026-11-07/backups-l8/` + hàng đợi
  `cycles/FC27-MECHANISMS-QUEUE.md`.
- **VERDICT CHUNG: ✅ PASS** — cả 14 finding QC-1 (F-C1–F-C5, F-N1–F-N6,
  F-R1–F-R3) đều đã sửa ĐÚNG, đối chiếu được bằng code thật. Không có
  finding Chặn mới. Không tuyên bố `green_bug_free` (đó là cổng của
  parent/ba sau khi chốt §4).
- **Lưu ý về số dòng:** L8 vẫn đang sửa `sim.ts`/`pass.ts`, nhưng md5 lúc
  QC-2 khớp đúng md5 mapping ghi ở header (`sim.ts` `a3c0faf3…`,
  `pass.ts` `cdc8186c…`) — số dòng trích trong mapping vẫn khớp working
  tree tại thời điểm kiểm này. Mọi trích dẫn dưới đây là số đo của QC-2,
  không copy từ mapping hay QC-1.

## 1. Bảng kiểm từng finding QC-1

### Chặn

| Mã | Kết quả | Bằng chứng của QC-2 (tự đo) |
|---|---|---|
| F-C1 | ✅ ĐÃ SỬA ĐÚNG | B4 nay là **REFACTOR** (header `### B4 … → REFACTOR (hạ từ REPLACE sau QC-1, F-C1)`). Code thật: comment "replacing the top-3 weighted pick" `sim.ts:2365–2366`; vòng lặp toàn bộ `mates` + argmax `bestScore` `sim.ts:2399` và `sim.ts:2524–2525`; `scorePassTarget` `pass.ts:376`. Roll-gate liên-option mô tả đúng: sút 4% (`sim.ts:2236–2244` vùng; `chance(0.04)` — xem chi tiết ở dòng 2244), dribble-only 35% (`sim.ts:2359`), tempo-skip `sim.ts:2203–2205`, `decide` `sim.ts:2188` mỗi 90 tick (`sim.ts:2179–2181`). Top 5 #4 cũng đã sửa lý do ("thay roll-gate liên-option bằng so sánh utility; scoring pass-target đã có sẵn"). |
| F-C2 | ✅ ĐÃ SỬA ĐÚNG | B5 + §4 nay ghi game-state = **L10**; §4 có thêm hàng **L9 Inspire** ("đã có — bị v1 làm rơi"). Đối chiếu queue: phụ lục lineage `FC27-MECHANISMS-QUEUE.md:78–79` ghi L9 = Inspire, L10 = game-state machine 2 lớp — khớp mapping đã sửa. |
| F-C3 | ✅ ĐÃ SỬA ĐÚNG | §4: B3/B4/B20 đều là **"Mới — chưa đánh số"** với tên làm việc PERCEPTION / UTILITY-DECISION / BACKTEST-HARNESS, ghi rõ lý do chưa đánh số là bucket L11+ đã có trong queue. Không còn chỗ nào gán số L11/L12/L13 cho mục mới (xem §5 quét tàn dư). |
| F-C4 | ✅ ĐÃ SỬA ĐÚNG | B17 nay ghi FK **CÓ wall**, trích đúng: `wallCands` `sim.ts:3516`, wall check khi bóng qua 9,15 m `sim.ts:2971–2973`, wall hold override `sim.ts:763–764`. Gap còn lại ghi đúng: không GK set cho FK (`takeFreeKick` `sim.ts:3489` không đặt vị trí GK). Wall đã có từ L5c: backup L5c có `takeFreeKick` dựng wall (QC-1 đã xác minh `sim.ts:3175–3230` L5c). |
| F-C5 | ✅ ĐÃ SỬA ĐÚNG | B12 liệt kê đủ 4 thang, khớp code thật: box `shotXg: q * 0.045` `sim.ts:2289` (comment Stage H `sim.ts:2276` "0.22 -> 0.045"); long shot `q * 0.1` `sim.ts:2333`; FK `fkXg = q * 0.10` `sim.ts:3507`; header `qHeader * 0.22` `sim.ts:3676`. |

### Cần sửa

| Mã | Kết quả | Bằng chứng của QC-2 (tự đo) |
|---|---|---|
| F-N1 | ✅ ĐÃ SỬA ĐÚNG | `ls engine/test/*.test.ts \| wc -l` = **25**. B20/B21 ghi 25; liệt kê tay 25 tên trong B21, đối chiếu bằng script với disk: missing = [], extra = [] (đủ cả 5 tên QC-1 ghi thiếu: `sim`, `stats-pipeline`, `team-roles`, `throwin`, `timeline-export`). |
| F-N2 | ✅ ĐÃ SỬA ĐÚNG | Header mapping ghi chuẩn trích dẫn = working tree lúc mapping + md5 `sim.ts` `a3c0faf3…`, `pass.ts` `cdc8186c…` — QC-2 đo lại khớp đúng (`a3c0faf3f45339f656311a645419d3a3`, `cdc8186cb1447c8ecf10c2709905f153`). Các file khác giữ md5 L5c: QC-2 đo `offball.ts` `20d90a4b…` và `throwin.ts` `3bf96fbb…` khớp cả working tree lẫn backup L5c. B16 ghi rõ L8-only: `accelTau` `pass.ts:65`, `rampedAvgSpeed` `pass.ts:80`, `resetL8State` `sim.ts:739`, `vCurr`/`headingCurr` `sim.ts:291–293` — đều có thật ở working tree, không có ở L5c (QC-1 đã xác minh vắng mặt ở L5c). |
| F-N3 | ✅ ĐÃ SỬA ĐÚNG | B18 trích penalty 25% đúng `sim.ts:2126`: `if (distToOwnGoal < 18 && this.rng.chance(0.25)) { this.takePenalty(...) }`. `sim.ts:3267` nay chỉ được nhắc đúng vai trò comment đầu hàm `takePenalty` về "handball-style". |
| F-N4 | ✅ ĐÃ SỬA ĐÚNG | B10 nay là **REFACTOR (nhỏ; đổi từ KEEP sau QC-1, F-N4)**, lý do ghi đúng: comment `pass.ts:403–406` "the sim has no body-orientation state, so facing is NOT modelled"; `timeline-export.ts:33` "no head-scan, no side/back-receive". Tổng số đã cập nhật theo (xem §4). |
| F-N5 | ✅ ĐÃ SỬA ĐÚNG | B5 ghi **9 role**. `team-roles.ts:22–31` liệt kê đủ 9: Goalkeeper, BuildUp, Progress, Attack, Press, HoldLine, Cover, Guard, Mark. |
| F-N6 | ✅ ĐÃ SỬA ĐÚNG | B3 sửa đủ câu grep: `vision` ở `types.ts:8`, `sim.ts:2677`, `stat-provenance.ts:39` (cộng `atomic.ts:145,250` đã có từ v1 — QC-2 đo lại cả hai đều trúng); `head-scan` ở `timeline-export.ts:33,557` (dòng 33 "no head-scan…", dòng 557 "no GK-dive/head-scan clip is claimed") — khớp. Kết luận MISSING không đổi. |

### Khuyến nghị

| Mã | Kết quả | Bằng chứng của QC-2 (tự đo) |
|---|---|---|
| F-R1 | ✅ ĐÃ SỬA ĐÚNG | B9 dùng baseline **102,7/trận (L5c A/B 3 seed, QC-DRAFT-L8-1.md:14)** làm số hiện hành; 131,7 ghi rõ là số trong queue §2.6, "baseline khác không rõ thời điểm đo". |
| F-R2 | ✅ ĐÃ SỬA ĐÚNG | B11 trích tốc độ rê `sim.ts:8` kèm "(header — chưa đối chiếu code)". QC-2 đo: `sim.ts:8` đúng là "dribble speed ~3 m/s (was ~8 m/s)". |
| F-R3 | ✅ ĐÃ SỬA ĐÚNG | Ghi chú GSR có ở § "Trạng thái engine lúc mapping": các số video thật "lấy theo queue/brain, **chưa re-QC từ dữ liệu SoccerTrack thô** — ghi nhận là giới hạn truy vết, không phải lỗi". |

## 2. Đếm lại verdict (đếm tay từ header `### B…`)

Đếm từ 22 header `### B…` trong MAPPING.md (B22/B23/B24 gộp 1 header):

- **KEEP 5:** B1, B2, B8, B19, B21.
- **REFACTOR 12:** B4, B5, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18.
- **REPLACE 0.**
- **MISSING 4:** B3, B6, B7, B20.
- **BLANK 3:** B22, B23, B24.
- **Tổng 24.** ✅ Khớp bảng tổng hợp của mapping (5/12/0/4/3 = 24).
  Thay đổi so với QC-1 (6/10/1/4/3) đúng bằng 2 lần đổi verdict đã ghi:
  B4 REPLACE → REFACTOR (F-C1), B10 KEEP → REFACTOR (F-N4).

## 3. Quét tàn dư

Grep toàn file MAPPING.md:

- **game-state = L9:** không còn. Mọi lần xuất hiện "L9" đều là (a) ghi chú
  lịch sử "bản v1 ghi sai L9" (B5, §4, changelog), (b) hàng Inspire L9
  đúng slot, hoặc (c) trích mâu thuẫn của file queue (xem F-R4 mới).
- **Đánh số mục mới L11/L12/L13:** không còn. Các lần xuất hiện "L11+"
  chỉ là tên bucket trong queue (B3/B4/B20 §4 + changelog F-C3) — đúng
  theo tên trong queue (`FC27-MECHANISMS-QUEUE.md:80`).
- **"19 file test":** không còn (B20/B21 đều ghi 25).
- **"8 role":** không còn; lần duy nhất xuất hiện là trong ngoặc
  "(QC-1 F-N5: bản v1 ghi sai "8 role")" — ghi chú lịch sử, đúng.
- **"FK không wall":** không còn như khẳng định hiện tại; các lần xuất
  hiện đều là ghi chú lịch sử "bản v1 ghi sai…" (B17, changelog F-C4)
  hoặc ghi chú ngoài phạm vi về queue §2.11 — đúng.
- **"xG q×0,22 cho mọi loại":** không còn như khẳng định; chỉ xuất hiện
  trong ghi chú lịch sử ở B12 ("bản v1 ghi sai "q × 0,22" cho mọi loại").

## 4. Changelog cuối file

Changelog có **đủ 14 mục**, đếm tay: F-C1, F-C2, F-C3, F-C4, F-C5,
F-N1, F-N2, F-N3, F-N4, F-N5, F-N6, F-R1, F-R2, F-R3 — mỗi mục mô tả
đúng nội dung fix và khớp với thay đổi thực trong thân file (đã kiểm
từng mục ở §1). Dòng tổng số cuối changelog (KEEP 5 / REFACTOR 12 /
REPLACE 0 / MISSING 4 / BLANK 3 = 24) khớp đếm tay ở §2.

## 5. Findings mới

### Khuyến nghị

| Mã | Mô tả | Bằng chứng | Ghi chú |
|---|---|---|---|
| F-R4 (mới) | Mâu thuẫn nội bộ file queue CHƯA được sửa (ngoài phạm vi mapping, mapping đã ghi chú đúng): bảng Top-5 của queue vẫn ghi game-state = L9, mâu thuẫn phụ lục lineage của chính file đó (L9 = Inspire, L10 = game-state). | `FC27-MECHANISMS-QUEUE.md:22` ("L9 \| #5: game-state machine 2 lớp") vs `:78–79` ("L9 \| Inspire", "L10 \| Game-state machine 2 lớp"). Mapping đã ghi chú mâu thuẫn này ở B5 và §4 — không phải lỗi của mapping. | Parent sửa file queue (dòng 22: L9 → L10) để lần sau không copy lại sai như F-C2. Không chặn việc chốt §4 từ mapping này. |

Không có finding Chặn hay Cần sửa mới. Không phát hiện lỗi số dòng mới
nào trong các trích dẫn đã kiểm (mọi số dòng QC-2 đo lại đều khớp
mapping; md5 `sim.ts`/`pass.ts` lúc QC-2 khớp md5 mapping ghi).

## Kết luận

- **14/14 finding QC-1 đã sửa đúng** (5 Chặn, 6 Cần sửa, 3 Khuyến nghị),
  đều có bằng chứng code thật do QC-2 tự đo.
- **Đếm verdict PASS:** 5/12/0/4/3 = 24, khớp bảng tổng hợp.
- **Quét tàn dư PASS:** không còn khẳng định sai nào thuộc F-C1–F-C5 /
  F-N1–F-N6 ngoài ghi chú lịch sử.
- **Changelog PASS:** đủ 14 mục.
- **Verdict chung: ✅ PASS.** Mapping đủ điều kiện để parent/ba dùng §4
  xếp hàng (PERCEPTION / UTILITY-DECISION / BACKTEST-HARNESS chưa đánh
  số, chờ tách bucket L11+; game-state = L10; Inspire = L9).
- **Việc còn mở (không chặn):** F-R4 — sửa dòng 22 file queue
  (game-state L9 → L10) để khử mâu thuẫn nội bộ; và các mục BLANK §8
  chờ toàn văn `chatgpt-blueprint-2d-full.md` (đã nằm trong đề xuất của
  mapping, không phải finding mới).
