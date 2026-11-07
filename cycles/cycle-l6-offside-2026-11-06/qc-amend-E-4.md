# Re-QC vòng 4 — Nháp AMEND-E (L6: việt vị deterministic + chạy chỗ né việt vị)

- **Nháp:** `cycles/cycle-l6-offside-2026-11-06/design-offball-runs-AMEND-E-DRAFT.md` (423 dòng, md5 `71ad3c07…` — xem N3, trạng thái "Đã sửa theo re-QC vòng 3, chờ re-QC vòng 4")
- **QC-3:** `qc-amend-E-3.md` (FAIL — B1 + N1, đều trong T1(c) cách dựng dự phòng)
- **Người QC:** subagent QC độc lập (verify-only — không sửa nháp, không sửa code, không chạy sim production)
- **Ngày:** 2026-11-06 ~22:58 (+07)
- **Verdict: FAIL — 1 blocking (B1) + 3 non-blocking (N1–N3)**

## Phạm vi + phương pháp

Phạm vi theo đề xuất của fixer: B1 (ba điều kiện bổ sung vào T1(c) dự phòng); N1 (số bước 0,315m). Chỉ mở rộng ra ngoài phạm vi này nếu phát hiện lỗi mới do chính bản sửa lần 3 gây ra — B1 dưới đây là lỗi như vậy: nó nằm trong công thức dự phòng của T1(c) mà fixer viết lại ở vòng 3 (công thức thiếu một điều kiện thứ tư — decide có thể không kick).

Phương pháp: tính lại từ nguồn, không tin lời nháp hay lời fixer. Đã đọc toàn bộ nháp (423 dòng), QC-3, code thật (`engine/src/sim.ts` — `currentRun` ~546–660, `movePlayer` ~666–680, movement loop ~1090–1210 + backstop ~1463–1474, `advanceFlight` ~1541, `decide()` ~1770–2135, scoring + offside check; `engine/src/pass.ts` — `scorePassTarget`; `engine/src/team-roles.ts` — `roleInPossession`; `engine/src/offball.ts` — `m1Direction`). Engine live đang được triển khai AMEND-D song song (sim.ts/pass.ts md5 đã khác L5b — xem cuối file); QC này kiểm chứng CƠ CHẾ, không phụ thuộc số dòng tuyệt đối.

---

## B1 (CHẶN) — T1(c), cách dựng dự phòng (§4, dòng 323): thiếu điều kiện thứ tư — decide(90) có thể không kick chút nào

**Vị trí:** §4, T1(c), phương án dự phòng: *"step tới tick 89, đặt vị trí, rồi `step(90)`"* + assert sau `step(90)` target vẫn vượt vạch, "trước khi assert cờ".

Ba điều kiện của QC-3 (run-state, chọn mục tiêu, vạch) đều đã sửa đúng (xem mục "Đã kiểm chứng ĐÚNG" dưới đây). Nhưng cả ba chỉ lo **vị trí và lựa chọn** — chúng giả định `decide(90)` sẽ kick. Code thật có **ba điểm return sớm trong `decide()` trước khi tới vòng scoring / xét cờ**, và không điểm nào được công thức nhắc tới:

### Chuỗi code thật (đã đối chiếu)

`step(90)` gọi `decide(90)` (`sim.ts:1770`: `if (this.carrier && tick % 90 === 0)`). Trong `decide()`:

1. **Tempo-skip** (`sim.ts ~1790–1791`): `if (this.rng.chance(Math.max(0, 0.5 - tempo) * 0.6)) return;` — tempo 0 → 30% skip, tempo 0,5+ → không skip. **Hiện KHÔNG nổ:** grep toàn `engine/src/` + `engine/test/` không có chỗ nào gán `tempo:` ngoài default `tempo: ins.tempo ?? 0.5` (`sim.ts:515`) → tempo mặc định 0,5 → xác suất skip = 0. Ghi rõ giả định này trong fix (nếu fixture/test dùng tempo < 0,5 thì skip sống lại).
2. **Shot rolls** (`sim.ts ~1800–1890`): box shot 4% (`canShoot` — distance < 16 và tiền đạo, hoặc < 12 bất kỳ vị trí nào) và long shot 2% (`canLongShoot` — 16–30m, MC/DM/DC/DL/DR/WBL/WBR/AMC/AML/AMR). Mỗi roll nổ là `launchFlight("shot", ...)` + `return` — không chuyền, không xét cờ. Công thức dự phòng **không ghi vị trí carrier**, nên carrier trong tầm sút là hoàn toàn có thể (2–4%).
3. **Dribble-only 35%** (`sim.ts ~1935–1945`): `if (this.rng.chance(0.35) && c.input.position !== "GK" && !(restartRestriction...)) { emit "carry"; return; }` — **35%, vô điều kiện với mọi carrier ngoài-GK trong open play**. Không chuyền, không xét cờ, chỉ emit event `carry`.

