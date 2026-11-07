# Re-QC vòng 5 — Nháp AMEND-E (L6: việt vị deterministic + chạy chỗ né việt vị)

- **Nháp:** `cycles/cycle-l6-offside-2026-11-06/design-offball-runs-AMEND-E-DRAFT.md` (433 dòng, md5 `f918e7af…` — khớp số fixer báo sau lần ghi cuối, trạng thái "Đã sửa theo re-QC vòng 4, chờ re-QC vòng 5")
- **QC-4:** `qc-amend-E-4.md` (FAIL — B1 + N1–N3)
- **Người QC:** subagent QC độc lập (verify-only — không sửa nháp, không sửa code, không chạy sim production)
- **Ngày:** 2026-11-06 ~23:05 (+07)
- **Verdict: FAIL — 1 blocking (B1) + 1 non-blocking (N1)**

## Phạm vi + phương pháp

Phạm vi theo đề xuất của fixer: B1 (điều kiện thứ tư); N1 (câu M2); N2 (ba câu làm rõ); N3 (md5); T3 đã sửa; nhất quán toàn nháp. Chỉ mở rộng ra ngoài phạm vi này nếu phát hiện lỗi mới do chính bản sửa lần 4 gây ra — B1 dưới đây là lỗi như vậy: nó nằm trong công thức dự phòng T1(c) mà fixer viết lại ở vòng 4 (công thức thiếu một tiền điều kiện về flight-state — decide có thể chạy với carrier sai vì một flight đang bay ghi đè carrier đã đặt).

Phương pháp: tính lại từ nguồn, không tin lời nháp hay lời fixer. Đã đọc toàn bộ nháp (433 dòng), QC-4, code thật (`engine/src/sim.ts` — `step()` ~1090–1771, `decide()` ~1778–2135, `currentRun` ~546–660, `movePlayer` ~666–680, movement loop ~1090–1210 + backstop ~1463–1474, `advanceFlight` ~1541 + receipt ~2624, `launchFlight` ~2297–2349, `refreshTeamRoles` ~3671–3680, `phaseAt` ~930–946; `engine/src/pass.ts` — `scorePassTarget`; `engine/src/team-roles.ts` — `roleInPossession`; `engine/src/offball.ts` — `m1Direction`, `attackRunGate`). Engine live đang là L5b + AMEND-D §1 (sim.ts/pass.ts md5 đã khác L5b — xem cuối file); QC này kiểm chứng CƠ CHẾ trên code hiện tại, không phụ thuộc số dòng tuyệt đối.

---

## B1 (CHẶN) — T1(c) dự phòng (§4, dòng 333), điều kiện (4): thiếu tiền điều kiện flight-state — flight đang bay sẽ ghi đè carrier GK đã đặt trước khi decide(T) chạy

**Vị trí:** §4, T1(c), điều kiện (4) — cách dựng "carrier là GK": *"đặt GK của phía tấn công làm carrier qua `sim: any` (`sim.carrier = gk`, bóng ở chân GK, `sim.possession` = phía của GK, `gk.receiptTick` = tick đặt vị trí...), rồi `step(T)`"* + quy tắc retry *"đặt lại vị trí và thử ở decide tick open-play tiếp theo (giới hạn 10 lần thử)"*.

Điều kiện (4) đã sửa đúng cửa RNG (xem mục "Đã kiểm chứng ĐÚNG"): với GK-carrier ở tempo mặc định 0,5, decide(T) đầu tiên chắc chắn tới được vòng scoring + xét cờ. Nhưng công thức không có **bất kỳ tiền điều kiện nào về flight đang bay** — và một flight đang bay sẽ âm thầm ghi đè `sim.carrier = gk` trước khi decide(T) chạy.

### Chuỗi code thật (đã đối chiếu)

1. **`flight` là private, carrier LUÔN null trong lúc flight bay:** `private flight: Flight | null = null` (`sim.ts:392`); `launchFlight` set `this.carrier = null` (`:2412`); comment `:872` "carrier is ALWAYS null during a flight".
2. **Thứ tự trong `step(T)`:** `advanceFlight(tick)` ở `:1541` chạy TRƯỚC `decide(tick)` ở `:1771` (trong `if (this.carrier && tick % 90 === 0)`).
3. **`advanceFlight` resolve flight = ghi đè carrier:** receipt có kiểm soát → `this.carrier = target` (`:2624`); first-touch lost → `this.changePossession(tick, "first touch lost", ...)` (carrier đổi theo); bóng ra ngoài → carrier null. Cả ba trường hợp đều xóa assignment `sim.carrier = gk` mà test vừa đặt ở tick T−1.
4. **Hệ quả:** decide(T) chạy với carrier SAI (receiver của flight cũ — một cầu thủ ngoài sân) hoặc không chạy chút nào (carrier null). Với carrier ngoài sân, roll dribble-only 35% + shot rolls sống lại — đúng expose mà điều kiện (4) được tạo ra để triệt tiêu. Test assert cờ sau `step(T)` sẽ FAIL trên code đúng, và quy tắc non-event trong nháp KHÔNG bao trường hợp này (decide đã chạy — chỉ là chạy với carrier sai — hoặc không chạy vì carrier null, test sẽ đọc nhầm thành "không có cờ" thay vì "setup hỏng").

