# Audit vòng C — Não Soccer EP37–EP54 + lộ trình EP55–EP60 (scratch-gaps-C)

- Ngày audit: 2026-11-08. Auditor: subagent audit (vòng C). Trạng thái: **PROVISIONAL toàn bộ — không ghi green_bug_free / Done.**
- Phạm vi: audit trên disk, KHÔNG dùng browser, KHÔNG sửa code, KHÔNG chạy suite.
- Nguồn đọc bắt buộc (đã đọc hết):
  - `chatgpt-brain/nao-soccer-EP-catalog.md` (danh mục + khung mục EP)
  - `MAPPING.md` (24 module B01–B24: KEEP 5 / REFACTOR 15 / MISSING 4 — B3 Perception, B6 Space, B7 Conflict Resolution, B20 Backtest)
  - `FC27-MECHANISMS-QUEUE.md` (hàng đợi L6/L7/L8/L9/L10; 14 chân lý S-01–S-14)
  - `chatgpt-brain/BRAIN-SUMMARY.md` (5 vòng brain đã xong, tất cả PROVISIONAL)
- Bối cảnh engine (lấy như đã cho, không kiểm chứng lại): L5c A/B 3 seed 12 PASS / 5 FAIL
  (offsides 14,33; throw-in 59; save 63,3%; mean lead 6,31 m; đứng yên 28,8% vs thật 7,5%).
  L8 accel ramp KẸT cổng suite (goal-kick deadlock), chưa chạy A/B. M1 anchor nhầm cánh 100% đang chờ ba quyết.
- Grep bổ sung trên disk (chỉ đọc, không chạy suite — `~/workspace/SoccerAnalystAI/engine/src/`):
  `overload|superiority` = 0 hit; `third-man|thirdMan` = 0 hit; `stateHash` = 0 hit;
  `substitution` chỉ là tên event `types.ts:144`, không nơi nào emit; press block
  `sim.ts:996-1034` không đọc `energy`; `sentOff` chỉ ghi nhận (`sim.ts:241`:
  "10v11 dismissal is not implemented", trận tiếp tục 11v11).

## GIỚI HẠN AUDIT (đọc trước khi dùng gap list)

- **L-1 — Khung, không phải toàn văn.** File catalog ghi rõ: đây là danh mục + khung mục
  trích từ browser, KHÔNG phải toàn văn từng EP; toàn văn nằm trong 2 đoạn ChatGPT
  (đoạn cũ `6aefccb8…`, đoạn mới `6af00827…`), không có trên disk. Mọi kết luận EP dưới đây
  là PROVISIONAL ở mức khung/tên.
- **L-2 — EP37–EP46 chỉ có TÊN trong catalog** (trừ EP45 có khung 45.1–45.14 + 6 kiểu nhịp,
  EP46 có SP01–SP10 + bảng WP50–WP54/SP51–SP53). Audit 10 EP này chỉ đối chiếu được ở mức
  tên → module engine đã biết; KHÔNG thể xác minh nội dung, số, hay công thức của EP.
- **L-3 — EP47–EP54 có khung mục** (bảng SZ01–SZ10 / NU01–NU10 / DL01–DL10 / TI01–TI09 /
  RE01–RE08 / SB01–SB07 / FT01–FT08 / IG01–IG08 + mục 47.x–54.x) nhưng KHÔNG có toàn văn
  số/tham số/công thức. Gap nào ghi "EP đề xuất X" thì X chỉ là suy ra từ tên khung mục,
  phải đối chiếu lại toàn văn trước khi dùng làm yêu cầu.
- **L-4 — EP55–EP60 chỉ có 1 dòng mô tả lộ trình** trong bảng đoạn mới (riêng EP55 có thêm
  1 câu giải thích). Audit lộ trình này là đối chiếu định hướng, không phải đối chiếu nội dung.
- **L-5 — Số dòng code trích trong file này** lấy từ MAPPING.md / QUEUE.md / grep ngày audit;
  working tree có thể đã đổi sau L8 (MAPPING.md đã cảnh báo md5 `sim.ts`/`pass.ts` đổi so với L5c).
  Trước khi dùng gap làm yêu cầu triển khai, re-grep lại dòng tương ứng.

## Định nghĩa mức độ

- **Chặn** — EP không thể lấy (kể cả PROVISIONAL) nếu chưa quyết/xử lý: mâu thuẫn số đo thực,
  mâu thuẫn luật nhà, hoặc EP giả định một module/cơ chế engine hoàn toàn không có.
- **Cần sửa** — Gap thật, EP chỉ dùng được sau khi đo/bổ sung/chốt ranh giới; lấy nguyên xi sẽ
  lệch hoặc trùng lặp.
- **Khuyến nghị** — Thiếu bằng chứng đo, trùng lặp nhẹ, hoặc cần làm rõ tên/phạm vi trước khi xếp hàng.

## Tổng số gap

- **Tổng: 36 gap — Chặn 7 / Cần sửa 21 / Khuyến nghị 8.**
- Phân bổ: EP37–EP46: 12 gap · EP47–EP54: 14 gap · EP55–EP60: 8 gap · Xuyên EP: 2 gap.

---

## A. EP37–EP46 (chỉ có tên — xem L-2)

### G-01 — [Chặn] EP37–EP46 không có nội dung để audit — mọi gap nhóm A chỉ là mapping tên → module
- EP nguồn: EP37, EP38, EP39, EP40, EP41, EP42, EP43, EP44, EP45, EP46.
- Đối chiếu: catalog chỉ liệt kê tên 10 EP này (EP45/EP46 có thêm khung mục, xem G-10/G-11);
  không có thân 37.x–44.x, không số, không công thức — không thể xác minh EP nói gì khác
  với B9/B10/B12/B13/B15/B17/B18/B24 đã mapping, hay EP chỉ đổi tên lại module đã có.
- Gợi ý đo/kiểm chứng: lấy toàn văn EP37–EP46 từ 2 đoạn ChatGPT về disk rồi audit lại nhóm A trước khi xếp hàng bất kỳ EP nào trong nhóm.

### G-02 — [Cần sửa] EP37 Passing Intelligence & Receiver Synchronization — trùng/chồng RCH-01 (vòng 5), chưa rõ ai là chuẩn
- EP nguồn: EP37.
- Đối chiếu: vòng 5 chốt PROVISIONAL RCH-01 — lead là KẾT QUẢ của reachability constraint,
  không phải đầu vào; hàm lead hiện dùng v_max từ t=0 nên overestimate trong flight ngắn
  (BRAIN-SUMMARY.md, vòng 5); thứ tự P0 reachability → P1 khóa target TRƯỚC P3 (L8).
  Nếu EP37 đề xuất tuning lead/điểm rơi mà không qua reachability thì mâu thuẫn RCH-01.
  Nền đã có: `pass.ts:403` receiverReadiness, `pass.ts:270` computeLeadPoint, `pass.ts:376`
  scorePassTarget (MAPPING.md B9/B10); thiếu: body-orientation state
  ("the sim has no body-orientation state, so facing is NOT modelled", `pass.ts:403-406`),
  không phân biệt nhận trước/sau/ngang hông, không head-scan trước khi nhận
  (`timeline-export.ts:33`).
- Gợi ý đo/kiểm chứng: đối chiếu toàn văn EP37 với RCH-01 + đo 7 mục vòng 5 (breakdown lead
  theo độ dài chuyền; breakdown NOT_REACHED theo runSpeed × d_short; t_start − t_kick) rồi mới chốt EP37.

