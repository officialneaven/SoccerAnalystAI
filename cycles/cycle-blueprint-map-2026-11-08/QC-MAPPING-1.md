# QC độc lập — Mapping Blueprint ChatGPT × Engine Sakura (QC-MAPPING-1)

- **Đối tượng kiểm:** `cycles/cycle-blueprint-map-2026-11-08/MAPPING.md`
  (+ `BLUEPRINT-MODULES.md`, `chatgpt-brain/BRAIN-SUMMARY.md`)
- **QC:** subagent độc lập, verify-only — không sửa file nào.
- **Ngày:** 2026-11-08 (~01:50 +07). **Chuẩn đối chiếu:** code thật tại
  `engine/src/` + backup L5c tại
  `cycles/cycle-l8-accel-ramp-2026-11-07/backups-l8/`.
- **VERDICT CHUNG: ❌ FAIL** — mapping dùng được làm nền, nhưng có 5 finding
  Chặn (F-C1–F-C5) phải sửa rồi re-QC hẹp trước khi parent/ba chốt bất kỳ
  xếp hàng nào từ §4. Không tuyên bố `green_bug_free`.

## Phương pháp (tóm tắt)

- Đọc lại toàn bộ 3 file cần kiểm; grep/đọc lại code thật thay vì tin số
  của mapping; đối chiếu từng số dòng cited với **cả hai** trạng thái:
  working tree hiện tại (CUR, đã bị L8 sửa) và backup L5c.
- Kết quả md5 (tự đo): chỉ `sim.ts` và `pass.ts` khác backup L5c; các file
  còn lại khớp L5c. Cụ thể: `sim.ts` CUR `a3c0faf3…` vs L5c `cd3b734a…`;
  `pass.ts` CUR `cdc8186c…` vs L5c `0850f8c7…` (diff = +46 dòng L8:
  `accelTau`, `TAU_DEC`, `rampedAvgSpeed`, `rampedAvgSpeedClipped`).
- Ghi chú về giới hạn: toàn văn ChatGPT chưa có (chính các file cũng ghi
  vậy), nên §8/BLUEPRINT-MODULES chỉ kiểm được **tính nhất quán nội bộ**
  giữa hai file, không kiểm được với đoạn chat gốc. Trong task giao cho QC
  có nhắc "các tên đã liệt kê trong context task" — thực tế context task
  không kèm danh sách tên đó, nên điểm 8 dưới đây ghi rõ giới hạn này.

## 1. Bảng kiểm từng dòng B1–B24

