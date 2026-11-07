# Re-QC vòng 2 — Bản nháp thiết kế sửa L5c (AMEND-D) đã sửa theo QC-1 (2026-11-06)

- Verdict: **FAIL — 1 finding chặn mới (B3) + 3 finding không chặn (N8, N9, N10)**. B1 + B2 + N1–N7 của QC-1 đều đã sửa đúng và kiểm chứng được; B3 là lỗi mới sinh ra trong chính bản sửa B2 (test T6 viết lại). Không triển khai với §3.6 T6 như hiện tại; sửa T6 rồi re-QC vòng 3 (tập trung vào T6 + N8/N9/N10).
- QC: subagent độc lập (verify-only), không sửa nháp, không sửa code, không chạy sim production. Kiểm chứng bằng cách: chạy lại script bằng chứng B1 (`compute-b1.py`, `compute-b1b.py`, `validate-c.ts`) + chạy hàm hai pha với setup đúng; tính lại từ `diag-l5b-raw.json` (189 MB) bằng classifier v2 port sang Python; đọc code thật (`engine/src/sim.ts`, `pass.ts`, `offball.ts`); đếm test tĩnh trên disk; kiểm tra md5 engine.
- File QC: `design-offball-runs-AMEND-D-DRAFT.md` (408 dòng, §0–§7 + Phụ lục A/B). Engine không động vào — md5 khớp y hệt L5b live (`sim.ts 608abfe5…`, `pass.ts a3c5439d…`, `offball.ts e7eae349…`, `throwin.ts 3bf96fbb…`, tự kiểm chứng).

## Đã xác minh ĐÚNG (không finding)

### B1 — chạy hàm hai pha: tái tạo hoàn toàn bằng chạy lại độc lập
- Chạy lại `compute-b1.py` (tự chạy, không tin log fixer): SUCCESS 2265 (ball 1320 / none 655 / zero 290); identity `L == exec×|P−C|/20` trên flight sạch **981/981 trong 0,15m, median +0,006m, mean +0,007m, p10 −0,003m, p90 +0,019m, 0 residual > 0,5m**; multi-snapshot spread median 0,000m / p90 0,030m / max 0,199m; pooled mean interval **[5,92, 6,00]m**; sensitivity C ±1m dọc đường bóng → mean L2 7,40/7,04m (trên tập tính được 7,22m — tức sai số khôi phục carrier ~0,006m là không đáng kể).
- Chạy lại `compute-b1b.py` (tự chạy): per-seed **[5,89, 5,97] / [5,95, 6,02] / [5,93, 6,01]m**; sprint-run pooled **[9,70, 9,91]m** (per-seed [9,42, 9,65] / [10,04, 10,25] / [9,66, 9,87]); L2 median **[4,29, 4,42]m**; missing 655 flight (mean lead 3,00m, max 7,88m; jog-run 405 / sprint-run 239 / no-live-run 11); geometry sprint-run away **375/596 = 63%** (strong-away 301 = 50%, toward 221 = 37%); toàn bộ flight away 904/1320 = 68% / toward 32%.
- Chạy lại `validate-c.ts` với hàm `computeLeadPoint` THẬT từ `engine/src/pass.ts` (tự chạy): **25/25 trong 0,15m, sai số lớn nhất 0,006m**.
- Tính tay lại: away pace 15: 13,54m → 10,41m (0,77×); pace 20: 17,90m → 12,81m (0,72×); hệ số co jog/20 ≤ 0,26, exec/20 ≤ 0,47 ✓. Canonical check bằng hàm thật: away 10,38m (tính tay 10,41m, lệch 0,03m = dung sai lặp); **toward đúng setup 5,73m** (tính tay 5,75m); **lateral 8,45m** (một tốc độ 8,82m) — cả hai tự chạy, xem N8 về script ghi sai label.
- Phân biệt mẫu sprint-run: ALL n=1058 mean **10,93m** vs SUCCESS n=844 mean **10,64m** — tính lại từ raw JSON, khớp nháp (khác mẫu, không mâu thuẫn). Sprint share SUCCESS 844/2265 = **37,3%** (per-seed 38,1% / 35,5% / 38,2%) ✓.
- Ràng buộc missing flight `[L×r_min, L]` với `r_min = (1−exec/20)/(1−jog/20)` là đúng: tỉ lệ damping nhỏ nhất đúng bằng trường hợp away thuần (0,77× pace 15), toward = 1,0×, lateral ở giữa — không có hình học nào cho tỉ lệ dưới r_min (hệ số khuếch đại fixed-point luôn nằm giữa jog/20 và exec/20).
- Cổng mới nhất quán với kết quả chạy hàm: mean lead ≤ 6,15m (kỳ vọng [5,92, 6,00] + 0,13m biên reselection — nháp ghi rõ là biên phán đoán KHÔNG đo được, kèm yêu cầu báo thành phần reselection nếu A/B ra trong [6,00, 6,15] — trung thực và kiểm được; cổng nhạy thật là sprint-run ≤ 10,1m, cách no-damping 10,64m đúng 0,54m); recvDisp median hạ xuống watch [4,0, 4,5]m chứa khoảng [4,29, 4,42]m ✓. §1.6 đã bỏ dự báo goals số học (chỉ còn câu thu hồi ở dòng 134) và §5.4 ghi "không dự báo số (A/B đo)" ✓.

