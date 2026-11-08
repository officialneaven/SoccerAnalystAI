# FIX REPORT — Sửa DRAFT L8 theo QC vòng 6 (QC-DRAFT-L8-6.md, verdict PASS)

- Ngày: 2026-11-07. Vòng sửa: draft v6 → v7 (CHƯA implement engine, CHƯA chạy A/B).
- Draft v6: `DRAFT-L8.md` md5 `811af0fee30cba285940a4b52a6b357f`, 488 dòng.
- QC vòng 6: `QC-DRAFT-L8-6.md` md5 `52e1f6da6ae16a690eddd26f600eda00`, 121 dòng, verdict PASS — 0 Chặn / 1 Cần sửa mới (M6-01) / 4 ghi chú nhỏ (N6-01→04). QC6 xác minh 6/6 điểm QC5 đã đóng đúng (M5-01→M5-04, R5-01, R5-02).
- Phương pháp sửa: đối chiếu lại code engine (`engine/src/sim.ts`) tại mọi dòng QC6 trích trước khi sửa (xem §3); **không mô phỏng mới** — mọi số đã có từ QC-DRAFT-L8-6.md §4 (mô phỏng độc lập của QC5 chạy lại, khớp từng chữ số).
- Kết quả: **5/5 findings đã áp** (1 Cần sửa + 4 ghi chú). Draft v7 chờ **re-QC hẹp M6-01** rồi mới implement — không implement v6 nguyên trạng. Không đổi cổng/band/cơ chế nào.

## §1. Bảng mapping finding → sửa → vị trí trong draft v7

### Cần sửa (1/1 đã áp)

| Finding | Vấn đề (tóm tắt) | Sửa trong v7 | Vị trí draft v7 | Bằng chứng |
|---|---|---|---|---|
| M6-01 | Hàng `defend` dùng `p.defState !== null`: `defState` stale trong cửa sổ restart restriction → ghi nhầm anchor drift thành `'defend'`. Guard `:1276–1279` chặn nhánh defend khi carrier chính là taker mà không clear state (chỉ clear ở `:1212`/`:1214`); đường immediate pickup (`startRestart` `:3641–3644`, taker < 1,5 m) vào restriction không qua pending `carrier = null` nên `defState` live-play đóng băng tới ~90 tick. Chỉ nhãn kind nhiễm (`vCurr` và median gộp không sai) nên không phải Chặn | Thêm guard đầy đủ của nhánh defend vào hàng `defend`: `defState` (và cả ca pressing-alternative bằng `(tx, ty)` trùng carrier — nhánh pressing `:1307–1311` nằm trong khối defend nên chỉ chạy khi guard đúng) chỉ được tính khi guard `:1276–1279` đúng ở tick đó — `this.carrier` tồn tại, `p.side !== carrier.side`, `p` không phải GK, **và không phải** (`this.restartRestriction && this.carrier === this.restartRestriction.taker`). Khi đang restriction thì `defState`/`markTarget` stale bị bỏ qua, key rơi xuống đúng hàng override (retreat, nếu trong vùng) hoặc `anchor`. Ghi rõ lý do (guard chặn nhánh mà không clear state) + đường immediate pickup + độ dài cửa sổ (~90 tick, tới kỳ `decide()` tiếp theo) + phạm vi ảnh hưởng (chỉ nhãn kind, phân tách theo `episodeKind` bị nhiễm). Thêm ca restriction vào T-L8-01a: đối thủ có `defState = 'Pressing'` từ tick trước, restriction bắt đầu bằng immediate pickup → tick đầu restriction phải cho key `'anchor'` (hoặc `'override:restart:retreat'` nếu trong vùng), không phải `'defend:Pressing:-'` | §4.2 bước 2 (hàng `defend` trong bảng `episodeKey` — điều kiện + ghi chú M6-01), §8 REQ-L8-01 (T-L8-01a), §11 T-L8-01a | §3: grep `defState = ` chỉ 3 nhóm (`:1212`, `:1214`, `:1305–1368`); guard `:1276–1279` nguyên văn; `startRestart` `:3641–3644` (`dist < 1,5` → `pickupRestart` ngay); `pickupRestart` `:3691–3697` set `carrier = taker` + `restartRestriction` |

