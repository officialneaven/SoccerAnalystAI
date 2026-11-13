# Audit Não Soccer — Gap list A (EP01–EP18 + trước EP: Benchmark Matrix v1.0, 12.1–12.8)

- Ngày audit: 2026-11-08. Auditor: subagent audit (vòng audit não ChatGPT "Não Soccer").
- Phạm vi: EP01–EP18 + Football Interaction Benchmark Matrix v1.0 + Player-Level Interaction Engine 12.1–12.8, đối chiếu hệ thống hiện tại.
- Nguồn đọc (bắt buộc, đã đọc hết): `chatgpt-brain/nao-soccer-EP-catalog.md`; `cycle-blueprint-map-2026-11-08/MAPPING.md` (B01–B24: KEEP 5 / REFACTOR 15 / MISSING 4 — B3 Perception, B6 Space, B7 Conflict Resolution, B20 Backtest); `cycles/FC27-MECHANISMS-QUEUE.md` (L6/L7/L8/L9/L10; S-01–S-14); `chatgpt-brain/BRAIN-SUMMARY.md` (5 vòng brain đã xong).
- Bối cảnh engine lấy như đã cho, không kiểm chứng lại: L5c A/B 3 seed 12 PASS / 5 FAIL (offsides 14,33 vs ≤4,5; throw-in 59 vs [4,12]; save 63,3% vs band [63,8%,73,8%]; mean lead 6,31 m vs ≤6,15 m; đứng yên 28,8% vs thật 7,5%). L8 accel ramp: code đã sửa trên disk nhưng KẸT cổng suite (goal-kick deadlock), chưa chạy A/B lần nào. M1 anchor nhầm cánh 100% đang chờ ba quyết.
- Phương pháp: chỉ làm việc với file trên disk, KHÔNG dùng browser, KHÔNG sửa code, KHÔNG chạy suite.

## GIỚI HẠN NGUỒN — ĐỌC KỸ TRƯỚC KHI DÙNG FILE NÀY

1. `nao-soccer-EP-catalog.md` tự ghi rõ: đây là **danh mục + khung mục trích từ lần đọc bằng browser (đoạn cũ ~491KB văn bản), KHÔNG phải toàn văn nguyên văn từng EP**. Toàn văn đầy đủ vẫn nằm trong 2 đoạn ChatGPT (đoạn cũ `6aefccb8-…`, đoạn mới `6af00827-…`). Audit này vì vậy là **audit trên khung/tên EP + đối chiếu với MAPPING / hàng đợi / BRAIN-SUMMARY**, không phải audit trên toàn văn EP01–EP18.
2. Hệ quả: mọi kết luận về nội dung chi tiết bên trong một EP (công thức, trọng số, ngưỡng, luồng bước) đều là **PROVISIONAL** ở mức khung — chưa thể khẳng định EP nói gì chi tiết cho tới khi đối chiếu toàn văn EP đó. Gap nào ghi "chưa có bằng chứng đo" có thể một phần do khung catalog không trích đủ chi tiết, không chỉ do engine thiếu.
3. Các trích dẫn `file:dòng` trong file này chỉ lấy từ MAPPING.md / FC27-MECHANISMS-QUEUE.md / BRAIN-SUMMARY.md (là các file đã đọc), KHÔNG trích từ toàn văn EP (chưa đọc). Chỗ nào MAPPING ghi "chưa re-QC từ dữ liệu SoccerTrack thô" (GSR) thì gap giữ nguyên cảnh báo đó.
4. Không có kết luận `green_bug_free` / `Done` trong file này. Mọi EP đều PROVISIONAL cho tới khi đo kiểm chứng.

## QUY ƯỚC

- Mức độ: **Chặn** = mâu thuẫn với số đo thực / cổng đang trượt / quyết định đang chờ ba, hoặc thiếu mảnh mà vòng đang chạy (L6/L7/L8) phụ thuộc vào; **Cần sửa** = thiếu/trùng lặp có bằng chứng trên disk, cần đo trước khi xếp vòng; **Khuyến nghị** = trùng lặp đặt tên/phạm vi, thiếu bằng chứng nhẹ, hoặc ưu tiên thấp.
- Mỗi gap có đúng 1 dòng "Đo/kiểm chứng" — chỉ là gợi ý đo/đối chiếu, KHÔNG phải đề xuất sửa code cụ thể.
- Viết tắt: GSR = số đo video thật (SoccerTrack, theo MAPPING/BRAIN-SUMMARY, chưa re-QC từ dữ liệu thô); THR/OFF/TRN/ADR/PER/PRS/RCH = quyết định PROVISIONAL từ 5 vòng brain (BRAIN-SUMMARY.md).

---

