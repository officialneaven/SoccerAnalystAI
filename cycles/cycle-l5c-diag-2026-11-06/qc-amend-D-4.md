# Re-QC vòng 4 — nháp AMEND-D (đã sửa theo QC-3) — VERDICT: PASS

- **Ngày:** 2026-11-06 ~22:30 (+07)
- **Nháp:** `cycles/cycle-l5c-diag-2026-11-06/design-offball-runs-AMEND-D-DRAFT.md` (432 dòng)
- **QC trước:** `qc-amend-D-3.md` (FAIL — B4, B5, đều trong T6)
- **Phạm vi vòng 4 (tập trung, theo đề xuất QC-3):** T6 đã sửa (tiền điều kiện P0/P1/P2 + hai assert + ca recovery/suy biến). B1/B2/N1–N7, B3 (trừ B4/B5), N8/N9/N10 không soát lại toàn bộ — chỉ xác nhận không đổi (nháp vẫn 432 dòng, đúng số dòng bản fixer vòng 3 đã ghi; changelog B1–B5/N1–N10 còn nguyên ở đầu file).
- **Vai trò:** QC ĐỘC LẬP, chỉ kiểm chứng — không sửa nháp, không sửa code, không chạy sim production. Mọi số dưới đây tính lại từ code thật trên disk, không tin lời nháp hay lời fixer.
- **Engine live:** không chạm — md5 kiểm tra cuối vòng: `sim.ts 608abfe5491931acc408a730355f01f2`, `pass.ts a3c5439d9666d0087b985939c1decc27`, `offball.ts e7eae3496d68662ff7febfd470484853`, `throwin.ts 3bf96fbb125b01a047ccf7a1117da685` — khớp đúng trạng thái L5b.

## Verdict: PASS — nháp đủ để triển khai

- **0 finding chặn (B). 2 finding không chặn (N11, N12)** — cả hai đều không làm test PASS sai hay FAIL sai; implementer sửa trong lúc implement (N12) hoặc ghi thêm một câu làm rõ (N11) là đủ, không cần vòng QC thứ 5 cho riêng hai điểm này.
- T6 như đã sửa lần 3 là **đúng**: P0 ghim đúng role, P1 kiểm soát đúng M2, P2 giữ nguyên đúng, hai assert PASS trên code sửa đúng và FAIL trên L5b + trên bản chỉ-bỏ-exclusion với cùng tiền điều kiện P0+P1+P2, hai ca recovery/suy biến đúng và đã ghim P0. B4 và B5 đã đóng.

## Findings

### N11 — Điểm đánh giá P0/P1 chưa ghi tường minh (không chặn)

**Vị trí:** §3.6 T6, đoạn tiền điều kiện ("assert ở đầu cửa sổ đo").

**Vấn đề:** nháp không ghi rõ P0/P1 được đánh giá **SAU khi step tick biên mở cửa sổ (tick % 90 === 0) đã chạy — tức sau decide() ở tick đó**. Store chi phối cửa sổ được gán tại decide() ở tick biên; đọc store TRƯỚC khi step tick biên sẽ đọc store của chu kỳ TRƯỚC (sai). Ví dụ cụ thể: implementer check P1 trước step(90) thì thấy S0; cửa sổ đo sau đó (tick 91–180) lại bị chi phối bởi S1 (gán ở decide(90) cuối step(90)); nếu S1 chứa CB mà S0 không chứa thì leg M2 xuất hiện trong cửa sổ dù P1 đã "pass" — assert (b) có thể FAIL trên code đúng.

**Vì sao chỉ là N, không phải B:** logic của nháp là đúng và cách đọc đúng suy ra được từ chính câu chữ của nháp ("cửa sổ là một decide cycle, biên tick % 90 === 0" + "store chỉ được gán lại trong decide()"), cộng với việc P0 bắt buộc phải step trước mới đánh giá được (`teamRole` khởi tạo `null`, constructor `sim.ts:418/423` không gán role — check P0 trước khi step thì luôn FAIL, implementer tự thấy phải step trước). Harness QC-3 (`qc3-m2-trace.ts`) cũng làm đúng cách này: gọi `decide(0)` thủ công rồi mới đọc store, sau đó step tick 1–90. Cách sửa: thêm một câu vào §3.6 — "P0/P1 được đánh giá SAU decide() ở tick biên mở cửa sổ (store/role chi phối cửa sổ đó), không phải trước khi step tick biên".

### N12 — Số giải thích ở ca suy biến (ii) sai (không chặn)

