# Fix report vòng 1 — Design line-hold 4-2-3-1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người sửa**: DESIGNER subagent (fix round 1)
- **Ứng với**: `audit/vong-01/audit_1.md` (QC độc lập vòng 1 — FAIL, 15 findings:
  3 blocker, 6 major, 6 minor)
- **Phạm vi sửa**: `DESIGN-LINE-HOLD-4231.md` (871 → 1336 dòng) +
  `LAP-10X-DESIGN.md` (vòng 11–13 + ghi chú sửa vòng 10). Không sửa spec
  tactics, không chạm engine code, không commit/push/deploy.
- **Yêu cầu mới trong lúc sửa**: REQ-LH-06 (09:45 — prediction, tầng trên
  awareness) + REQ-LH-07 (09:46 — football simulator thật sự là tiêu chí bao
  trùm). Cả hai đã đưa vào rework F-01 (xem mục riêng dưới bảng).
- **Instruction mirror đã đọc**: `~/workspace/instruction/` đồng bộ 2026-10-16
  (ghi theo C15).

## Chi tiết sửa

| Finding | Nguyên nhân gốc | Cách sửa | File đã đổi | Verify (lệnh / bằng chứng) | Trạng thái |
|---------|----------------|----------|-------------|-----------------------------|------------|
| F-01 (blocker, REQ-LH-05) | Design lấy aggregate stats làm trọng tâm + tiêu chí thành công; không có model per-player nào (awareness chỉ 1 câu §2; §4.4 chạy theo đội + line; §5.7 mục 1–8 toàn aggregate; §5.7 kết + §6.4 mục 4 đặt "triangle-break giảm, stand% → 7.5%" làm tiêu chí thành công — đúng thứ LH-05 cấm) | Thêm **§2A (dòng 220–398) — model per-player HAI tầng, cơ chế lõi**: §2A.0 vòng lặp per-player; §2A.1 awareness — bảng 11 slot (nhận biết → quyết định → thể hiện trong chuyển động); §2A.2 prediction P-a/P-b/P-c + bảng theo vai trò; §2A.3 nền P1 reuse-vs-mới; §2A.4 failure taxonomy 2 tầng (thiếu awareness + đoán sai và cái giá); §2A.5 khối = tổng 11 quyết định; §2A.6 giới hạn so với cầu thủ thật. Viết lại **§5.7 (dòng 996–1096)**: metric chính P1–P5 per-player (P1 awareness thực-vs-kỳ-vọng, P2 prediction độ sớm/hit rate/độ chính xác, P3 đoán sai + hệ quả, P4 triangle-break hình học kèm người gây vỡ, P5 tái lập theo cầu thủ); aggregates cũ demote thành chẩn đoán D1–D8; mốc video thật (stand 7.5% / recvStatic 17.1% / recvDisp 2.3 m) làm tham chiếu, KHÔNG phải cổng. Viết lại **§6.4 (dòng 1202–1246)**: mục 4/5 = báo cáo per-player đầy đủ + trung thực (kể cả khi nhiều cầu thủ vẫn thiếu awareness — đó là phát hiện, không phải fail); mục 6 = integrity + định nghĩa "nhiễu" (xem F-12). Xóa câu "Line-hold thành công khi: triangle-break giảm… stand% đi về phía 7.5%". Thêm §0 hàng tiêu chí bao trùm LH-07 + §9 hàng LH-05/06/07 | `DESIGN-LINE-HOLD-4231.md` §0, §2, §2A (mới), §5.7, §6.4, §9; `LAP-10X-DESIGN.md` vòng 11 | `grep -n "Line-hold thành công khi: triangle" DESIGN-LINE-HOLD-4231.md` → 0 kết quả (chỉ còn 1 câu trích dẫn lịch sử trong §5.7 đã ghi rõ là bản cũ); `grep -c "2A\." DESIGN-LINE-HOLD-4231.md` → 33; §5.7 có P1–P5 + D1–D8, §6.4 có 8 mục | đã sửa |
| F-02 (blocker) | §1.3 kiểm tam giác chỉ ở mức topo ("0 defect") trong khi tam giác duy nhất của LDM—RDM (LDM—RDM—CAM) suy biến diện tích 0 ở anchor nghỉ (LDM [38,34], RDM [52,34], CAM [65,34] thẳng hàng y=34) | §1.3 viết lại: bảng diện tích tam giác theo anchor thật + **luật tam giác hình học** (topo + diện tích > 0 mới đếm) + **rút lại kết luận "Không có defect"** (ghi rõ là SAI): 1 defect thật — line pivot không có tam giác chuyền thật ở trạng thái nghỉ; quản lý bằng luật mở-tam-giác (mở khi pivot tách ngang §3.4/B-04 hoặc tách theo bóng) + đếm vào metric §5.7-P4 nếu trace cho thấy pivot giữ y=34 suốt phase. Graph giữ nguyên 21 line (không thêm line vá — việc của tactics/Danny). §6.4 mục 2: test triangle phải kiểm cả diện tích | `DESIGN-LINE-HOLD-4231.md` §1.3 (dòng 91–162), §6.4 mục 2 | Python tính theo anchor fixture: LDM—RDM—CAM = 0.0 (defect duy nhất); các tam giác khác > 0 (GK—LCB—RCB 152, LB—LCB—LDM 116, LDM—CAM—LW 297, RDM—CAM—RW 143, LDM—LW—LB 467, RDM—RW—RB 453); `grep -n "0 defect" DESIGN-LINE-HOLD-4231.md` → chỉ còn câu rút lại (§1.3) + §6.4 mục 2 | đã sửa (defect được quản lý, không được loại bỏ — xem "Chưa sửa được") |
| F-03 (blocker) | Không có đồng hồ defensive transition: burst counter-press 5–8 s (GP-3) vượt cửa sổ 150 tick của `phaseAt`; §5.5(c) không implement được | Thêm **`defPhaseClock`** mirror `phaseClock`: §3.6 (dòng 527–554) — `tick - lastPossessionTick`, 0–240 tick; 150–240 tick = `phaseAt` đã trả `organised_defence` nhưng burst vẫn chạy — chỉ đồng hồ này phân biệt được; tick kết thúc burst là BLANK trong [150, 240] (B-13 mới). §3.5 heading 0–5s → 0–8s + ghi chú đồng hồ; §5.5(a)/(c) viết lại theo `defPhaseClock`; §6.1 thêm hàm `defPhaseClock(tick, lastPossessionTick)`; §6.3 `phaseAt` bullet ghi cả hai đồng hồ | `DESIGN-LINE-HOLD-4231.md` §3.5, §3.6, §5.5, §6.1, §6.3, §7.1 (B-13) | `grep -n defPhaseClock DESIGN-LINE-HOLD-4231.md` → 10 hit (§3.5, §3.6, §4.4, §5.5, §6.1, §6.3, §7.1); đối chiếu `sim.ts:1629-1642` (`recentRegain <= 150` áp cả hai phía) đã xác nhận từ audit | đã sửa |
| F-04 (major) | §3.8 (nguồn sự thật) mâu thuẫn §5 trên cùng line/cùng phase (GK—CB build-up; MID/back xa + CAM—ST organised defence); không luật nào nói rest hay transient thắng | Chốt **luật rest-vs-transient** (§3.8 header, dòng 555+): ma trận = trạng thái NGHỈ (line quay về + ở phần lớn thời gian); §5 = excursion nhất thời khỏi rest; khi khác nhau thì §5 là transient, §3.8 là rest. Thêm §5.0 mục 0 (luật đọc (b)); đánh dấu transient tại §5.1(b)(1) (GK—CB CĂNG lúc CB tách đón bóng, rest = G) và §5.4(b) (shear đổi cánh, rest = G); §4.4 bước 3 phân biệt trạng thái nghỉ vs tức thời | `DESIGN-LINE-HOLD-4231.md` §3.8, §5.0, §5.1, §5.4, §4.4 | Đọc lại §5.1(b)(1) + §5.4(b) sau sửa — cả hai đều ghi rõ "transient, rest = G"; không còn cặp §3.8/§5 nào mâu thuẫn mà không ghi chú (các phase khác §5.2/§5.3/§5.6 đã khớp ma trận theo audit) | đã sửa |
| F-05 (major) | Q-03 bác "giữ cả hai pivot ở G" bằng lý do tam giác sai hình học | Lựa chọn "Tách" GIỮ NGUYÊN; lý do đổi thành **half-space** (không tách thì MID 4 chỉ có 3 người thật, half-space TG/PG hở — LD-1). Lý do tam giác cũ **rút lại có bằng chứng số** trong chính Q-03: tam giác LDM—LW—LB = 467 m² và RDM—RW—RB = 453 m² TỒN TẠI ngay cả khi 2 pivot cùng y=34; 2 pivot không "chồng nhau" (anchor x cách 14 m) | `DESIGN-LINE-HOLD-4231.md` §8 Q-03 | Python: diện tích 467 / 453 (xem F-02); §1.1 anchor DM [38,34] vs MC [52,34] | đã sửa |
| F-06 (major) | N-state của line thường trực (LDM—CAM/RDM—CAM = N ở organised defence) chưa định nghĩa đối với tam giác; metric triangle-break không tính được | §4.1 thêm **nghĩa NGẮT thứ ba: `NGẮT-rest`** (line thường trực tắt theo phase — ở v1 chỉ 2 line trên) bên cạnh `NGẮT-phase` (line phase) và `NGẮT-đứt` (lỗi). **Chốt: line ở N KHÔNG tham gia tam giác** ở phase đó; tam giác cần cạnh đó coi như không tồn tại và không phải triangle-break. Hệ quả ghi rõ: ở organised defence CAM—LW chỉ còn dựa vào CAM—LW—ST. Metric triangle-break định nghĩa lại (§4.1 + §5.7-P4): mất mọi tam giác HÌNH HỌC mà mọi cạnh còn lại đều đang hoạt động. §3.8 chú (2) + §3.4 "N/H mạnh" → "N (N-rest)" cập nhật theo | `DESIGN-LINE-HOLD-4231.md` §4.1 (dòng 633–677), §3.4, §3.8 chú (2), §5.7-P4 | Đọc §4.1 sau sửa — đủ 3 nghĩa NGẮT + quy tắc N-vs-tam-giác + ví dụ CAM—LW; `grep -n NGẮT-rest` → §3.4, §3.8, §4.1, §4.4 | đã sửa |
| F-07 (major) | §6 thiếu data plumbing: perceiver không rõ; line-state lưu ở đâu; chữ ký mang line-state vào microDecide/intentTarget; đường cho private `lastPossessionTick`/`phaseAt` vào module pure | §6.1 thêm mục **Data plumbing** (dòng 1122–1166): perceiver = chính hai đầu mút, độ dài line = trung bình 2 chiều perceived (`dist(A, perceivedMate(A,B))` + `dist(B, perceivedMate(B,A))`); quy tắc "Sim tính, module pure chỉ nhận giá trị thuần" — `lineHoldTick` (method mới trên `Sim`) gọi `this.phaseAt` / `this.lastPossessionTick` / `this.perceivedMate` trong cùng class rồi truyền giá trị thuần qua `LineHoldInput { tick, phaseByTeam, attackClock, defClock, perceived, anchors, anticipation }`; **field mới `Sim.lineHold: LineHoldState`** (`byLine` + `byPlayer` + `predictions`); `LineHoldPlayerView` (lát cắt per-player); `LinePrediction` (MỚI). §6.2: `intentTarget(p, kind, tick, lineCtx?)` (tham số thứ tư tùy chọn); microDecide đọc `this.lineHold` + truyền lát cắt của chính `p`. §4.4 flow bước 2/6 viết lại theo | `DESIGN-LINE-HOLD-4231.md` §6.1, §6.2, §4.4 | Đối chiếu code đã xác nhận: `perceivedMate(c, m, tick)` `sim.ts:605-640` trả `{x,y,vx,vy,blank}`; `lastPossessionTick` private `:4824`; `phaseAt` private `:1629`; `intentTarget(p, kind, tick)` `:2056` (gọi tại `:2137` trong microDecide); `grep -n "LineHoldInput\|LineHoldPlayerView\|LinePrediction\|lineHold:" DESIGN-LINE-HOLD-4231.md` → §6.1/§6.2 đầy đủ | đã sửa |
| F-08 (major) | §5.7 ghi "Bộ đếm nội bộ 30 Hz (counters trong sim)" như hạ tầng sẵn có — thực tế không có line-state counter nào | Hàng nguồn thứ 3 của bảng §5.7 viết lại: **bộ đếm line-state là việc mới của T2** (tính từ recorder 5 Hz + `lineHoldTick` mỗi 6 tick), KHÔNG phải hạ tầng sẵn có; ghi rõ `sim.ts` có counters đo trận (grep `counter` 26 hit) nhưng 0 counter line-state; cảnh báo ước lượng T2/T3 phải tính việc này | `DESIGN-LINE-HOLD-4231.md` §5.7 bảng nguồn | `grep -n "Bộ đếm nội bộ 30 Hz" DESIGN-LINE-HOLD-4231.md` → 0 kết quả; `grep -n counter engine/src/sim.ts` (26 hit, 0 line-state counter) — đã chạy trong lúc verify | đã sửa |
| F-09 (major) | §1.1 + Q-01 dựa trên "DM có role `BuildUp` ở mọi phase tấn công" — sai 3/4 phase | §1.1 (dòng ~60) + Q-01 viết lại theo `team-roles.ts:43-71`: DM → `BuildUp` CHỈ ở `build_up`; `progression` DM → `Progress`; `organised_attack` DM/MC → `Progress`; `attacking_transition` mọi outfield → `Attack`. **Lựa chọn DM-lùi GIỮ NGUYÊN, đứng trên anchor sâu** ([38,34] vs [52,34]); role chỉ ủng hộ trong đúng phase build-up | `DESIGN-LINE-HOLD-4231.md` §1.1, §8 Q-01 | `sed -n '40,75p' engine/src/team-roles.ts` đã đọc trực tiếp (roleInPossession); `grep -n "BuildUp. mọi phase tấn công" DESIGN-LINE-HOLD-4231.md` → 0 kết quả | đã sửa |
| F-10 (minor) | B-12 trích §3.7 — section không tồn tại (set piece ở §3.9) | B-12 → **§3.9**, ghi chú "(sửa F-10: bản cũ ghi §3.7, section này không tồn tại)" | `DESIGN-LINE-HOLD-4231.md` §7.1 B-12 (dòng 1264) | `grep -n "§3\.7" DESIGN-LINE-HOLD-4231.md` → chỉ còn ghi chú sửa F-10 | đã sửa |
| F-11 (minor) | §6.2 "một lần mỗi 6 tick (cùng nhịp microDecide)" sai nhịp microDecide | Hàng `step(tick)` viết lại: `lineHoldTick()` chạy tại **`tick % 6 === 0`** (nhịp toàn cục 5 Hz xác định), sau microDecide, trước movement loop; giải thích rõ microDecide chạy MỖI tick (`sim.ts:2209`) với stagger per-player (`tick % 6 === playerIndex % 6`, `:2096-2099`) nên "cùng nhịp" là sai — các cầu thủ khác đọc line-state mới nhất ≤ 5 tick tuổi ở lượt của mình. Hàng microDecide sửa theo (gọi mỗi tick + stagger) | `DESIGN-LINE-HOLD-4231.md` §6.2 | Đối chiếu `sim.ts:2096-2099` (`if (tick % 6 !== i % 6) continue`) + `:2209` (`this.microDecide(tick)`) đã đọc trực tiếp | đã sửa |
| F-12 (minor) | §6.4 mục 4 "không lệch khỏi baseline ngoài nhiễu" — "nhiễu" không định nghĩa | §6.4 mục 6 (đánh số mới): **"nhiễu" = khoảng [min, max] của chính metric đó trên tập seed cố định của baseline** (cùng seed, cùng số trận); A/B trong băng = nhiễu, ngoài băng = thay đổi thật phải giải thích. So sánh theo seed, không cổng tuyệt đối | `DESIGN-LINE-HOLD-4231.md` §6.4 mục 6 | Đọc §6.4 mục 6 sau sửa — định nghĩa kiểm được, không số bịa (min/max lấy từ chạy baseline, không đặt trước) | đã sửa |
| F-13 (minor) | 2 line mirror build-up (GK—RDM, RDM—LCB) không có trong ma trận §3.8 | Thêm **2 hàng mirror** vào ma trận (GK—RDM, RDM—LCB: K† ở build-up, N ở 5 phase còn lại) + chú thích † (chỉ bật khi Q-01 chốt MC-lùi; mirror đổi hai cell bất đối xứng build-up cho nhau). Ma trận 23 → **25 hàng**; §1.4 + §4.1 + §6.4 mục 1 cập nhật số hàng cho khớp | `DESIGN-LINE-HOLD-4231.md` §3.8, §1.4, §4.1, §6.4 | Parse ma trận bằng máy: `awk '/^### 3\.8/,/^Đọc bảng/' … | grep -c '^| [A-Z]'` → 26 (gồm 1 hàng header) = **25 hàng dữ liệu** | đã sửa |
| F-14 (minor) | §3.4 "Compact: mọi line ngắn lại" mâu thuẫn bề mặt với 4 line = C ở organised defence | §3.4 thêm câu hòa giải: "ngắn lại" = **tuyệt đối so với phase tấn công**; 4 cell C (CAM—LW/RW, LW—ST/ST—RW) = dài hơn **L0 của chính phase phòng ngự** (cặp tiền đạo + cánh tách ngang cover width trong khi block sau co lại) | `DESIGN-LINE-HOLD-4231.md` §3.4 (dòng 477–506) | Đọc §3.4 sau sửa — câu hòa giải có mặt, phân biệt tuyệt đối/tương đối rõ ràng | đã sửa |
| F-15 (minor) | 6 cell C ở final third chỉ có trong ma trận, không có lý do trong §3.3 | §3.3 thêm đoạn lý do (một lý do cho cả 6 cell): LB—LDM, RB—RDM, LDM—LW, RDM—RW, LDM—CAM, RDM—CAM = C vì là **line cầu nối giữa khối HOLD (2 CB + 2 pivot ở lại) và hàng 6 (dâng cao)**; line nội bộ HOLD giữ G, line nội bộ hàng 6 CHÙNG — chỉ line cầu nối mới CĂNG | `DESIGN-LINE-HOLD-4231.md` §3.3 (dòng 448–476) | Đọc §3.3 sau sửa — 6 cell đều nêu tên + 1 lý do chung, truy được từ ma trận | đã sửa |