### Ghi chú nhỏ (4/4 đã áp)

| Ghi chú | Sửa trong v7 | Vị trí draft v7 | Bằng chứng |
|---|---|---|---|
| N6-01 | Thêm một câu vào "Lưu ý key GK": nếu episode mở đúng ở tick reset `gkState` (`:1462–1464`, `dangerAttack ≤ 73`), `approachDist` đo tới target anchor trong khi các tick sau là sweep thật (target `(ax, clamp(ballY, 30, 38))`, lệch tới ~4 m theo y so với anchor `(ax, ay)`). Sai số bị chặn ~4 m, episode GK hiếm trong quần thể G-L8-4b — chấp nhận như giới hạn đã biết, không tách episode riêng cho tick reset | §4.2 bước 2 ("Lưu ý key GK") | §3: reset `:1462–1464` (`gkState` → Standing, `gkShotHandled = true`); sweep `:1473–1477` (`tx = ax`, `ty = clamp(ballY, 30, 38)`); comment code: `ty` chỉ dời trong [30, 38], ±4 m quanh tâm khung thành |
| N6-02 | Thêm parenthetical vào hàng `carrier`: ngoại lệ hold-still — carrier là GK hoặc restart-taker thì giữ yên ở `:1693–1698` (`vx = vy = 0`, không gọi `movePlayer` → không tính `episodeKey`, không ghi hook ở tick đó; episode đóng băng rồi tiếp tục sau khi rê lại) | §4.2 bước 2 (hàng `carrier` trong bảng `episodeKey`) | §3: `:1693–1698` — `if (c.input.position === "GK" \|\| (this.restartRestriction && this.restartRestriction.taker === c)) { c.vx = 0; c.vy = 0; ... } else { ... movePlayer(c, gx, PITCH_WIDTH / 2); }` |
| N6-03 | Đồng bộ wording "init" của `prevDist` thành một nghĩa thống nhất: **init 0 lúc tạo player; tick đầu episode ghi đè bằng `dist`** — sửa ở §4.1 (field comment) + §9.1 G-L8-4b (câu reset episode). Cơ chế không đổi: giá trị 0 không bao giờ bị đọc vì tick mở episode ghi đè trước mọi lần đọc hook. Câu reset v6 "về giá trị init như lúc tạo player: `prevDist = 0`" nay nhất quán với định nghĩa mới, không cần sửa | §4.1, §9.1 G-L8-4b | QC6 §2 N6-03 + §3 (cơ chế nhất quán, chỉ lệch wording); grep draft v7: chuỗi cũ "init = dist ở tick đầu của episode" chỉ còn 1 lần — trong chính hàng changelog N6-03 trích lại wording cũ, không phải khẳng định hiện hành |
| N6-04 | Sửa trích dẫn placement ở §4.1 + §8 thành dải block khớp §3 (`:1074–1077` / `:2992–3004` / `:3191–3194`). Dòng lịch sử v5→v6 giữ nguyên theo tiền lệ (changelog lịch sử không sửa — cùng tiền lệ FIX-QC-L8-5.md §4) | §4.1 (câu reset `vCurr`/`headingCurr`), §8 REQ-L8-01 | §3: `vx = 0` thật — kickoff `:1076–1077`, penalty `:3004–3005`, wall `:3193–3194` (xác minh bằng grep `vx = 0` + sed; xem đính chính QC6 ở §3) |

## §2. Số QC6 đã dùng trong v7 (không tính lại — trích nguyên từ QC-DRAFT-L8-6.md §4)

| Số | Giá trị | Nguồn |
|---|---|---|
| Cửa sổ restriction | tới ~90 tick (taker giữ bóng tới kỳ `decide()` tiếp theo) | QC6 §2 M6-01 |
| Tần suất restart | throw-in ~59/trận | QC6 §2 M6-01 (số L5c) |
| Lệch y sweep vs anchor | tới ~4 m | QC6 §2 N6-01; code sweep `ty = clamp(ballY, 30, 38)` |
| `vCurr` / median gộp trong cửa sổ restriction | không sai (chỉ nhãn kind nhiễm) | QC6 §2 M6-01 — lý do không phải Chặn |

Không mô phỏng mới trong vòng sửa này; không số mới nào được tính.

