# Re-QC vòng 6 — AMEND-E (L6) — nháp đã sửa lần 5

- **Nháp:** `design-offball-runs-AMEND-E-DRAFT.md` — 440 dòng, md5 `2388cfd3d4c53bd24b103f35259bc921` (khớp bản giao).
- **QC-5:** `qc-amend-E-5.md` (FAIL — B1 + N1).
- **Phạm vi vòng 6:** B1 (tiền điều kiện flight + guard event/flight, kể cả lệch khỏi chỉ dẫn QC-5) + N1 (trích dẫn anchor) + nhất quán. Các vòng trước đã sửa đúng và kiểm chứng độc lập — không soát lại toàn bộ nháp.
- **Phương pháp:** QC độc lập — tính lại từ code thật (`engine/src/sim.ts`, bản trên disk), không tin lời nháp hay lời fixer. Không sửa nháp, không sửa code, không chạy sim production.
- **Verdict: PASS** — 0 finding chặn, 2 finding không chặn (N1, N2). Nháp đủ để triển khai trên nền L5c sau khi L5c hạ cánh. N1/N2 nên sửa trong nháp trước khi implement (N1 = viết lại một câu giải thích; N2 = thêm một assert một dòng vào guard) — cả hai đều không chặn vì spec chuẩn tắc (normative) đúng; N2 nên được thêm khi viết test.

---

## 1. B1 — Tiền điều kiện flight + guard event/flight (§4 T1(c), dòng 340)

### 1.1 Cơ chế flight — kiểm chứng từ code thật: ĐÚNG

| Khẳng định trong nháp | Kiểm chứng trên code |
|---|---|
| `flight` là private | `sim.ts:392` — `private flight: Flight \| null = null` ✓ |
| `launchFlight` set `this.carrier = null` | `sim.ts:2412` — `this.carrier = null` ✓; comment `sim.ts:872` "carrier is ALWAYS null during a flight" ✓ |
| `step()` gọi `advanceFlight` TRƯỚC `decide` | `sim.ts:1541` (`advanceFlight`) trước `sim.ts:1771` (`if (this.carrier && tick % 90 === 0) { this.decide(tick); }`) ✓ |
| Receipt có kiểm soát → `carrier = target` | `sim.ts:2624` (`this.carrier = target`) trong `resolvePassFlight` ✓ |
| First-touch lost → `changePossession` | `sim.ts:2620` ✓ |
| Bóng ra ngoài → carrier vẫn null | `sim.ts:2470` — `pass_failed` "ball out of play", không gán carrier ✓ |
| Event "pass" chỉ nổ ở lúc receipt | `sim.ts:2659` — `this.emit(tick, "pass", ...)` trong `resolvePassFlight`, không có emit "pass" nào ở launch ✓ → không dùng được làm guard sau `step(T)`; nháp đúng khi không dùng nó |
| `flight.passer` / `flight.targetPlayer` quan sát được | `launchFlight` spread `...extra` vào flight (`sim.ts:2306` chuyền GK, `:2347` chuyền thường đều truyền `{ passer: c, targetPlayer: target }`); interface `Flight` có `passer?: Player; targetPlayer?: Player` (`sim.ts:286–287`) ✓ |
| Không flight lúc đặt → `advanceFlight` là no-op | `advanceFlight` chỉ chạy khi `this.flight` non-null; flight null → không làm gì ✓ |
| Không flight nào được tạo GIỮA lúc đặt và `decide(T)` | Movement loop không launch flight — flight chỉ launch từ `decide()` (pass/shot/corner) và `pickupRestart` (corner delivery, chỉ khi `restartPending` tồn tại — placement tick loại `restartPending`). Trong `step(T)`, trước `decide` chỉ có: movement loop → loose-ball win → restart pickup (no-op vì không có pending) → injury check → `advanceFlight` (no-op) → 8s check → dribble → tackle check → `decide` ✓ |

### 1.2 Giới hạn chờ 900 tick — ĐỦ (đã tính lại)

Chuỗi xấu nhất một chu kỳ restart (từ lúc bắt đầu chờ):

| Đoạn | Tối đa (tick) | Căn cứ |
|---|---|---|
| Flight đang bay resolve | 248 | `passFlightCap = max(90, ceil(dist/20×30×1.5))` — 110m → `ceil(247.5)` = 248; corner 90, shot 150 |
| Restart taker đi bộ tới bóng | ~150 | Taker SPRINT tới bóng (`sim.ts:815–818`: `restartPending && p === taker → effort = "sprint"`); taker là ứng viên gần spot nhất, thường < 20m, sprint ~8 m/s → ≤ ~75 tick; lấy biên 150 cho 40m |
| Tới decide tick delivery | ≤ 90 | Decide mỗi 90 tick |
| Delivery flight resolve | 248 | Như trên (chuyền GK dài) |
| Tới decide tick đặt sạch | ≤ 90 | Decide mỗi 90 tick |
| **Tổng** | **826 < 900** | ✓ |

