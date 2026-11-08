# QC ĐỘC LẬP — DRAFT L8 accel ramp v7 (vòng 7, HẸP)

- Ngày QC: 2026-11-07. Vòng: `cycle-l8-accel-ramp-2026-11-07`.
- Đối tượng: `DRAFT-L8.md` **v7** (md5 `82077a0a1d3c060c8cad4cd5f9d7b70a`, 502 dòng).
- Checklist: `QC-DRAFT-L8-6.md` (md5 `52e1f6da6ae16a690eddd26f600eda00`, 121 dòng, verdict PASS — 0 Chặn / 1 Cần sửa M6-01 / 4 ghi chú N6-01→04).
- Đối chiếu: `FIX-QC-L8-6.md` (md5 `26e7096250b83bdf4ff37acdcb37466e`, 72 dòng).
- Nền (chỉ tra khi cần): `QC-DRAFT-L8-5.md`, `FIX-QC-L8-5.md`, `BASELINE-L8.md`; code `engine/src/sim.ts`.
- Phạm vi: **chỉ 5 điểm v7 theo QC vòng 6** (M6-01 + N6-01→04) + holes mới do chính các sửa v7 sinh ra. Không review lại toàn draft, không viết draft, không sửa draft.
- Trạng thái: ☐ Not done — QC vòng 7, không sửa draft, không tuyên bố `green_bug_free`.
- **Verdict: PASS (0 Chặn) — 5/5 ĐÃ ĐÓNG ĐÚNG → 1 Cần sửa mới (M7-01, chỉ trích dẫn dòng — không đổi cơ chế) + 1 Khuyến nghị + 2 ghi chú nhỏ. Sửa M7-01 ở v8 rồi implement; re-QC hẹp M7-01 bằng grep là đủ, không cần QC lại toàn draft.**

## Phương pháp QC vòng 7 (không tin lời fix report suông)

1. **Đọc lại code engine tại mọi dòng draft v7 / FIX-QC-L8-6 trích và mọi dòng liên quan tới M6-01:** `sim.ts` :1074–1078 (kickoff), :1184–1192 (anchor mặc định), :1212–1215 (clear `defState`/`markTarget`), :1242 (run tắt trong restriction), :1275–1276 (guard defend — xem M7-01), :1287 (`isDefender`), :1305–1312 (nhánh pressing), :1305–1369 (mọi gán `defState`/`markTarget`), :1462–1465 (reset `gkState`), :1473–1477 (sweep), :1492–1499 (override restart), :1618–1626 (pickup từ pending), :1690–1704 (carrier, hold-still :1694–1699), :1881 (`decide()` mỗi 90 tick), :2529 (clear restriction khi delivery), :2990–3006 (penalty), :3190–3195 (wall), :3608–3611 (`clearRestartStates`), :3639–3644 (immediate pickup — xem M7-01), :3683–3700 (`pickupRestart`).
2. **Grep toàn `sim.ts`:** `defState = ` (chỉ :1212, :1214, :1305–1368), `markTarget = ` (chỉ :1078, :1212, :1215, :1306–1369), `vx = 0` (7 chỗ: :1076, :1696, :2980, :2984, :3004, :3158, :3193), `restartRestriction = ` (chỉ :2529, :3610, :3691, :3694, :3697).
3. **Grep toàn draft v7** cho: `3641–3644` (4 lần: dòng 14, 20, 210, 361), `1276–1279` (3 lần: dòng 14, 20, 210), `init = dist` (2 lần: dòng 17 changelog + dòng 176), `1693–1698` (2 lần: dòng 16, 20 + dòng 203), `1074–1077` / `2992–3004` / `3191–3194` (§3 dòng 152/154/155, §4.1 dòng 181, §8 dòng 361).
4. **Không mô phỏng mới** — mọi số đã có từ QC-DRAFT-L8-6.md §4 (mô phỏng độc lập QC5 chạy lại); vòng này chỉ xác minh điều kiện/guard/test bằng code thật.

---