### Hệ quả

Xác suất không có kick nào ở decide được dựng sẵn, với tempo mặc định 0,5: **≈ 35–38%** (0,35 dribble + shot 0–0,04 × phần còn lại). Với một seed cố định, kết quả là deterministic nhưng **không thể biết nếu không chạy** — stream RNG ở tick 90 phụ thuộc toàn bộ lịch sử 89 tick trước đó. Test viết theo đúng chữ ("step(90) rồi assert cờ") sẽ FAIL trên code đúng khoảng 1/3 trường hợp (theo trạng thái RNG), mà spec không cho implementer bất kỳ manh mối hay cách khắc phục nào — đúng loại lỗi B1 của QC-2 ("test viết theo đúng chữ sẽ FAIL trên code đúng") và QC-3 B1.

**Vì sao chặn, dù có thể "đổi seed cho qua":** đổi seed cho tới khi roll dribble qua là seed-hunting — test pass nhờ may mắn của stream RNG, không phải nhờ construction. Spec trình bày công thức như một construction deterministic ("không dựa vào seed may mắn" — chính chữ của nháp, dòng 323); một construction deterministic không được chứa một cửa RNG 35% không tên.

### Sửa yêu cầu

Bổ sung **điều kiện thứ tư** vào công thức dự phòng T1(c), kèm cách dựng:

1. **Điều kiện:** assert cờ chỉ áp dụng ở một decide mà **một đường chuyền thực sự được attempt tới target đã đặt** (pass launch / flight được tạo, hoặc chính event offside `free_kick` indirect). Một decide dribble-only (`carry` event) hay tempo-skip hay shot **là non-event, không phải failure** — không assert cờ ở tick đó.
2. **Cách dựng (đề xuất chính — retry loop):** trước mỗi decide tick (90, 180, 270, …), (re-)đặt vị trí theo ba điều kiện đã có, step tới tick decide, kiểm tra có kick không; nếu decide dribble/skip/shot thì đặt lại và thử ở decide tiếp theo (mỗi decide kick với P ≈ 0,65 nên kỳ vọng ~1,5 lần thử; giới hạn vòng lặp, vd. 10 decide, và fail nếu không có kick nào — đó mới là dấu hiệu có lỗi khác). Sau một decide dribble, carrier vẫn giữ bóng nên chỉ cần đặt lại vị trí; sau một shot, possession có thể đổi — chờ open play trở lại (carrier tồn tại, không restart pending) rồi mới đặt.
3. **Phương án khác (fixer có thể cân nhắc, CẦN kiểm chứng trước khi chọn):** đặt carrier là GK — GK không bao giờ nhận roll dribble-only (`c.input.position !== "GK"`, Vong 03) và không được sút (`canShoot` loại GK) — nhưng hành vi distribution của GK ở decide đầu tiên chưa được đối chiếu trong vòng này, không được chọn mù.

**Trích dẫn code cho fix:** tempo-skip `sim.ts ~1790–1791` (+ default tempo 0,5 ở `:515`); shot rolls `~1800–1890`; dribble-only `~1935–1945` + emit `carry`; `decide` chỉ chạy khi có carrier (`:1770`).

---

## N1 (không chặn) — Điều kiện (1) không nhắc nhánh M2 được xét trước M1 (cơ chế mô tả thiếu một bước, kết quả vẫn đúng)

**Vị trí:** §4, T1(c), điều kiện (1): *"cả hai đều dẫn tới re-gate cho retreat khi target vượt vạch"*.

