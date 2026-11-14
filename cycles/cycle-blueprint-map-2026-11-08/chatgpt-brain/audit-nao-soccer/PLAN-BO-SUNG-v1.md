# PLAN BỔ SUNG v1 — Từ audit Não Soccer EP01–EP54 + EP55–EP60

- Ngày: 2026-11-08. Cơ sở: `AUDIT-EP-GAPS.md` (83 gap sau khử trùng: 22 Chặn / 46 Cần sửa / 15 Khuyến nghị, từ 111 gap thô của 3 auditor).
- Trạng thái: **BẢN NHÁP v1 — chờ QC độc lập rà soát rồi mới thành v2 (final). Mọi kết luận EP là PROVISIONAL.**
- Phạm vi plan: chỉ xếp việc + thứ tự + cổng. KHÔNG sửa code, KHÔNG chạy suite/A/B, KHÔNG commit/deploy trong vòng này.

## 0. Nguyên tắc plan (bắt buộc, vi phạm là dừng vòng)

1. **Luật vòng lặp nhà:** mỗi vòng = đo thật → nêu cơ chế → sửa nháp + QC độc lập → triển khai → A/B trên seed cố định → đo lại 10 seed → KEEP hoặc REVERT. Một cơ chế một vòng. Cổng cứng trượt thì dừng + chẩn đoán, không deploy.
2. **Không mở vòng triển khai mới khi L8 còn kẹt cổng suite** — trừ việc đo và việc thiết kế không chạm locomotion (xem §2: phân loại độc lập/phụ thuộc hướng L8).
3. **Tương thích mọi hướng L8:** plan KHÔNG tự quyết hướng sửa L8 (a slow-to-turn coupling / b pivot cự ly gần / c tăng TURN_MAX/TURN_K / d park L8 lấy L6 trước — đang chờ ba, quyết định D-1). Mọi vòng phụ thuộc hướng L8 đều ghi rõ "chờ D-1" và chỉ làm phần độc lập hướng trước.
4. **Toàn văn trước thiết kế:** EP nào chỉ có tên/khung thì không viết yêu cầu triển khai — chỉ xếp vòng đo + vòng lấy toàn văn (A-01). Thiết kế mù trên khung là lỗi.
5. **Quyết định của ba là cổng, không phải việc nền:** 8 quyết định D-1–D-8 (AUDIT §7) là cổng mở vòng; không vòng nào được "giả định ba sẽ chốt theo hướng X" để chạy trước.
6. **Một chủ một slot:** EP trùng nhau (EP21/EP55, EP44/SP10, EP54/ADR-03/§10, EP17/EP27/EP60) phải chốt owner trước khi xếp vòng — không hai vòng cùng làm một slot.
7. **Số đo trước, số cài sau:** mọi hằng số/threshold mới (ngưỡng L10, FOV, scan interval, trigger weights, SZ/NU/DL/TI/RE/SB/FT/IG) phải có phương pháp đo + baseline thật trước khi cài; số placeholder của blueprint (§9–§13) không cài mù.

## 1. Phase 0 — Lấy toàn văn EP về disk + re-audit hẹp (tiền đề của mọi thiết kế EP)

| Bước | Việc | Ghi chú |
|---|---|---|
| P0-1 | Lấy toàn văn EP01–EP60 từ 2 đoạn ChatGPT ("Não Soccer" cũ `6aefccb8…` đã đầy; "Não Soccer (1)" mới `6af00827…` đang chạy) về disk, nguyên văn, chia file theo EP | **Việc này cần parent + browser task — coordinator/subagent không có browser.** Không lấy được toàn văn thì A-01 vẫn Chặn và mọi vòng thiết kế EP37–EP54 đều không mở được. Ưu tiên lấy EP37–EP46 trước (nhóm chỉ có tên), rồi EP47–EP54 (có khung nhưng chưa có số), rồi EP01–EP36 |
| P0-2 | Re-audit hẹp từng EP theo toàn văn: đối chiếu lại gap của EP đó, ghi KHỚP / SỬA / HỦY theo từng gap; EP nào toàn văn mâu thuẫn với khung thì gap cũ hết hiệu lực | Mỗi EP re-audit xong mới được xếp vòng triển khai. File re-audit lưu cùng thư mục audit, tên `RE-AUDIT-EP<nn>.md` |
| P0-3 | Lập bảng owner cho các slot trùng (EP21/EP55, EP44/SP10, EP54/ADR-03/§10, EP17/EP27/EP60, EP33/EP15/EP27/EP51, EP37–EP46 × EP01–EP17) | Bảng owner là cổng mở vòng thiết kế của các EP liên quan (C-03, C-05, C-10, C-11, A-17) |