## §1. Bảng verify 5 điểm

| Mã | Kết quả | Bằng chứng xác minh (độc lập) |
|---|---|---|
| **M6-01** | **ĐÃ ĐÓNG ĐÚNG** | **(a) Guard chép đúng nguyên văn điều kiện code:** draft dòng 210 ghi guard `:1276–1279` — `this.carrier` tồn tại, `p.side !== carrier.side`, `p` không phải GK, và không phải (`this.restartRestriction && this.carrier === this.restartRestriction.taker`). Code thật (`sim.ts:1275–1276`, grep -n xác nhận): `if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" && !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {` — **điều kiện chép đúng từng ký tự**; chỉ dải dòng trích lệch 1 dòng ở đầu (`if` mở ở :1275, không phải :1276 — xem M7-01, nit trích dẫn, không sai điều kiện). **(b) Lý do stale đúng code:** grep `defState = ` toàn `sim.ts` chỉ có :1212 (`if (!this.carrier) { p.defState = null; p.markTarget = null; }`), :1214 (clear khi cùng phe carrier — `markTarget` clear ở :1215, cùng nhánh), và :1305–1368 (trong khối defend). Không chỗ nào khác gán `defState`; guard chặn nhánh mà không clear — đúng như draft ghi. `markTarget` cùng cơ chế: grep `markTarget = ` chỉ :1078 (kickoff), :1212, :1215, :1306–1369 (trong khối defend) — trong cửa sổ restriction không có chỗ nào refresh `markTarget` ✓. **(c) Đường immediate pickup có thật:** `startRestart` — taker cách bóng < 1,5 m thì `pickupRestart` ngay, không đặt `restartPending`, không có pha `carrier = null` để :1212 clear state (code :3639–3640; draft trích :3641–3644 — xem M7-01, trích sai nhánh, cơ chế mô tả đúng). `pickupRestart` set `carrier = taker` + `restartRestriction` ở :3691 (goal_kick), :3694 (throw_in), :3697 (indirect_fk) ✓. Đường pending cũng vào cùng restriction (`:1622` pickup khi taker tới bóng) — nhưng đường pending CÓ pha `carrier = null` nên :1212 đã clear, chỉ đường immediate mới sinh stale ✓ (draft phân biệt đúng hai đường). **(d) Cơ chế rơi xuống đúng first-match-wins:** guard sai → nhánh defend không chạy; target mặc định vẫn là anchor (`tx = ax, ty = ay` ở :1190–1192); override restart chạy sau defend (:1492–1499, `restr = restartPending ?? restartRestriction`, taker → `(restr.x, restr.y)`, đối thủ trong vùng → `retreatTarget`, ngoài vùng giữ anchor) nên thắng defend theo last-wins — đúng thứ tự bảng (override trên defend). Run cũng tắt trong restriction (`:1242`: `else if (!restartPending && !restartRestriction && !injured)`) nên không có key `'run'` chen vào; flight cần `carrier = null`, loose-ball cần bóng rời — đều không xảy ra trong cửa sổ restriction ✓. Key rơi xuống `'override:restart:retreat'` (trong vùng) hoặc `'anchor'` (ngoài vùng) — đúng như draft ghi. **(e) Cửa sổ ~90 tick có căn cứ:** `decide()` ở :1881 (`if (this.carrier && tick % 90 === 0)`) — taker phát bóng ở kỳ decide; restriction clear khi delivery ở :2529 (`restartRestriction = null` khi pass của taker). "~90 tick" là chặn trên tới kỳ decide tiếp theo nếu taker phát bóng ngay ở kỳ đó (xem ghi chú N7-02). **(f) Ca test T-L8-01a đã thêm ở cả §8 (dòng 361) và §11 (dòng 458):** đối thủ `defState = 'Pressing'` từ tick trước, restriction bắt đầu bằng immediate pickup (taker < 1,5 m) → tick đầu restriction phải cho key `'anchor'` (hoặc `'override:restart:retreat'` nếu trong vùng), không phải `'defend:Pressing:-'` ✓. Nhánh `'anchor'` phân biệt được fix với không-fix (xem R7-01 về nhánh retreat). |
| **N6-01** | **ĐÃ ĐÓNG ĐÚNG** | Câu hệ quả `approachDist` có trong "Lưu ý key GK" (§4.2 bước 2, dòng 214), đủ mọi yếu tố QC6 yêu cầu: tick reset `gkState` (`:1462–1464`, `dangerAttack ≤ 73`), `approachDist` đo tới target anchor trong khi các tick sau là sweep thật (target `(ax, clamp(ballY, 30, 38))`, lệch tới ~4 m theo y so với anchor `(ax, ay)`), sai số bị chặn ~4 m, episode GK hiếm trong quần thể G-L8-4b, chấp nhận như giới hạn đã biết, không tách episode riêng cho tick reset ✓. Đối chiếu code: reset ở :1462–1464 (`else if (p.gkState === "Preparing for Save" || "Diving" || "Coming Out") { p.gkState = "Standing"; gkShotHandled = true; }`, đóng nhánh :1465) ✓; sweep :1473–1477 (`if (dangerAttack <= 73 && !gkShotHandled) { tx = ax; ty = clamp(this.ballY, 30, 38); ... }`) ✓; comment code "ty chỉ dời trong [30, 38] (±4 m quanh tâm khung thành)" khớp lệch ~4 m ✓. |
| **N6-02** | **ĐÃ ĐÓNG ĐÚNG** | Parenthetical ngoại lệ hold-still có trong hàng `carrier` (§4.2 bước 2, dòng 203), đủ mọi yếu tố: carrier là GK hoặc restart-taker giữ yên ở `:1693–1698`, `vx = vy = 0`, không gọi `movePlayer`, không tính `episodeKey`, không ghi hook ở tick đó; episode đóng băng rồi tiếp tục sau khi rê lại ✓. Đối chiếu code: nhánh hold-still `if (c.input.position === "GK" || (this.restartRestriction && this.restartRestriction.taker === c))` ở :1694–1695, `c.vx = 0` :1696, `c.vy = 0` :1697, `movePlayer` chỉ ở nhánh `else` (:1704) ✓ — dải trích :1693–1698 lệch 1 dòng ở đầu (:1693 là dòng comment, `if` mở ở :1694; xem M7-01, nit). |
| **N6-03** | **ĐÃ ĐÓNG ĐÚNG** (với 1 tàn dư cùng mẫu ở field bên cạnh — xem N7-01) | Wording "init" của **`prevDist`** đã đồng bộ một nghĩa thống nhất ở cả hai chỗ QC6 chỉ định: §4.1 dòng 173 — "init 0 lúc tạo player, tick đầu episode ghi đè bằng `dist`"; §9.1 G-L8-4b (dòng 384) — "tick đầu episode ghi đè bằng `dist` để không ghi nhầm tick đầu" ✓. Câu reset §4.1 dòng 182 ("về giá trị init như lúc tạo player: `prevDist = 0`") nay nhất quán với nghĩa mới, không cần sửa ✓. Chuỗi cũ "init = dist ở tick đầu của episode" chỉ còn 1 lần — trong hàng changelog N6-03 dòng 17 trích lại wording cũ, không phải khẳng định hiện hành ✓ (đúng như FIX-QC-L8-6 ghi). Tàn dư: dòng 176 (`approachDist`) vẫn dùng chữ "init" theo nghĩa cũ — xem N7-01, không thuộc phạm vi N6-03 (chỉ hỏi `prevDist`). |
| **N6-04** | **ĐÃ ĐÓNG ĐÚNG** (với 1 dòng biên của dải penalty — xem M7-01) | Trích dẫn placement đã sửa thành dải block khớp §3 ở cả 3 chỗ hiện hành: §3 (dòng 152/154/155), §4.1 (dòng 181), §8 REQ-L8-01 (dòng 361) — `:1074–1077` / `:2992–3004` / `:3191–3194` ✓. Đối chiếu code: kickoff `p.vx = 0` :1076, `p.vy = 0` :1077 (trong :1074–1077) ✓; wall `p.vx = 0` :3193, `p.vy = 0` :3194 (trong :3191–3194) ✓; penalty `p.vx = 0` :3004 (trong :2992–3004) ✓. **Đính chính của fix report ĐÚNG:** grep `vx = 0` toàn `sim.ts` chỉ có :3004 trong vùng penalty; :3003 là `}` đóng nhánh `if (d < 9.15)` (sed :2990–3006 xác nhận) — QC6 ghi `:3003–3004` lệch 1 dòng, FIX-QC-L8-6 §3 đính chính đúng. Dải block penalty :2992–3004 bao đúng `vx = 0` ở :3004 nhưng **không bao `p.vy = 0` ở :3005** — xem M7-01. Dòng lịch sử v5→v6 giữ nguyên theo tiền lệ (changelog lịch sử không sửa) ✓. |

