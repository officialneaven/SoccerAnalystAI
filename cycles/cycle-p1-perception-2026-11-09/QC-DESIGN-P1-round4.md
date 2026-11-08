# QC-DESIGN-P1-round4 — QC độc lập vòng 4, thiết kế Perception B3 + M1 (DESIGN-P1.md v4) — ☐ Not done

- Ngày QC: 2026-11-09. QC: subagent độc lập (không phải builder). Không sửa file thiết kế, không implement, không merge/deploy/push.
- Đối tượng: `cycles/cycle-p1-perception-2026-11-09/DESIGN-P1.md` v4 (57.942 B, có Phụ lục "thay đổi v3 → v4").
- Đối chiếu: `cycles/cycle-p1-perception-2026-11-09/QC-DESIGN-P1-round3.md` (vòng 3: FAIL, 2 Chặn B9–B10 + 2 Cần sửa C21–C22 + 5 Khuyến nghị R11–R15).
- Baseline đối chiếu: repo `~/workspace/SoccerAnalystAI`, commit `94697f0`, `engine/src/sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67` (khớp thiết kế), 4.249 dòng.
- Phương pháp: đọc code thật trên disk (sim.ts, offball.ts, 2 test file), kiểm lại từng trích dẫn dòng của §5.0/§3/§6/§8, trace tay cơ chế §5.0 qua từng tick (entry, mid-run, store-drop, đổi context, store null, tick trùng). Không tin lời thiết kế.

## Verdict: PASS — KHÔNG CÒN CHẶN, implement được

V4 đóng cả 2 Chặn vòng 3 (B9, B10) và cả 2 Cần sửa (C21, C22) cùng 5 Khuyến nghị (R11–R15) — xem §D. Cơ chế trung tâm §5.0 đã trace tay qua đủ các ca (entry-time, mid-run, store-drop T/T+1/T+2, đổi carrier cùng phía, đổi possession, store null, tick trùng) và đứng vững: bound 1,5m thực thi được, block store-drop bền, clear bằng stamp chỉ kích hoạt đúng 1 lần mỗi lần đổi context.

Còn lại **0 Chặn, 5 Cần sửa (C23–C27), 4 Khuyến nghị (R16–R19)** — toàn bộ là khiếm khuyết về đặc tả (predicate chưa định nghĩa, phạm vi chưa ghi đủ, tiền điều kiện test thiếu, trích dẫn dòng lệch), KHÔNG có lỗ hổng cơ chế nào làm bound thủng hay hành vi sai. Điều kiện: **C23–C27 phải được sửa trong DESIGN-P1.md (v4.1) hoặc ghi vào IMPLEMENT-P1.md trước khi implement phần liên quan** (§3(a), §5.0, §8, §9) — đây là sửa chữ nghĩa + tiền điều kiện, không cần vòng QC lại toàn bộ, nhưng parent/QC nên đối chiếu diff v4.1 một lần trước khi implement chạy.

---

## A. Findings Chặn

_Không còn. (B9, B10 đã đóng — xem §D.)_

---

## B. Findings Cần sửa

### C23 — §3(a) + §5(a)(i): predicate của micro tick KHÔNG được định nghĩa; câu "tick % 90 === 0 cũng là micro tick" SAI với đa số carrier

**Bằng chứng:**
- §3(a) chỉ định nghĩa `microPhase = playerIndex % 6`, KHÔNG viết ở đâu điều kiện micro-decide kích hoạt. Predicate duy nhất suy ra được là `tick % 6 === microPhase`, nhưng thiết kế không ghi — implementer phải đoán (hoặc hiểu thành `tick % 6 === 0` cho mọi cầu thủ, mất stagger).
- Câu §5(a)(i): "Trên tick trùng (`tick % 90 === 0`), `decide()` chạy sau movement loop và rebuild store, overwrite store micro-refresh." Sai: `90 % 6 === 0`, nên tick 90 chỉ là micro tick của carrier có `playerIndex % 6 === 0` (index 0, 6, 12, 18 — 4/22 carrier). Với 18/22 carrier còn lại, tick `decide()` KHÔNG có micro-refresh nào để overwrite.
- `decide()` chạy sau movement loop tại `step()` `:2214-2215` (`if (this.carrier && tick % 90 === 0) this.decide(tick)`) — phần này đúng; chỉ có phần "cũng là micro tick" là sai.

