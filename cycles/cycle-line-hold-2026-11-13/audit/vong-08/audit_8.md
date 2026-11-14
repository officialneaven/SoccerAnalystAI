# Audit vòng 08 — QC độc lập fix round 7 (cycle-line-hold-2026-11-13)

## §0. Thông tin vòng

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Repo / branch / HEAD:** `~/workspace/SoccerAnalystAI`, `feat/line-hold-4231`, HEAD `79d457c`
  (fix commit `97f0b1e` + bookkeeping `79d457c`; remote `feat/line-hold-4231` =
  `79d457c` — tự xác minh bằng `git ls-remote` trong vòng này).
- **Đối tượng kiểm chứng:** `audit/vong-07/audit_7.md` (QC7 FAIL, 13 findings)
  + `audit/vong-07/fixReport_7.md` (fix round 7) — kiểm chứng độc lập từng cổng
  trong mục "Còn mở" của fixReport_7, bằng số liệu tự tính lại từ disk, không
  tin số của fix report hay của parent.
- **QC vòng này:** độc lập, KHÔNG viết fix. Chỉ viết file này; không sửa file
  khác, không commit, không push, không deploy.
- **Ngày kiểm chứng:** 2026-11-14 (giờ +07). Log suite tự chạy:
  `lh-suite-qc8.log` (chạy nền, xem §2(vi)).

### C15 — đọc lại cả hai nguồn instruction

- Mirror Drive `.instruction`: `~/workspace/instruction/AGENTS.md`,
  **md5 `a97ea92186d5745812e84744b34c8b77`**, mtime 2026-10-16 (46 dòng).
- Repo `officialneaven/instructions`: `~/workspace/instructions-repo/AGENTS.md`,
  **md5 `98de8ce905c281787ebf7922cecdebeb`** (13 dòng).
- Hai file khác md5 vì là **hai tài liệu khác nhau** (bản repo ngắn hơn, là tập
  con/đầu của bản mirror — 13 dòng đầu khớp, mirror có thêm các mục bài học
  C7/C8/...). **Không mâu thuẫn** về bất cứ điểm nào liên quan tới vòng này
  (công thức, đo lường, freeze, cổng QC). Không chọn một bên.

## §1. Verdict — **FAIL: 0 Chặn, 0 Cần sửa, 2 Khuyến nghị (Q8-01, Q8-02)**

Cả 13 findings của QC7 đều đã đóng hoặc ghi mở đúng như quyết định của Danny;
không có finding mới nào ở mức Chặn/Cần sửa; suite re-run của chính vòng này
cho đúng 3 fail đã biết trước (xem §2(vi)). Tuy nhiên, theo bar đã áp dụng
xuyên suốt các vòng QC trước (PASS = 0 blocker + 0 major + 0 open minor),
**vòng này FAIL vì còn 2 Khuyến nghị mở** — cả hai đều là lỗi trình bày số
liệu trong fixReport_7 / IMPLEMENT §7.1, không đổi bất cứ quyết định nào, và
đóng được bằng một vòng sửa chỉ-chữ (docs-only, không code, không chạy lại
sim): sửa 2 câu trong fixReport_7 §B-21 và IMPLEMENT §7.1.

## §2. Kiểm chứng từng cổng (tự tính lại)

### (i) Dấu công thức + B-21 + chọn gain — PASS (có 2 Khuyến nghị về trình bày, §3)

**Dấu trong code — ĐÚNG.**
`engine/src/line-hold.ts:279`: `const c = Math.sign(d) * gPull * Math.abs(d);`
với `d = lenNow − lenPhaseStart`; comment `:254–262` ghi rõ công thức
`c_ℓ = +sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ` và chú thích FIX ROUND 7 (lời văn
thắng, dấu cũ −sign anti-restoring). `linePull` chỉ cộng khi state là
CĂNG/CHÙNG và không BLANK. Hook `sim.ts` (unitFrom) **không đổi code** — diff
của `97f0b1e` trên `sim.ts` ở vùng unitFrom chỉ thêm comment F-12 (guard 1e-9),
logic `d < 1e-9 ? [0,0] : [dx/d, dy/d]` giữ nguyên, và û đã đúng định nghĩa
(từ `p` tới đầu kia) — khớp tuyên bố của fix round.