## A. TRƯỚC CÁC EP — Football Interaction Benchmark Matrix v1.0

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-BM-01 | Reality Matrix (fm3) trong Benchmark Matrix chưa có cầu nối đo được tới số đo thực hiện tại | Catalog chỉ nêu tên "Reality Matrix (fm3)", không trích nội dung fm3; MAPPING.md ghi rõ các số GSR (pressDist, stand thật 7,5%…) "chưa re-QC từ dữ liệu SoccerTrack thô — ghi nhận là giới hạn truy vết, không phải lỗi" | Chặn | Đo lại stand thật 7,5% / pressDist thật 14,8% trực tiếp từ dữ liệu SoccerTrack thô rồi đối chiếu từng ô fm3, ghi nguồn đo theo từng số |
| G-BM-02 | Validation Matrix chưa có module backtest để chạy nó | MAPPING.md B20 Backtest = MISSING (grep `backtest\|Backtest` trong `engine/src/` = 0 kết quả); nền chỉ có suite `node --test` 139/141 + script `measure-*.ts` + A/B paired-seed, chưa formalize thành module | Cần sửa | Đo xem một scenario Validation Matrix chạy qua suite + measure script hiện tại mất bao nhiêu bước tay, liệt kê bước nào chưa tự động được |
| G-BM-03 | Command Contract của Benchmark chưa chứng minh tương thích với event contract file 66 của nhà | MAPPING.md §8.8: contract blueprint có đối tượng Interaction/WorldState riêng, khác event contract file 66 — "chưa chứng minh tương thích, không giả định"; MAPPING.md §6 xung đột #2 ghi cùng cảnh báo | Cần sửa | Đối chiếu từng trường của Command Contract (khi có toàn văn Benchmark) với event contract file 66 + snapshot 1/s + timeline-v1 export, lập bảng trường nào khớp / lệch / thừa / thiếu |

## B. TRƯỚC CÁC EP — Player-Level Interaction Engine 12.1–12.8

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-121-01 | 12.1 Decision Contract: quyết định liên-option (sút vs chuyền vs rê) vẫn là roll-gate, không phải so sánh utility | MAPPING.md B4 REFACTOR: sút 4% khi `canShoot` (`sim.ts:2236-2244`), dribble-only 35% (`sim.ts:2359`), còn lại chuyền; tempo thấp bỏ qua quyết định (`sim.ts:2203-2205`); substrate scoring đã có ở `atomic.ts:143-234` + `scorePassTarget` (`pass.ts:376`) | Chặn | Đo tỉ lệ sút/chuyền/rê của engine theo vùng sân + phase rồi đối chiếu tỉ lệ tương ứng đếm từ video thật, trước khi bàn tới contract mới |
| G-122-01 | 12.2 Layered Movement Model: L8 accel ramp kẹt cổng suite, chưa có A/B nào để đối chiếu | Bối cảnh đã cho: L8 code đã sửa trên disk nhưng KẸT cổng suite (goal-kick deadlock), chưa chạy A/B; MAPPING.md B16 REFACTOR (đang chạy: L8): pre-L8 tốc độ đạt ngay trong 1 tick, không middle gear, không ramp; stand 28,8% vs thật 7,5% (L5c A/B) | Chặn | Đo lại cổng suite goal-kick trên disk sau khi L8 qua cổng, rồi chạy A/B L8 và đối chiếu stand / recvStatic / mean lead với baseline L5c trước khi kết luận 12.2 |
| G-123-01 | 12.3 Body-Orientation Model: engine không có body-orientation state | MAPPING.md B10 REFACTOR (nhỏ): comment `pass.ts:403-406` "the sim has no body-orientation state, so facing is NOT modelled"; không phân biệt nhận trước/sau/ngang hông; exporter `timeline-export.ts:33` ghi rõ no head-scan, no side/back-receive | Cần sửa | Đo từ video thật tỉ lệ nhận trước / ngang hông / sau lưng + hướng thân lúc nhận, làm baseline trước khi bàn tới model hướng cơ thể |
| G-124-01 | 12.4 Pivot Control & Turn-Phase: chưa có số đo engine nào cho turn-phase; dễ nhầm với turn-rate của viewer | MAPPING.md chỉ ghi `pass.ts:422` `turnPenalty` trong B9, không có mục turn-phase riêng; BRAIN-SUMMARY/MEMORY ghi P15 easing + turn-rate đã deploy live là việc của **viewer**, không phải engine; catalog 12.4 chỉ có tên, không trích số | Cần sửa | Đo thời gian đổi hướng + tốc độ còn lại sau turn của cầu thủ thật từ video, rồi đối chiếu với `turnPenalty` hiện tại trên cùng định nghĩa đo |
| G-125-01 | 12.5 Interaction Arbitration: không có module arbitration nào trong engine | MAPPING.md B7 MISSING (grep `conflict\|Conflict` trong `engine/src/` = 0); cách giải quyết hiện tại là luật cứng rải rác (`sim.ts:3003-3118` `resolvePassFlight`, interception < 1,5 m, `CONTROL_RADIUS_M` 3,0 m `pass.ts:20`); BRAIN-SUMMARY vòng 1 ADR-03 (5 loại xung đột, lane reservation, loose-ball auction) vẫn PROVISIONAL | Chặn | Đo breakdown mean-lead + NOT_REACHED sau L8 (theo MAPPING.md §4, tiền đề cho B7) và đếm số lần 2 cầu thủ cùng tranh một điểm rơi / một bóng lỏng trong 1 trận engine |
| G-126-01 | 12.6 Kinetic Pacer: pacer gắn với L8-only code, chưa qua cổng nào | MAPPING.md B16: `pass.ts:65` `accelTau` + `pass.ts:80` `rampedAvgSpeed` là L8-only, không có ở L5c; `sim.ts:739` `resetL8State`, `vCurr`/`headingCurr` cũng L8-only; BRAIN-SUMMARY vòng 5: hàm lead hiện dùng v_max ngay từ t=0 nên overestimate quãng đường trong flight ngắn (jog lộ rõ nhất) | Cần sửa | Đo quãng đường receiver đi được trong flight ngắn (jog vs sprint) từ video thật rồi đối chiếu đường cong rampedAvgSpeed của L8 trên cùng cửa sổ thời gian |
| G-127-01 | 12.7 Fatigue & Body Control: energy chưa nối vào press và lỗi sai; không có test riêng | MAPPING.md B22 REFACTOR: energy 100 → cuối trận 61,7 (mục tiêu 50–65); khối press (`sim.ts:996-1034`) không đọc `energy` (grep rỗng); `unforcedErrors` tăng theo khoảng cách (`sim.ts:2780`), không có hạng energy; H2 press fade chỉ −1,7% (queue §2.12); không file test nào tên fatigue/energy trong `engine/test/` | Cần sửa | Đo pressEpisodes H1 vs H2 + tỉ lệ lỗi sai theo mức energy từ video thật, làm cổng fade H2 riêng trước khi bàn tới nối energy vào hành vi |
| G-128-01 | 12.8 Spatial Body Blocking: không có module body-blocking / kiểm soát sân nào | MAPPING.md B6 MISSING (grep `voronoi\|Voronoi\|pitchControl` trong `engine/src/` = 0); chỉ có mảnh `offball.ts:248` `laneClear` (tia 5 m, half-width 2,5 m, PROVISIONAL) + `pass.ts:270` `computeLeadPoint` + `pass.ts:376` `scorePassTarget`; B14 marking cũng thiếu hệ gán mark target tường minh | Cần sửa | Đo từ video thật số lần cầu thủ dùng thân chắn lane / chắn hướng chuyền (không tranh bóng trực tiếp) trong 1 trận, làm baseline cho 12.8 |