## 2. Phase 1 — Đo (backlog đo, làm trước mọi vòng triển khai)

Chia 2 loại: **Đ (độc lập hướng L8 — làm ngay)** và **P (phụ thuộc hướng L8 — làm sau D-1)**. Mỗi mục đo ghi: gap gốc, đầu ra, cổng nào dùng nó.

| Mã | Mục đo | Gap | Loại | Đầu ra |
|---|---|---|---|---|
| M-01 | 7 mục đo vòng 5: breakdown lead theo độ dài chuyền; NOT_REACHED theo runSpeed × d_short; t_start − t_kick; lane ngắn mở tại kick; reselection log; counterfactual classification (LEAD_TOO_FAR / LATE_START / WRONG_SPEED / MULTIPLE / UNREACHABLE_EVEN_WITH_SPRINT); định nghĩa lead (mục 7 ĐÃ TRẢ LỜI: từ receiver lúc kick tới flight target) | A-06, B-18, B-43 | Đ | Bảng breakdown + phân loại NOT_REACHED — tiền đề EP31, EP37/RCH-01, B7 |
| M-02 | Re-QC số GSR từ dữ liệu SoccerTrack thô: stand thật 7,5%, pressDist thật 14,8%, recvDisp median thật 2,3 m — ghi chuỗi truy vết số → file thô | A-15, B-23 | Đ | 3 số có nguồn đo truy vết được — tiền đề fm3 (A-15) và mọi cổng hiệu chuẩn |
| M-03 | Phương pháp đo scan: hướng đầu/hướng thân suy từ tracking, hoặc ghi BLANK nếu không đo được; đo False Awareness Rate trên timeline thật | B-03 (phần scan), §6 EP56 | Đ | Phương pháp đo scan + baseline False Awareness Rate — tiền đề EP56/B3 |
| M-04 | Đường cong mệt mỏi thật H1/H2: tốc độ sprint, pressEpisodes H1 vs H2, error rate theo energy | A-09, B-05 | Đ | Đường cong + cổng fade H2 riêng — tiền đề quyết D-5 (scalar vs tích lũy) |
| M-05 | Quãng phanh thật (từ 4,5 m/s về dừng) + phân phối turn 0,5 s theo band tốc độ | B-39 | P | Neo cho TURN_MAX/TURN_K/ABRAKE — chỉ đo sau D-1 (tránh đo rồi phải đo lại theo hướng khác) |
| M-06 | Quỹ đạo bóng thật: 1 chuyền 20 m, 1 sút 25 m, 1 tạt — thời gian bay + điểm rơi vs `tFlight` phẳng; Magnus/drag tạt vs chuyền ngắn | B-35, B-36, B-37 | Đ | Chênh lệch quỹ đạo — tiền đề EP32; chạy `simulateShot` trên 1 quả sút mẫu so với `resolveShotFlight` (chỉ đo, chưa đổi code) |
| M-07 | Third-man annotation: 2 người annotate độc lập, Δt_contact/Δt_kick/Δt_release, độ đồng thuận; đếm số pha third-man/trận + tỉ lệ thành công | A-14, B-11 | Đ | Baseline third-man + phương pháp annotation — tiền đề EP05/EP46, THR-04 |
| M-08 | Pattern thay người thật: phút thay, energy lúc thay, thay theo tỉ số | A-08 | Đ | Baseline thay người — tiền đề thiết kế bench/squad (EP52) |
| M-09 | Overload theo khả năng tiếp cận (arrival time) từ video thật, không đếm đầu người; tần suất overload cục bộ (hiện BLANK) | A-07, B-44 | Đ | Định nghĩa đo overload — tiền đề EP48/EP47 |
| M-10 | Press/contain thật: pressDist + contain (goal-side 5–15 m) + tỉ lệ chuyển contain→press theo từng điều kiện kích hoạt + tỉ lệ tackle 3 kết cục + regain từ bóng lỏng | B-13, B-14 | Đ | Baseline trigger gate + contain — tiền đề L7/EP07/EP39 |
| M-11 | Restart thật: thời gian mỗi loại restart + interruption; throw-in/trận + conversion corner/FK + vị trí GK lúc đá phạt | A-13, B-15 | Đ | Baseline restart — tiền đề EP09/EP42/EP51 |
| M-12 | Shot/save joint: on-target% + save% + rebound-second-ball theo từng loại sút, từ video thật | B-17 | Đ | Baseline joint-calibration — tiền đề EP38/EP40 (§2.7) |
| M-13 | Role: consistency của role theo phase + role familiarity từ FM (vị trí tự nhiên vs vị trí xếp) | B-46 | Đ | Baseline role — tiền đề EP50/EP22 |
| M-14 | Đối thủ thật đổi pressing/line theo tỉ số; tempo/lineHeight/pressIntensity của đội dẫn ≥2 bàn sau phút 75 | A-21, B-27, B-38 | Đ | Điểm gãy đo được (nếu có) — tiền đề L10/EP08/EP33/EP23 |
| M-15 | Aerial duel + header: tỉ lệ thắng theo vị trí + tỉ lệ header thành bàn | B-12 | Đ | Baseline aerial — tiền đề EP06 |
| M-16 | Kiểm tra 7 số đếm `analytics.ts` vs `stats-pipeline.ts` trên cùng một A/B run (khớp nhau không); định nghĩa "causality" bằng link event cha → con trên timeline thật | B-25 (phần EP55) | Đ | Bảng khớp/lệch từng thống kê — tiền đề EP55 (B-50/B-51) |
| M-17 | Đứng yên: phân phối khoảng đứng yên liên tục engine vs thật, tách starvation decision / perception / intent | A-12 | P | Phân rã starvation — chỉ có nghĩa sau khi L8 qua cổng (stand hiện nhiễm deadlock) |

