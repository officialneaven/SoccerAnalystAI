# QC độc lập vòng 5 — Mapping Blueprint ChatGPT × Engine Sakura (QC-MAPPING-5)

- **Đối tượng kiểm (HẸP NHẤT — chỉ 1 fix theo QC-MAPPING-4.md):**
  `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md` bản ĐÃ SỬA theo
  QC-4 — finding duy nhất F-R7 (Khuyến nghị, polish câu Ghi chú B24).
  Không QC lại B1–B23 / §8 toàn bộ (đã PASS ở QC-2/QC-3/QC-4).
- **QC:** subagent độc lập, verify-only, **không sửa bất kỳ file nào**
  (chỉ ghi file QC này).
- **Ngày:** 2026-11-08 (~02:05 +07). **Chuẩn đối chiếu:** đọc trực tiếp
  `MAPPING.md` + code thật tại `engine/src/` + `engine/test/`,
  working tree lúc QC-5.
- **md5 lúc QC-5:** `sim.ts` `a3c0faf3f45339f656311a645419d3a3`,
  `pass.ts` `cdc8186cb1447c8ecf10c2709905f153` — **khớp header mapping
  và khớp md5 lúc QC-3/QC-4**, working tree không đổi kể từ QC-3.
  Mọi trích dẫn dưới đây là số đo của QC-5, không copy từ mapping
  hay QC-4.
- **VERDICT CHUNG: ✅ PASS (hẹp — 1 fix)** — fix F-R7 đã sửa ĐÚNG
  theo đúng câu QC-4 khuyến nghị, đối chiếu được bằng đọc trực tiếp.
  Không có finding Chặn hay Cần sửa mới. Có 1 Khuyến nghị mới (F-R8,
  polish, không chặn). Không tuyên bố `green_bug_free` (đó là cổng
  của parent/ba).

## 1. Bảng kiểm fix QC-4

### Khuyến nghị

| Mã | Kết quả | Bằng chứng của QC-5 (tự đo) |
|---|---|---|
| F-R7 | ✅ ĐÃ SỬA ĐÚNG | Dòng Ghi chú B24 nay viết đúng câu QC-4 khuyến nghị: "**Ghi chú:** REFACTOR = thêm state hash + **mở rộng test determinism same-seed lên full 90 phút** + debug tooling tối thiểu." (`MAPPING.md:406-407`, QC-5 đọc trực tiếp). Câu cũ "thêm state hash + test determinism cùng seed" **không còn**: grep toàn file `test determinism cùng seed` = 0 hit. Mục **Thiếu** ngay trên vẫn ghi đúng: test determinism same-seed **ĐÃ CÓ** (`sim.test.ts:35-42`, "same seed + config + version gives identical event trace", 2 run seed 123, deepEqual events + snapshots + score) — nhưng chỉ chạy **180 s / 5.400 tick (3 phút), chưa phải full 90 phút** (dòng 399-402). QC-5 đối chiếu code thật: test mở ở `sim.test.ts:35`, đóng ở `:42`; test `sim.test.ts:28` "quick match is 180s at 30Hz = 5400 ticks" assert `totalTicks` = 5400 — khớp. Không còn chỗ nào trong B24 gợi ý test same-seed chưa tồn tại (xem §3 quét B24). Verdict B24 **REFACTOR** giữ nguyên (header dòng 384). §4 hàng B24 (dòng 441) và §8.4 hàng #12 (dòng 592) vốn đã ghi đúng từ fix F-N7 ở QC-4, không cần đổi theo F-R7 — cả hai vẫn khớp câu ghi chú mới (đều nói "test determinism full 90 phút" là gap, test same-seed 180 s đã có). |

## 2. Đếm lại verdict (đếm tay từ 24 header `### B…`, lấy token verdict sau dấu `→` — không đếm substring trong ngoặc)