### Lần thử đầu (T=90) an toàn — đường retry mới là chỗ hở

- **Lần thử đầu an toàn theo hình học, đã kiểm chứng:** giữa tick 0 và 89 chỉ có đúng một decide tick (tick 0) nên flight duy nhất có thể đang bay là đường chuyền kickoff ở tick 0. Để còn bay ở tick 89, nó phải dài > ~59m (20 m/s → 1,5 tick/m). Đội hình kickoff giới hạn mọi đường chuyền từ vòng tròn giữa sân ở ~20–30m — không thể có đường chuyền kickoff 59m. Delivery restart trước tick 90 cũng không tồn tại (delivery đi qua decide — chỉ có tick 0). Nên lần thử đầu không dính lỗ này.
- **Đường retry dính chắc:** retry xảy ra theo chính spec — sau một kick chọn sai mục tiêu (điều kiện (2): kiểm tra-điều chỉnh rồi thử lại) hoặc sau một assert biên thất bại. Đường chuyền GK ở lần thử trước dài 50–100m (GK ở box nhà → target/mate ở nửa sân đối phương) với tốc độ 20 m/s = **75–150 tick bay** — dễ dàng còn bay ở tick đặt lại (chỉ 90 tick sau). Ví dụ: lần thử 1 chuyền cho mate sai ở x≈70 (66m → ~99 tick, resolve ~tick 189) thì ở tick đặt lại 179 flight vẫn bay → `step(180)` ghi đè carrier → decide(180) chạy với mate đó làm carrier → expose dribble-only 35% trở lại. Trường hợp assert biên thất bại còn tệ hơn: flight đi tới chính target (x≈80–100, 113–150 tick) gần như chắc chắn còn bay ở lần đặt lại.
- **Vì sao chặn, dù lần thử đầu an toàn:** retry là một phần của spec (điều kiện (4) tự định nghĩa giới hạn 10 lần + điều kiện (2) định nghĩa check-and-adjust), không phải đường chết. Một test viết theo đúng chữ của spec có thể FAIL trên code đúng với xác suất có ý nghĩa trên đường retry — đúng loại lỗi B1 của QC-2/QC-3/QC-4. Lần thử đầu "deterministic" không cứu được một vòng retry không airtight.

### Sửa yêu cầu

Bổ sung vào điều kiện (4) (và T3 hưởng theo qua tham chiếu chung — xem dưới), mỗi điểm một câu có trích dẫn code:

1. **Tiền điều kiện flight (bắt buộc):** trước khi (re-)đặt vị trí, assert `(sim as any).flight === null` (`flight` là private, `sim.ts:392` — dùng `sim: any` như cách dựng carrier đã dùng); nếu có flight đang bay thì step cho tới khi nó resolve rồi mới đặt (không đặt vị trí trong lúc flight bay — carrier LUÔN null trong lúc flight, `:2412`).
2. **Guard sau `step(T)` (bắt buộc, belt-and-braces):** sau `step(T)`, assert `(sim as any).carrier === gk` TRƯỚC khi assert cờ; nếu carrier không còn là GK thì đó là **setup failure** (đặt lại, thử ở decide tiếp theo — như quy tắc non-event), không phải flag failure. Guard này bắt cả trường hợp flight resolve ngay trong `step(T)` (`advanceFlight` `:1541` chạy trước `decide` `:1771`).
3. Ghi rõ cả hai điểm áp dụng cho mọi lần (re-)đặt, không chỉ lần đầu — đường retry sau kick chọn sai / assert biên thất bại là lúc flight của lần thử trước còn bay.

---

## N1 (không chặn) — Trích dẫn "~" số dòng trong T1(c) điều kiện (2)/(3) đã trôi +8 do AMEND-D §1 chèn comment (song song)