**Hậu quả đã trace — KHÔNG phá cơ chế (nên không phải Chặn):** khi trùng tick thật sự xảy ra (carrier index % 6 === 0), helper bị gọi 2 lần trong cùng tick với 2 store có thể khác nhau (micro pre-movement dùng vị trí/run-state trước loop; decide post-movement dùng vị trí/run-state sau loop — scoring đọc `m.runDirX/mLiveRun/m.vCurr` thay đổi trong loop, và carrier đã dribble). Trace tay: lần gọi thứ 2 thấy `oldPlayers` = store micro (không phải store pre-tick); cầu thủ bị drop giữa 2 lần gọi vẫn giữ `m2Entry` (helper (iv) không làm gì) nên block còn; cầu thủ vào lại ở lần 2 không reset `m2Entry` (giữ bound tích lũy theo context); hủy live M1 chỉ áp cho newly-entered ở lần 2. Double-call là idempotent và lành — nhưng thiết kế phải NÓI điều đó thay vì khẳng định một bất biến sai.

**Yêu cầu sửa:** (1) Viết tường minh predicate: micro-decide của cầu thủ kích hoạt khi `tick % 6 === microPhase` (với `microPhase = playerIndex % 6`). (2) Sửa câu "tick trùng": overwrite chỉ xảy ra khi carrier có `microPhase === 0`; các tick `decide()` còn lại không có micro-refresh cùng tick — vô hại vì `decide()` tự rebuild store. (3) Ghi rõ helper gọi 2 lần trong cùng tick trùng là an toàn (lần 2 đọc `oldPlayers` = store micro, không reset `m2Entry` của cầu thủ còn trong store).

### C24 — §5.0(3): fallback set "≤ 1 tick sau đổi context" chỉ đúng với đổi carrier CÙNG PHÍA; đổi possession thì nhánh M2 không tới được, fallback là dead code

**Bằng chứng:**
- Nhánh M2 yêu cầu `ant.side === p.side` (`sim.ts:656`). Sau đổi possession, store cũ mang `side` của phía cầm bóng cũ; cầu thủ phía cầm bóng mới có `p.side !== ant.side` → nhánh M2 bị bỏ qua hoàn toàn, fallback set không bao giờ chạy với họ. Cầu thủ phía cũ (nay phòng thủ) không gọi `currentRun` (loop chỉ gọi cho phía carrier, `:1520`) → fallback cũng không chạy với họ.
- Trường hợp fallback THỰC SỰ hoạt động là đổi carrier cùng phía (chuyền/tackle trong cùng possession): `ant.side` vẫn khớp, `:598-601` đã invalidate `runKind` (runCarrier mismatch) nên continuation bị bỏ qua, nhánh M2 tới được ngay ở tick đầu tiên sau đổi context → fallback set `m2Entry` tại vị trí hiện tại. Đúng ≤ 1 tick — nhưng chỉ trong ca này.
- Ngoài ra, "lần tới nhánh M2 đầu tiên xảy ra trong 1 tick" còn giả định cầu thủ gọi `currentRun` ở tick tiếp theo — sai khi cầu thủ đang bị `restartRestriction`/`restartPending` chặn (`:1548` không gọi `currentRun`) hoặc chấn thương (`:1548` loại injured). Lúc đó lần tới nhánh M2 đầu tiên bị dời tới khi restriction hết (~90 tick), fallback set dời theo — vẫn đúng về mặt logic (không có M2 issue nào trong lúc đó), nhưng câu "≤ 1 tick" không còn đúng theo nghĩa đen.