## C. EP01–EP18

### EP01 — Build-up vs High Press

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP01-01 | EP01 bao phủ build-up từ GK, nhưng GK recycle = 0 — build-up không có đầu vào từ GK | MAPPING.md B17: `toGK = 0` — GK recycle chưa có (design d3-gk chưa quyết, deferred); FC27-MECHANISMS-QUEUE.md §2.10: distribution về build-up chỉ cài SAU khi quyết design d3-gk | Chặn | Đếm từ video thật số lần GK phát bóng / chuyền ngắn mở build-up mỗi trận + tỉ lệ từng phương án, làm baseline cho EP01 trước khi bàn tới design d3-gk |
| G-EP01-02 | EP01 bao phủ high press, nhưng press hiện tại là "trong radius là press", chưa có trigger chọn lọc | MAPPING.md B13 REFACTOR: press theo bán kính `15 + pressIntensity × 20` m (`sim.ts:996-1034`); GSR pressDist 38% engine vs 14,8% thật; pressing là pre-positioning (122/141 episode mở ≤ 0,5 s sau khi nhận bóng); L7 đã xếp hàng (FC27 queue) | Cần sửa | Đo pressDist + tỉ lệ episode mở ≤ 0,5 s sau receipt từ video thật trên cùng định nghĩa episode, đối chiếu L7 sau khi chạy |

### EP02 — Positional Attack vs Low Block

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP02-01 | EP02 cần mô hình không gian (space/lane), nhưng B6 Space = MISSING | MAPPING.md B6 MISSING (grep `voronoi\|Voronoi\|pitchControl` = 0); hạt nhân duy nhất là `laneClear` PROVISIONAL (`offball.ts:248`); BRAIN-SUMMARY vòng 4 ATT-01: 8 spatial roles + "laneClear chỉ là gate, chưa phải hệ thống chọn vị trí" — vẫn PROVISIONAL | Chặn | Đo từ video thật số lane chuyền mở / bị bịt theo từng third + tỉ lệ chuyền xuyên lane, làm baseline cho EP02 trước khi bàn tới mô hình không gian |
| G-EP02-02 | EP02 giả định low block giữ shape, nhưng engine chưa đo shape khi đối thủ low block | MAPPING.md B23: shape (width/depth/compactness/rest-defence) chỉ tính ở `analysis-modules/shape-from-positions.js` trên timeline, không phải module engine; `stats-pipeline.ts` L0–L7 có per-phase nhưng không có metric shape theo phase của low block | Cần sửa | Đo width/depth/compactness của đội phòng ngự trong các pha positional attack từ video thật, đối chiếu cùng metric tính từ timeline engine |