**Vị trí:** §4, T1(c), điều kiện (2): *"vòng scoring `sim.ts ~1989–2075`, `if (target)` `~2090`, cờ `~2124`"*; điều kiện (3): *"vạch ... tính lại ở `decide(T)`, `sim.ts ~2114–2119`"*.

**Đối chiếu code thật trên disk hiện tại:** vòng scoring `for (const m of mates)` ở `:1993`; `if (target)` ở `:2098`; `opps` tính ở `:2123–2127`; cờ ở `:2132`. Các trích dẫn "~" trong nháp đều là số dòng L5b, đã trôi +8 do khối comment AMEND-D D1 chèn trong vòng scoring (QC-4 đã ghi nhận độ trôi này ở ghi chú môi trường và coi là chấp nhận được cho "~").

**Vì sao chỉ là N, không phải B:** tiền tố "~" vốn là xấp xỉ và code vẫn tìm được (grep `if (target)` / `rng.chance(0.25)` ra ngay) — không làm test viết sai. Nhưng nháp này sẽ được implement SAU khi L5c hạ cánh, lúc đó số dòng còn trôi tiếp; một lần refresh rẻ hơn nhiều so với để implementer tự dò từng trích dẫn.

**Sửa:** sau khi L5c hạ cánh (số dòng ổn định), refresh các trích dẫn "~" trong T1(c) điều kiện (2)/(3) — hoặc tốt hơn, trích theo code anchor (tên hàm/biến) thay vì số dòng cho các điểm này. Không đổi nội dung test.

---

## Đã kiểm chứng ĐÚNG (không finding)

### B1 (QC-4) — điều kiện (4) "kick thật", trừ lỗ flight-state trên đây

- **Tempo-skip:** `sim.ts:1790–1791` (`if (this.rng.chance(Math.max(0, 0.5 - tempo) * 0.6)) return;`); default tempo 0,5 ở `:515`; grep toàn `engine/src/` + `engine/test/` chỉ có default (các file `.bak` trong `engine/src/` cũng chỉ có default — là bản sao lưu, không phải fixture/test). Ở tempo 0,5, skip = 0. Khớp.
- **Shot rolls loại GK:** box shot `if (canShoot && c.input.position !== "GK" && ... && this.rng.chance(0.04))` ở `:1824` (`canShoot` ở `:1817`); long shot `canLongShoot` ở `:1892` — danh sách vị trí (MC/DM/DC/DL/DR/WBL/WBR/AMC/AML/AMR) không có GK. Khớp.
- **Dribble-only 35% loại GK:** `if (this.rng.chance(0.35) && c.input.position !== "GK" && ...)` ở `:1949`, kèm comment Vong 03 "a GK holding the ball must distribute on its first decide()". Khớp.
- **GK đứng yên + distribute qua decide:** `c.vx = 0; c.vy = 0;` ở `:1585` (nháp ghi `~1583` — "~" chấp nhận được); comment "The GK distributes via the normal decide() pass machinery within one decision interval (<= 90 ticks)" ở `:1577` (nháp ghi `~1575–1578`). Khớp.
- **Check 8s-corner:** `tick - this.carrier.receiptTick > 8 * this.config.ticksPerSecond` ở `:1563` (= 240 tick ở 30 tps, nháp ghi `~1560`). Đặt `gk.receiptTick` = tick đặt vị trí → ở decide tick T hiệu chỉ là 1 tick, không nổ. Lưu ý kiểm chứng thêm: check còn đòi `gkState === "Holding Ball"` (`:1561`) — nháp không dặn set `gkState`, nhưng default là `"Standing"` nên check vốn đã dormant; `receiptTick` là belt-and-braces, đủ. Khớp.
- **"Decide đầu tiên chắc chắn tới được vòng scoring + xét cờ":** giữa entry `decide()` và xét cờ, các roll RNG duy nhất là tempo-skip (= 0), box shot (loại GK), long shot (không liệt kê GK), dribble-only (loại GK); vòng scoring không có RNG (`computeLeadPoint`/`nearestOpponentAt`/`scorePassTarget` đều deterministic; `chainFactor` ở `:469–480` cũng deterministic, không dùng RNG); `if (target)` ở `:2098` luôn true với 10 mates (`bestScore` khởi −Infinity); không có nhánh riêng cho GK-carrier nào trước xét cờ (roleBonus `from="GK"` = 0 — chỉ là một số hạng điểm, không gate); xét cờ không tham chiếu vị trí carrier — carrier-agnostic đúng như nháp khẳng định. Khớp.
- **Trường setup GK-carrier tồn tại và đủ:** `private carrier` (`:369`), `private possession` (`:370`), `receiptTick` trên SimPlayer (`:221`, khởi −100000) — đều set được qua `sim: any` như nháp viết. Bóng ở chân GK: movement loop set `ballX/ballY = c.x/c.y` cho GK-carrier mỗi tick (`:1585–1590`). `possession` = phía GK → `phaseAt` (`:930–946`) trả phase tấn công cho phía đó (mọi phase tấn công đều cho front = Attack — xem N2 QC-4 dưới đây); `refreshTeamRoles` chạy mỗi tick trong `step()` (`:1113`, trước `decide` ở `:1771`) nên `teamRole` của target là mới ở tick T. Khớp.
- **Không chọn retry loop làm chính:** carrier ngoài sân dribble về phía goal trong movement loop (`:1583–1590` — `movePlayer` về phía goal) nên retry phải đặt lại vị trí mỗi lần; sau một shot possession có thể đổi (save/catch/goal → restart) nên phải chờ open play trở lại rồi dựng lại theo carrier mới. Lý do đúng. Khớp.
- **Ghi chú "65% pass per decision" lỗi thời:** comment ở `:1558` ("the GK distributes via decide() (65% pass per decision)") — 65% = 1 − 0,35 dribble-only, viết trước Vong 03; operative fact nay là Vong 03 exclusion (`:1949`) + "distribute on its first decide()". Nháp ghi đúng. Khớp.
- **Tổng quát hoá tick 89/90 → T−1/T:** grep `"step(90)" / "decide(90)" / "tick 90"` chỉ còn ở 2 dòng changelog cũ (dòng 31, 38 — trích lịch sử); spec dùng `step(T)` / `decide(T)` / tick T xuyên suốt. Khớp.
- **Giới hạn 10 lần:** ở tempo 0,5 non-event không thể xảy ra nên giới hạn không bao giờ chạm; ở tempo < 0,5 (ngoài giả định), P(10 lần skip liên tiếp) ≤ 0,3^10 ≈ 6e-6. Đủ. Khớp.