## §3. Đối chiếu code đã làm (trước khi sửa — xác minh lại mọi dòng QC6 trích)

| Dòng QC6 trích | Xác minh trên disk | Kết quả |
|---|---|---|
| `defState = ` chỉ `:1212`, `:1214`, `:1305–1368` | Grep `defState = ` toàn `sim.ts` | ĐÚNG: `:1212` (`if (!this.carrier) { p.defState = null; p.markTarget = null; }`), `:1214` (clear khi cùng phe carrier), `:1305` (Jockeying), `:1310` (Pressing/`null`), `:1340` (Covering), `:1344` (Holding Line), `:1349` (Guarding), `:1356` (Marking), `:1364` (Holding Line/Guarding), `:1368` (`null`). Không chỗ nào khác gán `defState` |
| Guard defend `:1276–1279` | Đọc `:1270–1280` | ĐÚNG nguyên văn: `if (this.carrier && p.side !== this.carrier.side && p.input.position !== "GK" && !(this.restartRestriction && this.carrier === this.restartRestriction.taker)) {` — kèm comment "during a restart restriction the dead ball cannot be pressed". Guard trong draft v7 chép đúng điều kiện này, không bịa điều kiện mới |
| Immediate pickup `:3641–3644` | Đọc `:3630–3650` | ĐÚNG: `if (dist(taker.x, taker.y, this.ballX, this.ballY) < 1.5) { this.pickupRestart(tick, kind, side, taker, cornerZone); } else { this.carrier = null; this.restartPending = {...}; }` — nhánh pickup không đặt `restartPending`, không có pha `carrier = null` để `:1212` clear `defState` |
| Restriction set `:3691–3697` | Đọc `:3683–3697` + grep `restartRestriction` | ĐÚNG: `pickupRestart` set `this.carrier = taker` + `this.restartRestriction = { kind, side, taker, ... }` ở `:3691` (goal_kick), `:3694` (throw_in), `:3697` (indirect_fk); clear restriction khi delivery ở `:2529` |
| GK reset `:1462–1464` | Đọc `:1460–1466` | ĐÚNG: `else if (p.gkState === "Preparing for Save" \|\| p.gkState === "Diving" \|\| p.gkState === "Coming Out") { p.gkState = "Standing"; gkShotHandled = true; }` |
| GK sweep `:1473–1477` | Đọc `:1468–1478` | ĐÚNG: `if (dangerAttack <= 73 && !gkShotHandled) { tx = ax; ty = clamp(this.ballY, 30, 38); ... }`; comment code: `ty` chỉ dời trong [30, 38] (±4 m quanh tâm khung thành) → lệch tối đa ~4 m theo y so với anchor `(ax, ay)` như N6-01 ghi |
| Carrier hold-still `:1693–1698` | Đọc `:1690–1705` | ĐÚNG: `if (c.input.position === "GK" \|\| (this.restartRestriction && this.restartRestriction.taker === c)) { c.vx = 0; c.vy = 0; this.ballX = c.x; this.ballY = c.y; } else { ... this.movePlayer(c, gx, PITCH_WIDTH / 2); ... }` — nhánh hold-still không gọi `movePlayer` nên không tính `episodeKey`, không ghi hook ở tick đó |
| Placement `vx = 0`: kickoff `:1076–1077`, penalty `:3003–3004` (QC6), wall `:3193–3194` | Grep `vx = 0` + sed `:1073–1078`, `:2986–3006`, `:3188–3195` | ĐÚNG 2/3, **đính chính 1 dòng của QC6**: kickoff `p.vx = 0` ở `:1076`, `p.vy = 0` ở `:1077` ✓; wall `p.vx = 0` ở `:3193`, `p.vy = 0` ở `:3194` ✓; penalty `p.vx = 0` ở **`:3004`**, `p.vy = 0` ở **`:3005`** — QC6 ghi `:3003–3004` lệch 1 dòng: `:3003` là `}` đóng nhánh `if (d < 9.15)`, không phải dòng `vx = 0` (grep `vx = 0` toàn file chỉ có `:3004` trong vùng penalty). Draft v7 trích dải block `:2992–3004` (khớp §3, bao đúng `:3004`) nên không bị ảnh hưởng; đính chính này chỉ ghi ở đây để re-QC khỏi đi tìm `vx = 0` ở `:3003` |
| §3 đã đúng từ v6 | Đọc §3 | Kickoff `:1074–1077`, penalty `:2992–3004`, wall `:3191–3194` — cả 3 dải đã bao đúng dòng `vx = 0`, không cần sửa |