**Dấu trong DESIGN — ĐÚNG.**
- §6.2 (`DESIGN-LINE-HOLD-4231.md:1644`): `c_ℓ = +sign(e_ℓ) × g_pull ×
  |e_ℓ| × û_ℓ (sửa fix round 7 …; dấu cũ −sign là anti-restoring …; lời văn
  không đổi)`. Lời văn "kéo `p` về phía đầu kia khi line CĂNG, đẩy ra khi
  line CHÙNG" còn nguyên.
- §7.1 hàng B-21 (`:1778`): cùng công thức +sign.
- Grep `−sign` toàn DESIGN = **1 kết quả duy nhất**, chính là chú thích lịch
  sử ở `:1644` ("dấu cũ −sign …"), không phải công thức đang dùng. Tuyên bố
  "không chỗ nào khác còn `−sign(e_ℓ)`" của fix round là đúng theo nghĩa đen
  (chuỗi `−sign(e_ℓ)` không còn), và không còn công thức sống nào dùng dấu −.

**B-21 tính lại từ `b21-fixed-sign.json` (18 hàng = 6 gain × 3 seed) — KHỚP
HOÀN TOÀN với bảng fixReport_7.**
D9 literal, pooled (mean của 3 seed):

| gain | D9(a) meanAbsEAfterPull | D9(b) %\|e\| tăng | pairs (tổng 3 seed) | blankSamples (tổng) |
|------|------------------------|------------------|---------------------|---------------------|
| 0    | null (vacuous)         | null             | 0                   | 567.518 |
| 0,05 | 4,817 | 70,4% | 2.344.546 | 573.446 |
| 0,1  | 4,770 | 70,3% | 2.327.934 | 577.166 |
| 0,25 | 4,569 | 69,1% | 2.311.310 | 565.032 |
| 0,5  | 4,537 | 68,5% | 2.291.724 | 581.234 |
| 1,0  | 4,314 | 67,4% | 2.343.370 | 558.617 |

Per-seed D9(a): seed 42: 4,608 → 4,583 → 4,527 → 4,426 → 4,267; seed 1:
4,866 → 4,883 → 4,531 → 4,576 → 4,322; seed 2: 4,978 → 4,845 → 4,650 →
4,608 → 4,354. Pooled giảm đơn điệu; **per-seed thì KHÔNG** (xem Q8-01).
Tính xác định (determinism): 10/10 hàng của `b21-fixed-sign-partial.log`
(log chạy dở bị VM restart giết) giống hệt hàng tương ứng trong
`b21-fixed-sign.json` (so theo score/goals/shots/offsides/fouls/passes/
passFailed/corners/saves + d9) — tự kiểm bằng script, 0 khác biệt.

**Chọn gain — ĐƯỢC BẢO VỆ BỞI SỐ LIỆU, với lưu ý trình bày (Q8-02).**
Luật design (B-21 §7.1) cho argmin g=1,0 (4,314 m). Fix round từ chối g=1,0
và chọn g=0,25, với 2 lý do — cả hai đều đứng vững khi tôi tính lại band từ
`ab-baseline.json` (goals [1,4], shots [7,17], offsides [8,18], fouls [8,15],
passes [634,691], passFailed [381,441], corners [0,1], saves [0,5] — khớp
IMPLEMENT §6.1) và đối chiếu từng gain:

- (1) D9(a) vẫn đang giảm mạnh ở biên phải (4,537 → 4,314, mức giảm lớn nhất
  trong bảng) — optimum có thể nằm ngoài 1,0, chưa đo. Đúng.
- (2) g=1,0 lệch play rõ: seed 1 shots 26 (band max 17), seed 2 offsides 20
  (band max 18), seed 2 passes 631 (band min 634), seed 1 goals 5 (band max
  4). g=0,5 cũng lệch: seed 2 shots 20, seed 2 offsides 6, seed 1 fouls 16,
  seed 42 fouls 5, corners 3 ở cả seed 42 và seed 1 (band max 1).
  g=0,25 sạch nhất: chỉ passes seed 42 = 706 (+15 trên band max 691, ~2%)
  và một trận 0-0 ở seed 1 (goals 0 — fix round xử lý 0-0 là không tín hiệu,
  nhất quán với cách xử lý ở g=0,05).