## Thêm theo REQ-LH-06 (prediction — 13/11 09:45)

- **§2A.2 (dòng 285–319):** tầng prediction với 3 loại đoán P-a (phase tiếp
  theo), P-b (điểm đến của bóng), P-c (nước đi tiếp theo của đồng đội/đối
  thủ) + bảng đoán mạnh nhất theo vai trò + cách đón trước (đón bóng / đón
  phase / đón run).
- **Đo prediction (§5.7-P2/P3) + acceptance (§6.4 mục 5):** độ sớm (lead
  time, tick), tỉ lệ đoán đúng (hit rate), độ chính xác điểm đến — đều
  per-player/per-role/per-phase; mọi lần đoán sai ghi đủ 4 trường (cầu thủ,
  loại đoán, vị trí đón sai, hệ quả line/tam giác vỡ).
- **Nền P1 (§2A.3, dòng 320–343):** mental map (`PlayerPerception`,
  `estimatedPosition`, `halfLifeSeconds`, `isBlank`, scan intervals) +
  anticipation store (`sim.ts:1776` `anticipation`, `:1779`
  `anticipationContext`, `:824` `updateAnticipation`, `:871`
  `buildAnticipationStore`, `:3121` `scorePassTargets`, cap 1.5 m
  cumulative, `m2EntryX/Y`, `anticipationHoldTicks` `:1797`) được REUSE;
  chỉ 2 thứ MỚI: `LinePrediction` (dự đoán 3 loại cho MỌI cầu thủ, không
  chỉ receiver) + prediction trace trong `lineHold` result field. Ranh giới
  cứng: line-hold KHÔNG sửa perception substrate và KHÔNG sửa anticipation
  store (§6.3). Đã đọc DESIGN-P1 §5 (P1-REC) + `perception.ts` trước khi viết.
