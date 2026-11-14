# Audit Não Soccer — EP19–EP36 vs hệ thống hiện tại (scratch-gaps-B)

- Ngày: 2026-11-08. Auditor: subagent (không browser, không sửa code, không chạy suite).
- File: `cycles/cycle-blueprint-map-2026-11-08/chatgpt-brain/audit-nao-soccer/scratch-gaps-B.md`
- Trạng thái mọi kết luận EP: **PROVISIONAL**. Không ghi `green_bug_free` / `Done`.

## 0. Giới hạn nguồn — đọc trước khi dùng file này

1. **Khung, không phải toàn văn.** Nguồn EP duy nhất trên disk là
   `chatgpt-brain/nao-soccer-EP-catalog.md` (danh mục + khung mục trích từ
   browser, đoạn cũ ~491KB văn bản). Với EP19–EP36, file catalog chỉ cho
   **tên EP** (EP45/EP46 có khung 45.x/46.x, EP47–EP54 có bảng SZ/NU/DL…;
   EP19–EP36 **không có** khung mục con, không có thân EP). Toàn văn vẫn
   nằm trong 2 đoạn ChatGPT (`6aefccb8…` đoạn cũ, `6af00827…` đoạn mới).
   Vì vậy audit này là **audit ở mức tên EP + đối chiếu chéo**: mỗi EP được
   đối chiếu với (i) bảng mapping B01–B24 trong `MAPPING.md`,
   (ii) 5 vòng brain đã xong trong `BRAIN-SUMMARY.md` / `round-01…05-*.md`,
   (iii) code thật trên disk (`engine/src/`, grep trực tiếp) và
   (iv) hàng đợi `FC27-MECHANISMS-QUEUE.md` (S-01–S-14, L6/L7/L8/L9/L10).
   **Bất kỳ gap nào ghi "nội dung EP …" đều là suy luận từ tên EP, chưa
   xác minh bằng toàn văn — phải đọc lại toàn văn EP trước khi dùng gap đó
   làm cơ sở thiết kế.**
2. **Không dùng browser.** Không truy cập đoạn ChatGPT, không lấy toàn văn.
3. **Không kiểm chứng lại bối cảnh engine đã cho.** Các số L5c / L8 dưới đây
   lấy như đã cho trong task + đối chiếu nhanh trên disk (file:dòng ghi rõ).

## 1. Bối cảnh engine (lấy như đã cho, đã đối chiếu nhanh trên disk)

- L5c A/B 3 seed: **12 PASS / 5 FAIL** — offsides 14,33; throw-in 59;
  save 63,3%; mean lead 6,31 m; đứng yên 28,8% vs thật 7,5%.
- L8 accel ramp: code đã sửa trên disk nhưng **KẸT cổng suite**
  (`cycle-l8-accel-ramp-2026-11-07/IMPLEMENT-L8.md`): goal-kick deadlock —
  GK Lammens quay quanh bóng ở (5,5, 41,0), không vào được bán kính nhặt
  bóng 1,5 m (`sim.ts` ~1918–1921, pickup `< 1.5`); seed 42 chỉ
  **39 chuyền / 2 sút / 1 bàn** vs control **711 / 20 / 3**; suite
  139/141 → 150/164 (12 fail mới). Chưa chạy A/B lần nào.
