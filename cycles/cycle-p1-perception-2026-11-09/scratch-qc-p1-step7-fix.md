# QC độc lập — commit bước 7 (0ec19fd) + vòng chẩn đoán sút giảm (DIAG-SHOT-DROP.md)

- **Verdict tổng thể: PASS** — không có finding Chặn. Commit + chẩn đoán đứng vững trên bằng chứng đo lại độc lập.
- **Phạm vi:** commit `0ec19fd` (branch `feat/p1-perception`), `FIX-STEP7.md`, `DIAG-STEP7-FIX.md`, `DIAG-SHOT-DROP.md`, `IMPLEMENT-P1.md`, suite + probes.
- **Phương pháp:** KHÔNG tin lời báo cáo — chạy lại toàn bộ suite một lần; chạy lại 9 probe (fix-gk-diag ×2 cây, gk10, gkcause, shotdrop5, diag-gk ×2 cây, fix-verify, seed3dur, seed3gap); rebuild lại cây step-7 từ cây FIX bằng `rebuild-step7-tree.mjs` và diff; rebuild 2 cây ablation F2-only/F3-only bằng `apply-fix-variant.mjs` và chạy lại; đọc code + grep; kiểm tra bằng tay các phép tính σ và tỉ lệ.
- **Bằng chứng re-run (lưu trong cycle dir, gitignored như mọi `*.log` khác):** `qc-step7fix-suite-rerun.log`, `qc-step7fix-probes.log`. Không sửa code, không commit/merge/deploy/push.
- **Ngày QC:** 2026-11-11. QC agent độc lập (subagent), không phải người implement.

## 1. Commit 0ec19fd — PASS

| Claim | Kiểm chứng | Kết quả |
|---|---|---|
| HEAD = `0ec19fd` | `git log --oneline -1` trên branch `feat/p1-perception` | ✓ `0ec19fd` |
| 9 files, +785/−32 | `git show --stat 0ec19fd` | ✓ 9 files đúng danh sách, `9 files changed, 785 insertions(+), 32 deletions(-)` |
| Message trung thực | `git log -1 --format=%B` | ✓ Ghi suite 188/189, 1 fail goal-kick (7 vs sàn >12), "chấp nhận TẠM THỜI", quyết (b) 11/11, sút giảm mở vòng chẩn đoán riêng, A/B hoãn sau vòng orbit. Không ghi `green_bug_free`, không ghi `Done` |
| `p1-use.test.ts` bắt buộc thật? | File là file MỚI trong commit; suite step-6 = 186 test, step-7 = 189 test; `p1-use.test.ts` chứa đúng 3 test | ✓ 186 + 3 = 189. Không có file này không tái hiện được 189 test — kèm theo là bắt buộc, không phải file thừa |
| Suite log không commit — đúng do gitignore? | `git check-ignore` trên `suite-step7-fix3.log` + `.gitignore:32` (`*.log`); so với `d6a4fdc`, `00d9a88` (cũng không commit log) | ✓ Nhất quán. `suite-step7-fix.log` (01:25) và `suite-step7-fix2.log` (01:40) vẫn còn trên disk, chuỗi 3 lần chạy đầy đủ |
| Suite re-run độc lập | `node --test test/*.test.ts` từ `engine/`, chạy lại toàn bộ | ✓ **189 test, 188 pass, 1 fail** — khớp tuyệt đối `suite-step7-fix3.log` (408 s). Fail duy nhất: `goal kicks lead to a GK distribution (or an 8s corner), never a stall` |

## 2. Từng fix F1–F4 — PASS (4/4 mục tiêu đúng)