### G-03 — [Cần sửa] EP38 Shooting, Finishing & Rebound Intelligence — thành phần lệch dù tích số gần đúng
- EP nguồn: EP38.
- Đối chiếu: B12 (MAPPING.md) — on-target ~50% (thật ~33%), save ~87% (thật ~70%), tích số
  gần đúng nhưng từng thành phần lệch; đã xếp hàng joint-calibrate accuracy + save cùng lúc
  (queue §2.7); xG 4 thang box 0,045 / long 0,10 / FK 0,10 / header 0,22
  (`sim.ts:2289,2333,3507,3676`). Rebound: GK parry → rebound/corner đã có (B17) nhưng
  parry tạo second ball CÓ CHỦ Ý chưa có (queue §2.10, toGK = 0).
- Gợi ý đo/kiểm chứng: đo on-target/save/rebound-second-ball từ video thật theo từng loại sút
  rồi mới đối chiếu EP38; không lấy pGoal EA (BLANK).

### G-04 — [Cần sửa] EP39 Defensive Engagement, Tackle & Ball Recovery — thiếu kết cục thứ ba + bóng lỏng
- EP nguồn: EP39.
- Đối chiếu: B15 — tackle chỉ 2 kết cục thắng/thua (`atomic.ts:182` evalTackle), thiếu
  "giữ bóng nhưng mất thăng bằng" (queue §2.9, đã xếp hàng); B13 — press = trong radius là
  press, GSR pressDist 38% engine vs 14,8% thật; vòng 3 (PRS) — BallControlState tách khỏi
  sở hữu + Loose Ball Contest Resolver 2 tầng chưa có trong engine, bóng lỏng 39% là thiếu
  sót cấp kiến trúc (BRAIN-SUMMARY.md, vòng 3).
- Gợi ý đo/kiểm chứng: đo tỉ lệ tackle 3 kết cục + tỉ lệ regain từ bóng lỏng (FORCED_PASS /
  LOOSE_BALL_RECOVERY) từ video thật trước khi lấy EP39.

### G-05 — [Cần sửa] EP40 Goalkeeper Decision, Positioning & Save Execution — save 63,3% FAIL + GK recycle = 0
- EP nguồn: EP40.
- Đối chiếu: L5c A/B save 63,3% (FAIL, sát biên dưới cổng 63,8%); B17 — `toGK = 0`, GK recycle
  chưa có (design d3-gk chưa quyết, deferred); FK có wall nhưng KHÔNG có GK set
  (`takeFreeKick` không đặt vị trí GK, MAPPING.md B17); GK energy KHÔNG feed saves
  (`sim.ts:1052-1053` comment: "GK energy does not feed saves (gkSaveProb uses handling/reach,
  not energy)"); không có clip GK dive (timeline-export.ts:557).
- Gợi ý đo/kiểm chứng: đo save% theo loại sút + vị trí GK lúc sút từ video thật, và chốt design
  d3-gk trước khi EP40 đặt yêu cầu distribution/positioning.

### G-06 — [Cần sửa] EP41 Match Officials, Foul, Advantage & Rule Enforcement — việt vị RNG + không luật lợi thế + 10v11 chưa có
- EP nguồn: EP41.
- Đối chiếu: B18 — việt vị thổi qua `rng.chance(0.25)` (queue L6, `sim.ts:2124`), vi phạm S-06
  "việt vị là luật, không phải xác suất"; không có luật lợi thế (chỉ comment "nominal advantage"
  `sim.ts:1328`); phạm lỗi chiến thuật là quyết định có chủ ý CHƯA có (D8 PARKED, queue §2.18);
  thẻ vàng thứ 2 → đỏ chỉ ghi nhận, 10v11 không implement (`sim.ts:241`, `sim.ts:2106-2117`).
  Vòng 4 OFF-03 đã sửa hướng: chỉ thổi khi offside position + active involvement
  (interferesWithPlay / interferesWithOpponent / gainsAdvantage) — EP41 phải khớp OFF-03,
  không được quay lại "bỏ RNG là thổi 100%".
- Gợi ý đo/kiểm chứng: đo tỉ lệ phạm lỗi chiến thuật + tình huống lợi thế từ video thật, rồi
  đối chiếu EP41 với OFF-01–04 trước khi xếp hàng.

### G-07 — [Cần sửa] EP42 Set-piece Execution & Restart Interaction — throw-in 59/trận + corner instant-style
- EP nguồn: EP42.
- Đối chiếu: L5c throw-in 59/trận (FAIL, cổng 4–12); queue §2.11 — corner header instant-style
  (skip block check), FK conversion 13,8% bị thổi phồng, cầu thủ trong box chưa chạy chỗ TRƯỚC
  khi bóng tới; L8 KẸT cổng suite do goal-kick deadlock (bối cảnh task) — restart flow của EP42
  phải tính cả goal-kick, không chỉ corner/FK/throw-in.
- Gợi ý đo/kiểm chứng: đo throw-in/trận + conversion corner/FK + thời gian restart từ video thật;
  sửa gốc clearance-flight trước khi lấy EP42.

### G-08 — [Cần sửa] EP43 Full Match Causal Replay, Debugger & Interaction Explorer — thiếu hash + interaction sequence
- EP nguồn: EP43.
- Đối chiếu: B24 — grep `stateHash` = 0 (audit này); `replay.ts` 29 dòng chỉ
  `snapshotAt`/`eventsUpTo`/`replayAt` (khôi phục từ snapshot, không chạy lại AI);
  test determinism same-seed chỉ 180 s / 5.400 tick (`sim.test.ts:35-42`), chưa full 90 phút;
  engine chỉ có events, KHÔNG có đối tượng Interaction — "Interaction Explorer" của EP43
  không có gì để explore. MAPPING.md §8.4 quy tắc #11 (mọi interaction replay + truy vết được)
  đang CHƯA ĐẠT HẲN.
- Gợi ý đo/kiểm chứng: thêm state hash + mở test determinism lên full 90 phút (đo bằng suite,
  không bằng mắt) rồi mới đối chiếu EP43; EP43 thuộc BACKTEST-HARNESS (B20/B24), không mở bucket mới.

### G-09 — [Cần sửa] EP44 Integrated Player-to-Player Communication & Team Coordination — không có kênh tín hiệu trong engine
- EP nguồn: EP44.
- Đối chiếu: engine không có message/signal channel giữa cầu thủ (không có module communication;
  B3 MISSING — cầu thủ hiện có perfect information nên "communication" không có gì để truyền).
  Vòng 1 ADR-04: 4 intent phòng ngự PRE_POSITION/CONTAIN/PRESS/JOCKEY + rest-defense constraint
  (PROVISIONAL); vòng 4 ATT-01: Attacking Space Occupancy & Support Coordinator, 8 spatial roles
  (PROVISIONAL); EP46 SP10 "Communication Contract" (xem G-11) có thể trùng EP44 — hai EP cùng
  sở hữu một contract.
- Gợi ý đo/kiểm chứng: đo tín hiệu phối hợp quan sát được từ video thật (chỉ tay, gọi, chạy tạo
  khoảng trống cho đồng đội) rồi mới định nghĩa communication contract; chốt EP44 hay EP46-SP10
  sở hữu contract, không để hai chủ.