Quyết định giữ default shipped = 0 (do T3 đang đo ở g=0, probe T3 không truyền
gain) được ghi rõ trong IMPLEMENT §7.1 (`:246`) và fixReport_7; flip default
sang 0,25 là follow-up một dòng sau QC vòng 08 — không tự ý đổi. Quyết định
này phù hợp luật LH-07 (trận đấu phải giống thật — gain làm lệch play không
được ship dù D9 tốt nhất) và phù hợp hướng performance-play của Danny
13/11. **Không phản đối.**

### (ii) F-03 — test 6 — PASS

`engine/test/line-hold.test.ts:173` (test "linePull: g_pull = 0 contributes 0;
formula pulls toward GIỮ otherwise"): CĂNG e=+2 → `[1, 0]` (về phía đầu kia,
û=+x), CHÙNG e=−2 → `[-1, 0]` (ra xa đầu kia), GIỮ và BLANK → `[0, 0]`.
Comment viết đúng công thức restoring và ghi rõ test v1 đã assert vector ngược
(`[-1,0]`/`[+1,0]`) với comment mâu thuẫn chính vector của nó. File có đúng
18 `test(` (đếm bằng grep). **Tự chạy:** trong suite re-run của vòng này
(§2(vi)), cả 18 test line-hold đều PASS — kiểm từng tên test một bằng grep,
0 thiếu, 0 fail — gồm test `linePull` này và test `d9LiteralFromSamples`
(F-04).

### (iii) F-04 — D9 literal — PASS

`d9LiteralFromSamples` (`engine/src/line-hold.ts:752–830`): đúng định nghĩa
theo nghĩa đen — cặp (t, t+6) (`arr[i].tick − arr[i-1].tick !== 6` thì bỏ),
cùng team+line (key `team:line`), cùng `lenPhaseStart` (đổi mốc thì bỏ),
cả hai sample không BLANK/không frozen, sample đầu phải CĂNG/CHÙNG; ở g=0
trả null + note "vacuous". Test `:417` tự kiểm bằng tay: 3 cặp hợp lệ
(|e| sau kéo 3, 5, 6) → meanAbsEAfterPull 4,667 = (3+5+6)/3 ✓,
pctIncreased 66,7% (2/3 tăng) ✓, blankSamples 1 ✓; g=0 → null + note chứa
"vacuous" ✓; các trường hợp loại (GIỮ đầu, frozen, đổi mốc, gap ≠ 6 tick)
đều có trong test. DESIGN §5.7 (`:1300`) có đoạn "Đo theo nghĩa đen" đúng
nội dung; phép đo cũ giữ tên `d9proxy` trong `measure-line-hold-ab.ts`
(diff của `97f0b1e` chỉ đổi tên + gán `row.d9 = d9LiteralFromSamples(...)`).
`b21-fixed-sign.json` g=0: `meanAbsEAfterPull: null, pctIncreased: null,
pairs: 0` ✓.

### (iv) F-02 / F-05 vẫn MỞ và ghi đúng là mở — PASS

- **F-02:** predictions = 0 trong cả 10 hàng A/B và cả 18 hàng B-21 (tự đếm
  từ JSON). Không có quy tắc sinh prediction nào được bịa: vòng lặp resolve
  trong `lineHoldTick` (`sim.ts:2484–2493`) là no-op có comment ghi rõ
  "(OPEN FINDING #1)". IMPLEMENT §8 OF-15 (`:266`): "Vẫn mở sau fix round
  7 — theo lệnh, không bịa trigger. T3 không đo được P2/P3…" — ghi đúng.
- **F-05:** không tối ưu trong vòng này; IMPLEMENT §8 OF-16 (`:267`) ghi
  đúng: đã đo lại (~252 MB/trận, perceivedMate ~2,9M/trận), chưa tối ưu,
  quyết của Danny. Số học tự kiểm: 25 line × 2 đầu × 2 đội × 27.000 chu kỳ
  = 2,7M lần line-hold + ~0,2M các nơi khác ≈ 2,9M — khớp; số 4,6M của
  audit_7 là sai số học (86 cặp không tồn tại — mọi cạnh tam giác đều là
  line, chỉ có 50 cặp directed). Probe `probe-trace-size-fix7.log`:
  lineHold 27.972.119 B/600 s → chiếu ×9 = 251.749.071 B ≈ 252 MB ✓ khớp
  fixReport. (Lưu ý nhỏ ở §4: con số 321.850 calls/600 s không có trong
  log file nào — chỉ kiểm được bằng số học, xem §4.)