### EP03 — Transition & Counterattack

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP03-01 | EP03 cần định nghĩa transition theo sự kiện, nhưng engine chưa có transition recorder | BRAIN-SUMMARY vòng 4 TRN-01/TRN-02 (PROVISIONAL): 0–5 s là counter-press window chính, 5–10 s là extended transition/pressure; "transition kết thúc theo sự kiện, không theo đồng hồ; đo T_regain/T_escape, Kaplan–Meier thay vì chỉ đếm tỉ lệ ở mốc"; MAPPING.md B23: transition reaction vắng trong §29 | Cần sửa | Đo T_regain / T_escape sau mất bóng từ video thật (phân phối, không chỉ tỉ lệ ở mốc 5 s / 10 s) rồi đối chiếu phân phối tương ứng của engine |
| G-EP03-02 | EP03 trùng lặp một phần với L10 game-state nhưng chưa phân biệt "transition" với "game-state modulation" | FC27 queue L10: instruction modulation theo tỉ số + thời gian (file 87 §7), ngưỡng "đủ số bàn + còn bao nhiêu phút" vẫn BLANK; BRAIN-SUMMARY vòng 4 Q5 đã có đáp án đề xuất (dùng cả 5 s và 10 s cho hai khái niệm khác nhau) — vẫn PROVISIONAL, cần ba/Architect chốt | Cần sửa | Đo từ video thật xem đội dẫn bàn đổi tempo/lineHeight/pressIntensity ở mốc tỉ số + phút nào, tách riêng hiệu ứng transition (giây) khỏi hiệu ứng game-state (phút) |

### EP04 — Wing Attack & Defensive Overload

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP04-01 | EP04 giả định cầu thủ cánh đứng đúng cánh, nhưng M1 anchor nhầm cánh 100% đang chờ ba quyết | Bối cảnh đã cho + MEMORY: audit live seed 8: lỗi nhầm cánh hệ thống M1 (Saka, Tzolis, Mazraoui, Shaw sai cánh 100%); vòng sửa riêng M1 đã đề xuất, chờ ba quyết; MAPPING.md §8.4 quy tắc #3: engine dùng bảng ANCHORS cố định theo role — "CHƯA ĐẠT trong engine", M1 là hệ quả | Chặn | Đo từ video thật vị trí x/y trung bình của từng cầu thủ cánh theo phase, đối chiếu anchor hiện tại của engine để xác nhận M1 là lỗi anchor hay lỗi role |
| G-EP04-02 | EP04 bao phủ overload cánh, nhưng engine chưa đo overload theo không gian | MAPPING.md B6 MISSING + B23: không đâu tính numerical superiority / overload (EP48 sau này mới có NU01–NU10, ngoài phạm vi EP01–EP18); B14 marking thiếu hệ gán mark target tường minh | Cần sửa | Đếm từ video thật số pha overload 2v1 / 3v2 ở cánh mỗi trận + kết quả (tạt / cắt vào / mất bóng), làm baseline cho EP04 |

### EP05 — Central Combination & Third-man

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP05-01 | EP05 bao phủ third-man, nhưng engine + analysis + chains đều KHÔNG có third-man | MAPPING.md B23: grep `third-man\|thirdMan\|supportAvailab` trong `engine/src/` + `analysis-modules/` + `chains/` = **0 kết quả** — không đâu tính third-man combinations hay support availability | Chặn | Đếm từ video thật số pha third-man mỗi trận (định nghĩa: A→B, C chạy vào khoảng trống) + tỉ lệ thành công, làm baseline trước khi bàn tới THR-01–04 |
| G-EP05-02 | EP05 mâu thuẫn/trùng lặp với vòng brain 4: THR-04 timing vẫn BLANK, E-1/E-2/E-3 chỉ có đáp án đề xuất PROVISIONAL | BRAIN-SUMMARY vòng 4: THR-01 progressive commitment (ARMED→PRE_RUN→COMMITTED→RELEASED→ABORTED), THR-02 lane opening là cue chính + passer intent là cue xác nhận, THR-03 late runner commit khi link player CONTROL_ESTABLISHED/ACTION_READY, THR-04 timing vẫn BLANK — cần annotation tracking (2 người annotate độc lập, đo Δt_contact/Δt_kick/Δt_release; tập 30 lượt chạy chưa đủ); E-1/E-2/E-3 "ĐÃ CÓ ĐÁP ÁN ĐỀ XUẤT" nhưng tất cả vẫn PROVISIONAL, cần ba/Architect chốt | Cần sửa | Đo Δt_contact / Δt_kick / Δt_release của third-man từ video thật bằng 2 người annotate độc lập, kiểm tra độ đồng thuận trước khi chốt THR-04 |