- **BLANK mới:** B-15 (chân trời prediction + cửa sổ chờ sự kiện), B-16
  (ngưỡng "đoán đúng" cho P-b/P-c) — không đặt số ở v1.

## Thêm theo REQ-LH-07 (governing criterion — 13/11 09:46)

- **§0 thêm hàng "Tiêu chí bao trùm (LH-07)"**: football simulator thật sự
  là tiêu chí duy nhất; mọi thiết kế + đo đạc chỉ phục vụ "trận sim có đá
  như trận thật không — từng cầu thủ có hành xử như cầu thủ thật không".
- **§5.7/§6.4 viết lại theo khung LH-07** (xem F-01): không mục acceptance
  nào còn đọc được thành "qua cổng số"; mốc video thật chỉ là tham chiếu.
- **§2A.6 (dòng 389–398):** 5 đơn giản hóa elegant-but-unreal được ghi rõ
  là giới hạn (phaseAt chỉ 3 tín hiệu; line-state tương đối đầu phase;
  độ dài line = trung bình 2 chiều perceived; prediction chỉ từ tín hiệu
  trong engine; mọi cầu thủ cùng một luật — khác biệt cá nhân là việc v2+),
  không giấu.
- **§9:** thêm hàng LH-07 (test = đối chiếu per-player với video thật).