### F1 — bound T6 theo pace (de Ligt 7,28 m, leg 2,01 m pass) ✓
- Code: `engine/test/amend-d.test.ts:296-307` — bound `(0, sprintCap × legTicks/30]`, `sprintCap = sprintSpeedMS(pace,100,false)`.
- Kiểm bằng tay: `jogSpeedMS(14,100,false) = (0.073+0.7×0.102)×1.0×30 = 4,332 m/s`; `sprint = 4,332×1,8 = 7,80 m/s`; `7,80×28/30 = 7,28 m` ✓ khớp claim.
- Suite re-run pass ⇒ leg nằm trong bound. Giá trị leg 2,01 m không in lại trong log re-run (test chỉ assert trong khoảng) — ghi nhận, không phải finding (xem §8).

### F2 — BLANK nearest opp cap 10 m, recycle 0 → 1/seed ✓
- Code: `engine/src/sim.ts:172` — `const BLANK_OPEN_CAP_M = 10;` kèm comment ghi rõ PROVISIONAL prior (midpoint thang openness [0,20] m → open ≤ 0,5). `nearestOpponentAtPerceived` (`sim.ts:625-700`) trả `{player, distance, blank}`; khi nearest là BLANK thì `distance = min(bestD, 10)`; comment ghi rõ cơ chế QC-B-01 và cap áp cho CẢ HAI consumer (scoring openness + kick-time pressure) ✓.
- Re-run `probe-step7-diag-gk.ts` trên cây FIX: recycle toGK = **1/seed trên cả 3 seed** (42: 1 pass own-third; 1: 1 pass_failed own-third; 2: 1 pass_failed own-third) ✓ khớp `FIX-STEP7.md`.
- Re-run A2 trên cây FIX: GK BLANK **0,142** rank 6/10, GK FRESH **0,292** rank 6/10, top **AMC 0,588** ✓ khớp `FIX-STEP7.md` (0,142 / 0,292 / 0,588).
- Re-run A2 trên cây step-7 (baseline, không có log lưu trước đó — xem §8): toGK **0/0/0**; GK BLANK **0,317** rank 6/10, GK FRESH **0,467** rank 5/10, top **AML 0,733** ✓ khớp `DIAG-STEP7.md:45-47` đúng từng số. Cơ chế QC-B-01 (inflation outfielder, không phải GK-BLANK) đứng: GK không đổi 0,467 cả hai cây, top 0,547 → 0,733.

### F3 — estimatedPosition decay + clamp, 0 lead ngoài sân (trước 17) ✓
- Code: `engine/src/perception.ts:152-168` — `v(t) = v0·2^(−dt/H)`, `effDt = (H/ln2)·(1 − 2^(−dt/H))`, clamp `[0,110]×[0,68]` tại estimate (không phải post-hoc trên lead), trả decayed `{x,y,vx,vy}`; "near" (<15 m) tính từ last observed position, không từ prediction ✓.
- Unit test: `engine/test/perception.test.ts:79-99` — @1 s H=3 → (53,5716; 32,2142), vx 3,1748; stale 5 s vx=8 → x=110 clamp, vx 2,5198 ✓ (khớp công thức decay, kiểm bằng tay).
- Re-run `probe-step7-fix-verify.ts` (Part B) trên cây FIX: **0 out-of-pitch lead trên cả 3 seed** (pass_failed 412/425/425) ✓ khớp `FIX-STEP7.md`. Số 17 trước fix đã được QC vòng trước xác nhận (seed 42: 6, seed 1: 5, seed 2: 6).
- Cây step-7 đối chiếu sạch: grep `BLANK_OPEN_CAP_M` = 0 hit; `rebuild-step7-tree.mjs` chạy lại 9/9 replacement ok và `diff -r` src/ với `trees/step7-engine/src/` = **byte-identical** ✓ — cây so sánh là tái tạo trung thực, mọi so sánh step-7 vs FIX đứng trên cây đúng.