### (v) F-06..F-13 — mỗi cái đều đóng, có file:line — PASS

| Finding | Bằng chứng tự kiểm |
|---------|-------------------|
| F-06 | `LineHoldInput` không còn trong code — grep chỉ còn comment giải thích việc xóa ở `line-hold.ts:513–514`; DESIGN §6.1 (`:1440`) ghi chú xóa + lý do + hướng dựng lại nếu cần. |
| F-07 | `resolveRunPrediction` trả `"already-resolved"` ở `line-hold.ts:477` (second call sau resolve là no-op); kiểu trả về `:474` có `"already-resolved"`; comment `:468–470` ghi rõ "matched" cũ gây nhầm. `net === 0` giữ nguyên ở `:486`, comment `:464–466` ghi D_MIN vẫn BLANK. |
| F-08 | `REST_DEFENCE_BOX` 4 line box ở `line-hold.ts:144`; `ATTACKING_PHASES` 4 label ở `:153` (comment ghi rõ operationalised bởi fix round, "Flagged for QC challenge"); ghi warning ở `sim.ts:2434` (chỉ khi chuyển sang NGẮT-đứt + box + phase tấn công); export `types.ts:322`, recorder `:635/:665`, export `:738/:746`. DESIGN §4.3 (`:818`) ghi chú implement + định nghĩa 4 label. |
| F-09 | `isSetPieceFrozen` (`line-hold.ts:168`) = `kind !== null`; test `:456` đủ 5 kind (corner, indirect_fk, throw_in, goal_kick, dropped_ball) + null → false. `lineHoldTick` (`sim.ts:2299–2303`): frozen = match-global từ `restartPending?.kind`; state giữ pre-set-piece (`:2413` — freeze thắng blank), không re-snapshot `lenPhaseStart` (`:2356`), không advance `lastPhase` (`:2469`), pull = [0,0] (`:2477`), không transition khi frozen (state = state cũ nên nhánh `else if` không chạy — test Sim `:474` assert không transition nào trùng sample frozen). `frozen: boolean` trên mọi sample (`types.ts:319`, test assert `typeof s.frozen === "boolean"`). DESIGN §3.9 (`:691`) ghi chú + contract gap (freeze không có trong contract §6.1/§6.2). Câu hỏi mở (freeze cả delivery window? phân biệt throw-in tấn công/phòng ngự?) được ghi trong code comment (`:160–163`) và fixReport — không giấu. |
| F-10 | Comment cap-hook `sim.ts:997–1001` ghi `:981/:986` (store-drop / m2-block) + "Other null sites: :899 (possession/carrier invalidate), :940 (anticipation-entry cut), :2561 (became-carrier)" — grep `p.runKind = null` cho đúng 5 site: `:899/:940/:981/:986/:2561`. Số cũ `:931/:934` đã sửa. |
| F-11 | IMPLEMENT §1 (`:31–32`) liệt kê `probe-trace-size.ts` + các file/log fix round 7. |
| F-12 | `unitFrom` comment `sim.ts:2455–2457` ("1e-9 is an ARITHMETIC GUARD … not a tuning constant"); DESIGN §7.2 (`:1792`) có hàng guard. |
| F-13 | Test Sim `:474`: live blank → GIỮ-by-prior (assert trên trace thật của Sim 300 s, `blankCount > 0`), frozen flag + không frozen transition + rest-defence warnings đúng shape (line trong box, `to === "NGẮT-đứt"`). Quy tắc phạm vi (freeze thắng blank) được ghi trong comment của test — phát hiện trong lúc test (frozen blank sample đọc CĂNG là đúng hành vi, assert sai đã sửa). |

### (vi) Suite không fail mới — PASS (tự chạy lại toàn bộ)