### B2 — hướng BuildUp riêng cho back line: chứng minh dấu đúng, khớp code thật
- `shiftedReference` (`offball.ts`): `shifted = anchor + 0,25×(carrier − anchor)`, cap 6m — suy ra `shifted − carrier = (1−k)×(anchor − carrier)`, k ∈ (0; 0,25] ✓ (QC-1 no-op proof đứng). `m1Direction` BuildUp: `v = shiftedRef − carrier`, suy biến |v| < 1m hoặc distToCarrier < 5m → lateral `[0, flank]` ✓ — đúng như nháp §3.3 trích.
- Hàm mới `m1BuildUpDirectionBackLine` (hướng = `norm(shiftedRef − playerPos)`, cùng quy tắc suy biến): chứng minh dấu cho scenario chuẩn (CB tại anchor, carrier trước 20m): `shiftedRef − CBpos = k×(carrier − anchor)` → attack-component = k×20m > 0 ✓ (k = 0,25 khi 0,25×20 = 5m < cap 6m). Thay đổi 2 giữ lại với lý do ĐÚNG (shift chỉ định nghĩa support point) ✓.
- Đối chiếu code thật: danh sách shift `MC/DM/ML/MR` (`sim.ts` ~617–622) ✓; exclusion trong movement loop `GK || DC/DL/DR/WBL/WBR` (`sim.ts` ~1180–1184) ✓; M2 store không lọc vị trí (chỉ lọc GK — đọc `currentRun` ~583–608, không có filter position) ✓; `runCapM` cho M1 = `RUN_CAP_M1_M` = 10m (`sim.ts:660`) ✓; `runTarget` = pos + dir×10 tái phát mỗi tick (`offball.ts`) ✓.
- Watch back-line attackX hai phía (|Δ| > 5m tăng HOẶC tụt) đã ghi ở §3.7 ✓.