### G-10 — [Khuyến nghị] EP45 Match Tempo, Possession Rhythm & Natural Flow — 6 kiểu nhịp chưa có định nghĩa đo được
- EP nguồn: EP45 (khung 45.1–45.14; 45.6 nhận diện 6 kiểu nhịp: Neutralization, Press Recovery
  Impact, Momentum Surge, Control Decay, Possession Misalignment, Rotation / Unforced Pattern Shift).
- Đối chiếu: tempo trong engine là `TeamInstructions.tempo` cố định cả trận (B5); không có
  modulation theo tỉ số/thời gian — L10 game-state machine 2 lớp chưa làm (queue L10).
  6 kiểu nhịp trong khung không kèm ngưỡng/định nghĩa đo; chồng lấn EP13 (Match Rhythm,
  Decision Timing & Naturalness), EP08 (Late-game Tactical Adaptation), EP51 (xem G-17).
- Gợi ý đo/kiểm chứng: định nghĩa mỗi kiểu nhịp bằng 2–3 chỉ số đo được từ timeline (tốc độ
  chuyền, độ dài possession, pressEpisodes H1 vs H2) rồi mới đối chiếu EP45.

### G-11 — [Cần sửa] EP46 Possession Structure, Passing Network & Circulation — third-man/support = 0 + wing-swap nhiễm M1
- EP nguồn: EP46 (SP01–SP10: Passing Velocity, Passing Priority, Passing Speed, Target Evaluation,
  Wing Swap & Ball Transfer, Pass Trajectory & Lane Geometry, Ball Contact Sequence, Possession
  Habit Formation, Information Exposure, Communication Contract; bảng WP50–WP54, SP51–SP53).
- Đối chiếu: (a) grep `third-man|thirdMan|supportAvailab` trong `engine/src/` +
  `analysis-modules/` + `chains/` = 0 (MAPPING.md B23) — SP về third-man/support không có
  substrate đo; (b) SP05 Wing Swap & Ball Transfer: M1 anchor nhầm cánh 100% (live seed 8 audit,
  chờ ba quyết) — mọi kết luận wing-swap trên engine hiện tại nhiễm lỗi anchor; (c) SP01/SP03
  Passing Velocity/Speed: tốc độ chuyền cố định `PASS_SPEED_M_S = 20` (`pass.ts:13`); (d) SP08
  Possession Habit Formation chồng EP58 Team Memory (xem G-30); (e) SP10 Communication Contract
  trùng EP44 (xem G-09); (f) SP06 Lane Geometry: B6 MISSING, chỉ có `laneClear` tia 5 m
  (`offball.ts:248`, PROVISIONAL).
- Gợi ý đo/kiểm chứng: đo passing network + third-man + support availability từ video thật
  (SoccerTrack) trước khi lấy SP01–SP10; hoãn SP05 tới sau khi M1 được ba quyết.

### G-12 — [Khuyến nghị] EP37–EP46 trùng tên/chủ đề với EP01–EP17 — chưa rõ ranh giới hai lớp EP
- EP nguồn: EP37–EP46 đối chiếu EP01–EP17 (vd. EP37↔EP01/EP05, EP39↔EP07, EP40↔EP11,
  EP41↔EP10, EP42↔EP09, EP43↔EP16/EP24, EP45↔EP13, EP46↔EP02/EP05).
- Đối chiếu: catalog không nói EP37+ là thay thế, bổ sung sâu, hay viết lại EP01–EP17;
  MAPPING.md chỉ map blueprint 24 module, không map EP01–EP36 — không có bảng nào cho biết
  EP37–EP46 kế thừa hay mâu thuẫn EP01–EP17.
- Gợi ý đo/kiểm chứng: lập bảng EP37–EP46 × EP01–EP17 (kế thừa / bổ sung / thay thế / trùng)
  từ toàn văn trước khi xếp hàng.

---

## B. EP47–EP54 (có khung mục, chưa có toàn văn — xem L-3)

### G-13 — [Cần sửa] EP47 Spatial Control, Territory Dominance & Zone Ownership — nguyên tắc đúng, substrate B6 MISSING
- EP nguồn: EP47 (47.1–47.13; bảng SZ01–SZ10; nguyên tắc: kiểm soát khu vực tính bằng khả năng
  tiếp cận + thời gian phản ứng + hướng cơ thể + áp lực + hỗ trợ + đường di chuyển, KHÔNG tính
  bằng số cầu thủ đứng trong đó).
- Đối chiếu: nguyên tắc này KHỚP hướng B6 và là tiền đề đúng cho EP48 (xem G-15); nhưng B6
  MISSING — grep `voronoi|pitchControl` = 0 (MAPPING.md B6); chỉ có `laneClear` tia 5 m
  (`offball.ts:248`, PROVISIONAL) và `scorePassTarget` (`pass.ts:376`). Hướng cơ thể không có
  trong sim (xem G-02) nên 1/7 thành phần của nguyên tắc EP47 hiện không đo được.
  MAPPING.md §8.4 quy tắc #3 (không dùng fixed formation coordinates) CHƯA ĐẠT — engine dùng
  bảng ANCHORS cố định theo role (M1 là hệ quả).
- Gợi ý đo/kiểm chứng: đo zone ownership từ video thật bằng thời gian tiếp cận (arrival time)
  thay vì đếm đầu người, rồi mới thiết kế SZ01–SZ10.

### G-14 — [Khuyến nghị] EP47 SZ-bảng — 10 mục SZ01–SZ10 chưa có số đo, dễ thành số trang trí
- EP nguồn: EP47 (SZ01 Dynamic Zone Model, SZ02 Zone Ownership, SZ03 Territorial Dominance,
  SZ04 Space Denial, SZ05 Space Creation, SZ06 Spatial Superiority, SZ07 Zone Progression,
  SZ08 Territory Recovery, SZ09 Spatial Risk, SZ10 Spatial Evidence).
- Đối chiếu: file 62 doctrine — cấm số trang trí không qua doctrine; file 54 — cờ chỉ khi
  outcome ≥ expectation. SZ10 "Spatial Evidence" là đúng hướng nhưng catalog không cho biết
  evidence gắn vào event nào (file 66).
- Gợi ý đo/kiểm chứng: mỗi mục SZ gắn 1 metric + 1 cổng đo từ timeline thật trước khi đưa vào engine.

### G-15 — [Chặn] EP48 Numerical Superiority, Local Overloads & Interaction Advantage — (i) đổi tên không giải thích, (ii) engine không đo overload
- EP nguồn: EP48 (NU01–NU10 + 48.2–48.10).
- Đối chiếu: (i) catalog LƯU Ý: tên EP48 ở cuối đoạn cũ được báo trước là "Offensive and
  Defensive Numerical Superiority", đoạn mới viết lại thành tên trên — không rõ "Defensive"
  bị bỏ hay gộp vào "Interaction Advantage"; nếu scope thu hẹp thì EP48 mất nửa phòng ngự.
  (ii) Engine KHÔNG đo overload: grep `overload|numericalSuperiority|superiority` trong
  `engine/src/` + `analysis-modules/` + `chains/` = 0 hit (audit này) — engine chỉ có vị trí
  cầu thủ, đếm đầu người là cách duy nhất hiện có, mà chính EP47 vừa cấm đếm đầu người
  (xem G-13). EP48 mà lấy nguyên xi sẽ thành đếm đầu người — mâu thuẫn trực tiếp EP47.
  (iii) Không có baseline thật: tần suất overload cục bộ trong trận thật là BLANK.
- Gợi ý đo/kiểm chứng: đối chiếu toàn văn EP48 với tên báo trước để chốt scope (có còn
  Defensive không); đo overload theo khả năng tiếp cận (arrival time, như EP47) từ video thật
  trước khi thiết kế NU01–NU10.