**Đối chiếu code thật:** `currentRun` xét **M2 trước M1** (`sim.ts ~581–606`). Nếu target nằm trong anticipation store, M2 được xét trước — công thức chỉ mô tả đường M1 (re-gate → retreat). May mắn là kết quả vẫn đúng, vì guard `lineOk` của M2 (`sim.ts ~600`: `endAttack <= secondLastAttackX(...)`, cap M2 = 3m) ép mọi run M2 được issue cho target vượt vạch phải chĩa về (attackComp ≤ −1/3 — chứng minh: endAttack = attackX(target) + (mdx·dir)·3 ≤ secondLast, attackX(target) ≥ secondLast + 1m → mdx·dir ≤ −1/3; reflectAtEdge không lật được hướng x ở đây vì target ở nửa sân tấn công, xa vạch goal nhà) — nên run M2 đó có `runAttackComp < 0`, backstop miễn (`sim.ts ~1463–1474` chỉ nổ khi `runAttackComp > 0`). Nếu M2 bị từ chối → rơi xuống M1 → retreat như nháp mô tả. Mọi đường đều giữ target vượt vạch.

**Sửa:** thêm một câu vào điều kiện (1): M2 được xét trước nhưng guard `lineOk` đảm bảo run M2 (nếu có) cũng chĩa về, không trigger backstop — trích dẫn `sim.ts ~581–606` + `~600`. Không đổi kết luận, không đổi test.

## N2 (không chặn) — Công thức dự phòng thiếu ba câu làm rõ cách dựng (đều được assert sau step(90) bắt lại, nhưng ghi rõ sẽ tiết kiệm thời gian debug cho implementer)

1. **Role Attack dựng bằng cách nào:** `roleInPossession` (`team-roles.ts`): tiền đạo (AMC/AML/AMR/STC) là **Attack ở cả 4 phase tấn công** (build_up, progression, organised_attack, attacking_transition). Một câu — "chọn target là tiền đạo (AMC/AML/AMR/STC)" — là đủ để điều kiện (1) dựng được mà không cần tra phase. (MC/DM không bao giờ là Attack — đừng chọn tiền vệ làm target.)
2. **Không restart pending ở tick 90:** movement loop bỏ qua `currentRun` khi `restartPending`/`restartRestriction` (`sim.ts ~1185`: `else if (!this.restartPending && !this.restartRestriction && !p.injured)`) → target drift về anchor, có thể về lại onside. Assert sau `step(90)` sẽ bắt được, nhưng một câu "đảm bảo không có restart pending ở tick 90 (nếu có thì chọn tick decide khác)" tránh cho implementer một lần debug mò.
3. **Observable cho "carrier chọn target":** điều kiện (2) nói "kiểm tra lại và điều chỉnh nếu carrier chọn mate khác" nhưng không ghi kiểm tra bằng gì — ghi rõ: quan sát `sim.flight.targetPlayer` / event pass sau tick decide (hoặc chính event offside mang tên target).

## N3 (không chặn) — md5 nháp do fixer báo không khớp file trên disk

Fixer báo draft md5 `9d02caf6…`; file trên disk đo được `71ad3c07…` (đo hai lần độc lập — parent + QC vòng này — cùng kết quả, 423 dòng). Nội dung đã kiểm chứng trực tiếp từ disk (mọi fix của vòng 3 đều có mặt), nên không ảnh hưởng kết luận — nhưng fixer cần **tính lại md5 sau lần ghi cuối cùng**, không lấy md5 của bản trung gian.

---

## Đã kiểm chứng ĐÚNG (không finding)

### B1 (QC-3) — điều kiện (1) Run-state: ĐÚNG (trừ N1 trên đây)

- Backstop (`sim.ts ~1463–1474`, clamp tại `:1466`): `if (runDecided && !flightFired && runAttackComp > 0)` → `wallBackstopX` kẹp **vị trí hiện tại** về đúng vạch. Khớp.
- Live run không re-gate giữa chừng: `currentRun` trả đúng hướng đã lưu (`sim.ts ~556–558`: `if (p.runKind !== null && dist(...) < p.runCapM) return {dirX: p.runDirX, ...}`). Khớp.
- `runDecided`/`runAttackComp` gán ở `sim.ts:1193` (`runAttackComp = run.dirX * dir`) / `:1200` (`runDecided = true`). Khớp.
- Progress re-gate cho diagonal: `m1Direction` (`offball.ts:92–95`) trả `norm(dir, flank)` → attackComp = 1/√2 ≈ **0,71** → backstop kẹp. Khẳng định "chỉ role Attack mới dùng được" ĐÚNG.
- Attack re-gate khi d < 0: gate trả retreat (`offball.ts` `attackRunGate`, d < 0 → `dirX: -dir`) → attackComp = −1 → backstop miễn. Khớp.
- `runKind =` trong toàn `sim.ts` chỉ có đúng 3 điểm gán: ~551 (invalidate trong `currentRun`), ~575 (`issue()`), ~1138 (movement loop: carrier → null). Khớp QC-3.
- Assert sau `step(90)` target vẫn vượt vạch, trước khi assert cờ: phân biệt được "setup bị backstop phá" với "engine không thổi cờ" — thiết kế assert đúng.