**Vị trí:** §3.6 T6, ca (ii): "(leg 2 sau khi chạm cap lateral có thể mang thành phần attack > 0 — CB đã dịch ngang 10m nên `shiftedRef − playerPos` có thành phần attack ≈ +0,45, ΔattackX cuối chu kỳ ≈ +1,5m)".

**Vấn đề:** hai số +0,45 / +1,5m là sai hình học và không thể xảy ra trong setup của ca (ii). Vector (5,−10) của fixer chỉ có khi CB xuất phát tại **anchor** (26,26) rồi dịch ngang 10m tới (26,36) — nhưng khi đó `|shiftedRef − playerPos| = 5m ≥ 1m` nên helper KHÔNG trả lateral, leg đầu là hướng lên, mâu thuẫn với chính tiền đề của ca (ii) (CB trong 1m của shiftedRef). Tính lại từ code thật cho setup đúng của ca (ii) — CB tại shiftedRef (31,26), leg 1 lateral tới (31,16):
- Carrier đứng yên: `shiftedRef − playerPos = (0,10)` → thành phần attack **0**, ΔattackX **0**.
- Carrier dribble (~3 m/s, tiến ~6,7m trong 67 tick): `shiftedRef` trôi theo nhưng **bị cap 6m từ anchor** (`shiftedReference`, `offball.ts` — `if (sd > 6)` trả về anchor + 6m theo hướng carrier) nên `shiftedRef.x ≤ 32`; `shiftedRef − playerPos ≈ (1, 10)` → thành phần attack **≈ 0,1**, ΔattackX ≈ 23 × 0,1495 × 0,1 ≈ **0,3m**.
- Giá trị +0,45 cần `shiftedRef.x = 36`, vi phạm cap 6m — **không thể xảy ra**.

**Vì sao chỉ là N, không phải B:** kết luận của nháp (KHÔNG assert độ dời cho ca (ii)) vẫn đúng — độ dời thật tuy nhỏ hơn con số đã ghi (~0–0,6m thay vì ~1,5m) nhưng vẫn khác 0 và phụ thuộc carrier, nên assert độ dời vẫn là fragile. Test spec (chỉ assert hướng leg đầu = lateral) không bị ảnh hưởng; không có test nào PASS/FAIL sai vì hai số này. Cách sửa: sửa hai số thành ≈ 0 (carrier đứng yên) / ≈ 0,1 và ΔattackX ≈ 0–0,6m, hoặc bỏ hẳn số cụ thể, chỉ giữ lý do "leg 2 có thể mang thành phần attack > 0 do carrier di chuyển làm shiftedRef trôi".

## Kiểm chứng chi tiết (tính lại từ code thật)

### 1. P0 — ghim role BuildUp: ĐÚNG

- `roleInPossession` (`team-roles.ts:43–70`, đọc trực tiếp): DC/DL/DR → **BuildUp** trong `build_up`/`progression`/`organised_attack`, → **Progress** trong `attacking_transition`; default → Progress. Khớp nháp.
- `phaseAt` (`sim.ts:930–938`, đọc trực tiếp): possession side + `recentRegain` (tick − lastPossessionTick ≤ 150, kickoff tính) → `attacking_transition`; ngược lại `ballAttack < 36,67` → `build_up`, `< 73,33` → `progression`, còn lại `organised_attack`. Khớp nháp.
- Kickoff đặt `lastPossessionTick = tick` (`sim.ts:1060`, đọc trực tiếp) → `recentRegain` đúng → `attacking_transition` → Progress. **"KHÔNG dựng qua kickoff" đúng.**
- Cách dựng possession ổn định (`lastPossessionTick = −1000`, bóng own/middle third) cho CB ở role BuildUp **suốt cửa sổ 90 tick**: `refreshTeamRoles` (`sim.ts:3661–3677`, đọc trực tiếp) gọi mỗi tick từ `step()` TRƯỚC movement loop, chỉ gán lại role khi phase đổi (`lastPhase` khởi tạo `{home: null, away: null}`). Trong cửa sổ, phase chỉ đổi được qua (a) đổi possession — P2 loại cửa sổ đó; (b) `ballAttack` vượt 73,33 → `organised_attack` — DC vẫn BuildUp; (c) `recentRegain` lật — với `lastPossessionTick = −1000` thì tick − (−1000) chỉ tăng, không bao giờ ≤ 150. **P0 ở đầu cửa sổ là đủ — không cần check lại giữa cửa sổ.**
- Khẳng định đã sửa (FAIL trên bản chỉ-bỏ-exclusion CHỈ đúng khi BuildUp + ∉ store) đối chiếu thực nghiệm QC-3 (đọc `qc3-m2-trace.ts` + tính lại tay, xem §5): V1 BuildUp → FAIL/FAIL; V2 Progress → PASS/PASS trên bản chỉ-bỏ-exclusion, y hệt trên code sửa đầy đủ. **Đúng.**