### G-16 — [Cần sửa] EP49 Defensive Line Intelligence, Offside Geometry & Space Behind — line geometry nhiễm M1 + offside RNG chưa bỏ
- EP nguồn: EP49 (DL01–DL10 + 49.2–49.10; hàng thủ đánh giá qua vị trí + hành vi tập thể;
  xử lý 2 lớp: tốc độ và chứa).
- Đối chiếu: (a) M1 anchor nhầm cánh 100% (live seed 8, chờ ba quyết) — mọi geometry của
  hàng thủ (line height, secondLastAttackX, `offball.ts` run model) xây trên anchors sẽ
  nhiễm lỗi cánh; MAPPING.md §8.4 quy tắc #3 CHƯA ĐẠT vì ANCHORS cố định. (b) L6 chưa làm:
  việt vị vẫn RNG 25% (`sim.ts:2124`), offsides 14,33/trận (L5c FAIL); vòng 4 OFF-01
  passer-side filter + OFF-02 safety margin 1,0 m + OFF-03 active involvement + OFF-04
  snapshot mới mỗi lần teammate chơi bóng (PROVISIONAL) — EP49 phải khớp cả 4, không được
  định nghĩa lại offside theo hướng khác. (c) "2 lớp: tốc độ và chứa" khớp vòng 3 contain
  là STATE riêng (band 5–15 m, goal-side) — cần chốt EP49 dùng định nghĩa contain của vòng 3.
- Gợi ý đo/kiểm chứng: đo vị trí hàng thủ + khoảng trống sau lưng (space behind) từ video thật
  theo phase; hoãn DL01–DL10 tới sau khi ba quyết M1 và L6 chạy A/B.

### G-17 — [Khuyến nghị] EP51 Match Rhythm Events, Natural Interruptions & Restart Flow — chồng EP45/EP33, restart chưa có số
- EP nguồn: EP51 (RE01–RE08 + 51.2–51.8).
- Đối chiếu: chồng lấn EP45 (tempo/rhythm, xem G-10) và EP33 (Full-Match Scenario
  Orchestration, match flow & clock) — chưa rõ RE01–RE08 tách "interruption" khỏi "rhythm"
  bằng gì. Restart flow: throw-in 59/trận (L5c FAIL), goal-kick deadlock KẸT cổng suite L8;
  interruption (chấn thương/phạm lỗi) có event nhưng không có mô hình stoppage-time/delay đo được.
- Gợi ý đo/kiểm chứng: đo thời gian mỗi loại restart + interruption từ video thật, lập bảng
  EP51 × EP45 × EP33 (ai sở hữu nhịp, ai sở hữu restart) trước khi xếp hàng.

### G-18 — [Chặn] EP52 Substitution Intelligence, Squad Rotation & In-match Personnel Adaptation — engine KHÔNG có thay người
- EP nguồn: EP52 (SB01–SB07 + 52.2–52.7).
- Đối chiếu: engine chỉ tạo 22 cầu thủ (`sim.ts:461,466`), KHÔNG có bench/squad — grep
  `substitution` trong `engine/src/*.ts` (trừ file `.bak`) chỉ trúng tên event
  `types.ts:144`, không nơi nào emit event đó; cầu thủ chấn thương (`injured=true`,
  `sim.ts:1924-1933`) vẫn ở trên sân, không có cơ chế thay ra; thẻ đỏ `sentOff` chỉ ghi nhận,
  trận tiếp tục 11v11 (`sim.ts:241`). Energy/injury KHÔNG nối vào quyết định thay người —
  vì quyết định đó không tồn tại. SB01–SB07 giả định trước một module bench + squad model
  hoàn toàn vắng mặt (tương đương MISSING, chưa từng xếp hàng L6–L10).
- Gợi ý đo/kiểm chứng: đo pattern thay người thật (phút thay, energy lúc thay, thay theo tỉ số)
  từ dữ liệu trận thật; EP52 chỉ xếp hàng SAU khi có thiết kế bench/squad model được ba duyệt.

### G-19 — [Cần sửa] EP52 SB — thay người theo tỉ số/thời gian chồng L10 game-state
- EP nguồn: EP52 đối chiếu queue L10 (game-state machine 2 lớp, file 87 §7).
- Đối chiếu: thay người "theo tỉ số + thời gian còn lại" là một dạng game-state modulation —
  L10 đã xếp hàng với cùng trigger (dẫn đủ + cuối trận → tempo ↓, lineHeight ↓, pressIntensity ↓,
  recycle ↑). Nếu EP52 tự định nghĩa ngưỡng tỉ số/phút riêng thì trùng/chọi L10; ngưỡng
  "đủ số bàn + còn bao nhiêu phút" vẫn BLANK (queue L10).
- Gợi ý đo/kiểm chứng: đo ngưỡng thay người theo tỉ số/phút từ trận thật chung một lần cho cả
  L10 và EP52, dùng chung một bảng ngưỡng, không đo hai lần hai chuẩn.

### G-20 — [Chặn] EP53 Player Fatigue, Load Accumulation & Physical Performance Degradation — nguyên tắc "không phải một con số" chọi energy scalar
- EP nguồn: EP53 (FT01–FT08 + 53.2–53.8; nguyên tắc: thể lực không phải một con số mà là quá
  trình tích lũy trạng thái).
- Đối chiếu: engine thể lực LÀ một con số — `energy` 100 → ~61,7 cuối trận (`sim.ts:234,461,
  1038-1067`), `energyFactor` 0,55–1,00 (`sim.ts:508-509`, định nghĩa một lần ở
  `atomic.ts:60` fatigueFactor). Nguyên tắc EP53 nếu hiểu theo nghĩa đen thì đòi thay mô hình
  scalar bằng mô hình trạng thái tích lũy (load accumulation) — đó là thay kiến trúc B22,
  không phải REFACTOR nhỏ; chưa có quyết định nào (ba/Architect) cho hướng này. S-04
  "thể lực ảnh hưởng thật lên hành động" thì engine mới làm một nửa (xem G-21).
- Gợi ý đo/kiểm chứng: đo đường cong mệt mỏi thật theo H1/H2 (tốc độ sprint, press, lỗi sai)
  từ video thật, rồi ba/Architect chốt: giữ energy scalar + nối thêm hành vi, hay thay bằng
  mô hình tích lũy trạng thái — không lấy EP53 trước quyết này.

### G-21 — [Cần sửa] EP53 vs B22 + queue §2.12 — energyFactor đã nối 3 chỗ, CHƯA nối 2 chỗ EP53 cần nhất
- EP nguồn: EP53 đối chiếu MAPPING.md B22 + queue §2.12 "Mệt mỏi nhìn thấy được trong hành vi".
- Đối chiếu: ĐÃ nối — tốc độ di chuyển (`sim.ts:866-872` baseSpeed × energyFactor;
  `pass.ts:49,57` jog/sprint nhận energy), chất lượng sút (`sim.ts:2215,2252,2314`),
  chấm điểm tackle (`sim.ts:2029` qua `atomic.ts`). CHƯA nối — tần suất press: khối press
  (`sim.ts:996-1034`) không đọc `energy` (grep rỗng, MAPPING.md B22 + audit này xác nhận);
  tỉ lệ lỗi: `unforcedErrors` tăng theo khoảng cách (`sim.ts:2780`) và xác suất chạm bóng
  (`sim.ts:3063`), không có hạng energy. H2 press fade chỉ −1,7% (queue §2.12).
  KHÔNG có test riêng fatigue/energy trong `engine/test/` (MAPPING.md B22).
  Lưu ý đối chiếu queue: mục (b) "tốc độ sprint" của §2.12 — code hiện ĐÃ nối — queue ghi
  (b) như việc chưa làm; cần parent/QC xác nhận trước khi gạch (b), audit này không tự gạch.