- Log của fix round (`lh-suite-fix7.log`): **tests 213 / pass 210 / fail 3**,
  bắt đầu 2026-11-13T14:59:19Z, `SUITE EXIT 1` lúc 15:35:45Z (36,4 phút).
  3 fail đúng là 3 fail đã biết trước:
  - `no toGK attempt from the final third (structural ban, seed 42)` (d3-gk)
  - `short own-third GK recycle survives (seeds 42,1,2)` (d3-gk)
  - `contract events carry tags; second balls follow parried saves (shot v2)`
    (`sim.test.ts:117`)
  Log chạy dở bị VM restart giết (`lh-suite-fix7-killed.log`, đúng 15 dòng,
  bắt đầu 14:21:21Z) khớp tuyên bố của fix round.
- **Re-run độc lập của vòng này** (`lh-suite-qc8.log`, `node --test
  test/*.test.ts` từ `engine/`, bắt đầu 2026-11-13 18:43 UTC): **tests 213 /
  pass 210 / fail 3 — trùng khít với log fix7**, 3 fail là đúng 3 fail trên
  (2 d3-gk + contract `sim.test.ts:117`), **không có fail mới**. Cả 18 test
  line-hold đều PASS (kiểm từng tên). Thời gian chạy ~50 phút.
- **Lưu ý đã công khai:** test goal-kick PASS trong cả hai log chỉ nhờ recal
  `>4` còn UNCOMMITTED trong working tree (`engine/test/restarts.test.ts:62`
  ghi "Sàn mới >4 (ba chốt 13/11 08:44): đo được 5") — fix round đã công
  khai điều này, không nhận là kết quả của fix. Trên HEAD sạch, goal-kick
  vẫn FAIL theo audit toàn hệ thống (X-02).

### (vii) A/B g=0 play bit-identical — PASS

Tự so `ab-linehold-fixed-sign.json` với `ab-baseline.json`, 9 metric play
(goals, shots, offsides, fouls, passes, passFailed, corners, saves) + score,
10 seed: **0 khác biệt / 90 ô** (10 hàng, mỗi hàng khớp toàn bộ). Chênh lệch
trace giữa hai file là BY DESIGN (freeze F-09) và khớp đúng bảng fixReport_7:

| seed | transitions | breaks | frozenSamples | restDefWarnings |
|------|-------------|--------|---------------|-----------------|
| 42 | 117.216 → 115.463 | 614 → 612 | 31.050 | 13 |
| 1 | 123.236 → 122.149 | 575 → 574 | 22.950 | 11 |
| 2 | 119.672 → 117.793 | 588 → 583 | 36.050 | 12 |
| 3 | 121.363 → 118.517 | 574 → 574 | 52.450 | 16 |
| 4 | 120.561 → 118.889 | 630 → 631 | 31.350 | 21 |
| 5 | 119.916 → 118.206 | 580 → 575 | 35.250 | 17 |
| 6 | 122.481 → 120.017 | 609 → 611 | 43.200 | 12 |
| 7 | 117.821 → 116.016 | 691 → 689 | 33.750 | 10 |
| 8 | 116.911 → 114.722 | 603 → 603 | 41.550 | 16 |
| 9 | 120.523 → 117.967 | 623 → 627 | 40.350 | 21 |

Chênh lệch transitions ~1,5% là do các chu kỳ đóng băng không ghi transition
(đúng thiết kế freeze); breaks đổi ± vài đơn vị. Không có thay đổi play nào
bị đọc nhầm thành trace.

## §3. Findings

### Q8-01 — Khuyến nghị — Tuyên bố "giảm đơn điệu ở cả 3 seed" là sai với chính bảng số của fix round

- **Bằng chứng:** `b21-fixed-sign.json`, D9(a) per-seed. Seed 1: 4,866
  (g=0,05) → **4,883** (g=0,1, tăng +0,017) → 4,531 (g=0,25) → **4,576**
  (g=0,5, tăng +0,045) → 4,322 (g=1,0). Hai lần tăng, không đơn điệu.
  Seed 42 và seed 2 thì đơn điệu giảm. Tuyên bố "giảm đơn điệu theo gain ở
  cả 3 seed" xuất hiện trong fixReport_7 (mục B-21) và lặp lại trong
  IMPLEMENT §7.1 (`:246`) — trong khi chính bảng per-seed in trong
  fixReport_7 đã chứa các số này (4,866 / 4,883 / 4,531 / 4,576 / 4,322).
