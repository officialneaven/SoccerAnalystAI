# Mapping: Blueprint ChatGPT "Football Interaction Engine" × Engine Sakura hiện tại

Ngày: 2026-11-08. Cycle: `cycles/cycle-blueprint-map-2026-11-08/`.
Nguồn blueprint: `BLUEPRINT-MODULES.md` (trích từ bản đọc đầy đủ của parent
bằng browser task) + **`chatgpt-blueprint-2d-full.md` (toàn văn nguyên văn,
trích bằng browser thật 2026-11-08 ~01:45 +07, 2.205 dòng, 4 tin nhắn người
dùng + 4 trả lời ChatGPT)**. B22–B24 + §8 đã điền từ toàn văn ngày
2026-11-08 (xem changelog cuối file); cảnh báo nguồn cấp 2 ở
`BLUEPRINT-MODULES.md` chỉ còn áp cho phần mapping viết trước khi có toàn văn.
Nguồn engine: code thật tại `engine/src/` (đọc + grep trực tiếp) và tài liệu
`cycles/FC27-MECHANISMS-QUEUE.md`, `modern-football/`, `chains/`,
`analysis-modules/`.

## Trạng thái engine lúc mapping (sửa sau QC-1 — xem changelog cuối file)

- Engine Sakura: TypeScript, fixed timestep **30 Hz**, pitch 110×68, 11v11,
  seeded RNG deterministic, A/B paired-seed. Source: L5b+§1+§2+§3, suite
  **139/141** (2 fail known d3-gk). L8 accel ramp **đang implement**.
- **Chuẩn trích dẫn (QC-1 F-N2): số dòng trong file này theo working tree
  lúc mapping (2026-11-08 ~01:30 +07, L8 đã implement một phần):**
  `engine/src/sim.ts` md5 `a3c0faf3…`, `engine/src/pass.ts` md5 `cdc8186c…`
  (cả hai đã đổi so với L5c — pass.ts +46 dòng L8: accelTau, TAU_DEC,
  rampedAvgSpeed, rampedAvgSpeedClipped); các file khác giữ md5 L5c
  (offball `20d90a4b…`, throwin `3bf96fbb…`). Các mục chỉ có ở L8
  (accelTau, rampedAvgSpeed, resetL8State, vCurr/headingCurr) được ghi rõ
  là L8-only, không có ở L5c.
- **Bài học QC-1 (F-C1/F-C5): không trích số từ header comment
  `sim.ts:8–14`** — header này đã lỗi thời nhiều chỗ (vd. "top-3 pick",
  "15% roll", "xG q×0,22"). Mọi số trong file này đều từ code thật, trừ
  chỗ ghi rõ "(header)".
- Snapshot 1/s, decide mỗi 90 tick (3 s). Event contract file 66
  (tSec + phase + source + expectation/outcomeFlag file 54).
- Viewer: P15 easing + turn-rate đã deploy live; pose v1 đã deploy.
- **Số liệu GSR (QC-1 F-R3):** các số so sánh video thật (pressDist,
  stand thật 7,5%…) lấy theo queue/brain, **chưa re-QC từ dữ liệu
  SoccerTrack thô** — ghi nhận là giới hạn truy vết, không phải lỗi.

## Định nghĩa verdict (áp cho TỪNG module, bên TRONG một engine duy nhất)

| Verdict | Nghĩa |
|---|---|
| KEEP | Module đã có trong engine, hoạt động đúng tầm spec; chỉ tuning qua vòng loop thường, không đổi cấu trúc. |
| REFACTOR | Đã có nhưng thiếu/sai cấu trúc so với spec; sửa bên trong engine hiện tại. |
| REPLACE | Đã có nhưng cách làm hiện tại phải đổi cơ chế khác **trong cùng slot** (không phải viết engine mới). Dùng hạn chế, chỉ khi đo đạc chứng minh cách cũ sai. |
| MISSING | Không có module nào trong engine; cần code mới — vẫn bên trong một engine duy nhất. |
| BLANK | Không kết luận được (thiếu chi tiết blueprint hoặc thiếu dữ liệu). |

**Luật một-engine:** REPLACE ở đây nghĩa là thay module BÊN TRONG Sakura.
Bất kỳ diễn giải nào thành "viết engine mới theo blueprint" đều vi phạm luật
nhà và bị loại (xem §5).

## Bảng mapping chính (24 module)

### B1 — World State → KEEP
- **Bằng chứng:** `engine/src/sim.ts:407` `export class Sim`; state tập trung
  `sim.ts:408-441` (rng, players, ballX/ballY, carrier, possession, score,
  events, snapshots, flight, looseBall). `engine/src/types.ts`:
  `MatchResult` (manifest + events + snapshots + metrics).
- **Ghi chú:** Đủ tầm spec. Không đổi.

### B2 — Agent (player) → KEEP
- **Bằng chứng:** `sim.ts:461` khởi tạo 22 `SimPlayer` (x, y, vx, vy, runDir,
  energy 100, distanceCovered, effort, injured, yellows, sentOff, pressing,
  tackles, foul counters, gkState, defState, teamRole, markTarget, saves...).
  `types.ts` `PlayerInput` + `Attributes` (bộ FM84 đầy đủ 52 trường).
- **Ghi chú:** Đủ tầm spec. Không đổi.

### B3 — Perception (tầm nhìn, quét/scan) → MISSING
- **Bằng chứng (vắng mặt):** không có module perception; các hit grep
  `scan|vision|perception|fieldOfView|fov` chỉ là trọng số attr hoặc ghi
  chú "không có": `vision` là trọng số trong công thức chuyền
  (`atomic.ts:145`: `0.55*passing + 0.25*vision + 0.2*decisions`) và role
  scoring (`atomic.ts:250`), còn ở `types.ts:8`, `sim.ts:2677`,
  `stat-provenance.ts:39`; `scan` chỉ trúng `head-scan` ở
  `timeline-export.ts:33,557` dưới dạng khẳng định "không có" (càng củng
  cố MISSING). Không có FOV, không có tần suất scan, không có trạng thái
  "biết/không biết" (knowledge/memory) của cầu thủ. (QC-1 F-N6: bản v1
  liệt kê grep thiếu.)
- **Đối chiếu:** `chains/chain-of-thought.js` tái cấu trúc PERCEIVE →
  INTERPRET → EVALUATE → DECIDE, nhưng đó là **phân tích INFERRED trên
  timeline**, không phải engine — không được tính là module perception.
- **Ghi chú:** Đây là mảnh thiếu lớn nhất cho "cầu thủ biết suy nghĩ".
  Đề xuất: mục mới chưa đánh số (sau L10), thiết kế trước, PROVISIONAL cho tới khi
  đo được scan từ video thật (SoccerTrack GSR hiện không có hướng đầu —
  đo bằng gì vẫn là câu hỏi mở, không bịa).