### B1 (QC-3) — điều kiện (2) Chọn mục tiêu: ĐÚNG

- Vòng scoring (`sim.ts ~1989–2075`), `if (target)` (`:2098`), cờ (`:2132`) — cờ chỉ xét MỤC TIÊU ĐƯỢC CHỌN, sau vòng scoring. Khớp (số dòng lệch +8 so với nháp do khối comment AMEND-D D1 chèn trong vòng scoring — xem ghi chú cuối file).
- Công thức điểm đã đối chiếu (`pass.ts:330–338`): `score = relProg01×0,55 + open×0,35 + roleBonus − lateralShare×0,15 − gkPenalty`, trừ thêm `outLead` 0,15 và `reachDiscount` ≤ 0,50. `roleBonus` (`sim.ts:1971–1980`): −0,1…+0,25 (max swing 0,35 giữa hai ứng viên).
- "Tiến lên nhất + mở nhất" bao 0,90 trọng số dương lớn nhất (0,55 + 0,35) — là heuristic đúng để đặt target; nó KHÔNG phải đảm bảo toán học (roleBonus/lateral/reachDiscount/outLead có thể lật lựa chọn — vd. lead không tới được ở sprint thì −0,50), nhưng nháp **không trình bày nó như đảm bảo** — nó đi kèm "kiểm tra lại và điều chỉnh … nếu carrier chọn mate khác", và chính vòng kiểm-tra-điều-chỉnh đó là cơ chế đảm bảo. Spec đúng như viết.
- Mọi số hạng điểm đều phụ thuộc vị trí và điều chỉnh được (đặt mate lùi/xa/lệch hơn hạ điểm của họ; đặt carrier gần target hơn hạ reachDiscount) — không có ràng buộc cứng nào khiến target không thể thành lựa chọn tốt nhất. Construction khả thi.

### B1 (QC-3) — điều kiện (3) Vạch: ĐÚNG

- Vạch là `opps[1]` — attackFrame cao thứ hai trong TẤT CẢ đối thủ, tính lại ở `decide(90)` (`sim.ts:2123–2127`; `attackFrame` là closure theo frame của carrier: home → `p.x`, away → `110 − p.x`). Khớp.
- Toán biên worst-case tính lại: target dịch tối đa 0,315m + vạch dịch tối đa 0,315m = **0,63m < 1m** — và vẫn đúng kể cả khi identity của `opps[1]` đổi giữa tick 89→90 (mỗi đối thủ ≤ +0,315m nên second-highest mới ≤ second-highest cũ + 0,315m). Khớp.
- Các cơ chế khác chạy giữa lúc đặt vị trí và lúc decide xét cờ đã soát: **GK subsystem** (chỉ tác động GK; GK có thể là một trong hai đối thủ cao nhất — điều kiện (3) "đặt mọi đối thủ khác sau vạch dự định" bao cả GK) ✓; **energy** (chỉ đổi tốc độ, đã nằm trong bound 0,315m) ✓; **movement loop của cầu thủ khác** (chỉ dịch vạch/target ≤ 0,315m mỗi người — đã nằm trong bound 0,63m) ✓; **flight branch** (không flight nào đang bay khi carrier tồn tại — `launchFlight` set carrier null — nên `flightFired = false`) ✓; **wall/corner/loose-ball overrides** (chỉ nổ khi có restart/corner/wall/loose-ball — không có ở open play tick 90) ✓. Cơ chế duy nhất còn sót là decide-gating — chính là B1 vòng này (nó không nằm giữa placement và decide, nó nằm TRONG decide).

### N1 (QC-3) — số bước tối đa 0,315m: ĐÚNG

