# Re-QC vòng 3 — AMEND-D (L5c) — FAIL

- **Nháp:** `cycles/cycle-l5c-diag-2026-11-06/design-offball-runs-AMEND-D-DRAFT.md` — 421 dòng, trạng thái "đã sửa theo re-QC vòng 2, chờ re-QC vòng 3".
- **QC-2:** `qc-amend-D-2.md` (FAIL — B3 + N8/N9/N10).
- **Verdict vòng 3: FAIL — 2 findings chặn mới (B4, B5), đều nằm trong T6 (§3.6). Không có finding không-chặn mới.**
- **QC:** subagent độc lập, chỉ kiểm chứng — không sửa nháp, không sửa code, không chạy sim production.
- **Engine live:** KHÔNG đụng. md5 kiểm chứng sau vòng 3: `sim.ts 608abfe5491931acc408a730355f01f2`, `pass.ts a3c5439d9666d0087b985939c1decc27`, `offball.ts e7eae3496d68662ff7febfd470484853`, `throwin.ts 3bf96fbb125b01a047ccf7a1117da685` — đúng nền L5b.
- **Phạm vi:** T6 viết lại + N8/N9/N10 theo đề xuất QC-2; B1/B2/N1–N7 chỉ xác nhận không đổi (xem §4). Không soát lại toàn bộ nháp.
- **Phương pháp:** tính lại từ code thật (`engine/src/sim.ts`, `pass.ts`, `offball.ts`, `team-roles.ts`) + thực nghiệm trên bản sao scratch (xem §5). Không tin lời nháp hay lời fixer.

## §1. Findings chặn mới

### B4 — T6 không ghim role/phase của CB: PASS được trên bản chỉ-bỏ-exclusion (dòng 315–318, §3.6; dòng 347 §4 T6)

**Khẳng định trong nháp (sai như đã viết):** "Test phải FAIL … trên bản chỉ làm thay đổi 1 (bỏ exclusion mà không có `m1BuildUpDirectionBackLine` — CB chạy lùi: dấu leg đầu < 0, độ dời ròng âm ~−13m …) — chỉ PASS trên code sửa đầy đủ" (dòng 318; lặp lại ở §4 T6, dòng 347).

**Sự thật từ code thật:**

- Role của DC phụ thuộc phase, không phụ thuộc vị trí/carrier (`team-roles.ts`, `roleInPossession`): `attacking_transition` → DC = **Progress**; `build_up` / `progression` / `organised_attack` → DC = **BuildUp**.
- Phase (`sim.ts:930–938`, `phaseAt`): đội có bóng, `recentRegain` (≤150 tick sau regain, KỂ CẢ kickoff) → `attacking_transition`; ngược lại `ballAttack < 36,67` → `build_up`, `< 73,33` → `progression`.
- Hướng M1 (`offball.ts:92–95`, `m1Direction`): Progress → `norm(dir, flank)` — lên + chéo, attack-component **+0,71**; BuildUp → `norm(shiftedRef − carrier)` — trong scenario chuẩn (carrier trước anchor 20m) trỏ XUỐNG, attack-component **−1,00**.
- §3.3(b) (dòng 280) tự ghi: "role Progress của CB vẫn dùng `m1Direction` như cũ" — tức helper mới CHỈ áp cho role BuildUp.
- Scenario T6 như viết ("đội có bóng ở build-up, CB đứng ở anchor, carrier ở trước CB 20m cùng trục", dòng 315) KHÔNG xác định role: "build-up" là nhãn phase nhưng hình học (carrier attackX 46) là phase `progression`; và KHÔNG ghi thời điểm regain — cửa sổ đo nào nằm trong 150 tick sau regain/kickoff thì phase là `attacking_transition` → CB là Progress. Cách dựng tự nhiên nhất (kickoff → đặt vị trí → step 90 tick) cho role Progress trong TOÀN BỘ cửa sổ.

**Bằng chứng thực nghiệm** (bản sao scratch `scratch-t6-m2/`, chỉ bỏ DC/DL/DR khỏi exclusion — tức đúng bản "chỉ làm thay đổi 1"; bóng đặt dưới chân carrier; script `qc3-m2-trace.ts`):

