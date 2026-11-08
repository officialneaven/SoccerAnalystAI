# QC ĐỘC LẬP — DRAFT L8 accel ramp v8 (vòng 8, HẸP)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` **v8** (md5 `281358003ccc026bf4caf2cc868bc86a`, 515 dòng).
- Đối chiếu: `DRAFT-L8.md.v7-bak` (md5 `82077a0a1d3c060c8cad4cd5f9d7b70a`, 502 dòng — khớp v7), `FIX-QC-L8-7.md` (md5 `ed1826d975a7fa6061c2e3442ef26dc1`, 49 dòng).
- Căn cứ: `QC-DRAFT-L8-7.md` (md5 `a93c4849a4bb20b7f3fae0fbb8b0ac1d`, verdict PASS — 0 Chặn / 1 Cần sửa M7-01 / 1 Khuyến nghị R7-01 / 2 ghi chú N7-01→02).
- Engine: `engine/src/sim.ts`, md5 `cd3b734a059d6df78652caab9e54ecd4` — **không đổi** (verify trước và sau QC, xem §4).
- Phạm vi: **chỉ 3 điểm QC7 yêu cầu sửa ở v8** (M7-01 + R7-01 + N7-01; N7-02 theo QC7 là không sửa draft, chỉ ghi nhận cho vòng implement) + diff v7→v8 toàn bộ để bắt thay đổi lén lút. Không review lại toàn draft, không viết draft, không sửa draft.
- Trạng thái: ☐ Not done — QC vòng 8, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: PASS (0 Chặn) — 3/3 điểm QC7 ĐÃ ĐÓNG ĐÚNG → 0 finding mới. Draft v8 đủ điều kiện implement (theo tiền lệ QC6/QC7).**

## Phương pháp QC vòng 8 (không tin fix report suông)

1. **Đọc lại code engine tại mọi dòng draft v8 trích cho M7-01** bằng `sed -n` có số dòng: `sim.ts:3639–3644` (immediate pickup), `:1275–1276` (guard defend), `:1694–1699` (hold-still), `:2992–3005` (penalty block), cộng `:1190–1192` (anchor mặc định), `:1212–1215` (clear `defState`/`markTarget`), `:1492–1499` (override restart).
2. **Grep toàn `DRAFT-L8.md` v8** cho mọi dải cũ (`:3641–3644`, `:1276–1279`, `:1693–1698`, `:2992–3004`) và mọi dải mới (`:3639–3640`, `:1275–1276`, `:1694–1699`, `:2992–3005`), cho `chốt setup R7-01`, `init = dist`, `tick đầu episode ghi đè`.
3. **Diff đầy đủ** `diff DRAFT-L8.md.v7-bak DRAFT-L8.md` (35 dòng diff) + đọc từng hunk, đối chiếu từng dòng đổi với 4 điểm QC7.
4. **Không mô phỏng mới** — vòng này chỉ xác minh trích dẫn/wording/setup test bằng code thật.

---

## §1. Bảng verify 3 điểm