### F4 — injury test kiểm tra restriction state thay vì cửa sổ 300 tick ✓ (có lưu ý, xem R-01)
- Code test: `engine/test/restarts.test.ts:125-173` — bỏ cửa sổ 300 tick; suy openness của restart từ delivery events (restart event trước injury mà KHÔNG có delivery pass/pass_failed/shot nào trước injury tick thì restart vẫn OPEN; delivery ĐÚNG tick injury không đóng restart) ✓ mirror đúng điều kiện engine.
- Suite re-run pass ⇒ test này pass (chỉ goal-kick fail) ✓.
- Lưu ý: đây là event-proxy v2, không phải đọc trực tiếp `restartRestriction` state (QC-R-04 vòng trước đã nêu; doc + comment trong test ghi rõ minh bạch "Test uses events, engine uses state"). Gap dư (injury trong lúc dropped_ball restart đang mở) đã ghi trong `FIX-STEP7.md`. Không chặn — xem R-01.

## 3. Chẩn đoán sút giảm — kết luận "BLANK" ĐỨNG ✓

Mọi số headline trong `DIAG-SHOT-DROP.md` được tái hiện độc lập bằng re-run probe (log `qc-step7fix-probes.log`):

| Số claim | Re-run độc lập | Kết quả |
|---|---|---|
| 10 seed × 5400 s: sút **142 → 130 (−8%)** | `probe-step7-shotdrop5.ts`: STEP7 142 / FIX 130 | ✓ đúng từng số; per-seed STEP7 12/13/17/6/18/16/11/14/18/17, FIX 11/11/4/11/23/11/14/13/19/13 |
| Bàn **19 → 22 (TĂNG)** | probe 5: 19 → 22 | ✓ |
| Chuyền **6101 → 6475 (TĂNG)** | probe 5: 6101 → 6475 | ✓ |
| Chỉ seed 2 giảm mạnh (−13); seed 3 và 7 TĂNG (+5 mỗi seed) | probe 5 per-seed: seed 2: 17 → 4 (−13); seed 3: 6 → 11 (+5); seed 7: 18 → 23 (+5) | ✓ |
| "Giảm một nửa" 21 → 11 ở cửa sổ 1800 s | `probe-step7-fix-gk-diag.ts` re-run: step-7 TOTAL shots 21 / FIX 11 | ✓ đúng từng số (xem §4) |
| Seed 3 stall lấp đầy cửa sổ 1800 s trên cây FIX (0 sút) | fix-gk-diag FIX seed 3: 19 pass, 0 shot, 0 GK; `seed3dur`: 1800 s → 19 pass / 0 shot / 0 GK; 5400 s → **473 pass / 11 shot / 5 GK** | ✓ đúng từng số — cùng seed/cây, chạy dài hơn thì sống lại |
| Cổng ứng viên bị bác: bóng trong vùng sút +8–10%; canShoot-TRUE tại decide() 432 → 484 (+12%); canLong-TRUE 400 → 412; áp lực tại decide 1,02 m cả hai cây; depth kết thúc tấn công 37,7 → 37,5 m | Đọc lại `probe-step7-shotdrop1/2/4.log` (đã có trên disk, khớp bảng trong doc từng số); probe 4 wrap `Sim.prototype.decide` chỉ trong probe, restore sau (`probe-step7-shotdrop4.ts:36-37`) | ✓ các log khớp doc; không re-run lại probe 1/2/4 vì log đã đủ chi tiết và khớp, ưu tiên re-run các số headline |
| Tỉ lệ nổ box 4,6% → 2,9%, long 3,0% → 1,2% (mỗi nguồn ≤1,5σ); tempo skip = 0 | Kiểm bằng tay từ probe 4: box 20/432 = 4,6% → 14/484 = 2,9%; long 12/400 = 3,0% → 5/412 = 1,2%; σ nhị thức +0,67/−1,24σ và +1,43/−1,14σ khớp doc; probe 2 log: `tempo skip=0` cả hai cây | ✓ |
| Kiểm σ bằng tay | Tổng sút 10 seed: diff 12 trên σ≈16,5 ≈ **0,7σ** ✓; box diff 9 trên σ≈6,3 ≈ 1,4σ; long diff 5 trên σ≈4,4 ≈ 1,1σ — đều trong nhiễu | ✓ các claim σ trong doc tính đúng |