| Dòng | Verdict mapping | Kết quả QC | Bằng chứng của QC (tự đo) |
|---|---|---|---|
| B1 World State | KEEP | ✅ PASS | `sim.ts:407` CUR `export class Sim`; state `408–441` (rng, players, ballX/Y, carrier, possession, score, events, snapshots, flight, looseBall) — khớp CUR. L5c: `370`. |
| B2 Agent | KEEP | ✅ PASS | Khởi tạo 22 `SimPlayer` CUR `sim.ts:461` (L5c: `424`); `types.ts:4–60` Attributes = 10 bắt buộc + 42 optional = **52 trường** — khớp "52 trường". |
| B3 Perception | MISSING | ✅ PASS (verdict) / ⚠️ bằng chứng thiếu (F-N6) | `grep -rni scan\|perception\|fieldOfView\|fov engine/src/*.ts` chỉ trúng `head-scan` ở `timeline-export.ts:33,557` (dạng "không có"); `vision` chỉ là trọng số attr (`atomic.ts:145,250`, `types.ts:8`, `sim.ts:2677`). Không có FOV/scan/memory. `chains/chain-of-thought.js:5` PERCEIVE→… là phân tích inferred, không phải engine — mapping phân biệt đúng. |
| B4 Decision | REPLACE | ❌ FAIL — xem F-C1 | Nền scoring có thật (`atomic.ts:143–234` `evalPass/evalShot/evalTackle/evalAerial/evalPress/evalPacking/evalPossessionValueAdded`); `decide` CUR `sim.ts:2188` (L5c: `1889`), mỗi 90 tick (`2179–2181`), roll sút 4% (`sim.ts:2236–2244` vùng, `chance(0.04)`), dribble-only 35% (`sim.ts:2359`), tempo-skip (`2203–2205`). Nhưng 2 tiền đề trong bằng chứng là **sai** (F-C1). |
| B5 Team Tactics | REFACTOR | ⚠️ verdict đúng, số liệu sai (F-N5) + xếp hàng sai (F-C2) | `types.ts:62–70` `TeamInstructions` đúng 4 tham số 0–1; `team-roles.ts:22–31` liệt kê **9** role (Goalkeeper/BuildUp/Progress/Attack/Press/HoldLine/Cover/Guard/Mark), mapping ghi "8 role" là sai số. Instruction cố định cả trận: đúng, không ai đọc tỉ số/thời gian. |
| B6 Space | MISSING | ✅ PASS | `grep voronoi\|pitchControl engine/src/*.ts` = 0 kết quả. `laneClear` có thật `offball.ts:248`, hằng `LANE_RAY_M=5`, `LANE_HALF_WIDTH_M=2.5` (`offball.ts:17–18`); `computeLeadPoint` CUR `pass.ts:270` (L5c: `224`); `scorePassTarget` CUR `pass.ts:376` (L5c: `330`) — không có hạng lane. Mapping **không** bỏ qua `laneClear`: đã ghi rõ là "mảnh đã có". Verdict MISSING đúng (mảnh ≠ module). |
| B7 Conflict | MISSING | ✅ PASS | `grep conflict engine/src/*.ts` = 0. Luật cứng rải rác có thật: interception < 1,5 m + gần bóng hơn receiver (`sim.ts:3003–3032` CUR; L5c `2666`); `recvDist > CONTROL_RADIUS_M (3,0 m, pass.ts:20)` → loose ball; first-touch `controlProb` (`sim.ts:3040–3075`). Không có bước ưu tiên tường minh. |
| B8 Possession | KEEP | ✅ PASS | `carrier`/`possession` `sim.ts:412–413`, `looseBall` `441`; `changePossession` nhiều điểm gọi; `types.ts:128–161` EventType có `second_ball`, `take_ball`, `possession_change`. |
| B9 Passing | REFACTOR | ✅ PASS (verdict + phần lớn bằng chứng) / ⚠️ số through-ball cũ (F-R1) | `PASS_SPEED_M_S=20` `pass.ts:13`; `scorePassTarget` `376`, `computeLeadPoint` `270`, `receiverReadiness` `403`, `turnPenalty` `422`, `failureErrorMeters` `448` — tất cả khớp CUR (L5c lệch −46: `330/224/357/376/402`). Mean-lead 6,31 vs cổng ≤ 6,15: khớp L5c A/B (xem QC-DRAFT-L8-1 §9.2). Through-ball 131,7/trận khớp queue §2.6 nhưng khác số L5c A/B 102,7 (F-R1). |
| B10 Receiving | KEEP | ⚠️ CẦN SỬA — xem F-N4 | `receiverReadiness` `pass.ts:403`; first-touch `controlProb` clamp 0,6–0,99, công thức `0.92 + ((first_touch+technique)/40)*0.08 − tp*0.15` (`sim.ts:3053–3060` CUR) — khớp. Nhưng mapping tự liệt kê thiếu sót đúng tầm spec mà vẫn KEEP (F-N4). |
| B11 Dribbling | REFACTOR | ✅ PASS (verdict) / ⚠️ trích dẫn (F-R2) | Carrier rê trong loop riêng (`sim.ts:759` là comment trong `episodeKey`, nội dung đúng); dribble-only 35% (`sim.ts:2359`); event `carry` (`types.ts`). "Tốc độ rê ~3 m/s (sim.ts:13)" — dòng 13 không chứa số này (số 3 m/s ở header dòng 8, và header này đã lỗi thời ở chỗ khác — xem F-C1). |
| B12 Shooting | REFACTOR | ❌ FAIL bằng chứng xG (F-C5); verdict REFACTOR vẫn đúng | `shotQualityEst` CUR `sim.ts:209` (L5c: `186`); 2 tầng có thật: kick-time roll on-target (`sim.ts:2235–2290`), GK contest ở arrival `resolveShotFlight` CUR `sim.ts:3118` + `gkSaveProb` (`sim.ts:3210`). On-target ~50% / save ~87%: khớp queue §2.7 (đã đối chiếu `FC27-MECHANISMS-QUEUE.md:28`). Nhưng "xG = q × 0,22" là sai cho trường hợp chính (F-C5). |
| B13 Pressing | REFACTOR | ✅ PASS | Press radius `15 + pressIntensity × 20` (`sim.ts:996` vùng, định nghĩa ngay trên); episode + coordinated (presser khác < 5 m lúc bắt đầu); event `press` khi < 10 m (`sim.ts:1015`); `evalPress` `atomic.ts:197`. GSR 38% vs 14,8%: lấy theo queue/brain, QC không đo lại GSR (ghi nhận, không tính là lỗi). |
| B14 Marking | REFACTOR | ✅ PASS | `defState` có `Marking` (`sim.ts:263`); `markTarget` (`sim.ts:285`); role `Mark` (`team-roles.ts:31`); attr `marking` trong FM84. Không có module gán mark target tường minh — đúng. |
| B15 1v1 Duels | REFACTOR | ✅ PASS | `evalTackle` `atomic.ts:182`, `evalAerial` `189`; tackle mỗi 900 tick trong 2,5 m (`sim.ts:2012–2018`); aerial-duel zone 3,5 m `corner.ts:47–49`. Chỉ thắng/thua, không có off-balance — đúng; §2.9 đã xếp hàng trong queue. |
| B16 Movement | REFACTOR (L8) | ✅ PASS (verdict) / ⚠️ traceability (F-N2) | `offball.ts` M1/M2 có thật (`m1Direction:77`, `m2Direction:135`, `attackRunGate:226`, `secondLastAttackX:156`, `wallClampTargetX:309`); `movePlayer` CUR `sim.ts:853` (L5c: `696`). Nhưng `accelTau` (`pass.ts:65`), `rampedAvgSpeed` (`pass.ts:80`), `resetL8State` (`sim.ts:739`), `vCurr`/`headingCurr` **không tồn tại ở L5c** — chỉ có ở CUR do L8 thêm vào; mapping không ghi rõ điểm này. Stand 28,8% vs thật 7,5%: khớp L5c A/B. |
| B17 Goalkeeper | REFACTOR | ❌ FAIL một mục bằng chứng (F-C4); verdict REFACTOR vẫn đúng | `gkReachM` `gk.ts:50`, `gkSaveProb` `83`, `gkCatchProb` `121`, `gkDistributionProb` `128`, `isOneOnOne` `138` — khớp. Header IMPLEMENTED/NOT IMPLEMENTED `gk.ts:1–40` khớp (BLANK: `rushing_out`/`punching`/`kicking`/`throwing`/`communication`). `toGK = 0` (GK recycle deferred, d3-gk chưa quyết): khớp queue §2.10. Nhưng "FK không wall" là **sai** (F-C4). Parry → rebound/corner có thật (`sim.ts:3258` parried-behind 25% → corner, còn lại loose ball). |
| B18 Referee | REFACTOR | ⚠️ verdict đúng, trích dẫn sai vị trí (F-N3) | Foul 15% từ tackle thất bại (`sim.ts:2049–2069` CUR), intent M60–M62 (`2074–2095`), `pCard = 0,28 × (0,5 + aggression/20)` (`2097–2115`), 2nd yellow → đỏ chỉ ghi nhận, 10v11 không implement (`sim.ts:2106–2115` + comment `sim.ts:241` vùng type). "Chỉ một comment nominal advantage" (`sim.ts:1328`) — đúng. Tactical-foul decision chưa có, D8 PARKED trong queue §2.18 — đúng. Nhưng trích dẫn roll penalty 25% sai dòng (F-N3). |
| B19 Sim Loop | KEEP | ✅ PASS | `ticksPerSecond = 30` (`types.ts:96`); snapshot 1/s (`sim.ts:1982` CUR: `tick % ticksPerSecond === 0`); `rng.ts` đúng 26 dòng; deterministic + A/B paired-seed (L5c). Slider là công cụ người chơi, không phải cơ chế sim: khớp queue "KHÔNG mượn" §2.1/§2.2. |
| B20 Backtest | MISSING | ✅ PASS (verdict + nền harness) / ⚠️ số file test sai (F-N1) | `grep backtest engine/src/*.ts` = 0 kết quả. Nền harness có thật: `engine/measure-*.ts` (measure-metrics, measure-lateral-split, measure-pass-failures…), suite `node --test`, A/B paired-seed L5c, `stats-pipeline.ts` L0–L7 + `analytics.ts`. Verdict MISSING đúng (harness ≠ module backtest). |
| B21 QA | KEEP | ⚠️ số file test sai (F-N1); còn lại PASS | Event-contract test có thật (`engine/test/event-contract.test.ts`); checklist S-01–S-14 có thật trong queue (`FC27-MECHANISMS-QUEUE.md:56–58`); suite 139/141 (2 d3-gk) được corroborate bởi `IMPLEMENT-L5c.md:3` + `QC-DRAFT-L8-1.md:14`. Nhưng số file test sai (F-N1). SCN fixtures chưa có: đúng (không thấy file SCN nào). |
| B22–B24 | BLANK | ✅ PASS | Không đoán tên — đúng luật BLANK. Chờ toàn văn. |