**Yêu cầu sửa:** (1) §5.0(3) ghi rõ phạm vi: fallback chỉ áp cho đổi carrier cùng phía; đổi possession → nhánh M2 không tới được do `ant.side` mismatch, entry của phía mới do helper set ở lần refresh tiếp theo (micro ≤ 6 tick / decide ≤ 90 tick), không qua fallback. (2) Thêm qualifier "khi cầu thủ gọi `currentRun` ở tick tiếp theo (không bị restart/injured chặn)". (3) Test §9 "B9 fallback — stale-store window" phải ghi rõ dùng **đổi carrier cùng phía** (không phải đổi possession) — nếu test đổi possession thì expectation "vẫn được issue M2" sai ngay từ tiền đề (nhánh M2 không tới được).

### C25 — §9 test B9: assertion `episodeKey` KHÔNG còn `run:m1:*` ở tick sau khi vào store có thể FAIL giả khi M2 bị từ chối (pressedNoLane/lineOk); dung sai độ dời thiếu overshoot 1 tick

**Bằng chứng:**
- Sau khi helper hủy live M1 lúc vào store (tick T), tick T+1 `currentRun` đi vào nhánh M2. Nếu M2 bị từ chối vì `pressedNoLane` (`near.distance < 2m` và `!laneOk`, `sim.ts:666`) hoặc `!lineOk` (`:669-670`) thì code fall through M1 (`:676` comment) và luật chặn sau M2 KHÔNG kích hoạt (cap còn dư + còn trong store → `m2BlockHolds` false) → issue M1 press-escape → `episodeKey` lại là `run:m1:*`. Test như viết ("tick sau, episodeKey KHÔNG còn `run:m1:*`") sẽ FAIL dù cơ chế đúng — đây là đường press-escape hợp lệ mà §5(a)(ii) tự thừa nhận.
- Dung sai độ dời: (B) chỉ cắt live M1 ở tick ĐẦU TIÊN mà `distFromEntry ≥ 1,5m` (kiểm tra trước continuation mỗi tick), nên press-escape M1 có thể vượt 1,5m tối đa 1 tick di chuyển (~0,27–0,32m ở sprint 8–9,5 m/s ÷ 30 tick/s). Assertion "độ dời pre-kick ≤ 1,5m + phần flight" như viết sẽ FAIL giả tới ~0,3m.

**Yêu cầu sửa:** test B9 phải (1) sắp xếp tiền điều kiện để M2 guards pass (receiver không bị press < 2m, line ok — hoặc assert `episodeKey` chỉ trong ca M2 issue được), HOẶC lấy assertion độ dời làm chính và `episodeKey` làm phụ; (2) dung sai độ dời ghi thành `≤ 1,5m + 1 tick di chuyển (~0,3m) + phần flight`.

### C26 — §8(a): điểm bắt FAR tại `launchFlight` `:2779` KHÔNG có receiver được chọn — clearance không đếm vào mẫu pass

**Bằng chứng:**
- `sim.ts:2779` là nhánh clearance: `launchFlight("pass", c.x, c.y, target.x, target.y, 20, 12, tick, { passer: c, clearance: true })` — `target` là `clearanceTarget(...)`, KHÔNG có `targetPlayer`. Hai lệnh còn lại (`:2788` kick-success, `:2829` kick-fail perturbed) đều có `targetPlayer: target`.
- §8(a) định nghĩa `falseAwarePassNum/Den` trên "receiver được chọn" và liệt kê cả 3 dòng launchFlight không phân biệt — implementer làm theo đúng chữ sẽ đọc receiver tại `:2779` (undefined) để tính `|est − true|`, hoặc đếm clearance vào mẫu pass (sai định nghĩa: clearance không phải pass tới receiver).

**Yêu cầu sửa:** §8(a) ghi rõ: chỉ `:2788` và `:2829` (pass có `targetPlayer`) đếm vào `falseAwarePassNum/Den`; `:2779` (clearance, không có receiver) LOẠI khỏi mẫu (hoặc đếm riêng nếu muốn, không trộn vào Den). C22 coi như đóng về mặt trích dẫn (3 dòng đã nêu đúng), C26 là hệ quả mới phát hiện khi kiểm nội dung từng dòng.

