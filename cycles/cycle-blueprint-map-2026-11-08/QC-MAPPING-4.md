# QC độc lập vòng 4 — Mapping Blueprint ChatGPT × Engine Sakura (QC-MAPPING-4)

- **Đối tượng kiểm (HẸP — chỉ 4 fix theo QC-MAPPING-3.md):** `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md`
  bản ĐÃ SỬA theo QC-3 — 4 findings F-N7, F-N8, F-R5, F-R6. Không QC lại
  B1–B23 / §8 toàn bộ (đã PASS ở QC-2/QC-3).
- **QC:** subagent độc lập, verify-only, **không sửa bất kỳ file nào**
  (chỉ ghi file QC này).
- **Ngày:** 2026-11-08 (~02:05 +07). **Chuẩn đối chiếu:** code thật tại
  `engine/src/` + `engine/test/` + toàn văn
  `chatgpt-blueprint-2d-full.md`, working tree lúc QC-4.
- **md5 lúc QC-4:** `sim.ts` `a3c0faf3f45339f656311a645419d3a3`,
  `pass.ts` `cdc8186cb1447c8ecf10c2709905f153` — **khớp header mapping
  và khớp md5 lúc QC-3**, working tree không đổi kể từ QC-3; mọi số dòng
  trích vẫn theo đúng working tree này. Mọi trích dẫn dưới đây là số đo
  của QC-4, không copy từ mapping hay QC-3.
- **VERDICT CHUNG: ✅ PASS (hẹp — 4 fix)** — cả 4 fix QC-3 (F-N7, F-N8,
  F-R5, F-R6) đều đã sửa ĐÚNG, đối chiếu được bằng code thật. Không có
  finding Chặn hay Cần sửa mới. Có 1 Khuyến nghị mới (F-R7, polish,
  không chặn). Không tuyên bố `green_bug_free` (đó là cổng của
  parent/ba).

## 1. Bảng kiểm từng fix QC-3

### Cần sửa

| Mã | Kết quả | Bằng chứng của QC-4 (tự đo) |
|---|---|---|
| F-N7 | ✅ ĐÃ SỬA ĐÚNG | B24 nay ghi test determinism same-seed **ĐÃ CÓ**, đúng từng chi tiết. Test có thật: `engine/test/sim.test.ts:35-42` "same seed + config + version gives identical event trace" — 2 run seed 123, `assert.deepEqual(a.events, b.events)` + `assert.deepEqual(a.snapshots, b.snapshots)` + score bằng nhau (QC-4 đọc trực tiếp, dòng 35 mở test, dòng 42 đóng). Run trong test dài đúng **180 s / 5.400 tick**: `config()` trong cùng file đặt `matchDurationSeconds: 180`, `ticksPerSecond: 30`; test `sim.test.ts:28` "quick match is 180s at 30Hz = 5400 ticks" assert `r.totalTicks` = 5400. B24 ghi "chỉ chạy 180 s / 5.400 tick (3 phút), chưa phải full 90 phút" — đúng. Câu khẳng định sai cũ ("không có test determinism") không còn trong thân B24; lần duy nhất cụm "không có test determinism" còn xuất hiện là changelog QC-3 dòng 716, trong ngoặc kép mô tả khẳng định sai đã bỏ — ghi chú lịch sử, đúng. Gap còn lại mô tả đúng: grep `stateHash\|StateHash` trong `engine/src/` = **0**; grep `interface Interaction` / `type Interaction` = **0**; grep `inspector\|step-through\|stepThrough` = **0** (debug tooling vắng). Hai hit còn lại mô tả đúng: `pass.test.ts:99` "Same rand01 gives the same direction (deterministic shape)"; `team-roles.test.ts:48` "assignment is deterministic". **Chạy thật:** `node --test test/sim.test.ts` = 11/11 pass, 0 fail — test determinism same-seed không chỉ có mà còn chạy xanh. §8.4 hàng #12 đã sửa theo: "B24 thiếu determinism test full 90 phút (đã có test same-seed 180 s, `sim.test.ts:35-42`) — partial" (dòng 592). §4 hàng B24 đã sửa theo: "Replay playback + test determinism same-seed 180 s đã có, giữ nguyên" (dòng 441). **Verdict B24 REFACTOR vẫn giữ** (header dòng 384 `→ REFACTOR`). Xem thêm F-R7 (1 câu ghi chú trong B24 còn viết lỏng, không đổi nội dung fix). |
| F-N8 | ✅ ĐÃ SỬA ĐÚNG | Cách đếm "3 quy tắc chưa đạt hẳn (#3, #4, #11) + #12 partial" nay **thống nhất ở cả 3 chỗ**, đúng từng chữ theo cách QC-3 khuyến nghị: (1) §6 #3 dòng 497–498: "3 quy tắc blueprint đang CHƯA ĐẠT HẲN trong engine hiện tại (#3, #4, #11) + #12 partial", liệt kê (a) = #4 perfect info, (b) = #3 fixed formation, (c) = #11 replay/truy vết; (2) kết luận §8.4 dòng 595: "3 quy tắc chưa đạt hẳn (#3, #4, #11) + #12 partial"; (3) changelog điền B22–B24 dòng 700–701: "3 quy tắc chưa đạt hẳn (#3 anchors, #4 perfect info, #11) + #12 partial". Grep "3 quy tắc" toàn file chỉ còn 4 lần: 3 chỗ trên + dòng 722 (changelog QC-3 mô tả chính fix này — ghi chú lịch sử, đúng). Không còn chỗ nào viết "3 quy tắc" mà liệt kê 4 số; grep "4 quy tắc" = 0. Bảng §8.4 (dòng 578–592) có đúng 4 hàng chưa đạt: #3 CHƯA ĐẠT (anchors), #4 CHƯA ĐẠT (perfect info), #11 CHƯA ĐẠT HẲN — partial (thiếu state hash + interaction sequence), #12 CHƯA ĐẠT HẲN — partial (suite 139/141; fatigue không test riêng; thiếu determinism full 90 phút) — khớp cách đếm 3 + 1 partial, không hàng nào đổi nội dung so với QC-3. **Lưu ý về nhãn (ghi nhận, không phải finding):** theo chữ trong bảng, #3/#4 ghi "CHƯA ĐẠT" còn #11/#12 ghi "CHƯA ĐẠT HẲN — partial", tức ranh giới "chưa đạt hẳn" vs "partial" là quy ước đếm do chính QC-3 khuyến nghị (xếp #11 vào nhóm chưa đạt hẳn vì lõi của quy tắc — hash + interaction sequence — hoàn toàn vắng), không phải đếm literal theo hậu tố "HẲN". Cả 3 chỗ áp dụng đúng quy ước đó nên fix đạt theo đúng spec QC-3; QC-3 đã duyệt nội dung từng hàng §8.4 nên QC-4 không mở lại cách ghi nhãn hàng. |