### N1–N7 — soát từng cái, tất cả đã sửa đúng
- **N1:** M_GATE **0,55m** khắp nháp; "0,5m" chỉ còn trong changelog (dòng 14) và câu giải thích lỗi cũ (§2.2 dòng 168, ghi rõ là lỗi của bản nháp cũ) ✓. Nguồn 0,54m = bước tối đa 0,39m + lineDrop median −0,15m, làm tròn LÊN ✓.
- **N2:** `retreatLive` mở m1+m2 (chỉ cần `runBranch === "retreat"`); T5 có ca m2-retreat ✓. Đính chính về QC-1 là ĐÚNG — tính lại từ raw data bằng classifier v2 port: 2 cờ liveRun m2 đều là **LINE_DROP** (dIssue −2,52m và +0,46m), không phải cờ retreat-m2; nháp ghi chú này trung thực ở §2.3, changelog và Phụ lục B ✓.
- **N3:** T4 thành helper pure `runBranchFromDir` (export từ `offball.ts`); `runKind: null` có ở cả hai object literal constructor (`sim.ts:418` home / `:423` away — tự grep) ✓; locals `runDecided/runAttackComp/flightFired` ở `sim.ts:1149–1151` ✓ (vị trí `let retreatHeld = false` sẽ đặt cạnh đó là đúng); chỉ có **2 site** set `runKind = null` (`sim.ts:551` trong `currentRun`, `:1138` carrier) — yêu cầu "clear kèm mọi site" là kiểm được ✓.
- **N4:** suite **121 test** — đếm tĩnh lại trên disk: **116 `test(` + 5 `it(`** ✓; log L5b 119 pass + 2 fail (d3-gk) — khớp §4 T9, §5.3, Phụ lục B. (Đã chạy lại suite trên engine live để xác nhận độc lập; xem ghi chú cuối file.)
- **N5:** tính lại: nửa đường DF (76,8+11,9)/2 = **44,35 ≈ 44%** ✓; GK (81,3+11,9)/2 = **46,6 ≈ 47%** ✓; mốc bước đầu DF (76,8−55)/(76,8−11,9) = 21,8/64,9 = **0,336 ≈ 1/3** đường ✓; GK giảm 81,3−55 = **26,3 ≈ 26pp** ✓.
- **N6:** đọc GK block (`sim.ts` ~1336–1370): `dangerAttack > 73` là `if` ĐỘC LẬP (không phải else-if) ✓ — nên check `dangerAttack ≤ 73` tường minh là bắt buộc, nháp đã ghi đúng; shot-tracking là chuỗi if/else-if (penalty dive → shotAtMe → reset gkState) ✓; cờ `gkShotHandled` (set khi bất kỳ nhánh shot nào nổ, sweep chỉ chạy khi `!gkShotHandled`) là thiết kế đúng — thứ tự code không còn là cơ chế ngầm; sweep chỉ đổi ty trong [30, 38] = **±4m quanh tâm 34m**, không đổi tx ✓; save giữ là cổng §7 + watch phần 3 ✓. T8 có ca shot-tracking thắng sweep ✓.
- **N7:** tính lại từ raw data bằng classifier v2 port: JOINT_NEITHER **21 cờ**, dIssue median **0,226m** (≈ 0,23m), max **0,625m** (≈ 0,62m), **20/21 = 95% có dIssue < 0,55m** ✓. Cổng JOINT_NEITHER ≤ 3/3 seed ✓. Phân rã đầy đủ tái tạo đúng: JOINT_NEITHER 21 / RETREAT_SLOW 18 / LINE_DROP 5 / JOINT_BOTH 3 / ALREADY_BEYOND 1 (tổng 48) ✓.

### Số nền §0/§2.1 — tính lại từ raw data
- Tường kẹp: **479.435 target / 3 seed = 159.812/trận** ✓; backstop **11.010 / 3 = 3.670/trận** ✓; crossings **30.658** ✓; recvDisp exact mean **6,23m** / median **4,42m** ✓; mean lead SUCCESS **6,27m** ✓. (PRE: `wallTargetClampCount` là null — build pre-L4 chưa có counter; không ảnh hưởng số L5b.)

### Nhất quán toàn nháp
- Số cũ (5,5m; 119 test/117 pass; band [1,5, 3,5]; JOINT_NEITHER ≤ 5; 0,5m) chỉ còn trong changelog và câu giải thích lịch sử/thu hồi — quét grep xác nhận ✓.
- Tên mới (`runBranchFromDir`, `m1BuildUpDirectionBackLine`, `gkShotHandled`, `retreatHeld`) xuất hiện nhất quán 27 lần ở mọi § ✓.
- Cổng mới khớp nhau ở §1.5, §5.2, Phụ lục A (mean lead ≤ 6,15m; sprint-run ≤ 10,1m; recvDisp watch [4,0, 4,5]m; JOINT_NEITHER ≤ 3; RETREAT_SLOW ≤ 5; DF/GK ≤ 55%) ✓.
- §6 danh sách KHÔNG ĐỔI sạch (shouldClear chỉ đo; GK recycle Phần 3 deferred; D2/D3/offside 25%/through-ball gate/card-foul/shot-save/nhịp decide/drain không đụng) ✓. §2.3 pseudocode khớp code thật: `sl = wallSecondLast[p.side]` đã tính đầu tick (`sim.ts:1121`) ✓; điều kiện `retreatLive` dùng đúng mẫu rule (a) (`runPossSide === possession && runCarrier === flight.passer`, `sim.ts` ~882) ✓; backstop ở `sim.ts:1463` với điều kiện `(runDecided && !flightFired && runAttackComp > 0)` — thêm `|| retreatHeld` là đúng chỗ, và `wallBackstopX` là no-op khi đã onside ✓.