| Mã | Kết quả | Bằng chứng xác minh (độc lập) |
|---|---|---|
| **M7-01(a)** — immediate pickup `:3639–3640` | **ĐÃ ĐÓNG ĐÚNG** | `sed -n '3639,3644p' engine/src/sim.ts` (grep/sed trực tiếp, xem §4): `:3639 if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) {` — đúng nguyên văn như draft v8 ghi; `:3640 this.pickupRestart(tick, kind, side, taker, cornerZone);`; `:3641 } else {`, `:3642 this.carrier = null;`, `:3643 this.restartPending = { kind, side, x: this.ballX, y: this.ballY, taker, cornerZone };`, `:3644 }` — đúng nhánh `else` (pending) mà QC7 mô tả. Draft v8 trích `:3639–3640` ở đúng 5 dòng: 14 (changelog v7→v8 mới, dạng cũ → mới), 27 (hàng M6-01), 33 (bằng chứng tính lại cho v7), 223 (hàng `defend` §4.2), 374 (§8 REQ-L8-01). Dải cũ `:3641–3644` chỉ còn **1 dòng duy nhất: dòng 14** (changelog v7→v8, dạng `:3641–3644 → :3639–3640` — trích lại dải cũ làm "from-side", không phải khẳng định hiện hành; được phép, xem §2). |
| **M7-01(b)** — guard defend `:1275–1276` | **ĐÃ ĐÓNG ĐÚNG** | `sed -n '1270,1280p' engine/src/sim.ts`: `:1275 if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" &&` — `if` mở đúng ở :1275 (không phải :1276); `:1276 !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {` — điều kiện tiếp đúng ở :1276. Dải `:1275–1276` bao đúng cả hai dòng của guard, không thừa không thiếu. Draft v8 trích `:1275–1276` ở đúng 4 dòng: 14 (changelog mới), 27 (hàng M6-01 — **2 lần trong dòng**, khớp FIX-QC-L8-7), 33 (bằng chứng v7), 223 (hàng `defend` §4.2). Dải cũ `:1276–1279` chỉ còn dòng 14 (dạng cũ → mới, được phép, xem §2). Điều kiện chép nguyên văn không đổi so với v7 (QC7 đã xác minh từng ký tự) — v8 chỉ đổi dải dòng. |
| **M7-01(c)** — hold-still carrier `:1694–1699` | **ĐÃ ĐÓNG ĐÚNG** | `sed -n '1690,1705p' engine/src/sim.ts`: `:1694 if (c.input.position === "GK" \|\|` — `if` mở đúng ở :1694 (:1693 là dòng comment "like a GK — no dribbling before delivery", đúng như QC7/FIX ghi); `:1695 (this.restartRestriction && this.restartRestriction.taker === c)) {`; `:1696 c.vx = 0;`; `:1697 c.vy = 0;`; `:1698 this.ballX = c.x;`; `:1699 this.ballY = c.y;`. Dải `:1694–1699` bao đúng toàn bộ nhánh hold-still (từ `if` mở tới `ballY`). Draft v8 trích `:1694–1699` ở đúng 4 dòng: 14 (changelog mới), 29 (hàng N6-02), 33 (bằng chứng v7), 216 (hàng `carrier` §4.2). Dải cũ `:1693–1698` chỉ còn dòng 14 (dạng cũ → mới, được phép, xem §2). |
| **M7-01(d)** — penalty block `:2992–3005` | **ĐÃ ĐÓNG ĐÚNG** | `sed -n '2990,3010p' engine/src/sim.ts` + `grep -n 'p\.vx = 0\|p\.vy = 0' engine/src/sim.ts`: `:3004 p.vx = 0;`, `:3005 p.vy = 0;` — dải `:2992–3005` bao đúng cả hai dòng reset vận tốc (QC7 đã xác minh :3003 là `}` đóng nhánh `if (d < 9.15)`; cặp kickoff `:1076–1077` và wall `:3193–3194` cũng xác nhận lại bằng cùng grep — đã đúng, không sửa). Draft v8 trích `:2992–3005` ở đúng 4 dòng: 14 (changelog mới), 167 (§3 hàng Penalty setup), 194 (§4.1 câu reset), 374 (§8 REQ-L8-01). Dải cũ `:2992–3004` còn **2 dòng: 14** (changelog mới, dạng cũ → mới, được phép) **và 31** (hàng N6-04 trong changelog v6→v7 — lịch sử v7, được phép giữ, xem §2). |
| **R7-01** — chốt setup T-L8-01a ngoài vùng restart | **ĐÃ ĐÓNG ĐÚNG** | Câu chốt có ở **cả §8 và §11**, nội dung lõi giống hệt nhau (so bằng Python trên 260 ký tự đầu của câu — identical): §8 dòng 374 (trong `## §8. Ma trận…`, dòng 370–386) và §11 dòng 471 (trong `## §11. Kế hoạch test`, dòng 469–478) — `grep -c "chốt setup R7-01" DRAFT-L8.md` = 2. Nội dung: "đối thủ đứng ngoài vùng restart — assertion chính là `'anchor'` (chỉ nhánh này phân biệt được fix với không-fix: không-fix cho `'defend:Pressing:-'`); ca trong vùng (`'override:restart:retreat'`) chỉ là sanity check, không phân biệt vì override đứng trên defend". **Logic phân biệt verify đúng bằng code:** override restart ở `sim.ts:1492–1499` (`restr = restartPending ?? restartRestriction`; đối thủ trong vùng → `retreatTarget`) chạy **sau** khối defend (`:1290–1373`, guard `:1275–1276`) nên thắng theo last-wins — đối thủ trong vùng cho cùng key `'override:restart:retreat'` cả khi fix lẫn không-fix (sanity check đúng là không phân biệt); đối thủ ngoài vùng: không-fix → guard sai vẫn đọc `defState` stale → `'defend:Pressing:-'`, có-fix → guard chặn → rơi xuống anchor mặc định (`:1190–1192`, `tx = ax; ty = ay`) → `'anchor'` (phân biệt đúng). Không đổi kỳ vọng, không đổi cơ chế — chỉ thêm 1 câu chốt setup vào ca restriction đã có từ v7. |
| **N7-01** — wording `approachDist` §4.1 | **ĐÃ ĐÓNG ĐÚNG** | Dòng 189 v8 (trong `### 4.1 State mới`, dòng 181–198): `approachDist: number; // … tick đầu episode ghi đè bằng \`dist\`; ghi vào bản ghi debug…` — cụm `init = dist ở tick đầu` cũ đã biến mất khỏi chỗ hiện hành. `grep -n "init = dist" DRAFT-L8.md` chỉ còn **1 lần: dòng 30** — hàng N6-03 trong changelog v6→v7, trích lại wording cũ của `prevDist` (QC7 §1 N6-03 đã xác nhận giữ nguyên; không phải khẳng định hiện hành — được phép, xem §2). Cụm mới `tick đầu episode ghi đè bằng \`dist\`` có ở 5 dòng: 16 (changelog v7→v8), 30 (N6-03, `prevDist`), 186 (`prevDist` — đã đồng bộ từ v7), 189 (`approachDist` — chỗ vừa sửa), 397 (§9.1 G-L8-4b) — đồng bộ một nghĩa với `prevDist`, đúng yêu cầu N7-01. |