- **KEEP 5:** B1, B2, B8, B19, B21.
- **REFACTOR 15:** B4, B5, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B22, B23, B24.
- **REPLACE 0.**
- **MISSING 4:** B3, B6, B7, B20.
- **BLANK 0.**
- **Tổng 24.** ✅ Khớp bảng tổng hợp của mapping (5/15/0/4/0 = 24,
  dòng 414–420), khớp §8.1, khớp changelog điền B22–B24
  ("Tổng số mới: KEEP 5 / REFACTOR 15 / REPLACE 0 / MISSING 4 /
  BLANK 0 = 24", dòng 709). Fix F-R7 chỉ đổi 1 câu trong B24, không
  header verdict nào đổi so với QC-4.
- Lưu ý phương pháp (giữ từ QC-3/QC-4): grep thô `KEEP`/`REPLACE`
  trên header sẽ đếm thừa (B10 chứa "(đổi từ KEEP…)", B4 chứa
  "(hạ từ REPLACE…)") — đếm đúng phải lấy token verdict sau `→`.

## 3. Quét tàn dư trong B24 (phạm vi hẹp: chỉ câu chữ gợi ý test same-seed chưa có)

Grep trong riêng mục B24 (dòng 384–408), mọi lần xuất hiện
"determinism"/"cùng seed"/"không có":

- Dòng 387 (Spec): "test cùng seed → cùng kết quả" — **trích yêu cầu
  §18 của blueprint**, không phải khẳng định về hiện trạng engine.
- Dòng 397–398 (Thiếu): "không kiểm được 'cùng seed → cùng kết quả'
  bằng máy **ở mức hash**" — được giới hạn rõ "ở mức hash" (state
  hash grep = 0), không phủ nhận test same-seed đã có.
- Dòng 399–402 (Thiếu): "test determinism same-seed **ĐÃ CÓ**" + giới
  hạn 180 s / 5.400 tick — đúng, đã đối chiếu code (§1).
- Dòng 406–407 (Ghi chú): câu đã sửa theo F-R7 — đúng.
- Dòng 405: "không có tooling debug (step-through, state inspector)"
  — gap khác (debug tooling), không liên quan test same-seed.
- Cụm "không có test determinism" như khẳng định hiện tại: **không
  còn trong B24**. Lần duy nhất toàn file còn cụm này là dòng 716
  (changelog QC-3, trong ngoặc kép mô tả khẳng định sai đã bỏ) — ghi
  chú lịch sử, đúng (QC-4 đã ghi nhận).

## 4. Findings mới (tiếp nối QC-4: F-R8…)

### Khuyến nghị

| Mã | Mô tả | Bằng chứng | Ghi chú |
|---|---|---|---|
| F-R8 (mới) | Fix F-R7 (1 câu trong B24) **không có mục changelog** ghi lại. File kết thúc ở changelog QC-3, dòng cuối "Chờ QC-4 hẹp verify 4 fix trên" (dòng 727); grep `QC-4` toàn file chỉ còn 1 hit (dòng 727), grep `F-R7` = 0 hit — không có mục "Changelog sửa theo QC-4" nào. | `MAPPING.md:727` + grep `QC-4`/`F-R7` (QC-5 đo trực tiếp). | Các vòng trước đều ghi changelog cho fix của vòng đó (QC-1→QC-3). Thêm 1–2 dòng changelog QC-4 ghi "F-R7: câu ghi chú B24 'test determinism cùng seed' → 'mở rộng test determinism same-seed lên full 90 phút'" để lần sau truy vết được vòng sửa. Polish, không chặn, không đổi nội dung mapping. |

Không có finding Chặn hay Cần sửa mới. Không phát hiện lỗi số dòng mới
nào trong các trích dẫn đã kiểm (mọi số dòng QC-5 đo lại đều khớp
mapping; md5 `sim.ts`/`pass.ts` lúc QC-5 khớp md5 mapping ghi và khớp
md5 lúc QC-3/QC-4).

## Kết luận

- **1/1 fix QC-4 đã sửa đúng** (F-R7, Khuyến nghị), có bằng chứng đọc
  trực tiếp do QC-5 tự đo, kèm đối chiếu code thật (`sim.test.ts:35-42`
  test same-seed có thật, chạy 180 s / 5.400 tick).
- **F-R7 ✅ PASS:** câu Ghi chú B24 nay là "mở rộng test determinism
  same-seed lên full 90 phút" (dòng 406–407), đúng từng chữ theo khuyến
  nghị QC-4; câu cũ gợi nhầm đã biến mất toàn file; mục Thiếu vẫn ghi
  đúng test ĐÃ CÓ + giới hạn 180 s; không còn chỗ nào trong B24 gợi ý
  test same-seed chưa tồn tại.
- **Đếm verdict ✅ PASS:** 5/15/0/4/0 = 24, khớp bảng tổng hợp + §8.1
  + changelog; fix không làm lệch tổng số.
- **md5 ✅ PASS:** `sim.ts` `a3c0faf3…` / `pass.ts` `cdc8186c…` khớp
  header mapping và khớp QC-3/QC-4 — working tree không đổi.
- **Verdict chung: ✅ PASS (hẹp — 1 fix).** Mapping đủ điều kiện để
  parent/ba dùng §4 chốt hàng theo phạm vi QC-3/QC-4/QC-5 (B22–B24 + §8).
  Việc còn mở (không chặn): F-R8 — thêm mục changelog QC-4 ghi lại
  fix F-R7 (1–2 dòng).