**Tổng: 5/5 ĐÃ ĐÓNG ĐÚNG (M6-01, N6-01, N6-02, N6-03, N6-04).**

---

## §2. Findings MỚI trong v7

### Cần sửa

#### M7-01 — Trích dẫn dòng của đường immediate pickup sai nhánh: `:3641–3644` là nhánh `else` (pending), không phải nhánh pickup — và 3 dải trích khác lệch 1 dòng

- **File/mục:** `DRAFT-L8.md` — changelog v6→v7 (dòng 14), bằng chứng tính lại (dòng 20), hàng `defend` §4.2 (dòng 210), §8 REQ-L8-01 (dòng 361); kèm §3 (dòng 154) + hàng `carrier` (dòng 203).
- **Bằng chứng — (a) trích sai nhánh (lỗi chính):** grep -n xác nhận `if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) {` ở **:3639**, `this.pickupRestart(tick, kind, side, taker, cornerZone);` ở **:3640**. Dải draft trích `:3641–3644` là:
  - :3641 `} else {`
  - :3642 `this.carrier = null;`
  - :3643 `this.restartPending = { kind, side, x: this.ballX, y: this.ballY, taker, cornerZone };`
  - :3644 `}`
  
  tức đúng nhánh **pending** — nhánh làm điều ngược lại với câu draft viết ("gọi `pickupRestart` ngay, không đặt `restartPending`, không có pha `carrier = null`"). Người đọc đi theo trích dẫn sẽ thấy code đặt `restartPending` + `carrier = null` và có thể kết luận ngược lại rằng cơ chế M6-01 là sai. **Cơ chế mô tả trong câu là đúng** (nhánh pickup :3639–3640 có thật, FIX-QC-L8-6 §3 đã đọc đúng vùng :3630–3650 nhưng ghi sai dải thành :3641–3644 — lỗi này có từ QC6 §2 M6-01, FIX v7 chỉ chép lại, không phải lỗi mới của riêng v7). Sửa thành `:3639–3640` (nhánh pickup) hoặc `:3639–3644` (cả `if/else`) ở cả 4 chỗ (dòng 14, 20, 210, 361). Không đổi cơ chế, không đổi guard, không đổi test — chỉ trích dẫn.