## Chưa sửa được
- **F-02 (một phần — defect được quản lý, không loại bỏ):** tam giác
  LDM—RDM—CAM suy biến ở trạng thái nghỉ vẫn tồn tại trong graph (không
  thêm line vá). Lý do: thêm line là thay đổi luật shape thuộc tactics
  chat / Danny, không phải của design này. Quản lý bằng luật mở-tam-giác
  (§1.3) + B-04/Q-03 + đếm vào §5.7-P4 nếu trace cho thấy pivot giữ y=34
  suốt phase. Nếu Danny muốn loại bỏ hẳn defect: thêm 1 line (vd LDM—RDM
  cần tam giác thứ hai) hoặc quy định pivot tách ngang ngay từ anchor —
  quyết định này thuộc vòng sau / tactics chat, không tự chọn ở đây.
- **Không có finding nào khác chưa sửa.** Các BLANK mới/cũ (B-04, B-13,
  B-14, B-15, B-16 + B-01..B-12) không phải finding chưa sửa — chúng là
  đại lượng chờ đo từ tracking thật theo luật BLANK, đã ghi nguồn đo +
  kế hoạch đo trong §7.1.

## Đề nghị cho audit_2
- Verify §2A đủ 2 tầng per-player theo REQ-LH-05/06 (bảng 11 slot L1 +
  P-a/P-b/P-c L2 + failure taxonomy 2 tầng), và §5.7/§6.4 không còn câu nào
  đặt aggregate làm tiêu chí thành công (kiểm bằng grep "thành công khi"
  + đọc §6.4 mục 4–6).