### N1 (QC-4) — câu M2 trong điều kiện (1): ĐÚNG

- M2 xét trước M1 (`currentRun` `:581–606`); guard `lineOk = endAttack <= secondLastAttackX(opps, p.side, PITCH_LENGTH)` ở `:600`, `endX = p.x + mdx * RUN_CAP_M2_M` (cap 3m).
- Chứng minh tính lại cho cả hai frame: home — `endAttack = attackX + mdx·3 ≤ secondLast`, `attackX ≥ secondLast + 1m` (biên điều kiện (3)) → `mdx ≤ −1/3`, `attackComp = mdx·dir = mdx ≤ −1/3`. away — `endAttack = attackX − mdx·3 ≤ secondLast` → `mdx ≥ 1/3`, `attackComp = mdx·(−1) ≤ −1/3`. Khớp với công thức trong nháp (`endAttack = attackX + (mdx·dir)·3`).
- `reflectAtEdge` không lật được hướng x của run M2 này: hướng M2 chĩa về (về phía nửa sân nhà), target ở nửa sân tấn công nên `px ± 2m` không chạm vạch goal nào theo hướng đó. Khớp.
- M2 bị từ chối → rơi xuống M1 → retreat: comment `:606` "M2 refused (guard/exclusion) → fall through to M1"; gate Attack với d < 0 trả retreat. Khớp.

### N2 (QC-4) — ba câu làm rõ cách dựng: ĐÚNG

1. **Tiền đạo = Attack ở cả 4 phase tấn công** (`team-roles.ts:43–70`): `front = [AMC, AML, AMR, STC]`; `build_up` / `progression` / `organised_attack` / `attacking_transition` đều trả `Attack` cho front; MC/DM không bao giờ là Attack (DM → BuildUp/Progress, MC → Progress). Khớp.
2. **Không restart pending ở tick T:** movement loop bỏ qua `currentRun` khi `restartPending`/`restartRestriction` (`:1185`: `else if (!this.restartPending && !this.restartRestriction && !p.injured)`) → target drift về anchor. Khớp.
3. **Observable "carrier chọn target":** `targetPlayer` set ở cả hai lần `launchFlight("pass", ...)` (`:2308` và `:2349`). Lưu ý nhỏ (không phải finding): `flight` là private (`:392`) nên observable `sim.flight.targetPlayer` cũng cần `sim: any` như cách dựng carrier — nháp đã thiết lập pattern `sim: any` và còn cho phương án thay thế (event pass / event offside mang tên target), nên không thiếu thông tin. Khớp.

### N3 (QC-4) — md5: ĐÚNG