| Biến thể | Role @tick 1 | Store có CB? | Leg M1 đầu | Độ dời ròng | T6(a) | T6(b) |
|---|---|---|---|---|---|---|
| V1: `lastPossessionTick=-1000` (phase progression → BuildUp), seed 1 | BuildUp | không | tick 1, dirX **−1,00** | **−12,91m** | FAIL | FAIL |
| V2: `lastPossessionTick=0` (attacking_transition → Progress), seed 1 | Progress | không | tick 1, dirX **+0,71** | **+9,13m** | **PASS** | **PASS** |

V2 PASS cả hai assert trên bản chỉ-bỏ-exclusion — và trên code sửa đầy đủ kết quả cũng y hệt (role Progress không dùng helper mới, §3.3(b)). Nghĩa là: **T6 như đã viết không phân biệt được bản thiếu helper B2 với bản sửa đầy đủ**, tùy cách dựng cửa sổ. Khẳng định "FAIL trên bản chỉ làm thay đổi 1" chỉ đúng khi CB ở role BuildUp — điều nháp không ghim.

**Hệ quả:** Gate 1 (T6 thuộc §4 bắt buộc, "toàn bộ test §4 pass") có thể xanh trong khi code thiếu đúng bug QC-2 đã bắt (B2). Đây là lỗi chặn.

**Hướng sửa (draft-only, không đụng engine):** ghim role trong đặc tả T6 — yêu cầu `cb.teamRole === "BuildUp"` ở đầu cửa sổ (assert làm tiền điều kiện), và ghi rõ cách dựng: possession đã ổn định (vd. `lastPossessionTick` lùi xa + bóng ở own/middle third, phase `build_up`/`progression`, KHÔNG phải `attacking_transition`). Áp cùng cách ghim cho ca recovery (i) và suy biến (ii) — assert dấu/lateral của chúng cũng giả định hướng BuildUp (ở role Progress, ca (i) cho dấu > 0 thay vì < 0, ca (ii) cho hướng lên-chéo thay vì lateral).

### B5 — T6 không kiểm soát M2: FAIL được trên code sửa đúng (dòng 316–318, §3.6; dòng 286 §3.3)

**Giả định sai trong nháp:** T6(a) viết "bỏ qua leg M2 nếu có — M2 cap 3m, hết trong ~20 tick; nếu sau 30 tick vẫn không có run M1 thì test FAIL" (dòng 316). Đúng cho MỘT leg M2, sai cho chuỗi: store không bị tiêu thụ.

**Sự thật từ code thật:**

- `currentRun` (`sim.ts:581–606`): nhánh M2 được xét **ĐẦU TIÊN mỗi lần run hết hạn**; nếu cầu thủ nằm trong `anticipation` (top-K store từ decide() scoring gần nhất, K = 3, KHÔNG bị tiêu thụ) và guard đạt (`!pressedNoLane && lineOk`), M2 phát leg 3m và return — M1 không bao giờ được xét ở lần hết hạn đó. Leg M2 hết → lần hết hạn sau lại xét M2 trước → **M2 nối tiếp vô hạn chừng nào CB còn trong store**.
- Guard M2 gần như luôn đạt với CB ở build-up: `lineOk` (endpoint ≤ secondLast) hiển nhiên đúng khi CB ở sâu sân nhà; `pressedNoLane` cần đối thủ < 1,5m mà không có lane — hiếm.
- Store tồn tại qua các decide() return sớm: `decide()` return trước khi scoring khi tempo-skip (`sim.ts:1789`) hoặc dribble-only 35% (`sim.ts:1935`) — `anticipation` giữ nguyên giá trị cũ (có thể từ decide scoring trước đó vài chu kỳ).
- §3.3 dòng 286 tự ghi tác dụng phụ: "DC/DL/DR nay có thể nhận M2 run" — nhưng T6 không có biện pháp nào với trường hợp này.

**Bằng chứng thực nghiệm** (cùng scratch, cùng script):