- Gợi ý đo/kiểm chứng: đo pressEpisodes H1 vs H2 + error rate theo energy từ video thật và
  từ A/B engine, đặt fade H2 thành cổng riêng rồi mới đối chiếu FT01–FT08.

### G-22 — [Chặn] EP54 Integrated Interaction Dependency Graph & Cross-System Conflict Resolution — graph cần node engine không có
- EP nguồn: EP54 (IG01–IG08 + 54.2–54.8).
- Đối chiếu: dependency graph giả định có đồ thị interaction (node = interaction, cạnh =
  phụ thuộc) — engine KHÔNG có đối tượng Interaction (chỉ có events; B24, xem G-08),
  KHÔNG có interaction sequence, KHÔNG có state hash. Conflict resolution: B7 MISSING —
  grep `conflict` trong `engine/src/` = 0 (MAPPING.md B7); hiện chỉ có luật cứng rải rác
  (`sim.ts:3003-3118` resolvePassFlight: interception < 1,5 m, receiver ngoài
  `CONTROL_RADIUS_M` 3,0 m → bóng lỏng, `pass.ts:20`). Vòng 1 ADR-03 đã chốt PROVISIONAL
  5 loại xung đột + lane reservation (người thua được sinh candidate mới, không được đứng yên)
  + loose-ball auction + tie-break deterministic; blueprint §10 có 7 bước conflict
  (space ownership claims → role → priority → primary occupant → redirect → recalc lanes →
  commit, MAPPING.md §8.6) — EP54 là nguồn thứ ba nói về cùng một resolver.
- Gợi ý đo/kiểm chứng: đối chiếu EP54 × ADR-03 × blueprint §10 thành một bảng (loại xung đột
  nào ai xử lý, thứ tự ưu tiên nào thắng) từ toàn văn trước khi thiết kế; đo tần suất từng
  loại xung đột từ A/B engine (arrival contest, lane tranh chấp, bóng lỏng 2 bên tới cùng lúc).

### G-23 — [Cần sửa] EP54 vs vòng 1 ADR-03 + §8.3 "central interaction resolver" — ba nguồn, chưa có một chủ
- EP nguồn: EP54 đối chiếu BRAIN-SUMMARY.md vòng 1 (ADR-03) + MAPPING.md §8.3.
- Đối chiếu: §8.3 blueprint quyết định "Central interaction resolver" — CHƯA CÓ, B7 MISSING;
  ADR-03 (PROVISIONAL) đề xuất hard constraints + utility + reservation + deterministic
  arbitration; EP54 đề xuất dependency graph + cross-system resolution. Ba nguồn cùng nhắm
  một slot (B7) với ba hình thức khác nhau (graph / reservation+auction / central resolver);
  MAPPING.md §4 đã gắn B7 vào L6 (vòng đo trước: mean-lead + NOT_REACHED breakdowns sau L8).
- Gợi ý đo/kiểm chứng: sau khi đo xong mean-lead/NOT_REACHED breakdowns (sau L8), chọn MỘT
  hình thức resolver (graph / reservation / central) rồi mới lấy EP54; không cài hai resolver song song.

### G-24 — [Khuyến nghị] EP50 Tactical Identity, Player Roles & Behavioral Consistency — chồng EP22 + EP23, thiếu role familiarity
- EP nguồn: EP50 (TI01–TI09 + 50.2–50.9).
- Đối chiếu: chồng EP22 (Player Identity, Attributes & Behavioural Personality) và EP23
  (Opponent Behaviour & Tactical Personality) — chưa rõ TI01–TI09 tách "identity" (cầu thủ là ai)
  khỏi "role" (cầu thủ làm gì) bằng gì. Engine: 9 role gán theo vị trí + phase
  (`team-roles.ts:22-31`); role familiarity CHƯA có (queue §2.14 — thêm roleFamiliarity từ FM,
  vị trí tự nhiên vs vị trí xếp, đúng luật ba "tách chưa quen chiến thuật khỏi phong độ kém");
  L9 Inspire (đồng đội phản ứng theo playstyle của carrier) và L10 game-state chưa làm —
  "behavioral consistency" của EP50 không có substrate để đo (consistency theo cái gì, khi nào
  được phép đổi).
- Gợi ý đo/kiểm chứng: đo consistency của role theo phase từ video thật (cùng cầu thủ, khác
  phase, vị trí có giữ không) + đo role familiarity từ FM trước khi lấy TI01–TI09.

### G-25 — [Cần sửa] EP50 vs L9 Inspire + L10 game-state — EP50 giả định cầu thủ "nghĩ theo style + game state" mà hai vòng đó chưa chạy
- EP nguồn: EP50 đối chiếu queue L9 (Inspire, lineage L-15) + L10 (game-state 2 lớp).
- Đối chiếu: L9 — đồng đội chọn run/positioning theo playstyle + role của carrier — chưa làm;
  L10 — instruction modulation theo tỉ số/thời gian — chưa làm, ngưỡng BLANK (file 87 §7).
  EP50 "Tactical Identity" nếu bao gồm cả hai hành vi trên thì nó phụ thuộc kết quả L9+L10,
  không thể xếp trước chúng. Luật ba 03/11: cầu thủ phải nghĩ theo style + game state —
  EP50 phải chứng minh nó đo được style/game-state, không chỉ gán nhãn identity.
- Gợi ý đo/kiểm chứng: đo phản ứng đồng đội theo playstyle carrier (recvDisp/stand/offside
  theo từng loại carrier) từ video thật; EP50 xếp sau L9/L10, không chen ngang.

### G-26 — [Khuyến nghị] EP47–EP54 khung mục có mã SZ/NU/DL/TI/RE/SB/FT/IG nhưng không có định nghĩa đo — rủi ro số trang trí
- EP nguồn: EP47–EP54 (bảng mã SZ01–SZ10, NU01–NU10, DL01–DL10, TI01–TI09, RE01–RE08,
  SB01–SB07, FT01–FT08, IG01–IG08).
- Đối chiếu: các mã này trong catalog chỉ là tên, không kèm công thức/ngưỡng/đơn vị — tương tự
  blueprint §9–§13 (weights là placeholder for calibration, MAPPING.md §8.6). File 62 cấm số
  trang trí; file 54 cấm cờ trần (chỉ cờ khi outcome ≥ expectation).
- Gợi ý đo/kiểm chứng: mỗi mã EP47–EP54 gắn 1 định nghĩa đo + 1 nguồn video thật trước khi
  đưa vào bất kỳ vòng thiết kế nào.

---

## C. Lộ trình EP55–EP60 (chỉ 1 dòng mô tả mỗi EP — xem L-4)