### EP06 — Direct Play & Aerial Contest

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP06-01 | EP06 bao phủ aerial contest, nhưng aerial chỉ có eval + zone, chưa có số đo đối chiếu video | MAPPING.md B15: `atomic.ts:189` `evalAerial`; corner là aerial-duel zone (`corner.ts:47-49`); B12 header xG `qHeader × 0,22` (`sim.ts:3676`); FC27 queue §2.11: corner header instant-style (skip block check) | Cần sửa | Đo từ video thật tỉ lệ thắng aerial duel theo vị trí (box / giữa sân) + tỉ lệ header thành bàn, đối chiếu evalAerial + xG header của engine |

### EP07 — Defensive Block & Pressing Trap

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP07-01 | EP07 trùng lặp trực tiếp với L7 đã xếp hàng; press hiện tại quá thường + lỏng so với thật | MAPPING.md B13 + FC27 queue L7: press = trong radius là press; GSR pressDist 38% engine vs 14,8% thật; không có contain posture; BRAIN-SUMMARY vòng 3 (PROVISIONAL): pressing tách 2 tầng Preparation + Activation, trigger gate P_press = 0,24A+0,20G+0,18V+0,16T+0,12D+0,10C − λ·ShapeCost (trọng số tuning, KHÔNG phải từ SoccerTrack) | Chặn | Đo pressDist + contain (105 vs episode 141 theo BRAIN-SUMMARY) từ video thật trên cùng định nghĩa, rồi đối chiếu từng thành phần của trigger gate đề xuất trước khi xếp L7 |
| G-EP07-02 | EP07 cần contain là state riêng, nhưng engine chưa có contain state | BRAIN-SUMMARY vòng 3: contain là STATE riêng (goal-side, band 5–15 m), chuyển CONTAIN→PRESS chỉ khi heavy touch / bad orientation / slow / exposed ball / support locked / sideline trap; PRESS→CONTAIN (jockey) khi < 4,5 m mà không có safe challenge; MAPPING.md B13: không có contain posture | Cần sửa | Đo từ video thật thời gian cầu thủ ở trạng thái contain (goal-side, 5–15 m, không lao vào) + tỉ lệ chuyển contain→press theo từng điều kiện kích hoạt nêu trên |

### EP08 — Late-game Tactical Adaptation

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP08-01 | EP08 cần ngưỡng tỉ số + thời gian, nhưng ngưỡng đó vẫn BLANK và instruction hiện cố định cả trận | MAPPING.md B5 REFACTOR: `TeamInstructions` (lineHeight, pressIntensity, tempo, width) cố định cả trận — "không ai đọc tỉ số/thời gian để điều chỉnh", đã xếp L10; FC27 queue L10: ngưỡng "đủ số bàn + còn bao nhiêu phút" vẫn BLANK — đo từ trận thật trước khi cài số cứng; file 87 §7 (luật phase) ghi lý do chuyển phase theo tỉ số + thời gian còn lại, ví dụ 4-0 hiệp hai / 3-0 phút 80 KHÔNG phải ngưỡng cứng | Chặn | Đo từ video thật tempo / lineHeight / pressIntensity của đội dẫn ≥2 bàn sau phút 75 so với trước đó, kiểm tra có điểm gãy đo được không trước khi bàn tới ngưỡng L10 |

### EP09 — Set Pieces & Restart Interaction

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP09-01 | EP09 bao phủ restart, nhưng throw-in đang vọt 59/trận vs cổng [4,12] — lỗi gốc chưa đóng | Bối cảnh đã cho (L5c A/B): throw-in 59 vs [4,12]; MAPPING.md B17/B18 + FC27 queue §2.11: throw-in sửa gốc clearance-flight (L5c đang làm), không vá số; BRAIN-SUMMARY vòng 1 ADR-04: rest-defense constraint cho ném biên (PROVISIONAL) | Chặn | Đo tỉ lệ throw-in dẫn tới clearance-flight ra biên trong engine theo từng nguồn (clearance / interception / first-touch-lost), đối chiếu với video thật trước khi bàn tới rest-defense cho ném biên |
| G-EP09-02 | EP09 bao phủ set piece, nhưng corner header instant-style + FK không GK set + goal-kick kẹt cổng L8 | MAPPING.md B17: FK **CÓ wall** (wall dựng `sim.ts:3516`, check khi bóng qua 9,15 m `sim.ts:2971-2973`) nhưng **không GK set** (`takeFreeKick` không đặt vị trí GK); FC27 queue §2.11: corner header instant-style (skip block check), FK conversion 13,8% bị thổi phồng; bối cảnh đã cho: L8 kẹt cổng suite (goal-kick deadlock) | Cần sửa | Đo conversion FK / corner header từ video thật + vị trí GK lúc đá phạt trong video, đối chiếu FK conversion 13,8% và vị trí GK mặc định của engine |