### B4 — Decision (utility/AI) → REFACTOR (hạ từ REPLACE sau QC-1, F-C1)
- **Bằng chứng:** `sim.ts:2188` `decide(tick)` — quyết định mỗi 90 tick
  (`sim.ts:2179-2181`). **Scoring kiểu utility ĐÃ CÓ ở tầng chọn mục tiêu
  chuyền:** role-aware scoring trên mọi đồng đội — comment "replacing the
  top-3 weighted pick" (`sim.ts:2365-2366`), vòng lặp qua toàn bộ `mates`
  + argmax `bestScore` (`sim.ts:2399`, `2524-2525`), `scorePassTarget`
  (`pass.ts:376`). (Bản mapping v1 ghi sai "chuyền chọn trong 3 đồng đội
  tiến cao nhất" — câu này copy từ header lỗi thời `sim.ts:13-14`; đã sửa.)
- **Gap thật (hẹp hơn v1):** chỉ thiếu **so sánh liên-option** (sút vs
  chuyền vs rê): lựa chọn này đang là roll-gate — sút 4% khi `canShoot`
  (`sim.ts:2236-2244`), dribble-only 35% (`sim.ts:2359`), còn lại chuyền;
  tempo thấp thì bỏ qua quyết định (`sim.ts:2203-2205`).
- **Phần KEEP làm nền:** `atomic.ts:143-234` các hàm chấm điểm
  (`evalPass`, `evalShot`, `evalTackle`, `evalAerial`, `evalPress`,
  `evalPacking`, `evalPossessionValueAdded`) — substrate scoring để
  decision utility dùng lại, không viết lại.
- **Ghi chú:** REFACTOR = thay roll-gate liên-option bằng so sánh utility,
  giữ nguyên substrate + `scorePassTarget`. Ngưỡng REPLACE (đo đạc chứng
  minh cách cũ sai) chưa đáp ứng — không tuyên bố REPLACE khi chưa có số
  đo. Làm sau L8/L6/L7, thành vòng riêng (đề xuất UTILITY-DECISION, chưa
  đánh số — xem §4), nháp → QC độc lập → A/B cổng. Không đụng trong lúc
  L8 đang chạy.

### B5 — Team Tactics → REFACTOR
- **Bằng chứng:** `types.ts` `TeamInstructions` (lineHeight, pressIntensity,
  tempo, width — 4 tham số 0–1); `team-roles.ts:22-31` 9 role
  (Goalkeeper/BuildUp/Progress/Attack/Press/HoldLine/Cover/Guard/Mark) gán
  theo vị trí + phase; `modern-football/02-formation-instruction-matrix.md`
  và `03-phase-state-machine.md` là tài liệu. (QC-1 F-N5: bản v1 ghi sai
  "8 role".)
- **Thiếu:** instruction cố định cả trận — không ai đọc tỉ số/thời gian để
  điều chỉnh (đã xếp hàng: **L10 game-state machine 2 lớp** trong
  FC27-MECHANISMS-QUEUE.md, phụ lục lineage). Không có modulation theo game state.
  (QC-1 F-C2: bản v1 ghi sai L9; lưu ý bảng Top-5 của chính file queue
  dòng 22 vẫn ghi game-state là L9 — mâu thuẫn với phụ lục lineage của
  file đó, cần sửa file queue, ngoài phạm vi cycle này.)
- **Ghi chú:** REFACTOR = L10 đã xếp hàng; không mở việc mới.

### B6 — Space (pitch control / Voronoi / passing lanes) → MISSING
- **Bằng chứng (vắng mặt):** grep `voronoi|Voronoi|pitchControl` trong
  `engine/src/` = 0 kết quả. Không có mô hình kiểm soát sân, không có lane
  chuyền dưới dạng đối tượng tính toán.
- **Mảnh đã có (không đủ thành module):** `offball.ts:248` `laneClear`
  (tia kiểm tra lane 5 m, half-width 2,5 m, PROVISIONAL); `pass.ts:270`
  `computeLeadPoint` (điểm rơi); `pass.ts:376` `scorePassTarget`.
- **Ghi chú:** Đề xuất gộp vào L6: mở rộng `scorePassTarget` bằng chất lượng
  lane (dùng `laneClear` làm hạt nhân), đo trước từ video thật rồi mới cài
  số. Không mượn Voronoi nguyên xi khi chưa chứng minh cần.

### B7 — Interaction Conflict Resolution → MISSING
- **Bằng chứng (vắng mặt):** grep `conflict|Conflict` trong `engine/src/` =
  0 kết quả. Không có module ưu tiên/đàm phán khi nhiều actor cùng muốn
  một thứ (cùng chạy tới một điểm rơi, cùng tranh một bóng lỏng).
- **Cách giải quyết hiện tại (luật cứng, rải rác):** `sim.ts:3003-3118`
  `resolvePassFlight` — interception nếu đối thủ gần bóng hơn receiver
  và < 1,5 m; receiver không tới được trong `CONTROL_RADIUS_M` (3,0 m,
  `pass.ts:20`) thì thành bóng lỏng; first-touch `controlProb` quyết định.
  Không có bước "ai được ưu tiên" tường minh.
- **Ghi chú:** Trực tiếp liên quan tới 2 cổng mở L5c (mean-lead + NOT_REACHED
  breakdowns, đo sau L8). Đề xuất: vòng đo trước, rồi thiết kế conflict
  resolver gắn vào L6 (arrival contest rules). Đây là ứng viên cho ý
  "ChatGPT làm não" đào sâu (xem §7).

### B8 — Ball Possession → KEEP
- **Bằng chứng:** `sim.ts:412-413` (carrier, possession), `sim.ts:441`
  (looseBall), `changePossession` + event `second_ball` / `take_ball`
  (`types.ts` EventType). Luồng đổi quyền sở hữu đi qua
  `resolvePassFlight` / interception / first-touch-lost.
- **Ghi chú:** Đủ tầm spec. Không đổi.

### B9 — Passing → REFACTOR
- **Bằng chứng (đã có, dày):** `pass.ts` — `PASS_SPEED_M_S = 20`
  (`pass.ts:13`), `scorePassTarget` (`pass.ts:376`), `computeLeadPoint`
  (`pass.ts:270`, DAMP-LEAD §1), `receiverReadiness` (`pass.ts:403`),
  `turnPenalty` (`pass.ts:422`), `failureErrorMeters`/`failureOffset`
  (`pass.ts:448-455`); phân loại chuyền file 61 ở
  `analysis-modules/pass-classifier.js` (ngoài engine).
- **Thiếu/sai đã đo:** through-ball **102,7/trận (L5c A/B 3 seed,
  QC-DRAFT-L8-1.md:14 — baseline hiện hành)**; con số 131,7/trận trong
  queue §2.6 là baseline khác không rõ thời điểm đo (QC-1 F-R1) — dùng
  102,7 khi nói về hiện trạng. Through-ball vẫn là nghi vấn lớn nhất của
  goals vọt; chuyền lock vào NGƯỜI nhận (targetPlayer),
  điểm rơi chỉ là lead quanh người — chưa có "chuyền vào khoảng trống"
  đúng nghĩa; mean-lead 6,31 m vs cổng ≤ 6,15 m (L5c FAIL, chờ breakdown).
- **Ghi chú:** REFACTOR trong L6 (passer-side filter §5.5 + through-ball
  gate từ video thật). Không viết lại module chuyền.

### B10 — Receiving (first touch) → REFACTOR (nhỏ; đổi từ KEEP sau QC-1, F-N4)
- **Bằng chứng (lõi đã có):** `pass.ts:403` `receiverReadiness` (tốc độ +
  thành phần lateral so với hướng bóng làm giảm readiness); `sim.ts:3040-3075`
  first-touch `controlProb` 0,6–0,99 từ first_touch/technique + pressure;
  `types.ts` Attributes có `first_touch`, `technique`.
- **Thiếu (đúng tầm spec, QC-1 F-N4):** sim **không có body-orientation
  state** — comment `pass.ts:403-406`: "the sim has no body-orientation
  state, so facing is NOT modelled"; không phân biệt nhận trước/sau/ngang
  hông; không có head-scan trước khi nhận (exporter `timeline-export.ts:33`
  ghi rõ: no head-scan, no side/back-receive). Với một module Receiving,
  thiếu hướng cơ thể + hướng nhận là thiếu sót lõi, không phải mở rộng phụ
  — nên B10 không đạt chuẩn KEEP sạch.
- **Ghi chú:** REFACTOR nhỏ, sau khi đo hướng nhận từ video thật. Lõi
  first-touch giữ nguyên.

### B11 — Dribbling → REFACTOR
- **Bằng chứng:** carrier rê trong vòng lặp riêng về phía khung thành
  (`sim.ts:759`); tốc độ rê ~3 m/s (`sim.ts:8`, header — chưa đối chiếu
  code, QC-1 F-R2); 35% quyết định là dribble-only (`sim.ts:2359`);
  event `carry` (`types.ts`).
- **Thiếu:** không có close-control / đổi hướng; không có skill move;
  không có mô hình "giữ bóng nhưng mất thăng bằng" sau 1v1 (FC27 queue
  §2.9 — đã xếp hàng, cần đo video thật).
- **Ghi chú:** REFACTOR sau L8 (ramp tăng tốc là nền cho rê bóng có thật).

### B12 — Shooting → REFACTOR
- **Bằng chứng:** `sim.ts:209` `shotQualityEst`; sút 2 tầng — kick-time
  chỉ quyết accuracy (on-target hay không), GK contest ở arrival
  (`resolveShotFlight` + `gkSaveProb`, `sim.ts:3118`); xG theo từng loại
  sút (Stage H, QC-1 F-C5 — bản v1 ghi sai "q × 0,22" cho mọi loại, số
  này chỉ còn đúng cho header): box shot `q × 0,045` (`sim.ts:2289`),
  long shot `q × 0,10` (`sim.ts:2333`), FK `q × 0,10` (`sim.ts:3507`),
  header `qHeader × 0,22` (`sim.ts:3676`).
- **Thiếu/sai đã đo:** on-target ~50% (thật ~33%), save ~87% (thật ~70%)
  — tích số gần đúng nhưng từng thành phần lệch (FC27 queue §2.7);
  cần joint-calibrate accuracy + save cùng lúc (đã xếp hàng).
- **Ghi chú:** REFACTOR = joint calibration đã xếp hàng; không mượn pGoal
  của EA (BLANK).

### B13 — Pressing → REFACTOR
- **Bằng chứng:** press theo bán kính `15 + pressIntensity × 20` m
  (`sim.ts:996-1034`); episode + solo/coordinated
  (`pressCoordinatedEpisodes` khi có presser khác trong 5 m lúc bắt đầu);
  event `press` khi < 10 m (`sim.ts:1015`); metrics pressEffective/
  pressBypassed; `atomic.ts:197` `evalPress`.
- **Thiếu/sai đã đo:** press = ở trong radius là press — quá thường + lỏng;
  GSR: pressDist share 38% engine vs 14,8% thật; không có contain posture;
  pressing là pre-positioning (122/141 episode mở ≤ 0,5 s sau khi nhận bóng).
  Không có trigger chọn lọc (khoảng cách + lane + số người + tỉ số/thời gian).
- **Ghi chú:** REFACTOR = **L7 đã xếp hàng** (pressing là positioning +
  trigger chọn lọc). Không mở việc mới.

### B14 — Marking → REFACTOR
- **Bằng chứng:** `sim.ts:263` `defState` có `Marking`; `sim.ts:285`
  `markTarget` (mark stickiness, Stage E); role `Mark`
  (`team-roles.ts:31`); attribute `marking` có trong bộ FM84.
- **Thiếu:** không có hệ gán mark target tường minh (ai kèm ai, khi nào
  đổi người kèm); mark chỉ là một defState trong lúc di chuyển, không có
  module chọn mục tiêu kèm.
- **Ghi chú:** REFACTOR nhỏ; ưu tiên thấp — làm sau L7 (pressing) vì kèm
  người và pressing dùng chung trigger/không gian.

### B15 — 1v1 Duels → REFACTOR
- **Bằng chứng:** `atomic.ts:182` `evalTackle` (thắng/thua), `atomic.ts:189`
  `evalAerial`; tackle check mỗi 900 tick trong 2,5 m (`sim.ts:2012-2018`);
  corner là aerial-duel zone (`corner.ts:47-49`).
- **Thiếu:** chỉ 2 kết cục thắng/thua; không có "giữ bóng nhưng mất thăng
  bằng" (FC27 queue §2.9 — đã xếp hàng, chỉ cho carrier đủ
  Balance/Agility/Dribbling, xác suất + thời gian stumble đo từ video thật).