### Khuyến nghị

| Mã | Kết quả | Bằng chứng của QC-4 (tự đo) |
|---|---|---|
| F-R5 | ✅ ĐÃ SỬA ĐÚNG | B24 nay ghi "`replay.ts` (29 dòng)". `wc -l engine/src/replay.ts` = **29** (QC-4 đo trực tiếp; đếm tay: comment 1–4, import 5, `snapshotAt` 7–14, `eventsUpTo` 16–18, `replayAt` 20–29). 3 hàm đúng tên. Grep "30 dòng" toàn file chỉ còn dòng 724 (changelog QC-3 "30 dòng → 29 dòng" — ghi chú lịch sử, đúng). |
| F-R6 | ✅ ĐÃ SỬA ĐÚNG | Nhãn hàng §5 nay là "**Mọi con số/thuật toán của blueprint** (5 quyết định kiến trúc, 4 quyết định pre-code, quy tắc "không được phá vỡ", 6 kịch bản test, công thức planning/pressing/third-man)" (dòng 461), ô kết luận cùng hàng ghi rõ "**ĐÃ ĐỌC — xem §8**". Cụm "chưa đọc được trong toàn văn" chỉ còn xuất hiện 1 lần toàn file, ở dòng 725 trong changelog QC-3 — trích lại nhãn cũ trong ngoặc kép để mô tả fix, tức ghi chú lịch sử, được phép theo đúng task QC-4. Không còn nhãn nào mang cụm đó. |

## 2. Đếm lại verdict (đếm tay từ 24 header `### B…`, lấy token verdict sau dấu `→` — không đếm substring trong ngoặc)