## B3 — CHẶN (mới, sinh ra trong bản sửa B2): T6 assert dấu hướng chạy sau một decide cycle — FAIL trên code sửa đúng

**Vị trí:** §3.6 T6, ca chính: "sau một decide cycle, CB có live run (M1 BuildUp) và dấu của attack-component của hướng chạy (`runDirX × attackDir`) phải > 0 … và độ dời attack-component của CB sau một decide cycle phải > 0 và ≤ 10m".

**Bằng chứng (tính lại từ code thật, không phải suy luận):**
- `currentRun` được gọi **mỗi tick** từ movement loop (`sim.ts:1186`), và run hết hạn ngay khi cầu thủ đi đủ `runCapM` (`sim.ts:556`: `dist(p, runStart) < p.runCapM` — hết là issue run mới ngay tick đó, không chờ decide cycle). `movePlayer` không có giảm tốc khi tới gần target (`sim.ts:667–690`: scale = speed/rawLen, target tái phát mỗi tick ở pos + dir×10) — cầu thủ chạy hết tốc jog cả chu kỳ.
- Scenario chuẩn T6 (CB tại anchor, carrier trước 20m, support point = anchor + 5m, cap run 10m): CB fixture pace 14–16 → jog 4,33–4,64 m/s ở energy 100 → chạm cap 10m ở **tick 65–69** của chu kỳ 90 tick (tự tính: pace 14 → tick 69; pace 15 → tick 67; pace 16 → tick 65). Run mới issue ngay lập tức với hướng recovery: `shiftedRef − playerPos = (anchor+5) − (anchor+10) = −5m` → attack-component **< 0**. Ở **tick 90, live run đang chạy là leg recovery hướng XUỐNG**.
- Do đó assert "dấu attack-component > 0 sau một decide cycle" **FAIL trên code sửa đúng** trong scenario chuẩn (CB tươi, energy ~100). Độ dời thì vẫn đúng: net +6,09m (pace 16) / +6,55m (pace 15) / +7,00m (pace 14) ∈ (0, 10m] — tự tính. Tính chất FAIL-trên-L5b và FAIL-trên-bản-chỉ-bỏ-exclusion vẫn giữ (qua độ dời < 0 và qua dấu leg đầu), nhưng assert dấu như viết sẽ chặn Gate 1 (mọi test §4 phải pass) trên code đúng.
- Cùng lỗi thời điểm áp cho ca recovery (i): CB bắt đầu TRƯỚC support point → leg đầu hướng xuống, nhưng sau khi chạm cap 10m thì leg sau hướng lên — assert dấu < 0 ở cuối chu kỳ cũng fail trên code đúng. Ca suy biến (ii) lateral thì ổn định (attack-component = 0 cả hai leg).

**Cách sửa:** tách assert dấu khỏi cuối chu kỳ — (a) assert dấu của **leg đầu** (lấy mẫu `runDirX` trong ~30 tick đầu, trước khi chạm cap; hoặc ghi lại hướng lúc issue), và/hoặc (b) assert dấu của **độ dời ròng** (attack-component của displacement sau 90 tick > 0 — đã đúng: +6,1 đến +7,0m). Giữ nguyên bound độ dời (0, 10m], giữ các ca recovery + suy biến với cùng cách lấy mẫu sớm. Ghi rõ trong T6: pace/energy của CB trong scenario (flip xảy ra ở tick 65–69 với CB tươi pace 14–16; CB mệt energy ~50 thì flip ở tick ~83–93 — biên này làm assert cuối chu kỳ càng không ổn định, không chỉ sai).

## N8 — Không chặn: `compute-b1b.py` — ca kiểm "toward" ghi sai setup, số trong nháp thì đúng