## 3. Phase 2 — Quyết định của ba (cổng mở vòng, không phải việc nền)

| Mã | Quyết định | Mở vòng nào | Nếu chưa quyết thì làm được gì |
|---|---|---|---|
| D-1 | Hướng sửa L8: (a)/(b)/(c)/(d) park lấy L6 trước | R-L8 (khóa), R-LOCO (EP34/EP36), R-RESOLVER (EP31, phần arrival), R-PRESS (phần A/B) | Chỉ làm phần độc lập hướng: đo M-01–M-04, M-06–M-16; thiết kế R-HARNESS, R-ANALYTICS |
| D-2 | M1 anchor: mở vòng sửa riêng? | R-M1, R-WING (EP04/SP05), R-LINE (EP49) | Đo M-02/M-09; không viết yêu cầu wing/line-geometry |
| D-3 | Thứ tự: L6 trước L8 / P0 reachability trước L8 / giữ L8 → L6 → L7 | Thứ tự R-L6 vs R-L8 vs R-REACH | Giữ nguyên hàng đợi hiện tại (L8 → L6 → L7) cho tới khi ba quyết; không xếp vòng mới đè lên |
| D-4 | EP58 "learning" là gì (adaptation / memory / neural-loại) | R-MEMORY (EP58) | Không xếp EP58; EP46-SP08 cũng treo theo (chồng EP58) |
| D-5 | EP53: giữ energy scalar + nối thêm hành vi, hay thay mô hình tích lũy trạng thái | R-FATIGUE (EP53/B22) | Chỉ làm B-05 (nối energy vào press + lỗi trên scalar hiện tại — đã xếp §2.12); không thiết kế lại B22 |
| D-6 | EP48 scope: còn "Defensive" không | R-SPACE (EP48) | Đo M-09; không thiết kế NU01–NU10 |
| D-7 | Tách 3 bucket L11+ thành PERCEPTION / UTILITY-DECISION / BACKTEST-HARNESS để đánh số | R-PERCEPTION, R-UTILITY, R-HARNESS (đánh số vòng) | Làm việc dưới tên làm việc chưa đánh số; không tự đánh số L11/L12/L13 |
| D-8 | Thiết kế bench/squad model cho EP52: có làm không, khi nào | R-SUBS (EP52) | Chỉ đo M-08; không xếp vòng EP52 |