- Tính lại từ `movePlayer` (`sim.ts ~666–680`): `speed = (0,073 + pace/20 × 0,102) × energyFactor × effortMult`; tối đa pace-20 sprint, energy 100 → (0,073 + 0,102) × 1,0 × 1,8 = **0,315 m/tick** (energyFactor ≤ 1,0; effortMult max 1,8 sprint; độ dời kẹp theo độ lớn vector, không theo trục). Khớp.
- Đồng bộ 5 chỗ: changelog, §3.2, T6, T1(c), Phụ lục A (8 lần xuất hiện do 2 dòng nhắc 2 lần — đếm theo chỗ, không theo lần). Khớp.
- Suy ra M_GATE_M: 0,315 + 0,15 = **0,465m**; M_GATE_M **0,55m giữ nguyên**, dư 0,085m theo chiều an toàn — số học đúng, giá trị/cổng không đổi. Khớp (§3.2 dòng 256 + Phụ lục A dòng 403 đồng bộ).
- "0,39m" chỉ còn 2 chỗ: changelog dòng 39 (trích số cũ sai làm lịch sử) và dòng 149 (§2.1 — max margin vượt vạch ĐO ĐƯỢC 0,380m, không phải bước tối đa — phân biệt đã ghi rõ trong changelog). Khớp.
- Cụm cũ "đặt trực tiếp vị trí target + secondLast": 0 lần xuất hiện. Khớp.
- Ghi chú số dòng QC-3 trích (T1(c) 316, T6 295) nay là dòng 323/302 sau khi chèn changelog — đúng.

### Nhất quán toàn nháp: ĐÚNG (spot-check, các phần QC-3 đã xác nhận không đổi)

- §2.7/§3.7/§5.2/Phụ lục A đồng bộ (JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1, tổng 13 = D2; D2 ≤ 13 thắng). 423 dòng.
- B1 (QC-2) assert thời điểm T4 ca 2, N1 (QC-2) điều kiện hình học, N2 (QC-2) phương pháp làm chủ, N3 (QC-2) quy tắc D2 ≤ 13 thắng — không động lại trong bản sửa vòng 3 (chỉ T1(c) dự phòng + số 0,315m đổi); spot-check §2.6 dòng 203 vẫn giữ nguyên nội dung QC-2 đã xác nhận.

---

## Ghi chú về môi trường kiểm chứng (không phải finding)

- **Engine live đang đổi dưới tay QC:** `sim.ts` md5 `6f8e4025…`, `pass.ts` `0850f8c7…` — khác L5b (`608abfe5…` / `a3c5439d…`) vì agent triển khai AMEND-D đang chạy song song; `offball.ts`/`throwin.ts` vẫn đúng L5b. QC này kiểm chứng cơ chế trên code hiện tại — mọi cơ chế liên quan (backstop, currentRun, scoring, offside check, movePlayer) đều khớp nháp.
- **Số dòng trích dẫn trôi +8 dưới vòng scoring:** khối comment AMEND-D D1 (deviation) chèn trong vòng scoring làm các dòng sau nó lệch +8 so với L5b (flag `2124` → `2132`, `if (target)` `~2090` → `2098`, opps `~2114–2119` → `2123–2127`, receiptTick `~2621` → `2629`). Các trích dẫn "~" vẫn đúng; trích dẫn tuyệt đối "sim.ts:2124" trong §0/§1 là số dòng L5b — sẽ trôi tiếp khi triển khai, không phải lỗi của nháp.

---

## Kết luận

**FAIL — 1 blocking.** Ba điều kiện của QC-3 (B1) và số 0,315m (N1) đều đã sửa đúng và kiểm chứng được từ nguồn. Chỉ còn **B1 vòng này (T1(c) dự phòng thiếu điều kiện thứ tư — decide có thể không kick: dribble-only 35% + shot rolls)** là chặn: công thức đặt-trực-tiếp như viết sẽ fail trên code đúng khoảng 1/3 trường hợp (theo trạng thái RNG) nếu scan bó tay — đúng lúc vòng thành công nhất (situations gần bằng 0). Fixer bổ sung điều kiện thứ tư + cách dựng retry/verify (kèm N1–N3) rồi re-QC vòng 5, tập trung vào T1(c) dự phòng.

**Quan sát ngoài phạm vi (không phải finding vòng này, để parent quyết):** cùng một expose decide-gating áp dụng cho T3 bước (ii) (§2.6: "carrier chuyền cho receiver này với lead vượt vạch") — mọi test sim-level giả định một kick ở tick decide được dựng sẵn đều chịu roll dribble-only 35%. T3 đã qua các vòng QC trước mà không ai soát điểm này; nếu parent muốn, mở một finding riêng cho T3 (không tự mở rộng verdict vòng này vì lỗi đó không do bản sửa vòng 3 gây ra).

Nháp **chưa đủ để triển khai**. Không tuyên bố Done/green. Không sửa nháp, không sửa code trong vòng này.