- **Bằng chứng — (b) 3 dải trích lệch 1 dòng (cùng lần sửa):**
  - Guard defend: `if` mở ở **:1275**, điều kiện tiếp ở :1276 — draft trích `:1276–1279` (điều kiện chép đúng nguyên văn, chỉ dải bắt đầu muộn 1 dòng). Sửa thành `:1275–1276` (dòng 14, 20, 210).
  - Carrier hold-still: `if` mở ở **:1694–1695** (`c.vx = 0` :1696, `c.vy = 0` :1697) — draft trích `:1693–1698` (:1693 là dòng comment). Sửa thành `:1694–1699` (dòng 16, 20, 203).
  - Penalty block: `p.vy = 0` ở **:3005**, ngoài dải draft trích `:2992–3004` (chỉ bao tới `p.vx = 0` ở :3004). Sửa thành `:2992–3005` (§3 dòng 154, §4.1 dòng 181, §8 dòng 361). Kickoff (:1074–1077 bao :1076–1077) và wall (:3191–3194 bao :3193–3194) đã đúng, không sửa.
- **Phạm vi ảnh hưởng:** chỉ trích dẫn — không đổi spec, không đổi cổng/band, không đổi test. Nhưng đây là trích dẫn của chính cơ chế headline của v7 (M6-01), và lỗi (a) trỏ nhầm sang nhánh đối lập nên không thể để nguyên như nit "dòng trong block" của N6-04 (ở đó dải trích vẫn nằm trong đúng block). Sửa cơ học 4 + 3 chỗ, verify bằng grep.
- **Lưu ý khi sửa:** hàng changelog v6→v7 sửa luôn trong lúc nó còn là changelog hiện hành của v8 (trước khi đóng băng thành lịch sử theo tiền lệ FIX-QC-L8-6 §4). FIX-QC-L8-6.md §3 cũng mang trích `:3641–3644` sai — đó là file lịch sử của vòng sửa, **không sửa** (ghi nhận ở đây để vòng sau khỏi chép lại).

