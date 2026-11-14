# ENGINE THIẾU GÌ — PLAN NHÌN BẰNG MẮT TEAM FIFA DEVELOPER

- Ngày: 2026-11-08. Lệnh của Danny: "Engine mình thiếu gì plan đi. Bật mode thinking hard. Team fifa developer. No restrict. Hard truth. Tldr."
- Trạng thái engine lúc viết: L5c A/B 12 đạt / 5 trượt (dừng vòng, live không đổi); L8 kẹt ở cổng suite (deadlock phát bóng lên); M1 nhầm cánh 100% chưa sửa; plan v2 đang chờ D-1–D-9.
- Luật nền giữ nguyên: một engine duy nhất, thiếu dữ liệu = BLANK, đo rồi mới kết luận, fail cổng cứng thì dừng không deploy. Hard truth: các luật này không phải thứ đang kìm engine — thứ đang thiếu là các hệ nền.

## TLDR (1 đoạn)

Engine hiện tại là một sim core đo đạc tốt nhưng thiếu đúng 3 tầng mà FIFA coi là nền móng (locomotion, perception, space control), cộng thêm lớp restart (phát bóng lên / ném biên / phạt góc) đang vỡ và hệ QA không bắt được lỗi ở tầng code. Mọi thứ khác — tempo, possession structure, spatial control, EP48–54 — đều là tầng trên xây trên nền chưa có. Plan: P0 gỡ kẹt và khóa độ tin cậy → P1 perception → P2 space → P3 decision → P4 conflict + GK → P5 locomotion làm lại cho đúng → P6 restart → P7 harness đo → P8 feel. Không làm ngược thứ tự.

## HARD TRUTH — 8 SỰ THẬT KHÓ NGHE

1. **L8 không chạy nổi một trận.** GK đi vòng quanh bóng chết ở (5.5, 41.0), không bao giờ vào bán kính nhặt bóng 1.5m; trận sống ~312s rồi chết, 0 event trong ~4.800s còn lại. Seed 42: 39 đường chuyền / 2 cú sút / 1 bàn so với control 711 / 20 / 3. Đây không phải "cần tinh chỉnh" — đây là vòng lặp cơ bản nhất của bóng đá (phát bóng lên) bị vỡ. FIFA team sẽ gọi đây là sev-0, chặn mọi thứ khác.
2. **M1: cầu thủ chạy nhầm cánh 100% cả trận** (20.475 player-frames) mà không một test nào phát hiện. Đó không phải lỗi code — đó là lỗi quy trình: chưa bao giờ có một sanity test hỏi "cầu thủ này có đang đứng đúng cánh không". Một đội FIFA có hàng trăm test kiểu này chạy mỗi đêm.
3. **Engine nhìn thấy tất cả.** Không perception, không scan, không FOV, không trí nhớ phai. Mọi kết luận chiến thuật (pressing, offside, support) xây trên thông tin hoàn hảo đều đáng ngờ từ gốc. Đây là lý do pressing của engine là pre-positioning chứ không phải pressing thật (pressDist 38% so với thật 14.8%).
4. **QC 8 vòng pass draft L8 nhưng code deadlock.** QC đang review thiết kế, không review đường chạy code. Bài học đã ghi (rule viết trên carrier luôn null khi bóng bay) nhưng chưa thành cổng kiểm tra. FIFA team review code path, không chỉ review doc.
5. **A/B 3 seed chỉ bắt được lỗi lớn.** Hồi quy nhỏ lọt qua im lặng. Không có backtest harness (B20 MISSING), không có determinism full 90 phút (test hiện tại chỉ 180s), replay chỉ 29 dòng, không có state hash.
6. **§3 sửa một thứ, phá một thứ.** Throw-in 59 so với cổng [4,12] vì CB dâng +4.46m ở BuildUp, clearance 37.7 → 53.7. Không có phân tích trade-off trước khi ship. Đây là pattern lặp lại: sửa số cho đẹp, không đo tác dụng phụ.
7. **Pose/viewer là son phấn.** Danny đã verdict: chuyển động "vẫn rất kì cục", viewer 40%. Sim chạy vẫn đứng yên 28.8% so với thật 7.5%, recvDisp 5.2m so với thật 2.3m. Không có lớp animation nào cứu được chuyển động sai ở tầng sim.
8. **Spec đang chạy trước implementation 3 tầng.** EP45–47 (tempo, possession, spatial) đã viết xong, EP48–54 đã có, roadmap EP55–60 đã vẽ — trong khi perception, space, decision (nền của tất cả các EP đó) đều chưa tồn tại. FIFA team gọi đây là scope creep: viết spec cho nhà tầng 3 khi móng chưa đổ.

## SỐ ĐO HIỆN TẠI (để nhớ vì sao plan xếp như vậy)

| Chỉ số | Engine L5c | Thật / cổng | Kết luận |
|---|---|---|---|
| Đứng yên | 28.8% | 7.5% | Còn gấp ~4 lần |
| Offside/trận | 14.33 | ≤ 4.5 | Gấp ~3 lần — thiếu passer-side filter (L6 đã draft, chưa implement) |
| Ném biên/trận | 59 | [4, 12] | Vỡ do §3 |
| Save% | 63.3% | [63.8%, 73.8%] | Sát mép dưới |
| Mean lead | 6.31m | ≤ 6.15m | Chưa đo breakdown |
| recvDisp median | 5.2m | 2.3m | Người nhận di chuyển gấp đôi thật |
| Bàn / sút / chuyền | 3.67 / 24.0 / 77.6% | ~2.4–2.8 / ~25.6 / ~77–80% | Bàn hơi cao, còn lại gần |

