# FIX-QC-L8-7 — Sửa draft L8 v7 → v8 theo QC vòng 7 (HẸP)

- Ngày: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng sửa: `DRAFT-L8.md` **v7** (md5 `82077a0a1d3c060c8cad4cd5f9d7b70a`, 502 dòng) → **v8** (md5 `281358003ccc026bf4caf2cc868bc86a`, 515 dòng).
- Backup v7: `DRAFT-L8.md.v7-bak` (md5 `82077a0a1d3c060c8cad4cd5f9d7b70a` — khớp v7).
- Căn cứ: `QC-DRAFT-L8-7.md` (md5 `a93c4849a4bb20b7f3fae0fbb8b0ac1d`, 124 dòng, verdict PASS — 0 Chặn / 1 Cần sửa M7-01 / 1 Khuyến nghị R7-01 / 2 ghi chú N7-01→02).
- Engine: `engine/src/sim.ts` md5 `cd3b734a059d6df78652caab9e54ecd4` — **không đổi** (verify trước và sau khi sửa).
- Phạm vi: chỉ trích dẫn dòng + wording + setup test theo đúng QC7. **Không đổi cơ chế, không đổi số, không đổi gate/band/công thức, không chạm engine/src hay test nào.**
- Trạng thái: ☐ Not done — draft v8 chờ re-QC độc lập hẹp M7-01 bằng grep, rồi mới implement.

## §1. Bảng từng điểm