- Chạy lại kiểm bằng máy: triangle incl. diện tích (chỉ LDM—RDM—CAM = 0);
  matrix 25 hàng (21 + 2 phase + 2 mirror); grep trích dẫn `sim.ts` /
  `team-roles.ts` / `perception.ts` trong §6 + §10 (đặc biệt
  `intentTarget(p, kind, tick, lineCtx?)`, `tick % 6 === 0`,
  `roleInPossession` `:43-71`, anticipation fields).
- Kiểm hồi quy: các sửa F-04/F-06/F-13 không làm lệch ma trận §3.8 so với
  lời văn §§3.1–3.6 (audit vòng 1 đã kiểm 30 claim = 0 mismatch — vòng 2
  kiểm lại trên ma trận 25 hàng); kiểm §5.1(b)(1)/§5.4(b) đã đánh dấu
  transient; kiểm "nhiễu" §6.4 mục 6 có kiểm được không.
- Coi chừng: §2A.6 liệt kê 5 giới hạn vs cầu thủ thật — audit vòng 2 xác
  nhận chúng được ghi là giới hạn (không phải khẳng định), và không có
  giới hạn nào khác bị giấu trong §3–§6.

## Follow-up cho coordinator (KHÔNG thuộc fix round — parent/coordinator sở hữu)
- **CYCLE-README.md — T1 row** liệt kê LH-01/05/06 nhưng **chưa có LH-07**;
  **T3 row** liệt kê LH-02/04/05 nhưng **chưa có LH-06 và LH-07**. Đề nghị
  coordinator cập nhật cả hai hàng cho khớp REQ-LH-06 (09:45) + REQ-LH-07
  (09:46). Designer KHÔNG tự sửa CYCLE-README.md (parent sở hữu file này).