- **Ảnh hưởng:** không đổi quyết định. Pooled vẫn giảm đơn điệu ở cả 5 mức
  gain, và 13/15 cặp per-seed liên tiếp giảm — kết luận "lực kéo restoring
  hoạt động đúng lời văn" vẫn đứng. Mức tăng (+0,4% / +1,0%) là nhiễu.
- **Sửa:** đổi câu thành "pooled giảm đơn điệu; per-seed giảm ở 13/15 bước,
  seed 1 có 2 lần tăng nhỏ ở mức nhiễu" (fixReport_7 + IMPLEMENT §7.1).

### Q8-02 — Khuyến nghị — Bảng tác dụng phụ lên play (fixReport_7 §B-21) bỏ sót nhiều ô ngoài băng; câu "tất cả trong băng" ở g=0,05 là sai

- **Bằng chứng (tự tính band từ `ab-baseline.json` + đối chiếu từng hàng
  `b21-fixed-sign.json`):** các ô ngoài băng mà bảng fixReport_7 không nêu:
  - g=0,05: fouls seed 42 = **6** (band [8,15]), passFailed seed 42 = **457**
    (band [381,441]) — trong khi fixReport viết "tất cả trong băng".
  - g=0,1: passFailed seed 42 = **451** (band max 441) — không nêu.
  - g=0,5: fouls seed 42 = **5**, fouls seed 1 = **16**, corners = **3** ở
    cả seed 42 và seed 1 (band max 1) — không nêu (chỉ nêu shots 20,
    offsides 6).
  - g=1,0: goals seed 1 = **5** (band max 4) — không nêu (chỉ nêu shots 26,
    offsides 20, passes 631).
  - g=0,25: goals seed 1 = 0 (band min 1) — không nêu, nhưng nhất quán với
    cách xử lý 0-0 ở g=0,05 (không tín hiệu), không tính là sai.
- **Ảnh hưởng:** không đổi quyết định — bảng đầy đủ làm cho trường hợp
  chống g≥0,5 còn mạnh hơn (corners 3, fouls 16), và g=0,25 vẫn là gain
  sạch nhất (chỉ 2 ô lệch nhẹ: passes +2%, goals 0 trong trận 0-0). Nhưng
  bảng như đang viết khiến người đọc không kiểm được toàn bộ, và một câu
  ("tất cả trong băng") là sai sự thật.
- **Sửa:** in bảng đầy đủ 8 metric × 6 gain (hoặc liệt kê mọi ô ngoài băng),
  và sửa câu g=0,05 thành "chỉ fouls 6 và passFailed 457 ngoài băng nhẹ".
  Lưu ý phương pháp: band min-max từ 10 seed, 3 seed/gain — một ô lệch vài %
  là bằng chứng yếu; các lệch lớn (shots 26, corners 3, goals 5) mới là
  bằng chứng nặng, và chính chúng mới nên gánh kết luận.

## §4. Observations (không phải finding — ghi lại để vòng sau khỏi lặp)

1. **F-08 operationalisation là judgment call, chấp nhận được.** "Phase tấn
   công" = 4 label (build_up, progression, organised_attack,
   attacking_transition) do fix round chọn; design không liệt kê. Lý do
   (đội giữ initiative) là nhất quán, và được ghi rõ "Flagged for QC
   challenge" trong code + DESIGN §4.3. Không phản đối — nhưng T1/Danny vẫn
   là chủ sở hữu định nghĩa này; nếu build_up không được tính là tấn công
   thì số warnings sẽ đổi (warnings A/B: 10–21/trận, chưa phân theo phase
   trong JSON).
2. **F-05: hai con số thời gian chưa được đối chiếu.** Fix round vừa viết
   probe 600 s chạy 8,1 s → chiếu ~73 s/trận, vừa viết các hàng B-21 g=1,0
   lúc tải nhẹ chạy 49–66 s/trận; kết luận "không chậm thêm" dựa trên các
   hàng B-21 (đúng cơ sở — 49–66 s so với ~51 s của v1), còn số 73 s
   (chiếu tuyến tính từ probe 600 s, gồm cả overhead khởi động) không được
   đối chiếu. Tổng runSeconds A/B = 1.811,2 s (tự cộng từ JSON, khớp
   fixReport) bị nhiễm tải tranh chấp — fix round đã ghi rõ điều này.
   Kết luận "chậm ~5,7×" vẫn đứng trên các hàng B-21; F-05 vẫn mở, không
   đổi quyết định.