- Q1 — CB CÓ nằm trong store ở scenario chuẩn theo đúng nghĩa đen: seed 42, CB tại anchor (26,26), carrier DM tại (46,26), gọi `decide(0)` trực tiếp → store = **[Matthijs de Ligt, Leny Yoro, Noussair Mazraoui]** — cả hai DC + DR đều top-3. (Seeds 1–2: decide(0) rơi vào tempo-skip/dribble-only nên store null — store phụ thuộc seed, càng chứng tỏ T6 không kiểm soát được nó.)
- Q2 — V3 (role BuildUp, CB trong store): `runKind === "m2"` ở **cả 90/90 tick** (`m2Ticks=90`, `m1Ticks=0`), `firstM1Tick=null`, độ dời ròng **−12,75m** → T6(a) FAIL, T6(b) FAIL. Nhánh M2 này **y hệt trên code sửa đầy đủ** (helper mới chỉ đổi hướng M1 — hướng không bao giờ được xét khi CB còn trong store). Tức T6 như đã viết FAIL trên code đúng khi CB nằm trong store.

**Hệ quả:** T6 như đã viết có thể chặn một implementation đúng (false failure ở cổng bắt buộc), và kết quả của nó phụ thuộc trạng thái store/seed mà test không kiểm soát. Đây là lỗi chặn.

**Hướng sửa (draft-only):** kiểm soát M2 trong T6 — vd. tiền điều kiện `CB ∉ anticipation` ở đầu cửa sổ (hoặc clear store cho CB trong setup test), và ghi rõ hành vi M2-cho-back-line được đo bằng watch `backLineRunCount` ở A/B (§3.3), không phải bằng T6. Nếu fixer muốn T6 bao cả M2 thì phải viết lại assert (vd. lấy mẫu leg M1 đầu tiên BẤT KỂ M2 nối tiếp bao lâu — nhưng cửa sổ 30 tick khi đó không còn ý nghĩa).

## §2. B3 — T6 viết lại: các điểm đã kiểm chứng ĐÚNG (trừ B4/B5)

- **(a) Lấy mẫu leg đầu trong 30 tick (dòng 316):** an toàn. Tính lại từ `jogSpeedMS` (`pass.ts:49`: `(0,073 + pace/20 × 0,102) × energyFactor × 30`): pace 20 tươi = 5,25 m/s = 0,175 m/tick → chạm cap 10m ở tick ~57–58 (flip/re-issue tick 59); pace ≤ 20, energy ≥ 50 thì flip càng muộn (energy thấp → chậm hơn). Cửa sổ 30 tick có biên rộng. Thực nghiệm: V1/V2 leg M1 đầu ở tick 1.
- **(b) Độ dời ròng ∈ (0, 10,5m] (dòng 317):** các số fixer tính được xác minh CHÍNH XÁC bằng mô phỏng rời rạc từng tick của chính tôi (dùng `jogSpeedMS` thật + check cap trước bước di chuyển như `currentRun`): pace 14 tươi → **+7,22m**; pace 15 → **+6,58m**; pace 16 → **+6,18m**; CB mệt pace 14 energy 50 → **+10,07m**. Bound 10,5m phủ cả hai đầu (max lý thuyết ≈ 10,18m: flip đúng tick 90 + một bước tick ≤ 0,18m). Ghi chú nhỏ (không phải finding): câu "pace 14 lật ở tick 90" nói gọn — theo thứ tự check-trước-di-chuyển thì cap chạm ở tick 90, re-issue ở tick 91; số +10,07m và bound không đổi.
- **(c) Cửa sổ đo (dòng 317):** điều kiện "carrier giữ bóng cả chu kỳ, đổi carrier thì cửa sổ không tính" đúng và đủ cho riêng bound độ dời — invalidation `runKind = null` khi đổi carrier/possession ở `sim.ts:550` đã đối chiếu. Thực nghiệm: V1/V2 carrier chuyền đúng tick 90 (decide tiếp theo), cửa sổ [1,90] hợp lệ. Nhưng điều kiện này KHÔNG ghim phase/role/store — xem B4/B5.
- **(d) Ca recovery (dòng 318):** ghi chú "KHÔNG phân biệt được bản chỉ-bỏ-exclusion" ĐÚNG: CB trước support point → cả `m1Direction` cũ (`shiftedRef − carrier`, âm) và helper mới (`shiftedRef − playerPos`, âm) đều cho hướng xuống. Số đối xứng pace 15 → −6,58m và mệt tối đa −10,2m nhất quán với (b). (Vẫn chịu B4: ở role Progress, assert dấu < 0 sẽ trượt trên code đúng.)
- **(e) Ca suy biến (dòng 318):** tính fixer xác minh đúng: leg 2 sau cap lateral mang thành phần attack ≈ **+0,45** (vector (5, −10) → 5/√125 = 0,447) và ΔattackX cuối chu kỳ ≈ **+1,5m** (23 tick còn lại × 0,1495 × 0,447 ≈ 1,54m). Khẳng định phân biệt đúng cho role BuildUp: `m1Direction` cũ cho hướng xuống vì |shiftedRef − carrier| = 15m ≥ 1m và distToCarrier = 15m ≥ 5m — đối chiếu `offball.ts:94–95` đúng từng số. (Vẫn chịu B4: ở role Progress, assert lateral sẽ trượt trên code đúng.)
- **(f) §3.3 (dòng 278):** câu "hướng luôn là hướng lên" đã sửa đúng — phân biệt hướng PHÁT RA với hướng LIVE-RUN, ghi rõ tick lật phụ thuộc pace × energy. Dãy flip pace 14–16 ở tick 65–70 (chạm cap) và mệt ~84–90 khớp mô phỏng của tôi.