- **KEEP 5:** B1, B2, B8, B19, B21.
- **REFACTOR 15:** B4, B5, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B22, B23, B24.
- **REPLACE 0.**
- **MISSING 4:** B3, B6, B7, B20.
- **BLANK 0.**
- **Tổng 24.** ✅ Khớp bảng tổng hợp của mapping (5/15/0/4/0 = 24,
  dòng 414–420), khớp §8.1, khớp changelog điền B22–B24
  ("Tổng số mới: KEEP 5 / REFACTOR 15 / REPLACE 0 / MISSING 4 /
  BLANK 0 = 24", dòng 709). Không fix nào làm lệch tổng số: so với
  QC-3, không header verdict nào đổi (chỉ đổi nội dung trong B24/§4/
  §5/§6/§8.4/changelog).
- Lưu ý phương pháp (giữ từ QC-3): grep thô `KEEP`/`REPLACE` trên
  header sẽ đếm thừa (B10 chứa "(đổi từ KEEP…)", B4 chứa "(hạ từ
  REPLACE…)") — đếm đúng phải lấy token verdict sau `→`.

## 3. Quét tàn dư (phạm vi hẹp: chỉ các khẳng định thuộc 4 fix)

Grep toàn file MAPPING.md:

- **"không có test determinism" như khẳng định hiện tại:** không còn.
  Chỉ còn dòng 716 (changelog QC-3, trong ngoặc kép mô tả khẳng định
  sai đã bỏ) — ghi chú lịch sử, đúng.
- **"3 quy tắc" liệt kê 4 số:** không còn. Grep "3 quy tắc" = 4 lần
  (3 chỗ fix + 1 changelog QC-3 mô tả fix); grep "4 quy tắc" = 0.
- **"30 dòng" cho `replay.ts` như khẳng định hiện tại:** không còn.
  Chỉ còn dòng 724 (changelog QC-3 "30 dòng → 29 dòng") — ghi chú
  lịch sử, đúng.
- **"chưa đọc được trong toàn văn" như nhãn/khẳng định hiện tại:**
  không còn. Chỉ còn dòng 725 (changelog QC-3 trích nhãn cũ) — ghi chú
  lịch sử, được phép.
- **Changelog QC-3 đủ 4 mục:** F-N7, F-N8, F-R5, F-R6 (dòng 714–726),
  mỗi mục mô tả đúng thay đổi thực trong thân file (đã kiểm từng mục
  ở §1); dòng cuối "Chờ QC-4 hẹp verify 4 fix trên" — chính là vòng
  này.

## 4. Findings mới (tiếp nối QC-3: F-N9/F-R7…)

### Khuyến nghị

| Mã | Mô tả | Bằng chứng | Ghi chú |
|---|---|---|---|
| F-R7 (mới) | B24 — dòng **Ghi chú** còn viết lỏng, mâu thuẫn nhẹ với chính fix F-N7 trong cùng mục: "REFACTOR = thêm state hash + **test determinism cùng seed** + debug tooling tối thiểu." Đọc standalone, câu này gợi ý test determinism cùng seed là thứ chưa có và cần thêm — trong khi mục **Thiếu** ngay trên đã sửa đúng là test same-seed **ĐÃ CÓ** (180 s) và gap thật chỉ là bản full 90 phút. | `MAPPING.md` dòng 406–407 (ghi chú B24) vs dòng 395–405 (mục Thiếu đã sửa theo F-N7). | Sửa câu ghi chú thành "thêm state hash + **mở rộng test determinism same-seed lên full 90 phút** + debug tooling tối thiểu". Polish trong phạm vi B24, không đổi verdict, không đổi gap, không chặn. QC-3 không nêu dòng này (chỉ yêu cầu sửa câu B24 + §8.4 #12 + §4 B24 — cả 3 đã xong), nên đây là tàn dư câu chữ, không phải fix F-N7 chưa làm. |

Không có finding Chặn hay Cần sửa mới. Không phát hiện lỗi số dòng mới
nào trong các trích dẫn đã kiểm (mọi số dòng QC-4 đo lại đều khớp
mapping; md5 `sim.ts`/`pass.ts` lúc QC-4 khớp md5 mapping ghi và khớp
md5 lúc QC-3).

## Kết luận

- **4/4 fix QC-3 đã sửa đúng** (2 Cần sửa, 2 Khuyến nghị), đều có bằng
  chứng code thật do QC-4 tự đo, kèm 1 lần chạy test thật
  (`sim.test.ts` 11/11 pass).
- **F-N7 ✅ PASS:** test determinism same-seed có thật
  (`sim.test.ts:35-42`, 2 run seed 123, deepEqual events + snapshots +
  score), run dài đúng 180 s / 5.400 tick (3 phút); gap còn lại
  (state hash = 0, interaction sequence = 0, determinism full 90 phút,
  debug tooling = 0) mô tả đúng; §8.4 #12 và §4 B24 đã sửa theo;
  verdict B24 REFACTOR giữ nguyên.
- **F-N8 ✅ PASS:** "3 quy tắc chưa đạt hẳn (#3, #4, #11) + #12
  partial" thống nhất ở cả 3 chỗ (§6 #3, kết luận §8.4, changelog
  điền B22–B24); bảng §8.4 đúng 4 hàng chưa đạt theo cách đếm đó;
  không còn chỗ nào viết "3 quy tắc" mà liệt kê 4 số.
- **F-R5 ✅ PASS:** `replay.ts` = 29 dòng (`wc -l` = 29), mapping ghi
  đúng 29.
- **F-R6 ✅ PASS:** nhãn hàng §5 nay là "Mọi con số/thuật toán của
  blueprint", không còn cụm "chưa đọc được trong toàn văn" làm nhãn
  (chỉ còn trích lịch sử trong changelog QC-3, được phép).
- **Đếm verdict ✅ PASS:** 5/15/0/4/0 = 24, khớp bảng tổng hợp + §8.1
  + changelog; không fix nào làm lệch tổng số.
- **Verdict chung: ✅ PASS (hẹp — 4 fix).** Mapping đủ điều kiện để
  parent/ba dùng §4 chốt hàng theo phạm vi QC-3/QC-4 (B22–B24 + §8).
  Việc còn mở (không chặn): F-R7 — sửa 1 câu ghi chú trong B24 cho
  khỏi đọc nhầm test determinism cùng seed là chưa có.