### Khuyến nghị

#### R7-01 — Ca test T-L8-01a mới: nhánh `'override:restart:retreat'` không phân biệt được fix với không-fix — cần chốt setup ngoài vùng restart để assertion có nghĩa

- **Bằng chứng:** thứ tự first-match-wins đặt override TRÊN defend. Đối thủ trong vùng restart: không-fix cho `'override:restart:retreat'` (override thắng defend dù `defState` stale) — có-fix cũng cho `'override:restart:retreat'`. Hai implementation cho cùng key ở nhánh này → test pass cả hai bên, không chứng minh được guard. Chỉ nhánh `'anchor'` (đối thủ ngoài vùng) mới phân biệt: không-fix → `'defend:Pressing:-'`, có-fix → `'anchor'`.
- **Cách sửa (v8, 1 câu):** trong T-L8-01a (§8 + §11), chốt setup đối thủ **ngoài vùng restart** cho assertion chính (`'anchor'`), và ghi rõ ca trong vùng (`'override:restart:retreat'`) chỉ là sanity check không phân biệt, không phải bằng chứng fix. Không đổi kỳ vọng, không đổi cơ chế.

### Ghi chú nhỏ (không lập finding riêng)

- **N7-01 — Tàn dư wording "init" ở field `approachDist` (§4.1 dòng 176):** comment ghi "init = dist ở tick đầu" — cùng mẫu hai-nghĩa mà N6-03 vừa dọn cho `prevDist` (giá trị init lúc tạo player của `approachDist` là 0 theo câu reset dòng 182, không phải `dist`). Sửa 1 cụm thành "tick đầu episode ghi đè bằng `dist`" cho đồng bộ. Không ảnh hưởng cơ chế.
- **N7-02 — Cửa sổ "~90 tick" giả định taker phát bóng ngay ở kỳ `decide()` tiếp theo:** căn cứ có thật — `decide()` mỗi 90 tick (:1881) + restriction clear khi delivery (:2529). Vòng này chưa xác minh `decide()` có bắt buộc phát bóng ở kỳ đó hay có thể giữ bóng qua thêm chu kỳ 90 tick (vd. GK `Holding Ball`). Chỉ ảnh hưởng ước lượng độ dài cửa sổ, không ảnh hưởng guard/test — ghi nhận để vòng implement lưu ý, không cần sửa draft ngay.

---

## §3. Trả lời trực tiếp các câu hỏi kiểm tra của task