### 2. P1 — kiểm soát M2: ĐÚNG

- Nhánh M2 xét ĐẦU TIÊN mỗi lần run hết hạn (`sim.ts:581–606`, đọc trực tiếp): `const ant = this.anticipation;` → guard `!pressedNoLane && lineOk` → `issue(mdx, mdy, RUN_CAP_M2_M, "m2", speed)` → `return run`. M1 chỉ chạy khi M2 từ chối. Khớp nháp.
- Store: khai báo `null` (`sim.ts:1076`), đọc tại `:586`, **chỉ gán tại `:2080–2086`** trong `decide()` — không có đường gán nào khác (grep toàn file: chỉ 3 vị trí này + `:2890` là `penaltyCorrectSideProb(this.attr(gk, "anticipation"))`, thuộc tính khác, không liên quan). Gán sau cả hai return sớm: tempo-skip (`sim.ts:1789`, `if (this.rng.chance(...)) return;`) và dribble-only 35% (`sim.ts:1949–1955`, `if (this.rng.chance(0.35) ...)` + `return;`) — cả hai đều trước vòng scoring (`:1956+`) và trước gán store (`:2080`). **"Store chỉ được gán lại trong decide()" đúng; decide() return sớm giữ nguyên store cũ — đúng.**
- Top-K: `.slice(0, M2_TOP_K)` (`sim.ts:2086`), `M2_TOP_K = 3` (`offball.ts:22`). **K = 3 đúng.**
- `decide()` chỉ chạy ở cuối `step()` khi `tick % 90 === 0` (`sim.ts:1771`). Cửa sổ 90 tick (biên tick % 90 === 0) bị chi phối bởi đúng một store — store gán ở decide() mở cửa sổ. **CB ∉ store ở đầu cửa sổ → không leg M2 nào trong suốt cửa sổ — đúng** (với lưu ý điểm đánh giá ở N11).
- Ghi chú "M2-cho-back-line không phải đối tượng của T6 — đo bằng watch `backLineRunCount` ở A/B (§3.3); P1 kiểm soát biến nhiễu, không che lỗi M2": **đúng**. Counter `backLineRunCount` (số run đã issue cho DC/DL/DR, chia theo M1/M2) định nghĩa ở §3.5 và báo trong A/B (§5.3 "counters mới (§2.4/§3.5)") — M2 cho back line hỏng sẽ lộ qua số lượng M2 bất thường, không bị P1 che. (Counter đếm run đã issue — bắt được bất thường về lượng/chuỗi, không bắt lỗi hướng tinh vi; nháp không khẳng định hơn thế.)

### 3. P2 giữ nguyên: ĐÚNG

- Đổi carrier reset `runKind` (`sim.ts:550–552`, đọc trực tiếp): `if (possessionChanged || carrierChanged) { p.runKind = null; p.runDirX = 0; ... }` — áp cho mọi cầu thủ trong movement loop. Carrier chuyền giữa chu kỳ → run của CB mất hiệu lực → bound độ dời vô nghĩa → cửa sổ không tính. **P2 vẫn đúng và đủ cho bound độ dời.**

### 4. Hai assert với P0+P1+P2: ĐÚNG

**(a) Dấu leg đầu — lấy mẫu trong 30 tick đầu, `runKind === "m1"`, `runDirX × attackDir > 0`:**
- Với P1, leg đầu tiên trong cửa sổ đã là leg M1 (không leg M2 nào chen vào — M2 chỉ issue khi run hết hạn và CB ∈ store; P1 loại trường hợp này). Ở cửa sổ đầu trên sim tươi, CB chưa có run trước đó (run đầu issue ở tick 0/1). **Đúng.**
- Tính lại flip sớm nhất (mô phỏng rời rạc từng tick, `jogSpeedMS` `pass.ts:49` = `(0,073 + pace/20 × 0,102) × energyFactor` m/tick): pace 20 tươi = 0,175 m/tick → 58 bước mới đủ cap 10m (tick 1–58 là leg 1, leg mới issue ở tick 59; nháp ghi "~57" — lệch 1–2 tick do quy ước đếm, không ảnh hưởng kết luận). **Lấy mẫu trong 30 tick đầu an toàn với mọi pace ≤ 20 ở mọi energy ≥ 50** (flip nhanh nhất là pace 20 tươi; energy thấp chỉ làm flip muộn hơn). Biên an toàn ~28 tick. **Đúng.**
- Phân biệt: code sửa → leg đầu hướng lên (+1,00); bản chỉ-bỏ-exclusion (BuildUp + store null) → leg đầu −1,00 (QC-3 V1); L5b → `runKind` null → FAIL. **Đúng.**
- Đã xét trường hợp leg M1 cũ mang sang cửa sổ sau (nếu implementer lấy cửa sổ tiếp theo sau một cửa sổ lỗi P0): trong setup của nháp, P0 không thể lỗi (xem §1 — phase không đổi khi P2 giữ), lỗi P2 reset `runKind` (:550), lỗi P1 chỉ cho leg M2 ngắn (cap 3m, ~20 tick — leg M1 đầu tiên của cửa sổ sau vẫn được issue tươi trong 30 tick đầu). **Không phải finding.**