### EP10 — Offside, Advantage, Fouls & Referee Interaction

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP10-01 | EP10 bao phủ offside, nhưng offside hiện thổi qua RNG 25% và đang vọt 14,33 vs ≤4,5 | Bối cảnh đã cho (L5c A/B): offsides 14,33 vs ≤4,5; FC27 queue L6: offside thổi qua `rng.chance(0.25)` tại `sim.ts:2124` — RNG giấu lỗi run generation; S-06 "việt vị là luật, không phải xác suất (Sakura vi phạm ở sim.ts:2124)"; BRAIN-SUMMARY vòng 4 OFF-01/OFF-02/OFF-03 (PROVISIONAL): passer-side filter, safety margin 1,0 m, chỉ thổi khi offside position + active involvement — sửa mô tả ban đầu "bỏ RNG 25% là thổi 100%" | Chặn | Đếm lại offsides 10 seed sau khi đo run generation (run-delay / run direction) từ video thật, tách lỗi run khỏi lỗi thổi trước khi bàn tới passer-side filter |
| G-EP10-02 | EP10 bao phủ advantage + fouls, nhưng advantage chỉ là comment, tactical foul chưa phải quyết định | MAPPING.md B18 REFACTOR: không có luật lợi thế (chỉ một comment "nominal advantage" ở `sim.ts:1328`); phạm lỗi chiến thuật là quyết định có chủ ý thì CHƯA có (D8 PARKED, FC27 queue §2.18 — chỉ có intent classification sau khi lỗi xảy ra `sim.ts:2074-2095`); handball/DOGSO/SPA ngoài phạm vi; thẻ `pCard = 0,28 × (0,5 + aggression/20)` (`sim.ts:2097-2115`), 10v11 không implement | Cần sửa | Đo từ video thật tỉ lệ phạm lỗi chiến thuật (đối thủ transition nguy hiểm + mình hết người) + số pha advantage được hưởng lợi, làm baseline cho D8 trước khi bàn tới decision phạm lỗi |

### EP11 — Goalkeeper as an Integrated Player Agent

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP11-01 | EP11 coi GK là player agent tích hợp, nhưng GK recycle = 0 và distribution chưa nối vào build-up | MAPPING.md B17 (trùng G-EP01-01 ở góc GK): `toGK = 0`, design d3-gk chưa quyết, deferred; FC27 queue §2.10: distribution về build-up chỉ cài SAU khi quyết design d3-gk; `gkDistributionProb` (`gk.ts:128`) có nhưng không có đầu ra recycle đo được | Chặn | Đếm từ video thật số lần GK nhận bóng lại (recycle) mỗi trận + phương án phân phối sau đó, đối chiếu `toGK = 0` của engine |
| G-EP11-02 | EP11 bao phủ save execution, nhưng save 63,3% đang trượt band dưới và on-target/save lệch từng thành phần | Bối cảnh đã cho (L5c A/B): save 63,3% vs band [63,8%,73,8%]; MAPPING.md B12: on-target ~50% (thật ~33%), save ~87% (thật ~70%) — tích số gần đúng nhưng từng thành phần lệch, cần joint-calibrate accuracy + save cùng lúc (FC27 queue §2.7); B17: `rushing_out`/`punching`/`kicking`/`throwing`/`communication` BLANK, không có clip GK dive | Cần sửa | Đo đồng thời on-target% + save% từ video thật trên cùng định nghĩa shot, rồi đối chiếu từng thành phần (accuracy roll, `gkSaveProb` `gk.ts:83`) thay vì chỉ đối chiếu tích số |

### EP12 — Match-wide Multi-agent Coordination & Concurrency

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP12-01 | EP12 cần coordination + concurrency, nhưng engine không có coordinator tường minh và không có conflict resolver | MAPPING.md B7 MISSING + §8.3: "chưa có coordinator tường minh (một phần của B7 MISSING)"; B3 MISSING (perception); BRAIN-SUMMARY vòng 1 ADR-04: centralized assignment + decentralized execution, 4 intent phòng ngự PRE_POSITION/CONTAIN/PRESS/JOCKEY (PROVISIONAL); MAPPING.md §8.2: tầng interaction còn mỏng | Chặn | Đếm trong 1 trận engine số lần 2+ cầu thủ cùng chọn một intent / một điểm đến mà không có bên nào nhường, đối chiếu với video thật trên cùng định nghĩa xung đột |