**Đánh giá §3:** "sút giảm là BLANK, không có cơ chế" **đứng**. Không có cổng ứng viên nào cho thấy cơ chế giảm sút; mọi số đều trong nhiễu hoặc tăng; phân rã 21 → 11 thành seed 2 cold roll + seed 3 stall + nhiễu nhỏ seed 42/1 được đo lại đúng từng thành phần.

## 4. Phát hiện thật — goal-kick giảm CÓ HỆ THỐNG, cơ chế ĐÃ CÔ LẬP ✓

| Số claim | Re-run độc lập | Kết quả |
|---|---|---|
| 10 seed × 5400 s: goal-kick **120 → 71 (−41%)** | `probe-step7-shotdrop-gk10.ts`: STEP7 120 (mean 12,0) / FIX 71 (mean 7,1); per-seed khớp từng số | ✓ |
| 9/10 seed giảm (12,0 → 7,1/trận) | GK per-seed STEP7 14/9/13/11/14/11/10/9/17/12 → FIX 7/8/2/5/13/6/6/5/14/5 | ✓ về xu hướng (xem lưu ý nhỏ R-03: thực ra cả 10 seed đều giảm, seed 7 chỉ −1) |
| Predecessor goal-kick (5 seed): sút → GK **38 → 34 (phẳng)**, pass_failed → GK **23 → 1 (toàn bộ drop)** | `probe-step7-shotdrop-gkcause.ts`: STEP7 61 GK = {pass_failed: 23, shot: 38}; FIX 35 GK = {shot: 34, pass_failed: 1} | ✓ đúng từng số — cơ chế được tái hiện độc lập |
| Ablation: F2-only GK 27 → 12, F3-only 27 → 9 | Rebuild 2 cây ablation bằng `apply-fix-variant.mjs` (F3 cần env `FIXED_PERCEPTION=../../engine/src/perception.ts`) + chạy `fix-gk-diag`: F2-only TOTAL **GK 12, shots 13**; F3-only TOTAL **GK 9, shots 13** | ✓ đúng từng số — cả F2 lẫn F3 đều góp phần, khớp bảng §2 |
| Bảng §2 `DIAG-STEP7-FIX.md` đầy đủ | Re-run fix-gk-diag cả hai cây: step-7 TOTAL **GK 27, shots 21, pass 810, pass_failed 593**; FIX TOTAL **GK 7, shots 11, pass 675, pass_failed 413** | ✓ đúng từng số |
| F2 cap + F3 clamp/decay chặn bóng bay ra sau vạch cầu môn? | Đọc code: F3 clamp estimate trong sân + decay vận tốc ⇒ lead không còn văng ra ngoài; F2 cap ⇒ receiver BLANK không còn được chấm open=1,0 ⇒ carrier không còn chọn lead dài vô căn cứ. Bằng chứng đo: pass_failed → GK 23 → 1 + 0 lead ngoài sân | ✓ cơ chế đọc được trong code và khớp số đo |
| Phân phối mới 7 (cửa sổ test) / ~9,5 (quy từ 5400 s) | 7 = đo trực tiếp 4×1800 s ✓; ~9,5 = 4 × 7,1/3 = 9,47 ✓ tính đúng (kỳ vọng từ rate 5400 s, khác với đo trực tiếp 7 — doc trình bày cả hai, không lẫn) | ✓ |
| Doc KHÔNG đặt sàn mới | `DIAG-SHOT-DROP.md:219-220`: "Doc này không đặt sàn mới — đó là quyết định hiệu chuẩn, cần ba chốt." Grep toàn doc: không có dòng nào đề xuất/áp sàn mới trá hình | ✓ |