| Mã | Sửa gì | Dòng v8 | Bằng chứng grep (lệnh + kết quả) |
|---|---|---|---|
| **M7-01** (Cần sửa — trích dẫn pickup sai nhánh) | `startRestart` `:3641–3644` → **`:3639–3640`** ở cả 4 chỗ hiện hành: changelog v6→v7 hàng M6-01, "Bằng chứng tính lại cho v7", hàng `defend` §4.2, §8 REQ-L8-01. Dải cũ là nhánh `else` đặt `restartPending` + `carrier = null`; nhánh pickup thật là `if (dist(taker…) < 1.5) { pickupRestart(…); }`. | v8 dòng 27 (hàng M6-01), 33 (bằng chứng v7), 223 (hàng `defend`), 374 (§8 REQ-L8-01); dòng 14 (changelog v7→v8 mới, ghi `… → :3639–3640` làm "from-side") | `cd ~/workspace/SoccerAnalystAI && grep -n 'dist(taker.x, taker.y' engine/src/sim.ts` → `3639: if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) {`; `grep -n 'pickupRestart(tick, kind' engine/src/sim.ts` → `3640: this.pickupRestart(tick, kind, side, taker, cornerZone);`; `grep -n 'restartPending = {' engine/src/sim.ts` → `3643: this.restartPending = { kind, side, x: this.ballX, y: this.ballY, taker, cornerZone };`; `awk 'NR>=3639 && NR<=3644 {print NR": "$0}' engine/src/sim.ts` → :3641 `} else {`, :3642 `this.carrier = null;`, :3643 `restartPending = {...}`, :3644 `}`. Grep draft v7 trước sửa: `:3641–3644` đúng 4 lần (dòng 14, 20, 210, 361 — khớp QC7). Grep draft v8 sau sửa: `:3641–3644` chỉ còn trong dòng 14 (changelog v7→v8 mới, dạng `:3641–3644` → `:3639–3640`); `:3639–3640` có ở 5 dòng (14, 27, 33, 223, 374). |
| **M7-01** (guard defend lệch 1 dòng) | Guard defend `:1276–1279` → **`:1275–1276`** ở cả 3 chỗ hiện hành: hàng M6-01 (2 lần trong dòng), "Bằng chứng tính lại cho v7", hàng `defend` §4.2. Điều kiện chép nguyên văn không đổi, chỉ dải dòng (vì `if` mở ở :1275). | v8 dòng 27 (2 lần), 33, 223; dòng 14 (changelog v7→v8 mới) | `grep -n 'if (this.carrier && p.side' engine/src/sim.ts` → `1275: if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" &&` (các match khác :738/:879/:1213 là guard khác, không phải nhánh defend); `awk 'NR>=1275 && NR<=1276 {print NR": "$0}'` → :1276 `!(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {`. Grep draft v7: `:1276–1279` đúng 4 lần (dòng 14×2, 20, 210). Grep draft v8: `:1276–1279` chỉ còn trong dòng 14 (changelog mới, dạng `→`); `:1275–1276` có ở 4 dòng (14, 27, 33, 223). |
| **M7-01** (hold-still carrier lệch 1 dòng) | Hold-still carrier `:1693–1698` → **`:1694–1699`** ở cả 3 chỗ hiện hành: hàng N6-02, "Bằng chứng tính lại cho v7", hàng `carrier` §4.2 (:1693 là dòng comment, `if` mở ở :1694). | v8 dòng 29 (hàng N6-02), 33 (bằng chứng v7), 216 (hàng `carrier`); dòng 14 (changelog v7→v8 mới) | `grep -n 'c.input.position === "GK"' engine/src/sim.ts` → `1694: if (c.input.position === "GK" ||`; `awk 'NR>=1694 && NR<=1699 {print NR": "$0}'` → :1695 `(this.restartRestriction && this.restartRestriction.taker === c)) {`, :1696 `c.vx = 0;`, :1697 `c.vy = 0;`, :1698 `this.ballX = c.x;`, :1699 `this.ballY = c.y;`. Grep draft v7: `:1693–1698` đúng 3 lần (dòng 16, 20, 203). Grep draft v8: `:1693–1698` chỉ còn trong dòng 14 (changelog mới, dạng `→`); `:1694–1699` có ở 4 dòng (14, 29, 33, 216). |
| **M7-01** (penalty block thiếu `vy = 0`) | Penalty block `:2992–3004` → **`:2992–3005`** ở 3 chỗ hiện hành: §3 (hàng Penalty setup), §4.1 (câu reset), §8 REQ-L8-01 (bao `p.vy = 0` ở :3005). | v8 dòng 167 (§3), 194 (§4.1), 374 (§8); dòng 14 (changelog v7→v8 mới) | `grep -n 'p.vx = 0\|p.vy = 0' engine/src/sim.ts` → `3004: p.vx = 0;`, `3005: p.vy = 0;` (cùng cặp kickoff :1076–1077, wall :3193–3194 — hai dải này đã đúng, không sửa). Grep draft v7: `:2992–3004` đúng 4 lần (dòng 18, 154, 181, 361). Grep draft v8: `:2992–3004` chỉ còn dòng 14 (changelog mới, dạng `→`) và dòng 31 — xem §2 (lịch sử giữ nguyên theo đúng enumeration của QC7). `:2992–3005` có ở 4 dòng (14, 167, 194, 374). |
| **R7-01** (Khuyến nghị — setup T-L8-01a) | Thêm chốt setup vào ca restriction của T-L8-01a ở cả §8 và §11: đối thủ đứng **ngoài vùng restart** — assertion chính là `'anchor'` (chỉ nhánh này phân biệt được fix với không-fix: không-fix cho `'defend:Pressing:-'`); ca trong vùng (`'override:restart:retreat'`) chỉ là sanity check, không phân biệt vì override đứng trên defend. Không đổi kỳ vọng, không đổi cơ chế. | v8 dòng 374 (§8 REQ-L8-01) và 471 (§11 T-L8-01a) — cùng câu `chốt setup R7-01 (sửa v8): …` | Bằng chứng QC7 §2 R7-01 + §3 (first-match-wins: override :1492–1499 đứng trên defend, nên trong vùng cho cùng key cả hai bên). Grep draft v8: `chốt setup R7-01` đúng 2 lần (dòng 374, 471). |
| **N7-01** (ghi chú — wording `approachDist`) | §4.1 dòng 176 v7 → v8 dòng 189: `init = dist ở tick đầu` → **`tick đầu episode ghi đè bằng `dist`**, đồng bộ với nghĩa `prevDist` đã dọn ở N6-03. | v8 dòng 189 (`approachDist: number; …`) | Grep draft v8: `init = dist` chỉ còn 1 lần ở dòng 30 (hàng changelog N6-03 trích lại wording cũ — QC7 N6-03 đã xác nhận giữ nguyên, không phải khẳng định hiện hành); `tick đầu episode ghi đè bằng \`dist\`` có ở dòng 16 (changelog v7→v8), 30 (N6-03, `prevDist`), 186 (`prevDist`), 189 (`approachDist` — chỗ vừa sửa), 397 (§9.1 G-L8-4b). |
| **N7-02** (ghi chú — KHÔNG sửa draft) | **Không đổi draft.** Ghi nhận cho vòng implement (xem §3). | — (không có dòng v8) | Căn cứ QC7 §2 N7-02: `decide()` mỗi 90 tick (:1881) + restriction clear khi delivery (:2529) là có thật, nhưng chưa xác minh `decide()` có bắt buộc phát bóng ở kỳ đó hay có thể giữ bóng qua thêm chu kỳ 90 tick (vd. GK `Holding Ball`). |

## §2. Những chỗ KHÔNG sửa (theo tiền lệ + enumeration của QC7)