- md5 nháp trên disk `f918e7af…`, 433 dòng — khớp số fixer báo sau lần ghi cuối (tự đo lại bằng `md5sum`, không tin lời fixer). Nháp chỉ nhắc md5 ở 1 dòng changelog (dòng 48 — lịch sử N3 vòng trước); spec không chứa md5 nào. Khớp.

### T3 (§2.6 dòng 219; §4 dòng 335): ĐÚNG, trừ B1 trên đây (hưởng theo qua tham chiếu điều kiện (4))

- T3 bước (ii) đã bổ sung cách dựng kick theo cùng mẫu điều kiện (4) T1(c) (GK-carrier + receiver ở delay zone + receiver là lựa chọn tốt nhất; non-event thì đặt lại, thử ở decide tiếp theo, giới hạn 10 lần). **Lỗ flight-state ở B1 áp dụng y hệt cho T3** (cùng cách dựng, cùng retry) — fix ở điều kiện (4) sẽ bao cả T3, không cần sửa riêng. Bước (i) KHÔNG chịu expose: run pre-kick được issue trong movement loop (`currentRun`), quan sát trực tiếp hướng run trước kick, không qua decide. Khớp.
- Quét các test còn lại — **không test nào khác giả định kick ở tick decide được dựng sẵn:** T1(a) check tĩnh grep; T1(b)/(d) counter trên full-match / scratch build (không đặt tick); T2 unit trên helper pure; T4 (run hết cap quan sát trong movement loop; ca receipt đến từ flight của trận live — không đặt tick decide cố định trong spec); T5/T7 unit (assert công thức trên helper pure); T6 quan sát hướng run trong movement loop; T8 suite snapshot. Khớp với khẳng định trong changelog QC-4.

### Nhất quán toàn nháp: ĐÚNG (spot-check, các phần QC-4 đã xác nhận không đổi)

- "Ba điều kiện bắt buộc": **0 lần** (chỉ "Bốn điều kiện bắt buộc"). Số dòng trong changelog QC-4 khớp sau khi chèn: T1(c) dòng 333, T3 §2.6 dòng 219, T3 §4 dòng 335, T6 dòng 338 (đo bằng grep). Cổng đồng bộ: JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1, tổng 13 = D2; "D2 ≤ 13 thắng" ở §2.7 + §5.2 + Phụ lục A. 433 dòng.

---

## Ghi chú về môi trường kiểm chứng (không phải finding)

- **Engine live đang đổi dưới tay QC:** `sim.ts` md5 `6f8e4025…`, `pass.ts` `0850f8c7…` — L5b + AMEND-D §1 (agent triển khai L5c chạy song song); `offball.ts`/`throwin.ts` vẫn đúng L5b. QC này kiểm chứng cơ chế trên code hiện tại — mọi cơ chế liên quan đều khớp nháp.
- **Số dòng trích dẫn trôi +8 dưới vòng scoring:** khối comment AMEND-D D1 chèn trong vòng scoring làm các dòng sau nó lệch +8 so với L5b (flag `2124` → `2132`, `if (target)` `~2090` → `2098`, opps `~2114–2119` → `2123–2127`). Các trích dẫn "~" vẫn tìm được; trích dẫn tuyệt đối "sim.ts:2124" trong §0/§1 là số dòng L5b — sẽ trôi tiếp khi triển khai, không phải lỗi của nháp (đã ghi ở N1 trên đây như một việc refresh sau L5c).

---

## Kết luận

**FAIL — 1 blocking.** Điều kiện (4) GK-carrier đã sửa đúng cửa RNG (tempo-skip / shot rolls / dribble-only đều loại GK; decide đầu tiên chắc chắn tới scoring + xét cờ) và N1–N3 của QC-4 đều đã sửa đúng, kiểm chứng được từ nguồn. Chỉ còn **B1 vòng này (T1(c) dự phòng thiếu tiền điều kiện flight-state)** là chặn: một flight đang bay khi đặt vị trí sẽ bị `advanceFlight` resolve trong `step(T)` và ghi đè carrier GK đã đặt (`sim.ts:2624`), làm decide(T) chạy với carrier sai — test viết theo đúng chữ sẽ FAIL trên code đúng, chủ yếu trên đường retry mà chính spec định nghĩa. Fixer bổ sung tiền điều kiện flight + guard carrier (kèm N1 refresh trích dẫn) rồi re-QC vòng 6, tập trung vào điều kiện (4) + T3.

Nháp **chưa đủ để triển khai**. Không tuyên bố Done/green. Không sửa nháp, không sửa code trong vòng này.