| Câu hỏi | Trả lời |
|---|---|
| M6-01: guard đầy đủ của nhánh defend đã thêm vào hàng `defend` chưa? | **Có** (dòng 210): `defState` và cả ca pressing-alternative bằng `(tx, ty)` trùng carrier chỉ được tính khi guard `:1276–1279` đúng ở tick đó — đủ 4 điều kiện. |
| M6-01: guard `:1276–1279` có đúng nguyên văn như draft chép không? | **Điều kiện đúng nguyên văn từng ký tự** (`if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" && !(this.restartRestriction && this.carrier === this.restartRestriction.taker))`); **dải dòng lệch 1** — `if` mở ở :1275, điều kiện ở :1275–1276 (xem M7-01(b)). |
| M6-01: khi đang restriction thì `defState`/`markTarget` stale bị bỏ qua, key rơi xuống override (retreat) hoặc `anchor` — cơ chế rơi xuống có đúng với first-match-wins không? | **Đúng.** Target mặc định là anchor (:1190–1192); override restart (:1492–1499) chạy sau defend nên thắng theo last-wins = đứng trên defend trong first-match-wins; run tắt trong restriction (:1242); flight/loose-ball không xảy ra khi carrier tồn tại. |
| M6-01: lý do (guard chặn nhánh mà không clear state, chỉ clear ở `:1212`/`:1214`) có đúng code không? | **Đúng.** Grep `defState = ` = chỉ :1212, :1214, :1305–1368; grep `markTarget = ` = chỉ :1078, :1212, :1215, :1306–1369. (Chi tiết: `markTarget` clear cùng-phe ở :1215, `defState` ở :1214 — cùng nhánh, không ảnh hưởng kết luận.) |
| M6-01: đường immediate pickup (`startRestart` `:3641–3644`, taker < 1,5 m → `pickupRestart` set carrier=taker + restriction `:3691–3697`, không qua pending `carrier=null`) có đúng không? | **Cơ chế đúng; dải dòng trích sai nhánh** (xem M7-01(a)): pickup thật ở :3639–3640; :3641–3644 là nhánh `else` đặt `restartPending`. Restriction set ở :3691/:3694/:3697 ✓. |
| M6-01: cửa sổ ~90 tick có căn cứ không? | **Có** — `decide()` :1881 (`tick % 90 === 0`) + clear restriction khi delivery :2529. Chặn trên tới kỳ decide tiếp theo nếu phát bóng ngay ở kỳ đó (xem N7-02). |
| M6-01: ca test T-L8-01a đã thêm ca restriction chưa? | **Có, cả §8 (dòng 361) và §11 (dòng 458)** — đối thủ `defState='Pressing'` từ tick trước, restriction bằng immediate pickup → tick đầu phải cho `'anchor'` (hoặc `'override:restart:retreat'` nếu trong vùng), không phải `'defend:Pressing:-'`. |
| N6-01: câu hệ quả `approachDist` ở tick reset `gkState` đã thêm vào "Lưu ý key GK" chưa? | **Có** (dòng 214) — đủ: tick reset :1462–1464, `dangerAttack ≤ 73`, đo tới anchor trong khi sau đó là sweep thật, lệch tới ~4 m theo y, sai số bị chặn, episode GK hiếm, chấp nhận như giới hạn đã biết. |
| N6-02: parenthetical ngoại lệ hold-still đã thêm vào hàng `carrier` chưa? | **Có** (dòng 203) — GK hoặc restart-taker giữ yên :1693–1698, `vx = vy = 0`, không gọi `movePlayer`, không tính `episodeKey`, không ghi hook. |
| N6-03: wording "init" của `prevDist` đã đồng bộ chưa? | **Có** — §4.1 dòng 173 + §9.1 dòng 384 cùng nghĩa "init 0 lúc tạo player; tick đầu episode ghi đè bằng `dist`". (Tàn dư cùng mẫu ở `approachDist` dòng 176 — xem N7-01.) |
| N6-04: trích dẫn placement đã sửa thành dải block khớp §3 chưa? | **Có** — `:1074–1077` / `:2992–3004` / `:3191–3194` ở §3 + §4.1 + §8. (Dải penalty thiếu `vy = 0` ở :3005 — xem M7-01(b).) |
| N6-04: đính chính của fix report (penalty `vx = 0` ở `:3004–3005`, không phải `:3003–3004`; `:3003` là `}`) — tự grep xác minh? | **Đính chính ĐÚNG.** Grep `vx = 0` toàn `sim.ts`: trong vùng penalty chỉ có :3004; sed :2990–3006 cho thấy :3003 là `}` đóng `if (d < 9.15)`, `p.vx = 0` :3004, `p.vy = 0` :3005. |
| Holes mới: guard defend mới có làm mất kind `'defend'` thật trong ca restriction nhưng đối thủ KHÔNG phải taker không? | **Không mất kind thật — không có ca đó trong code.** Khi restriction chạy, carrier CHÍNH LÀ taker (restriction chỉ set cùng `carrier = taker` ở :3691/:3694/:3697; clear cùng lúc với `carrier = null` khi delivery ở :2529; không có cửa sổ nào restriction tồn tại mà carrier ≠ taker — grep `restartRestriction = ` chỉ 5 chỗ trên). Guard chặn defend cho mọi đối thủ trong cửa sổ đó là đúng hành vi engine (comment code :1278–1280: "opponents hold shape… they do not chase the taker"), không phải mất mát do draft thêm vào. Đối thủ pressing taker trong cửa sổ này không tồn tại trong engine — key rơi xuống retreat/anchor là đúng. |
| Holes mới: ca test T-L8-01a mới có phân biệt được fix với không-fix không? | **Có — ở nhánh `'anchor'`; không — ở nhánh retreat** (xem R7-01). Không-fix cho `'defend:Pressing:-'` khi đối thủ ngoài vùng; có-fix cho `'anchor'`. Nhánh `'override:restart:retreat'` (trong vùng) cho cùng key cả hai bên vì override đứng trên defend — cần chốt setup ngoài vùng để assertion phân biệt. |