- Script in ra: `canonical toward pace15: two-phase lead=10.38m (expect == one-speed: exec*t0/(1+exec/20) = 5.75m)` — setup trong script là `R=(55,34), C=(75,34), dirv=(-1,0)`: receiver chạy RA XA carrier (từ 55 về phía 35, carrier ở 75) — đây là hình học **away**, không phải toward; hàm trả 10,38m là ĐÚNG cho setup đó (≈ 10,41m tính tay). Comment "expect 5.75m" sai với setup.
- Số trong nháp (§1.2: toward 5,73m; lateral 8,45m) là ĐÚNG — tự chạy hàm với setup đúng: toward thật `R=(55,34), C=(75,34), dir=(+1,0)` → **5,73m**; lateral `R=(55,34), C=(35,34), dir=(0,1)` → **8,45m**. Nhưng hai số này hiện KHÔNG tái tạo được từ script đã lưu (script chỉ có away + pointAt) — người đọc chạy lại script sẽ thấy "toward: 10,38m (expect 5,75m)" và tưởng hàm sai.
- Sửa: sửa setup toward trong `compute-b1b.py` thành `dir=(+1,0)` (hoặc sửa label/expectation cho đúng setup hiện tại) và thêm ca lateral vào script, để cả ba số canonical trong §1.2 đều tái tạo được từ script đã lưu.

## N9 — Không chặn: biên watch theo seed ở §1.5 không ghi nguồn

- "Watch theo seed: không seed nào > 6,3m (upper bound theo seed cao nhất 6,02m + biên)" — biên +0,28m không ghi nguồn; "không seed nào > 10,6m (upper bound 10,25m + biên)" — biên +0,35m không ghi nguồn. Đây là watch, không phải cổng cứng, nhưng nháp đã rất cẩn thận ghi nguồn mọi biên khác (0,13m/0,19m reselection) — hai biên này nên ghi rõ là biên phán đoán (vd. cùng tỉ lệ với cổng pooled) hoặc bỏ.

## N10 — Không chặn: dao động CB quanh support point chưa được định lượng trong nháp

- §3.3 ghi "CB dao động quanh support point" nhưng không ghi biên độ: leg 10m lên (tới anchor+10m) rồi leg 10m xuống (về anchor) — CB dao động **±5m quanh support point (anchor+5m), chu kỳ ~4,6s ở jog** — tự tính từ cap 10m + jog 4,33–4,64 m/s. Đây là hành vi có biên (không hành quân lên cao) nhưng biên độ lớn so với shuffle thật của CB.
- Watch §3.7 (|Δmean attackX| > 5m so với L5b) đo **mean** — mean kỳ vọng ≈ anchor+5m, tức đúng ngưỡng 5m, có thể chạm hoặc không chạm watch; nó không đo biên độ dao động. Gợi ý: định lượng dao động trong §3.3 và thêm watch về biên độ (vd. range attackX của CB trong một chu kỳ, hoặc tỉ lệ tick CB đang di chuyển so với L5b) — hoặc ghi rõ watch mean-shift là đủ. Không chặn vì dao động đã được tiết lộ và có biên.

## Kết luận

**FAIL.** 1 finding chặn mới: **B3** (§3.6 T6 — assert dấu hướng chạy ở cuối chu kỳ 90 tick fail trên code sửa đúng vì leg recovery đã lật hướng ở tick ~65–69; sửa bằng cách lấy mẫu dấu ở leg đầu + assert dấu độ dời ròng). B1 + B2 + N1–N7 đã sửa đúng và kiểm chứng độc lập được. N8–N10 sửa kèm. Re-QC vòng 3 chỉ cần tập trung vào T6 viết lại + N8/N9/N10; không cần soát lại toàn bộ nháp nếu vòng 3 xác nhận các phần khác không đổi.

## Ghi chú kiểm chứng bổ sung

- Suite: đếm tĩnh 121 test (116 `test(` + 5 `it(`); đã chạy lại toàn suite trên engine live (`suite-rerun-qc2.log`, ~246s) — **121 test, 119 pass, 2 fail**, đúng split gate-1 L5b. 2 fail đều là d3-gk đã biết: "no toGK attempt from the final third" và "short own-third GK recycle survives". Không có fail mới.