**Tổng: 3/3 ĐÃ ĐÓNG ĐÚNG (M7-01 gồm 4 dải trích, R7-01, N7-01).**

---

## §2. Những chỗ còn trích cũ — kiểm tra từng chỗ, tất cả đều được phép giữ

| Dải cũ còn lại | Dòng v8 | Vì sao được phép (không phải sót sửa) |
|---|---|---|
| `:3641–3644`, `:1276–1279`, `:1693–1698`, `:2992–3004` | **14** (changelog v7→v8 mới) | Cả 4 dải cũ xuất hiện **chỉ** trong hàng M7-01 của changelog mới, dưới dạng `cũ → mới` (vd. `` `:3641–3644` → `:3639–3640` ``) — trích lại dải cũ để ghi rõ đã sửa gì, không phải khẳng định hiện hành. Đây chính là mục đích của changelog; xóa chúng đi thì changelog mất ý nghĩa. FIX-QC-L8-7 §4 ghi rõ đây là "nơi duy nhất còn trích các dải cũ" — khớp grep độc lập. |
| `:2992–3004` | **31** (hàng N6-04, changelog v6→v7) | Hàng này ghi lại việc v7 đã làm ("Sửa trích dẫn … thành dải block … `:2992–3004`") — đó là **lịch sử đúng của v7** (v7 quả thật đã ghi dải đó). QC7 M7-01(b) liệt kê chỗ sửa penalty là §3 dòng 154, §4.1 dòng 181, §8 dòng 361 (v7) — không gồm hàng changelog này. Sửa thành `:2992–3005` đã được ghi ở changelog v7→v8 mới (dòng 14). Theo tiền lệ FIX-QC-L8-6 §4 (changelog lịch sử không sửa), giữ nguyên là đúng. |
| `init = dist` | **30** (hàng N6-03, changelog v6→v7) | Trích lại wording cũ của `prevDist` để ghi rõ xung đột hai nghĩa mà v7 đã đồng bộ — QC7 §1 N6-03 đã xác nhận giữ nguyên. Không phải khẳng định hiện hành về `approachDist`. |
| `:2992` lẻ (không phải dải `:2992–3004`) | Changelog v5→v6 (dòng 35–49) | `grep` đoạn v5→v6: không có `:2992–3004`; chỉ có `:2992` lẻ (2 lần) ở hàng M5-01 — không phải dải cũ cần sửa. FIX-QC-L8-7 §2 ghi "không có gì để giữ" là đúng theo nghĩa không có dải `:2992–3004` ở đó. |

**Kết luận §2:** không còn trích cũ nào ở chỗ hiện hành. Mọi lần xuất hiện còn lại đều là trích dẫn lịch sử có chủ đích (changelog mới dạng cũ → mới, hoặc changelog cũ đóng băng), đúng tiền lệ các vòng trước.