- **Spec tactics (READ-ONLY):** không có thay đổi spec nào cần gửi về
  tactics chat từ fix round này — defect F-02 được quản lý trong design,
  không yêu cầu sửa spec. Nếu Danny muốn loại bỏ hẳn defect (thêm line /
  đổi anchor pivot), đó là đề nghị gửi tactics chat ở vòng sau, không phải
  quyết định của fix round này.

---

## Errata (13/11/2026, fix round 2 — QC vòng 2 phát hiện, ghi thêm, không sửa nội dung cũ)

- **E-1 — `defPhaseClock` "10 hit" (hàng F-03 trong bảng trên): SAI, thực tế
  là 8 occurrence** (`grep -c defPhaseClock DESIGN-LINE-HOLD-4231.md` → 8,
  tại §3.5, §3.6 ×2, §4.4, §5.5, §6.1, §6.3, §7.1). Nội dung không thiếu
  section nào — chỉ con số đếm trong báo cáo này lệch. Số đúng: **8**.
- **E-2 — `NGẮT-rest` "→ §3.4, §3.8, §4.1, §4.4" (hàng F-06 trong bảng
  trên): diễn đạt LỎNG, cần chính xác lại.** Chuỗi chính xác `NGẮT-rest`
  chỉ xuất hiện ở **3 dòng**: §4.1 ×2 + §4.4 ×1 (dạng "NGẮT-rest (§4.1)"
  ở §4.4); §3.4/§3.8 dùng dạng "N (N-rest…)" / "N-rest" chứ không dùng
  chuỗi `NGẮT-rest`. Nội dung (3 nghĩa NGẮT + line ở N không tham gia tam
  giác) có mặt đủ ở cả 4 section — chỉ câu đếm grep trong báo cáo này
  viết lỏng. Số đúng: **3 dòng chứa chuỗi chính xác**.
- **E-3 — `anticipationContext` (`:1779`) (mục "Thêm theo REQ-LH-06"):
  SAI số dòng, field thực tế ở `:1781`** (`:1779` là dòng comment trong
  `sim.ts`; field `private anticipationContext` khai báo ở `:1781` — đã
  xác minh bằng đọc trực tiếp `sim.ts:1774-1782`). Design đã sửa cả 2 chỗ
  trích (§2A.3, §10) trong fix round 2 (N-11); errata này chỉ sửa hồ sơ
  của báo cáo vòng 1.