## §4. File thay đổi trong vòng sửa này (chỉ trong cycle dir L8 — KHÔNG sửa engine, BASELINE, QC-1→6, FIX-QC-L8-1→5)

| File | Thay đổi | md5 sau sửa |
|---|---|---|
| `DRAFT-L8.md` | Viết lại v7 (changelog v6→v7 đầu file + header/§1/footer đổi v6→v7; §4.1 N6-03 + N6-04; §4.2 bước 2: hàng `carrier` N6-02, hàng `defend` M6-01, "Lưu ý key GK" N6-01; §8 REQ-L8-01 N6-04 + ca test M6-01; §9.1 N6-03; §11 T-L8-01a ca test M6-01; 502 dòng) | `82077a0a1d3c060c8cad4cd5f9d7b70a` |
| `FIX-QC-L8-6.md` | File này — mapping + bằng chứng đối chiếu code (không mô phỏng mới) | — (md5 của file này ghi trong báo cáo bàn giao cho parent, không tự ghi trong file để tránh tự tham chiếu) |

Không sửa: `BASELINE-L8.md`, `QC-DRAFT-L8-1.md` … `QC-DRAFT-L8-6.md` (`52e1f6da6ae16a690eddd26f600eda00`), `FIX-QC-L8-1.md` … `FIX-QC-L8-5.md` (`a83076cd1370e7e3bac07d5be483efd1`), code engine, script đo baseline, `sim-g-l8-4b-v4.py`.

Verify sau sửa (grep toàn draft v7): "draft v7" ở header/§1/footer; "re-QC hẹp M6-01" ở header/§1/footer + changelog v6→v7; "ca restriction M6-01" = 2 lần (§8 + §11); chuỗi cũ "init = dist ở tick đầu của episode" chỉ còn 1 lần — trong hàng changelog N6-03 trích lại wording cũ; "guard `:1276–1279`" có ở hàng `defend`; dải placement `:1074–1077` / `:2992–3004` / `:3191–3194` có ở §3 (đã đúng từ v6) + §4.1 + §8. Không đổi cổng/band/cơ chế nào: band G-L8-4b vẫn [2,0, 4,2] PROVISIONAL; ngưỡng đuôi < 10% vẫn PROPOSED; ABRAKE vẫn 4,0; thứ tự ưu tiên episode không đổi (guard chỉ làm rõ điều kiện hàng `defend` đã ngầm đòi hỏi).

## §5. Finding nào chưa áp được — KHÔNG CÓ

5/5 findings đã áp trong draft v7 (1 Cần sửa M6-01 + 4 ghi chú N6-01→04). Không finding nào bỏ lại với lý do. Hai điểm ghi nhận thêm (không phải finding chưa sửa):

1. **Đính chính 1 dòng trích của QC6 (N6-04):** penalty `vx = 0` ở `:3004–3005`, không phải `:3003–3004` như QC6 ghi (`:3003` là `}` đóng nhánh). Draft v7 trích dải block `:2992–3004` nên không bị ảnh hưởng; re-QC hẹp chỉ cần kiểm dải block, không cần kiểm dòng `:3003`.
2. **Dòng lịch sử v5→v6 giữ nguyên** — hàng M5-01 trong changelog v5→v6 vẫn trích (`:1074`, `:2992`, `:3193`) theo tiền lệ FIX-QC-L8-5.md §4 (changelog lịch sử không sửa); trích dẫn đúng nay nằm ở §4.1 + §8 (phần hiện hành).

Các mục còn mở là câu hỏi cho re-QC hẹp M6-01 / implement / A/B (không phải finding chưa sửa): re-QC hẹp chỉ M6-01 (theo QC6 §5 "Điều kiện tiếp theo"); implement theo §14 draft; T-L8-00 fail-check trước implement.

---
*Fix report v6→v7, 2026-11-07. Draft v7 chờ re-QC độc lập hẹp M6-01 trước khi implement. Không tuyên bố Done/green_bug_free.*