---

## §3. Diff v7→v8 — không có thay đổi cơ chế/số/gate/band lén lút

- Lệnh: `diff DRAFT-L8.md.v7-bak DRAFT-L8.md` → **35 dòng diff** = 13 dòng thêm (changelog v7→v8, dòng 8–20) + 11 cặp dòng sửa (22 dòng). Hunks: `@@ -1,23 +1,36 @@`, `@@ -151,7 +164,7 @@`, `@@ -173,12 +186,12 @@`, `@@ -200,14 +213,14 @@`, `@@ -358,7 +371,7 @@`, `@@ -455,7 +468,7 @@`.
- 11 cặp dòng sửa, đối chiếu từng cặp (số dòng v7 → v8): header 3→3 (chỉ đổi `draft v7 … M6-01` → `draft v8 … M7-01 bằng grep`); hàng M6-01 14→27 (chỉ 2 dải trích `:1276–1279`→`:1275–1276`, `:3641–3644`→`:3639–3640`); hàng N6-02 16→29 (chỉ `:1693–1698`→`:1694–1699`); bằng chứng v7 20→33 (chỉ 4 dải trích); §3 penalty 154→167 (chỉ `:2992–3004`→`:2992–3005`); §4.1 `approachDist` 176→189 (chỉ cụm `init = dist` → `tick đầu episode ghi đè bằng \`dist\``); §4.1 reset 181→194 (chỉ `:2992–3004`→`:2992–3005`); hàng `carrier` 203→216 (chỉ `:1693–1698`→`:1694–1699`); hàng `defend` 210→223 (chỉ `:1276–1279`→`:1275–1276`, `:3641–3644`→`:3639–3640`); §8 REQ-L8-01 361→374 (chỉ `:2992–3004`→`:2992–3005`, `:3641–3644`→`:3639–3640`, + câu chốt R7-01); §11 T-L8-01a 458→471 (chỉ + câu chốt R7-01, lõi giống hệt §8).
- **Không có dòng nào khác thay đổi.** Mọi dòng đổi đều thuộc 4 điểm QC7 (M7-01 / R7-01 / N7-01) + changelog v7→v8 mới + header đổi version. Không đổi cơ chế, số, gate, band, công thức, hằng số PROVISIONAL, kỳ vọng test, hay thứ tự ưu tiên episodeKey.
- **N7-02 đúng là không sửa draft** (theo QC7: ghi nhận cho vòng implement): draft v8 vẫn ghi cửa sổ restriction "~90 tick" ở hàng `defend` (dòng 223) như v7; FIX-QC-L8-7 §3 đã ghi nhận đầy đủ (căn cứ `decide()` :1881 + clear restriction khi delivery :2529; chưa xác minh `decide()` có bắt buộc delivery hay không) — không phải sót, không lập finding.
- Số dòng: v7 502 → v8 515 (+13 dòng = đúng changelog mới; 11 cặp sửa không đổi số dòng).

---

## §4. Bằng chứng code (đối chiếu trực tiếp, vòng 8)