**Đánh giá §4:** "goal-kick giảm là hệ thống, cơ chế đã cô lập" **đứng**. Bằng chứng mạnh nhất — pass_failed → GK 23 → 1 trong khi shot → GK phẳng 38 → 34 — được tái hiện độc lập đúng từng số, cộng với ablation hai chiều (F2-only 12, F3-only 9) và 0 lead ngoài sân. Đây đúng là defect F3 đang được sửa, không phải engine hỏng.

## 5. Hai đính chính phương pháp

### 5a. Probe 1 / shotDistance — ĐÚNG VỀ KẾT LUẬN, SAI VỀ CƠ CHẾ CÂU CHỮ (R-02)
- Doc claim: "shotDistance trên event trả về −1 (field không có trên event emit)".
- Code thật: shot event emit tại `engine/src/sim.ts:4089,4107` truyền `...extra` với **`distance: f.shotDistance`** — giá trị CÓ trên event, dưới key `distance`. Probe 3 đọc `e.shotDistance` (undefined → −1) — tức −1 là **lỗi tên field trong probe**, không phải field vắng trên event.
- Kết luận của doc (không dùng meanDist của probe 3; band 16–25 m = 0 là artifact đo vị trí bóng lúc flight resolve; dùng probe 4 decide-time distance) **vẫn đúng và không bị ảnh hưởng**. Chỉ cần sửa câu chữ cơ chế. Xem R-02.
- Probe 1 đo vị trí bóng tại tick shot event = lúc flight resolve (gần khung thành), không phải vị trí sút — xác nhận đúng bằng code emit (`shot` event emit sau khi resolve flight) + probe 1 log.

### 5b. Stall seed 3 — ĐÚNG TỪNG SỐ ✓
- Re-run `probe-step7-shotdrop-seed3gap.ts`: **`max event gap=50760 ticks (1692s) after tick 3780`** ✓ khớp doc.
- Re-run `seed3dur`: 1800 s → 19 pass / 0 shot / 0 GK, lastEvent full_time@54000; 5400 s → 473 pass / 11 shot / 5 GK ✓ khớp doc. Stall tự phá ~tick 54540 (gap 3780 → 54540).
- Lưu ý: `matchDurationSeconds` chỉ đặt `totalTicks` (`sim.ts:5105-5110`) — hai lần chạy cùng prefix quỹ đạo, không có cơ chế phụ thuộc duration. Đúng.

## 6. IMPLEMENT-P1.md — ĐÚNG, TRỪ 2 ĐIỂM (xem C-01, C-02)

| Claim cần kiểm | Kết quả |
|---|---|
| Bước 7 đã commit `0ec19fd` (bảng bước + mục gói fix + mục vòng chẩn đoán) | ✓ Bảng dòng 7 ghi `0ec19fd (gồm gói fix F1–F4, quyết (b) 11/11)`, 189 test / 188 pass / 1 fail goal-kick TẠM THỜI; mục gói fix + mục vòng chẩn đoán có mặt, đúng số |
| A/B vẫn hoãn sau vòng orbit | ✓ Ghi rõ A/B hoãn sau vòng orbit; cổng goal-kick floor cần quyết hiệu chuẩn (a) trước A/B |
| Ghi chú mở về cổng goal-kick floor cần quyết (a) | ✓ Có, nhưng **câu nguồn gốc sàn sai** (xem C-01) |
| Heading mục bước 7: "STOP ở cổng cứng (chưa commit)" | ✗ **Stale** — step 7 ĐÃ commit `0ec19fd`; heading mâu thuẫn với bảng + thực tế (xem C-02). Nội dung trong mục mô tả trạng thái STOP trước fix (đúng về lịch sử), chỉ heading sai |

## 7. Findings

### Chặn — KHÔNG CÓ

### Cần sửa