## 4. Phase 3 — Vòng triển khai theo thứ tự ưu tiên

Mỗi vòng: nháp → QC độc lập → A/B seed cố định (3 seed, rồi 10 seed nếu pass) → pass mới commit/deploy; fail thì dừng + chẩn đoán, không deploy. Vòng nào có tiền đề Chặn chưa gỡ thì không mở.

| Mã vòng | Tên vòng | Gap xử lý | Tiền đề (phải xong trước) | Ghi chú L8 |
|---|---|---|---|---|
| R-HARNESS | Backtest harness + replay hash + determinism 90' (B20/B24/EP59/EP43/EP16/EP15) | B-01, B-20, B-21, B-29, B-41, B-15*; A-17 (phần bảng cổng) | P0-2 (re-audit EP43/EP59), M-16 | Độc lập hướng L8 — làm đầu tiên vì mọi vòng sau dùng nó |
| R-ANALYTICS | Analytics §29 + EP55 causality (B23/EP21/EP55) | B-25, B-50, B-51, C-05 | P0-2, M-16, bảng owner EP21/EP55 | Độc lập hướng L8; giữ nguyên file 66 |
| R-M1 | Sửa anchor nhầm cánh M1 (vòng riêng đã đề xuất) | A-02 | D-2 | Độc lập hướng L8; mở vòng theo quyết ba |
| R-L6 | Offside deterministic + passer-side filter + lane quality (B6/B7-đo) | A-03, B-45 (phần L6), A-20 (phần lane) | D-3 (thứ tự), M-01 (phần run generation), P0-2 (EP49) | Độc lập hướng L8 ở thiết kế; A/B sau khi L8 qua cổng hoặc theo D-3 |
| R-REACH | Reachability-constrained targeting + khóa target sau kick + counterfactual classification (P0/P1/P4 vòng 5) | A-06 (phần đo), B-18, B-43 (phần EP37), A-14 (phần đo) | M-01, M-07, P0-2 (EP37) | Thiết kế độc lập hướng; hiệu chuẩn (accel curve) chờ D-1 |
| R-L8 | Khóa hướng L8 + implement v9 + re-QC + A/B | A-04, A-12, B-39 | D-1 | Chính là vòng đang kẹt — plan này không mở lại, chỉ chờ D-1 |
| R-LOCO | Locomotion EP34 + dribbling EP36 (sau L8) | A-04 (phần EP34), B-39, B-40 | D-1 + R-L8 pass (suite xanh + A/B baseline) | Phụ thuộc hoàn toàn D-1 |
| R-PRESS | L7 pressing gate + contain state + loose-ball resolver (EP07/EP39) | B-07, B-13, B-14, B-10 | M-10, P0-2 (EP39), D-1 (phần A/B) | Thiết kế độc lập hướng; A/B sau R-L8 |
| R-RESOLVER | Conflict resolver B7: chọn 1 trong 3 hình thức (EP54 graph / ADR-03 reservation+auction / central resolver) + arrival contest rules | A-10, A-18, A-06 (phần thiết kế) | M-01, bảng owner (P0-3), D-1 (phần arrival) | Không cài hai resolver song song |
| R-PERCEPTION | Perception B3 + EP56 scanning (PER-01–04) | B-03 (phần đo), §6 EP56, A-12 (phần perception) | M-03, D-7 (đánh số), P0-2 (EP56) | Thiết kế sau khi có phương pháp đo scan; không cài số mù |
| R-UTILITY | Utility decision liên-option (B4/12.1) + EP37 (sau R-REACH) | A-22, B-31 | R-L8 + R-L6 + R-PRESS xong (rủi ro cao nhất, làm sau) | Vòng rủi ro cao nhất — để sau L8/L6/L7 |
| R-SPACE | Spatial control EP47 + numerical superiority EP48 (sau B6) | A-07, B-44, B-43 (phần SP), A-20 | M-09, D-6, R-L6 (lane) | Không đếm đầu người — đo bằng arrival time |
| R-LINE | Defensive line EP49 + offside geometry | B-45 | D-2 (M1) + R-L6 pass | Hoãn tới sau M1 và L6 A/B |
| R-ROLES | Tactical identity EP50 + role familiarity (sau L9/L10) | B-46 | M-13, R-L9 + R-L10 (xếp hàng sẵn, chưa làm) | Xếp sau L9/L10, không chen ngang |
| R-FATIGUE | Fatigue EP53 + nối energy vào press/lỗi (B22/§2.12) | A-09, B-05 | M-04, D-5 | Phần nối trên scalar hiện tại làm được trước D-5; phần thay mô hình chờ D-5 |
| R-SUBS | Bench/squad model + EP52 thay người | A-08 | M-08, D-8 | Không xếp khi chưa có thiết kế bench được ba duyệt |
| R-MEMORY | Team memory EP58 + EP46-SP08 (sau khi định nghĩa learning) | A-11 | D-4, P0-2 (EP58) | Dạng neural bị loại theo luật nhà |
| R-GAMESTATE | L10 game-state machine 2 lớp + EP08/EP23/EP33/EP57 (phần adaptation) | A-21, B-27, B-38, B-46 (phần L10) | M-14, D-3 | Ngưỡng đo trước khi cài số cứng; không dùng ví dụ 4-0/3-0 làm ngưỡng |
| R-SCHEDULER | Event scheduler tập trung EP30 + lifecycle event | A-05, B-32, C-10 | P0-2 (EP30), R-HARNESS (determinism) | Không áp mù — vẽ lifecycle đè lên 4 điểm hiện tại trước |
| R-PHYSICS | Ball physics EP32: nối tốc độ phẳng với vật lý bay + stepBall theo action | B-35, B-36, B-37 | M-06, P0-2 (EP32) | Không mượn công thức EA (BLANK); `simulateShot` chỉ nối sau khi đo chênh lệch |
| R-ORIENT | Body orientation + foot selection EP35 (module mới có state mới) | B-03 | M-03 (phần góc nhận), P0-2 (EP35) | State mới — thiết kế sau khi đo góc nhận + chân thuận |
| R-GATES | Gộp cổng acceptance EP17/EP27/EP60 thành một bảng (không thêm cổng mới) | A-17 | P0-3 (bảng owner), R-HARNESS | Chỉ lập bảng + ghi rõ "G-blueprint" vs cổng nhà G1/G2/G3 |