**(b) Dấu + bound độ dời ròng sau 90 tick ∈ (0, 10,5m] — tính lại tay từ code thật** (mô phỏng rời rạc từng tick, `jogSpeedMS` + cap 10m + `currentRun` mỗi tick; CB tại anchor 26, carrier ở trước 20m cùng trục, `shiftedRef` = anchor + 5m):
- Pace 14 tươi (0,1444 m/tick): 70 bước lên = 10,108m, 20 bước recovery xuống = 2,888m → **+7,22m** ✓ (khớp nháp).
- Pace 15 tươi (0,1495 m/tick): 67 bước lên = 10,0165m, 23 bước xuống = 3,4385m → **+6,58m** ✓.
- Pace 16 tươi (0,1546 m/tick): 65 bước lên = 10,049m, 25 bước xuống = 3,865m → **+6,18m** ✓.
- CB mệt không lật trong chu kỳ (pace 14, energy 50 → 0,11191 m/tick): 90 bước = **+10,07m** ✓; tối đa lý thuyết = cap 10m + một bước tick (≤ 0,18m) ≈ 10,2m — **bound 10,5m phủ cả hai trường hợp** ✓.
- Fixture DC nhà là de Ligt pace 14 và Yoro pace 16 (`fixtures-mu-vs-arsenal.json`) — khớp "pace 14–16" của nháp ✓.
- **Tính bền vững với carrier di chuyển (kiểm chứng thêm, nháp không ghi nhưng số vẫn đứng):** `shiftedReference` cap shift ở 6m từ anchor (`offball.ts`) nên `shiftedRef.x ≤ anchor + 6 = 32m` dù carrier dribble xa/nhanh tới đâu; điểm cuối leg 1 của CB ở anchor + 10m ≈ 36m → `shiftedRef − playerPos` luôn có attack-component < 0 ở thời điểm issue leg 2 → **leg recovery luôn hướng xuống, bất kể carrier di chuyển**. Số độ dời của nháp bền vững, không phụ thuộc giả định carrier đứng yên.
- Phân biệt: code sửa → net ∈ (0, 10,5m]; bản chỉ-bỏ-exclusion → −12,91m (QC-3 V1); L5b → 0 → FAIL. **Đúng.**

### 5. Ca recovery (i) và suy biến (ii): ĐÚNG (trừ số giải thích ở (ii) — N12)

- **(i) Recovery** — CB ở trước support point (anchor+10m): helper cho `shiftedRef − CBpos = −5m` → leg đầu hướng xuống. Tính lại: pace 15 → 67 bước xuống = 10,0165m, 23 bước lên = 3,4385m → **−6,58m** ✓; CB mệt không lật → tối đa **−10,2m** ✓; bound **[−10,5m, 0)** ✓. Không phân biệt được bản chỉ-bỏ-exclusion (nháp thừa nhận rõ — `m1Direction` cũng cho hướng xuống khi CB ở trước support point) — ca này chỉ kiểm tra code sửa không hỏng recovery. **Đúng.**
- **(ii) Suy biến** — CB trong 1m của shiftedRef: helper trả `[0, flank]` (attack-component của `runDirX` = 0) ✓; bản chỉ-bỏ-exclusion cho hướng xuống (`|shiftedRef − carrier| = 15m ≥ 1m` và `distToCarrier = 15m ≥ 5m` → `norm(−15,0)` — khớp `offball.ts:94–95`) ✓; L5b FAIL ✓. **Test spec đúng; chỉ số giải thích leg 2 sai (N12).**
- **P0 ghim cho cả hai ca: đúng.** Ở role Progress, `m1Direction` cho hướng lên-chéo (+0,71) nên assert dấu < 0 của ca (i) và assert lateral của ca (ii) sẽ trượt trên code đúng — P0 là cần thiết cho cả hai ca, như nháp đã ghi (QC-3 §2(d)/(e)). ✓