**C-01 — Nguồn gốc sàn goal-kick >12 bị ghi sai trong 2 doc (ảnh hưởng quyết định hiệu chuẩn (a)).**
- Doc ghi (3 chỗ): `DIAG-SHOT-DROP.md:41-42` "sàn test goal-kick (>12 trên 4×1800 s) được hiệu chuẩn từ đo 26 trên engine **trước F3 — tức engine còn defect lead ngoài sân**"; `DIAG-SHOT-DROP.md:218` "hiệu chuẩn từ đo 26 trên engine còn defect F3"; `IMPLEMENT-P1.md:139-140` + `:210` cùng câu.
- Sự thật (`engine/test/restarts.test.ts:46-53`, comment trong test): số 26 đo ngày 2026-11-07 trên 4 seed × 1800 s ở engine **L5b+§1+§2** — engine **trước P1**, dùng TRUE positions, **chưa có perception.ts, chưa có `estimatedPosition`, nên không thể có defect F3** (lead ngoại suy ngoài sân). Cây step-7 (có defect) đo trên cùng cửa sổ là **27**, không phải 26.
- Hệ quả: kết luận "sàn không còn giá trị với engine đã fix" **vẫn đứng** (bằng chứng cơ chế 23 → 1 + phân phối đo 7/9,5 không phụ thuộc câu này), nhưng tiền đề ghi sai. Với quyết định (a), ba cần biết đúng: sàn này **chưa bao giờ là sàn của kỷ nguyên perception** — nó hiệu chuẩn từ hành vi pre-perception; cây step-7 đo 27, engine fix đo 7. Nói đúng còn làm lý do hiệu chuẩn lại mạnh hơn.
- Sửa: đổi câu thành "sàn >12 hiệu chuẩn từ đo 26 trên engine L5b+§1+§2 (true positions, trước P1 — không có perception, không có defect F3); cây step-7 (có defect) đo 27; engine fix đo 7" — ở cả `DIAG-SHOT-DROP.md` (§0 + §4) và `IMPLEMENT-P1.md` (§bước 7 + §A/B). Sửa trước khi trình quyết (a) cho ba.

**C-02 — Heading stale trong IMPLEMENT-P1.md.**
- `IMPLEMENT-P1.md`: mục bước 7 vẫn mang heading "…STOP ở cổng cứng **(chưa commit)**" trong khi bước 7 đã commit `0ec19fd` (bảng dòng 7 ghi đúng). Sửa heading thành trạng thái hiện tại (đã commit, 1 fail goal-kick chấp nhận tạm thời), giữ nội dung lịch sử STOP trong mục.

### Khuyến nghị

**R-01 — F4: event-proxy v2, chưa phải đọc trực tiếp restriction state.**
- Test hiện tại suy openness từ delivery events (đúng điều kiện engine, pass, doc minh bạch). QC-R-04 vòng trước đã ưu tiên đọc trực tiếp state; gap dư (injury trong lúc dropped_ball restart đang mở) đã ghi trong `FIX-STEP7.md`. Không chặn: hoặc giữ proxy + gap đã ghi, hoặc implement state check ở vòng sau. Lưu ý: brief QC ghi "F4 kiểm tra restriction state" — diễn đạt này nói quá; thực tế là proxy qua events.

**R-02 — Sửa câu chữ cơ chế shotDistance (DIAG-SHOT-DROP.md).**
- "field không có trên event emit" → sửa thành: giá trị CÓ emit dưới key `distance` (`sim.ts:4089,4107`), probe 3 đọc nhầm key `shotDistance` nên ra −1. Kết luận (không dùng meanDist probe 3) không đổi.

**R-03 — "9/10 seed giảm" nói chưa chặt.**
- Per-seed GK: cả 10 seed đều giảm (14→7, 9→8, 13→2, 11→5, 14→13, 11→6, 10→6, 9→5, 17→14, 12→5); seed 7 chỉ giảm 1 (14→13) nên gọi là "gần như phẳng" là hợp lý, nhưng "9/10" đếm thiếu 1. Sửa thành "10/10 seed giảm, trong đó seed 7 gần như phẳng (14→13)". Không ảnh hưởng mean 12,0 → 7,1.

