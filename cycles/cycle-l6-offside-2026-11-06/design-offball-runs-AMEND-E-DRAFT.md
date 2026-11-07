# Thiết kế L6 (AMEND-E) — Việt vị deterministic + chạy chỗ né việt vị — DRAFT

- **Trạng thái: Đã sửa theo re-QC vòng 5, chờ re-QC vòng 6.** Chưa implement. Chưa chạy sim production.
- **Cycle:** `cycles/cycle-l6-offside-2026-11-06/` (vòng áp cơ chế FC 27 đầu tiên, lệnh ba 2026-11-06 21:51 "Áp đi" — lấy HẾT cơ chế, bắt đầu ngay).
- **Điểm xuất phát:** engine sau L5c (L5b + AMEND-D). Nháp soạn SONG SONG với L5c (AMEND-D đang re-QC 2); triển khai SAU khi L5c hạ cánh.
- **Phụ thuộc nền (ghi rõ — re-QC xét):** nếu L5c revert hoặc AMEND-D đổi ở re-QC 2, nháp này phải **rebase** trước khi triển khai (xem §6, mục "Kế hoạch rebase"). Nền soạn = code L5b live + nháp AMEND-D đã sửa (408 dòng).
- **Nguồn cơ chế:** `~/workspace/your_files/fc27-engine-comparison/FC27-VS-SAKURA-MECHANISMS.md` (§2.13 việt vị, §2.5 chạy chỗ, §3 #1/#2) + `MECHANISM-LINEAGE-FIFA17-FC27-PES2021-EFOOTBALL.md` (Bài học 1, chân lý S-06 "việt vị là luật, không phải xác suất", S-14 chạy chỗ không bóng).
- **Nguồn đo:** DIAG-L5 Q2 (`cycles/cycle-l5-velocity-2026-11-06/DIAG-L5.md`) + DIAG-L5b Q3 (`cycles/cycle-l5c-diag-2026-11-06/DIAG-L5b.md`, tái tạo PASS từng chữ số) + phân tích mới trên `diag-l5b-raw.json` trong vòng này (`compute-delay.py`, xem §3.2). Mọi số trong nháp đều lấy từ các nguồn này hoặc tính tay có ghi công thức — không số nào tự bịa.

## Changelog sửa theo re-QC vòng 1 (QC-1: FAIL — B1, B2 + N1–N8)

| Finding | Sửa |
|---|---|
| **B1 (§2.7/§3.7/§5.2)** — cổng theo lớp neo trên số cờ (mẫu 25%) nhưng đo trên số tình huống (100%); D2 không khớp tổng các lớp | Cổng theo lớp chuyển sang đơn vị tình huống/3 seed, chuyển đổi ×4 (JN 84, RS 72, LD 20, JB 12, AB 4); cổng mới JN ≤ 3, RS ≤ 5, LD ≤ 2, JB ≤ 2, AB ≤ 1 — tổng = 13 = D2; tất cả PROVISIONAL chờ D1 suy ra lại theo tỉ lệ f (xem §2.7). |
| **B2 (§2.5/§3.5)** — hai dòng bảng chỉ sai vị trí áp `spaceAwareFlank` (movement loop ~1185, nơi không có đối tượng gate) | Đổi cả hai dòng thành `currentRun`, nhánh Attack (~631–640), sau attackRunGate, trước issue(); sửa cả pseudocode §3.3 (gate trả dirY của nó, caller thay bằng spaceAwareFlank). |
| **N1** — "15 cờ sâu > 1,5m" thực tế là 14 | Sửa thành 14 cờ có |d| ≥ 1,5m ở §3.1 và §3.8; bỏ nhãn "lớp retreat sâu" (độ sâu không phải tên lớp). |
| **N2** — return leg: guard nhận bóng chết + lệch phạm vi Progress + field bền vững thừa | Bỏ guard `receiptTick < runStartTick` (dead logic — nhận bóng → thành carrier → invalidate trước điểm đánh giá); bỏ cả hai field mới (`runStartTick`, `runReturnLeg`) — dùng biến local `returnLeg` trong `currentRun`; điều kiện set thêm `teamRole === "Attack"`; T4 viết lại (ca 2 khóa thứ tự invalidate-trước-expiry). |
| **N3** — non-target "giữ run trong lúc flight" sai về chuyển động thực | Viết lại: drift về anchor trong flight, chỉ trạng thái run đóng băng. |
| **N4** — T1 thiếu cách dựng scenario; paired-seed không làm được do stream RNG lệch | T1 thành bốn kiểm chứng dạng counter (a) check tĩnh grep + (b) identity counter từng seed + (c) scan scenario theo mẫu firstMatchWith + (d) chẩn đoán scratch GIỮ RNG (situations > flags, ≈25%). |
| **N5** — metric "khoảng cách" của `spaceAwareFlank` chưa định nghĩa | Định nghĩa: khoảng LATERAL |oy − py|; thêm ca T2 phân biệt lateral vs Euclidean. |
| **N6** — counter `offsideSituationCount` mơ hồ về exemption | Định nghĩa: tăng bên trong khối if của cờ, ngay trước emit (zone ∧ line ∧ !exempt). |
| **N7** — mô tả cửa sổ LINE_DROP sai phạm vi | Phân biệt cửa sổ trong-tick (~0,32m) với lớp LINE_DROP issue→kick (tới 90 tick). |
| **N8** — câu Part 0 "T5 viết lại cho cả hai ngưỡng" mơ hồ | Viết rõ: T5 giữ nguyên các ca, đồng thời kiểm chứng cả hai ngưỡng (d = 0,8 phân biệt DELAY_M với M_GATE; d = 0,3 kiểm chứng vùng dưới M_GATE; T7 khóa suy ra). |

## Changelog sửa theo re-QC vòng 2 (QC-2: FAIL — B1 + N1–N3)

| Finding | Sửa |
|---|---|
| **B1 (§2.4 + §2.6 T4 ca 2)** — assert "`runKind` null ngay sau receipt" lệch một tick: receipt xảy ra trong `advanceFlight` (~1541), SAU movement loop (~1138) trong cùng tick; `runKind` chỉ thành null ở movement loop của tick T+1; test viết theo đúng chữ sẽ FAIL trên code đúng | T4 ca 2: assert `runKind` null tại tick đầu tiên sau receipt — tức là sau `step(receiptTick+1)` (movement loop của tick đó null run của carrier, `sim.ts ~1138`); ghi rõ kiểm tra sau `step(receiptTick)` sẽ thấy giá trị m1 cũ và là sai. §2.4: sửa trích dẫn — cơ chế null run sau receipt là movement loop tick sau (~1138), không phải ~550 (điểm ~550 chỉ nổ khi `currentRun` được gọi cho một non-carrier, tức là khi P thành non-carrier trở lại). Phần còn lại của ca 2 giữ nguyên (QC-2 đã xác nhận đúng: luận cứ phân biệt "set local tại ~550 sẽ ép lateral sau receipt" và luận cứ "set + consume trong cùng invocation" đều đúng). |
| **N1 (§2.6 T4 ca 2)** — nửa sau thiếu điều kiện hình học (re-issue ở d ≤ DELAY_M thì gating bình thường chính là lateral) | Bổ sung: re-issue kiểm chứng ở `d > DELAY_M` (runner đủ xa vạch để gate bình thường phải cho goalward); nếu kiểm chứng cả vùng delay thì kỳ vọng lateral ở đó là lateral do delay, không phải return leg — phân biệt bằng `returnLegCount` không tăng. |
| **N2 (§4 T1(c))** — hai cách dựng scenario, không ghi cách nào làm chủ | Scan `firstMatchWith` là phương pháp làm chủ cho (c); đặt trực tiếp vị trí chỉ là phương án dự phòng (khi scan không tìm được tình huống trên cả 5 seed), ghi đầy đủ cách dựng (step tới tick 89, đặt vị trí với biên ≥ 1m, rồi `step(90)`); ghi rõ observable "flight không được tạo" là `sim.flight === null` sau tick decide việt vị. |
| **N3 (§2.7)** — largest-remainder + tối thiểu 1 có thể đẩy tổng vượt 13 trong trường hợp lệch cực đoan | Ghi rõ: D2 ≤ 13 thắng — nếu ép tối thiểu 1 đẩy tổng vượt 13 thì giảm cổng lớn nhất xuống để tổng đúng 13, không nới D2. |

## Changelog sửa theo re-QC vòng 3 (QC-3: FAIL — B1 + N1)

| Finding | Sửa |
|---|---|
| **B1 (§4 T1(c), cách dựng dự phòng)** — công thức "đặt trực tiếp vị trí" (step tới tick 89, đặt target + secondLast với biên ≥ 1m, rồi `step(90)`) chỉ lo vị trí; ba cơ chế khác chạy giữa lúc đặt vị trí và lúc `decide(90)` xét cờ, mỗi cái thiếu một mình nó đủ làm test fail trên code đúng: (a) backstop kẹp target có live run goalward về đúng vạch trong movement loop của tick 90; (b) cờ chỉ xét MỤC TIÊU ĐƯỢC CHỌN, đặt target vượt vạch không làm carrier chọn nó; (c) vạch là `opps[1]` tính lại từ TẤT CẢ đối thủ, "đặt secondLast" không tự nó định nghĩa vạch | Bổ sung ba điều kiện bắt buộc vào công thức dự phòng, mỗi điểm một câu có trích dẫn code: (1) **Run-state** — target phải là role **Attack**, và khi đặt vị trí thì xóa live run của nó (set `runKind = null` trong setup test qua `sim: any`) HOẶC run đã hết cap (cả hai đều dẫn tới re-gate cho retreat khi vượt vạch, backstop miễn retreat); một live run goalward còn sống hoặc một target role Progress re-gate cho diagonal (attackComp ≈ +0,71) đều bị backstop kẹp về vạch — nên chỉ role Attack mới dùng được; assert sau `step(90)` target vẫn vượt vạch trước khi assert cờ (backstop `sim.ts ~1463–1474`; live run không re-gate giữa chừng, `currentRun` `sim.ts ~556–558`); (2) **Chọn mục tiêu** — đặt target là lựa chọn tốt nhất của carrier ở `decide(90)` (tiến lên nhất + mở nhất), kiểm tra lại và điều chỉnh nếu carrier chọn mate khác (vòng scoring `sim.ts ~1989–2075`, `if (target)` `~2090`, cờ `~2124`); (3) **Vạch** — biên ≥ 1m đo đối với `opps[1]` tính sau khi đặt, đặt mọi đối thủ khác sau vạch dự định, assert lại biên sau `step(90)` (`sim.ts ~2114–2119`). Cả ba điểm đã kiểm chứng lại từ code thật trước khi sửa (không tin lời QC-3 sẵn). |
| **N1 (§4 T1(c) + §3.6 T6)** — số "một bước ~0,39m" cao hơn bước tối đa thật trên code hiện tại (số dòng QC-3 trích: T1(c) dòng 316, T6 dòng 295 — nay là dòng 323/302 sau khi chèn changelog này) | Sửa thành **0,315m** ở cả hai chỗ (T1(c) dòng 316 + T6 dòng 295), kèm tính lại từ `movePlayer` (`sim.ts ~666–680`): (0,073 + 0,102) × 1,0 × 1,8 = 0,315 m/tick (pace-20 sprint, energy 100). Trường hợp xấu nhất target bước 0,315m + vạch bước 0,315m = 0,63m < biên 1m — kết luận của công thức vẫn đứng. Hai chỗ trích dẫn suy ra M_GATE_M (§3.2, Phụ lục A) đồng bộ theo: bước chân tối đa 0,315m + lineDrop median 0,15m = 0,465m; M_GATE_M 0,55m giữ nguyên từ AMEND-D (không đổi giá trị, không đổi cổng) — dư 0,085m theo chiều an toàn. Dòng 142 không đổi: "0,39m" ở đó là max margin vượt vạch ĐO ĐƯỢC (0,380m), không phải bước tối đa. |

## Changelog sửa theo re-QC vòng 4 (QC-4: FAIL — B1 + N1–N3)

| Finding | Sửa |
|---|---|
| **B1 (§4 T1(c), cách dựng dự phòng — dòng 340 sau khi chèn thêm bảng changelog vòng 5; QC-4 trích dòng 323)** — công thức đặt-trực-tiếp thiếu điều kiện thứ tư: `decide(T)` có thể không kick chút nào — ba điểm return sớm trong `decide()` trước vòng scoring / xét cờ: tempo-skip (`sim.ts ~1790–1791`), shot rolls (box 4% / long 2%), dribble-only 35% (`~1949`); xác suất không kick ≈ 35–38% ở tempo mặc định; đổi seed cho qua là seed-hunting, không phải construction | Bổ sung **điều kiện (4)**: assert cờ chỉ ở decide có pass attempt thật tới target đã đặt (pass launch / flight, hoặc chính event offside); decide tempo-skip/dribble/shot là non-event, không phải failure. **Cách dựng chính: carrier là GK** — deterministic ở decide open-play đầu tiên (tempo mặc định 0,5): tempo-skip = 0 ở tempo 0,5; shot rolls loại GK; dribble-only 35% loại GK (Vong 03 — "distribute on its first decide()"); GK giữ bóng đứng yên trong movement loop + distribute qua decide() pass machinery trong một decision interval; `receiptTick` tươi để check 8s-corner không nổ; `restartDelivery` null để không miễn việt vị. Non-event thì đặt lại, thử ở decide tick open-play tiếp theo (giới hạn 10 lần; quá giới hạn fail setup). Ghi rõ vì sao không chọn retry loop với carrier ngoài sân làm chính (đặt lại mỗi lần thử + xử lý possession đổi sau shot); scan (c) vốn đã bao carrier ngoài sân. Lưu ý: comment "65% pass per decision" (`~1560`) viết trước Vong 03 nên đã lỗi thời — operative fact là Vong 03 exclusion. Tất cả đã kiểm chứng lại từ code thật trước khi sửa (không tin lời QC-4 sẵn). |
| **N1 (§4 T1(c), điều kiện (1))** — không nhắc nhánh M2 được xét trước M1 (cơ chế mô tả thiếu một bước, kết quả vẫn đúng) | Thêm một câu vào điều kiện (1): M2 xét trước (`currentRun` `sim.ts ~581–606`) nhưng guard `lineOk` (`~600`) ép mọi run M2 cho target vượt vạch phải chĩa về (attackComp ≤ −1/3, chứng minh từ code — xem điều kiện (1)); nếu M2 bị từ chối thì rơi xuống M1 → retreat. Không đổi kết luận, không đổi test. |
| **N2 (§4 T1(c))** — công thức dự phòng thiếu ba câu làm rõ cách dựng | Bổ sung: (1) chọn target là tiền đạo (AMC/AML/AMR/STC — `roleInPossession` cho front = Attack ở cả 4 phase tấn công, `team-roles.ts:43–70`); (2) đảm bảo không có restart pending ở tick T (movement loop bỏ qua `currentRun` khi restartPending/restartRestriction — nếu có thì chọn decide tick open-play tiếp theo); (3) observable cho "carrier chọn target": `sim.flight.targetPlayer` / event pass / event offside mang tên target. |
| **N3** — md5 nháp do fixer báo (`9d02caf6…`) không khớp file trên disk (`71ad3c07…`, đo hai lần độc lập, 423 dòng) | Kiểm chứng lại trước khi sửa: md5 trên disk là `71ad3c07…` (423 dòng) — khớp QC-4, fixer báo sai. Nháp không chứa md5 nào (grep 0 kết quả) nên không có số nào trong nháp cần sửa; md5 sau lần ghi cuối của vòng này ghi trong báo cáo fixer, không lấy md5 của bản trung gian. |
| **T3 (§2.6 dòng 219; §4 dòng 335) — quan sát ngoài phạm vi QC-4** — cùng expose decide-gating áp dụng cho T3 bước (ii): mọi test sim-level giả định một kick ở tick decide được dựng sẵn đều chịu roll dribble-only 35% | Kiểm chứng từ code thật: T3 bước (ii) không ghi cách dựng nào nên chịu expose nếu implementer dựng tick-stepping với carrier ngoài sân — bổ sung cách dựng kick cho T3 theo cùng mẫu điều kiện (4) T1(c) (GK-carrier + receiver ở delay zone + receiver là lựa chọn tốt nhất; non-event thì đặt lại, thử ở decide tiếp theo, giới hạn 10 lần); bước (i) KHÔNG chịu expose (run pre-kick issue trong movement loop). Thêm clause ngắn vào dòng T3 ở §4. Quét các test còn lại: T1(a)/(b)/(d), T2, T4, T5, T6, T7, T8 đều không giả định kick ở tick decide được dựng sẵn nên không chịu expose. |

## Changelog sửa theo re-QC vòng 5 (QC-5: FAIL — B1 + N1)

| Finding | Sửa |
|---|---|
| **B1 (§4 T1(c), điều kiện (4))** — thiếu tiền điều kiện flight-state: một flight đang bay sẽ bị `advanceFlight` resolve trong `step(T)` và ghi đè carrier GK đã đặt — carrier LUÔN null trong lúc flight (`launchFlight` set null); receipt có kiểm soát → carrier = target, first-touch lost → `changePossession`, bóng ra ngoài → carrier vẫn null. Cả ba trường hợp đều xóa assignment GK đặt ở tick T−1 — test viết theo đúng chữ sẽ FAIL trên code đúng, chủ yếu trên đường retry mà chính spec định nghĩa (chuyền GK lần thử trước dài 50–100m = 75–150 tick bay, dễ còn bay ở tick đặt lại chỉ 90 tick sau) | Bổ sung (a) **tiền điều kiện flight** — trước khi (re-)đặt vị trí, assert `(sim as any).flight === null` (dùng `sim: any` như cách dựng carrier — `flight` là private); nếu flight đang bay thì step từng tick cho tới khi nó resolve rồi mới đặt — đặt ở tick ngay trước decide tick open-play tiếp theo (tick đó thỏa cả ba: không flight, không restart pending/restriction); áp cho cả lần thử đầu lẫn mọi lần retry (lần đầu an toàn theo hình học — giữa tick 0 và 89 chỉ có một decide tick ở tick 0, chuyền kickoff phải dài > ~59m mới còn bay ở tick 89 — nhưng assert vẫn bắt); chờ flight resolve có giới hạn: step tối đa 900 tick (~10 decide cycle) tìm tick đặt sạch, quá giới hạn thì fail setup. (b) **Guard sau `step(T)`** — đọc event + flight ở tick T: event "offside" nổ → chấp nhận (carrier ở decide(T) đã được tiền điều kiện flight chứng minh); không offside mà có flight → assert `flight.passer === gk` (passer khác GK là setup failure); không offside không flight → non-event, thử lại. **Lệch khỏi chỉ dẫn QC-5 (đã kiểm chứng từ code thật):** QC-5 yêu cầu guard "sau `step(T)`, assert `(sim as any).carrier === gk`" — guard đó SAI như đã viết: trên đường cờ thổi, `takeIndirectFreeKick` → `startRestart` gán lại carrier (taker phòng ngự qua `pickupRestart`, hoặc `carrier = null` + restartPending) nên sau `step(T)` carrier KHÔNG còn là GK ngay cả trên code đúng — assert đó sẽ FAIL trên code đúng ở chính đường success; guard đúng phải đọc event/flight, không đọc trạng thái carrier sau `step(T)`. T3 hưởng theo qua tham chiếu chung điều kiện (4), không sửa riêng T3. Tất cả đã kiểm chứng lại từ code thật trước khi sửa (không tin lời QC-5 sẵn). |
| **N1 (§4 T1(c))** — trích dẫn "~" số dòng trong điều kiện (2)/(3) đã trôi +8 do khối comment AMEND-D §1 chèn trong vòng scoring (số dòng sẽ trôi tiếp khi L5c hạ cánh §2/§3) | **Chọn cách trích theo code anchor cho toàn bộ T1(c):** mọi trích dẫn code trong T1(c) đều bằng tên hàm/biến/từ khóa (không dùng số dòng) — vì số dòng còn trôi khi L5c hạ cánh; các trích dẫn "~" cũ trong T1(c) đã chuyển hết sang anchor (kể cả (1) và (4), không chỉ (2)/(3)). Các "~" ngoài T1(c) giữ nguyên (xấp xỉ, refresh sau khi L5c hạ cánh). |

## §0. Ba cơ chế và cấu trúc ba phần

| # | Cơ chế (chẩn đoán gốc) | Cổng trượt nó giải thích | Phần sửa |
|---|---|---|---|
| 1 | **Offside là RNG, không phải luật** — việt vị thổi qua `rng.chance(0.25)` (`sim.ts:2124`); RNG giấu lỗi run generation; tình huống việt vị thật (~64/trận, suy luận — xem §1.4) bị che thành 16 cờ/trận | Offsides 15/16/17 (cổng một chữ số) — và mọi vòng sau đều đo sai sự thật về run generation | **§1 DETERMINISTIC-OFFSIDE** — bỏ RNG, thổi 100% khi đủ điều kiện |
| 2 | **Tường kẹp TARGET, không giữ NGƯỜI** — cờ việt vị xét NGƯỜI ở thời điểm kick, trong khi tường chỉ kẹp target của run + (qua backstop) người đang chạy goalward; người không có live run, người retreat, người chờ ở vạch đều không được giữ | Offsides 48 cờ: JOINT_NEITHER 21, RETREAT_SLOW 18, LINE_DROP 5, JOINT_BOTH 3, ALREADY_BEYOND 1 | **§2 OFFSIDE-AWARE-RUNS** — hướng chạy tính từ khoảng trống + line việt vị; cong vào khi bóng rời chân; quãng giới hạn + về vị trí |
| 3 | **Chờ Ở vạch là phơi mình** — runner chạy tới vạch rồi chờ ở đó (d ≈ 0); vạch chỉ cần tụt một bước chân là họ việt vị ở kick tiếp theo; 33/48 cờ chỉ sâu 0,55m | JOINT_NEITHER + LINE_DROP (26/48 cờ) | **§3 RUN-DELAY** — không phát run goalward khi sát vạch; chờ lateral ở khoảng cách an toàn, chỉ chạy khi line đủ xa hoặc bóng đã rời chân (với target) |

### Số nền (3 seed 42/1/2, MU–Arsenal, 5400s — DIAG-L5b §0 + AMEND-D §0)

| Chỉ số | PRE | L5b | Cổng §7 |
|---|---|---|---|
| Goals / trận | 2,4 | **4,33** (4/5/4) | 2,4 ± 0,5 |
| Shots / trận | 25,6 | **34** | 25,6 ± 3 |
| Offsides / trận | 7/4/5 (16 cờ) | **15/16/17** (48 cờ) | ≤ 4,5 (10 seed) |
| Throw-in / trận | 12/4/5 | **48/56/34** (46) | [4,12] |
| Stand | 44,9% | **44,4%** | ≤ 40,0% |
| recvStatic | 60,9% | **24,6%** | ≤ 49,4% |
| Through-ball completions / trận | 115,7 | 131,7 | > 0 (watch) |
| Pass% | 0,772 | 0,793 | drop ≤ 2pp |
| Save (locked) | 0,688 | 0,698 | 68,8% ± 5pp |

### Phân rã 48 cờ việt vị (DIAG-L5b Q3, classifier v2 — dùng làm neo cho cả ba phần)

| Lớp cờ | Số | Đặc điểm đo được |
|---|---|---|
| **JOINT_NEITHER** | **21/48** | dIssue median **0,23m** — phát run goalward khi chỉ cách vạch 23cm; runnerMove 0,13m + lineDrop −0,15m → cờ rơi 0,12m |
| **RETREAT_SLOW** | **18/48** | dIssue median **−9,96m** — đang retreat từ sâu bên kia vạch, về chưa kịp; 14/18 lead flight trước vượt vạch |
| LINE_DROP | 5/48 | Vạch lùi dưới chân runner |
| JOINT_BOTH | 3/48 | Cả hai cùng lỗi |
| ALREADY_BEYOND | 1/48 | Đã ở ngoài vạch lúc issue |
| FLIGHT_CROSS / RUNNER | 0/48 | Không có runner xuyên thẳng qua tường |

Role: Attack 44, Progress 4. runKind: m1 46, m2 2. Tường kẹp ≈160k target + ≈3,7k backstop/trận (DIAG-L5b Q3) — tường không yếu, chỉ giữ sai đối tượng.

### Sự thật về code đã đối chiếu (drafter đọc code thật, không đoán)

- **Cờ việt vị xét ở KICK, trên NGƯỜI** (`sim.ts:2124`, trong `decide()`): `attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery && rng.chance(0.25)` — xét vị trí receiver ở thời điểm kick, đúng luật thật (không phải ở arrival). Đây là điều làm cho cơ chế "cong vào khi bóng rời chân" của FC 27 HỢP LỆ trong sim này: đã onside ở kick thì chạy vượt vạch trong flight vẫn hợp lệ.
- **Decide mỗi 90 tick (3s)** (`sim.ts ~1771`: `tick % 90 === 0`) — **đính chính:** các tóm tắt cũ ghi "carrier quyết định mỗi 15 tick" là SAI; code là 90 tick. Mọi suy luận về "cơ hội kick tiếp theo" trong nháp này dùng 90 tick.
- **Thứ tự trong `step(tick)`:** `assignEffort()` → movement loop (tường `wallSecondLast` tính từ vị trí ĐẦU tick + backstop) → `advanceFlight` → `decide()` (ở tick % 90). Tức là vạch ở decide được tính LẠI từ vị trí SAU movement — trong cùng một tick, vạch có thể tụt tối đa một bước chân hậu vệ (~0,32m, pace-20 sprint 9,45/30) giữa lúc backstop kẹp và lúc decide xét cờ. Đây là một cửa sổ phơi mình TRONG-TICK, khác với lớp LINE_DROP của DIAG-L5b (vạch lùi từ lúc issue tới lúc kick, tới 90 tick — có thể lùi nhiều hơn 0,32m trong một cửa sổ decide). DELAY_M không dựa trên số 0,32m này mà dựa trên crossings (§3.2).
- **Passer KHÔNG tránh mục tiêu việt vị ở khâu chọn:** vòng scoring trong `decide()` (`sim.ts ~1990–2075`) tính lead + `scorePassTarget` mà KHÔNG có số hạng việt vị nào; cờ là xổ số sau-chọn. Comment ở `sim.ts ~2091–2123` tự ghi rõ: *"the sim abstracts 'runner holds the run' as 'flag does not fire' rather than re-picking the pass target — a future run-timing mechanism would replace this proxy."* **L6 chính là cơ chế run-timing đó** — nhưng nó sửa phía RUNNER (giữ runner onside), không sửa phía PASSER (xem lever xếp hàng §5.4).
- **Lead KHÔNG bị kẹp tường** (AMEND-B B2: through-ball survival) — flight branch (`sim.ts ~1316`) chạy receiver tới lead point không qua tường. L6 giữ nguyên (xem §6).
- **`receiptTick` khởi tạo −100000** (`sim.ts ~418/423`), set khi nhận bóng (`sim.ts:2621` và các chỗ tương tự) — NHƯNG return leg §2.4 KHÔNG dùng nó: guard `receiptTick < runStartTick` là dead logic (nhận bóng → thành carrier → run bị invalidate trước điểm đánh giá hết cap), nên không thêm `runStartTick` và không kiểm tra receiptTick trong return leg (QC-1 N2a).

### Tách phần (quyết định của drafter)

Ba phần sửa ba mặt khác nhau của cùng một chuỗi nhân quả (cờ → người → thời điểm), ở ba chỗ code khác nhau, mỗi phần có cổng riêng — triển khai được từng phần độc lập:

| Phần | Chỗ code | Phụ thuộc chéo |
|---|---|---|
| §1 DETERMINISTIC-OFFSIDE | `sim.ts` decide() ~2124 (1 điều kiện + comment) + counter mới | Không — chỉ đổi cách thổi cờ; không đổi run, không đổi lead |
| §2 OFFSIDE-AWARE-RUNS | `offball.ts` helper pure mới `spaceAwareFlank` + `sim.ts` currentRun (biến local `returnLeg`, không field mới — QC-1 N2c) | Dùng gate AMEND-D (M_GATE) + flight branch đã có; không đổi gate, không đổi tường |
| §3 RUN-DELAY | `offball.ts` `attackRunGate` (ngưỡng goalward → DELAY_M + cap d − DELAY_M) + `sim.ts` currentRun (nhánh Progress) | Nối tiếp M_GATE của AMEND-D §2a (xem §3.3); không đổi lead, không đổi flight |

- **Thứ tự triển khai khuyến nghị: §1 → §2 → §3**, suite chạy lại sau mỗi phần. Mỗi phần có unit test + counter riêng (§4) để A/B quy trách nhiệm đúng phần.
- **Độc lập là về triển khai/kiểm thử/quy trách nhiệm, KHÔNG phải ship từng phần riêng:** §1 một mình sẽ làm offsides VỌT (lộ sự thật — xem §1.4) nên **không bao giờ A/B §1 riêng**; A/B của vòng đo cả ba phần cùng lúc; trượt 1 cổng cứng (§5) là dừng vòng theo luật.
- **GRF trio KHÔNG nằm trong vòng này** (xếp L8 sau L7 pressing theo hàng chờ FC 27).

## §1. Phần 1 — DETERMINISTIC-OFFSIDE: việt vị là luật, không phải xác suất (cơ chế 1)

### 1.1. Cơ chế (DIAG-L5 Q2 + DIAG-L5b Q3 + comment code)

Lịch sử trong comment `sim.ts ~2091–2123`: Round 4 bỏ margin hoàn toàn với catch 90% → overshoot 8,40 cờ/trận; Round 5 hiệu chuẩn catch theo tỉ lệ tình huống đo được: 2,5/9,3 ≈ 27% → làm tròn **25%**. Comment ghi rõ bản chất: *"The catch is the attacker-mistiming rate, NOT detection (VAR-era detection is ~100%): our runners do not time runs against the line, so the flag fires on the mistimed fraction only."* Tức là RNG 25% là **proxy cho "runner giữ nhịp chạy"** — một cơ chế run-timing chưa từng được cài. Hệ quả đo được: 48 cờ/3 seed ở L5b là 25% của ~192 tình huống (suy luận §1.4) — ba phần tư lỗi run generation bị RNG giấu, và mọi vòng đo offside từ trước tới nay đều đo cờ đã lọc, không đo sự thật.

FC 27 + lineage (Bài học 1, chân lý S-06): việt vị là luật deterministic; hành vi tránh việt vị nằm ở phía TẠO RUN (wings chạy song song line, delay tới khi bóng rời chân), không phải ở phía thổi phạt. L6 làm đúng hướng này: §1 bỏ proxy, §2+§3 cài run-timing thật.

### 1.2. Cơ chế sửa: bỏ RNG khỏi điều kiện thổi cờ

**Thay đổi duy nhất ở `sim.ts:2124`:** bỏ `&& this.rng.chance(0.25)` khỏi điều kiện. Điều kiện mới:

```
if (attackFrame(target) > 55 && attackFrame(target) > secondLast && !offsideExemptDelivery) {
```

- Vùng xét (`attackFrame > 55`, nửa sân đối phương), định nghĩa second-last (`opps[1]`, `sim.ts:2119`), miễn trừ restart delivery (`offsideExemptDelivery`, `sim.ts:2123`) — **KHÔNG ĐỔI**.
- **Comment `sim.ts ~2091–2123` viết lại:** giữ lịch sử Round 4/5 làm hồ sơ (không xóa quá khứ), nhưng ghi rõ: catch 25% đã bị thay bằng thổi deterministic từ AMEND-E; lý do Round 5 ("catch là attacker-mistiming rate") nay do cơ chế run-timing (§2+§3) đảm nhận, không còn do proxy RNG. Ghi rõ cờ xét ở KICK trên vị trí receiver ở kick (decide, tick % 90), không phải ở arrival — đây là điều làm cho curve-in §2.3 hợp lệ.
- **Counter mới `offsideSituationCount`:** tăng bên trong khối if của cờ, ngay trước emit — tức là đúng khi toàn bộ điều kiện cờ sau §1 thỏa (zone `attackFrame > 55` ∧ line `attackFrame > secondLast` ∧ `!offsideExemptDelivery`). Không đếm riêng điều kiện hình học (zone ∧ line) vì sẽ đếm thừa các đường chuyền restart được miễn → situations > flags → cổng §1.5 fail trên code đúng (QC-1 N6). Sau §1, situations == flags theo cấu trúc; counter tồn tại để (a) A/B báo cáo được tỉ lệ tình huống, và (b) build chẩn đoán D2 (scratch, RNG còn giữ) đếm được situations vs flags — trong build D2, counter tăng trên cùng điều kiện hình học + không-exempt (đặt trước liên từ RNG), tức là đếm situations, còn cờ chỉ nổ trên 25% trong số đó. Counter reset mỗi trận như các counter khác.

**Lưu ý RNG stream:** bỏ một lần draw `chance(0.25)` làm dịch stream mulberry32 — trace của cùng seed sẽ đổi (cùng loại thay đổi như mọi sửa logic khác). A/B so sánh paired-seed (cùng seed qua các nhánh) vẫn hợp lệ; không được so sánh trace cũ/mới từng tick.

### 1.3. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `sim.ts:2124` (decide) | Bỏ `&& this.rng.chance(0.25)` khỏi điều kiện thổi cờ |
| `sim.ts ~2091–2123` (comment) | Viết lại: giữ lịch sử Round 4/5, ghi rõ proxy đã thay bằng run-timing (§2+§3), ghi rõ cờ xét ở kick |
| `sim.ts` (counter) | Thêm `offsideSituationCount`, tăng bên trong khối if của cờ, ngay trước emit (khi zone ∧ line ∧ !exempt đều thỏa — xem §1.2) |
| Không đổi | Vùng xét, second-last, miễn trừ restart, indirect FK sau cờ (`takeIndirectFreeKick`), scoring mục tiêu chuyền |

### 1.4. Chẩn đoán D1 (bắt buộc, chạy trên scratch — KHÔNG phải cổng A/B)

**D1 — tỉ lệ tình huống thật trên nền L6 (part 1 một mình, trên bản sao scratch, engine live không đụng):** sau khi triển khai §1 (chưa §2/§3), chạy 3 seed 42/1/2 trên nền L6 (L5b + AMEND-D) và đếm `offsideSituationCount`/trận + phân rã theo lớp (classifier v2, cùng classifier DIAG-L5b). **Suy luận trước khi đo (ghi rõ là SUY LUẬN, không phải số đo):** 48 cờ L5b ở catch 25% → ~192 tình huống/3 trận ≈ **64/trận** — nhưng AMEND-D (M_GATE + flight-retreat) đã hạ con số này xuống mức CHƯA BIẾT; D1 đo số thật trên nền L6. D1 không có ngưỡng pass/fail — nó là baseline mà §2+§3 phải hạ xuống, và là nguồn suy ra lại các cổng theo lớp (§2.7). Kết quả D1 (tổng + phân rã lớp) ghi vào báo cáo triển khai; nếu D1 cho situations > 80/trận thì implementer báo ngay (run generation trên nền L6 tệ hơn suy luận — chẩn đoán trước khi làm §2/§3).

### 1.5. Cổng riêng phần 1

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| situations == flags (A/B 3 seed) | bằng nhau từng chữ số | **CỨNG** (diagnostic) | Theo cấu trúc sau §1; lệch nhau nghĩa là còn RNG đâu đó trong đường cờ |
| D1 đã chạy + ghi số | có số trong báo cáo triển khai | **BẮT BUỘC** | §1.4 — không có D1 thì không có baseline để §2/§3 đối chiếu |

### 1.6. Tác động dự kiến lên các cổng khác

§1 một mình làm offsides vọt lên mức situations thật (D1 đo) — đó là MỤC ĐÍCH, không phải tác dụng phụ: vòng này đo sự thật thay vì đo cờ đã lọc. §1 không đổi goals/shots/pass% trực tiếp (chỉ đổi số lần tấn công bị cắt bằng indirect FK — mỗi cờ thêm là một đợt tấn công bị giết; tác động ròng lên goals là mơ hồ, A/B đo). **§1 KHÔNG BAO GIỜ A/B riêng.**

## §2. Phần 2 — OFFSIDE-AWARE-RUNS: hướng chạy tính từ khoảng trống + line việt vị (cơ chế 2)

### 2.1. Cơ chế (DIAG-L5 Q2 + DIAG-L5b Q3 + phân tích mới)

DIAG-L5 Q2 kết luận: *"wall clamps TARGETS, not PEOPLE"* — cờ xét NGƯỜI ở kick, tường chỉ kẹp TARGET của run (+ backstop giữ người đang chạy goalward). Người không có live run, người retreat, người chờ ở vạch đều không được giữ — và chính họ là cờ. Phân tích mới trên `diag-l5b-raw.json` (vòng này, `compute-delay.py`): **30.658 lần vượt vạch** (crossings) với margin median **0,110m**, p99 0,220m, **max 0,380m** — tức là người vượt vạch chỉ vượt tối đa ~một bước chân (0,39m); 99,9% vượt < 0,32m. Theo nhánh: goalward 27.102, Progress 2.344, lateral 262, retreat 115, m2 276, không run 559. Trong flight chỉ 1.347/30.658 (4,4%) — vượt vạch chủ yếu xảy ra khi CHẠY KHÔNG BÓNG, không phải khi nhận bóng. Vì vậy sửa hướng chạy (chứ không phải sửa flight) là đúng chỗ.

FC 27 (§2.5, §3 #1): Attacking Spatial Awareness — AI đọc khoảng trống + shape phòng ngự, chạy cong vào chỗ trống thay vì chạy thẳng vào đông người; chạy song song hàng thủ chờ chuyền, khi bóng rời chân mới cong vào box; run có quãng giới hạn rồi về vị trí (limited distance). Ba ý này thành ba tiểu-mục dưới đây.

### 2.2. (2a) Lateral theo khoảng trống — `spaceAwareFlank` (pure mới, `offball.ts`)

**Vấn đề:** lateral của gate hiện tại luôn về phía touchline GẦN NHẤT (`flank = py < width/2 ? −1 : +1`) — không đọc khoảng trống. Runner giữ vạch mà drift về phía đông người thì vừa mất vị trí nhận bóng, vừa dễ bị ép.

**Hàm pure mới `spaceAwareFlank(px, py, opponents, pitchWidth)` (export, `offball.ts`):**
- Với mỗi hướng lateral `dy ∈ {−1, +1}`: xét các đối thủ ở phía đó (`(oy − py) × dy > 0`) trong dải lateral (`|ox − px| ≤ 10m` — dùng `RUN_HORIZON_M` 10m đã có, không hằng mới); `clearance[dy]` = khoảng cách LATERAL `|oy − py|` tới đối thủ gần nhất trong dải, hoặc +∞ nếu không có ai.
- **Định nghĩa metric (QC-1 N5): lateral, không phải Euclidean** — dải đã khống chế dọc (`|ox − px| ≤ 10m`); trong dải, thứ phân biệt hai phía là độ mở ngang. Euclidean sẽ lẫn vị trí dọc vào độ mở ngang (đối thủ 9m phía trước + 1m ngang sẽ "xa" hơn đối thủ 1m phía trước + 8m ngang theo Euclidean, dù phía sau mới là phía mở ngang thật — xem ca phân biệt ở T2, §2.6).
- Trả về `dy` có `clearance` lớn hơn (nhiều khoảng trống hơn). Hòa (cả hai +∞ hoặc chênh < 0,01m) → touchline gần nhất (hành vi cũ).
- **Áp dụng ở `currentRun` (caller), KHÔNG đổi `attackRunGate`:** khi gate trả branch lateral (kể cả lateral do delay §3), `dirY = spaceAwareFlank(...)` thay cho `gate.dirY`. Gate giữ nguyên chữ ký + unit test cũ (AMEND-D T3) vẫn đúng. Test mới T2 phủ helper riêng.
- Không áp cho lateral suy biến của BuildUp (`m1Direction` — ngoài scope vòng này, ghi rõ).

### 2.3. (2b) Cong vào khi bóng rời chân — pass-release trigger (định nghĩa chính xác, KHÔNG code mới cho target)

**"Bóng rời chân" = tick `launchFlight` chạy trong `decide()`** (`sim.ts ~2364–2403`): một pass flight được tạo với `startTick = tick`, `passer = c`, `targetPlayer = target`, `targetX/Y = lead`; `this.carrier = null`. Đó là thời điểm duy nhất trong sim mà một đường chuyền "rời chân".

- **Target receiver — cong vào đã có sẵn, KHÔNG code mới:** ở tick release, flight branch (`sim.ts ~1316`) tiếp quản: `tx = flight.targetX; ty = flight.targetY` — receiver chuyển từ run giữ vạch (lateral) sang chạy goalward tới lead point. Đây chính là đường cong của FC 27: giữ song song line TRƯỚC kick, cong vào box SAU kick. Hợp lệ vì cờ đã xét xong ở kick (receiver onside ở kick thì tới lead vượt vạch trong flight vẫn hợp lệ — §0). **Lead KHÔNG bị kẹp tường** (AMEND-B B2 giữ nguyên) — kẹp lead sẽ giết through-ball.
- **Non-target runners — KHÔNG đổi:** trong lúc flight, `launchFlight` set `this.carrier = null` nên nhánh tấn công trong movement loop (đòi `this.carrier`) không gọi `currentRun` — họ drift về anchor (tx/ty = ax/ay); chỉ trạng thái run (runKind/runDirX/runDirY/runCapM) đóng băng và tiếp tục sau khi flight resolve. Cơ chế "các attacker khác cong vào box khi bóng rời chân" của FC 27 KHÔNG cài ở vòng này, có lý do ghi rõ: cong vào trong flight sẽ đặt họ Ở vạch chờ kick tiếp theo (sau receipt, decide chạy lại trong ≤90 tick) — đúng phơi mình mà §3 đang gỡ. Khi nào cài: khi có số đo second-ball (cơ hội bóng hai mất vì không ai cong vào) — hiện là BLANK, chưa đo.
- Test T3 assert hành vi này (xem §4).

### 2.4. (2c) Quãng giới hạn + về vị trí — return leg sau run goalward không nhận được bóng

**Vấn đề:** run M1 Attack hiện tại hết cap là phát lại ngay (goalward tiếp) — thực chất là run vô hạn từng đoạn 10m. FC 27: triggered run chỉ chạy một quãng giới hạn rồi dừng về vị trí.

**Cơ chế mới (chỉ cho run M1 Attack goalward):** khi một run goalward hết cap mà runner KHÔNG nhận được bóng trong lúc chạy, issue tiếp theo của runner đó bị ép lateral (return leg) một chu kỳ, rồi mới về gating bình thường.

- **KHÔNG thêm field bền vững nào trên SimPlayer (QC-1 N2c):** set + consume xảy ra trong CÙNG một lần gọi `currentRun` (run hết cap rơi xuyên xuống M2/M1 và issue trong cùng invocation — đã xác minh từ code thật), nên biến local là đủ. Biến local `returnLeg: boolean`, khai báo tại điểm hết cap trong `currentRun` (xem dưới).
- **KHÔNG có guard nhận bóng (QC-1 N2a):** mọi lần nhận bóng đều biến runner thành carrier (receipt set `this.carrier = target`, `sim.ts ~2621`), và carrier thì run bị invalidate — nhưng cần phân biệt đúng cơ chế cho từng ca (QC-2 B1): **với ca receipt, run bị null ở movement loop của tick T+1 (`sim.ts ~1138`)**, không phải ở ~550 — vì receipt xảy ra trong `advanceFlight` (`sim.ts ~1541`), SAU movement loop trong cùng tick T, và `currentRun` không bao giờ được gọi cho carrier (movement loop `continue` ở ~1138); điểm ~550 (`p.runCarrier !== carrier` → `runKind = null`) chỉ nổ khi `currentRun` được gọi cho một non-carrier — tức là khi P thành non-carrier trở lại sau receipt. Một run đã nhận bóng không bao giờ tới được điểm đánh giá hết cap — guard `receiptTick < runStartTick` luôn đúng một cách hiển nhiên tại đó nên là dead logic. Vì guard bị bỏ nên field `runStartTick` cũng không còn tác dụng nào — không thêm nó.
- **Tại điểm run hết cap** (rơi qua khỏi check `dist(...) < p.runCapM`, `sim.ts ~556` — KHÔNG phải điểm invalidate do đổi carrier/possession ở `~550`, run đổi carrier/possession thì KHÔNG tính return leg vì run không "thất bại" mà phase đã đổi):
  ```
  // Ngay sau check live-run (~556), trước khối M2:
  let returnLeg = false;
  if (p.runKind !== null && dist(p.x, p.y, p.runStartX, p.runStartY) >= p.runCapM
      && p.runKind === "m1" && p.teamRole === "Attack"
      && p.runDirX * attackDir(p.side) > 0) {
    returnLeg = true;
  }
  ```
  Điều kiện set gồm: run vừa hết cap trong invocation này (`runKind !== null` phân biệt với "không có run" — sau invalidate, runKind là null nên không set); kind `"m1"`; `teamRole === "Attack"` (QC-1 N2b — một run Progress m1 có `runDirX = dir/√2 > 0` nên kiểm tra hướng đơn thuần sẽ set flag sai cho runner Progress; role gate chặn đúng trường hợp này); hướng đã lưu là goalward (`p.runDirX × attackDir(p.side) > 0` — suy ra từ hướng ĐÃ REFLECT đã lưu, đúng hướng chạy thực tế, kể cả corner reflect). `teamRole` đọc ở thời điểm hết cap — nếu role đã đổi khỏi Attack giữa lúc issue và lúc hết cap thì không set (nhánh Progress/BuildUp xử lý runner đó như thường).
- **Ở lần issue tiếp theo của runner đó (cùng invocation):** khối M2 thêm điều kiện `!returnLeg` (return leg override cả M2 — M2 cũng là run tiến lên); nhánh Attack kiểm tra `returnLeg` TRƯỚC khi gọi gate: nếu `returnLeg` → issue lateral `[0, spaceAwareFlank(...)]` jog, cap `RUN_CAP_M1_M`, kind `"m1"`, counter `returnLegCount += 1`, rồi return (không gọi gate). Khi lateral return-leg này hết cap, gating bình thường trở lại (lateral có attackComp = 0 nên không set return leg mới — không lặp vô hạn).
- **Scope:** chỉ run M1 Attack goalward. Progress/BuildUp/M2 không có return leg (ghi rõ — QC có quyền mở rộng).
- Counter mới `returnLegCount` (số lateral return-leg đã issue).

### 2.5. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `offball.ts` | Helper pure mới `spaceAwareFlank(px, py, opponents, pitchWidth)` (export) — lateral về phía nhiều khoảng trống hơn (metric: khoảng LATERAL |oy − py|, xem §2.2), hòa thì touchline gần nhất |
| `sim.ts` `currentRun`, điểm hết cap (~556) | Biến local `returnLeg: boolean`: set khi run vừa hết cap trong invocation này (runKind !== null, dist ≥ capM) + kind m1 + teamRole Attack + hướng goalward đã reflect; KHÔNG thêm field bền vững (QC-1 N2c) |
| `sim.ts` `currentRun`, khối M2 + nhánh Attack | Khối M2 thêm điều kiện `!returnLeg`; nhánh Attack: nếu `returnLeg` → issue lateral `[0, spaceAwareFlank(...)]` jog, cap `RUN_CAP_M1_M`, kind `"m1"`, counter `returnLegCount += 1`, rồi return (không gọi gate) |
| `sim.ts` `currentRun`, nhánh Attack (~631–640) | Khi gate trả lateral (kể cả lateral do delay §3): sau attackRunGate, trước `issue()`, `dirY = spaceAwareFlank(...)` thay `gate.dirY` (QC-1 B2 — movement loop ~1185 không có đối tượng gate nên không áp ở đó) |
| Counters mới | `returnLegCount` |
| Không đổi | `attackRunGate` (chữ ký + logic — §3 mới đổi nó), `m1Direction`, M2 guard, flight branch, wall clamp/backstop |

### 2.6. Test bắt buộc (§2)

- **Unit — `spaceAwareFlank` (offball-runs.test.ts):** đối thủ chỉ ở một phía lateral → flank về phía còn lại; không đối thủ → touchline gần nhất (hành vi cũ); đối xứng → touchline gần nhất. Mỗi ca có layout đối thủ ghi rõ. **Ca khóa metric (QC-1 N5):** đối thủ A ở (px+9, py+1) [lateral 1m] và đối thủ B ở (px+1, py−8) [lateral 8m] → flank −1 (phía B); với metric Euclidean (A 9,06m vs B 8,06m) sẽ chọn +1 — ca này phân biệt lateral với Euclidean. FAIL trên code cũ không có helper (hàm chưa tồn tại — test viết cùng code mới, ghi rõ), PASS trên code sửa.
- **Sim-level — curve-in on release (T3):** scenario receiver Attack ở delay zone (d ∈ [M_GATE, DELAY_M)) trước kick: (i) pre-kick run của receiver là lateral (giữ vạch), không phải goalward — FAIL trên nền L6 (gate cũ phát goalward khi d ≥ M_GATE); (ii) carrier chuyền cho receiver này với lead vượt vạch → KHÔNG có cờ offside (receiver onside ở kick); (iii) receiver tới lead vượt vạch hợp lệ trong flight. **Cách dựng kick ở bước (ii) (QC-4, quan sát ngoài phạm vi — cùng expose decide-gating như T1(c)):** bước (ii) giả định một kick ở tick decide được dựng sẵn nên chịu cùng roll dribble-only 35% nếu carrier là ngoài sân — dựng kick bằng cùng mẫu điều kiện (4) của T1(c): carrier là GK (deterministic ở decide open-play đầu tiên, tempo mặc định 0,5) + receiver đặt ở delay zone (onside ở kick, d ∈ [M_GATE, DELAY_M)) + receiver là lựa chọn tốt nhất của carrier (đặt các mate khác kém hơn, như điều kiện (2) T1(c)); một decide non-event (tempo-skip nếu tempo < 0,5) thì đặt lại và thử ở decide tick open-play tiếp theo (giới hạn 10 lần thử). Bước (i) KHÔNG chịu expose này — run pre-kick được issue trong movement loop (không qua decide), quan sát trực tiếp hướng run trước kick. Ngoài ra, nếu implementer dựng T3 bằng cách chờ kick thật trong trận đấu live (không đặt tick decide cố định) thì decide dribble/shot cũng là non-event, không phải failure — cùng quy tắc điều kiện (4). PASS trên code sửa.
- **Sim-level — return leg (T4):** scenario Attack runner phát goalward run, run hết cap mà không nhận bóng → issue tiếp theo là lateral (return leg), assert hướng lateral của run được issue + sau return leg hết cap, gating bình thường trở lại (goalward được phát nếu d > DELAY_M). Thêm ca: runner NHẬN bóng trong lúc chạy → run bị invalidate TRƯỚC điểm đánh giá hết cap (khóa thứ tự invalidate-trước-expiry, QC-1 N2a): assert `runKind` null tại tick đầu tiên sau receipt — tức là sau `step(receiptTick+1)` (movement loop của tick đó null run của carrier, `sim.ts ~1138`); kiểm tra sau `step(receiptTick)` sẽ thấy giá trị m1 cũ và là SAI, không được assert ở đó (QC-2 B1: receipt xảy ra trong `advanceFlight` ~1541, SAU movement loop ~1138 trong cùng tick, nên ngay sau `step(receiptTick)` `runKind` vẫn là m1 cũ) — và không có lateral return-leg nào được issue cho lần chạy đó; khi cầu thủ này lại thành non-carrier và được issue run mới, gating bình thường (không bị ép lateral) — kiểm chứng re-issue ở `d > DELAY_M` (QC-2 N1: runner đủ xa vạch để gate bình thường phải cho goalward; nếu re-issue rơi vào vùng delay thì kỳ vọng lateral ở đó là lateral do delay, không phải return leg — phân biệt bằng `returnLegCount` không tăng). Ca này phân biệt implementation đúng (set `returnLeg` chỉ tại điểm hết cap ~556) với implementation sai (set tại điểm invalidate ~550 — sẽ ép lateral sau receipt). FAIL trên nền L6 (phát goalward lại ngay), PASS trên code sửa.
- **Sim-level — cổng §2.7 đo trong A/B:** breakdown cờ theo classifier v2 (cùng classifier DIAG-L5b, không viết lại).

### 2.7. Cổng riêng phần 2 (PROVISIONAL — chờ D1 suy ra lại)

**Đơn vị đo (QC-1 B1):** mọi cổng theo lớp dưới đây đo bằng **tình huống/3 seed** (100% — sau §1, situations == flags theo cấu trúc), KHÔNG phải số cờ L5b (mẫu 25% do `rng.chance(0.25)`). 48 cờ L5b là mẫu 25% của ~192 tình huống; cổng đặt trên số cờ mà đo trên số tình huống là sai đơn vị — vòng sẽ fail trên code đúng.

**Chuyển đổi ×4 từ DIAG-L5b Q3 (số cờ → tình huống kỳ vọng = cờ/0,25):**

| Lớp | Cờ L5b (/3 seed) | Tình huống kỳ vọng (/3 seed) | Cơ chế L6 (+ AMEND-D) nhắm vào lớp này | Tỉ lệ giảm f | Cổng PROVISIONAL (/3 seed) |
|---|---|---|---|---|---|
| JOINT_NEITHER | 21 | **84** | Delay + hold + curve + return leg (§2+§3) — trực tiếp | 3/84 ≈ 0,036 | **≤ 3** |
| RETREAT_SLOW | 18 | **72** | AMEND-D §2b (flight tôn trọng retreat — 14/18 cờ có lead flight vượt vạch) + delay (gián tiếp) | 5/72 ≈ 0,069 | **≤ 5** |
| LINE_DROP | 5 | **20** | Delay — triệt tiêu chờ-ở-vạch | 2/20 = 0,10 | **≤ 2** |
| JOINT_BOTH | 3 | **12** | Rơi theo cả hai thành phần (delay + hold) | 2/12 ≈ 0,167 | **≤ 2** |
| ALREADY_BEYOND | 1 | **4** | Delay — không phát goalward khi đã ở ngoài vạch (d < 0 → retreat) | 1/4 = 0,25 | **≤ 1** |
| **Tổng** | **48** | **192** | | | **≤ 13** |

**Tổng các cổng theo lớp = 13 = ngưỡng D2 (§5.3)** — nhất quán theo cấu trúc (QC-1 B1c). Số ngưỡng trùng với AMEND-D §2.6 (JN ≤ 3 cờ, RS ≤ 5 cờ) là trùng hợp về con số, KHÔNG phải cùng đơn vị — cổng AMEND-D đo bằng cờ (mẫu 25%), cổng L6 đo bằng tình huống (100%), chặt hơn 4× về kỳ vọng.

**RS là lớp rủi ro nhất:** chỉ ~56/72 tình huống kỳ vọng có cơ chế rõ ràng (14/18 cờ có lead flight vượt vạch — AMEND-D §2b xử gốc này); 4 cờ còn lại (~16 tình huống) không có lead-flight-vượt-vạch, L6 không có cơ chế trực tiếp cho chúng ngoài backstop giữ ở vạch thay vì đuổi lead. Nếu D1 cho thấy RS không giảm như kỳ vọng, cổng RS được suy ra lại theo quy tắc dưới và D2 go/no-go quyết định — lever passer-side filter (§5.5) là phương án dự phòng.

**Quy tắc suy ra lại từ D1 (bắt buộc):** tất cả năm cổng trên là PROVISIONAL. Sau khi D1 đo phân phối lớp thật trên nền L6 (sau AMEND-D), implementer suy ra lại mỗi cổng bằng cách áp cùng tỉ lệ f của bảng trên vào số D1 đo được (`cổng = max(1, round(D1_lớp × f_lớp))`), rồi kiểm tra tổng ≤ 13. Nếu tổng vượt 13, các cổng được co lại theo tỉ lệ (nhân tất cả với 13/tổng, làm tròn largest-remainder, tối thiểu 1) — D2 (≤ 13) là cổng ràng buộc, không nới. **D2 ≤ 13 thắng khi ép tối thiểu 1 (QC-2 N3):** nếu việc ép tối thiểu 1 đẩy tổng vượt 13 trở lại (trường hợp lệch cực đoan — ví dụ cổng thô (0,4, 0,4, 0,4, 0,4, 12) → largest-remainder (1, 0, 0, 0, 12) → ép tối thiểu 1 thành (1, 1, 1, 1, 12) tổng 16), thì giảm cổng lớn nhất xuống để tổng đúng 13 — tối thiểu 1 chỉ áp khi tổng sau ép vẫn ≤ 13. Tỉ lệ f suy từ baseline tiền-AMEND-D; áp vào số D1 (hậu-AMEND-D) là phép tính bảo thủ — nếu D1 thấp hơn suy luận thì cổng suy ra lại chặt hơn cổng tạm (hướng an toàn); nếu cổng suy ra lại lỏng hơn cổng tạm ở lớp nào (D1 tệ hơn suy luận ở lớp đó), implementer báo ngay trong báo cáo triển khai. Các cổng suy ra lại được ghi vào báo cáo triển khai trước A/B; A/B xét cổng suy ra lại, không xét cổng tạm.

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| JOINT_NEITHER / 3 seed | **≤ 3** (PROVISIONAL, xem quy tắc trên) | **CỨNG** (diagnostic) | Từ 84 tình huống kỳ vọng (21 cờ/0,25); AMEND-D nhắm ≤ 3 cờ — phần 2 siết tiếp qua hold + curve + return leg |
| RETREAT_SLOW / 3 seed | **≤ 5** (PROVISIONAL, xem quy tắc trên) | **CỨNG** (diagnostic) | Từ 72 tình huống kỳ vọng (18 cờ/0,25); giữ AMEND-D §2.6 về số, đổi đơn vị sang tình huống |
| JOINT_BOTH / 3 seed | **≤ 2** (PROVISIONAL, xem quy tắc trên) | **CỨNG** (diagnostic) | Từ 12 tình huống kỳ vọng (3 cờ/0,25); rơi theo cả hai thành phần |
| ALREADY_BEYOND / 3 seed | **≤ 1** (PROVISIONAL, xem quy tắc trên) | **CỨNG** (diagnostic) | Từ 4 tình huống kỳ vọng (1 cờ/0,25); delay không phát goalward khi đã ở ngoài vạch |
| Crossings có margin > DELAY_M | **0** | Watch | Margin max đo được 0,380m (n=30.658) — delay 1,0m phải triệt tiêu vượt sâu; nếu > 0 thì có đường vượt không qua run (ghi lại để chẩn đoán) |
| `returnLegCount` / trận | Báo kèm | Xem | Đo return leg có nổ không; = 0 nghĩa là cơ chế chết (runner luôn nhận bóng hoặc không bao giờ hết cap) |

### 2.8. Tác động dự kiến lên các cổng khác

Lateral theo khoảng trống giữ runner ở vị trí nhận bóng tốt hơn (mở hơn) — tác động lên pass% là hướng tăng, không đặt số. Curve-in không đổi goals trực tiếp (nó chỉ đổi THỜI ĐIỂM chạy goalward, không đổi lead). Return leg làm runner mất một chu kỳ goalward sau mỗi run không bóng — tác động lên stand là hướng giảm (runner di chuyển thay vì đứng chờ ở vạch), lên through-ball là hướng giữ (receiver vẫn tới lead qua flight branch). Tác động ròng lên goals/shots: không dự báo số — A/B đo.

## §3. Phần 3 — RUN-DELAY: không phát run goalward khi sát vạch (cơ chế 3)

### 3.1. Cơ chế (DIAG-L5b Q3 + phân tích mới + thứ tự step)

Runner chạy tới vạch rồi CHỜ ở đó (d ≈ 0) là tư thế phơi mình nhất: backstop kẹp họ Ở vạch (không phải SAU vạch), và decide tính vạch lại SAU movement trong cùng tick — vạch chỉ cần tụt một bước chân hậu vệ (≤0,32m) là họ việt vị ở kick tiếp theo. Số đo: cờ việt vị có d median **−0,134m** (chỉ sâu 13cm!); **33/48 cờ chỉ sâu < 0,55m**; 14 cờ sâu ≥ 1,5m (tới −11,8m); 1 cờ còn lại nằm giữa 0,55–1,5m. Độ sâu không phải tên lớp — các cờ sâu này thuộc các lớp JOINT_NEITHER/RETREAT_SLOW/LINE_DROP theo classifier, không có "lớp retreat sâu" riêng (xem §3.8). Crossings: margin max 0,380m — mọi lần vượt vạch đều nông. Kết luận: giữ runner CÁCH vạch một khoảng an toàn là đủ triệt tiêu đa số cờ — không cần giữ họ ở xa.

### 3.2. Hằng số DELAY_M — suy ra từ số đo (KHÔNG tuning mù)

```
M_GATE_M    = 0,55m  (AMEND-D: bước chân tối đa 0,315m + lineDrop median 0,15m = 0,465m; 0,55m giữ nguyên từ AMEND-D — dư 0,085m theo chiều an toàn)
CROSS_MAX_M = 0,38m  (mới: margin vượt vạch LỚN NHẤT đo được, n = 30.658 crossings,
                      median 0,110m, p99 0,220m, max 0,380m — compute-delay.py)
DELAY_M     = 1,0m   (làm tròn LÊN từ 0,55 + 0,38 = 0,93m — làm tròn lên là đúng
                      chiều của biên an toàn, bài học QC-1 N1 AMEND-D)
```

**Lý do:** runner giữ lateral ở d ≥ 1,0m thì một sự kiện vượt vạch cỡ lớn nhất đã đo (0,38m) cộng với biên gate (0,55m) vẫn không đưa họ qua vạch (0,38 + 0,55 = 0,93 < 1,0). **Ghi chú trung thực:** per-second series `slHome30/slAway30` KHÔNG dùng được làm nguồn (bị nhiễm identity-switch của second-last defender: median drop −1,63m/s, min −25,9m — không thể là chuyển động vật lý) — DELAY_M không lấy gì từ series đó; nếu QC muốn biên theo thời gian chờ thì phải đo line-drop trên cùng identity defender, chưa có số.

### 3.3. Cơ chế sửa: ngưỡng goalward → DELAY_M + cap dừng trước vạch

**Thay đổi `attackRunGate` (`offball.ts`, AMEND-D §2.2 đã sửa nó một lần — đây là lần sửa thứ hai, ghi rõ):**

```
d = secondLast - attackX
if (d > DELAY_M)  → goalward {dirX: dir, dirY: 0, capM: min(10, d - DELAY_M)}
if (0 <= d <= DELAY_M) → lateral {dirX: 0, dirY: gateDirY, capM: 10}   // gateDirY = touchline gần nhất (hành vi gate cũ); caller thay bằng spaceAwareFlank — xem §2.2, QC-1 B2
if (d < 0)        → retreat {dirX: -dir, dirY: 0, capM: min(10, -d)}   // KHÔNG ĐỔI
```

- **Vai trò của M_GATE đổi:** M_GATE (0,55m) không còn là ngưỡng goalward — nó thành **thành phần suy ra DELAY_M** (DELAY_M = M_GATE + CROSS_MAX, làm tròn lên). M_GATE giữ lại làm hằng có tên trong code (dùng trong công thức + test khóa suy ra T7), không phải hằng chết.
- **Cap dừng trước vạch là điểm mấu chốt:** goalward cap nay là `min(10, d − DELAY_M)` — runner dừng DELAY_M trước vạch và chờ ở đó, thay vì chạy tới vạch rồi chờ Ở vạch (cap cũ `min(10, d)`). Khi run hết cap ở d ≈ DELAY_M, issue tiếp theo: d = DELAY_M → lateral (vì điều kiện goalward là `d > DELAY_M`, không phải `≥`) — runner giữ lateral ở đúng khoảng cách an toàn. Không có trạng thái "chờ ở vạch" nữa.
- **Nhánh Progress (`currentRun`, `sim.ts ~645`):** Progress cũng bị delay (2.344 crossings, 4/48 cờ — lỗ nhỏ nhưng thật): nếu d ≤ DELAY_M → lateral `[0, spaceAwareFlank]` jog thay cho diagonal; nếu d > DELAY_M → giữ diagonal nhưng cap attack-ward: `capM = min(RUN_CAP_M1_M, (d − DELAY_M) / attackComp)` với `attackComp = dirX × attackDir` (Progress diagonal có attackComp ≈ 0,707 — tính từ hướng thật, không hardcode). d tính như Attack branch (`secondLastAttackX(opps, ...) − attackCoord(...)`). Wall clamp + backstop vẫn áp như lưới an toàn (không đổi).
- **M2 không đổi:** guard endpoint (`lineOk`, `sim.ts ~600`) đã giữ M2 onside; M2 cap 3m nhỏ, không cần delay.

### 3.4. Điều kiện delay + điều kiện release (định nghĩa chính xác)

- **Điều kiện delay (vào trạng thái chờ):** ở thời điểm issue, `0 ≤ d ≤ DELAY_M` → lateral (hold). Runner được đánh giá lại mỗi tick: run lateral hiện tại tiếp tục tới khi hết cap (10m), rồi issue lại — nếu d đã > DELAY_M thì goalward được phát.
- **Điều kiện release A — line đủ xa:** `d > DELAY_M` ở thời điểm issue → goalward (cap `d − DELAY_M`). Đây là release chính cho non-target.
- **Điều kiện release B — bóng rời chân:** khi `launchFlight` chạy và runner LÀ target → flight branch tiếp quản (không áp delay) — §2.3. **Độ lệch khỏi brief ghi rõ:** brief viết "chờ ... cho tới khi bóng rời chân HOẶC line dịch đủ xa" — với NON-TARGET, release chỉ có A (line đủ xa), KHÔNG có B. Lý do: cong vào trong flight sẽ đặt non-target Ở vạch chờ kick tiếp theo (sau receipt, decide chạy lại trong ≤90 tick) — đúng phơi mình mà delay đang gỡ; backstop chỉ giữ họ Ở vạch, không giữ SAU vạch. QC có quyền bác độ lệch này và yêu cầu release B cho cả non-target (kèm test chứng minh không tăng cờ).
- **Runner đang retreat (d < 0) không bị delay:** retreat giữ nguyên (về vạch rồi lateral — gate retreat không đổi).

### 3.5. Thay đổi code cụ thể

| Vị trí | Thay đổi |
|---|---|
| `offball.ts` | Thêm `CROSS_MAX_M = 0.38`, `DELAY_M = 1.0` (PROVISIONAL, kèm comment suy ra §3.2); `attackRunGate`: goalward iff `d > DELAY_M`, cap `min(10, d − DELAY_M)`; lateral iff `0 ≤ d ≤ DELAY_M` |
| `sim.ts` `currentRun` (~645, nhánh Progress) | Nếu `d ≤ DELAY_M` → lateral `[0, spaceAwareFlank]` jog; nếu không → diagonal với `capM = min(10, (d − DELAY_M) / attackComp)` |
| `sim.ts` `currentRun`, nhánh Attack (~631–640) | Khi gate trả lateral (kể cả lateral do delay): sau attackRunGate, trước `issue()`, `dirY = spaceAwareFlank(...)` thay `gate.dirY` (QC-1 B2 — movement loop ~1185 không có đối tượng gate nên không áp ở đó) |
| Counters mới | `delayHoldCount` (gate trả lateral do delay zone), `delayReleaseCount` (goalward phát sau khi d vượt DELAY_M), `progressDelayCount` (Progress lateral fallback do delay) |
| Không đổi | Retreat branch, M2 guard, wall clamp/backstop, lead, flight branch |

### 3.6. Test bắt buộc (§3)

- **Unit — attackRunGate delay (offball-runs.test.ts, cập nhật T3 AMEND-D):** `d = 0,8 → lateral` (nền L6 phát goalward cap 0,8 — FAIL trên nền); `d = 1,0 → lateral` (biên, `>` không phải `≥`); `d = 1,5 → goalward cap 0,5`; `d = 5 → goalward cap 4,0`; `d = 0,3 → lateral` (giữ AMEND-D); `d = −1 → retreat cap 1` (giữ). Kỳ vọng là output công thức (`d − DELAY_M`) — ghi rõ là assert công thức, không phải kỳ vọng đo (khác với bài học B1 AMEND-C: B1 cấm suy luận tuyến tính cho kỳ vọng ĐO; ở đây số là định nghĩa của hàm, kiểm chứng bằng chạy hàm).
- **Unit — khóa suy ra DELAY_M (T7):** assert `DELAY_M >= M_GATE_M + CROSS_MAX_M` (0,55 + 0,38 = 0,93 ≤ 1,0) — chống sửa hằng làm vỡ suy ra.
- **Sim-level — Progress delay (T6):** Progress runner ở d ≤ DELAY_M chạy lateral, không diagonal; Progress runner ở d > DELAY_M chạy diagonal và dừng attack-ward ở DELAY_M trước vạch (assert attackX sau run ≤ secondLast − DELAY_M + dung sai một bước 0,315m). FAIL trên nền L6, PASS trên code sửa.
- **Sim-level — cổng §3.7 đo trong A/B:** breakdown cờ theo classifier v2 + counters delay.

### 3.7. Cổng riêng phần 3 (PROVISIONAL)

| Cổng | Ngưỡng | Loại | Nguồn |
|---|---|---|---|
| LINE_DROP / 3 seed | **≤ 2** | **CỨNG** (diagnostic) | Từ 20 tình huống kỳ vọng (5 cờ/0,25); delay triệt tiêu chờ-ở-vạch nên lớp này phải gần như biến mất |
| Offsides / seed (3 seed A/B) | 1 chữ số / seed | **CỨNG** (hướng) | L5b 15/16/17 → §7 10-seed ≤ 4,5 |
| `delayHoldCount` / trận | Báo kèm | Xem | Đo delay có nổ không; = 0 nghĩa là không runner nào rơi vào delay zone (cơ chế chết) |

### 3.8. Tác động dự kiến lên các cổng khác + giới hạn thẳng thắn

**Trade-off đã tính:** attacker M1 không bao giờ tới gần vạch hơn 1,0m bằng run (trước đây tới 0m) — mất ~1m thâm nhập dọc vạch. Through-ball qua flight branch KHÔNG bị ảnh hưởng (lead vượt vạch hợp lệ, §2.3) — xâm nhập vào box nay đi qua đường chuyền, không qua run. Tác động lên goals: hướng giảm nhẹ (ít vị trí việt vị hơn nhưng cũng ít vị trí sát vạch hơn) — **không dự báo số, A/B đo**.

**Giới hạn:** delay KHÔNG sửa 14 cờ sâu (|d| ≥ 1,5m, tới −11,8m) — chúng đến từ runner đã ở sâu bên kia vạch (gốc: lead flight vượt vạch — AMEND-D §2b xử gốc này; còn lại là retreat chậm). Nếu sau L6 RETREAT_SLOW vẫn > 5/3 seed thì lever vòng sau là (a) sprint retreat khi xa vạch, và/hoặc (b) passer-side offside filter (§5.4). Delay cũng không sửa cờ của WBL/WBR (point-based run offset, không qua gate — ghi rõ là dư).

## §4. Test tổng hợp (bắt buộc — mỗi test FAIL trên nền L6, PASS trên code sửa)

| # | Test | Phần | Loại |
|---|---|---|---|
| T1 | Deterministic offside — counter-based, không so paired-seed (QC-1 N4): (a) check tĩnh: grep xác nhận không còn `rng.chance` trong điều kiện cờ (điều kiện cờ việt vị trong `decide()`); (b) trên code sửa, đếm `offsideSituationCount` và số cờ trên cùng 3 seed (42/1/2): situations == flags từng chữ số (đo trên cùng build — stream RNG không còn can thiệp vì cờ không còn RNG); (c) scenario scan theo mẫu `firstMatchWith` của offside-line.test.ts — **đây là phương pháp làm chủ cho (c)** (QC-2 N2): trên mỗi seed trong [42,1,2,3,7] (5400s), tìm tick đầu tiên mà một target non-exempt đứng vượt vạch ở kick — assert tại tick đó có event `free_kick` indirect + `possession_change` và pass không launch (flight không được tạo — observable: `sim.flight === null` sau tick decide việt vị); (d) trên bản chẩn đoán scratch GIỮ RNG (cùng build + 1 dòng revert §1): situations > flags, tỉ lệ flags/situations ≈ 0,25 ± 0,1 — chứng minh counter đếm situations thật, không đếm cờ. **Phương án dự phòng cho (c) — chỉ dùng khi scan không tìm được tình huống trên cả 5 seed:** dựng scenario bằng cách đặt trực tiếp vị trí vào sim (không chờ RNG rơi vào tình huống): step tới tick T−1 (T là decide tick open-play đầu tiên, thường là 90), đặt vị trí theo bốn điều kiện dưới đây, rồi `step(T)` — cách dựng scenario ghi trong test, không dựa vào seed may mắn. Bốn điều kiện bắt buộc (mỗi điều kiện thiếu, một mình nó, đủ làm test fail trên code đúng — QC-3 B1 cho (1)–(3), QC-4 B1 cho (4)): (1) **Run-state:** target phải là role **Attack** — chọn target là tiền đạo (AMC/AML/AMR/STC — `roleInPossession` cho front = Attack ở cả 4 phase tấn công, `team-roles.ts:43–70`; MC/DM không bao giờ là Attack — đừng chọn tiền vệ làm target) — và khi đặt vị trí thì xóa live run của nó (set `runKind = null` trong setup test qua `sim: any`) HOẶC run của nó đã hết cap — cả hai đều dẫn tới re-gate cho retreat khi target vượt vạch (d < 0 → `runAttackComp < 0`, backstop miễn retreat); một live run goalward còn sống sẽ bị backstop kẹp vị trí hiện tại về đúng vạch trước khi `decide(T)` chạy, và một target role Progress re-gate cho diagonal (attackComp ≈ +0,71) cũng bị backstop kẹp — nên chỉ role Attack mới dùng được cho công thức này. **Nhánh M2 được xét trước M1** (`currentRun` — nhánh M2) nhưng guard `lineOk` của M2 (endpoint attackX sau cap 3m ≤ secondLast) ép mọi run M2 cho target vượt vạch phải chĩa về (attackComp ≤ −1/3 — chứng minh: endAttack = attackX + (mdx·dir)·3 ≤ secondLast, attackX ≥ secondLast + 1m → mdx·dir ≤ −1/3; `reflectAtEdge` không lật được hướng x ở đây vì target ở nửa sân tấn công, xa vạch goal nhà) nên run M2 đó có `runAttackComp < 0`, backstop miễn; nếu M2 bị từ chối thì rơi xuống M1 → retreat như trên (QC-4 N1). Assert sau `step(T)` target vẫn vượt vạch, trước khi assert cờ, để phân biệt "setup bị backstop phá" với "engine không thổi cờ" (backstop trong movement loop: `runDecided && !flightFired && runAttackComp > 0` → `wallBackstopX`; live run không re-gate giữa chừng — `currentRun` trả đúng hướng đã lưu); (2) **Chọn mục tiêu:** đặt target sao cho nó là lựa chọn tốt nhất của carrier ở `decide(T)` — tiến lên nhất + mở nhất (relProg + openness cao nhất) — vì cờ chỉ xét MỤC TIÊU ĐƯỢC CHỌN, không xét từng ứng viên; nếu carrier chọn mate khác thì không cờ; kiểm tra lại và điều chỉnh (đặt các mate khác xa hơn / lệch hướng hơn) nếu carrier chọn người khác (vòng scoring trong `decide()` — `for (const m of mates)`, `if (target)` sau vòng scoring, điều kiện cờ việt vị trong `decide()`). Observable cho "carrier chọn target": `sim.flight.targetPlayer` (set ở `launchFlight`) hoặc event pass sau tick decide (hoặc chính event offside mang tên target) (QC-4 N2); (3) **Vạch:** biên ≥ 1m đo đối với `opps[1]` tính sau khi đặt — đặt mọi đối thủ khác sau vạch dự định, và assert lại biên sau `step(T)` (vạch là attackFrame cao thứ hai trong TẤT CẢ đối thủ, tính lại ở `decide(T)` — `const opps` trong `decide()`). Đảm bảo không có restart pending ở tick T (movement loop bỏ qua `currentRun` khi restartPending/restartRestriction → target drift về anchor; nếu có restart thì chọn decide tick open-play tiếp theo) (QC-4 N2). Biên 1m đủ cho trường hợp xấu nhất: movement loop của tick T dịch chuyển tối đa một bước 0,315m (pace-20 sprint, energy 100 — `movePlayer`: (0,073 + 0,102) × 1,0 × 1,8 = 0,315 m/tick) cho target và cho vạch, tổng 0,63m < 1m. (4) **Kick thật (QC-4 B1):** assert cờ chỉ áp dụng ở một decide mà một đường chuyền thực sự được attempt tới target đã đặt (pass launch / flight được tạo, hoặc chính event offside `free_kick` indirect). Một decide tempo-skip, dribble-only (`carry`) hay shot **là non-event, không phải failure** — không assert cờ ở tick đó. Cách dựng: **carrier là GK** — đặt GK của phía tấn công làm carrier qua `sim: any` (`sim.carrier = gk`, bóng ở chân GK, `sim.possession` = phía của GK, `gk.receiptTick` = tick đặt vị trí để check 8s-corner (`tick − receiptTick > 240`) không nổ ở decide tick T). GK không bao giờ nhận roll dribble-only 35% (`c.input.position !== "GK"` trong `decide()`, Vong 03 — "a GK holding the ball must distribute on its first decide()") và không được sút (box shot 4% loại GK; long shot 2% không liệt kê GK — cả hai trong `decide()`); tempo-skip bằng 0 ở tempo mặc định 0,5 (default tempo trong `sim.ts` — không fixture/test nào set tempo, grep toàn `engine/src/` + `engine/test/` chỉ có default). GK giữ bóng đứng yên trong movement loop (`vx = vy = 0`, bóng ở chân GK) và "distributes via the normal decide() pass machinery within one decision interval (<= 90 ticks)" (comment trong `sim.ts`) — nên decide đầu tiên sau khi đặt **chắc chắn tới được vòng scoring + xét cờ** (không cửa RNG nào trước đó). Lưu ý trung thực: comment "65% pass per decision" trong `sim.ts` viết trước Vong 03 nên đã lỗi thời — operative fact là Vong 03 exclusion + "distribute on its first decide()". Điều kiện đặt kèm: `restartDelivery` phải null ở lúc đặt (nếu taker là carrier và `offsideExempt = true` thì đường chuyền được miễn việt vị theo Luật 11 — `restartDelivery` tự clear ở lần chuyền đầu của taker); không restartPending/restartRestriction ở tick T (xem (3)). Nếu decide đó là non-event (chỉ xảy ra khi tempo < 0,5 bật lại tempo-skip — dribble/shot đã loại cho GK), đặt lại vị trí và thử ở decide tick open-play tiếp theo (giới hạn 10 lần thử; quá giới hạn thì fail setup, không phải fail cờ). **Vì sao không chọn retry loop với carrier ngoài sân làm cách dựng chính:** retry loop phải đặt lại vị trí mỗi lần thử (carrier dribble làm vị trí trôi trong 90 tick), và sau một shot thì possession có thể đổi — phải chờ open play trở lại rồi dựng lại scenario theo carrier mới; GK-carrier chứng minh đúng điều T1(c) cần chứng minh (cờ xét ở kick, carrier-agnostic) với ít máy móc hơn, deterministic ngay lần thử đầu. Scan (c) — phương pháp làm chủ — vốn đã bao carrier ngoài sân trong trận đấu thật, nên fallback không cần tái tạo hình học đó. **Tiền điều kiện flight + guard carrier (QC-5 B1):** một flight đang bay sẽ ghi đè carrier GK đã đặt trước khi `decide(T)` chạy — chuỗi code: `flight` là private trong `sim.ts`; `launchFlight` set `this.carrier = null` (comment trong code: "carrier is ALWAYS null during a flight"); `step()` gọi `advanceFlight` TRƯỚC `decide`; `advanceFlight` resolve flight thì receipt có kiểm soát → `this.carrier = target`, first-touch lost → `changePossession`, bóng ra ngoài → carrier vẫn null. Cả ba trường hợp đều xóa assignment GK đặt ở tick T−1. (a) **Tiền điều kiện flight (bắt buộc):** trước khi (re-)đặt vị trí, assert `(sim as any).flight === null` (dùng `sim: any` như cách dựng carrier — `flight` là private); nếu flight đang bay thì step từng tick cho tới khi nó resolve rồi mới đặt — đặt ở tick ngay trước decide tick open-play tiếp theo (tick đó thỏa cả ba: không flight, không restart pending/restriction — xem (3)). Lần thử đầu (T=90) an toàn theo hình học (giữa tick 0 và 89 chỉ có một decide tick ở tick 0, nên flight duy nhất có thể bay là chuyền kickoff — để còn bay ở tick 89 phải dài > ~59m, đội hình kickoff giới hạn mọi đường chuyền ở ~20–30m) nhưng assert vẫn bắt — phòng thủ, không tốn gì. Chờ flight resolve có giới hạn: step tối đa 900 tick (~10 decide cycle) tìm tick đặt sạch; quá giới hạn thì fail setup, không phải fail cờ. (b) **Guard sau `step(T)` (bắt buộc, belt-and-braces):** sau `step(T)`, đọc event + flight ở tick T: nếu event "offside" đã nổ ở tick T → cờ đã thổi, chấp nhận (carrier ở decide(T) đã được tiền điều kiện flight chứng minh — không flight lúc đặt thì `advanceFlight` là no-op, GK đứng yên, không gì ghi đè carrier trước decide); nếu không có event offside mà `(sim as any).flight !== null` → một đường chuyền đã launch, assert `flight.passer === gk` (và `flight.targetPlayer === target` cho kiểm tra mục tiêu, xem (2)) — passer khác GK là setup failure (đặt lại, thử ở decide tiếp theo); nếu không có event offside và không có flight → decide(T) là non-event, thử lại theo quy tắc non-event. **Lưu ý lệch khỏi chỉ dẫn QC-5 (đã kiểm chứng từ code thật):** QC-5 yêu cầu guard "sau `step(T)`, assert `(sim as any).carrier === gk`" — guard đó SAI như đã viết: trên đường cờ thổi, `takeIndirectFreeKick` → `startRestart` gán lại carrier (taker phòng ngự qua `pickupRestart`, hoặc `carrier = null` + restartPending) nên sau `step(T)` carrier KHÔNG còn là GK ngay cả trên code đúng — assert đó sẽ FAIL trên code đúng ở chính đường success; guard đúng phải đọc event/flight như trên, không đọc trạng thái carrier sau `step(T)`. **T3 hưởng theo:** lỗ flight-state áp dụng y hệt cho T3 (§2.6 bước (ii)) qua tham chiếu chung điều kiện (4) — fix ở đây bao cả T3, không sửa riêng T3. | §1 | Sim-level + check tĩnh |
| T2 | `spaceAwareFlank` — đối thủ một phía → flank phía còn lại; không đối thủ → touchline gần nhất; đối xứng → touchline gần nhất | §2a | Unit (offball-runs.test.ts) |
| T3 | Curve-in on release — receiver ở delay zone: pre-kick lateral (FAIL trên nền: gate cũ phát goalward); lead vượt vạch → không cờ; tới lead hợp lệ trong flight; cách dựng kick bước (ii) theo điều kiện (4) T1(c) (GK-carrier hoặc chờ kick thật — decide dribble/shot là non-event, xem §2.6) | §2b | Sim-level |
| T4 | Return leg — goalward run hết cap không nhận bóng → issue tiếp lateral; nhận bóng trong lúc chạy → không return leg; sau return leg gating bình thường | §2c | Sim-level |
| T5 | attackRunGate delay: d=0,8/1,0 → lateral; 1,5 → goalward cap 0,5; 5 → cap 4,0; 0,3 → lateral; −1 → retreat cap 1 (cập nhật T3 AMEND-D) | §3 | Unit (offball-runs.test.ts) |
| T6 | Progress delay — d ≤ DELAY_M → lateral; d > DELAY_M → diagonal dừng attack-ward ở DELAY_M trước vạch | §3 | Sim-level |
| T7 | Khóa suy ra: `DELAY_M >= M_GATE_M + CROSS_MAX_M` | §3 | Unit |
| T8 | Suite snapshot 121 test: 119 pass + 2 d3-gk đỏ đã biết (§6) + toàn bộ test §4 pass | Tất cả | Suite |

Quy tắc chung (bài học AMEND-C QC-1 B1): kỳ vọng số học ĐO trong test phải lấy từ chạy hàm đã sửa trên ca tái tạo, không đặt từ suy luận tuyến tính; kỳ vọng là OUTPUT CÔNG THỨC (T5/T7) phải ghi rõ là assert công thức; test nào không phân biệt được code hỏng/khỏe (pass cả hai) thì test đó vô giá trị và phải viết lại.

## §5. Cổng vòng + kế hoạch A/B + chẩn đoán D1/D2

### 5.1. §7 giữ nguyên (AMEND-B/C/D §5.1/§7, không đổi một chữ)

Stand ≤ 40,0%; recvStatic ≤ 49,4%; recvDisp median > 0; goals 2,4 ± 0,5; shots 25,6 ± 3; save 68,8% ± 5pp; pass drop ≤ 2pp (so với 77,2% 10-seed); offsides ≤ 4,5/trận (đo ở 10 seed); mean lead (successful, exact-tick) > 1m (AMEND-C sanity gate, CỨNG); NOT_REACHED ≤ 10; throw-in [4,12] + không seed nào = 0; through-ball completions > 0; toGK+recycle **tripwire** ≥ 2 (không dừng vòng — quyết định AMEND-B N9). **Lưu ý:** AMEND-D đặt mean lead ≤ 6,15m + sprint-run ≤ 10,1m (§1.5 của nó) — các cổng đó thuộc vòng L5c, L6 giữ nguyên làm watch (không sửa lead trong vòng này).

### 5.2. Cổng riêng từng phần (tổng hợp từ §1.5/§2.7/§3.7)

| Cổng | Ngưỡng | Phần |
|---|---|---|
| situations == flags (A/B 3 seed) | bằng nhau từng chữ số | §1 |
| JOINT_NEITHER / 3 seed | **≤ 3** (PROVISIONAL — chờ D1 suy ra lại, §2.7) | §2 |
| RETREAT_SLOW / 3 seed | **≤ 5** (PROVISIONAL — chờ D1 suy ra lại, §2.7) | §2b (AMEND-D) + §3 |
| LINE_DROP / 3 seed | **≤ 2** (PROVISIONAL — chờ D1 suy ra lại, §2.7) | §3 |
| JOINT_BOTH / 3 seed | **≤ 2** (PROVISIONAL — chờ D1 suy ra lại, §2.7) | §2 + §3 |
| ALREADY_BEYOND / 3 seed | **≤ 1** (PROVISIONAL — chờ D1 suy ra lại, §2.7) | §3 |
| **Tổng các lớp / 3 seed** | **≤ 13 = D2** (D2 ≤ 13 thắng khi ép tối thiểu 1 — xem quy tắc suy ra lại §2.7) | §2.7 + §5.3 |
| Offsides / trận (10 seed) | ≤ 4,5 (§7 CỨNG) | tất cả |

### 5.3. Chẩn đoán D2 — go/no-go trước A/B (bắt buộc, scratch)

**D2 — situations sau §2+§3 (RNG còn giữ, trên bản sao scratch):** sau khi triển khai cả ba phần, build một bản scratch GIỮ RNG trong điều kiện cờ (revert một dòng §1 trên scratch) và đếm situations/3 seed. **Ngưỡng đi tiếp: situations ≤ 13/3 seed** (≈4,3/trận — khớp §7 ≤ 4,5). Nếu D2 vượt ngưỡng → **DỪNG, không A/B**: run-timing một mình không đủ đóng cổng; passer-side offside filter trở thành thiết kế bổ sung AMEND-E1 (xem §5.4) trước khi A/B. D2 tách rõ "run-timing đã sửa đủ chưa" khỏi "cờ deterministic đếm bao nhiêu" — không được gộp D2 vào A/B.

### 5.4. Kế hoạch A/B

- **Cấu hình:** MU–Arsenal 4-2-3-1, 5400s, 30 tick/s, seeds 42/1/2 — y hệt DIAG-L5b (so sánh được từng chữ số).
- **Bốn nhánh so sánh:** PRE (số đã có) / L5b (số đã có) / L5c (số sau AMEND-D — khi L5c hạ cánh) / L6 (mới). Bảng so sánh đầy đủ: goals, shots, offsides (kèm breakdown classifier v2 + situations), throw-in, stand, recvStatic, recvDisp, mean lead, NOT_REACHED, pass%, save, through-ball, counters mới (§1.3/§2.5/§3.5), wallTargetClampCount + wallBackstopCount (dự kiến GIẢM MẠNH vì run dừng trước vạch — watch, không cổng cứng).
- **Trượt 1 cổng cứng = dừng vòng** (§7 hoặc cổng riêng phần) — không chạy 10 seed, không export, không deploy.
- **Đạt A/B 3 seed:** chạy 10 seed đo §7 đầy đủ → đạt thì export seed 8 L6 + deploy theo lệnh deploy-early của ba (2026-11-06) → đo tiếp song song. Trượt ở 10 seed thì chẩn đoán, không deploy.
- **Suite:** Gate 1 = 121 test snapshot (119 pass + 2 d3-gk đỏ đã biết) + toàn bộ test §4 pass. Một test mới đỏ ngoài 2 d3-gk = dừng vòng.

### 5.5. Lever xếp hàng (KHÔNG làm trong vòng này — ghi rõ để vòng sau)

| Lever | Khi nào dùng | Ghi chú |
|---|---|---|
| **Passer-side offside filter** — discount/exclude mục tiêu vượt vạch ở khâu chọn trong `decide()` (score −∞ hoặc −0,50 cho target có `attackFrame > secondLast` ở kick) | D2 vượt ngưỡng (§5.3) hoặc RETREAT_SLOW > 5 sau L6 | Đây là nửa còn lại của "future run-timing mechanism" trong comment `sim.ts ~2091`: L6 sửa RUNNER, lever này sửa PASSER. Không làm cùng vòng vì sẽ nhiễu phép đo (hai cơ chế một vòng). Nếu làm: discount (không ban) để passer vẫn chuyền khi không còn lựa chọn tốt — như `unreachableLeadDiscount` 0,50 đã làm. |
| **Sprint retreat khi xa vạch** — retreat run sprint (thay vì jog) khi `−d > 5m` | RETREAT_SLOW > 5 sau L6 mà passer-side filter không đủ | Retreat jog hiện tại: 10m cần ~67 tick; sprint ~37 tick — rút cửa sổ phơi mình gần một nửa. Cần cổng riêng (không tăng sprint share vô tội vạ). |
| **Non-target curve-in on release** (§2.3) | Khi có số đo second-ball | Hiện BLANK. |

## §6. Danh sách KHÔNG ĐỔI + ngoại lệ đã biết + kế hoạch rebase

**KHÔNG ĐỔI trong vòng này:**
- **shouldClear** (`throwin.ts`): chỉ đo, không sửa rule (AMEND-D §6 giữ nguyên).
- **Phần 3 GK recycle** (GK làm mục tiêu chuyền): vẫn deferred (AMEND-D §6 giữ nguyên).
- **D2** (flight cap), **D3** (cấm chọn GK từ final-third), **through-ball gate 25%**, **card/foul**, **shot/save**, **nhịp decide 90 tick**, **drain**.
- **Lead point KHÔNG bị kẹp tường** (AMEND-B B2 — through-ball survival; L6 khẳng định lại, không đụng).
- **M2 guard** (`lineOk`, `sim.ts ~600`), **M3 shift** (Vong-08, 25%/cap 6m), **miễn trừ restart delivery**, **vùng xét `attackFrame > 55`**.
- **§7** giữ nguyên (§5.1). **Nhánh legacy** của `computeLeadPoint` giữ nguyên. **AMEND-D §1 (DAMP-LEAD) và §3 (BACK-LINE-RUNS)** không đụng — L6 xây trên nền của chúng.

**NGOẠI LỆ DUY NHẤT so với AMEND-D §6:** AMEND-D ghi "offside 25%" trong danh sách KHÔNG ĐỔI — **L6 ĐỔI đúng cái đó** (§1). Đó là toàn bộ điểm của vòng này, ghi rõ để không ai tưởng là vô tình chạm.

**Ngoại lệ suite đã biết:** 2 test d3-gk vẫn đỏ (`toGK = 0` — Part 3 GK recycle deferred). Không sửa test, không nới cổng, không đụng code GK-target để "cho xanh".

**Kế hoạch rebase nếu L5c revert hoặc AMEND-D đổi ở re-QC 2:**
- Nếu AMEND-D §2a (M_GATE) không hạ cánh: L6 hấp thụ nó thành **Part 0** (cùng chỗ code `attackRunGate`, cùng test T3 — gate khi đó đi thẳng từ pre-AMEND-D tới DELAY_M, với M_GATE là bước trung gian trong cùng một lần sửa; test T5 viết lại như sau: giữ nguyên các ca của nó, đồng thời kiểm chứng CẢ HAI ngưỡng — ca d = 0,8 phân biệt DELAY_M (1,0m) với M_GATE (0,55m) vì 0,8 nằm giữa hai ngưỡng, và ca d = 0,3 kiểm chứng vùng dưới M_GATE; T7 khóa suy ra DELAY_M = M_GATE + CROSS_MAX — xem §3.6).
- Nếu AMEND-D §2b (flight tôn trọng retreat + `runBranch`) không hạ cánh: L6 không bị chặn (return leg §2.4 suy branch từ hướng đã lưu, không cần `runBranch`; curve-in §2.3 dùng flight branch đã có) — nhưng RETREAT_SLOW sẽ tệ hơn vì gốc flight-push chưa xử; D2 sẽ bắt được và vòng sau xử.
- Nếu AMEND-D §1 hoặc §3 đổi: L6 không đụng hai phần đó — chỉ cập nhật số nền (§0) và chạy lại D1/D2 trên nền mới.
- Trong mọi trường hợp: **không triển khai L6 trên nền chưa có AMEND-D §2a** mà không có Part 0 — gate DELAY_M không có nghĩa nếu M_GATE chưa từng tồn tại (DELAY_M suy ra từ M_GATE).

## §7. §7 giữ nguyên (trích nguyên văn từ AMEND-B §7 / AMEND-C §5.2 / AMEND-D §7)

Stand ≤ 40,0% (−5pp so với baseline vòng-08); recvStatic ≤ 49,4% (−10pp); recvDisp median > 0; goals 2,4 ± 0,5; shots 25,6 ± 3; save 68,8% ± 5pp; pass drop ≤ 2pp (so với 77,2% 10-seed); offsides ≤ 4,5/trận (đo ở 10 seed). Suite: toàn bộ test snapshot + test mới của vòng đều pass, trừ 2 d3-gk đã biết (§6).

## Phụ lục A. Hằng số PROVISIONAL mới

| Hằng | Giá trị | Nguồn đo |
|---|---|---|
| `DELAY_M` | 1,0m | M_GATE_M 0,55m + CROSS_MAX_M 0,38m = 0,93m → làm tròn LÊN 1,0m (§3.2; khóa suy ra bằng T7) |
| `CROSS_MAX_M` | 0,38m | Margin vượt vạch LỚN NHẤT đo được, n = 30.658 crossings (median 0,110m, p99 0,220m) — `compute-delay.py` trên `diag-l5b-raw.json` |
| `M_GATE_M` | 0,55m | Mang từ AMEND-D (bước chân tối đa 0,315m + lineDrop median 0,15m = 0,465m; 0,55m giữ nguyên, dư 0,085m theo chiều an toàn); nay là thành phần suy ra DELAY_M, không còn là ngưỡng goalward |
| Cổng JOINT_NEITHER / 3 seed | ≤ 3 (PROVISIONAL) | Từ 84 tình huống kỳ vọng (21 cờ/0,25); AMEND-D nhắm ≤ 3 cờ — đơn vị khác, xem §2.7 |
| Cổng RETREAT_SLOW / 3 seed | ≤ 5 (PROVISIONAL) | Từ 72 tình huống kỳ vọng (18 cờ/0,25) |
| Cổng LINE_DROP / 3 seed | ≤ 2 (PROVISIONAL) | Từ 20 tình huống kỳ vọng (5 cờ/0,25) |
| Cổng JOINT_BOTH / 3 seed | ≤ 2 (PROVISIONAL) | Từ 12 tình huống kỳ vọng (3 cờ/0,25) |
| Cổng ALREADY_BEYOND / 3 seed | ≤ 1 (PROVISIONAL) | Từ 4 tình huống kỳ vọng (1 cờ/0,25) |
| Ngưỡng D2 | situations ≤ 13/3 seed | = tổng các cổng theo lớp (§2.7); khớp §7 ≤ 4,5/trận; D2 ≤ 13 thắng khi ép tối thiểu 1 (xem §2.7) |

Không thêm hằng vật lý/tốc độ nào: lateral theo khoảng trống dùng dữ liệu đối thủ đã có; return leg dùng `RUN_CAP_M1_M` 10m đã có; delay dùng `M_GATE_M` + `CROSS_MAX_M` đã đo.

## Phụ lục B. Trạng thái + quyết định đã ghi

- **Drafter:** subagent L6 (2026-11-06 ~22:00). **Chưa implement. Chưa chạy sim production.** Chờ re-QC vòng 1 → fix → re-QC vòng 2 → implement trên nền L5c (backup trước, theo luật backup) → suite → D1 → D2 → A/B 3 seed.
- **Quyết định tách phần (§0):** ba phần triển khai độc lập theo thứ tự §1 → §2 → §3, suite sau mỗi phần; A/B đo cả ba cùng lúc; §1 không bao giờ A/B riêng (sẽ vọt offsides theo thiết kế).
- **Quyết định §1 (§1.2):** bỏ RNG khỏi điều kiện cờ (không thay bằng catch khác, không kéo line); comment Round 5 giữ làm hồ sơ; counter situations mới.
- **Quyết định §2 (§2.2–2.4):** (a) lateral theo khoảng trống qua helper pure riêng (metric LATERAL |oy − py|, xem §2.2), gate không đổi chữ ký — gate trả dirY của nó, caller thay bằng `spaceAwareFlank` trong `currentRun`; (b) curve-in on release = flight branch đã có, KHÔNG code mới cho target, non-target drift về anchor trong flight (chỉ run state đóng băng — xem §2.3); (c) return leg chỉ cho run M1 Attack goalward, biến local `returnLeg` trong `currentRun` (KHÔNG field mới, KHÔNG guard nhận bóng — invalidate trước expiry, xem §2.4).
- **Quyết định §3 (§3.2–3.4):** DELAY_M = 1,0m từ M_GATE + CROSS_MAX làm tròn lên; cap goalward dừng DELAY_M trước vạch (không chờ Ở vạch nữa); Progress cũng bị delay; release cho non-target chỉ có line đủ xa (độ lệch khỏi brief ghi rõ ở §3.4, QC có quyền bác).
- **Quyết định D2 (§5.3):** go/no-go trước A/B bằng situations (RNG còn giữ trên scratch); vượt ngưỡng thì dừng và làm AMEND-E1 (passer-side filter) trước khi A/B.
- **Quyết định không làm (§5.5):** passer-side offside filter, sprint retreat, non-target curve-in — xếp hàng có điều kiện kích hoạt rõ ràng.
- **Đính chính trong lúc soạn:** (1) decide mỗi **90 tick** (code `sim.ts ~1771`), không phải 15 tick như tóm tắt cũ — mọi suy luận về "cơ hội kick tiếp theo" dùng 90 tick. (2) Per-second series `slHome30/slAway30` bị nhiễm identity-switch, KHÔNG dùng làm nguồn cho DELAY_M. (3) Flag d median −0,134m và crossings margin max 0,380m tính lại từ `diag-l5b-raw.json` trong vòng này (`compute-delay.py`).
- **Ghi chú QC:** (1) mọi kỳ vọng số học ĐO trong test §4 phải lấy từ chạy hàm, không từ suy luận tuyến tính (bài học AMEND-C B1) — ngoại lệ duy nhất là assert công thức (T5/T7) phải ghi rõ; (2) `runBranch` của AMEND-D §2b KHÔNG phải phụ thuộc của L6 (return leg suy branch từ hướng đã lưu); (3) thứ tự overwrite flight-sau-run (AMEND-B B2) phải được tôn trọng — curve-in §2.3 dựa vào đúng thứ tự đó; (4) nếu L5c revert thì rebase theo §6 trước khi implement.