- **Dòng lịch sử v5→v6 không sửa.** Không có `:2992–3004` trong changelog v5→v6 (chỉ có `:2992` lẻ ở hàng M5-01) — không có gì để giữ.
- **Changelog v6→v7 hàng N6-04 (v8 dòng 31, v7 dòng 18) giữ `:2992–3004`:** dòng này ghi lại việc v7 đã làm ("Sửa trích dẫn … thành dải block … `:2992–3004`") — đó là lịch sử đúng của v7; QC7 M7-01(b) liệt kê chỗ sửa penalty là (§3 dòng 154, §4.1 dòng 181, §8 dòng 361), không gồm dòng changelog này. Việc sửa thành `:2992–3005` được ghi ở changelog v7→v8 mới (dòng 14).
- **Changelog v6→v7 hàng N6-03 (v8 dòng 30, v7 dòng 17) giữ `init = dist ở tick đầu`:** trích lại wording cũ của `prevDist` (QC7 §1 N6-03 đã xác nhận giữ nguyên).
- **`FIX-QC-L8-6.md` không sửa** (md5 `26e7096250b83bdf4ff37acdcb37466e` — không đổi): file này cũng mang trích `:3641–3644` sai, nhưng là file lịch sử của vòng sửa — QC7 ghi nhận rõ "không sửa".
- **`QC-DRAFT-L8-7.md` không sửa** (md5 `a93c4849a4bb20b7f3fae0fbb8b0ac1d` — không đổi).

## §3. Ghi nhận cho vòng implement — N7-02 (cửa sổ "~90 tick")

- Draft v8 vẫn ghi cửa sổ restriction "dài tới ~90 tick (taker giữ bóng tới kỳ `decide()` tiếp theo)" (hàng `defend` §4.2, v8 dòng 223).
- Căn cứ có thật: `decide()` mỗi 90 tick (`sim.ts:1881`, `if (this.carrier && tick % 90 === 0)`) + restriction clear khi delivery (`sim.ts:2529`, `restartRestriction = null` khi pass của taker).
- **Chưa xác minh:** `decide()` có bắt buộc taker phát bóng ở kỳ đó không, hay taker có thể giữ bóng qua thêm chu kỳ 90 tick (vd. GK `Holding Ball`). Chỉ ảnh hưởng ước lượng độ dài cửa sổ, không ảnh hưởng guard/test — vòng implement lưu ý khi dùng "~90 tick" làm chặn trên; nếu `decide()` không bắt buộc delivery thì cửa sổ có thể dài hơn 90 tick và câu "dài tới ~90 tick" cần đính chính ở vòng sau (không sửa draft v8 ngay theo QC7).

## §4. Thay đổi ngoài 4 điểm QC7 (chỉ có 2 mục cơ học)

1. **Header (v8 dòng 3):** `draft v7 (sửa theo QC vòng 6) chờ re-QC độc lập hẹp M6-01` → `draft v8 (sửa theo QC vòng 7) chờ re-QC độc lập hẹp M7-01 bằng grep` — đổi version + vòng QC, không đổi nội dung khác.
2. **CHANGELOG v7→v8 mới (v8 dòng 8–20, 13 dòng):** bảng 4 hàng (M7-01 / R7-01 / N7-01 / N7-02) + bằng chứng tính lại cho v8 (grep -n đã chạy ở §1). Dòng 14 của changelog này là nơi duy nhất còn trích các dải cũ (`:3641–3644`, `:1276–1279`, `:1693–1698`, `:2992–3004`) — dưới dạng `cũ → mới`, không phải khẳng định hiện hành.

## §5. Verify cuối (diff + md5)

- `diff DRAFT-L8.md.v7-bak DRAFT-L8.md`: 35 dòng diff = 13 dòng thêm (changelog v7→v8) + 11 dòng sửa × 2 (cũ/mới: header 1, hàng M6-01, hàng N6-02, bằng chứng v7, §3 penalty, §4.1 `approachDist`, §4.1 reset, hàng `carrier`, hàng `defend`, §8 REQ-L8-01, §11 T-L8-01a). Không có dòng nào khác thay đổi.
- `md5sum`: v8 `281358003ccc026bf4caf2cc868bc86a` (515 dòng); v7-bak `82077a0a1d3c060c8cad4cd5f9d7b70a` (502 dòng — khớp md5 v7 trong task); `engine/src/sim.ts` `cd3b734a059d6df78652caab9e54ecd4` (không đổi); `QC-DRAFT-L8-7.md` `a93c4849a4bb20b7f3fae0fbb8b0ac1d` (không đổi); `FIX-QC-L8-6.md` `26e7096250b83bdf4ff37acdcb37466e` (không đổi).
- Xác nhận: **không đổi cơ chế, không đổi số, không đổi gate/band/công thức; không chạm engine/src hay test nào; không thêm gate.**

---
*Fix agent vòng 7→8 (hẹp QC7), 2026-11-07. Chỉ sửa `DRAFT-L8.md` (v7→v8) + viết báo cáo này.*
