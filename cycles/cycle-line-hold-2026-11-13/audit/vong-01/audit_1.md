# Audit vòng 1 — Design line-hold 4-2-3-1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người audit**: QC độc lập (subagent riêng, không viết design)
- **ref**: `SHAPE-LINES-4-2-1-3.md` §1–§2 (21-line law + phase deformations) +
  `CYCLE-README.md` task matrix (REQ-LH-01..05, T1/T1b) +
  `MAU-AUDIT-VONG.md` (template) + `engine/src/sim.ts` (đối chiếu trích dẫn code)
- **Phạm vi**: toàn bộ `DESIGN-LINE-HOLD-4231.md` (§§0–10) + `LAP-10X-DESIGN.md`
  (10 vòng) — kiểm độc lập bằng máy: triangle check parse trực tiếp từ bảng
  §1.2, ma trận §3.8 đối chiếu §§3.1–3.6, grep mọi trích dẫn `sim.ts`,
  quét số bịa, check §8, check T1b §5 đủ 6 phase × 5 mục, check REQ-LH-05
  (per-player awareness, bổ sung 13/11 09:41).
- **Vòng trước**: vòng đầu (không có audit trước)

## Phương pháp (độc lập, không tin claim của designer)

- Triangle: parse 21 line từ bảng §1.2 bằng Python, tính neighbour chung từng
  line; verify 30 tam giác liệt kê ở §1.3; tính diện tích từng tam giác theo
  anchor fixture thật (`engine/fixtures-mu-vs-arsenal.json`).
- Matrix: parse bảng §3.8 (23 line × 6 phase) bằng Python, đối chiếu 30
  claim trạng thái trong §§3.1–3.6 (0 mismatch trên các claim đã nêu — xem
  ghi chú dưới bảng findings).
- Code: grep `engine/src/sim.ts`, `team-roles.ts`, `offball.ts`,
  `fixtures-mu-vs-arsenal.json`, `types.ts` cho mọi tên hàm/số dòng/hằng số
  design trích dẫn.
- BLANK: grep số bịa (`1–2 s`, số dòng sai `:2086`/`:647`/`5195+`) — 0 kết quả.
- REQ-LH-05: grep `mỗi cầu thủ|từng cầu thủ|per-player|theo vai trò` + đọc
  §2, §4.4, §5.7, §6.4, §9.

## Findings (holes/gaps so với ref)