Hai chu kỳ restart liên tiếp sẽ vượt 900 — nhưng đó là sự kiện xác suất thấp (delivery phải ra ngoài hai lần liên tiếp) và chế độ fail là **fail setup trung thực** (không phải fail cờ), đúng như nháp ghi. 900 tick là đủ cho trường hợp xấu nhất thực tế.

### 1.3 Lệch khỏi chỉ dẫn QC-5 — FIXER ĐÚNG, ĐÃ KIỂM CHỨNG

QC-5 yêu cầu guard "sau `step(T)`, assert `(sim as any).carrier === gk`". Fixer cho rằng guard đó SAI như đã viết. **Kiểm chứng: fixer đúng.**

Trên đường cờ thổi, `decide()` gọi `takeIndirectFreeKick` (`sim.ts:2142`) → `startRestart` → `pickupRestart`:
- `sim.ts:3575` — `this.carrier = taker` (taker phòng ngự, nếu taker trong 1,5m của spot);
- `sim.ts:3543` — `carrier = null` + `restartPending` (nếu taker xa hơn 1,5m).

Cả hai nhánh đều khiến `carrier !== gk` sau `step(T)` **ngay cả trên code đúng, ở chính đường success**. Assert carrier sau `step(T)` sẽ FAIL trên code đúng. Guard thay thế (đọc event + flight, không đọc trạng thái carrier) là đúng: trên đường cờ thổi, `decide()` `return` ngay sau `takeIndirectFreeKick` (`sim.ts:2143`) nên không flight nào được launch cùng tick với cờ — event và flight là hai trạng thái loại trừ lẫn nhau ở tick T.

### 1.4 T3 hưởng theo qua điều kiện (4) — ĐÚNG

- §2.6 dòng 226: "dựng kick bằng cùng mẫu điều kiện (4) của T1(c)" cho T3 bước (ii); bước (i) KHÔNG chịu expose (run pre-kick issue trong movement loop, không qua decide).
- §4 T3 dòng 342: "cách dựng kick bước (ii) theo điều kiện (4) T1(c)".
- T3 không có đường riêng nào bypass điều kiện (4). Fix ở T1(c) bao cả T3, không cần sửa riêng. ✓

(Lưu ý: changelog QC-4 dòng 49 trích "T3 (§2.6 dòng 219; §4 dòng 335)" — hai số dòng đó nay đã trôi do các bảng changelog chèn thêm (thực tế: §2.6 dòng 226, §4 dòng 342). Dòng 49 là mục lịch sử — số dòng đóng băng ở thời điểm QC-4 viết — không phải lỗi. Các tham chiếu live đều đúng.)

---

## 2. Findings

### N1 (không chặn) — Lý do "lần thử đầu an toàn theo hình học" sai mô hình kickoff hiện tại

**Vị trí:** §4 T1(c) dòng 340, đoạn (a): "Lần thử đầu (T=90) an toàn theo hình học (giữa tick 0 và 89 chỉ có một decide tick ở tick 0, nên flight duy nhất có thể bay là chuyền kickoff — để còn bay ở tick 89 phải dài > ~59m, đội hình kickoff giới hạn mọi đường chuyền ở ~20–30m)".

**Kiểm chứng từ code thật — cả hai tiền đề đều sai:**

1. **Không có decide tick nào ở tick 0.** `run()` gọi `kickoff(0, "home")` (`sim.ts:3688`) rồi mới bắt đầu vòng lặp `for (let tick = 1; ...)` (`sim.ts:3690`) — `step(0)` không bao giờ được gọi. Và `decide` chỉ chạy khi `this.carrier && tick % 90 === 0` (`sim.ts:1771`).
2. **Không có "chuyền kickoff" ở tick 0.** Kickoff hiện tại là loose-ball CONTEST, không phải chuyền: `kickoff()` (`sim.ts:1026–1062`) đặt `this.carrier = null`, bóng ở giữa sân, gọi `startLooseBall(tick, "kickoff")` — `startLooseBall` (`sim.ts:3426–3429`) set `this.looseBall = { untilTick: tick + 60, reason }`. Comment trong code ghi rõ: "The old version reset every player... AND gave the ball to the STC's feet" — chuyền kickoff là mô hình CŨ (pre-Stage G). Decide tick đầu tiên là **90**, và không flight nào có thể tồn tại trước tick 90 (flight chỉ launch từ `decide()` hoặc `pickupRestart`, cả hai đều cần một decide/restart trước đó — không có trước tick 90).