## PLAN — 9 PHASE, LÀM ĐÚNG THỨ TỰ

### P0 — Gỡ kẹt + khóa độ tin cậy (1–2 vòng, làm TRƯỚC mọi thứ)
- L8: sửa arrival behavior cho GK (pivot cự ly gần, xem D-1) — nếu 1 vòng không xong thì park L8, lấy L6 trước. Không để engine ở trạng thái không chạy nổi một trận thêm ngày nào.
- M1: swap DR/DL + mirror y cho đội khách; thêm flank sanity test vào suite (test này phải chạy mỗi lần, không phải test một lần).
- Thêm 3 test nền: full-match determinism 90 phút (state hash), no-deadlock (mọi restart đều có event trong 60s), no-teleport/no-stand-still-spike.
- Exit: 10 seed chạy xong, 0 deadlock, cánh đúng, suite xanh. Không đạt thì không đi tiếp.

### P1 — Perception B3 (nền số 1, leverage cao nhất)
- Scan model (event-driven + peripheral), FOV, mental map với confidence decay, UNKNOWN_POSITION ≠ UNKNOWN_ROLE.
- Vì sao trước space/decision: pressing, offside, support, nhận bóng — tất cả đều là bài toán "cầu thủ biết gì", không phải "cầu thủ ở đâu".
- Đo: False Awareness Rate + so pressing/offside trước/sau trên seed cố định.

### P2 — Space B6 (nền số 2)
- Voronoi / pitch control / lanes / support network. Passing lanes, pressing trigger, cover shadow đều cần tầng này.
- Đo: lane availability tại thời điểm chuyền, support options/trận, so với video thật.

### P3 — Decision B4 + Game-state L10 (nền số 3)
- Utility decision thay cho rule list; game-state machine 2 lớp (Match State + Phase State); mọi phase switch ghi lý do + bằng chứng (file 87 §7 đã có luật, chưa có implementation).
- Đo: quyết định có lý do truy được, không còn "đứng yên vì không có rule".

### P4 — Conflict resolution B7 + Goalkeeper
- Arbitration: 2 cầu thủ muốn cùng 1 bóng / 1 khoảng trống — ai thắng, theo luật gì, deterministic.
- GK: recycle (toGK hiện = 0), distribution, FK set (wall đã có, GK set chưa), save calibration lại sau khi P1–P3 xong (đừng tune save% trước — số hiện tại là hệ quả, không phải nguyên nhân).

### P5 — Locomotion làm lại cho đúng (L8 redo + L9 Inspire)
- Accel/turn model đo từ video thật (tốc độ, gia tốc, bán kính quay), locomotion state machine, không direct SPRINT→IDLE.
- Chỉ làm sau P1–P3: locomotion không có perception/decision thì vẫn là chạy nhanh/chậm vô nghĩa.

### P6 — Restart subsystem (ném biên, phát bóng lên, phạt góc, phạt đền)
- Mỗi restart là một state machine có test riêng: throw-in trade-off §3 phải được đo và chốt (giữ §3 hay revert hay sửa), goal-kick không bao giờ deadlock, corner có second-ball.
- Exit: throw-in về [4,12], 0 deadlock trên 10 seed.

### P7 — Measurement harness B20
- Backtest harness + 10-seed A/B chuẩn + telemetry (mọi metric L0–L7 theo phase, không chỉ 7 event counter).
- Vì sao để sau P0–P6: harness đo cái đã có; xây harness trước khi có hệ đo thì chỉ đo được cái cũ. Nhưng P0 đã có 3 test nền tối thiểu — đừng đợi P7 mới có test.

### P8 — Feel layer (CUỐI CÙNG, không phải đầu tiên)
- Tempo EP45, possession structure EP46, spatial control EP47, rồi mới EP48–54.
- Chỉ bắt đầu khi P0–P3 xong. Viết spec tiếp (EP55–60) trong lúc này là được, nhưng không implement trước P0–P3.

## KHÔNG LÀM (kỷ luật kiểu FIFA)

- Không tune số để qua cổng (save%, lead, offside catch rate) — số là hệ quả của cơ chế, không phải đầu vào.
- Không thêm feature EP48+ trước khi P0–P2 xong.
- Không ship viewer polish khi sim movement còn sai (Danny đã verdict 40% — tin verdict đó hơn mọi cổng QC).
- Không để QC chỉ review doc: mỗi draft phải kèm code-path check (điều kiện trong code có đúng như thiết kế viết không).

## 2 QUYẾT ĐỊNH CẦN BA (không tự quyết)

1. **D-1 (L8):** (a) slow-to-turn coupling, (b) close-range pivot, (c) tăng TURN_MAX/TURN_K, hay (d) park L8 lấy L6 trước. Plan này khuyến nghị **(b) trước** — deadlock là lỗi arrival ở cự ly gần, không phải lỗi accel; nếu 1 vòng không xong thì park theo (d). Quyết cuối vẫn là của ba.
2. **Tạm dừng intake EP mới:** đoạn mới "Não Soccer (1)" đang chờ EP55–60. Đề xuất: vẫn để ChatGPT viết spec (không tốn sức mình), nhưng **không đưa EP55+ vào hàng đợi implementation** cho tới khi P0–P2 xong. Nếu ba muốn dừng hẳn cả việc viết spec thì nói một tiếng.