| ID | Mô tả | ref yêu cầu | Thực tế | Mức độ | Bằng chứng |
|----|-------|-------------|---------|--------|------------|
| F-01 | Design lấy aggregate stats làm trọng tâm + tiêu chí thành công, KHÔNG có per-player awareness model làm core mechanism | REQ-LH-05 (CYCLE-README): "Thiết kế phải định nghĩa theo từng cầu thủ/vai trò: họ nhận biết gì → họ quyết định gì → điều đó tạo ra chuyển động của khối ra sao. Đo cũng đo theo từng cầu thủ… Stats chỉ là nền chẩn đoán, KHÔNG phải tiêu chí thành công." | Không có bảng/model nào theo từng cầu thủ/vai trò (perceive → decide → move). Awareness chỉ là 1 câu ở §2 ("biết phase hiện tại + line nào của mình đang ở trạng thái nào"). §4.4 flow chạy theo đội + line, không theo cầu thủ. §5.7 mục 1–8 toàn aggregate theo phase (độ dài line, compactness, triangle-break count, re-formation time, propagation delay, tỉ lệ chủ động theo phase) — không có metric nào so chuyển động thực vs kỳ vọng theo vai trò phase + line của từng cầu thủ, không chỉ ra được cầu thủ/vai trò nào thiếu awareness và thiếu thế nào. Ngược lại, §5.7 kết: "Line-hold thành công khi: triangle-break giảm, thời gian tái lập ngắn lại, stand% đi về phía 7.5%" và §6.4 mục 4 lặp lại tiêu chí aggregate này — đúng thứ REQ-LH-05 cấm làm tiêu chí thành công. Mảnh per-player duy nhất: §5.5(d) "trace phải chỉ ra được tên người [presser lùi chậm nhất]" và §6.2 "mỗi cầu thủ chỉ kéo theo line của mình" — là mảnh vụn, không phải model. | blocker | `DESIGN-LINE-HOLD-4231.md:711-712` ("Line-hold thành công khi: triangle-break giảm… stand% đi về phía 7.5%"); `:795` (§6.4 mục 4: "triangle-break giảm, stand% giảm về phía 7.5%"); §5.7 mục 1–8 (toàn aggregate, 0 metric per-player); grep `mỗi cầu thủ\|từng cầu thủ\|per-player` → chỉ §6.2 + §5.5(d); `CYCLE-README.md` REQ-LH-05 |
| F-02 | Line LDM—RDM chỉ có đúng 1 tam giác, và tam giác đó SUY BIẾN (diện tích 0) ở trạng thái nghỉ — §1.3 vẫn kết luận "0 defect" | Luật tam giác (spec §1.1 + §1.2 design): mọi line ∈ ≥1 tam giác = có phương án chuyền an toàn. §1.3 claim "21/21 line nằm trong ≥1 tam giác. 0 line không có tam giác. Không có defect." | Kiểm bằng máy: 21/21 line có neighbour chung về topo (đúng), 30 tam giác liệt kê đều hợp lệ về topo (đúng), degrees khớp §1.2 (CAM/LDM/RDM 5, LCB/RCB/LW/RW 4, LB/RB/ST 3, GK 2, tổng 42). NHƯNG theo anchor fixture thật, LDM [38,34] – RDM [52,34] – CAM [65,34] thẳng hàng trên y=34 → tam giác LDM—RDM—CAM có diện tích 0. Đây là tam giác DUY NHẤT của line LDM—RDM, nên ở trạng thái nghỉ line pivot KHÔNG có tam giác chuyền thật nào — đúng lỗi mà luật tam giác sinh ra để ngăn. §1.1 có ghi "tam giác dẹt… chỉ 'mở' thành tam giác thật khi hai pivot tách nhau theo chiều ngang", nhưng §1.3 (phần kiểm chứng, nguồn sự thật cho implementer) không mang caveat này mà kết luận "Không có defect". Kiểm tra tam giác chỉ làm ở mức topo, chưa từng kiểm hình học. | blocker | Python parse bảng §1.2 → 21 edge, 0 line thiếu neighbour chung; diện tích tam giác theo anchor `fixtures-mu-vs-arsenal.json` (Baleba DM [38,34], Mainoo MC [52,34], Bruno AMC [65,34]): `abs((52-38)*(34-34)-(65-38)*(34-34))/2 = 0`; line duy nhất chỉ có tam giác suy biến: LDM—RDM. `DESIGN-LINE-HOLD-4231.md` §1.3 |
| F-03 | Không có đồng hồ riêng cho defensive transition: burst counter-press 5–8 s (GP-3) vượt quá cửa sổ phase 5 s của `phaseAt`, design giải quyết cho attack mà bỏ defence | Spec §2.5: counter-press burst 5–8 s rồi reset; `phaseAt` chỉ trả `defensive_transition` trong 150 tick (5 s). §5.5(c) yêu cầu "quá 5–8 s không đoạt lại → rớt về 4-4-2". | §3.6 + §6.1 tạo đồng hồ riêng `phaseClock` 0–300 tick CHỈ cho attacking transition (vì `phaseAt` 150 tick < 10 s spec). Không có đồng hồ tương đương cho defensive transition. Sau 5 s, `phaseAt` đã trả `organised_defence` trong khi burst GP-3 (5–8 s) theo §5.5 vẫn đang chạy — implementer không có tín hiệu nào để biết "đang ở giây 6 của burst" hay "đã về 4-4-2". §5.5(c) không implement được đúng như viết; phải tự bịa thêm đồng hồ defence (y hệt vấn đề Q-02 đã giải cho attack nhưng không ai đặt câu hỏi tương đương cho defence). | blocker | `engine/src/sim.ts:1629-1642` (`recentRegain = tick - lastPossessionTick <= 150`, áp cho cả hai phía); `DESIGN-LINE-HOLD-4231.md` §3.6, §6.1 (`phaseClock… cho attacking transition`), §5.5(c) |
| F-04 | Ma trận §3.8 (tuyên bố "nguồn sự thật cho implementer") mâu thuẫn với §5 (chuyển động trong phase) trên cùng line, cùng phase — không có luật nào nói rest-state hay transient thắng | §3.8: "Mọi line trong mọi phase đều có trạng thái ở đây — §3.1–§3.6 chỉ là lời văn, bảng này mới là nguồn sự thật cho implementer." §5 (T1b): mô tả line đổi trạng thái trong phase. | (a) Build-up: §3.1 + ma trận GK—LCB/GK—RCB = G, nhưng §5.1(b)(1) "GK—LCB / GK—RCB căng trước — CB tách rộng đón bóng, GK ở lại" (= C). (b) Organised defence: ma trận LDM—LW/RDM—RW = G, LB—LCB/RCB—RB = G, CAM—ST = G, nhưng §5.4(b)(1)–(4) nói khi bóng đổi cánh line MID 4 phía xa CĂNG trước, line back 4 phía xa CĂNG theo, CAM—ST CHÙNG, "mọi line ngang chùng dần" khi bóng tới gần. Không chỗ nào định nghĩa ma trận là trạng thái nghỉ/điển hình còn §5 là excursion nhất thời, hay ngược lại. Implementer đọc §3.8 code G, đọc §5 code C/H — cả hai đều là "trạng thái" theo định nghĩa §4.1 (độ dài so với L0). Các phase khác (§5.2, §5.3, §5.6) khớp ma trận — mâu thuẫn tập trung ở §5.1(b)(1) + §5.4(b). | major | `DESIGN-LINE-HOLD-4231.md` §3.8 (GK—LCB build-up = G; LDM—LW org. defence = G; CAM—ST org. defence = G) vs §5.1(b)(1) và §5.4(b)(1)–(4); §4.1 (trạng thái tính theo độ dài so với L0, không phân biệt rest/transient) |
| F-05 | Q-03: lý do bác phương án "giữ cả hai pivot ở G" là SAI về hình học — mâu thuẫn với chính chứng minh tam giác §1.3 | §8: mỗi câu hỏi phải có phương án chọn + phương án khác + lý do đúng. Q-03 chọn "Tách" pivot ở organised defence. | Lý do ghi: "bị bác vì vi phạm luật tam giác về mặt hình học: 2 pivot chồng nhau không tạo được tam giác với 2 cánh". Sai: với anchor thật, tam giác LDM—LW—LB và RDM—RW—RB TỒN TẠI ngay cả khi 2 pivot cùng y=34 (chứng minh §1.3 đã liệt kê chúng; kiểm bằng máy: 30/30 tam giác hợp lệ). 2 pivot cũng không "chồng nhau" — anchor x cách nhau 14 m ([38,34] vs [52,34]). Lựa chọn "Tách" có thể vẫn đúng vì lý do half-space (MID 4 hở giữa), nhưng lý do tam giác ghi trong design là sai và mâu thuẫn nội bộ. Cần sửa lý do, không được để một quyết định trình Danny dựa trên tiền đề hình học sai. | major | `DESIGN-LINE-HOLD-4231.md` §8 Q-03 vs §1.3 (tam giác LDM—LW—LB, RDM—RW—RB) và §1.1 (anchor DM [38,34], MC [52,34]) |
| F-06 | Trạng thái N của line thường trực (LDM—CAM/RDM—CAM = N ở organised defence) chưa được định nghĩa đối với tam giác — metric triangle-break (§5.7 mục 4) không tính được như viết | §4.1: NGẮT có 2 nghĩa (NGẮT-phase bình thường vs NGẮT-đứt = lỗi shape, "line thường trực mất tam giác"). §3.8 chú (2): N ở organised defence là "trạng thái dự kiến theo phase, không đếm vào triangle-break". | Nếu LDM—CAM ở trạng thái N (tắt), tam giác CAM—LW—LDM và LDM—CAM—RDM còn tồn tại không? Design không định nghĩa line ở N có còn tham gia tam giác không. Hệ quả: CAM—LW trong organised defence (= C theo ma trận) dựa vào tam giác nào — CAM—LW—ST (còn) hay CAM—LW—LDM (mất một cạnh)? Metric §5.7 mục 4 ("số lần một line thường trực mất mọi tam giác") không tính được khi một cạnh của tam giác đang ở N mà không phải NGẮT-đứt. Phân biệt NGẮT-phase / NGẮT-đứt ở §4.1 chưa bao quát trường hợp thứ ba này (line thường trực tắt theo phase). | major | `DESIGN-LINE-HOLD-4231.md` §3.8 chú (2), §4.1, §5.7 mục 4; ma trận: LDM—CAM/RDM—CAM = N ở organised defence |
| F-07 | Implementation contract (§6) thiếu data plumbing: không nói perceived positions đi từ `Sim` (private) vào module pure `line-hold.ts` bằng đường nào, line-state lưu ở đâu và `intentTarget` đọc nó ra sao | Task audit #3: contract phải đủ chính xác để implement không cần đoán — data structures, hooks theo file + hàm, must-not-touch, acceptance. | (a) `perceivedMate(c, m, tick)` là private method của `Sim`, nhận (perceiver, mate, tick) — trả vị trí mate theo góc nhìn của perceiver. §4.4 bước 2 nói "lấy vị trí PERCEIVED của hai đầu mút (perceivedMate…)" mà không chỉ rõ perceiver là ai (đầu A nhìn B? đầu B nhìn A? mỗi đầu nhìn đầu kia rồi lấy trung bình?). (b) `line-hold.ts` được định nghĩa là "pure, không I/O" (§6.1) nhưng không có tham số/field nào chỉ cách `Sim` đưa perceived positions + `lastPossessionTick` (private, `sim.ts:4824`) + `phaseAt` (private) vào module. (c) §6.2 bảo `microDecide` "đọc line-state đã tính" và `intentTarget(p, kind, tick)` dùng line-state — nhưng không có tên field, nơi lưu, hay chữ ký hàm nào mang line-state vào hai hàm này. Hook table chỉ liệt kê call-site, không liệt kê luồng dữ liệu. Implementer phải tự thiết kế kiến trúc này (public accessor? tham số mới? field mới trên `Sim`?) — đúng phần contract phải chốt. | major | `engine/src/sim.ts:605-640` (`private perceivedMate(c, m, tick)`), `:4824` (`private lastPossessionTick`), `:1629` (`private phaseAt`); `DESIGN-LINE-HOLD-4231.md` §6.1–§6.2 (không có tên field/tham số nào cho line-state) |
| F-08 | §5.7 trình bày "Bộ đếm nội bộ 30 Hz (counters trong sim)" như hạ tầng đã có — thực tế không có counter line-state nào trong sim | §5.7 mở đầu: "Lấy mẫu từ đâu (dùng hạ tầng đã có, không bịa thêm)". | `sim.ts` có counters đo trận (sequences, stand%… — grep `counter` 26 hit) nhưng KHÔNG có counter nào đếm "số tick mỗi line ở mỗi trạng thái / số lần chuyển trạng thái / triangle-break count" theo phase — đó chính là thứ `LineTraceRecorder` mới ở §6.1 phải build. Hàng này của bảng §5.7 ghi nguồn là hạ tầng sẵn có trong khi nó là việc mới của T2, làm sai lệch ước lượng công việc T2/T3 (người đọc tưởng chỉ việc đọc counters có sẵn). Hai hàng còn lại ghi đúng (snapshot 1 Hz có sẵn; recorder 5 Hz ghi rõ "mới (T2 build)"). | major | `DESIGN-LINE-HOLD-4231.md` §5.7 bảng nguồn (hàng 3) vs §6.1 (`LineTraceRecorder` mới); `grep -n counter engine/src/sim.ts` (26 hit, không có line-state counter nào) |
| F-09 | §1.1 + Q-01 dựa trên tiền đề sai về role: DM KHÔNG có role `BuildUp` ở "mọi phase tấn công" | Mọi trích dẫn code phải đúng (audit engine reality check). §1.1: "role `BuildUp` ở mọi phase tấn công (`team-roles.ts: roleInPossession`)". | `roleInPossession` (`team-roles.ts:43-71`): DM → `BuildUp` CHỈ ở `build_up`. Ở `progression` DM → `Progress`; `organised_attack` DM/MC → `Progress`; `attacking_transition` mọi outfield → `Attack`. Tiền đề "DM có BuildUp mọi phase tấn công" sai ở 3/4 phase tấn công. Lựa chọn DM-mặc-định ở Q-01 vẫn đứng được trên anchor sâu hơn ([38,34] vs [52,34]), nhưng lý do role ghi trong design là sai và cần sửa trước khi trình Danny. | major | `engine/src/team-roles.ts:43-71`; `DESIGN-LINE-HOLD-4231.md` §1.1 ("role `BuildUp` ở mọi phase tấn công") và §8 Q-01 |
| F-10 | B-12 trích §3.7 — section này không tồn tại (đánh số nhảy §3.6 → §3.8; set piece nằm ở §3.9) | Cross-reference trong design phải trỏ đúng section. | Bảng §7.1 B-12 ghi "§3.7" cho set piece shape; trong file không có §3.7 (sau §3.6 là §3.8, set piece ở §3.9). Trích dẫn treo. | minor | `grep -n "3\.7" DESIGN-LINE-HOLD-4231.md` → chỉ dòng 820 (B-12); `grep -n "^### 3\."` → 3.1–3.6, 3.8, 3.9 |
| F-11 | §6.2 "một lần mỗi 6 tick (cùng nhịp microDecide)" mô tả sai nhịp của `microDecide` | Trích dẫn hành vi code phải đúng. | `step()` gọi `microDecide(tick)` MỖI tick (`sim.ts:2209`); nhịp 5 Hz là stagger theo từng cầu thủ (`tick % 6 === playerIndex % 6`, xem `sim.ts:2096-2135`), không phải một nhịp toàn cục mỗi 6 tick. Một `lineHoldTick()` toàn cục mỗi 6 tick KHÔNG phải "cùng nhịp" microDecide — cần nói rõ tick nào (vd `tick % 6 === 0`) và thứ tự tương đối với stagger của từng cầu thủ. | minor | `engine/src/sim.ts:2175` (`step`), `:2209` (`microDecide(tick)` mỗi tick), `:2096`; `DESIGN-LINE-HOLD-4231.md` §6.2 hàng `step(tick)` |
| F-12 | §6.4 mục 4: "không lệch khỏi baseline ngoài nhiễu" — "nhiễu" không được định nghĩa, tiêu chí không kiểm được | Acceptance criteria phải kiểm được (task audit #3). | Không có định nghĩa nhiễu là bao nhiêu (bàn/sút/lỗi lệch bao nhiêu thì tính là nhiễu?), không có cách đo. So với §6.4 mục 3 (baseline 191/195 rõ ràng) và mục 5 (trace đủ thấy thứ tự — kiểm được), mục 4 là câu văn mơ hồ. | minor | `DESIGN-LINE-HOLD-4231.md` §6.4 mục 4 |
| F-13 | Hai line phase của mirror build-up (GK—RDM, RDM—LCB) không có trong ma trận §3.8 | §3.8: "Mọi line trong mọi phase đều có trạng thái ở đây". | §1.4 định nghĩa mirror build-up (RDM lùi thay LDM → GK—RDM + RDM—LCB). Ma trận 23 line chỉ có GK—LDM / LDM—RCB, không có hàng nào cho GK—RDM / RDM—LCB — implementer không có bảng trạng thái cho biến thể Q-01 (dù chỉ dùng khi Q-01 chốt MC-lùi). | minor | `DESIGN-LINE-HOLD-4231.md` §1.4 vs §3.8 (23 hàng, thiếu 2 line mirror) |
| F-14 | §3.4 "Compact: mọi line ngắn lại" mâu thuẫn bề mặt với ma trận: 4 line = C ở organised defence, không giải thích | §§3.1–3.6 phải nhất quán với ma trận §3.8 (audit check #1). | Ma trận organised defence: CAM—LW = C, CAM—RW = C, LW—ST = C, ST—RW = C — trong khi §3.4 nói block co lại, "mọi line ngắn lại". Có thể hòa giải được (C là dài hơn L0 của chính phase phòng ngự, còn "ngắn lại" là tuyệt đối so với phase tấn công), nhưng design không nói câu hòa giải này ở đâu. Người đọc theo lời văn sẽ kỳ vọng G/H, theo bảng sẽ implement C. | minor | `DESIGN-LINE-HOLD-4231.md` §3.4 ("Compact: mọi line ngắn lại") vs §3.8 cột Org. defence |
| F-15 | Một số cell C ở final third chỉ có trong ma trận, không có lý do trong lời văn §3.3 | Ma trận là nguồn sự thật thì mỗi trạng thái khác thường cần lý do truy được. | Ma trận final third: LB—LDM = C, RB—RDM = C, LDM—LW = C, RDM—RW = C, LDM—CAM = C, RDM—CAM = C. §3.3 chỉ giải thích C cho GK—CB và LCB—LDM/RCB—RDM (rest defence tách khỏi hàng 6); 6 cell trên (line nối hold ↔ hàng 6) không được nhắc tới — dù suy ra được (hàng 6 dâng cao, hold ở lại → line nối dài ra), lý do không được ghi. Tương tự, nhiều cell G ở §§3.2–3.6 không được nhắc (vd LB—LDM/RB—RDM ở progression/final third) — nhưng các cell C mới là trạng thái cần lý do. | minor | `DESIGN-LINE-HOLD-4231.md` §3.3 vs §3.8 cột Final third |

## Đã kiểm và ĐÚNG (không phải finding — ghi để vòng sau khỏi kiểm lại)

- **Triangle (topo):** parse trực tiếp bảng §1.2 → 21 edge; mọi line có ≥1
  neighbour chung (0 exception); 30 tam giác §1.3 đều hợp lệ; degrees khớp
  §1.2 (CAM/LDM/RDM 5, LCB/RCB/LW/RW 4, LB/RB/ST 3, GK 2, tổng 42).
- **Fixture anchors:** §1.1 khớp từng dòng `fixtures-mu-vs-arsenal.json`
  (Lammens/Raya GK [5,34]; Baleba/Zubimendi DM [38,34]; Mainoo/Rice MC
  [52,34]; Bruno/Eze AMC [65,34]; Rashford/Tzolis AML [65,12]; Amad/Saka
  AMR [65,56]; Šeško/Havertz STC [80,34]). Cặp pivot so le theo chiều sâu
  (cùng y=34, x lệch 14) là thật.
- **Trích dẫn `sim.ts`:** tất cả đúng sau fix LAP R4 — ANCHORS `:205`,
  `anchorFor` `:222` (mirror cả x lẫn y, code xác nhận), `adjustedAnchor`
  `:763`, `perceivedMate` `:605`, `nearestOpponentAtPerceived` `:656`,
  `phaseAt` `:1629` (cửa sổ 150 tick xác nhận), `lineShift` `:2041`
  (±3 m = 0.3 × clamp ±10 xác nhận), `intentTarget` `:2056` (SUPPORT 25%
  cap 6 m xác nhận), `microDecide` `:2096`, `refreshTeamRoles` `:5175`,
  `snapshot` `:1674` (1 Hz: `tick % ticksPerSecond === 0`, 30 tps),
  `run()` `:5191`, `BLANK_OPEN_CAP_M` `:172` (= 10 m), press radius
  `15 + 20×intensity`, CB cap 12 m, holdRadius = effRadius + 5 (`:2344–2360`).
  `step()` thứ tự refreshTeamRoles → scanPerception → microDecide →
  movement loop đúng như §6.2 mô tả vị trí chèn.
- **Ma trận vs lời văn:** 30 claim trạng thái đã nêu trong §§3.1–3.6 đối
  chiếu ma trận → 0 mismatch trực tiếp (các lệch chỉ là §5 transient, xem
  F-04). Độ lệch so với spec §2 (build-up LCB—RCB/LDM—RDM G→C, progression
  LDM—CAM/RDM—CAM G→H) đều được ghi rõ lý do + gắn vòng LAP R1 — là
  adaptation có lý do từ pivot so le của fixture 4-2-3-1, không tính là
  finding.
- **BLANK discipline:** quét số — 0 số bịa. "1–2 s" đã xóa (LAP R6);
  150 tick/5 s, 300 tick/10 s, 5–8 s (GP-3), 3–4 presser, ±3 m, 25%/6 m,
  10/3/1.5 m, 10 m cap, 15+20×intensity/CB 12 m đều có nguồn engine/spec;
  ±10 s recorder window được ghi rõ là lựa chọn thiết kế, không phải số đo;
  N tick hysteresis, W tick, L0, B-01..B-12 đều BLANK đúng luật.
- **§8 câu hỏi mở:** Q-01..Q-06 mỗi câu đủ phương án chọn + phương án khác +
  lý do (chỉ Q-01/Q-03 có lý do sai một phần — xem F-09/F-05, không phải
  thiếu lựa chọn).
- **T1b §5:** đủ 6 phase × 5 mục (a) dịch chuyển, (b) thứ tự căng/chùng,
  (c) trigger, (d) tái lập, (e) failure mode với line đứt trước được đặt tên
  ở mỗi phase; §5.7 có 8 metric + yêu cầu 5 Hz quanh đổi phase.
- **LAP-10X:** đủ 10 vòng, mỗi vòng có làm/found (hole/gap)/sửa/còn lại;
  vòng 9 parse lại graph từ §1.2 khớp kiểm của QC (21/21 topo).

## Kết luận vòng

- **Kết quả**: **FAIL**
- **Findings mở**: **15** (3 blocker, 6 major, 6 minor)
  - Blocker: F-01 (REQ-LH-05 — không có per-player awareness model; aggregate
    stats làm tiêu chí thành công), F-02 (tam giác duy nhất của LDM—RDM suy
    biến ở trạng thái nghỉ), F-03 (thiếu đồng hồ defensive transition 5–8 s).
  - Major: F-04, F-05, F-06, F-07, F-08, F-09.
  - Minor: F-10, F-11, F-12, F-13, F-14, F-15.
- **LAP-10X round 10 claim "0 hole/gap mở" là SAI**: 15 findings trên đều
  tồn tại trong file sau vòng 10 — trong đó F-01 là yêu cầu mới (REQ-LH-05,
  13/11 09:41, sau khi LAP-10X đóng) nhưng F-02..F-15 đều kiểm được từ nội
  dung design đã có trước vòng 10 (LAP R9 tự parse graph nhưng chỉ kiểm
  topo, bỏ qua suy biến hình học; LAP R4 kiểm số dòng nhưng không kiểm
  ngữ nghĩa role/nhịp microDecide; không vòng nào đối chiếu §3.8 với §5
  ở mức transient hay kiểm data plumbing của §6).
- **Ghi chú cho vòng sau**: fix report phải (1) thêm per-player awareness
  model làm core (bảng theo từng vai trò: perceive → decide → move) + metric
  per-player và đổi tiêu chí thành công §5.7/§6.4 khỏi aggregate; (2) xử lý
  tam giác suy biến LDM—RDM (hoặc ghi rõ luật tam giác chỉ là topo + hệ quả,
  hoặc thêm line/tách pivot giải quyết); (3) thêm đồng hồ defensive
  transition (mirror phaseClock của attack); (4) chốt ma trận §3.8 là
  rest-state hay transient và sửa §5.1(b)(1)/§5.4(b) cho khớp; (5) sửa lý do
  Q-03 và tiền đề role Q-01/§1.1; (6) định nghĩa N của line thường trực đối
  với tam giác; (7) bổ sung data plumbing §6 (perceiver, nơi lưu line-state,
  chữ ký hàm). Audit vòng 2 sẽ verify từng fix trên file sửa + chạy lại
  kiểm bằng máy (triangle incl. diện tích, matrix, grep trích dẫn).