**Số ~59m:** phép tính đúng cho một chuyền giả định ở tick 0 (89 tick × 20 m/s ÷ 30 tick/s = 59,3m), nhưng tiền đề (có chuyền ở tick 0) là sai — con số không áp dụng được.

**Mức độ:** không chặn. Kết luận (lần thử đầu an toàn) vẫn đứng — thậm chí mạnh hơn lý do nháp đưa ra (không phải "chuyền kickoff quá ngắn để còn bay" mà là "không thể có flight nào trước tick 90"). Nội dung chuẩn tắc không bị ảnh hưởng: assert `flight === null` vẫn bắt ở mọi lần thử kể cả lần đầu, đúng như nháp ghi ("assert vẫn bắt — phòng thủ, không tốn gì"). Không implementer nào viết test sai vì câu này.

**Sửa đề xuất:** viết lại câu parenthetical thành lý do đúng: "Lần thử đầu (T=90) an toàn — kickoff là loose-ball contest (`carrier = null`, `startLooseBall` resolve trong 60 tick), không decide nào chạy trước tick 90 nên không flight nào có thể tồn tại — nhưng assert vẫn bắt".

### N2 (không chặn) — Guard nhánh offside không kiểm tra event mang tên target đã đặt

**Vị trí:** §4 T1(c) dòng 340, đoạn (b): "nếu event 'offside' đã nổ ở tick T → cờ đã thổi, chấp nhận".

**Vấn đề:** nhánh này chấp nhận BẤT KỲ event offside nào ở tick T, trong khi nhánh flight cùng guard lại kiểm tra `flight.targetPlayer === target`. Tiền đề của guard — "không flight lúc đặt thì `advanceFlight` là no-op, GK đứng yên, không gì ghi đè carrier trước decide" — là **quá rộng**: có ba đường ghi đè carrier trong `step(T)` trước `decide`:

| Đường | Điều kiện | Khả thi trong scenario đã dựng? |
|---|---|---|
| Loose-ball win (`sim.ts:1490–1504`, `winLooseBall` gán carrier) | Loose ball còn sống ở lúc đặt | Lần thử đầu: KHÔNG (loose ball kickoff resolve ≤ tick 60; không shot nào trước tick 90 nên không loose ball mới). Retry: CÓ (trận live giữa các lần thử có thể parry/block shot → loose ball `untilTick = +60`) |
| Tackle thắng (`sim.ts:1635`, `changePossession`) | `tick % 900 === 0` + đối thủ trong 2,5m của GK | KHÔNG — đối thủ được đặt ở vạch (~50m khỏi GK) |
| Injury dropped-ball (tick % 1800 === 0) → `takeDroppedBall` → `startRestart` | Roll chấn thương + energy < 25 | Gần như không (cần T ≥ 1800, ngoài giới hạn 10 lần thử trong thực tế) |

Nếu một đường ghi đè nổ và carrier sai chuyền cho một mate KHÁC cũng đang việt vị, event offside nổ cho mate đó → guard chấp nhận một pass rỗng (test pass mà không chứng minh target đã đặt bị thổi cờ). Nhánh flight không có lỗ này vì nó assert `passer === gk` + `targetPlayer === target`; các outcome còn lại của ghi đè đều được guard phân loại đúng (flight của carrier sai → setup failure, retry; non-event → retry).

**Mức độ:** không chặn. Chuỗi cần thiết là hợp chất hiếm (ghi đè trước decide + carrier sai chuyền cho mate việt vị sai), và đường đúng (GK chuyền cho target đã đặt → cờ) nổ với xác suất cao ngay lần thử đầu — lỗ chỉ có thể cắn khi đường đúng đã không nổ. Nháp tự ghi nhận observable cần thiết ở điều kiện (2): "chính event offside mang tên target" (`emit` cờ truyền `target.input.name`, `sim.ts:2133`).

**Sửa đề xuất:** nhánh (b) thêm một assert một dòng: event offside ở tick T phải mang tên target đã đặt (`event.player === target.input.name`), đối xứng với `flight.targetPlayer === target` ở nhánh flight. Thêm khi viết test; không cần sửa lại thiết kế.

---

## 3. N1 — Trích dẫn anchor cho toàn bộ T1(c): ĐẠT

Kiểm tra trực tiếp trên cell T1(c) (dòng 340):