3. **Con số perceivedMate 321.850 calls/600 s không có trong log file nào**
   (probe-trace-size-fix7.log chỉ có byte trace). Tôi kiểm được bằng số học
   (50 cặp directed × 2 đội × 3.000 chu kỳ ≈ 300.000 + ~20.000 các nơi
   khác ≈ 321.850) và bằng tổng ~2,9M/trận — khớp. Vòng sau nên ghi con số
   đếm vào log để QC khỏi phải tin bằng số học.
4. **DESIGN còn một chuỗi `−sign` duy nhất** — là chú thích lịch sử ở §6.2
   (`:1644`, "dấu cũ −sign là anti-restoring"), không phải công thức sống.
   Không phải finding.
5. **Goal-kick PASS trong suite fix7 chỉ nhờ recal `>4` uncommitted** —
   fix round đã công khai; trên HEAD sạch, goal-kick vẫn FAIL (audit toàn
   hệ thống X-02). Không phải finding mới, chỉ ghi lại để tránh đọc nhầm
   log suite thành "goal-kick đã sửa".

## §5. Files đã tự kiểm trên disk

- `engine/src/line-hold.ts` (linePull `:279`, d9Literal `:752–830`,
  REST_DEFENCE_BOX `:144`, ATTACKING_PHASES `:153`, isSetPieceFrozen `:168`,
  resolveRunPrediction `:464–491`, F-06 comment `:513–514`)
- `engine/src/sim.ts` (lineHoldTick `:2295–2500`, unitFrom `:2455–2458`,
  cap-hook comment `:997–1001`, prediction no-op `:2484–2493`)
- `engine/src/types.ts` (`:319`, `:322`)
- `engine/test/line-hold.test.ts` (18 test, `:173`, `:417`, `:456`, `:465`, `:474`)
- `cycles/cycle-line-hold-2026-11-13/DESIGN-LINE-HOLD-4231.md` (§6.2 `:1644`,
  §7.1 B-21 `:1778`, §5.7-D9 `:1300`, §3.9 `:691`, §4.3 `:818`, §6.1 `:1440`,
  §7.2 `:1792`)
- `cycles/cycle-line-hold-2026-11-13/IMPLEMENT-LINE-HOLD.md` (§1 `:31–32`,
  §7.1 `:246`, §8 OF-14/OF-15/OF-16 `:265–267`)
- `cycles/cycle-line-hold-2026-11-13/audit/vong-07/audit_7.md` (13 findings)
  + `audit/vong-07/fixReport_7.md` (tuyên bố được kiểm)
- `b21-fixed-sign.json` (18 hàng), `b21-fixed-sign-partial.log` (10 hàng,
  determinism 10/10), `ab-baseline.json`, `ab-linehold.json`,
  `ab-linehold-fixed-sign.json`, `lh-suite-fix7.log` (213/210/3),
  `lh-suite-fix7-killed.log` (15 dòng), `probe-trace-size-fix7.log`
- `git show 97f0b1e` (10 file), `git show 79d457c` (2 file bookkeeping),
  `git ls-remote origin feat/line-hold-4231` (= `79d457c`)

## §6. Giới hạn của vòng này

- Không chạy lại B-21 hay A/B (mỗi lần chạy ~30–60 phút sim); kiểm chứng
  bằng cách tính lại toàn bộ từ JSON đã commit + kiểm determinism bằng
  partial log. Nếu parent muốn, B-21 có thể chạy lại độc lập ở vòng sau.
- Suite re-run của chính vòng này ĐÃ XONG (`lh-suite-qc8.log`): 213/210/3,
  trùng khít fix7, không fail mới; 18/18 test line-hold PASS (xem §2(vi)).
- Không kiểm chứng lại các số T2 (suite 206/209, A/B v1) ngoài những gì
  fixReport_7 dùng làm baseline — chúng thuộc QC7, đã được QC7 xác minh.
- Không đánh giá lại quyết định gain (g=0,25) ngoài việc kiểm số liệu:
  đó là quyết định của fix round, tôi thấy số liệu bảo vệ được nó.