- M1 anchor nhầm cánh 100% đang chờ ba quyết (liên quan §33 #3, xem G-B11).
- Snapshot mapping lúc audit: `MAPPING.md` — KEEP 5 / REFACTOR 15 /
  MISSING 4 (B3 Perception, B6 Space, B7 Conflict Resolution, B20 Backtest);
  §8 đã điền: 5 quyết định kiến trúc, 4 pre-code, 12 quy tắc §33 — 3 quy
  tắc chưa đạt #3 anchors, #4 perfect info, #11 replay/truy vết + #12 partial.

## 2. Tổng số gap

| Mức độ | Số gap | Mã gap |
|---|---|---|
| **Chặn** | 3 | G-B19 (EP30), G-B22 (EP31), G-B30 (EP34) |
| **Cần sửa** | 21 | G-B01, B02, B03, B05, B07, B09, B11, B13, B14, B18, B20, B23, B24, B25, B26, B27, B28, B31, B32, B33, B35 |
| **Khuyến nghị** | 12 | G-B04, B06, B08, B10, B12, B15, B16, B17, B21, B29, B34, B36 |
| **Tổng** | **36** | G-B01 – G-B36 |

Định nghĩa mức độ (áp cho audit này): **Chặn** = áp dụng EP khi chưa có
đủ điều kiện sẽ phá cổng đang mở hoặc deadlock vòng đang chạy — không được
triển khai EP đó cho tới khi điều kiện được gỡ. **Cần sửa** = gap có thật,
đo được, cần xử lý trước khi EP có thể đưa vào engine. **Khuyến nghị** =
trùng lặp phạm vi / thiếu bằng chứng / việc đo nên làm trước, không chặn
trực tiếp.

## 3. Gap list theo EP

### EP19 — Match Realism Calibration System

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B01 | EP19 bao phủ "hệ thống hiệu chuẩn realism" — hệ thống mình **không có**: hiệu chuẩn hiện là A/B theo từng vòng + `measure-*.ts` rời rạc (`engine/measure-*.ts`), không có module/lab hiệu chuẩn tập trung; trùng phạm vi B20 MISSING + B23 REFACTOR (`MAPPING.md` §4: BACKTEST-HARNESS chưa đánh số). | Cần sửa | Liệt kê mọi cổng A/B hiện hành + target số thật vào 1 bảng duy nhất, đếm có bao nhiêu cổng chưa có target thật. |
| G-B02 | Các target "thật" dùng để hiệu chuẩn (stand thật 7,5%, pressDist 14,8%…) **chưa re-QC từ dữ liệu SoccerTrack thô** — `MAPPING.md` QC-1 F-R3 ghi rõ đây là giới hạn truy vết; EP19 mà hiệu chuẩn trên các số này thì hiệu chuẩn trên số chưa xác minh gốc. | Cần sửa | Re-QC 1 target (stand 7,5%) từ dữ liệu thô SoccerTrack, ghi lại chuỗi truy vết số → file thô. |

### EP20 — Reference Game Benchmark & Behavioural Mapping

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B03 | EP20 bao phủ benchmark đối chiếu game tham chiếu — hệ thống mình **không có** mapping hành vi vs game tham chiếu: file `FC27-VS-SAKURA-MECHANISMS.md` là danh mục cơ chế (§2), không phải benchmark hành vi đo được (không có bảng engine-vs-FC27 theo metric/trận). | Cần sửa | Chọn 1 metric (vd. through-ball/trận) và đo cùng định nghĩa trên cả engine lẫn 1 trận FC27 ghi lại, ghi chênh lệch. |
| G-B04 | **Thiếu bằng chứng đo:** không có số đo nào trong hệ thống chứng minh hành vi engine tương đương bất kỳ game tham chiếu nào; mọi so sánh FC27 hiện là định tính (queue §2). | Khuyến nghị | Ghi rõ "chưa có benchmark" vào queue thay vì để tên file so sánh gây hiểu lầm đã benchmark. |

### EP21 — Match Data Intelligence & Event Analytics

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B05 | EP21 bao phủ analytics trên event — trùng B23 REFACTOR: `engine/src/analytics.ts:5-15` `analyse()` chỉ đếm **7 chỉ số** (goals, shots, passes, passesFailed, passCompletion, xgSum, possessionChanges); grep `third-man|thirdMan|supportAvailab` trong `engine/src/` + `analysis-modules/` + `chains/` = **0 kết quả** (`MAPPING.md` B23). | Cần sửa | Đếm có bao nhiêu metric §29 của blueprint (third-man, rest defence, transition reaction…) tính được từ event log hiện tại, bao nhiêu = 0. |
| G-B06 | **Trùng lặp phạm vi:** EP21 vs EP55 trong lộ trình (Match Event Causality & Statistical Truth — "mọi thống kê phải phản ánh đúng sự kiện thực tế") — hai EP cùng sở hữu "sự thật thống kê"; chưa rõ EP nào là chủ. | Khuyến nghị | Khi toàn văn EP55 về, ghi owner cho từng metric (EP21 hay EP55) trước khi code. |

### EP22 — Player Identity, Attributes & Behavioural Personality

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B07 | EP22 bao phủ "cá tính hành vi theo cầu thủ" — hệ thống mình chỉ có **nửa dưới**: `types.ts` `Attributes` bộ FM84 đầy đủ 52 trường (B2 KEEP), nhưng attribute → hành vi chỉ qua trọng số rải rác (vd. `atomic.ts:145`: `0.55*passing + 0.25*vision + 0.2*decisions`), không có contract "attribute X → xu hướng hành vi Y" nào được viết ra; S-11 (cầu thủ khác nhau phải chơi khác nhau) chưa có test đo. | Cần sửa | Đo cùng 1 tình huống với 2 cầu thủ chỉ khác 1 attribute (vd. vision), ghi hành vi có đổi không. |
| G-B08 | Role familiarity (queue §2.14: vị trí tự nhiên vs vị trí xếp → hệ số decision/positioning) **chưa có** trong engine — xếp L11+, chưa thiết kế; EP22 nếu bao hàm familiarity thì phần đó chưa có gì để đối chiếu. | Khuyến nghị | Đo từ video thật: cầu thủ đá trái vị trí có lệch positioning bao nhiêu trước khi thiết kế hệ số. |

### EP23 — Opponent Behaviour & Tactical Personality

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B09 | EP23 bao phủ "cá tính chiến thuật của đối thủ" — hệ thống mình **không có**: `types.ts` `TeamInstructions` chỉ 4 tham số 0–1 cố định cả trận (lineHeight, pressIntensity, tempo, width — `MAPPING.md` B5); không ai đọc tỉ số/thời gian để điều chỉnh; game-state modulation là **L10 đã xếp hàng, chưa làm**. | Cần sửa | Đo 1 trận engine với 2 bộ TeamInstructions khác nhau, ghi metric nào đổi và đổi bao nhiêu. |
| G-B10 | **Thiếu bằng chứng đo:** chưa có số đo nào về "đối thủ thích ứng" (adaptation) — không có A/B nào đổi instruction giữa trận; EP23 chưa có baseline để đối chiếu. | Khuyến nghị | Ghi baseline: cùng seed, đổi pressIntensity 0→1, đếm pressEpisodes đổi bao nhiêu. |

### EP24 — Data Model & State Ownership Contract

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B11 | EP24 bao phủ contract sở hữu state — hệ thống mình có **nửa**: `Sim` là single state tập trung (`sim.ts:407-441`, B1 KEEP; §8.2 shared world state KHỚP), nhưng **không có contract ai được ghi trường nào**: không có đối tượng Interaction (B24: grep `stateHash|StateHash` = 0; engine chỉ có events, không có interaction sequence), và M1 (anchor nhầm cánh 100%) chính là hệ quả của §33 #3 "không dùng fixed formation coordinates" — engine dùng bảng ANCHORS cố định theo role (`sim.ts:190-195` `anchorFor`). | Cần sửa | Liệt kê mọi nơi ghi `p.x/p.y` trực tiếp ngoài `movePlayer`, đếm có bao nhiêu writer lén cho cùng 1 trường. |
| G-B12 | **Tương thích contract chưa chứng minh:** `MAPPING.md` §8.8 — contract blueprint (player/ball/team/world/interaction/event riêng) khác event contract file 66 của nhà; chưa chứng minh tương thích; EP24 (nếu định nghĩa lại contract) có thể xung đột với file 66 + snapshot 1/s + timeline-v1 export. | Khuyến nghị | Đối chiếu từng trường contract EP24 (khi có toàn văn) với file 66, ghi trường nào thiếu/thừa trước khi nhận EP24. |

### EP25 — Automated Scenario Harness & Simulation Laboratory

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B13 | EP25 bao phủ harness scenario tự động — trùng B20 **MISSING**: grep `backtest|Backtest` trong `engine/src/` = 0; nền chỉ là suite `node --test` (25 file, 139/141) + script `measure-*.ts` + A/B paired-seed rời rạc, không có module harness, không có fixture scenario đặt tên SCN-001→006 (`MAPPING.md` B20/B21). | Cần sửa | Đếm số `measure-*.ts` và số cổng A/B chúng phục vụ; ghi có bao nhiêu scenario chạy được bằng 1 lệnh duy nhất (đáp án kỳ vọng: 0). |

### EP26 — Engineering Implementation Contract

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B14 | **Không thể xác minh từ khung:** catalog không cho nội dung EP26 (chỉ tên); §8.2–8.4 của mapping đã đọc 5 quyết định kiến trúc + 4 pre-code + 12 quy tắc §33 từ toàn văn blueprint — nhưng đó là blueprint 2D, không phải EP26. EP26 có thể trùng hoặc mâu thuẫn với các quyết định đó; không có cách nào biết từ khung. | Cần sửa | Lấy toàn văn EP26 rồi đối chiếu từng điều khoản với §8.2–8.4 (5+4+12) và ghi KHỚP / MÂU THUẪN theo từng điều. |

### EP27 — Final Engine Acceptance & Release Readiness

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B15 | EP27 bao phủ cổng nghiệm thu/release — hệ thống mình có **nền nhưng chưa formalise**: suite 139/141 + A/B cổng + QC độc lập theo vòng (B21 KEEP), nhưng không có checklist release-readiness viết ra; **trùng lặp với EP17** (Acceptance Gates cho toàn bộ engine) — hai EP cùng sở hữu "cổng nghiệm thu", chưa rõ EP17 vs EP27 khác nhau ở đâu. | Khuyến nghị | Liệt kê cổng EP17 vs cổng A/B hiện hành vào 1 bảng, đánh dấu cổng nào trùng tên khác nội dung. |

### EP28 — Tổng hợp kiến trúc Hybrid 11v11 (kèm tổng kết EP01–EP08)

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B16 | EP28 là **tổng hợp, không phải cơ chế mới**: giá trị của nó phụ thuộc vào các gap EP01–EP27 đã đóng hay chưa; không có gap kỹ thuật riêng — nhưng nếu EP28 tổng hợp từ các EP chưa kiểm chứng thì bản tổng hợp cũng PROVISIONAL theo. | Khuyến nghị | Khi dùng EP28 làm tài liệu kiến trúc, ghi rõ từng mục tổng hợp dẫn tới EP nào và trạng thái PROVISIONAL của EP đó. |

### EP29 — Simulation Tick 30Hz

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B17 | **KHÔNG mâu thuẫn — KHỚP:** B19 KEEP. `types.ts:96` `ticksPerSecond: number; // fixed timestep: 30`; `sim.ts:450` assert `ticksPerSecond === 30`; seeded RNG (`rng.ts`, 26 dòng) + A/B paired-seed. EP29 (theo tên) yêu cầu đúng thứ engine đã có. Không có gap kỹ thuật từ tên EP. | Khuyến nghị | Không cần đo thêm cho tick 30Hz; chỉ cần ghi EP29 = xác nhận B19 khi có toàn văn. |
| G-B18 | **Mâu thuẫn tiềm ẩn với ADR-01 (brain vòng 1, PROVISIONAL):** ADR-01 đề xuất multi-rate — physics 30Hz, tactical 5–10Hz, strategic 0,33Hz, event-triggered (`round-01-architecture-decisions.md`). Engine hiện tại: decide đồng loạt mỗi 90 tick = 3 s (`sim.ts:2179-2181` `if (this.carrier && tick % 90 === 0) { this.decide(tick); }`), tức tactical ~0,33Hz, **không có tầng 5–10Hz nào**. Nếu EP29 quy định chi tiết multi-rate thì tầng tactical 5–10Hz là gap; nếu EP29 chỉ quy định 30Hz thì không. Nội dung EP29 chưa có nên chưa kết luận được. | Cần sửa | Đo reselection/jog-mean-lead trên 2 cấu hình decide (90 tick vs 6–18 tick) — chỉ đo, chưa đổi — để biết tầng 5–10Hz có giảm reselection không (đúng câu hỏi vòng 1). |

### EP30 — Deterministic Event Scheduler & Event Lifecycle

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B19 | **CHẶN — không áp dụng khi chưa có toàn văn:** EP30 (theo tên) là scheduler + lifecycle sự kiện có tính quyết định. Hệ thống mình **không có module scheduler**: vòng đời event hiện là ngầm định — decide mỗi 90 tick (`sim.ts:2180`), flight resolve tại arrival (`sim.ts:2944` `resolvePassFlight`, `:2998` `resolveShotFlight`), restart qua `restartPending`/`restartRestriction` (`sim.ts:769-772, 1100`), snapshot mỗi 30 tick. Một scheduler tập trung nếu thay các điểm này sẽ chạm **B24 (replay: không có state hash, test determinism same-seed mới 180 s / 5.400 tick, `sim.test.ts:35-42`)** và **B7 (conflict resolution MISSING)**. Áp dụng mù = rủi ro phá determinism đang KEEP. | Chặn | Lấy toàn văn EP30, vẽ sơ đồ lifecycle EP30 đè lên 4 điểm hiện tại (decide/flight/restart/snapshot), ghi điểm nào EP30 thay, điểm nào giữ. |
| G-B20 | **Thiếu module:** không có trạng thái lifecycle tường minh cho event (scheduled / active / resolved / cancelled); event chỉ được `emit` rồi ghi log (`types.ts:190-195` event mang tSec + phase + source); không tra được "event X đang ở trạng thái nào". | Cần sửa | Đếm số event type trong `types.ts` EventType và ghi có bao nhiêu type có lifecycle ghi lại được từ log (kỳ vọng: chỉ điểm emit, không có trạng thái). |
| G-B21 | **Trùng lặp với ADR-01 (vòng 1, PROVISIONAL):** ADR-01 đã đề xuất event-driven replanning + intent có INTENT/EXECUTION + lockPolicy + log reselection; EP30 và ADR-01 cùng sở hữu "event-triggered" — chưa rõ ai là chủ thiết kế. | Khuyến nghị | Khi toàn văn EP30 về, đối chiếu từng khái niệm EP30 với ADR-01→04, ghi trùng/khác trước khi thiết kế scheduler. |

### EP31 — Continuous Collision, Player Contact & Ball Contact Resolution

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B22 | **CHẶN — chạm 2 cổng L5c đang mở:** EP31 (theo tên) là resolver va chạm/tiếp xúc liên tục. Cơ chế hiện tại là **luật cứng rải rác, không phải resolver** (`MAPPING.md` B7): `resolvePassFlight` (`sim.ts:3003-3118`) — interception nếu đối thủ gần bóng hơn receiver và < 1,5 m (`sim.ts:3028-3036`); receiver không tới được trong `CONTROL_RADIUS_M` 3,0 m (`pass.ts:20`) thì thành bóng lỏng; first-touch `controlProb` 0,6–0,99 (`sim.ts:3063-3075`). Hai cổng L5c đang mở — mean-lead 6,31 m (cổng ≤ 6,15 m) và NOT_REACHED — đều đi qua đúng hàm này. Bất kỳ resolver EP31 nào thay luật này trước khi breakdown mean-lead + NOT_REACHED xong (7 mục đo của vòng 5, `BRAIN-SUMMARY.md`) đều có thể làm mất dấu nguyên nhân. | Chặn | Hoàn thành trước 7 mục đo vòng 5 (breakdown lead theo độ dài chuyền; breakdown NOT_REACHED theo runSpeed × d_short; t_start − t_kick; lane ngắn tại kick; reselection log; counterfactual classification; định nghĩa lead — mục 7 đã trả lời) rồi mới đối chiếu EP31. |
| G-B23 | **Không có continuous collision:** bóng bay được step theo tick (`sim.ts:2890` `stepBall(f.ball, dt)`, dt = 1/30 s) và chỉ kiểm tra tiếp xúc **tại điểm arrival** trong `resolvePassFlight`/`resolveShotFlight`; không có swept-volume / kiểm tra giữa 2 tick — rủi ro tunnelling (bóng "nhảy qua" cầu thủ giữa 2 tick) **chưa từng được đo**. | Cần sửa | Đo: với PASS_SPEED 20 m/s, 1 tick bóng đi 0,67 m — đếm số lần bóng đi qua trong 1 m của đối thủ giữa 2 tick mà không ghi interception. |
| G-B24 | **Không có player-contact liên tục:** tackle là check rời rạc mỗi 900 tick trong 2,5 m (`sim.ts:2012-2018`, pWin 0,02–0,18); không có body-blocking, không có contact trong lúc rê/chạy — EP31 nếu yêu cầu contact liên tục thì đây là module mới, không phải refactor luật hiện tại. | Cần sửa | Đo từ video thật: tỉ lệ duel có tiếp xúc thân người kéo dài > 0,5 s (để biết contact liên tục có phải hành vi cần mô hình hay chỉ là check rời rạc là đủ). |

### EP32 — Ball Physics, Trajectory & Ball State Simulation

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B25 | **Chưa thống nhất 2 tầng tốc độ bóng:** `ball-physics.ts` đã có vật lý bay (gravity + Magnus + drag + bounce: `MAGNUS_K = 0.004`, `DRAG_K = 0.012`, `RESTITUTION = 0.62`, `MAX_SPIN = 60`), nhưng tốc độ phát bóng trong sim là **hằng số phẳng** — `PASS_SPEED_M_S = 20`, `SHOT_SPEED_M_S = 25` (`pass.ts:13,15`) — không suy ra từ vật lý, không đổi theo loại chuyền/sút; EP32 (theo tên) yêu cầu trajectory simulation, còn sim hiện dùng tốc độ phẳng + `tFlight = dist / PASS_SPEED` (`pass.ts:127,280,335`). Hai tầng chưa nối nhau. | Cần sửa | Đo quỹ đạo thật (1 quả chuyền 20 m, 1 quả sút 25 m) và so thời gian bay + điểm rơi với `tFlight` phẳng hiện tại. |
| G-B26 | **Một stepBall chung cho mọi action:** queue §2.3 ghi "một stepBall chung cho chuyền/sút — kiểm tra tạt bóng có cần Magnus/drag riêng không, đo rồi mới đổi"; EP32 nếu quy định vật lý theo loại action (tạt/sút/chuyền) thì phần đó **chưa đo, chưa quyết** — không cài mù công thức EA (BLANK, queue KHÔNG mượn). | Cần sửa | Đo quỹ đạo tạt bóng thật vs chuyền ngắn thật: có khác biệt Magnus/drag đo được không, rồi mới quyết tách hay giữ chung. |
| G-B27 | **Trajectory simulation chưa nối vào open-play:** `simulateShot` (substep 1/240 s, `ball-physics.ts`) **không có caller nào** trong `engine/src/` ngoài file định nghĩa nó (grep: chỉ `freekick.ts:67` dùng `freekickLaunch`, `sim.ts:2842` dùng `launchState`); open-play shot arrival đi qua `resolveShotFlight` (`sim.ts:2998`), không qua mô phỏng quỹ đạo. Các hằng số `MAGNUS_K`/`DRAG_K`/`RESTITUTION` được ghi "calibrated" trong comment (`ball-physics.ts:21-25`) nhưng **không có bằng chứng đo kèm** — PROVISIONAL thuần. | Cần sửa | Chạy `simulateShot` trên 1 quả sút mẫu và so điểm rơi/thời gian với `resolveShotFlight` hiện tại; ghi chênh lệch, chưa đổi code. |

### EP33 — Full-Match Scenario Orchestration, Match Flow & Simulation Clock

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B28 | EP33 bao phủ orchestration toàn trận + match clock — hệ thống mình **không có orchestrator**: có phase machine (file 87 §7, `types.ts:114` PhaseLabel, snapshot mang phase `types.ts:258-260`) và đồng hồ chỉ là `tSec = tick / ticksPerSecond` (`types.ts:194`), nhưng **không có module điều phối scenario theo diễn biến trận**; phần lõi của orchestration theo tỉ số + thời gian là **L10 game-state machine 2 lớp, đã xếp hàng chưa làm**, ngưỡng "đủ số bàn + còn bao nhiêu phút" vẫn BLANK (queue L10). "Ep33" ba nhắc tới chính là EP này (`nao-soccer-EP-catalog.md:5`). | Cần sửa | Đo từ trận thật: tỉ lệ đội dẫn ≥2 bàn sau phút 75 chuyển sang control (tempo/line/press đổi bao nhiêu) — đo trước khi thiết kế L10/EP33. |
| G-B29 | **Trùng lặp phạm vi:** EP33 vs EP15 (Integrated Full-match Stress Test) vs EP27 (Acceptance) vs EP51 (Match Rhythm Events, Restart Flow) — 4 EP cùng sở hữu "toàn trận"; chưa rõ EP33 là orchestrator còn EP15/EP51 là test/flow hay ngược lại. | Khuyến nghị | Khi toàn văn EP33 + EP51 về, vẽ ranh giới EP33/EP15/EP27/EP51 trên 1 sơ đồ trước khi xếp hàng. |

### EP34 — Player Locomotion & Biomechanical Movement

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B30 | **CHẶN — EP34 phụ thuộc hướng sửa L8, audit KHÔNG tự quyết:** L8 đang KẸT cổng suite vì lỗi thiết kế draft (không phải lỗi implement): turn cap + arrival braking không đóng được vào điểm đứng yên gần — GK Lammens mô tả vòng tròn bán kính ≈ 2,6–4,6 m quanh bóng (5,5, 41,0), không bao giờ vào 1,5 m (`IMPLEMENT-L8.md` §4.2–4.3: tại v = 4,6 m/s, ω ≈ 91°/s → r ≈ 2,9 m; tại pickup d = 1,5 m, vAllow = 3,46 m/s → r ≈ 1,8 m > 1,5 m — **bán kính quay vượt quãng đường còn lại ở mọi khoảng cách**, limit cycle ổn định). EP34 (locomotion/biomechanics) nếu xây trên mô hình ramp/turn L8 hiện tại sẽ **thừa hưởng đúng limit cycle này** cho mọi arrival cự ly gần (goal-kick/corner/throw-in taker, loose-ball pickup 1,5 m, receiver có lead point gần + heading lệch). Hướng sửa là 1 trong 4 khả năng ở `IMPLEMENT-L8.md` §7 — **(a) slow-to-turn coupling** (cap vCurr theo bán kính quay vs khoảng cách), **(b) pivot cự ly gần** (dưới ~2–3 m cho heading snap/xoay nhanh hơn, mở rộng luật pivot tự do `< 0,5 m/s` hiện tại thành luật theo khoảng cách), **(c) tăng TURN_MAX/TURN_K** (cần ω > 132°/s tại 3,46 m/s vs 110°/s hiện tại), hoặc **park L8 lấy L6 trước** — cả 4 đều là **draft change (v9 + re-QC) do ba/Architect quyết**, audit không chọn, không đề xuất sửa code cụ thể. EP34 **độc lập với L8 chỉ ở phần đo** (đo turn/accel thật); phần thiết kế/cài đặt EP34 chờ quyết hướng L8. | Chặn | Không đo thêm cho EP34 cho tới khi ba/Architect chọn (a)/(b)/(c)/park — sau khi chọn, đo lại bằng chính diag `diag-l8-gk.ts` (GK có vào được 1,5 m không) rồi mới bàn EP34. |
| G-B31 | **Neo hiệu chuẩn mỏng:** `TURN_MAX = 300 °/s`, `TURN_K = 2,0 m/s` (`sim.ts:158-159`, `TURN_RATE(v) = 300/(1+v/2)`) chỉ neo trên **1 số thật duy nhất** — turn 0,5 s p99 thật 144°/s (`DRAFT-L8.md` §5); `ABRAKE = 4,0 m/s²` là PROVISIONAL thuần, "chưa có số đo trực tiếp (quãng phanh thật chưa đo)" (`DRAFT-L8.md` §5, BLANK: τ theo từng mức acceleration, τ_dec, τ khi mệt, TURN_MAX/TURN_K trực tiếp). EP34 xây trên các hằng này mà không có thêm neo thì chỉ là biomechanics trên giấy. | Cần sửa | Đo quãng phanh thật (từ 4,5 m/s về dừng) và phân phối turn 0,5 s theo band tốc độ từ video thật trước khi khóa hằng L8/EP34. |
| G-B32 | **Chưa có A/B nào cho locomotion:** L8 chưa chạy A/B lần nào (kẹt suite); cổng đứng yên 28,8% vs thật 7,5% (L5c) vẫn mở; receiver static 20,7% (L5c) vẫn mở. EP34 không có baseline A/B để đối chiếu cải thiện. | Cần sửa | Sau khi hướng L8 được chọn và suite xanh, chạy A/B L8 3 seed lấy baseline đứng yên/receiver-static rồi mới đối chiếu EP34. |

### EP35 — Body Orientation, Foot Selection & Contact Geometry

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B33 | EP35 bao phủ body orientation + foot selection + contact geometry — hệ thống mình **không có cả 3**: (i) **không có body-orientation state** — comment `pass.ts:403-406` "the sim has no body-orientation state, so facing is NOT modelled"; `sim.ts:230-231` dùng runDir làm PROXY cho facing, "never presented as facing itself"; `sim.ts:2643-2646` turn cost cũng chỉ là velocity-direction proxy (trùng B10 REFACTOR nhỏ, `MAPPING.md`); (ii) **không có foot state** — grep `foot|Foot` trong `sim.ts`/`pass.ts`/`types.ts`/`offball.ts` = 0 hit có nghĩa (chỉ có comment "open-football" ở `sim.ts:1539`); không phân biệt chân thuận/chân trái, không có foot selection; (iii) contact geometry không có vì không có orientation để tính góc tiếp xúc. EP35 là module mới có state mới, không phải refactor. | Cần sửa | Đo từ video thật: phân phối góc nhận bóng (trước/sau/ngang hông) + tỉ lệ dùng chân không thuận — đo trước khi thêm state, để biết state mới có đủ dữ liệu neo không. |
| G-B34 | **Thiếu phân biệt hướng nhận:** `receiverReadiness` (`pass.ts:403`) chỉ dùng tốc độ + thành phần lateral so với hướng bóng; không phân biệt nhận trước/sau/ngang hông; exporter ghi rõ "no head-scan, no side/back-receive" (`timeline-export.ts:33`, `MAPPING.md` B10). | Khuyến nghị | Đếm trong timeline thật: bao nhiêu lần nhận bóng là side/back-receive (để biết thiếu này ảnh hưởng bao nhiêu % pha nhận). |

### EP36 — Advanced Dribbling & Ball-Carrying Intelligence

| Mã | Đối chiếu cụ thể | Mức độ | Gợi ý đo/kiểm chứng |
|---|---|---|---|
| G-B35 | EP36 bao phủ dribbling nâng cao — trùng B11 REFACTOR, hệ thống mình chỉ có **rê thô**: carrier rê trong vòng lặp riêng về phía khung thành (`sim.ts:759`, `:1985-1986`); tốc độ rê ~3 m/s chỉ ghi trong header (`sim.ts:8`, chưa đối chiếu code — `MAPPING.md` QC-1 F-R2); 35% quyết định là dribble-only roll (`sim.ts:2359`); **không có** close-control / đổi hướng / skill move / "giữ bóng nhưng mất thăng bằng" sau 1v1 (queue §2.9 đã xếp hàng, cần đo video thật). | Cần sửa | Đo từ video thật: tốc độ rê trung bình + số lần đổi hướng mỗi lần cầm bóng + tỉ lệ off-balance sau 1v1 — 3 số này là cổng cho EP36. |
| G-B36 | **EP36 kế thừa chặn của EP34/L8:** `MAPPING.md` B11 ghi "REFACTOR sau L8 (ramp tăng tốc là nền cho rê bóng có thật)" — rê có thật cần ramp + turn đúng; L8 đang kẹt (G-B30) nên EP36 không có nền để đứng; thứ tự đúng là L8 (sau khi chọn hướng) → EP36, không làm ngược. | Khuyến nghị | Ghi thứ tự L8 → EP36 vào hàng đợi; không mở thiết kế EP36 khi suite L8 còn đỏ. |

## 4. Mâu thuẫn / trùng lặp tổng hợp (đọc nhanh)

| Cặp | Kết luận |
|---|---|
| EP29 vs B19 | KHỚP — 30Hz đã KEEP; chỉ còn mâu thuẫn tiềm ẩn ADR-01 multi-rate (G-B18). |
| EP30 vs B24/B7 | CHƯA CÓ scheduler; chạm B24 (replay/hash) + B7 (conflict MISSING) — Chặn tới khi có toàn văn (G-B19). |
| EP31 vs `resolvePassFlight` | Luật cứng hiện tại (`sim.ts:3003-3118`, 1,5 m interception, CONTROL_RADIUS 3,0 m) là thứ EP31 sẽ thay — chạm 2 cổng L5c mở (G-B22). |
| EP32 vs PASS_SPEED 20 / SHOT_SPEED 25 | Hai tầng chưa nối: tốc độ phẳng vs vật lý bay có Magnus/drag (G-B25–B27). |
| EP34 vs L8 | Phụ thuộc hướng sửa L8 (a)/(b)/(c)/park — audit không chọn (G-B30). |
| EP35 vs B10 | Cùng 1 gap gốc: không có body-orientation state (G-B33). |
| EP36 vs B11 | Cùng 1 gap gốc: rê thô, thiếu close-control/off-balance (G-B35); kế thừa chặn L8 (G-B36). |
| EP19/EP21/EP25 vs B20/B23 | Ba EP cùng trỏ về 1 lỗ: không có backtest harness + analytics mỏng (G-B01, B05, B13). |
| EP23/EP33 vs L10 | Hai EP cùng chờ 1 vòng chưa làm: game-state machine 2 lớp, ngưỡng BLANK (G-B09, B28). |
| EP27 vs EP17 | Hai EP cùng sở hữu "cổng nghiệm thu" — ranh giới chưa rõ (G-B15). |
| EP21 vs EP55 | EP55 (lộ trình) cùng sở hữu "sự thật thống kê" với EP21 (G-B06). |

## 5. EP thiếu bằng chứng đo (tóm tắt)

- **Toàn bộ EP19–EP36: thiếu bằng chứng đo ở mức nội dung EP** — catalog
  không có thân EP nên không có số đo, công thức hay test nào của EP để
  đối chiếu; mọi gap §3 đều là đối chiếu tên EP với code/số đo hiện có.
- **Thiếu bằng chứng đo trong hệ thống (đã xác minh trên disk):**
  turn-rate tức thời thật (chỉ có p99 144°/s); quãng phanh thật (ABRAKE
  PROVISIONAL); quỹ đạo bóng thật (MAGNUS_K/DRAG_K/RESTITUTION không có
  bằng chứng đo kèm); scan/FOV thật cho B3 (GSR không có hướng đầu);
  third-man/rest-defence/transition-reaction (0 hit trong code);
  foot-selection + góc nhận bóng (0 state trong sim); opponent adaptation
  (0 A/B đổi instruction giữa trận); reference-game benchmark (0 metric
  đo song song engine-vs-game).
- **Số đo hiện có nhưng chưa re-QC gốc:** stand thật 7,5%, pressDist
  14,8%, recvDisp median thật 2,3 m (MAPPING QC-1 F-R3).

## 6. Việc tiếp theo (không phải lệnh sửa code)

1. Lấy toàn văn EP19–EP36 từ 2 đoạn ChatGPT (đặc biệt EP29/EP30/EP31/
   EP32/EP34 — 5 EP có gap Chặn/Cần sửa nặng nhất) rồi re-audit hẹp
   từng EP theo toàn văn; file này hết hiệu lực ở mức tên EP khi đó.
2. Ba/Architect chọn hướng sửa L8 (a)/(b)/(c)/park (`IMPLEMENT-L8.md` §7)
   — gỡ G-B30 thì EP34/EP36 mới có đường đi.
3. Hoàn thành 7 mục đo vòng 5 (breakdown lead + NOT_REACHED) — tiền đề
   gỡ G-B22 (EP31).
4. Không mở vòng mới cho EP19–EP36 khi L8 còn kẹt suite và L6/L7 đã xếp
   hàng trước (`MAPPING.md` §4).