### EP13 — Match Rhythm, Decision Timing & Naturalness

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP13-01 | EP13 cần decision timing tự nhiên, nhưng decide đồng loạt mỗi 90 tick (3 s) và đứng yên 28,8% vs thật 7,5% | MAPPING.md B4: `sim.ts:2188` `decide(tick)` mỗi 90 tick (`sim.ts:2179-2181`); bối cảnh đã cho: đứng yên 28,8% vs thật 7,5%; BRAIN-SUMMARY vòng 1 ADR-01 (PROVISIONAL): multi-rate + event-driven (physics 30 Hz, tactical 5–10 Hz, strategic 0,33 Hz, event-triggered); vòng 2 PER-03: clock riêng từng cầu thủ + event-triggered | Chặn | Đo phân phối khoảng đứng yên liên tục (đặc biệt pha dài 18,2 s theo BRAIN-SUMMARY vòng 2) của engine vs video thật, tách starvation decision / perception / intent trước khi bàn tới multi-rate |
| G-EP13-02 | EP13 cần receiver synchronization tự nhiên, nhưng receiver static 20,7% và recvDisp median 5,2 m vs thật 2,3 m | BRAIN-SUMMARY vòng 2/3: recvStatic 20,7%; recvDisp median 5,2 m vs thật 2,3 m (định nghĩa ĐÃ XÁC LẬP: độ dời ròng trong cửa sổ bóng bay, kick→reception); vòng 3 đề xuất phân rã 5,2 m thành 5 thành phần để biết 2,9 m chênh lệch đến từ đâu thay vì giảm tốc mù; vòng 5: lead là kết quả của reachability, không phải đầu vào | Cần sửa | Đo recvDisp theo 5 thành phần đề xuất (intent cũ sau kick / dự đoán điểm rơi / reselection / điều chỉnh cuối / né áp lực) từ log engine, đối chiếu từng thành phần với video thật |

### EP14 — Unified Match Scenario Matrix

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP14-01 | EP14 cần scenario matrix thống nhất, nhưng SCN fixtures chưa có trong engine | MAPPING.md B21 KEEP (ghi chú): "chưa có fixture scenario đặt tên kiểu SCN-001→006 (scenario fixtures đang xếp hàng, chưa đặt tên)"; MAPPING.md §8.5: 6 scenario §20 (3v2 Overload, Third-man Combination, Pressing Trap, Counterattack, Defensive Shifting, Second-ball Contest) trùng 6 fixture SCN-001→006 của Blueprint — cùng tên, cùng mục đích kiểm, nhưng chưa có trong engine | Cần sửa | Đối chiếu từng scenario EP14 (khi có toàn văn) với 6 fixture SCN-001→006, lập bảng scenario nào đã có measure script / A/B tương ứng và scenario nào chưa có gì |

### EP15 — Integrated Full-match Stress Test

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP15-01 | EP15 cần stress test full-match, nhưng determinism mới kiểm 180 s và A/B 3 seed chưa đủ cho thay đổi nhỏ | MAPPING.md B24: test determinism same-seed ĐÃ CÓ (`sim.test.ts:35-42`, 2 run seed 123, deepEqual events + snapshots + score) nhưng chỉ chạy 180 s / 5.400 tick (3 phút), chưa phải full 90 phút; grep `stateHash\|StateHash` = 0; BRAIN-SUMMARY vòng 1: "A/B — 3 seed chưa đủ để kết luận thay đổi nhỏ như save% +0,5pp, cần paired seeds" | Cần sửa | Đo độ lệch event trace / score giữa 2 run cùng seed trên full 90 phút (không chỉ 180 s) và tính khoảng tin cậy của save% trên 3 seed so với 10 seed |

### EP16 — Feature Integration & Traceability

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP16-01 | EP16 cần traceability mọi interaction, nhưng thiếu state hash + interaction sequence | MAPPING.md B24 REFACTOR: grep `stateHash\|StateHash` = 0 — không kiểm được "cùng seed → cùng kết quả" bằng máy ở mức hash; không có interaction sequence (engine chỉ có events, không có đối tượng Interaction); MAPPING.md §8.4 quy tắc #11: "mọi interaction phải có thể replay và truy vết" — CHƯA ĐẠT HẲN; BRAIN-SUMMARY vòng 1: cơ chế QA "Conflict Replay & Ownership Trace" (log từng xung đột) là ý mới, chưa có trong B23/B24, vẫn PROVISIONAL | Cần sửa | Đo xem một event trong log engine hiện tại truy ngược được tới quyết định / intent nào đã sinh ra nó (tỉ lệ event có nguồn truy vết được), đối chiếu với yêu cầu replay của EP16 |

### EP17 — Acceptance Gates cho toàn bộ engine

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP17-01 | EP17 dùng hệ cổng riêng, dễ lẫn với cổng nhà G1/G2/G3 và đang có 5 cổng trượt chưa đóng | MAPPING.md §8.7: cổng G0–G5 của blueprint là gate kỹ thuật nội bộ, KHÁC cổng G1/G2/G3 của nhà (đặc tả/staging/production) — "không thay cổng deploy nhà; khi dùng phải ghi rõ G-blueprint"; bối cảnh đã cho: L5c A/B 3 seed 12 PASS / 5 FAIL (offsides, throw-in, save, mean lead, đứng yên) — vòng đã dừng theo luật, không chạy 10 seed, không export/deploy | Chặn | Đối chiếu từng cổng EP17 (khi có toàn văn) với 5 cổng L5c đang trượt + cổng G1/G2/G3 nhà, lập bảng cổng nào trùng / cổng nào chỉ có ở một bên, trước khi bàn tới việc nhận EP17 làm cổng |