## 8. Ghi chú kiểm chứng (không phải finding)

- **Leg T6 2,01 m:** suite re-run pass chứng minh leg nằm trong bound 7,28 m; giá trị 2,01 m không in lại trong log re-run (test assert trong khoảng, không log giá trị). Bound tính tay đúng (7,28 m). Đủ để xác nhận F1 pass; giá trị lẻ 2,01 m dựa vào log fix gốc.
- **Probe 1/2/4 không re-run:** log gốc đã có trên disk và khớp bảng trong doc từng số (zone ticks +10%/+8%, canShoot 432→484, canLong 400→412, áp lực 1,02 m cả hai cây, tempo skip=0); probe 4 wrap decide chỉ trong probe. Re-run thêm không đổi kết quả — các số headline (§3–§4) đã re-run đầy đủ.
- **Không có log lưu cho A2 step-7 gốc** (`probe-step7-diag-gk.log` không tồn tại; comment trong probe nói lần chạy đầu bị trôi màn hình): QC đã re-run trên cây step-7 và tái hiện đúng từng số (0,317/0,467/0,733, toGK 0/0/0) — baseline này giờ đã có bằng chứng re-run (`qc-step7fix-probes.log` §6).
- **Tỉ lệ nổ vs pure roll:** tỉ lệ = số sút / số decide canShoot-TRUE (probe 4): box 20/432 = 4,6% → 14/484 = 2,9%; long 12/400 = 3,0% → 5/412 = 1,2%. Kiểm σ nhị thức bằng tay: box +0,67σ / −1,24σ; long +1,43σ / −1,14σ — khớp doc (±0,01σ). Tổng chênh 16 sút trên σ≈8,2 (~1,9σ ở 3 seed) cũng đúng; 10 seed (probe 5) mới là quyết định.
- **Seed 42 F2-only chỉ 41 pass:** stall (defect orbit đã biết) lộ ra do quỹ đạo diverge — không phải finding mới; doc đã ghi seed 3 stall tương tự trên cây FIX.

## 9. Đánh giá tổng thể

1. **"Sút giảm là BLANK" — ĐỨNG.** 142 → 130 (−8%, ~0,7σ), bàn tăng, chuyền tăng; phân rã 21 → 11 thành seed 2 cold roll + seed 3 stall + nhiễu nhỏ — tái hiện đúng từng thành phần. Không có cơ chế giảm sút nào được tìm thấy, và cũng không cần tìm nữa: không có gì để sửa.
2. **"Goal-kick giảm là hệ thống, cơ chế đã cô lập" — ĐỨNG.** 120 → 71 (−41%), pass_failed → GK 23 → 1, shot → GK phẳng 38 → 34, ablation F2-only 12 / F3-only 9, 0 lead ngoài sân — tất cả tái hiện độc lập đúng từng số. Đây là defect F3 đang được sửa, và sàn >12 đo trên hành vi cũ không còn giá trị.
3. **Doc không đặt sàn mới trá hình** — `DIAG-SHOT-DROP.md` nói rõ không đặt sàn mới; 7 / ~9,5 chỉ là phân phối đo được, trình bày tách bạch (đo trực tiếp vs quy từ rate).
4. **Cần ba quyết ngoài hướng (a)?** Không có finding mới nào cần ba quyết thêm. Chỉ còn: (a) hiệu chuẩn lại sàn goal-kick — nhưng trước khi trình, sửa C-01 để tiền đề đúng (sàn gốc là pre-perception, không phải "engine còn defect F3"). Sau C-01/C-02, commit + chẩn đoán đủ điều kiện để ba quyết (a) và để A/B dùng cổng đã hiệu chuẩn lại.