### C27 — Lô trích dẫn dòng trong §5.0/§3(d)/§5(a)(i) lệch (một phần kế thừa từ chính QC vòng 3 — code không đổi, số dòng trong QC3 đã sai)

Đã đối chiếu từng dòng bằng `grep -n`/`awk` trên baseline `94697f0` (`sim.ts` 4.249 dòng):

| Thiết kế viết | Thực tế trên disk | Ghi chú |
|---|---|---|
| Block invalidation `:598-601` | `:597-600` (`if` ở `:597`, body `:598-599`, đóng `:600`) | Lệch 1 dòng; QC3 cũng viết `:598-601` |
| Continuation `:604-608` | `:604-606` (`if` `:604`, return `:605`, đóng `:606`; `:607-608` là `opps`/`oppPts`) | Dòng neo `:604` đúng, range thừa 2 dòng; QC3 cũng viết `:604-608` |
| `nearestOpponent(p)` nhánh M2 `:653` | `:657` (`:653` là dòng comment trong block giải thích M2) | Lệch 4 dòng; QC3 §E(a) cũng viết `:653` |
| Comment fall-through `:681` | `:676` (`// M2 refused … → fall through to M1`); comment nhánh M1 ở `:678`, còn `:681` là `let shifted` trong nhánh M1 | Lệch 5 dòng; QC3 §E(a) cũng viết `:681` |
| `runStartX/Y` trong `issue()` `:636-637` | `:634-635` | Lệch 2 dòng; QC3 cũng viết `:636-637` |
| Clear `defState` "chỉ `:1212/:1214`" (§3(d)(2), kế thừa comment code `:831-837`) | `:1212-1214` là vùng `assignEffort` kiểm tra live run, KHÔNG clear `defState`. Clear thật: `:1518` (`!carrier`), `:1520` (phía carrier), `:1674` (nhánh defend else) | Trích dẫn sai; **nội dung R11 vẫn đúng** (trong restriction, nhánh defend không chạy nên cả 3 chỗ clear đều không tới được đối phương → `defState` stale thật) — chỉ sai số dòng |
| Tempo skip `:2236`, dribble roll 35% `:2394` (§5(a)(i)) | Tempo skip `:2235`, dribble roll `chance(0.35)` `:2393` (`:2236` là `const gx = …`, `:2394` là dòng tiếp nối của điều kiện dribble) | Lệch 1 dòng mỗi cái; trích dẫn mới của v4 |
| §11 bước 3 liệt kê `anticipationContext` trong "SimPlayer fields" | §5.0(1)(i) định nghĩa `anticipationContext` là **field trên Sim** (`{ possession, carrier } \| null`) | Mâu thuẫn nội bộ: §11 ghi sai tầng (SimPlayer vs Sim) |

**Yêu cầu sửa:** sửa toàn bộ số dòng trong bảng trên (và rà lại các trích dẫn dòng khác của §5.0 theo cùng phương pháp `grep -n` trước khi chốt v4.1). Các trích dẫn đã kiểm và ĐÚNG, không cần sửa: `ant` `:655`, `lineOk` `:669`, gán store `:2570`, `decide()` `:2214-2215`, carrier pressure `:2238` + `:2734`, `passDist` `:2629`, `targetPressure` `:2630`, launchFlight `:2779/:2788/:2829`, `attackX` `:3872`, runCarrier/runPossSide trong `issue()` `:639-640`.

---

## C. Khuyến nghị

### R16 — §5.0: (B) và invalidation B7 cần `ant` TRƯỚC dòng khai báo hiện tại (`:655`) — ghi rõ phải hoist