### EP18 — Thứ tự triển khai tích hợp

| ID | Gap | Đối chiếu cụ thể | Mức độ | Đo/kiểm chứng |
|---|---|---|---|---|
| G-EP18-01 | EP18 đề xuất một thứ tự, nhưng thứ tự đó mâu thuẫn với thứ tự đang chạy và với đề xuất của brain (2 lần) — chưa có quyết định của ba | BRAIN-SUMMARY: ChatGPT vòng 1 đề xuất L6 → L8 → intent persistence → L7 → rest-defense → L9 → L10 → full conflict resolver — "KHÁC thứ tự hiện tại (L8 đang chạy, rồi L6, rồi L7) — chưa đổi, để ba quyết"; vòng 5 đề xuất P0 reachability → P1 khóa target TRƯỚC P3 (L8) — "lần thứ hai ChatGPT đề xuất đổi thứ tự so với hàng đợi hiện tại… Chưa đổi gì — để ba quyết"; FC27 queue: thứ tự hiện tại L6 → L7 → L8 → L9 → L10 (sau L5c) | Chặn | Đo lại 5 cổng L5c đang trượt sau khi L8 qua cổng suite, rồi đối chiếu xem cổng nào (offside / throw-in / lead) chặn L6 trước L8 và cổng nào chặn ngược lại, làm bằng chứng cho ba quyết thứ tự |

---

## D. TỔNG HỢP THEO MỨC ĐỘ (đếm từ bảng trên)

- **Chặn: 17** — G-BM-01, G-121-01, G-122-01, G-125-01, G-EP01-01, G-EP02-01, G-EP04-01, G-EP05-01, G-EP07-01, G-EP08-01, G-EP09-01, G-EP10-01, G-EP11-01, G-EP12-01, G-EP13-01, G-EP17-01, G-EP18-01 (đếm bằng grep trên file: 17 dòng `| Chặn |`).
- **Cần sửa: 22** — các gap còn lại trong bảng (trừ Chặn và Khuyến nghị).
- **Khuyến nghị: 0** — không có gap nào ở mức Khuyến nghị trong vòng audit này; mọi gap đều gắn với cổng trượt, module MISSING, hoặc quyết định đang chờ ba.
- **Tổng: 39 gap** (Benchmark 3 + 12.1–12.8 8 + EP01–EP18 28).

## E. 5 GAP NẶNG NHẤT (theo mức độ + tác động tới vòng đang chạy)

1. **G-EP04-01 (Chặn)** — EP04 giả định đúng cánh, M1 nhầm cánh 100% chờ ba quyết; mọi kết luận wing attack / overload cánh đều sai nền cho tới khi M1 được quyết.
2. **G-EP10-01 (Chặn)** — offside RNG 25% (`sim.ts:2124`) + 14,33 vs ≤4,5; S-06 vi phạm; L6 là vòng tiếp theo sau L8.
3. **G-EP13-01 / G-122-01 (Chặn)** — đứng yên 28,8% vs thật 7,5% + L8 kẹt cổng suite (goal-kick deadlock), chưa có A/B nào; 12.2/EP13 không đối chiếu được cho tới khi L8 qua cổng.
4. **G-EP05-01 (Chặn)** — third-man = 0 kết quả trong cả `engine/src/` + `analysis-modules/` + `chains/`; EP05 chưa có gì để đối chiếu ngoài THR-01–04 PROVISIONAL và THR-04 timing BLANK.
5. **G-EP09-01 (Chặn)** — throw-in 59 vs [4,12]; lỗi gốc clearance-flight chưa đóng; EP09 không thể pass khi restart chiếm tỉ trọng này.

## F. GHI CHÚ AUDIT

- Không gap nào trong file này đề xuất sửa code cụ thể; cột "Đo/kiểm chứng" chỉ nêu việc đo/đối chiếu cần làm.
- Trùng lặp có chủ ý: G-EP01-01 và G-EP11-01 cùng chạm `toGK = 0` / d3-gk nhưng ở hai góc khác nhau (EP01: build-up thiếu đầu vào; EP11: GK chưa tích hợp) — giữ cả hai để EP nào cũng có gap riêng, không gộp.
- MAPPING.md đã ghi 2 mâu thuẫn nội bộ file queue cần parent xử lý (không thuộc phạm vi audit này, chỉ nhắc lại): bảng Top-5 của file queue dòng 22 vẫn ghi game-state là L9 trong khi phụ lục lineage ghi L10 (MAPPING.md §4/B5); claim "FK không wall" trong queue §2.11 cũng sai (wall đã có từ L5c, MAPPING.md B17).
- EP19–EP60 (kể cả EP47–EP54 đầy đủ ở đoạn mới) ngoài phạm vi task này — không audit ở đây.