\* B-15 (EP26) không xếp vòng riêng — xử lý trong P0-2 (re-audit EP26 đối chiếu §8.2–8.4).

## 5. Bảng ánh xạ gap → vòng (tra nhanh)

| Gap | Vòng | Gap | Vòng |
|---|---|---|---|
| A-01 | P0-1/P0-2 | B-29 | R-HARNESS |
| A-02 | R-M1 | B-30 | P0-2 |
| A-03 | R-L6 | B-31 | R-UTILITY (phần đo: M-01) |
| A-04 | R-L8 + R-LOCO | B-32 | R-SCHEDULER |
| A-05 | R-SCHEDULER | B-33, B-34 | R-RESOLVER (phần EP31, sau M-01) |
| A-06 | R-REACH + R-RESOLVER | B-35, B-36, B-37 | R-PHYSICS |
| A-07 | R-SPACE | B-38 | R-GAMESTATE |
| A-08 | R-SUBS | B-39, B-40 | R-LOCO |
| A-09 | R-FATIGUE | B-41 | R-HARNESS |
| A-10 | R-RESOLVER | B-42 | R-PRESS (phần contract: P0-3) |
| A-11 | R-MEMORY | B-43 | R-SPACE + R-REACH |
| A-12 | R-L8 + R-PERCEPTION | B-44 | R-SPACE |
| A-13 | L5c/§3 (đang mở) + R-PRESS (phần rest-defense) | B-45 | R-LINE |
| A-14 | R-REACH (phần đo M-07) | B-46 | R-ROLES |
| A-15 | M-02 + P0-2 (fm3) | C-01 | R-GAMESTATE (phần EP45) |
| A-16 | D-3 (ba quyết thứ tự) | C-02 | R-GAMESTATE (phần EP51) |
| A-17 | R-GATES | C-03 | P0-3 (bảng owner) |
| A-18 | R-RESOLVER | C-04 | R-ANALYTICS (phần ghi chú) |
| A-19 | d3-gk (đang mở) + R-L6 (phần distribution) | C-05 | P0-3 (bảng owner) |
| A-20 | R-L6 (phần lane) + R-SPACE | C-06 | R-ROLES (phần familiarity) |
| A-21 | R-GAMESTATE | C-07 | R-GAMESTATE (phần baseline) |
| A-22 | R-UTILITY | C-08 | P0-2 (EP24) |
| B-01 | R-HARNESS | C-09 | P0-2 (EP28) |
| B-02 | R-SCHEDULER (phần contract) | C-10 | R-SCHEDULER (phần ADR-01) |
| B-03 | R-ORIENT | C-11 | P0-3 (bảng owner) |
| B-04 | R-LOCO (phần đo M-05) | C-12, C-13 | R-SPACE (phần định nghĩa đo) |
| B-05 | R-FATIGUE | C-14 | P0-3 (đồ thị phụ thuộc) |
| B-06 | R-SPACE (phần 12.8) | C-15 | Bảng xếp hàng (gắn EP ↔ cổng FAIL) |
| B-07 | R-PRESS | | |
| B-08 | R-SPACE (phần shape) | | |
| B-09 | R-GAMESTATE (phần transition) | | |
| B-10 | R-PRESS (phần overload cánh) | | |
| B-11 | R-REACH (phần annotation M-07) | | |
| B-12 | R-PHYSICS (phần aerial) | | |
| B-13, B-14 | R-PRESS | | |
| B-15 | R-LINE (phần set piece) | | |
| B-16 | R-GAMESTATE (phần D8) | | |
| B-17 | R-PRESS (phần joint-calibrate §2.7) | | |
| B-18 | R-REACH | | |
| B-19 | R-HARNESS (phần SCN) | | |
| B-20 | R-HARNESS | | |
| B-21 | R-HARNESS | | |
| B-22 | R-HARNESS (phần hiệu chuẩn) | | |
| B-23 | M-02 | | |
| B-24 | R-ANALYTICS (phần benchmark) | | |
| B-25 | R-ANALYTICS | | |
| B-26 | R-ROLES (phần attribute) | | |
| B-27 | R-GAMESTATE | | |
| B-28 | R-SCHEDULER (phần contract) | | |