- **Ghi chú:** REFACTOR = mục §2.9 đã xếp hàng; không mở việc mới.

### B16 — Movement Intent + Physics → REFACTOR (đang chạy: L8)
- **Bằng chứng:** `offball.ts` — run model M1/M2 (caps, `m1Direction`,
  `m1BuildUpDirectionBackLine` §3, `m2Direction`, `attackRunGate`,
  `runBranchFromDir`, `secondLastAttackX`, `wallClampTargetX`);
  `modern-football/off-ball-movement-around-carrier-spec.md` +
  `offball-100/` (carrier doctrine); `pass.ts:65` `accelTau` +
  `pass.ts:80` `rampedAvgSpeed` (L8, đang implement); `sim.ts:853`
  `movePlayer`, `sim.ts:739` `resetL8State`, `vCurr`/`headingCurr`.
- **Thiếu/sai đã đo:** stand 28,8% vs thật 7,5% (L5c A/B); pre-L8 tốc độ
  đạt ngay trong 1 tick, không middle gear, không ramp; receiver static
  20,7% (L5c).
- **Ghi chú:** REFACTOR = **L8 đang chạy**. Không mở việc mới; chờ A/B L8.
  Các mục `accelTau`/`rampedAvgSpeed` (`pass.ts:65,80`), `resetL8State`
  (`sim.ts:739`), `vCurr`/`headingCurr` chỉ có ở working tree sau L8,
  không có ở L5c (QC-1 F-N2).

### B17 — Goalkeeper → REFACTOR
- **Bằng chứng:** `gk.ts` — `gkReachM` (`gk.ts:50`), `gkSaveProb`
  (`gk.ts:83`), `gkCatchProb` (`gk.ts:121`), `gkDistributionProb`
  (`gk.ts:128`), `isOneOnOne` (`gk.ts:138`); states Standing/Preparing/
  Diving/Coming Out/Holding/Distributing (danh sách IMPLEMENTED vs NOT
  IMPLEMENTED ở header `gk.ts:1-40`); parry → rebound/corner đã có.
- **Thiếu:** `toGK = 0` — GK recycle chưa có (design d3-gk chưa quyết,
  deferred); FK **CÓ wall** (bản v1 ghi sai "FK không wall" — wall dựng
  trong `takeFreeKick`: `wallCands` `sim.ts:3516`, wall check khi bóng qua
  9,15 m `sim.ts:2971-2973`, wall hold override `sim.ts:764`; wall đã có
  từ L5c); gap còn lại của FK là **không GK set** (`takeFreeKick` không
  đặt vị trí GK); `rushing_out`/`punching`/`kicking`/`throwing`/
  `communication` BLANK; không có clip GK dive.
- **Ghi chú ngoài phạm vi:** claim "FK không wall" trong queue §2.11 cũng
  sai y hệt (nguồn gốc của lỗi v1) — cần sửa trong file queue, ngoài cycle
  dir này nên báo parent xử lý, mapping không tự sửa file ngoài phạm vi.
- **Ghi chú:** REFACTOR; distribution về build-up chỉ cài SAU khi quyết
  design d3-gk (FC27 queue §2.10).

### B18 — Referee → REFACTOR
- **Bằng chứng:** phạm lỗi từ tackle thất bại 15% (0,25× trong box,
  `sim.ts:2049-2069`); phân loại intent counter-stop / dangerous-stop /
  buildup-stop / other (`sim.ts:2074-2095`, M60–M62); thẻ theo từng lỗi
  `pCard = 0,28 × (0,5 + aggression/20)` (`sim.ts:2097-2115`); thẻ vàng
  thứ 2 → đỏ (chỉ ghi nhận, **10v11 không implement**); penalty 25% roll
  khi phạm lỗi trong box (`sim.ts:2126`: `distToOwnGoal < 18 &&
  rng.chance(0.25)`; `sim.ts:3267` chỉ là comment đầu hàm `takePenalty`
  về "handball-style" — bản v1 trích sai dòng, QC-1 F-N3);
  `types.ts` EventType có foul/free_kick/penalty/yellow_card/red_card.
- **Thiếu:** phạm lỗi chiến thuật là quyết định có chủ ý thì CHƯA có
  (D8 PARKED trong FC27 queue §2.18 — chỉ có intent classification sau
  khi lỗi xảy ra, không có decision phạm lỗi trước); không có luật lợi
  thế (chỉ một comment "nominal advantage" ở `sim.ts:1328`, không phải
  luật); handball/DOGSO/SPA ngoài phạm vi; VAR BLANK.
- **Ghi chú:** REFACTOR; tactical-foul decision đã xếp hàng (D8 PARKED),
  cần đo tỉ lệ từ trận thật rồi mới cài.

### B19 — Sim Loop 30Hz → KEEP
- **Bằng chứng:** `types.ts` `MatchConfig.ticksPerSecond = 30`;
  `sim.ts` header "Fixed timestep 30 Hz"; seeded RNG
  (`rng.ts`, 26 dòng); deterministic + A/B paired-seed (L5c).
- **Ghi chú:** Sakura đã hơn mức blueprint yêu cầu (FC27 queue §2.1/§2.2:
  tick/determinism đã hơn; slider chỉnh tay là công cụ người chơi, không
  phải cơ chế sim — không mượn). KEEP.