---

## §4. Bằng chứng code (đối chiếu trực tiếp, vòng 7)

- Guard defend `sim.ts:1275–1276` (nguyên văn, grep -n xác nhận dòng 1275 mở `if`): `if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" && !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {` — kèm comment :1278–1280 "during a restart restriction the dead ball cannot be pressed — opponents hold shape (and retreat out of the zone via the override below), they do not chase the taker".
- `defState = `: :1212, :1214, :1305, :1310, :1340, :1344, :1349, :1356, :1364, :1368 (grep toàn file). `markTarget = `: :1078, :1212, :1215, :1306, :1311, :1351, :1357, :1365, :1369.
- Pressing :1307–1311: `} else if (d < holdRadius) { tx = this.carrier.x; ty = this.carrier.y; p.defState = isDefender ? "Pressing" : null; p.markTarget = null; }`; `isDefender` :1287 = DC/DL/DR/DM.
- Anchor mặc định :1190–1192 (`const [ax, ay] = this.adjustedAnchor(p); let tx = ax; let ty = ay;`); run tắt trong restriction :1242 (`else if (!this.restartPending && !this.restartRestriction && !p.injured)`).
- Override restart :1492–1499 (`const restr = this.restartPending ?? this.restartRestriction; if (restr) { if (p === restr.taker) { tx = restr.x; ty = restr.y; } else if (p.side !== restr.side && this.inRestartZone(...)) { [tx, ty] = this.retreatTarget(...); } }`).
- Immediate pickup :3639–3640 (`if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) { this.pickupRestart(tick, kind, side, taker, cornerZone); } else { this.carrier = null; this.restartPending = {...}; }` — nhánh `else` ở :3641–3644); pickup từ pending :1622 (cùng `pickupRestart`, có pha `carrier = null` trước đó nên :1212 đã clear).
- Restriction set :3691 (goal_kick), :3694 (throw_in), :3697 (indirect_fk); clear khi delivery :2529; `clearRestartStates` :3608–3611.
- GK reset :1462–1464 (đóng nhánh :1465); sweep :1473–1477 (`tx = ax; ty = clamp(this.ballY, 30, 38);`).
- Carrier hold-still :1694–1699 (`if (c.input.position === "GK" || (this.restartRestriction && this.restartRestriction.taker === c)) { c.vx = 0; c.vy = 0; ... } else { ... movePlayer(c, gx, PITCH_WIDTH / 2); ... }` — `movePlayer` ở :1704).
- `decide()` :1881 (`if (this.carrier && tick % 90 === 0)`).
- Placement `vx = 0` (grep toàn file): kickoff :1076–1077, penalty :3004–3005, wall :3193–3194 (+ :1696 carrier hold-still, :2980/:2984 taker/gk penalty setup, :3158 wall taker — ngoài phạm vi N6-04).