## 2. Tổng số — đếm lại

Đếm từ các header `### B…` trong MAPPING.md: KEEP = B1, B2, B8, B10,
B19, B21 → **6**; REFACTOR = B5, B9, B11, B12, B13, B14, B15, B16, B17,
B18 → **10**; REPLACE = B4 → **1**; MISSING = B3, B6, B7, B20 → **4**;
BLANK = B22, B23, B24 → **3**. Tổng **24**. ✅ **Khớp** với bảng tổng hợp
của mapping (6/10/1/4/3 = 24). Không sai số đếm.

## 3. Các verdict gây tranh cãi

### B4 REPLACE — ❌ chưa xứng đáng như trình bày (F-C1)
- **Tiền đề 1 sai:** "chuyền chọn trong 3 đồng đội tiến cao nhất".
  Nguồn của câu này là header đã lỗi thời `sim.ts:8–14` ("pass target is
  picked among the 3 most advanced teammates"). Code thật đã thay bằng
  role-aware scoring trên **mọi** đồng đội: comment "replacing the top-3
  weighted pick" (CUR `sim.ts:2365–2366`, L5c `2066–2067`), vòng lặp qua
  toàn bộ `mates` + `bestScore` argmax (CUR `sim.ts:2399`, `2524–2525`).
- **Tiền đề 2 sai:** "Không có bước chấm điểm utility rồi chọn max trên
  các option." Với **pass target** thì đã có: `scorePassTarget`
  (`pass.ts:376`) + chọn max. Cái thực sự thiếu chỉ là **so sánh liên-option**
  (sút vs chuyền vs rê): lựa chọn này đang là roll-gate (sút 4% khi
  `canShoot`, dribble-only 35%, còn lại chuyền) — mapping mô tả đúng phần
  roll, nhưng phóng đại thành "không có utility".
- **Ngưỡng REPLACE theo chính định nghĩa của mapping** ("chỉ khi đo đạc
  chứng minh cách cũ sai") **chưa được đáp ứng:** mapping không đưa bằng
  chứng đo nào cho thấy roll-gate ở `decide()` gây sai (L5c A/B đạt 12/5
  cổng với `decide()` hiện tại). REPLACE toàn bộ slot decide là quyết định
  rủi ro cao dựa trên 2 tiền đề sai + thiếu bằng chứng đo.
- **Kết luận QC:** hạ B4 xuống **REFACTOR** (thay roll-gate liên-option
  bằng so sánh utility, giữ nguyên substrate `atomic.ts` + `scorePassTarget`),
  hoặc giữ REPLACE nhưng ghi rõ là **PROVISIONAL, chờ đo đạc chứng minh**,
  và sửa lại toàn bộ đoạn bằng chứng. L12 trong §4 đổi theo.

### B10 KEEP — ⚠️ bỏ qua thiếu sót đúng tầm spec (F-N4)
Mapping tự ghi: không phân biệt nhận trước/sau/ngang hông; không có
head-scan trước khi nhận (exporter `timeline-export.ts:33` ghi rõ). Thêm
bằng chứng QC tự đo: `pass.ts:403–406` comment — "the sim has no
body-orientation state, so facing is NOT modelled". Với một module
Receiving, thiếu body-orientation + hướng nhận là thiếu sót lõi, không phải
mở rộng phụ. Theo định nghĩa KEEP ("hoạt động đúng tầm spec"), B10 không
đạt chuẩn KEEP sạch. Đề xuất: chuyển **REFACTOR** (nhỏ, sau khi có đo
video thật về hướng nhận), hoặc giữ KEEP nhưng ghi rõ ngoại lệ và lý do.

### B20 MISSING — ✅ mô tả đúng nền harness
`grep backtest = 0`; nền harness có thật và đủ như mapping liệt kê
(suite + `measure-*.ts` + A/B paired-seed + GSR + `stats-pipeline.ts`/
`analytics.ts`). Không phóng đại harness thành module. Đúng.

### B6 MISSING — ✅ không bỏ qua `laneClear`
Mapping ghi rõ `laneClear` (`offball.ts:248`, ray 5 m / half-width 2,5 m
— khớp hằng `offball.ts:17–18`) là "mảnh đã có (không đủ thành module)".
QC đồng ý: `laneClear` là helper cho run-gate (được gọi ở `sim.ts:650,699`
cho chạy chỗ), `scorePassTarget` không có hạng lane nào. Verdict MISSING
đúng; đề xuất gộp L6 hợp lý.

## 4. §4 xếp hàng FC27 — ❌ có lỗi Chặn (F-C2, F-C3)

Đối chiếu `cycles/FC27-MECHANISMS-QUEUE.md` (bản sau lineage, đã xếp lại):

| Ý mapping §4 | Khớp queue? |
|---|---|
| B13 → L7 (đã có) | ✅ Khớp (queue: L7 pressing gate). |
| B16 → L8 (đang chạy) | ✅ Khớp (queue: L8 ramp tăng tốc). |
| B5 game-state → **L9 (đã có)** | ❌ **SAI — F-C2.** Queue sau lineage: **L9 = Inspire** (L-15, đồng đội phản ứng theo playstyle của carrier), **L10 = game-state machine 2 lớp** (queue: "L10 \| Game-state machine 2 lớp (tỉ số + thời gian, file 87 §7)"). Mapping ghi L9 ở cả B5 và §4. Hệ quả: §4 **không hề nhắc tới Inspire/L-15** — một mục đã xếp hàng bị rơi khỏi bảng. |
| B3 → **mới L11** (sau L10) | ❌ **ĐỤNG SLOT — F-C3.** Queue đã chiếm L11+: "L11+ \| Phần còn lại danh mục §2 FC27 + context-sensitive kick accuracy (L-17) + các chân lý S-01–S-11 chưa phủ". L11 không phải slot trống. |
| B4 → **mới L12**; B20 → **mới L13** | ⚠️ Kéo theo F-C3: L12/L13 nằm trong vùng "L11+" đã định nghĩa mơ hồ; nếu giữ số này phải định nghĩa lại bucket L11+ thành danh sách cụ thể, không thì đánh số lại (vd. L11 = Perception sau khi tách bucket, hoặc dùng tên riêng thay vì số). |
| B17 → d3-gk (đang mở) | ✅ Khớp (queue §2.10). |
| B18 → D8 PARKED | ✅ Khớp (queue §2.18). |
| B15 → §2.9; B12 → §2.7; B9 → §2.6 | ✅ Khớp cả ba. |
| B14 "Sau L7"; B10/B11 "Park" | ✅ Là đề xuất mới, không mạo nhận là slot đã có — chấp nhận được. |
| B7 gắn L6 (vòng đo trước) | ✅ Nhất quán với L6 trong queue (L6 = việt vị deterministic + chạy chỗ né việt vị; gắn thêm conflict resolver vào cùng vòng là đề xuất, cần ba/Architect duyệt phạm vi vì L6 đã có nội dung). |

## 5. §5 loại bỏ — ✅ PASS

- Viết engine mới (Sprint 0–7, mốc trận 2D 22 cầu thủ): loại đúng luật
  một-engine; BLUEPRINT-MODULES.md xác nhận blueprint có Sprint 0–7 +
  mốc trận 2D + cuối lượt 4 ChatGPT đề nghị migration plan thay vì song
  song — khớp.
- Backtest API POST/GET `/api/simulations`: loại đúng (Sakura không có
  server; backtest là script local + suite). Giữ ý harness (L13) là đúng.
- Slider chỉnh tay: loại đúng, khớp queue "KHÔNG mượn" §2.1/§2.2; mapping
  ghi điều kiện "(nếu có trong toàn văn)" là thận trọng đúng.
- Mọi số/thuật toán chưa đọc: BLANK, không cài mù — đúng luật nhà.
- "Simulation First, Visualization Second": không loại, ghi là đồng thuận
  — đúng (BLUEPRINT-MODULES lượt 1 xác nhận nguyên tắc này; khớp luật
  UI-chỉ-đọc-output-engine).

## 6. §6 Top 5 / Top 3 — ✅ PASS với lưu ý B4

- **Top 5:** B3, B7, B6, B4, B20 — không ý nào mâu thuẫn bằng chứng code
  (B3/B7/B6/B20 MISSING đã xác minh; B4 có thật là roll-gate). Lưu ý duy
  nhất: mục #4 (B4) kế thừa lỗi F-C1 — phải sửa lý do ("bỏ roll mù") thành
  lý do đúng ("thay roll-gate liên-option bằng so sánh utility; scoring
  pass-target đã có sẵn") trước khi dùng Top 5 để thuyết phục.
- **Top 3 xung đột:** đủ 3, đều đúng — (1) một-engine vs blueprint-viết-mới
  (BLUEPRINT-MODULES xác nhận Sprint 0–7 + mốc 2D); (2) contract blueprint
  BLANK chi tiết (BLUEPRINT-MODULES: "trường cụ thể BLANK"); (3) 5 quyết
  định kiến trúc + 4 pre-code + quy tắc "không được phá vỡ" đều BLANK
  (BLUEPRINT-MODULES xác nhận).

## 7. §7 brain — ✅ PASS

- Trạng thái **0/5 vòng, kẹt browser task**: khớp
  `chatgpt-brain/BRAIN-SUMMARY.md:3` ("0/5 vòng đã chạy — KẸT ở bước
  browser task") và `README-DRIVER.md:5` (thử `browser.browse` 1 lần lúc
  01:31 → lỗi `Unknown tool browser.browse`, non-retryable).
- 5 vòng đã soạn: đủ 5 file `round-01…round-05-*-QUESTION.md` trên disk,
  chủ đề khớp mapping §7 (01 kiến trúc + conflict; 02 perception/scan;
  03 pressing + contain L7; 04 third-man + offside L6; 05 mean-lead +
  NOT_REACHED). Spot-check số liệu mapping §7 đều có trong file vòng:
  round-02 (đứng yên 18,2 s; organised_attack 50,2%; recvStatic 20,7%;
  recvDisp median 5,2 m vs thật 2,3 m), round-03 (pressDist 14,8% vs 38%;
  122/141 mở trong 0,5 s), round-04 (E-1/E-2/E-3), round-05 (jog lead
  4,32→5,11 m; reselection +0,31–0,39 m vs dự báo +0,13 m; NOT_REACHED
  0→7,3→10,0).
- **Không có ý nào từ brain được đưa vào bảng chính như kết luận:**
  bảng B1–B24 chỉ trích code/queue/tài liệu, không có nguồn "ChatGPT
  round NN" nào; mục "chờ kiểm chứng" đang trống — đúng trạng thái
  (chưa có trả lời nào).

## 8. BLUEPRINT-MODULES.md — ✅ PASS (nhất quán nội bộ; giới hạn ghi rõ)

- 21 module có tên + 3 BLANK = 24; tên B1–B21 trong BLUEPRINT-MODULES
  khớp **từng tên một** với header B1–B21 trong MAPPING.md (World State,
  Agent, Perception, Decision, Team Tactics, Space, Interaction Conflict
  Resolution, Ball Possession, Passing, Receiving, Dribbling, Shooting,
  Pressing, Marking, 1v1 Duels, Movement Intent + Physics, Goalkeeper,
  Referee, Sim Loop 30Hz, Backtest, QA).
- Cảnh báo nguồn ghi rõ, nổi bật ở đầu file: toàn văn nguyên văn chưa có
  (text fetch chỉ trả tiêu đề), file là nguồn cấp 2 từ bản đọc của parent
  bằng browser task; mọi chi tiết contract/công thức/ngưỡng là BLANK cho
  tới khi có toàn văn. Đúng và đủ.
- **Giới hạn của QC này:** không thể đối chiếu 21 tên với đoạn chat ChatGPT
  gốc (không có toàn văn; task giao cũng không kèm danh sách tên của
  parent như đã nhắc ở đầu báo cáo). Điểm này chỉ kiểm được khi
  `chatgpt-blueprint-2d-full.md` về — đã nằm trong §8 mục 1 của mapping.

## Danh sách findings

### Chặn (phải sửa trước khi chốt §4 / dùng mapping để xếp hàng)

| Mã | Mô tả | Bằng chứng | Cách sửa gợi ý |
|---|---|---|---|
| F-C1 | B4: 2 tiền đề sai + REPLACE chưa đủ ngưỡng đo. "Chuyền chọn trong 3 đồng đội tiến cao nhất" là sai (code đã thay bằng role-aware scoring mọi đồng đội); "không có chấm điểm utility rồi chọn max" là sai với pass-target (đã có `scorePassTarget` + argmax). REPLACE theo định nghĩa của mapping cần đo đạc chứng minh cách cũ sai — mapping không đưa bằng chứng đo nào. | Nguồn câu "3 đồng đội" là header lỗi thời `sim.ts:13–14` (cùng header còn ghi sút "15% roll" trong khi code là 4%). Code thật: CUR `sim.ts:2365–2366` "replacing the top-3 weighted pick" (L5c `2066–2067`); argmax CUR `sim.ts:2399, 2524–2525`; `pass.ts:376` `scorePassTarget`. | Viết lại đoạn B4: mô tả đúng (roll-gate liên-option sút/chuyền/rê; scoring pass-target đã là utility). Hạ xuống REFACTOR, hoặc giữ REPLACE dạng PROVISIONAL kèm điều kiện đo. Sửa luôn Top 5 #4 theo. |
| F-C2 | §4 + B5: game-state machine ghi L9 — sai; L9 thật là Inspire, game-state là L10. §4 làm rơi mất mục Inspire đã xếp hàng. | `FC27-MECHANISMS-QUEUE.md` (bản sau lineage): "L9 \| Inspire — đồng đội phản ứng theo playstyle của carrier" và "L10 \| Game-state machine 2 lớp (tỉ số + thời gian, file 87 §7)". | Sửa B5 + §4: game-state → L10. Thêm hàng Inspire (L9) vào §4 (ghi rõ blueprint không đóng góp gì mới cho Inspire, hoặc ghi "không đổi"). |
| F-C3 | §4: L11/L12/L13 mới đụng bucket L11+ đã có trong queue. | Queue: "L11+ \| Phần còn lại danh mục §2 FC27 + context-sensitive kick accuracy (L-17) + các chân lý S-01–S-11 chưa phủ". | Định nghĩa lại: hoặc tách bucket L11+ thành danh sách cụ thể rồi đánh số tiếp, hoặc đổi tên các mục mới (vd. L11-Perception sau khi ba duyệt tách bucket). Không để một số chỉ hai việc. |
| F-C4 | B17: "FK không wall" là sai — wall đá phạt đã có từ L5c. Mapping đã copy claim cũ của queue §2.11 thay vì đọc code. | `takeFreeKick` dựng wall: L5c `sim.ts:3175–3230` (`wallCands`, `fkWall: {cx, cy, halfSpan, players}`); CUR `sim.ts:3515–3573`; wall hold override CUR `sim.ts:763–764`; wall check khi bóng qua 9,15 m CUR `sim.ts:2971–2973`. ("Không GK set" cho FK thì đúng — `takeFreeKick` không đặt vị trí GK.) | Sửa B17: bỏ "FK không wall", ghi đúng gap còn lại (không GK set cho FK; `toGK = 0`; attrs BLANK). Ghi chú queue §2.11 cũng cần sửa câu này (ngoài phạm vi file mapping — báo parent). |
| F-C5 | B12: "xG ghi là q × 0,22" là sai cho trường hợp chính. Số này chỉ còn đúng cho header; box shot đã đổi từ Stage H. | CUR `sim.ts:2289` `shotXg: q * 0.045` (comment Stage H 2026-10-31: 0,22 → 0,045); long shot `q * 0.1` (`sim.ts:2333`); FK `q * 0.10` (`sim.ts:3507`); chỉ header còn `qHeader * 0.22` (`sim.ts:3676`). Nguồn sai là header lỗi thời `sim.ts:12`. | Sửa B12: liệt kê đủ 3 thang (box 0,045 / long+FK 0,10 / header 0,22) + ghi Stage H. Rút bài học: không trích số từ header `sim.ts:8–14` (đã lỗi thời nhiều chỗ — xem F-C1). |

### Cần sửa

| Mã | Mô tả | Bằng chứng | Cách sửa gợi ý |
|---|---|---|---|
| F-N1 | Số file test sai: mapping ghi "19 file" (B20, B21); B21 tự liệt kê 20 tên; trên disk có **25** file `*.test.ts`. Thiếu: `sim`, `stats-pipeline`, `team-roles`, `throwin`, `timeline-export`. | `ls engine/test/*.test.ts \| wc -l` = 25. Danh sách mapping B21 đếm tay = 20 tên. | Sửa thành 25 file + liệt kê đủ (hoặc bỏ liệt kê tên, chỉ ghi số + ví dụ). Suite 139/141 thì đúng (corroborate `IMPLEMENT-L5c.md:3`), giữ nguyên. |
| F-N2 | Toàn bộ số dòng `sim.ts`/`pass.ts` trong mapping là dòng CUR (đã bị L8 sửa), không phải L5c như header tuyên bố; header còn ghi sai "các file khác giữ md5 L5c" trong khi `pass.ts` cũng đã đổi. | `sim.ts` CUR `407/2188/3003/3118/209` vs L5c `370/1889/2666/2781/186`; `pass.ts` CUR `376/403/422/448/270` vs L5c `330/357/376/402/224`. `pass.ts` md5 CUR `cdc8186c…` ≠ L5c `0850f8c7…`, diff +46 dòng L8. | Chọn một chuẩn và ghi rõ: hoặc đổi mọi trích dẫn về số dòng L5c, hoặc sửa header thành "trích dẫn theo working tree lúc mapping (đã gồm L8 một phần)" + liệt kê md5 thật cả hai file đã đổi. Riêng B16 phải ghi rõ `accelTau`/`rampedAvgSpeed`/`resetL8State`/`vCurr` là L8-only, không có ở L5c. |
| F-N3 | B18: trích dẫn roll penalty 25% sai vị trí — `sim.ts:3267` chỉ là comment đầu hàm `takePenalty` ("penalty from a foul in the box, or from a handball-style call…"), roll thật ở chỗ khác. | Roll thật CUR `sim.ts:2126`: `if (distToOwnGoal < 18 && this.rng.chance(0.25)) { this.takePenalty(...) }`. | Đổi trích dẫn thành `sim.ts:2126` (foul-trong-box → penalty 25%); giữ `3267` chỉ cho comment handball-style ở corner routine nếu cần. |
| F-N4 | B10 KEEP mâu thuẫn nội bộ: mapping tự liệt kê thiếu sót đúng tầm spec (không phân biệt hướng nhận, không head-scan) mà vẫn KEEP. | `pass.ts:403–406` comment: "the sim has no body-orientation state, so facing is NOT modelled"; `timeline-export.ts:33`: "no head-scan, no side/back-receive". | Chuyển B10 → REFACTOR (nhỏ), hoặc giữ KEEP kèm lý do vì sao các gap trên không đổi verdict + điều kiện đo video thật. Cập nhật tổng số nếu đổi verdict. |
| F-N5 | B5: "8 role" — thực tế 9 role. | `team-roles.ts:22–31`: Goalkeeper, BuildUp, Progress, Attack, Press, HoldLine, Cover, Guard, Mark = 9. | Sửa "8 role" → "9 role". |
| F-N6 | B3: câu tóm tắt grep thiếu — mapping ghi grep chỉ trúng `vision` ở `atomic.ts:145,250`, nhưng còn nhiều chỗ khác (không đổi kết luận MISSING). | `vision` còn ở `types.ts:8`, `sim.ts:2677`, `stat-provenance.ts:39`; `scan` trúng `head-scan` ở `timeline-export.ts:33,557` (dạng khẳng định "không có" — thực ra càng củng cố MISSING). | Sửa câu grep cho đủ, hoặc ghi "không có module perception; các hit còn lại chỉ là trọng số attr / ghi chú 'không có'". |

### Khuyến nghị

| Mã | Mô tả | Bằng chứng | Cách sửa gợi ý |
|---|---|---|---|
| F-R1 | B9: through-ball 131,7/trận (theo queue §2.6) lệch với số L5c A/B 102,7/trận trong `QC-DRAFT-L8-1.md:14`. Không rõ 131,7 đo ở baseline nào. | Queue `FC27-MECHANISMS-QUEUE.md:27` ghi 131,7; `QC-DRAFT-L8-1.md:14` ghi through-ball 102,7 (L5c A/B 3 seed). | Ghi rõ nguồn + thời điểm đo của 131,7, hoặc dùng số L5c A/B 102,7 làm baseline hiện hành. |
| F-R2 | B11: "~3 m/s (sim.ts:13)" — dòng 13 không chứa số này (3 m/s ở header dòng 8), và nguồn duy nhất là header đã lỗi thời. | `sim.ts:8` "dribble speed ~3 m/s"; `sim.ts:13` chỉ có "35% of decisions are dribble-only". | Đổi trích dẫn về dòng 8 + ghi "(header)" hoặc đối chiếu tốc độ rê trong code `movePlayer`/carrier loop rồi trích dòng code thật. |
| F-R3 | Các số GSR (pressDist 38% vs 14,8%, stand thật 7,5%…) được mapping lấy theo queue/brain; QC này không đo lại từ dữ liệu SoccerTrack gốc. | Không có file GSR nào được mở lại trong vòng QC này; số khớp chéo giữa queue, brain-round và QC-DRAFT-L8-1 nhưng chưa phải kiểm chứng độc lập từ dữ liệu thô. | Ghi chú nguồn GSR trong mapping là "theo queue/brain, chưa re-QC từ dữ liệu thô" — không tính là lỗi, chỉ là giới hạn truy vết. |

## Kết luận

- **Đếm số (2): PASS.** 6/10/1/4/3 = 24, khớp bảng.
- **B6/B20 (3): PASS.** `laneClear` đã được ghi đúng là mảnh đã có;
  B20 mô tả đúng nền harness.
- **§5 loại bỏ (5): PASS.** Đúng luật một-engine và khớp queue.
- **§6 Top 5/Top 3 (6): PASS** với lưu ý sửa lý do mục B4 theo F-C1.
- **§7 brain (7): PASS.** 0/5 vòng, 5 file câu hỏi, số liệu khớp file
  vòng; không có kết luận brain nào lọt vào bảng chính.
- **BLUEPRINT-MODULES.md (8): PASS** (nhất quán nội bộ; cảnh báo nguồn
  đầy đủ; giới hạn đối chiếu gốc ghi rõ ở đầu báo cáo này).
- **FAIL chung vì 5 Chặn (F-C1–F-C5) + 6 Cần sửa (F-N1–F-N6).**
  Lỗi nặng nhất là F-C2 (xếp hàng sai L9/L10 + rơi mất Inspire) và F-C1
  (REPLACE dựa trên tiền đề sai) — cả hai đều đổi quyết định xếp hàng,
  không chỉ là lỗi chính tả. Ngoài ra F-C4/F-C5/F-N1/F-N2 cho thấy một
  mẫu lỗi chung: mapping có chỗ tin header comment cũ (`sim.ts:8–14`)
  và claim cũ của queue thay vì đọc code thật — cần sửa triệt để ở vòng
  fix, không vá từng dòng.

## Bước tiếp theo đề xuất (cho parent)

1. Người viết mapping sửa F-C1–F-C5 + F-N1–F-N6 (F-R1–F-R3 tùy chọn
   kèm theo), cập nhật bảng tổng số nếu B10/B4 đổi verdict.
2. Re-QC hẹp (chỉ các finding trên + đếm lại tổng số) trước khi dùng §4
   để xếp hàng; không mở L11/L12/L13 cho tới khi F-C2/F-C3 xong.
3. Sửa luôn claim "FK không wall" trong queue §2.11 (nguồn gốc của F-C4)
   để lần sau không copy lại.
4. Khi toàn văn `chatgpt-blueprint-2d-full.md` về: điền B22–B24 + §8
   mục 2–4, rồi re-QC phần bổ sung (không cần QC lại toàn bộ bảng).