### 6. Đối chiếu thực nghiệm QC-3 V1/V2/V3 (đọc `qc3-m2-trace.ts`, tính lại tay)

Harness QC-3: sim tươi → `kickoff(0)` → `refreshTeamRoles(0)` → đặt carrier DM ở (anchor+20, cùng y), CB ở anchor → `lastPossessionTick` theo ca → gọi `decide(0)` thủ công → đọc store → step tick 1–90, đo firstM1Tick/firstM1DirX/m2Ticks/net (cb.x − x0).

- **V1** (BuildUp, store null, seed 1): firstM1DirX **−1,00**, net **−12,91m**. Tính lại lý tưởng (carrier đứng yên, de Ligt pace 14): leg 1 xuống 70 bước = 10,108m + leg 2 xuống 20 bước = 2,888m → −13,00m. Chênh 0,09m giải thích được: carrier dribble về phía (goalX, 34) làm hướng run có thành phần y nhỏ → thành phần x < 1,00. **Số đo hợp lý, khẳng định FAIL/FAIL đúng.**
- **V2** (Progress, store null, seed 1): firstM1DirX **+0,71**, net **+9,13m**. Tính lại: hướng Progress = `norm(dir, flank)` = (1/√2, ±1/√2) → attack-component 0,707 ≈ 0,71 ✓; độ dời lý tưởng = 7,07×(10,108/10) + 2,04 ≈ +9,19m, chênh 0,06m (cùng hiệu ứng carrier drift). **Số đo hợp lý, khẳng định PASS/PASS trên bản chỉ-bỏ-exclusion đúng.**
- **V3** (BuildUp, CB trong store, seed 42): `runKind="m2"` **90/90 tick**, không leg M1 nào, net **−12,75m**. Phù hợp cơ chế M2 (leg 3m nối tiếp, hướng tránh đối thủ gần nhất + về phía cầu môn — đối thủ ở phía trên nên "tránh" là lùi). **Số đo hợp lý; hành vi M2 y hệt trên code sửa đầy đủ (M2 không đổi trong AMEND-D §3) — đúng.**
- Lưu ý về harness: `refreshTeamRoles(0)` chạy ngay sau `kickoff(0)` khi `lastPossessionTick` còn = 0 → role lúc đó là Progress; role BuildUp chỉ được gán lại ở `step(1)` khi phase đổi (vì `lastPossessionTick` đã bị ghi đè thành −1000 trước đó). Trace in `role@tick1` — đúng điểm cần đo. **Không phải finding** — chỉ ghi lại để implementer không nhầm rằng role đã là BuildUp ngay từ `refreshTeamRoles(0)`.

### 7. Nhất quán toàn nháp (quét)

- Không còn tham chiếu cũ ngoài changelog lịch sử: không có "bỏ qua leg M2", không có "~−13m" (chỉ còn −12,91m đo được), không có "(0, 10m]" (chỉ còn "(0, 10,5m]" ở changelog B3, §3.6, §4 T6). Cụm "M2 cap 3m, hết trong ~20 tick" chỉ còn trong dòng changelog B5 với tư cách giả định **đã bác** ("chỉ đúng cho một leg, sai cho chuỗi"). ✓
- P0/P1/P2 nhất quán ở §3.6 và dòng T6 trong §4 (cùng tiền điều kiện, cùng hai assert, cùng hai ca). ✓
- Changelog QC-3 ghi rõ B4/B5 (dòng 35–36) với cách sửa và vị trí xem (§3.6). ✓
- Trạng thái đầu file (dòng 3) và Phụ lục B (dòng 426) đã cập nhật: "đã sửa theo re-QC vòng 3 (B4, B5 trong T6), chờ re-QC vòng 4". ✓
- Khẳng định FAIL vô điều kiện đã sửa: §3.6 dòng 326 ghi rõ "CHỈ đúng khi CB ở role BuildUp và ∉ store". ✓

## Kết luận

Nháp AMEND-D sau sửa lần 3 **đạt chuẩn để triển khai**: T6 đã đóng đúng hai lỗ B4/B5 mà QC-3 tìm ra, mọi số kiểm chứng được tính lại từ code thật và khớp (trừ hai số giải thích ở ca suy biến — N12 — không ảnh hưởng test). Hai finding N11/N12 nên được sửa bằng một câu làm rõ (N11) và sửa số (N12) trong lúc implement, không cần vòng QC riêng. **Không tuyên bố Done/green_bug_free** — đó là cổng của suite + A/B sau implement.