## §5. Đếm findings vòng 7

| Loại | Số lượng | Mã |
|---|---|---|
| Chặn (mới) | **0** | — |
| Cần sửa (mới) | **1** | M7-01 (trích dẫn dòng immediate pickup sai nhánh `:3641–3644` → `:3639–3640` + 3 dải trích lệch 1 dòng) |
| Khuyến nghị (mới) | **1** | R7-01 (chốt setup T-L8-01a ngoài vùng restart để assertion phân biệt fix/không-fix) |
| Ghi chú nhỏ | **2** | N7-01 (`approachDist` còn wording "init" nghĩa cũ, dòng 176), N7-02 (cửa sổ ~90 tick giả định delivery ngay ở kỳ decide tiếp theo — chưa xác minh) |
| QC6: ĐÃ ĐÓNG ĐÚNG | 5/5 | M6-01, N6-01, N6-02, N6-03, N6-04 |

## Verdict: PASS (0 Chặn) — sửa M7-01 ở v8 rồi implement

Draft L8 v7 đã đóng đúng cả 5 điểm QC6 đặt ra, xác minh lại bằng code thật (không tin lời fix report suông): guard đầy đủ của nhánh defend có trong hàng `defend` với điều kiện chép đúng nguyên văn code, lý do stale đúng (chỉ clear ở :1212/:1214, không chỗ nào khác gán `defState`/`markTarget`), đường immediate pickup có thật, cơ chế rơi xuống override/anchor đúng first-match-wins, ca test restriction có ở §8 + §11 (M6-01); câu hệ quả `approachDist` ở tick reset GK có trong "Lưu ý key GK" (N6-01); ngoại lệ hold-still có trong hàng `carrier` (N6-02); wording "init" của `prevDist` đồng bộ một nghĩa ở §4.1 + §9.1 (N6-03); trích dẫn placement thành dải block khớp §3 (N6-04); đính chính penalty `vx = 0` ở :3004–3005 của fix report xác minh đúng bằng grep (`:3003` là `}`).

**Nhưng vòng kiểm bắt được 1 lỗi trích dẫn mới (M7-01):** dải `:3641–3644` mà draft v7 (chép từ QC6) trích cho đường immediate pickup thực ra là nhánh `else` đặt `restartPending` + `carrier = null` — nhánh đối lập với cơ chế được mô tả; nhánh pickup thật ở :3639–3640. Kèm 3 dải trích lệch 1 dòng (guard :1275–1276, hold-still :1694–1699, penalty block :2992–3005). Đây là lỗi trích dẫn, không phải lỗi cơ chế — guard, test và mọi số đều đúng — nên không thành Chặn. Sửa cơ học ở v8 (4 chỗ `:3641–3644` + 3 dải) rồi implement; re-QC hẹp M7-01 bằng grep là đủ, không cần QC lại toàn draft.

**Điều kiện tiếp theo:** sửa M7-01 (+ R7-01, N7-01 nếu rẻ) ở v8 rồi implement — không implement v7 nguyên trạng với trích dẫn nhánh sai trong cơ chế headline. Không tuyên bố `green_bug_free`.

---
*QC độc lập vòng 7 (hẹp 5 điểm v7 theo QC vòng 6 + holes mới do sửa v7 sinh ra), 2026-11-07. Không sửa DRAFT-L8.md, FIX-QC-L8-6.md hay bất kỳ file nào khác ngoài báo cáo này.*
