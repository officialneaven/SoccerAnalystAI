# QC-DESIGN-P1-round3 — QC độc lập vòng 3, thiết kế Perception B3 + M1 (DESIGN-P1.md v3) — ☐ Not done

- Ngày QC: 2026-11-09. QC: subagent độc lập (không phải builder). Không sửa file thiết kế, không implement, không merge/deploy/push.
- Đối tượng: `cycles/cycle-p1-perception-2026-11-09/DESIGN-P1.md` v3 (48.428 B, có Phụ lục "thay đổi v2 → v3").
- Đối chiếu: `cycles/cycle-p1-perception-2026-11-09/QC-DESIGN-P1-round2.md` (vòng 2: FAIL, 3 Chặn B6–B8 + 6 Cần sửa C14–C19 + 4 Khuyến nghị R7–R10).
- Baseline đối chiếu: repo `~/workspace/SoccerAnalystAI`, commit `94697f0`, `engine/src/sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (khớp thiết kế), 4.249 dòng.
- Phương pháp: đọc code thật trên disk (sim.ts, offball.ts, types.ts, 2 fixture JSON, tests), đếm tay fixture, kiểm lại số học T8 danger, trace tay 2 cơ chế mới (luật chặn M1, invalidation live-run) qua từng tick. Không tin lời thiết kế.

## Verdict: FAIL — CHẶN IMPLEMENT

V3 sửa đúng 1 trong 3 Chặn vòng 2 (B8) và toàn bộ 6 Cần sửa + 4 Khuyến nghị vòng 2 (xem §D). Nhưng **cơ chế trung tâm của vòng (§5 luật chặn M1 + invalidation) vẫn có 2 lỗ hổng mới**, cả 2 đều có dạng "luật thiết kế viết ≠ đường code thật" — đúng dạng lỗi đã chặn v2:

- **B9 (§5):** `m2Entry` được set trong nhánh M2 của `currentRun`, mà nhánh này chỉ tới được khi KHÔNG có live run — receiver vào store giữa chừng một run M1 thì vẫn chạy M1 tới hết cap (tới 10m) rồi `m2Entry` mới được set tại vị trí đã dời. Bound 1,5m đo từ điểm vào store lần đầu (như §5 định nghĩa) là sai; bound thật đo từ lần đầu tới được nhánh M2.
- **B10 (§5):** luật clear `m2Entry` đặt "trong block invalidation sim.ts:598-601" — block này kích hoạt cả khi `runKind === null`, không chỉ khi possession/carrier đổi. Sau invalidation B7 đặt `runKind = null`, tick tiếp theo block :598-601 xóa `m2Entry`, luật chặn M1 mất điều kiện `m2Entry !== null` → receiver bị loại khỏi store chỉ bị chặn đúng **1 tick**, rồi chạy M1 tự do.

- Chặn mới: B9, B10 (2).
- Cần sửa mới: C21–C22 (2).
- Khuyến nghị mới: R11–R15 (5).
- Vòng 2 còn sót: B6 (qua B9), B7 (qua B10). B8, C14–C19, R7–R10: đóng.

---

## A. Findings Chặn (phải sửa trong thiết kế trước khi implement)

### B9 — §5: `m2Entry` set muộn — live run M1 bypass luật chặn; bound 1,5m không đo từ điểm vào store

**Bằng chứng:**
- `currentRun` (`engine/src/sim.ts:593-746`): live-run continuation `:604-608` (`if (p.runKind !== null && dist(...) < p.runCapM) return ...`) chạy TRƯỚC nhánh M2 (`:655` `const ant = this.anticipation;`, `:656` `if (ant && ...)`). Nhánh M2 — nơi duy nhất v3 đặt lệnh set `m2Entry` ("trong nhánh M2 issue, khi `ant.players.includes(p)` VÀ `m2EntryX === null` → set = vị trí hiện tại") — chỉ tới được khi không có live run.
- Receiver vào store lúc nào cũng gần như đang có live run M1: với role Attack/Progress/BuildUp, khi chưa vào store thì `currentRun` issue M1 mọi tick (`attackRunGate` `offball.ts:226-244` chỉ trả goalward/lateral/retreat, không bao giờ `[0,0]`; `m1Direction` `offball.ts:75-99` không bao giờ `[0,0]` với 3 role này; `issue()` đặt `runStart = p.x/p.y` `:636-637`). Store được build trong `decide()` (`:2570`, sau movement loop), nên tick sau đó `currentRun` vẫn trả live M1 qua `:604-608` cho tới khi run hết cap — `RUN_CAP_M1_M = 10` (`offball.ts:14`), tức còn lại tới 10m, trung bình ~5m.
- Chỉ khi run M1 hết cap thì nhánh M2 mới chạy và `m2Entry` mới được set — tại vị trí đã dời khỏi điểm vào store tới vài mét. Định nghĩa §5 ("vị trí của receiver lúc **lần đầu** vào store trong context hiện tại") KHÔNG khớp vị trí code có thể set. Bound 1,5m thực tế = 1,5m tính từ lần đầu tới được nhánh M2, cộng thêm toàn bộ quãng M1 đã chạy từ lúc vào store — tổng pre-kick displacement từ lúc vào store có thể tới ~11,5m, đúng cái B6 muốn chặn.
- Luật chặn M1 ("trong `currentRun`, sau nhánh M2, trước nhánh M1") cũng đặt SAU continuation `:604-608`, nên không bao giờ thấy live run M1 — nó chỉ chặn issue M1 mới, không chặn run M1 đang sống của receiver trong store.

**Yêu cầu sửa:** sửa §5 theo cả 2 điểm, chọn cơ chế và viết rõ:
1. **Set `m2Entry` tại lúc build/refresh store, không phải trong `currentRun`:** trong code gán `this.anticipation` (`decide()` `:2570` + micro-decide refresh qua `scorePassTargets`), với mỗi cầu thủ mới vào store (có trong store mới, không có trong store cũ, cùng context possession/carrier) thì set `m2EntryX/m2EntryY` = vị trí hiện tại. Nêu rõ `currentRun` chỉ ĐỌC `m2Entry`, không set.
2. **Luật chặn phải áp cho cả live run:** trong `currentRun`, TRƯỚC khi continuation `:604-608` trả về run đang sống, kiểm tra điều kiện chặn — nếu `m2Entry !== null` VÀ (cap đã hết HOẶC store-drop) thì KHÔNG trả live run mà fall through xuống nhánh M2 (nơi luật chặn ở trên trả `null` → loop đọc intent). Ghi rõ kiểm tra này chỉ cắt live run **M1** của cầu thủ là/was store member trong possession hiện tại; live run **M2** vẫn do invalidation B7 + hết cap tự nhiên điều khiển (không cắt thêm). Hoặc phương án thay thế: khi cầu thủ vào store thì hủy live run M1 (`runKind = null`) để tick sau `currentRun` đi thẳng vào nhánh M2 — chọn một phương án, ghi rõ, không để cả hai lửng lơ.

### B10 — §5: luật clear `m2Entry` kích hoạt cả khi `runKind === null` — block store-drop chỉ tồn tại 1 tick

**Bằng chứng:**
- Block invalidation `sim.ts:598-601` (đã đọc verbatim):
  ```ts
  if (p.runKind === null || p.runPossSide !== this.possession || p.runCarrier !== carrier) {
    p.runKind = null;
    p.runBranch = null;
  }
  ```
  Điều kiện kích hoạt gồm 3 nhánh rời nhau, trong đó có `p.runKind === null` — KHÔNG chỉ possession/carrier đổi như câu mô tả của v3 ("trong block invalidation sim.ts:598-601 (possession đổi hoặc carrier đổi)").
- V3 đặt lệnh clear `m2EntryX/m2EntryY = null` "trong block" này, không giới hạn nhánh nào. Trace tay trường hợp store-drop:
  - Tick T: receiver có live M2, bị micro-refresh loại khỏi store → invalidation mới (`:604-608`, B7) đặt `runKind = null`, fall through nhánh M2 (không vào store) → luật chặn M1 (`m2Entry !== null` + store-drop) trả `null` → loop đọc intent. Đúng 1 tick.
  - Tick T+1: `currentRun` gọi lại → `:598` kích hoạt vì `runKind === null` → clear `m2Entry` (theo đúng lệnh v3) → nhánh M2 bỏ qua (không trong store) → luật chặn: `m2Entry === null` → KHÔNG chặn → fall through M1 → issue run M1 cap 10m. Receiver bị loại khỏi store quay lại chạy M1 tự do từ tick T+1 — đúng hành vi B7 muốn diệt ("run M2 kết thúc ngay → intent"), chỉ khác là bằng M1 thay vì M2.
- Trường hợp cap-hết KHÔNG bị ảnh hưởng (cầu thủ bị chặn giữ `runKind = "m2"`, `:598` không kích hoạt) — B10 phá riêng đường store-drop của B7.

**Yêu cầu sửa:** viết lại luật clear §5 thành: `m2EntryX/m2EntryY` chỉ được clear khi **possession đổi hoặc carrier đổi** (2 nhánh `p.runPossSide !== this.possession || p.runCarrier !== carrier`), KHÔNG clear khi chỉ có `p.runKind === null`. Nêu rõ code phải tách điều kiện — ví dụ đặt clear trong nhánh possession/carrier-change riêng, hoặc guard `if (p.runPossSide !== this.possession || p.runCarrier !== carrier) { ...clear m2Entry... }` tách khỏi nhánh `runKind === null`. Thêm test khẳng định: receiver bị loại khỏi store vẫn bị chặn M1 ở tick T+1, T+2 (không chỉ tick T).

---

## B. Findings Cần sửa

### C21 — §6: trích dẫn carrier pressure `:2237` lệch 1 dòng (thực tế `:2238`)
- `engine/src/sim.ts:2238` mới là `const near = this.nearestOpponent(c);` (`:2237` là `const distance = dist(c.x, c.y, gx, PITCH_WIDTH / 2);`). Lỗi trích dẫn kế thừa từ QC vòng 2, không ảnh hưởng quyết định TRUE — sửa số dòng trong bảng §6.

### C22 — §8: điểm bắt FAR (a) trích `:2629-2650+` chưa tới chỗ kick thật
- `:2629` là `passDist`, `:2630` là `targetPressure` — mới là lúc tính xong target/lead, chưa phải lúc kick. Kick thật là 3 lệnh `launchFlight("pass", ...)` ở `sim.ts:2779`, `:2788`, `:2829` (target/lead vẫn trong scope tại đó). Điểm bắt `falseAwarePassNum/Den` phải đặt tại các lệnh launchFlight này (tính `|est − true|` của receiver được chọn tại đúng tick kick), không phải `:2629-2650`. Sửa §8 nêu tên cả 3 dòng launchFlight (hoặc nhánh kick chung chứa chúng).

---

## C. Khuyến nghị

### R11 — §3(d) điều kiện 2: `defState` stale trong cửa sổ restart restriction
- Nhánh defend không chạy khi `this.restartRestriction && this.carrier === this.restartRestriction.taker` (`sim.ts:1581-1582`), và comment `episodeKey` (`:831-837`) đã ghi nhận: trong cửa sổ này không gì clear `defState` (chỉ `:1212/:1214` clear), `defState` giữ giá trị cũ. Hậu quả với điều kiện đọc intent: cầu thủ đối phương có `defState` stale (ví dụ `"Pressing"`) sẽ bị chặn đọc intent suốt cửa sổ restriction (~90 tick) dù không nhánh defend nào thực sự nhận họ — chỉ mất coverage intent, không sinh chuyển động sai. Đề xuất: §3(d) ghi nhận corner này (intent bị ức chế trong restriction khi `defState` stale), hoặc định nghĩa điều kiện 2 là `defState === null` HOẶC đang trong restriction mà carrier là taker. Không chặn.

### R12 — §3(g): giữ assertion `'anchor'` tại `l8-accel-ramp.test.ts:88-93`, thêm test riêng cho `intent:*`
- `:88-93` hiện là test duy nhất khẳng định "capped run → `'anchor'`". V3 đổi nó thành test intent (set `offBallIntent` rồi assert `intent:*`); các assert `'anchor'` còn lại (`:105` — không có run; `:127` — ngoài restart zone) không bao phủ trường hợp capped run. Đề xuất: giữ `:88-93` nguyên (vẫn đúng dưới v3 khi không set intent) và thêm một test/assert riêng cho nhánh `intent:*`.

### R13 — §4(a): viết tường minh công thức đổi dấu `sx`
- §4(a) viết `tx = ax + sx` nhưng `sx` trong công thức là giá trị tuyệt đối sau đổi dấu, còn `sxAttack` mới là giá trị attack-frame; phép đổi dấu chỉ nằm trong câu prose "đổi dấu theo phía khi cộng". Hai ví dụ số đã chốt đúng chiều, nhưng để implement không đoán, đề xuất viết công thức tường minh: `sx = dir × sxAttack` với `dir = +1` (home) / `−1` (away), rồi mới `tx = ax + sx`.

### R14 — §3(e): enum `intentEndReason` thiếu lý do `superseded-by-flight`
- Intent được chèn trước flight (`:1681`), nên flight branch ghi đè intent mà không có lý do end nào đếm trường hợp này — 8 lý do hiện tại không bao phủ intent → flight. Đề xuất thêm `superseded-by-flight` (hoặc ghi rõ flight override không đếm vào enum và vì sao).

### R15 — §3(f): guard thiếu fallback khi bóng ở ngay vị trí cầu thủ
- Guard đặt target = vị trí hiện tại + 2m về phía vị trí hiện tại của bóng (vector). Khi `dist(cầu thủ, bóng) ≈ 0` thì vector hướng suy biến (normalize vector 0 → NaN). Đề xuất ghi fallback (ví dụ: nếu khoảng cách < 0,5m thì giữ hướng trục y cũ hoặc bỏ qua guard tick đó).

---

## D. Đối chiếu vòng 2 — từng finding v2, trạng thái ở v3

| Finding v2 | Trạng thái v3 | Ghi chú |
|---|---|---|
| B6 (cap 1,5m bypass qua M1) | **CHƯA ĐÓNG** | Luật chặn + `m2Entry` đã có, nhưng set muộn (B9) và clear sai (B10) — bound không thực thi như định nghĩa. |
| B7 (store-drop không kết thúc M2 ngay) | **CHƯA ĐÓNG** | Invalidation `:604-608` đã có và đúng trong tick T, nhưng clear `m2Entry` ở tick T+1 làm block chỉ tồn tại 1 tick (B10). |
| B8 (điều kiện đọc intent theo tx/ty; SUPPORT carrier-null; point-based) | **ĐÓNG** | §3(d) viết lại theo trạng thái (4 điều kiện), vị trí chèn trước flight, point-based thắng intent, SUPPORT theo ball track. Sót nhỏ → R11 (defState stale trong restriction). |
| C14 (thiếu `c.x/c.y`, `m.runDirX`, trích dẫn) | **ĐÓNG** | Bảng §6 đủ 2 dòng mới (TRUE) + `:2734` + `:2607-2614` + M2 guard TRUE ở §5. Sót nhỏ → C21 (`:2237` thực tế là `:2238`). |
| C15 (T8 danger + delta 2 nhánh + chiều depth) | **ĐÓNG** | T8 danger nêu tên, số học đã kiểm lại (xem §E); delta đủ 2 nhánh; lý do chiều depth (cắt góc, cap 3,0m, reach ~3,3m) đã ghi. |
| C16 ("2 MC + 2 AMC fixture 3421 đổi bên" sai) | **ĐÓNG** | §1(f) sửa đúng: chỉ cặp DC away đổi bên; MC/AMC y=34 không đổi (đã đếm lại, xem §E). |
| C17 (micro-decide: predicate null, thứ tự scan, hạn intent, injured) | **ĐÓNG** | §3(a)/(b)/(c) đủ 4 điểm: phát rộng/đọc hẹp (không gọi `currentRun` để thử), scan trước micro-decide, hạn 90/180/90 tick, loại trừ injured/restart taker. |
| C18 (Covering + `sy` chưa tường minh) | **ĐÓNG** | Công thức đủ: Holding/Guarding `tx = ax + sx, ty = ay + sy`; Covering `tx = ax + sx − dir·2, ty = ay + sy`; `ax/ay` = adjustedAnchor. Sót nhỏ → R13 (công thức đổi dấu). |
| C19 (l8 setup, điểm bắt FAR, counters FAR) | **ĐÓNG** | §3(g) vị trí nhánh `intent:*` + setup intent; §8 điểm bắt FAR 2 chỗ; §6 liệt kê 4 counters FAR. Sót nhỏ → C22 (điểm bắt kick nên trích launchFlight), R12 (giữ test anchor). |
| C20 (suite 168 — đã xác minh vòng 2) | **GHI NHẬN** | V3 giữ nguyên trích dẫn baseline đã chạy thật (168 tests, 164 pass, 4 fail) + lệnh glob. Không kiểm lại (không đổi code). |
| R7 (flank test runtime flaky) | **ĐÓNG** | Test 3 lớp, runtime chỉ assert trong cửa sổ settle (3s sau kickoff + 3s sau mỗi restart). |
| R8 (nhánh stand fail nhưng cổng khác cải thiện) | **ĐÓNG** | "Inconclusive — partial" + DIAGNOSE, không tự tune tiếp. |
| R9 (`standPctExGuard` thiếu công thức) | **ĐÓNG** | Counters `guardActiveTicks`/`guardStandTicks` + công thức `standPctExGuard` tường minh. |
| R10 (bound net displacement) | **ĐÓNG** | Ghi rõ bound trên net displacement pre-kick, không bound tổng quãng đường. |

---

## E. Những điểm đã kiểm và ĐÚNG (kèm bằng chứng)

- **Baseline khớp:** commit `94697f0`, `sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67`, 4.249 dòng ✓.
- **(a) Luật chặn M1 — vị trí đặt đúng, ngoại lệ đúng:** vị trí "sau nhánh M2, trước nhánh M1" khớp code (`:681` comment fall-through → nhánh M1 `:683+`); `ant` đã có sẵn trong scope (`:655`); ngoại lệ pressedNoLane/lineOk vẫn fall through M1 là đúng với code hiện tại (2 trường hợp này không trigger điều kiện chặn khi cap còn dư và còn trong store). M1 không bị phá cho cầu thủ ngoài store (điều kiện chặn yêu cầu `m2Entry !== null`) ✓.
- **(b) Invalidation live-run — khả thi, không phá run M1:** `this.anticipation` đọc được trong `currentRun` (`:655` đã đọc); điều kiện `runKind === "m2"` nên run M1 không bị chạm; không invalidate khi `ant` null hoặc `ant.side !== p.side` (đúng như thiết kế nêu); fall-through cùng call xuống nhánh M2 → luật chặn → `null` → intent là đúng thứ tự code (invalidation đặt trước nhánh M2 trong cùng call). Chỉ sai về độ bền (B10), không sai về khả thi.
- **(c) Điều kiện đọc intent 4 điều kiện — đúng code:** `defState` reset về null khi `!carrier` (`:1518`) và trước nhánh carrier-side (`:1520`) ✓; point-based GK/WBL/WBR `runM` 8/4/0 (`:1528-1544`) ✓; `runDecided` là local per-tick (`:1508`, set `:1563`) ✓; vị trí chèn trước flight khớp `if (this.flight?.kind === "pass" ...)` tại `:1681` (comment `:1678`) ✓; thứ tự step `assignEffort` `:1446` → `refreshTeamRoles` `:1467` → movement loop (`:1485` comment, loop `:1488+`) → `decide()` `:2214` (`tick % 90 === 0`, sau movement loop) → snapshot `tick % ticksPerSecond` (`ticksPerSecond = 30`, `:454`) ✓.
- **(d) SUPPORT theo ball track — nhất quán:** khi có carrier, bóng ở chân carrier nên ball track ≈ carrier; khi carrier-null, ball track là reference duy nhất — một công thức cho cả 2 cửa sổ, không cần carrier để tính ✓. §7 sửa đúng ("ball track + mate track").
- **(e) Covering:** `tx = ax + sx − dir·2, ty = ay + sy` giữ offset Covering hiện tại (`tx = ax − dir·2`, `sim.ts:1641-1646`) và cộng shift; `ax/ay` là `adjustedAnchor` (loop `:1494`); `dir` = +1 home / −1 away khớp code ✓. Ví dụ số 1 (bóng x=80, away thủ): `ballAttackX = 30` → `sxAttack = −3` → tuyệt đối +3 → 85 → 88 ✓. Ví dụ số 2 (bóng x=30, home thủ): `sxAttack = −3` → 25 → 22 ✓.
- **(f) T8 danger — số học đúng:** test `amend-d.test.ts:362-377` dùng home GK, away DM carrier tại x=10, bóng x=10. `dangerAttack = attackX(away, 10) = 110 − 10 = 100` (`attackX`: home → x, away → 110−x, `sim.ts:3872`); `depth = 1,5 × (100−73)/37 = 1,5 × 0,7297 ≈ 1,09`; `tx = 1,5 + 1,09 ≈ 2,59` ✓ (thiết kế ghi ≈2,6). Assertion cũ `|gk.x − 1,5| < 0,5` FAIL đúng như thiết kế nêu. T8 sweep (`:338`): `dangerAttack = attackX(away, 60) = 50 ≤ 73` → depth = 0 → tx = 1,5m ✓. T8 shot (`:380+`) không bị ảnh hưởng (shot-tracking thắng sweep qua `gkShotHandled`, `:1742-1777`) ✓.
- **(g) Thứ tự step()** — xem (c) ✓.
- **(h) Điểm bắt FAR:** (a) kick branch tồn tại — `launchFlight("pass", ...)` tại `:2779`, `:2788`, `:2829` (xem C22 về trích dẫn); (b) micro-decide là code mới, điểm bắt được nêu tên đúng vị trí sẽ viết. 4 counters FAR đã liệt kê ở §6 ✓.
- **(i) Flank test cửa sổ settle:** định nghĩa settle (3s sau kickoff + 3s sau mỗi restart, sample 1/s, wide roles |anchor y − 34| ≥ 20) tránh được flaky của assert runtime mọi frame (R7 vòng 2) ✓.
- **Fixture 6 giá trị — đếm lại bằng script:** `fixtures-mu-vs-arsenal.json` 4 (home DR/DL + away DR/DL); `fixtures-mu-3421-vs-arsenal.json` 2 (away DR/DL; home 3-4-2-1 không có DR/DL) ✓. Cặp DC away `[24,26]`/`[24,42]` ở cả 2 fixture (mirror-y đổi bên cho nhau) ✓; MC/AMC away đều y=34 (DM `[38,34]`, MC `[52,34]`, AMC `[65,34]`) ✓; MC/AMC home fixture 3421 (`[45,26]`/`[45,42]`, `[68,26]`/`[68,42]`) là home nên không đổi ✓. AML/AMR custom `[65,12]`/`[65,56]` đã khớp bảng ✓.
- **Mirror-y tay 14×2:** away DR `[85,10]`, DL `[85,58]`, AML `[45,56]`, AMR `[45,12]` — đúng quy ước cánh ✓. `anchorFor`/`anchorForPlayer` hiện chỉ mirror x (`:188-201`), module-private (chưa export) ✓ — đúng như §1(c) nêu.
- **Scoring tách `scorePassTargets` — khả thi:** vòng scoring `sim.ts:2437-2560` (124 dòng) KHÔNG chứa `rng.`, `emit`, `launchFlight` hay gán `anticipation` (gán ở `:2570`, ngoài vòng); offside roll `rng.chance(0.25)` ở `:2617` cũng ngoài vòng — tách hàm thuần scoring-only được, `decide()` giữ rolls như thiết kế nêu ✓. `M2_TOP_K = 3` (`offball.ts:22`) ✓; `RUN_CAP_M2_M = 3`, `RUN_CAP_M1_M = 10` (`offball.ts:14-15`) ✓.
- **Intent phát rộng — không flood counter:** `intentEndReason` là Sim-level map 8 lý do (bounded); intent bị supersede được đếm chứ không sinh object mới mỗi tick ngoài 1 object per-player ghi đè mỗi micro tick ✓. Không phát hiện ồ ạt ngoài thiết kế.
- **Không đụng phạm vi:** TURN_MAX/TURN_K/D_PIVOT/ABRAKE, peakSpeedInstant, L6, EP56, P2 — không phát hiện lấn ✓.

---

## Kết luận QC

**FAIL — chặn implement.** V3 đóng B8 và toàn bộ C14–C19/R7–R10 của vòng 2, nhưng 2 finding Chặn mới (B9, B10) đều nằm ở cơ chế trung tâm §5 — luật chặn M1 và invalidation live-run — và đều là "thiết kế viết một đằng, code chạy một nẻo": `m2Entry` set muộn hơn định nghĩa (B9), clear rộng hơn định nghĩa (B10). Sửa thiết kế theo B9–B10 (cộng C21–C22) rồi QC lại vòng 4 trước khi implement. Không có finding nào đòi đổi hướng P1 hay đụng TURN_MAX/TURN_K/D_PIVOT/ABRAKE/peakSpeedInstant. Không ghi `green_bug_free` / Done.