### B20 — Backtest → MISSING (có nền harness, chưa có module)
- **Bằng chứng (vắng mặt):** grep `backtest|Backtest` trong `engine/src/` =
  0 kết quả. Không có API backtest, không có module backtest.
- **Nền đã có (không đủ thành module):** suite `node --test`
  (`engine/test/`, 25 file, 139/141); script đo `measure-*.ts` + A/B
  paired-seed (L5c); so sánh video thật GSR (SoccerTrack); pipeline
  `stats-pipeline.ts` L0–L7 + `analytics.ts`.
- **Ghi chú:** Đề xuất mục mới chưa đánh số: formalize harness thành module backtest
  (chạy scenario + so cổng + báo cáo), kèm fixture kiểu SCN. Không dựng
  server API (xem §5 — loại API POST/GET).

### B21 — QA / Regression → KEEP
- **Bằng chứng:** `engine/test/` 25 file test (amend-d, ball-physics,
  basic-rules, corner, d3-gk, d4-fields, defending, event-contract,
  freekick, gk, goalkick, l8-accel-ramp, l8-ramp-coupling, offball-runs,
  offside-line, pass, penalty, restart-takers, restarts, set-pieces, sim,
  stats-pipeline, team-roles, throwin, timeline-export);
  suite 139/141; event-contract test (file 66); checklist regression
  14 chân lý S-01–S-14 (FC27-MECHANISMS-QUEUE.md) bắt buộc trước mọi
  refactor lớn; QC độc lập theo vòng.
- **Thiếu (mở rộng):** chưa có fixture scenario đặt tên kiểu SCN-001→006
  (scenario fixtures đang xếp hàng, chưa đặt tên — parent summary).
- **Ghi chú:** KEEP lõi QA; bổ sung SCN-style fixtures vào mục BACKTEST-HARNESS cùng B20.