`ant` hiện khai báo ở `sim.ts:655`, SAU continuation `:604-606`. Cả kiểm tra chặn (B) (đặt TRƯỚC continuation) lẫn invalidation B7 (trong continuation) đều cần `ant` cho disjunct store-drop của `m2BlockHolds`. Thiết kế không nói implementer lấy `ant` ở đâu trước `:655`. Đề xuất: ghi rõ hoist `const ant = this.anticipation;` lên trước (B) (hoặc `m2BlockHolds` nhận `ant` làm tham số / đọc `this.anticipation` trực tiếp). Lỗi biên dịch dễ thấy nên không chặn, nhưng thiết kế nên nói trước.

### R17 — §5.0: ghi rõ ngữ nghĩa cửa sổ store-null — disjunct store-drop chết khi `ant === null`, chỉ disjunct cap còn ràng buộc

Khi store null (`target` null → helper set `anticipation = null`), `m2BlockHolds` mất nửa store-drop (cần `ant` tồn tại); cầu thủ từng trong store mà cap còn dư có thể chạy M1 trong cửa sổ này. Đây là hệ quả đúng theo định nghĩa (không còn anticipation regime), và bound tích lũy vẫn bắt lại khi họ vào lại store (re-entry cùng context KHÔNG reset `m2Entry` → `capRemaining` đã cạn → HOLD ngay). Đề xuất ghi một câu vào §5.0 để implementer/tester không đọc đây là lỗ hổng khi gặp trong A/B.

### R18 — §5(a)(ii): sửa câu "press-escape chạy tới cap M1 10m" — cơ chế (B) thực tế bound nó ở 1,5m + ≤ 1 tick overshoot

(B) cắt live M1 ngay tick đầu tiên `distFromEntry ≥ 1,5m`, nên M1 press-escape của store member KHÔNG bao giờ chạy tới 10m khi `m2Entry` còn hiệu lực (tối đa ~1,8m từ entry). Câu hiện tại nói đúng theo nghĩa "không bị cap bound TRỰC TIẾP" nhưng dễ đọc thành "press-escape được chạy 10m" — trong khi cơ chế mạnh hơn lời văn. Đề xuất viết lại: press-escape chỉ chạy tới khi `distFromEntry` chạm 1,5m (cộng ≤ 1 tick overshoot ~0,3m), rồi (B) cắt; cap 10m chỉ áp cho M1 của cầu thủ ngoài store.

### R19 — §9 test B10: ghi tiền điều kiện "intent đang sống" ở tick T

`episodeKey` nhánh `intent:*` chỉ kích hoạt khi `p.offBallIntent !== null` (§3(g)). Trong sim thật, micro-decide phát intent rộng mỗi 6 tick/cầu thủ với hạn 90 tick nên intent gần như luôn sống — nhưng test phải bảo đảm điều đó (chạy đủ tick để micro-decide phát intent, hoặc set `offBallIntent` trực tiếp như test R12), nếu không key rơi về `'anchor'` và test FAIL giả dù invalidation + block đều đúng.

---

## D. Đối chiếu vòng 3 — từng finding v3, trạng thái ở v4