## 6. Cổng dừng / điều kiện dừng plan

- Dừng toàn plan bổ sung khi: ba quyết dừng / ba đổi thứ tự làm vô hiệu Phase 3 / "Não Soccer (1)" ra EP mới mâu thuẫn với audit này (khi đó re-audit hẹp EP mới trước khi chạy tiếp, không chạy mù).
- Dừng từng vòng khi: cổng cứng A/B trượt (dừng + chẩn đoán, không deploy, không tự revert nếu chưa có lệnh — theo luật vòng L5c/L4); tiền đề Chặn của vòng chưa gỡ; toàn văn EP của vòng mâu thuẫn với khung đã audit (re-audit trước).
- Plan này hết hiệu lực ở mức khung khi P0-1 xong (toàn văn về) — khi đó re-audit hẹp từng EP và cập nhật plan lên v3 (không dùng v2 làm yêu cầu triển khai cho EP chưa re-audit).

## 7. Việc cần parent / browser (plan v1 không tự làm được)

1. **P0-1 lấy toàn văn EP01–EP60** — cần browser task (coordinator không có browser). Đây là việc chặn nhiều nhất (A-01).
2. **8 quyết định D-1–D-8** — cần ba quyết (qua parent báo cáo).
3. **Lấy EP mới từ "Não Soccer (1)"** khi ChatGPT bổ sung tiếp (EP55 đã ra? cron `chatgpt-brain-watch-30m` đang theo dõi) — mỗi EP mới về thì audit hẹp + bổ sung plan, không tự động xếp vòng.