## §3. N8 / N9 / N10 — đã sửa đúng, kiểm chứng độc lập

- **N8 — `compute-b1b.py`:** chạy lại script đã lưu, kết quả khớp cả ba số trong §1.2: **away 10,38m; toward 5,73m (expect 5,75m); lateral 8,45m (one-speed 8,82m)**. Phân phối hình học cũng khớp: sprint-run away 63% (375/596), toàn mẫu away 68%. PASS.
- **N9 — biên watch theo seed (§1.5, dòng 135–136):** tính lại đúng từng số. Mean lead: upper theo seed cao nhất 6,02m (từ [5,95, 6,02] ở §1.2) + 0,13×√3 = 0,225 → 0,23 → 6,25 → làm tròn LÊN → **6,3m**. Sprint-run: upper theo seed cao nhất 10,25m (từ [10,04, 10,25]) + 0,19×√3 = 0,329 → 0,33 → 10,58 → **10,6m**. Nháp ghi rõ là biên phán đoán có quy tắc, không phải đo. PASS.
- **N10 — dao động CB (§3.3 dòng 278, §3.7 dòng 330):** chu kỳ tính lại đúng: 20m khứ hồi / 4,33–4,64 m/s = **4,31–4,62s** ("~4,3–4,6s"). Hai watch mới không ngồi đúng ngưỡng kỳ vọng: mean kỳ vọng [+2m, +6m], watch ngoài **[+1m, +7m]** (biên 1m mỗi phía); max kỳ vọng ≤ +11m, watch **> +12m** (biên 1m). §3.6 dòng 321 đã cập nhật: "back-line mean (attackX − anchorX) + max (attackX − anchorX) theo phase (hai watch mới, xem §3.7)". PASS.

## §4. B1 / B2 / N1–N7 — xác nhận không đổi (spot-check, không soát lại toàn bộ)

- **B1:** cổng §1.5 giữ nguyên — mean lead ≤ 6,15m (kỳ vọng chạy hàm [5,92, 6,00]m), sprint-run ≤ 10,1m ([9,70, 9,91]m) (dòng 135–136).
- **B2:** helper `m1BuildUpDirectionBackLine` + chứng minh dấu + T6 assert dấu còn nguyên (§3.3 dòng 278–280).
- **N1:** M_GATE 0,55m (7 lần xuất hiện; Phụ lục A: 0,54m → làm tròn LÊN 0,55m).
- **N2:** `retreatLive` mở m1+m2 (dòng 187).
- **N3:** T4 `runBranchFromDir` + grep khởi tạo (dòng 214–215).
- **N4:** suite 121 test, T9 "119 pass + 2 d3-gk" (dòng 349).
- **N5:** ngưỡng 55% là "mốc bước đầu, KHÔNG phải nửa đường" (§3.7 dòng 330).
- **N6:** phân tích sweep × save + cờ `gkShotHandled` (§3.4).
- **N7:** JOINT_NEITHER ≤ 3 từ 20/21 (95%) có dIssue < 0,55m (dòng 235, Phụ lục A).