### G-27 — [Cần sửa] EP56 Player Awareness, Scanning & Attention Budget vs vòng 2 PER-01–04 — số scan thật có, FOV chỉ là tham số, chưa đo được từ tracking hiện tại
- EP nguồn: EP56 đối chiếu BRAIN-SUMMARY.md vòng 2 (PER-01–04).
- Đối chiếu: vòng 2 chốt PROVISIONAL — PER-01 event-driven scan + continuous peripheral +
  mental map (3 hệ thống A/B/C); PER-02 entity tracking + confidence decay
  C(t)=C0·e^(−λt), phân biệt UNKNOWN_POSITION vs UNKNOWN_ROLE; PER-03 clock riêng từng cầu
  thủ + event-triggered (tactical micro-decision 5 Hz lệch pha); PER-04 receiver anticipation
  3 giai đoạn (0,1–0,4 s trước kick → commitment → ball tracking). Số thật ChatGPT trích:
  scan trung bình **0,44 lần/giây** (~1 lần/2,27 s, Jordet, 27 cầu thủ PL, 21 trận, 9.574 lần
  có bóng); scan duration trung bình 0,397 s (Aksum eye-tracking); scan interval đề xuất theo
  vị trí CM/DM 1,2–2,2 s, ST 2,2–3,5 s; **FOV foveal ±5° / functional ±60° / peripheral ±100°
  là tham số mô phỏng, KHÔNG phải số đo nghiên cứu** (ChatGPT nói rõ). Metric mới bắt buộc:
  **False Awareness Rate** (hành động như thể biết vị trí đối thủ mà không quan sát được);
  World State tách khỏi Perception State (không truyền tọa độ thật vào Decision Engine).
  Mâu thuẫn/rủi ro nếu EP56 lấy lệch: (a) B3 MISSING — engine hiện perfect information
  (MAPPING.md §8.4 quy tắc #4 CHƯA ĐẠT), EP56 mà chỉ thêm "attention budget" trên nền perfect
  info thì không sửa được gì; (b) SoccerTrack GSR hiện KHÔNG có hướng đầu — đo scan bằng gì
  vẫn là câu hỏi mở (MAPPING.md B3); (c) scan interval 1,2–3,5 s vs decide mỗi 90 tick (3 s)
  — chưa rõ EP56 đồng bộ scan clock với decide clock (PER-03) ra sao; (d) 0,44/s là PL,
  chưa biết có áp cho mẫu video thật của mình không.
- Gợi ý đo/kiểm chứng: xác lập phương pháp đo scan từ video thật (hướng đầu/hướng thân suy từ
  tracking, hoặc ghi nhận BLANK nếu không đo được) + đo False Awareness Rate trên timeline
  thật trước khi thiết kế EP56; FOV chỉ dùng làm tham số PROVISIONAL, không ghi thành số đo.

### G-28 — [Chặn] EP58 Team Tactical Memory & Learning vs luật nhà — "học" phải là vòng lặp đo–sửa–đo, KHÔNG phải training neural
- EP nguồn: EP58 đối chiếu luật nhà (MEMORY.md / ALIGNMENT_SYNTHESIS.md: "học tăng cường liên
  tục = vòng lặp đo–sửa–đo, KHÔNG phải training neural") + BRAIN-SUMMARY.md quy tắc
  (mọi trả lời ChatGPT = GIẢ THUYẾT, PROVISIONAL).
- Đối chiếu: tên EP58 "Team Tactical Memory & Learning" — nếu "learning" trong toàn văn EP58
  là học trong trận (adaptation), học qua trận (memory across matches), hay training neural /
  cập nhật trọng số thì catalog 1 dòng không cho biết. Hai dạng đầu có thể xếp được (nhưng
  chồng L10 game-state và EP46 SP08 Possession Habit Formation, xem G-29); dạng training
  neural **mâu thuẫn trực tiếp luật nhà** và phải loại. Ngoài ra "memory" trong trận của cầu
  thủ đã có PER-02 mental map + confidence decay (vòng 2) — EP58 phải tách memory cấp đội
  khỏi memory cấp cầu thủ, nếu không sẽ trùng PER-02.
- Gợi ý đo/kiểm chứng: đọc toàn văn EP58, trích đúng câu định nghĩa "learning", đối chiếu
  từng chữ với luật nhà rồi ba quyết: giữ dạng đo–sửa–đo, hay loại EP58.

### G-29 — [Cần sửa] EP57 Adaptive Opponent Interaction vs EP23 — chưa rõ khác gì, engine không có adaptation trong trận
- EP nguồn: EP57 đối chiếu EP23 (Opponent Behaviour & Tactical Personality).
- Đối chiếu: EP23 đã có (opponent behaviour + tactical personality, tức đối thủ có "tính cách"
  trước trận); EP57 "Adaptive Opponent" — nếu chỉ là "đối thủ đổi theo diễn biến trận" thì
  đó là L10 game-state modulation áp cho phía đối thủ, không phải EP mới; nếu là "đối thủ học
  thói quen của mình trong trận" thì chồng EP58 (xem G-28) và cần memory. Engine hiện tại:
  instruction cố định cả trận, không ai đọc tỉ số/thời gian (B5, queue L10) — adaptation
  trong trận chưa tồn tại ở cả hai phía.
- Gợi ý đo/kiểm chứng: lập bảng EP57 × EP23 × L10 (cái nào là personality trước trận, cái nào
  là adaptation trong trận, cái nào là memory) từ toàn văn; đo đối thủ thật đổi pressing/line
  theo tỉ số ra sao từ video thật trước khi xếp EP57.

### G-30 — [Cần sửa] EP55 Match Event Causality & Statistical Truth vs B23 — analytics chỉ đếm 7 số, third-man/support = 0
- EP nguồn: EP55 ("lớp quan trọng để bảo đảm mọi thống kê như pass, interception, tackle,
  duel, possession, chance và turnover đều phản ánh đúng sự kiện thực tế trong engine, thay vì
  được tạo ra từ cách diễn giải thiếu nhất quán của từng module").
- Đối chiếu: B23 (MAPPING.md) — `analytics.ts:5-15` `analyse()` chỉ đếm 7 chỉ số từ event log
  (goals, shots, passes, passesFailed, passCompletion, xgSum, possessionChanges);
  `stats-pipeline.ts` L0–L7 có per-phase passes/shots/xG/goals/tackles/fouls/offsides/corners/
  saves + pass class + flag calibration (`stats-pipeline.ts:133-206`); nhưng grep
  `third-man|thirdMan|supportAvailab` = 0 — third-man combinations và support availability
  không đâu tính; các mục §29 khác cũng vắng (rest defence quality, transition reaction,
  tactical compliance, decision quality, receiving quality, pressure resistance). EP55 nói về
  "causality" (nguyên nhân → kết quả) trong khi event log hiện tại là phẳng (event + file 66
  fields, không có link cause → effect) — EP55 giả định một event graph chưa có.
  Chồng lấn: EP21 (Match Data Intelligence & Event Analytics) đã sở hữu analytics; B23 đề xuất
  gộp vào BACKTEST-HARNESS (B20 MISSING).
- Gợi ý đo/kiểm chứng: kiểm tra 7 số đếm hiện tại có khớp nhau giữa `analytics.ts` và
  `stats-pipeline.ts` trên cùng một A/B run không (đo bằng script, không bằng mắt); định nghĩa
  "causality" bằng link event cha → con trên timeline thật trước khi lấy EP55.

### G-31 — [Cần sửa] EP55 vs file 54/62/66 — EP55 phải giữ nguyên contract, không định nghĩa lại thống kê
- EP nguồn: EP55 đối chiếu file 54 (cờ kỳ vọng), file 62 (BLANK doctrine, cấm số trang trí),
  file 66 (event contract).
- Đối chiếu: "statistical truth" của EP55 chỉ có nghĩa khi mọi thống kê đi qua cùng một
  contract: event đủ trường (tSec + phase + source + expectation/outcomeFlag file 54),
  thiếu = BLANK không bịa/0/proxy (file 62), L0–L7 per-phase. Nếu EP55 định nghĩa lại pass/
  duel/chance theo cách riêng (vd. đếm lại từ module khác) thì sẽ tạo ra "cách diễn giải thiếu
  nhất quán" mà chính EP55 nói cần diệt — tức EP55 tự mâu thuẫn nếu không gắn vào file 66.
  MAPPING.md §8.8 cảnh báo tương tự cho blueprint contract (Interaction/WorldState riêng,
  chưa chứng minh tương thích file 66).
- Gợi ý đo/kiểm chứng: đối chiếu định nghĩa từng thống kê EP55 (pass, duel, chance, turnover)
  với định nghĩa hiện có trong `stats-pipeline.ts`/file 66 trên cùng một run, ghi bảng
  khớp/lệch từng mục trước khi lấy EP55.

### G-32 — [Cần sửa] EP59 Match Realism Calibration Lab vs B20/B23 — lab trùng BACKTEST-HARNESS, số hiệu chuẩn toàn placeholder
- EP nguồn: EP59 đối chiếu MAPPING.md B20 (MISSING) + B23 (REFACTOR) + §4 BACKTEST-HARNESS.
- Đối chiếu: B20 MISSING — grep `backtest` trong `engine/src/` = 0; nền đã có chỉ là suite
  `node --test` (25 file, 139/141) + script `measure-*.ts` + A/B paired-seed + GSR video thật.
  MAPPING.md §4 đã đề xuất BACKTEST-HARNESS (formalize measure + A/B thành module, kèm fixture
  SCN-001→006) — EP59 "Calibration Lab" nếu là lab riêng sẽ là harness thứ hai; nếu là tên
  khác của cùng harness thì phải gộp, không mở bucket mới. Số hiệu chuẩn: blueprint §9–§13
  weights là placeholder for calibration (MAPPING.md §8.6) — EP59 không được cài số mù.
  Calibration hiện tại đã có chuẩn riêng: cổng A/B (L5c 12 PASS/5 FAIL) + GSR video thật.
- Gợi ý đo/kiểm chứng: liệt kê EP59 cần thêm gì so với BACKTEST-HARNESS đã đề xuất (fixture?
  cổng? báo cáo?) — nếu không thêm gì thì gộp EP59 vào harness, không xếp EP riêng.

### G-33 — [Cần sửa] EP60 Full Match Behavioral Acceptance vs B21 + EP17/EP27 — cổng thứ ba, nguy cơ gate drift
- EP nguồn: EP60 đối chiếu MAPPING.md B21 (KEEP) + EP17 (Acceptance Gates cho toàn bộ engine)
  + EP27 (Final Engine Acceptance & Release Readiness).
- Đối chiếu: B21 KEEP — suite 139/141, event-contract test (file 66), checklist S-01–S-14 bắt
  buộc trước mọi refactor lớn, QC độc lập theo vòng; nhưng còn thiếu: fatigue không có test
  riêng (B22), determinism test full 90 phút chưa có (B24, chỉ 180 s). EP17 và EP27 đã là
  hai lớp acceptance (gates toàn engine + release readiness); EP60 là lớp thứ ba với cùng tên
  gọi "acceptance" — ba lớp cổng mà không có bảng phân biệt sẽ drift (cổng nào quyết release,
  cổng nào chỉ diagnostic; MAPPING.md §8.7 cảnh báo tương tự: G0–G5 blueprint KHÁC cổng
  G1/G2/G3 nhà, phải ghi rõ "G-blueprint" để khỏi lẫn).
- Gợi ý đo/kiểm chứng: lập bảng EP60 × EP17 × EP27 × B21 (mỗi cổng gồm những gate nào, ai ký,
  bằng chứng nào) từ toàn văn trước khi lấy EP60; không thêm cổng mới khi chưa có bảng này.

### G-34 — [Khuyến nghị] EP55–EP60 thiếu thứ tự triển khai — EP55 là tiền đề của EP59/EP60 nhưng lộ trình liệt kê tuyến tính
- EP nguồn: lộ trình EP55→EP56→EP57→EP58→EP59→EP60 (catalog, bảng đoạn mới).
- Đối chiếu: EP55 (causality/statistical truth) là tiền đề logic của EP59 (calibration lab —
  hiệu chuẩn trên số sai thì lab vô nghĩa) và EP60 (acceptance — nghiệm thu trên số sai thì
  cổng vô nghĩa); EP56 (scanning) là tiền đề của EP57/EP58 (adaptation/memory cần perception).
  Lộ trình liệt kê tuyến tính 55→60 không nói rõ phụ thuộc này; thứ tự triển khai của 5 vòng
  brain cũng đang tranh cãi (ChatGPT đề xuất L6 trước L8, vòng 5 đề xuất P0 reachability trước
  P3 L8 — cả hai đều chờ ba quyết, BRAIN-SUMMARY.md).
- Gợi ý đo/kiểm chứng: vẽ đồ thị phụ thuộc EP55–EP60 (EP nào chặn EP nào) rồi mới xếp thứ tự;
  không lấy thứ tự 55→60 trong bảng làm thứ tự làm.

---

## D. Xuyên EP (gap không thuộc một EP)

### G-35 — [Chặn] Mọi EP37–EP60 đều PROVISIONAL nhưng catalog không gắn "cần đo gì" cho từng EP — rủi ro lấy ý chưa kiểm chứng thành yêu cầu
- EP nguồn: toàn bộ EP37–EP60 đối chiếu BRAIN-SUMMARY.md quy tắc ("mọi trả lời ChatGPT =
  GIẢ THUYẾT, nhãn PROVISIONAL; không kết luận đúng khi chưa đối chiếu code/số đo") +
  MAPPING.md §7 (ý nào kiểm chứng được bằng code/số đo thì đưa vào bảng mapping với nguồn
  "ChatGPT round NN" + PROVISIONAL; ý chưa kiểm chứng ghi riêng mục "chờ kiểm chứng").
- Đối chiếu: 5 vòng brain đã có 4+4+3+12+1 chốt PROVISIONAL (ADR-01–04, PER-01–04, PRS,
  THR-01–04, OFF-01–04, TRN-01/02, ATT-01/02, RCH-01) — nhưng chưa vòng nào chạy A/B kiểm
  chứng (L6/L7/L8 đang xếp/chạy dở). EP37–EP60 là lớp thứ hai chồng lên lớp PROVISIONAL này
  mà không có bảng "chờ kiểm chứng" riêng — nếu xếp hàng EP mà không gắn từng EP vào một
  vòng đo thì sẽ có hai lớp giả thuyết chồng nhau không truy vết được.
- Gợi ý đo/kiểm chứng: mỗi EP khi xếp hàng phải kèm 1 mục "cần đo" + 1 vòng đo cụ thể
  (như 7 mục đo của vòng 5) trước khi viết yêu cầu triển khai.

### G-36 — [Khuyến nghị] EP37–EP60 không nhắc tới 5 cổng FAIL của L5c — EP mới phải trả lời được "có sửa cổng nào không"
- EP nguồn: toàn bộ EP37–EP60 đối chiếu L5c A/B 3 seed 12 PASS / 5 FAIL (offsides 14,33;
  throw-in 59; save 63,3%; mean lead 6,31 m; đứng yên 28,8% vs thật 7,5%).
- Đối chiếu: 5 cổng FAIL đã có chủ: offsides → L6, throw-in → L5c/§3, save → joint-calibrate
  §2.7, lead → RCH-01/vòng 5, đứng yên → L8 + PER-03 intent lifecycle. Không EP nào trong
  EP37–EP60 (theo khung/tên) tuyên bố sửa trực tiếp một cổng FAIL — EP gần nhất là EP49
  (offsides, xem G-16), EP53 (đứng yên gián tiếp qua fatigue, xem G-21), EP37 (lead, xem G-02).
  Nếu EP nào cũng "không đụng cổng FAIL" thì EP37–EP60 là lớp mở rộng, không phải lớp sửa lỗi —
  cần nói rõ để ba không kỳ vọng EP mới đóng cổng L5c.
- Gợi ý đo/kiểm chứng: gắn mỗi EP vào 0–5 cổng FAIL (sửa trực tiếp / gián tiếp / không liên quan)
  trong bảng xếp hàng, đo lại A/B 3 seed sau mỗi EP được lấy.

---

## Bảng tổng hợp theo EP

| EP | Gap | Mức nặng nhất | Kết luận nhanh (PROVISIONAL) |
|---|---|---|---|
| EP37 Passing/Receiver Sync | G-01, G-02, G-12, G-35, G-36 | Cần sửa | Chồng RCH-01; thiếu body-orientation; chỉ có tên |
| EP38 Shooting/Rebound | G-01, G-03, G-12, G-35, G-36 | Cần sửa | Joint-calibrate §2.7 chưa xong; rebound second ball chưa có chủ ý |
| EP39 Defensive/Tackle/Recovery | G-01, G-04, G-12, G-35, G-36 | Cần sửa | Thiếu kết cục thứ ba + loose-ball resolver |
| EP40 Goalkeeper | G-01, G-05, G-12, G-35, G-36 | Cần sửa | Save FAIL + toGK=0 + FK không GK set |
| EP41 Officials | G-01, G-06, G-12, G-35, G-36 | Cần sửa | RNG việt vị + không luật lợi thế + 10v11 chưa có; phải khớp OFF-01–04 |
| EP42 Set-piece/Restart | G-01, G-07, G-12, G-35, G-36 | Cần sửa | Throw-in 59 + corner instant-style + goal-kick deadlock |
| EP43 Replay/Debugger | G-01, G-08, G-12, G-35, G-36 | Cần sửa | Không stateHash, không Interaction object, determinism chỉ 180 s |
| EP44 Communication | G-01, G-09, G-12, G-35, G-36 | Cần sửa | Không kênh tín hiệu; trùng SP10 Communication Contract |
| EP45 Tempo/Rhythm | G-01, G-10, G-12, G-35, G-36 | Khuyến nghị | 6 kiểu nhịp chưa định nghĩa đo được; chồng EP13/EP08/EP51 |
| EP46 Possession Network | G-01, G-11, G-12, G-35, G-36 | Cần sửa | Third-man/support = 0; SP05 wing-swap nhiễm M1 |
| EP47 Spatial Control | G-13, G-14, G-26 | Cần sửa | Nguyên tắc đúng (không đếm đầu người); B6 MISSING |
| EP48 Numerical Superiority | G-15, G-26 | **Chặn** | Đổi tên chưa giải thích + engine không đo overload (grep 0) |
| EP49 Defensive Line/Offside | G-16, G-26 | Cần sửa | Nhiễm M1 + RNG việt vị; phải khớp OFF-01–04 |
| EP50 Identity/Roles | G-24, G-25, G-26 | Cần sửa | Chồng EP22/EP23; phụ thuộc L9+L10 chưa chạy |
| EP51 Rhythm/Interruptions | G-17, G-26 | Khuyến nghị | Chồng EP45/EP33; restart chưa có số đo |
| EP52 Substitutions | G-18, G-19, G-26 | **Chặn** | Engine không có bench/thay người (chỉ tên event) |
| EP53 Fatigue | G-20, G-21, G-26 | **Chặn** | "Không phải một con số" chọi energy scalar; press + lỗi chưa nối energy |
| EP54 Dependency Graph | G-22, G-23, G-26 | **Chặn** | Graph cần Interaction object không có; 3 nguồn cùng nhắm B7 |
| EP55 Causality/Stat Truth | G-30, G-31, G-34 | Cần sửa | Analytics 7 số; event phẳng không link cause→effect; phải giữ file 66 |
| EP56 Scanning/Awareness | G-27, G-34 | Cần sửa | FOV là tham số không phải số đo; không đo được scan từ tracking hiện tại |
| EP57 Adaptive Opponent | G-29, G-34 | Cần sửa | Chưa khác EP23/L10; engine không có adaptation trong trận |
| EP58 Memory/Learning | G-28, G-34 | **Chặn** | "Learning" chưa định nghĩa; dạng neural mâu thuẫn luật nhà |
| EP59 Calibration Lab | G-32, G-34 | Cần sửa | Trùng BACKTEST-HARNESS (B20 MISSING); số hiệu chuẩn là placeholder |
| EP60 Acceptance | G-33, G-34 | Cần sửa | Cổng thứ ba sau EP17/EP27; B21 còn thiếu fatigue test + determinism 90' |

## 5 gap nặng nhất (đề xuất ba quyết trước)

1. **G-01 [Chặn] — EP37–EP46 chỉ có tên, không có nội dung để audit.** Toàn bộ nhóm A
   không thể xác minh; lấy EP nào trong nhóm trước khi có toàn văn là lấy mù.
2. **G-18 [Chặn] — EP52 giả định bench/thay người không tồn tại.** Engine 22 cầu thủ, không
   bench, event `substitution` chưa từng emit, chấn thương/thẻ đỏ không thay người.
3. **G-28 [Chặn] — EP58 "Learning" chưa định nghĩa, có thể mâu thuẫn luật nhà.**
   Dạng training neural phải loại; chỉ dạng đo–sửa–đo mới được giữ.
4. **G-15 [Chặn] — EP48 đổi tên không giải thích + engine không đo overload.**
   Grep overload/superiority = 0; lấy nguyên xi sẽ thành đếm đầu người, mâu thuẫn EP47.
5. **G-27 [Cần sửa — phần đo là Chặn] — EP56 scanning không đo được từ tracking hiện tại.**
   FOV ±5°/±60°/±100° là tham số mô phỏng không phải số đo; SoccerTrack GSR không có hướng
   đầu; False Awareness Rate chưa có phương pháp đo.

## Ghi chú cuối

- Không có gap nào trong file này đề xuất sửa code cụ thể; mỗi gap chỉ có 1 dòng gợi ý
  đo/kiểm chứng theo đúng nhiệm vụ audit.
- Mọi kết luận EP là PROVISIONAL; file này là scratch (vòng C), không phải báo cáo chốt.
- Việc còn lại cho parent: (1) lấy toàn văn EP37–EP60 về disk rồi audit lại nhóm A + C;
  (2) ba quyết 5 gap nặng nhất trên (đặc biệt G-28 định nghĩa "learning" và G-20 giữ energy
  scalar hay thay mô hình tích lũy); (3) sửa 2 mâu thuẫn nội bộ đã ghi nhận trong MAPPING.md
  (queue Top-5 ghi game-state là L9 vs phụ lục lineage ghi L10; queue §2.12 (b) sprint đã nối
  nhưng ghi như chưa làm) — ngoài phạm vi audit này, chỉ ghi nhận.