| Hạng mục | Kết quả |
|---|---|
| Trích dẫn `sim.ts ~` | **0** ✓ |
| Mẫu số dòng `~NNNN` / `:NNNN` | **0** ✓ |
| Ký tự "~" còn lại | **3** — đúng 3 xấp xỉ số đo: "> ~59m", "~20–30m", "~10 decide cycle" — không cái nào là trích dẫn code ✓ |
| (1) Nhánh M2 / backstop / `currentRun` | Anchor: "`currentRun` — nhánh M2", "backstop trong movement loop", "`currentRun` trả đúng hướng đã lưu" ✓ |
| (2) Vòng scoring / `if (target)` / điều kiện cờ / `launchFlight` | Anchor: "vòng scoring trong `decide()` — `for (const m of mates)`, `if (target)` sau vòng scoring, điều kiện cờ việt vị trong `decide()`", "`sim.flight.targetPlayer` (set ở `launchFlight`)" ✓ |
| (3) `const opps` / movement loop / `movePlayer` | Anchor: "`const opps` trong `decide()`", "`movePlayer`: (0,073 + 0,102) × 1,0 × 1,8 = 0,315 m/tick" ✓ |
| (4) Check 8s-corner / dribble-only / shot rolls / tempo default / GK đứng yên / comment "65%" / `restartDelivery` | Anchor: check 8s-corner (`tick − receiptTick > 240`), dribble-only 35% (`c.input.position !== "GK"` trong `decide()`), box shot 4% / long shot 2% ("cả hai trong `decide()`"), "default tempo trong `sim.ts`", GK đứng yên (`vx = vy = 0`), comment "65% pass per decision" trong `sim.ts`, "`restartDelivery` phải null" ✓ |
| "~" ngoài T1(c) giữ nguyên | Đã ghi rõ ở changelog QC-5 dòng 56: "Các '~' ngoài T1(c) giữ nguyên (xấp xỉ, refresh sau khi L5c hạ cánh)" ✓ |
| Dòng 38 (changelog QC-3) | Nguyên văn, intact — trích đúng công thức cũ với `step(90)`/`decide(90)` và các trích dẫn `~` cũ, đúng vai trò lịch sử. Ghi chú fixer tự bắt lỗi edit chạm nhầm dòng 38 đã được xác nhận: dòng 38 hiện tại là nội dung gốc, không còn dấu vết edit nhầm ✓ |

Toàn bộ draft còn 22 trích dẫn `sim.ts ~` — tất cả nằm ngoài T1(c) (changelog lịch sử + các section khác), đúng chính sách đã ghi.

---

## 4. Nhất quán toàn nháp: ĐẠT

| Kiểm tra | Kết quả |
|---|---|
| T1(c) ở dòng 340 | ✓ (cell dài, dòng 340) |
| Changelog QC-4 đã cập nhật "dòng 333" → dòng 340 | ✓ — dòng 45 ghi "dòng 340 sau khi chèn thêm bảng changelog vòng 5; QC-4 trích dòng 323". Không còn "dòng 333" nào trong nháp |
| "Ba điều kiện bắt buộc" | **0 lần** ✓ |
| "Bốn điều kiện bắt buộc" | **1 lần** ✓ (trong T1(c)) |
| "step(90)" / "decide(90)" / "tick 90" trong cell T1(c) | **0** ✓ — chỉ còn trong changelog lịch sử (dòng 31 QC-2, dòng 38 QC-3), đúng vai trò |
| Các phần QC-5 xác nhận đúng | Không động lại — changelog các vòng trước intact, các section ngoài T1(c)/T3 không đổi |

---

## 5. Verdict

**PASS** — 0 finding chặn, 2 finding không chặn.

- **B1:** tiền điều kiện flight + guard event/flight đúng và đủ. Cơ chế flight kiểm chứng từng dòng từ code thật. Giới hạn 900 tick đủ cho chu kỳ restart xấu nhất (826 tick tính lại). Lệch khỏi chỉ dẫn QC-5 được xác nhận là đúng: guard carrier-sau-`step(T)` của QC-5 sẽ FAIL trên code đúng ở đường success (`takeIndirectFreeKick` → `startRestart` gán lại carrier). T3 hưởng theo qua điều kiện (4), không có đường riêng.
- **N1 (anchor):** đạt toàn bộ — 0 trích dẫn `~` trong T1(c), 3 "~" còn lại đều là xấp xỉ số đo, dòng 38 hoàn lại nguyên văn.
- **N1 (finding):** câu giải thích "lần thử đầu an toàn theo hình học" dùng mô hình kickoff cũ đã lỗi thời — kết luận đúng, lý do sai; sửa một câu.
- **N2 (finding):** guard nhánh offside nên assert event mang tên target đã đặt, đối xứng với nhánh flight — sửa một dòng khi viết test.

Nháp đủ để triển khai trên nền L5c sau khi L5c hạ cánh. Không tuyên bố Done / green_bug_free ở đây — đó là cổng của implement + A/B sau này.