## §5. Nhất quán toàn nháp — PASS

- 421 dòng. Không còn `(0, 10m]` ở đâu (grep 0 kết quả).
- "mean-shift" chỉ còn ở dòng 29 (changelog N10 — lịch sử) và dòng 330 (§3.7, giải thích watch cũ đã thay — cho phép); không còn watch mean-shift nào đang chạy.
- "√3" nhất quán: dòng 28 (changelog N9), dòng 135–136 (§1.5).
- "leg đầu" nhất quán: dòng 26 (changelog B3), 316 (§3.6a), 318 (§3.6), 347 (§4 T6).
- "10,5m" nhất quán: dòng 26, 317, 318, 347.
- "±5m": §3.3 dòng 278; §3.7 dùng mean/max watch suy ra từ nó (support cap +6m + nửa biên độ 5m = +11m) — nhất quán.
- §5.2 KHÔNG liệt kê watch §3.7 (7 hàng: mean lead, sprint-run mean lead, recvDisp median, JOINT_NEITHER, RETREAT_SLOW, DF stand, GK stand) — không trùng lặp.

## §6. Bằng chứng thực nghiệm (giữ lại trong cycle)

- `qc3-m2-check.ts` — gọi `decide(0)` trực tiếp trên scenario chuẩn: seed 42 store = [de Ligt, Yoro, Mazraoui] (CB trong store); seeds 1–2 store null (decide rơi vào tempo-skip/dribble-only).
- `qc3-m2-trace.ts` — trace 90 tick trên bản sao scratch `scratch-t6-m2/` (engine copy, CHỈ bỏ DC/DL/DR khỏi exclusion ở `src/sim.ts` — mô phỏng đúng bản "chỉ làm thay đổi 1"; engine live không đụng). Kết quả V1/V2/V3 như bảng ở B4/B5:
  - V1 BuildUp, store null: firstM1Tick=1, dirX=−1,00, net −12,91m → FAIL/FAIL.
  - V2 Progress, store null: firstM1Tick=1, dirX=+0,71, net +9,13m → PASS/PASS (trên bản chỉ-bỏ-exclusion).
  - V3 BuildUp, CB trong store: m2Ticks=90, m1Ticks=0, firstM1Tick=null, net −12,75m → FAIL/FAIL (hành vi M2 y hệt code sửa đầy đủ).
- Chạy bằng `node cycles/cycle-l5c-diag-2026-11-06/qc3-m2-trace.ts` từ `~/workspace/SoccerAnalystAI/` (tái tạo được; scratch 3,4MB giữ nguyên trong cycle).

## Kết luận

**FAIL — 2 chặn mới (B4, B5), 0 không-chặn mới.** Cả hai đều nằm trong đặc tả T6 (§3.6, dòng 315–318): test vừa có thể PASS trên code thiếu helper B2 (khi CB ở role Progress — cách dựng tự nhiên nhất qua kickoff), vừa có thể FAIL trên code đúng (khi CB nằm trong anticipation store — đo được ở seed 42 với đúng scenario chuẩn). Các số học của T6 (flip tick, độ dời ròng, ca recovery/suy biến) đều tính lại đúng; N8/N9/N10 đã sửa đúng; B1/B2/N1–N7 không đổi; nhất quán toàn nháp đạt.

**Bước tiếp:** fixer sửa riêng T6 — ghim `teamRole === "BuildUp"` ở đầu cửa sổ (kèm cách dựng possession ổn định, không phải attacking_transition) và kiểm soát M2 (tiền điều kiện CB ∉ store) — rồi **re-QC vòng 4, tập trung vào T6 đã sửa**. Không cần soát lại §1/§2 hay N8/N9/N10 nếu vòng 4 xác nhận phần còn lại không đổi. Không implement, không chạy A/B cho tới khi re-QC vòng 4 PASS.