- Immediate pickup `sim.ts:3639–3644` (nguyên văn, `sed -n '3639,3644p'`): `:3639 if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) {` / `:3640 this.pickupRestart(tick, kind, side, taker, cornerZone);` / `:3641 } else {` / `:3642 this.carrier = null;` / `:3643 this.restartPending = { kind, side, x: this.ballX, y: this.ballY, taker, cornerZone };` / `:3644 }`.
- Guard defend `sim.ts:1275–1276` (`sed -n '1270,1280p'`): `:1275 if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" &&` / `:1276 !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {`.
- Hold-still `sim.ts:1694–1699` (`sed -n '1690,1705p'`): `:1694 if (c.input.position === "GK" ||` / `:1695 (this.restartRestriction && this.restartRestriction.taker === c)) {` / `:1696 c.vx = 0;` / `:1697 c.vy = 0;` / `:1698 this.ballX = c.x;` / `:1699 this.ballY = c.y;` (`movePlayer` chỉ ở nhánh `else`, :1704).
- Penalty `sim.ts:3004–3005` (`grep -n 'p\.vx = 0\|p\.vy = 0'`): `:3004 p.vx = 0;`, `:3005 p.vy = 0;` (cùng grep xác nhận kickoff `:1076–1077`, wall `:3193–3194` — đã đúng, không sửa).
- Override restart `sim.ts:1492–1499` (`sed -n '1492,1499p'`): `const restr = this.restartPending ?? this.restartRestriction; if (restr) { if (p === restr.taker) { tx = restr.x; ty = restr.y; … } else if (p.side !== restr.side && this.inRestartZone(…)) { [tx, ty] = this.retreatTarget(…); }` — chạy sau khối defend nên thắng last-wins; anchor mặc định `:1190–1192` (`const [ax, ay] = this.adjustedAnchor(p); let tx = ax; let ty = ay;`).
- Md5 (verify trước và sau QC, không đổi trong lúc QC): `DRAFT-L8.md 281358003ccc026bf4caf2cc868bc86a` (515 dòng); `DRAFT-L8.md.v7-bak 82077a0a1d3c060c8cad4cd5f9d7b70a` (502 dòng); `FIX-QC-L8-7.md ed1826d975a7fa6061c2e3442ef26dc1`; `QC-DRAFT-L8-7.md a93c4849a4bb20b7f3fae0fbb8b0ac1d`; `FIX-QC-L8-6.md 26e7096250b83bdf4ff37acdcb37466e` (không đổi); `engine/src/sim.ts cd3b734a059d6df78652caab9e54ecd4` (không đổi — không chạm engine).
- Grep draft v8 (tóm tắt đếm): `:3639–3640` dòng 14, 27, 33, 223, 374; `:1275–1276` dòng 14, 27 (×2), 33, 223; `:1694–1699` dòng 14, 29, 33, 216; `:2992–3005` dòng 14, 167, 194, 374; `:3641–3644` chỉ dòng 14; `:1276–1279` chỉ dòng 14; `:1693–1698` chỉ dòng 14; `:2992–3004` dòng 14, 31; `chốt setup R7-01` 2 lần (dòng 374, 471); `init = dist` chỉ dòng 30.

## §5. Đếm findings vòng 8

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn (mới) | **0** | — |
| Cần sửa (mới) | **0** | — |
| Khuyến nghị (mới) | **0** | — |
| Ghi chú nhỏ | **0** | — (N7-02 đã được FIX-QC-L8-7 §3 ghi nhận cho vòng implement theo đúng chỉ định QC7; không lập lại) |
| QC7: ĐÃ ĐÓNG ĐÚNG | 3/3 | M7-01 (4 dải trích), R7-01, N7-01 |

## Verdict: PASS (0 Chặn) — draft v8 đủ điều kiện implement

Draft L8 v8 đã đóng đúng cả 3 điểm QC7 đặt ra, xác minh lại bằng code thật (không tin lời fix report suông): trích dẫn immediate pickup nay trỏ đúng nhánh pickup `:3639–3640` (nhánh `else` `:3641–3644` chỉ còn trong changelog dạng cũ → mới); guard defend `:1275–1276`, hold-still `:1694–1699`, penalty block `:2992–3005` đều khớp từng dòng code (`if` mở, `vx`/`vy = 0`, `ballY`); setup T-L8-01a chốt đối thủ ngoài vùng restart cho assertion chính `'anchor'` ở cả §8 (dòng 374) và §11 (dòng 471), logic phân biệt fix/không-fix đúng theo thứ tự override sau defend trong code; wording `approachDist` đã đồng bộ "tick đầu episode ghi đè bằng `dist`" (dòng 189), `init = dist` chỉ còn trong hàng changelog N6-03 trích lại wording cũ. Diff v7→v8 (35 dòng) không chứa thay đổi nào ngoài 4 điểm QC7 + changelog mới + header version — không có thay đổi cơ chế/số/gate/band lén lút; engine md5 không đổi.

**Điều kiện tiếp theo:** implement v8 — không implement v7 nguyên trạng (trích dẫn nhánh sai trong cơ chế headline đã được sửa ở v8). N7-02 (cửa sổ "~90 tick" giả định delivery ngay ở kỳ `decide()` tiếp theo) vẫn mở cho vòng implement lưu ý theo FIX-QC-L8-7 §3. Không tuyên bố `green_bug_free`.

---
*QC độc lập vòng 8 (hẹp 3 điểm v8 theo QC vòng 7 + diff toàn bộ v7→v8), 2026-11-07. Không sửa DRAFT-L8.md, FIX-QC-L8-7.md hay bất kỳ file nào khác ngoài báo cáo này.*