| Finding v3 | Trạng thái v4 | Ghi chú |
|---|---|---|
| B9 (`m2Entry` set muộn trong nhánh M2; bound 1,5m đo sai điểm) | **ĐÓNG** | Helper `updateAnticipation` set tại lúc gán store (§5.0(1)) + hủy live M1 lúc vào store (A) + kiểm tra chặn trước continuation (B). Đã trace tay entry-time và mid-run (xem §E). Sót: C23 (predicate micro tick + câu tick trùng sai), C24 (phạm vi fallback), C25 (tiền điều kiện test B9) |
| B10 (clear `m2Entry` trong block `:598-601` kích hoạt cả khi `runKind === null` → block chỉ tồn tại 1 tick) | **ĐÓNG** | Clear eager bằng stamp (§5.0(2)), chỉ khi possession/carrier đổi, tự vô hiệu sau khi clear. Đã trace T/T+1/T+2 (xem §E) |
| C21 (`:2237` → `:2238`) | **ĐÓNG** | §6 đã ghi `:2238`; đã verify `:2238` = `const near = this.nearestOpponent(c);` |
| C22 (điểm bắt FAR `:2629-2650` chưa tới kick) | **ĐÓNG** (về trích dẫn) | §8(a) đã nêu `launchFlight :2779/:2788/:2829`; đã verify cả 3 tồn tại và đều là `"pass"`. Sót mới: C26 (`:2779` clearance không có receiver) |
| R11 (disjunct restriction cho `defState` stale) | **ĐÓNG** | §3(d)(2) đã có disjunct; code guard `:1581-1582` + comment `:831-837` khớp. Sót: trích dẫn clear `:1212/:1214` sai (vào C27) |
| R12 (giữ assertion `'anchor'` l8 `:88-93` + test riêng `intent:*`) | **ĐÓNG** | §3(g) giữ nguyên + thêm test riêng; đã verify assert `'anchor'` tại `:92`, các assert `:105`/`:127` không set intent |
| R13 (`sx = dir × sxAttack`) | **ĐÓNG** | §4(a) đã viết tường minh; 2 ví dụ số đã kiểm lại (xem §E) |
| R14 (`superseded-by-flight` trong enum) | **ĐÓNG** | §3(e) đủ 9 lý do (đếm tay: carrier-change, possession-change, target-reached, event-kick, event-turnover, superseded-by-run, superseded-by-defend, superseded-by-flight, expired) |
| R15 (guard fallback `dist < 0,5m`) | **ĐÓNG** | §3(f) đã ghi: `dist(cầu thủ, bóng) < 0,5m` → guard không phát trong tick đó |
| B6 (vòng 2, qua B9) | **ĐÓNG** | Bound 1,5m nay đo từ entry thật (helper set tại store assignment); M2 issue cap = `min(3, capRemaining)`; (B) cắt live M1 khi cap hết. Leak còn lại duy nhất: overshoot ≤ ~0,3m (1 tick) — xem C25/R18 |
| B7 (vòng 2, qua B10) | **ĐÓNG** | Invalidation live M2 + block bền qua T+1/T+2 (xem §E) |

---

## E. Những điểm đã kiểm và ĐÚNG (kèm bằng chứng)