### B22 — Fatigue & Performance Engine → REFACTOR (điền từ toàn văn 2026-11-08)
- **Spec:** module 22 trong danh sách §2 của Spec (`chatgpt-blueprint-2d-full.md`
  dòng 988); Phase 5 mục 31 "Fatigue" (§32); §15 Fatigue Test ("Thể lực
  ảnh hưởng vận động").
- **Bằng chứng (nền đã có, dày):** `energy` mỗi cầu thủ, 100 lúc tươi
  (`sim.ts:234`, `sim.ts:461`); hao theo effort/stamina (`sim.ts:1038-1067`,
  energy cuối trận 61,7, mục tiêu 50–65); `energyFactor` 0,55–1,00, chấn
  thương halved (`sim.ts:508-509`, định nghĩa một lần ở `atomic.ts:60`
  `fatigueFactor`); nối vào tốc độ di chuyển (`sim.ts:866-872` `baseSpeed`
  = công thức pace × `energyFactor`, L8 giữ nguyên; `pass.ts:49,57`
  `jogSpeedMS`/`sprintSpeedMS` nhận `energy`, dùng ở `sim.ts:2417-2418`),
  chất lượng sút (`sim.ts:2215,2252,2314`), chấm điểm tackle
  (`sim.ts:2029` qua `atomic.ts`), rủi ro chấn thương khi energy < 25
  (`sim.ts:1924-1933`); script đo `engine/measure-fatigue.ts`.
- **Thiếu (đúng tầm spec):** KHÔNG nối vào tần suất press — khối press
  (`sim.ts:996-1034`) không đọc `energy` (grep rỗng); KHÔNG nối vào tỉ lệ
  lỗi — `unforcedErrors` tăng theo khoảng cách (`sim.ts:2780`) và xác suất
  chạm bóng (`sim.ts:3063`), không có hạng energy; H2 press fade chỉ
  −1,7% (queue §2.12); KHÔNG có test riêng về fatigue/energy (không file
  test nào tên fatigue/energy trong `engine/test/`).
- **Ghi chú:** REFACTOR = nối `energyFactor` vào press + lỗi sai, thêm
  Fatigue Test, đo fade H2 thành cổng riêng — **đã xếp hàng: queue §2.12
  "Mệt mỏi nhìn thấy được trong hành vi"**, không mở việc mới. Lưu ý đối
  chiếu queue: mục (b) của §2.12 ("tốc độ sprint") — code hiện tại ĐÃ nối
  (`sim.ts:866-872`, `pass.ts:49,57`) — queue ghi (b) như việc chưa làm;
  cần parent/QC xác nhận lại trước khi gạch (b), mapping không tự gạch.

### B23 — Match Analytics Engine → REFACTOR (điền từ toàn văn 2026-11-08)
- **Spec:** module 23 trong danh sách §2 của Spec (dòng 989); §29
  Interaction Analytics (attacking / defending / collective / individual);
  §10 Match Analytics (lượt 1); §28 backtesting (kết quả gắn với metrics).
- **Bằng chứng (nền đã có):** `analytics.ts` — `analyse()` chỉ đếm 7 chỉ
  số từ event log (goals, shots, passes, passesFailed, passCompletion,
  xgSum, possessionChanges; `analytics.ts:5-15`); `stats-pipeline.ts`
  L0–L7 (`buildStatsReport`, per-phase passes/shots/xG/goals/tackles/
  fouls/offsides/corners/saves + pass class + flag calibration,
  `stats-pipeline.ts:133-206`); counters trong sim (`progPass`,
  `lineBreakPass`, `keyPass`, `pressEffective`, `pressBypassed`,
  `sim.ts:461`); `analysis-modules/` tính shape (width/depth/compactness/
  rest-defence) từ timeline (`shape-from-positions.js`) — nhưng đó là
  **phân tích trên timeline xuất ra, không phải module của engine**
  (cùng phân biệt như B3/chains — không tính).
- **Thiếu (đúng tầm §29):** grep `third-man|thirdMan|supportAvailab`
  trong `engine/src/` + `analysis-modules/` + `chains/` = **0 kết quả** —
  không đâu tính third-man combinations hay support availability; các mục
  §29 khác cũng vắng: rest defence quality (chỉ có ở analysis-modules
  trên timeline thật, không tính cho engine), transition reaction,
  tactical compliance, decision quality, receiving quality, pressure
  resistance; `analytics.ts` tự thân chỉ là 7 con số đếm event.
- **Ghi chú:** REFACTOR = mở rộng `stats-pipeline.ts`/`analytics.ts`
  bằng các metric tương tác §29 tính từ event của engine (không đếm lại
  bằng tool ngoài). Đề xuất gộp vào mục BACKTEST-HARNESS (chưa đánh số,
  xem §4) — metric §29 là đầu ra của harness; không mở bucket mới.

### B24 — Simulation Replay & Debug Engine → REFACTOR (điền từ toàn văn 2026-11-08)
- **Spec:** module 24 trong danh sách §2 của Spec (dòng 990); §18 yêu
  cầu regression (initial state hash, final state hash, event sequence,
  interaction sequence, metric output; test cùng seed → cùng kết quả);
  Blueprint Part VI có endpoint replay; cấu trúc project đề xuất thư mục
  `replay/` (ReplayRecorder, ReplayPlayer, StateHash).
- **Bằng chứng (nền đã có):** `replay.ts` (29 dòng) — `snapshotAt` /
  `eventsUpTo` / `replayAt`: khôi phục từ snapshot đã ghi + events, không
  chạy lại AI; snapshot mỗi 30 tick (`sim.ts:37-38`); có test
  (`sim.test.ts:56` "replay seek returns the recorded snapshot, without
  re-running AI"); viewer seek dùng module này.
- **Thiếu (đúng tầm spec):** grep `stateHash|StateHash` trong
  `engine/src/` = **0 kết quả** — không có hash trạng thái, nên không
  kiểm được "cùng seed → cùng kết quả" bằng máy ở mức hash; không có
  interaction sequence (engine chỉ có events, không có đối tượng
  Interaction); test determinism same-seed **ĐÃ CÓ** (`sim.test.ts:35-42`:
  "same seed + config + version gives identical event trace", 2 run seed
  123, deepEqual events + snapshots + score) — nhưng chỉ chạy 180 s /
  5.400 tick (3 phút), chưa phải full 90 phút; các hit "deterministic"
  khác trong test chỉ là shape/assignment (`pass.test.ts:99`,
  `team-roles.test.ts:48`); không có tooling debug (step-through, state
  inspector).
- **Ghi chú:** REFACTOR = thêm state hash + mở rộng test determinism
  same-seed lên full 90 phút + debug tooling tối thiểu. Đề xuất gộp vào mục BACKTEST-HARNESS (chưa
  đánh số, xem §4) — regression §18 là phần kiểm chứng của harness.
  Không đụng B21 KEEP (suite 139/141 vẫn là nền).

## Tổng hợp số lượng

| Verdict | Số module | Danh sách |
|---|---|---|
| KEEP | 5 | B1, B2, B8, B19, B21 |
| REFACTOR | 15 | B4, B5, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B22, B23, B24 |
| REPLACE | 0 | (không còn module REPLACE sau QC-1 — B4 hạ xuống REFACTOR, F-C1) |
| MISSING | 4 | B3, B6, B7, B20 |
| BLANK | 0 | (B22–B24 đã điền từ toàn văn 2026-11-08 — không còn BLANK) |
| **Tổng** | **24** | |

Nhận xét: blueprint **không mang module nào hoàn toàn mới ngoài 4 mục
MISSING**; 20/24 module đã có trong engine ở mức KEEP/REFACTOR.
Phần lớn giá trị của blueprint nằm ở **cách tổ chức lại** (tách perception,
conflict resolution, space thành module riêng) chứ không phải ở cơ chế mới.
Ba module điền sau (B22–B24) đều là REFACTOR trên nền đã có — không đổi
kết luận này, chỉ làm rõ thêm: fatigue, analytics và replay đều đã có
substrate, thiếu phần nối hành vi / metric tương tác / hash kiểm chứng.

## §4 — Ý nào gộp vào hàng đợi FC27 (đề xuất xếp hàng)

| Ý blueprint | Xếp vào | Lý do / điều kiện |
|---|---|---|
| B3 Perception/scan | **Mới — chưa đánh số** (sau L10) | Tên làm việc: PERCEPTION. Thiết kế trước; PROVISIONAL cho tới khi đo được scan từ video thật. Không cài số mù. Chưa đánh số vì bucket L11+ đã có trong queue (QC-1 F-C3) — tách bucket rồi mới đánh số, cần ba duyệt. |
| B7 Conflict resolution | **Gắn L6** (vòng đo trước) | Đo mean-lead + NOT_REACHED breakdowns sau L8 trước, rồi thiết kế resolver. |
| B6 Passing lanes | **Gộp L6** | Mở rộng `scorePassTarget` bằng chất lượng lane; `laneClear` làm hạt nhân. |
| B4 Utility decision | **Mới — chưa đánh số** (sau L10) | Tên làm việc: UTILITY-DECISION. Vòng riêng, rủi ro cao, nháp → QC → A/B. Dùng lại `atomic.ts` + `scorePassTarget` làm substrate. Verdict REFACTOR (QC-1 F-C1), không phải REPLACE. Chưa đánh số vì bucket L11+ (QC-1 F-C3). |
| B20 Backtest harness + SCN fixtures | **Mới — chưa đánh số** | Tên làm việc: BACKTEST-HARNESS. Formalize measure scripts + A/B thành module; rẻ, giúp mọi vòng sau. Chưa đánh số vì bucket L11+ (QC-1 F-C3). |
| B22 Fatigue & Performance | **§2.12 (đã có)** | "Mệt mỏi nhìn thấy được trong hành vi" — nối `energyFactor` vào press + lỗi sai, thêm Fatigue Test, đo fade H2 thành cổng riêng. Lưu ý: mục (b) "tốc độ sprint" của §2.12 — code hiện ĐÃ nối (B22) — cần parent/QC xác nhận trước khi gạch (b). |
| B23 Match Analytics (§29) | **Gộp BACKTEST-HARNESS (chưa đánh số)** | Metric tương tác §29 là đầu ra của harness — mở rộng `stats-pipeline.ts`/`analytics.ts`, không mở bucket mới. Không tính shape metrics của `analysis-modules/` (phân tích timeline, không phải engine). |
| B24 Replay & Debug (§18) | **Gộp BACKTEST-HARNESS (chưa đánh số)** | Regression §18 (state hash + test determinism full 90 phút + debug tối thiểu) là phần kiểm chứng của harness. Replay playback + test determinism same-seed 180 s đã có, giữ nguyên. |
| B13 Pressing triggers | **L7 (đã có)** | Không mở mới. |
| B16 Movement physics | **L8 (đang chạy)** | Không mở mới. |
| B5 Game-state modulation | **L10 (đã có)** | Không mở mới. Sửa sau QC-1 F-C2: bản v1 ghi sai L9. Lưu ý: bảng Top-5 của file queue (dòng 22) vẫn ghi game-state là L9 — mâu thuẫn với phụ lục lineage của chính file đó (L9 = Inspire, L10 = game-state); cần sửa file queue (ngoài phạm vi cycle này, báo parent). |
| L9 Inspire (PES 2021) | **L9 (đã có — bị v1 làm rơi)** | Đồng đội phản ứng theo playstyle của carrier. Blueprint không đóng góp gì mới cho mục này — ghi vào để bảng không rơi mất mục đã xếp hàng (QC-1 F-C2). |
| B17 GK distribution | **d3-gk (đang mở)** | Chỉ sau khi quyết design GK recycle. |
| B18 Tactical foul decision | **D8 PARKED (đã có)** | Đo tỉ lệ từ trận thật rồi mới cài. |
| B15 Off-balance 1v1 | **§2.9 (đã có)** | Đo video thật trước. |
| B12 Joint calibration shot/save | **§2.7 (đã có)** | Hiệu chuẩn cùng lúc, không mượn pGoal EA. |
| B9 Pass vào khoảng trống | **§2.6 (đã có)** | Đặt cổng through-ball/trận từ video thật trước khi siết scoring. |
| B10/B11 mở rộng (side/back-receive, close control) | **Park** | Chờ bằng chứng video thật; không thiết kế mù. (B10 nay là REFACTOR nhỏ sau QC-1 F-N4, vẫn Park.) |
| B14 Marking assignment | **Sau L7** | Dùng chung trigger/không gian với pressing. |

## §5 — Ý nào LOẠI (không lấy)

| Ý | Lý do loại |
|---|---|
| Viết engine mới theo blueprint (Sprint 0–7, mốc "trận 2D 22 cầu thủ") | Vi phạm luật MỘT engine duy nhất. Engine đã chạy full 11v11; mốc 2D là bước lùi. Chỉ REPLACE trong engine hiện tại. |
| Backtest API server POST/GET /api/simulations | Sakura không có server; backtest là script local + suite. Lấy ý harness (mục BACKTEST-HARNESS), bỏ API. |
| Slider chỉnh tay / cơ chế bấm tay | Không có trong toàn văn (grep "slider" = 0 kết quả, kiểm 2026-11-08) — không còn gì để loại; đóng mục này. Công cụ người chơi, không phải cơ chế sim (FC27 queue "KHÔNG mượn"). |
| Mọi con số/thuật toán của blueprint (5 quyết định kiến trúc, 4 quyết định pre-code, quy tắc "không được phá vỡ", 6 kịch bản test, công thức planning/pressing/third-man) | **ĐÃ ĐỌC — xem §8 (điền từ toàn văn 2026-11-08).** Không còn BLANK ở mục này; 6 kịch bản §20 trùng bộ SCN-001→006; công thức planning (§9), conflict (§10), passing (§11), pressing (§12), third-man (§13) đã có nội dung — số/trọng số trong đó là placeholder cần hiệu chuẩn, không cài mù. |
| "Simulation First, Visualization Second" | KHÔNG loại — nguyên tắc này KHỚP luật nhà (UI chỉ đọc output engine). Ghi nhận là điểm đồng thuận, không phải ý mới. |

## §6 — Top 5 ý đáng lấy nhất + Top 3 xung đột

### Top 5 ý đáng lấy nhất
1. **B3 Perception/scan (MISSING)** — mảnh thiếu lớn nhất cho "cầu thủ biết
   suy nghĩ"; mở đường cho decision có căn cứ thay vì roll mù. Điều kiện:
   đo được scan từ video thật trước.
2. **B7 Conflict resolution (MISSING)** — formalize arrival contest; đánh
   thẳng vào 2 cổng mở L5c (mean-lead, NOT_REACHED). Rẻ hơn B3 vì luật cứng
   đã có sẵn trong `resolvePassFlight`.
3. **B6 Passing lanes (MISSING)** — mở rộng `scorePassTarget`; hạt nhân
   `laneClear` đã có; gắn L6 nên không tốn vòng mới.
4. **B4 Utility decision (REFACTOR)** — thay roll-gate liên-option (sút/
   chuyền/rê) bằng so sánh utility; scoring pass-target đã có sẵn
   (`scorePassTarget` + argmax) nên không viết lại từ đầu. Rủi ro cao
   nhất trong Top 5, để sau L8/L6/L7 (mục mới chưa đánh số — xem §4).
   (Sửa lý do sau QC-1 F-C1: bản v1 ghi sai "bỏ roll mù".)
5. **B20 Backtest harness (MISSING)** — formalize cái đã có (suite + measure
   + A/B) thành module; rẻ, giúp mọi vòng sau đo nhanh hơn.

### Top 3 xung đột (cần ba/Architect biết trước khi lấy ý nào)
1. **Một-engine vs blueprint-viết-mới:** Blueprint được viết như một engine
   TypeScript mới (Sprint 0–7, mốc trận 2D). Lấy nguyên xi = sim song song
   thứ hai — cấm. Chỉ lấy từng module về REPLACE/REFACTOR trong Sakura.
   (ChatGPT cuối lượt 4 tự đề nghị migration plan thay vì song song — điểm
   này khớp luật nhà.)
2. **2D-first vs contract 3D-viewer:** Mọi module mới phải giữ nguyên event
   contract file 66 + snapshot 1/s + timeline-v1 export (viewer đọc thẳng).
   Contract của blueprint (player/ball/team/world/interaction/event) còn
   BLANK chi tiết — chưa chứng minh được tương thích, không giả định.
3. **Quyết định mù — ĐÃ ĐỌC (toàn văn 2026-11-08, xem §8):** 5 quyết định
   kiến trúc cố định (§19) + 4 quyết định pre-code (mục C) + 12 quy tắc
   "không được phá vỡ" (§33) nay đã có nội dung đầy đủ, đối chiếu luật nhà
   ở §8. Kết quả: **không có xung đột cứng nào với luật nhà** — nhưng 3
   quy tắc blueprint đang CHƯA ĐẠT HẲN trong engine hiện tại (#3, #4, #11)
   + #12 partial (không phải lỗi của blueprint): (a) "không perfect
   information" — engine hiện cho cầu thủ biết toàn bộ state (chính là lý
   do B3 MISSING); (b) "không dùng fixed formation coordinates" — engine
   dùng bảng ANCHORS cố định theo role (M1 là hệ quả); (c) "mọi interaction
   replay + truy vết được" — thiếu state hash / interaction sequence
   (chính là gap B24). Cả bốn mục này đã được ghi thành gap trong bảng
   mapping (B3, B24, B22), không cần xung đột riêng.

## §7 — Tích hợp "ChatGPT làm não" (driver song song)

- Driver đang tiếp tục đoạn chat ChatGPT gốc bằng browser, hỏi sâu theo từng
  vòng (4 quyết định kiến trúc, conflict resolution, perception/scan,
  pressing triggers, third-man + L6, mean-lead + NOT_REACHED), lưu nguyên văn
  vào `chatgpt-brain/round-NN-*.md` + `chatgpt-brain/BRAIN-SUMMARY.md`.
- **Trạng thái lúc cập nhật (01:35 +07, theo `chatgpt-brain/BRAIN-SUMMARY.md`):
  0/5 vòng đã chạy — KẸT ở bước browser task.** Driver subagent cũng không
  có tool `browser.browse` (thử gọi 1 lần 01:31 → lỗi `Unknown tool
  browser.browse`, non-retryable). Driver đã chuẩn bị sẵn toàn bộ 5 vòng câu
  hỏi + quy trình để parent giao browser task chạy; **chưa có câu trả lời nào
  của ChatGPT** — mọi ý trong file driver là CÂU HỎI, chưa phải kết luận.
- 5 vòng đã soạn (câu hỏi + bằng chứng thật gắn theo):
  1. **round-01:** 4 quyết định kiến trúc + interaction conflict resolution
     (bằng chứng: A/B 12 PASS/5 FAIL; RS 19 + LD 18 nổ lúc KICK; throw-in 59;
     lead 6,31 m; stand 28,8%; GSR pressing).
  2. **round-02:** perception/scan (decide 90 tick; run cap 10 m; đứng yên
     dài 18,2 s; organised_attack đứng yên 50,2%; recvStatic 20,7%; recvDisp
     median 5,2 m vs thật 2,3 m).
  3. **round-03:** pressing triggers + contain — L7 (GSR: pressDist 14,8%
     vs 38%; contain 105 vs episode 141; 41% vận tốc đóng âm; 122/141 mở
     trong 0,5 s sau receipt; bóng lỏng 39%).
  4. **round-04:** third-man timing + passer-side filter — L6 (RS+LD 37/43
     cờ; E-1/E-2/E-3; Q5 5 s vs 10 s; chỉ 2/30 run kết thúc thoáng).
  5. **round-05:** mean-lead + NOT_REACHED (jog-run lead 4,32→5,11 m;
     reselection +0,31–0,39 m vs dự báo +0,13 m; NOT_REACHED 0→7,3→10,0).
- **Hệ quả cho mapping này:** không có ý mới nào từ brain-round để đưa vào
  bảng chính (chưa có trả lời). Các chủ đề 5 vòng KHỚP với các mục đã xếp
  trong bảng (B3, B7, B13/L7, B6+L6, mean-lead/NOT_REACHED) — driver hỏi sâu
  đúng chỗ mapping đã đánh dấu, không phát sinh module mới.
- **Quy tắc tích hợp (đã chốt với parent):** khi file round-*.md có TRẢ LỜI,
  đọc chúng; ý nào kiểm chứng được bằng code/số đo thì đưa vào bảng mapping
  với nguồn "ChatGPT round NN" + trạng thái PROVISIONAL cho tới khi QC xác
  minh; ý chưa kiểm chứng được ghi riêng mục "chờ kiểm chứng" dưới đây,
  không đưa vào bảng chính như kết luận. Không sửa file của driver, không
  tự hỏi ChatGPT. Quy tắc của driver: mọi trả lời ChatGPT = GIẢ THUYẾT, nhãn
  PROVISIONAL; dừng sớm nếu ChatGPT lặp ý cũ hoặc trả lời chung chung.
- **Mục "chờ kiểm chứng" (mở — cập nhật khi brain-round có trả lời):**
  - (chưa có mục nào — 0/5 vòng chạy xong; driver chờ parent giao browser task)

## §8 — Mục mở / BLANK — ĐÃ ĐIỀN từ toàn văn (2026-11-08)

Toàn văn `chatgpt-blueprint-2d-full.md` (2.205 dòng) đã về. Các mục 1–8
dưới đây đã điền xong; chỉ còn mục 9 (brain-round) đang mở. Trạng thái
đối chiếu luật nhà ghi theo từng mục: KHỚP / KHỚP HƯỚNG (đúng hướng,
chưa đủ) / CHƯA ĐẠT (engine hiện tại chưa đáp ứng — là gap đã ghi trong
bảng mapping, không phải xung đột với luật nhà).

### 8.1. Tên + nội dung 3 module B22–B24 — ĐÃ ĐIỀN
- B22 = Fatigue & Performance Engine, B23 = Match Analytics Engine,
  B24 = Simulation Replay & Debug Engine (danh sách §2 của Spec, dòng
  988–990 toàn văn). Cả ba đã có verdict + bằng chứng trong bảng chính
  (đều REFACTOR). Tổng số mới: KEEP 5 / REFACTOR 15 / REPLACE 0 /
  MISSING 4 / BLANK 0 = 24.

### 8.2. 5 quyết định kiến trúc cố định (§19 toàn văn) — ĐÃ ĐỌC
| Quyết định | Đối chiếu luật nhà / engine |
|---|---|
| Hybrid AI (cá nhân + phối hợp tập thể) | **KHỚP HƯỚNG.** Engine đã có 2 tầng (decide cá nhân + team roles/phase); tầng interaction còn mỏng (B7 MISSING). |
| Intent-based interaction (không điều khiển bằng tọa độ cứng) | **KHỚP HƯỚNG.** Engine có run intent (offball) + L8 intent-based movement; chuyền/press chưa qua intent. |
| Event-driven replanning (phản ứng với tình huống thật) | **KHỚP HƯỚNG.** Engine decide mỗi 90 tick + phản ứng event (pass release, interception…); chưa thành module replanning riêng. |
| Shared world state (không nhiều phiên bản sự thật) | **KHỚP.** Sim là single state; viewer chỉ đọc snapshot/timeline. |
| Emergent outcomes (không dựng sẵn pha bóng) | **KHỚP** luật nhà — không scripted outcome; kết quả từ decide + RNG seeded. |

### 8.3. 4 quyết định cần chốt trước khi code (mục C toàn văn) — ĐÃ ĐỌC
| Vấn đề | Quyết định blueprint | Đối chiếu |
|---|---|---|
| Agent quyết định độc lập hay đồng bộ? | Independent decisions, coordinated commit | **KHỚP HƯỚNG.** Mỗi cầu thủ decide độc lập mỗi 90 tick, Sim commit tập trung; chưa có coordinator tường minh (một phần của B7 MISSING). |
| Nhiều cầu thủ tranh cùng một hành động? | Central interaction resolver | **CHƯA CÓ — B7 MISSING.** Engine giải quyết bằng luật cứng rải rác, không có resolver trung tâm. Đây là yêu cầu của blueprint (cần module mới), không phải xung đột với luật nhà. |
| Tactic thay đổi khi nào? | Tactical phase + event-triggered replanning | **KHỚP HƯỚNG.** Phase machine đã có (file 87 §7); game-state modulation là L10 chưa làm. |
| Viewer có quyền điều khiển cầu thủ? | Không, chỉ nhận simulation snapshots | **KHỚP** luật nhà (UI chỉ đọc output engine). |

### 8.4. Quy tắc "không được phá vỡ" (§33 toàn văn, 12 quy tắc) — ĐÃ ĐỌC
| # | Quy tắc | Đối chiếu |
|---|---|---|
| 1 | Không viết scripted match outcomes | **KHỚP** luật nhà. |
| 2 | Không dùng nearest-player logic làm nền tảng cho mọi quyết định | **KHỚP HƯỚNG.** Engine đã role-aware scoring (B4) nhưng vẫn còn logic nearest ở vài chỗ (presser gần nhất, interception gần bóng hơn — B7/B13); chưa sạch hẳn. |
| 3 | Không dùng fixed formation coordinates làm vị trí cố định | **CHƯA ĐẠT trong engine.** Engine dùng bảng ANCHORS cố định theo role (M1 là hệ quả). Luật nhà không bắt buộc anchors, nhưng rule này của blueprint thì engine chưa đạt — ghi nhận là gap (liên quan M1), không phải xung đột luật. |
| 4 | Không để cầu thủ có perfect information | **CHƯA ĐẠT.** Engine hiện cho perfect info — chính là lý do B3 MISSING. Rule này là đích, không phải hiện trạng. |
| 5 | Không để tất cả agent ra quyết định giống nhau | **KHỚP.** Attributes + role scoring khác nhau theo cầu thủ. |
| 6 | Không để viewer can thiệp simulation state | **KHỚP** luật nhà. |
| 7 | Không để tactical controller trực tiếp teleport cầu thủ | **KHỚP.** `movePlayer` + ramp L8; không teleport. |
| 8 | Không để interaction thay đổi possession thiếu event | **KHỚP.** `changePossession` + events đi kèm. |
| 9 | Không hardcode tỷ lệ chuyền bóng, số bàn thắng hoặc kết quả | **KHỚP** luật nhà (cờ file 54, BLANK file 62). |
| 10 | Không tuyên bố hoàn thành nếu chưa có QA evidence | **KHỚP** luật nhà (QC độc lập, verify-on-disk). |
| 11 | Mọi interaction phải có thể replay và truy vết | **CHƯA ĐẠT HẲN.** Replay có (B24) nhưng thiếu state hash + interaction sequence — partial. |
| 12 | Mọi module phải có unit test, integration test và regression test phù hợp | **CHƯA ĐẠT HẲN.** Suite 139/141; nhưng fatigue không có test riêng (B22), B24 thiếu determinism test full 90 phút (đã có test same-seed 180 s, `sim.test.ts:35-42`) — partial. |

**Kết luận §8.2–8.4: không có xung đột cứng nào giữa blueprint và luật
nhà.** 3 quy tắc chưa đạt hẳn (#3, #4, #11) + #12 partial đều đã được ghi
thành gap trong bảng mapping (B3, B24, B22) — lấy blueprint không tạo
thêm xung đột mới, chỉ làm rõ thêm các gap đã biết.

### 8.5. 6 kịch bản kiểm thử — ĐÃ ĐỌC: CÙNG MỘT BỘ
6 scenario §20 (lượt 3: 3v2 Overload, Third-man Combination, Pressing
Trap, Counterattack, Defensive Shifting, Second-ball Contest) **trùng
khớp** 6 fixture SCN-001→006 của Blueprint (mục 17) — cùng tên, cùng
mục đích kiểm. Không có hai bộ khác nhau. SCN fixtures vẫn chưa có trong
engine (B21 ghi nhận) — đề xuất vào BACKTEST-HARNESS (§4).

### 8.6. Công thức thuật toán — ĐÃ ĐỌC (nội dung có, số là placeholder)
- Planning (§9): `evaluateInteraction` = tactical 0,30 + spatial 0,25 +
  expectedSuccess 0,20 + urgency 0,15 − risk 0,10. Blueprint tự ghi
  weights là placeholder for calibration, không phải hằng số bóng đá —
  **không cài mù**, hiệu chuẩn sau.
- Conflict resolution (§10): 7 bước (space ownership claims → role →
  priority → primary occupant → redirect → recalc lanes → commit).
- Passing (§11): 9 bước đánh giá mỗi ứng viên + chọn utility cao nhất.
- Pressing (§12): 10 bước (trigger → presser → direction → cover-shadow
  → secondary → cover → bảo vệ lane trung lộ → line → monitor → re-evaluate).
- Third-man (§13): mô tả luồng A→B, C chạy vào khoảng trống, defenders
  phản ứng từng interaction độc lập (không có công thức số).
- Các công thức này là input cho vòng thiết kế (đặc biệt B7/L6, B4),
  không phải số để cài trực tiếp.

### 8.7. Chi tiết sprint + cổng — ĐÃ ĐỌC
- Sprint 0–7 (§21): 0 Architecture, 1 Interaction Foundation, 2 Movement
  & Decision, 3 Tactical Intelligence, 4 Advanced Interactions, 5 Spatial
  Intelligence, 6 Full Match, 7 Validation & Backtesting.
- Cổng G0–G5 (Part IX): G0 Contract Approved, G1 Interaction Foundation,
  G2 Tactical Behaviour, G3 Complete Match, G4 Backtesting, G5 Production
  Integration; mỗi cổng cần test results + replay + defect report +
  Architect approval, không pass bằng nhìn mắt.
- **Lưu ý tránh nhầm:** G0–G5 của blueprint là gate kỹ thuật nội bộ,
  KHÁC cổng G1/G2/G3 của nhà (đặc tả/staging/production) — không thay
  cổng deploy nhà; khi dùng phải ghi rõ "G-blueprint" để khỏi lẫn.

### 8.8. Chi tiết code contract — ĐÃ ĐỌC
Part B §§1–8 toàn văn: cấu trúc project đề xuất (`core/agents/tactics/
spatial/interactions/physics/rules/events/analytics/replay/backtest/
viewer/tests`), primitives, contract player/ball/team/world/interaction/
event (đủ trường, trích được). **Cảnh báo tương thích (giữ nguyên từ
xung đột #2):** contract blueprint có đối tượng Interaction/WorldState
riêng, khác event contract file 66 của nhà — chưa chứng minh tương thích;
mọi module mới lấy từ blueprint phải giữ nguyên event contract file 66 +
snapshot 1/s + timeline-v1 export. Đối chiếu contract là việc của vòng
thiết kế, không làm trong mapping này.

### 8.9. Brain-round — ĐANG MỞ
Đang chờ file `chatgpt-brain/round-NN-*.md` từ driver (xem §7).

## Đề xuất bước tiếp theo (cho parent/ba)

1. **Toàn văn đã lấy xong** (`chatgpt-blueprint-2d-full.md`, 2026-11-08
   ~01:45 +07); B22–B24 + §8 đã điền, chờ QC-3 hẹp phần bổ sung trước
   khi chốt §4. Không còn BLANK nào trong mapping ngoài brain-round (§7).
2. **Không mở vòng mới ngay.** L8 đang chạy; L6/L7 đã xếp hàng. Các ý mới
   (PERCEPTION / UTILITY-DECISION / BACKTEST-HARNESS) chỉ xếp hàng, không chen ngang vòng đang chạy.
3. **Ưu tiên đo trước:** mean-lead + NOT_REACHED breakdowns (sau L8) là tiền
   đề cho B7; scan từ video thật là tiền đề cho B3.
4. **Khi brain-round về:** cập nhật §7 + mục "chờ kiểm chứng", rồi re-QC hẹp
   phần bổ sung trước khi đưa vào bảng chính.

## Changelog sửa theo QC-1 (QC-MAPPING-1.md, verdict FAIL 2026-11-08 ~01:50 +07)

- F-C1: B4 REPLACE → REFACTOR; viết lại bằng chứng (role-aware scoring mọi
  đồng đội + argmax; gap thật chỉ là roll-gate liên-option).
- F-C2: game-state L9 → L10; thêm hàng Inspire L9 (v1 làm rơi); ghi mâu
  thuẫn nội bộ file queue (Top-5 table dòng 22 vẫn ghi L9).
- F-C3: L11/L12/L13 → chưa đánh số (PERCEPTION / UTILITY-DECISION /
  BACKTEST-HARNESS), chờ tách bucket L11+.
- F-C4: B17 bỏ "FK không wall" (wall đã có từ L5c); gap còn lại: không GK
  set cho FK. Queue §2.11 cũng sai — báo parent sửa file queue.
- F-C5: B12 xG đủ 4 thang (box 0,045 / long 0,10 / FK 0,10 / header 0,22)
  + Stage H.
- F-N1: test files 19 → 25, liệt kê đủ.
- F-N2: chuẩn trích dẫn đổi sang working tree lúc mapping + md5
  sim.ts/pass.ts; ghi rõ mục L8-only ở B16.
- F-N3: roll penalty 25% trích đúng sim.ts:2126.
- F-N4: B10 KEEP → REFACTOR (nhỏ).
- F-N5: 8 role → 9 role.
- F-N6: B3 sửa câu grep (head-scan timeline-export.ts:33,557; vision
  types.ts:8, sim.ts:2677, stat-provenance.ts:39).
- F-R1: through-ball dùng baseline L5c A/B 102,7 (131,7 ghi rõ nguồn queue,
  baseline không rõ).
- F-R2: tốc độ rê trích sim.ts:8 kèm "(header — chưa đối chiếu code)".
- F-R3: ghi chú GSR chưa re-QC từ dữ liệu thô (ở § "Trạng thái engine lúc
  mapping").
- Tổng số sau fix: KEEP 5 / REFACTOR 12 / REPLACE 0 / MISSING 4 / BLANK 3 = 24.

## Changelog điền B22–B24 + §8 từ toàn văn (2026-11-08, sau QC-2 PASS)

- Toàn văn `chatgpt-blueprint-2d-full.md` về (browser thật, 2.205 dòng);
  backup `MAPPING-pre-b22b24-fill.bak.md` trước khi sửa.
- B22 = Fatigue & Performance Engine → REFACTOR (nền energy/energyFactor
  đã có, thiếu nối press + lỗi + test; đã xếp hàng queue §2.12; lưu ý
  mục (b) "tốc độ sprint" của §2.12 có vẻ đã nối trong code — cần
  parent/QC xác nhận trước khi gạch).
- B23 = Match Analytics Engine → REFACTOR (`analytics.ts` chỉ 7 số đếm
  event; §29 third-man/support availability grep = 0; gộp BACKTEST-HARNESS).
- B24 = Simulation Replay & Debug Engine → REFACTOR (`replay.ts` + 1 test
  đã có; thiếu state hash (grep = 0), interaction sequence, determinism
  test; gộp BACKTEST-HARNESS).
- §8 viết lại thành bản đã điền: 5 quyết định (§19), 4 pre-code (mục C),
  12 quy tắc (§33) kèm đối chiếu luật nhà từng mục — không có xung đột
  cứng; 3 quy tắc chưa đạt hẳn (#3 anchors, #4 perfect info, #11) + #12 partial
  đã là gap B3/B24/B22. §20 = SCN-001→006 (cùng bộ). Công thức §9–§13
  đã có (weights là placeholder). Sprint 0–7 + G0–G5 đã có (ghi rõ khác
  cổng G1/G2/G3 nhà). Contract Part B đã có (cảnh báo tương thích file 66
  giữ nguyên).
- §5: slider — grep toàn văn = 0, đóng mục; hàng "số chưa đọc" đổi thành
  đã đọc, trỏ §8.
- §6 xung đột #3 ("quyết định mù") đổi thành đã đọc + kết quả đối chiếu.
- Tổng số mới: KEEP 5 / REFACTOR 15 / REPLACE 0 / MISSING 4 / BLANK 0 = 24.
- Không động vào các mục đã QC PASS (B1–B21, §4 cũ, §6 Top 5, §7);
  chỉ thêm hàng B22/B23/B24 vào §4 + cập nhật §5/§6/§8/đề xuất theo
  phần điền mới. Chờ QC-3 hẹp phần bổ sung.

## Changelog sửa theo QC-3 (QC-MAPPING-3.md, verdict FAIL hẹp 2026-11-08)

- F-N7: B24 bỏ khẳng định sai "không có test determinism full-match" —
  đã có test determinism same-seed (`sim.test.ts:35-42`, 2 run seed 123,
  deepEqual events + snapshots + score), nhưng chỉ chạy 180 s / 5.400
  tick (3 phút), chưa phải full 90 phút; gap còn lại đổi thành state hash
  + interaction sequence + determinism test full 90 phút + debug tooling.
  §8.4 hàng #12 và §4 hàng B24 sửa theo. Verdict B24 REFACTOR không đổi.
- F-N8: thống nhất cách đếm "3 quy tắc chưa đạt hẳn (#3, #4, #11) +
  #12 partial" ở cả 3 chỗ (§6 #3, kết luận §8.4, changelog điền B22–B24).
- F-R5: `replay.ts` 30 dòng → 29 dòng (`wc -l` = 29).
- F-R6: nhãn hàng §5 "Mọi con số/thuật toán chưa đọc được trong toàn văn"
  → "Mọi con số/thuật toán của blueprint" (ô kết luận đã ghi ĐÃ ĐỌC).
- Chờ QC-4 hẹp verify 4 fix trên.

## Changelog sửa theo QC-4 + QC-5 (QC-MAPPING-4.md PASS, QC-MAPPING-5.md PASS 2026-11-08)

- QC-4 (hẹp, 4 fix QC-3): F-N7, F-N8, F-R5, F-R6 đều PASS; chạy thật
  `node --test test/sim.test.ts` 11/11 pass; đếm lại 5/15/0/4/0 = 24;
  md5 sim.ts/pass.ts không đổi.
- F-R7 (QC-4 Khuyến nghị): dòng Ghi chú B24 "thêm test determinism cùng
  seed" → "mở rộng test determinism same-seed lên full 90 phút" (tránh
  đọc nhầm test chưa có).
- QC-5 (hẹp, 1 fix F-R7): PASS — câu mới đúng từng chữ, câu cũ grep = 0;
  B24 không còn chỗ nào gợi ý test same-seed chưa tồn tại; đếm lại
  5/15/0/4/0 = 24.
- F-R8 (QC-5 Khuyến nghị): mục changelog này (ghi lại vòng QC-4/QC-5)
  được thêm sau QC-5, không qua vòng QC riêng — chỉ ghi lại việc đã
  QC-verified, không thêm khẳng định mới về code.