- **Baseline khớp:** commit `94697f0`, `sim.ts` md5 `d91d11b6b410e4e96d8c7f3628b3dd67`, 4.249 dòng, DESIGN-P1.md 57.942 B ✓.
- **(a) Helper `updateAnticipation` khả thi:** store chỉ gán ở đúng 1 chỗ (`decide()` `:2570`, gán trực tiếp `this.anticipation = target ? {...} : null`); không còn chỗ gán nào khác (`grep anticipation` chỉ ra `:655` đọc, `:1391` khai báo `{ players: SimPlayer[]; side: TeamSide } | null`, `:2570` gán; `:3383` là attribute không liên quan). Store shape KHÔNG có possession/carrier — đúng như thiết kế nói, nên stamp phải nằm ở field riêng (`m2EntryPoss/m2EntryCarrier` per-player + `anticipationContext` Sim-level). Cả 2 điểm gán (decide + micro-refresh) đều là method trên Sim nên gọi helper được ✓. Tách `scorePassTargets`: vòng scoring `:2437-2560` KHÔNG chứa `rng.`, `emit`, `launchFlight` hay gán `anticipation` (grep trong range trả rỗng); offside roll `rng.chance(0.25)` ở `:2617` nằm ngoài vòng ✓ — tách hàm thuần scoring-only được.
- **(b) Hủy live M1 lúc vào store không phá run M1 ngoài store:** helper (iii) chỉ chạm cầu thủ trong `newStore.players` (newly entered); cầu thủ ngoài store không bị động vào; carrier không bao giờ trong store (vòng scoring duyệt mates, GK bị loại ở `:2570`) và carrier cũng không gọi `currentRun` (loop `:1490-1492` set `runKind = null` cho carrier) ✓.
- **(c) (B) không cắt nhầm live M2:** (B) có điều kiện `p.runKind === "m1"` tường minh; live M2 đi qua (B) rồi tới B7 invalidation trong continuation (chỉ áp cho `runKind === "m2"` + drop) hoặc chạy tới cap tự nhiên ✓. Thứ tự (B) → B7 → return live run là nhất quán: live M1 bị drop thì (B) cắt trước, live M2 bị drop thì B7 invalidate, cả hai đều fall through xuống nhánh M2 → luật chặn → `null` → intent ✓.
- **(d) Clear eager bằng stamp chỉ kích hoạt 1 lần mỗi lần đổi context:** `runPossSide`/`runCarrier` chỉ được gán trong `issue()` (`:639-640`, grep toàn file không còn chỗ gán nào) — đúng như thiết kế dựa vào. Sau khi clear, `m2EntryX === null` nên điều kiện clear sai vĩnh viễn cho tới lần set mới ✓. Clear KHÔNG kích hoạt ở nhánh `runKind === null` đơn thuần (stamp vẫn khớp context → không clear) ✓ — đúng yêu cầu B10. Thứ tự đúng: clear eager đặt ngay sau `:598-601`, trước (B) và continuation, nên stamp cũ bị dọn trước khi (B)/nhánh M2 đọc `m2Entry` ✓.
- **(e) Fallback set — đúng trong phạm vi cùng-phía (xem C24 về phạm vi):** sau đổi carrier cùng phía, tick đầu tiên `currentRun` gọi lại: `:598-601` invalidate `runKind` (runCarrier mismatch) → continuation bỏ qua → nhánh M2 tới được (`ant.side` vẫn khớp) → fallback set `m2Entry` = vị trí hiện tại + stamp mới. M2 issue với cap `min(3, 1,5) = 1,5m` ngay tick đó ✓.
- **(f) Phạm vi cap — cơ chế nhất quán, lời văn cần sửa (R18):** press-escape M1 chỉ issue được khi `m2BlockHolds` false (cap còn dư + còn trong store, luật chặn sau M2); đang chạy thì (B) cắt ngay tick `distFromEntry ≥ 1,5m`. Bất đẳng thức tam giác: M2 issue với cap `min(3, capRemaining)` từ vị trí cách entry `d0` thì độ dời tối đa từ entry là `d0 + (1,5 − d0) = 1,5m` ✓. Bound là bound trên net displacement pre-kick như định nghĩa (QC-2 R10) ✓.
- **(g) Trace tay store-drop với luật clear bằng stamp (B7 + B10):** Tick T: micro-refresh loại receiver khỏi store → `currentRun`: `:598-601` không kích hoạt (runKind `"m2"` còn khớp possession/carrier) → (B) bỏ qua (không phải m1) → continuation: B7 invalidate (`ant` tồn tại, `ant.side === p.side`, `!ant.players.includes(p)`) → `runKind = null` → fall through nhánh M2 (không trong store) → luật chặn (`m2Entry !== null` + store-drop) → return `null` → loop đọc intent ✓. Tick T+1: `:598-601` kích hoạt vì `runKind === null` → set null (no-op); clear eager: stamp khớp context → KHÔNG clear ✓; nhánh M2: không trong store → luật chặn vẫn thỏa → `null` ✓. Tick T+2: tương tự ✓. Block bền cho tới khi context đổi hoặc cầu thủ vào lại store với cap còn dư ✓.
- **(h) Store-null qua helper:** helper (v) xử lý null store (chỉ bước (i)/(v)): context đổi → clear toàn đội + `oldPlayers = []`; context không đổi → cầu thủ cũ giữ `m2Entry` (iv không làm gì), `anticipation = null`, `anticipationContext` cập nhật. Không crash, không reset bound vô lý (re-entry cùng context giữ `m2Entry` cũ → bound tích lũy) — xem R17 về hệ quả disjunct ✓.
- **(i) R13 — ví dụ số đúng:** `attackX` (`sim.ts:3872`): home → x, away → `110 − x`. VD1: bóng x=80, away thủ → `ballAttackX = 30` → `sxAttack = −3` → `sx = (−1)×(−3) = +3` → anchor 85 → 88 ✓. VD2: bóng x=30, home thủ → `ballAttackX = 30` → `sxAttack = −3` → `sx = (+1)×(−3) = −3` → anchor 25 → 22 ✓.
- **(j) R12 / T8 — số học đúng:** l8 `:88-93` là block capped-run → `'anchor'` (assert tại `:92`); amend-d T8 sweep: bóng x=60/y=20, `dangerAttack = 50 ≤ 73` → depth 0 → `tx = 1,5m` (thiết kế đổi assertion từ anchor x sang `1,5 + depth` là đúng); T8 danger (`:362-377`): bóng x=10, away carrier → `dangerAttack = attackX(away, 10) = 100` → `depth = 1,5 × (100−73)/37 ≈ 1,09` → `tx ≈ 2,59` → assertion cũ `|gk.x − 1,5| < 0,5` FAIL đúng như thiết kế nêu ✓.
- **(k) R11 — nội dung đúng:** nhánh defend không chạy khi `restartRestriction && carrier === taker` (`sim.ts:1581-1582`); `defState` chỉ được reset khi `!carrier` (`:1518`), phía carrier (`:1520`), hoặc trong nhánh defend else (`:1674`) — cả 3 đều không tới được đối phương trong cửa sổ restriction → stale thật. Disjunct §3(d)(2) khắc phục đúng chỗ này; restart override vẫn thắng intent (chạy sau trong loop, last-wins) ✓.
- **(l) Hằng số M2:** `RUN_CAP_M1_M = 10`, `RUN_CAP_M2_M = 3` (`offball.ts:14-15`), `M2_PRESS_DIST_M = 2` (`:20`), `M2_TOP_K = 3` (`:22`) ✓ khớp thiết kế.
- **(m) Thứ tự `step()`:** `assignEffort()` (`:1446`) → `refreshTeamRoles(tick)` (`:1467`) → movement loop (`:1488+`) → `decide()` (`:2214-2215`, `tick % 90 === 0`) → snapshot (`tick % ticksPerSecond`, `ticksPerSecond = 30`, `:454`) ✓ khớp §3(a) (trừ câu tick trùng — xem C23). Scan/micro-decide là code mới, vị trí chèn đã ghi rõ (trước movement loop, sau `refreshTeamRoles`) ✓.
- **(n) Không đụng phạm vi:** TURN_MAX/TURN_K/D_PIVOT/ABRAKE, peakSpeedInstant, L6, EP56, P2 — không phát hiện lấn trong v4 ✓.
- **Lưu ý về trích dẫn kế thừa (ghi nhận, không tính thêm finding):** các lệch dòng ở C27 (trừ `:2235/:2393` và `anticipationContext` §11) đã có trong chính QC vòng 3 — code baseline không đổi, số dòng QC3 viết đã sai từ trước; v4 chỉ lặp lại. QC vòng 4 đã đo lại toàn bộ bằng `grep -n`/`awk` thay vì tin trích dẫn cũ.

---

## Kết luận QC

**PASS — không còn Chặn.** V4 sửa đúng bản chất cả 2 Chặn vòng 3 bằng cơ chế §5.0 mới (helper set tại store assignment + hủy live M1 lúc vào store + kiểm tra chặn trước continuation + clear bằng stamp), đã trace tay qua đủ ca và đứng vững; C21/C22/R11–R15 đều đóng. Còn 5 Cần sửa (C23–C27) và 4 Khuyến nghị (R16–R19) — toàn bộ là đặc tả/phạm vi/tiền điều kiện test/trích dẫn, không có lỗ hổng cơ chế. Sửa C23–C27 trong thiết kế (v4.1) hoặc ghi vào IMPLEMENT-P1.md trước khi implement phần liên quan, rồi implement được. Không ghi `green_bug_free` / Done.
