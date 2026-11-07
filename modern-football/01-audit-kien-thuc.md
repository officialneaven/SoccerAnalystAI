# Audit kiến thức — đã đủ để triển khai chưa?

Ngày audit: 2026-10-29. Người audit: Minh Triết (vai trò đánh giá).
Đối tượng: spec Sakura Brick v1.0 + PLAN_XAY_DUNG.md + tài liệu EFI (TSG)
+ chủ đề kênh Modern Football Analyst / TopCorner ba gửi.

## Kết luận ngắn

**CHƯA ĐỦ để triển khai full theo đúng mức ba hỏi.** Spec đã có khung tốt,
nhưng thiếu đúng 2 thứ ba hỏi: (1) bảng chi tiết formation/instruction,
(2) state machine đầy đủ với start/progressing/stop và metrics thời gian.
Vì vậy plan vẫn giữ trạng thái CHƯA phê duyệt, CHƯA viết code — đúng như
spec tự ghi. Không được bắt đầu code feature cho tới khi 2 khoảng trống
này được lấp ở Gate 0 và ba duyệt.

## Câu 1 — Formation, instruction như Football Manager cho từng cầu thủ,
## từng zone, từng class: CHƯA ĐỦ

Spec ĐÃ có (đã kiểm chứng bằng grep trong spec):
- Yêu cầu mỗi chiến thuật phải xác định: base formation khi có bóng,
  vị trí/role theo zone và phase, defensive line height, block height,
  width, compactness, press intensity, pressing trigger, approach direction,
  maximum committed pressers, quy tắc counterpress/retreat, set-piece nếu
  nằm trong MVP.
- Ví dụ role có hành vi thực, không chỉ nhãn UI: Pressing Forward,
  Inverted Wing-Back, Winger, Ball-Playing Defender, DM và một số role khác.
- Yêu cầu shape có bóng/không bóng, Tactics Visualiser preview shape theo
  vị trí bóng và phase trước trận.
- Yêu cầu decision trace: candidate actions, scoring factors, instruction,
  trigger, chosen action, outcome, confidence — để giải thích vì sao cầu
  thủ làm vậy, thay vì suy diễn "cầu thủ lười" từ một vị trí.

Spec CHƯA có:
- ☐ Catalog formation đầy đủ: 4-4-2, 4-3-3, 4-2-3-1, 5-3-2, 3-5-2, 3-4-3,
  4-1-4-1, 5-4-1 và biến thể của từng formation khi có bóng/không bóng,
  khi bóng ở từng third, từng kênh (trái, half-space trái, trung tâm,
  half-space phải, phải).
- ☐ Bảng role x duty đầy đủ: mỗi vị trí (GK, CB, FB/WB, DM, CM, AM, Winger,
  ST) x duty (defend/support/attack và biến thể) x zone x phase — hiện chỉ
  có vài role ví dụ, chưa có bảng đầy đủ.
- ☐ Bảng team instruction đầy đủ theo từng zone và từng phase: build-up,
  progression, width, tempo/risk, press, defensive line, cover, transition
  — spec mới liệt kê tên nhóm, chưa có giá trị/tham số Sakura cụ thể cho
  từng ô.
- ☐ "Class" theo cách ba hỏi: cần ba chốt định nghĩa class là gì trong
  Sakura — nhóm vai trò (thủ môn / hậu vệ / tiền vệ / tiền đạo), hay nhóm
  thuộc tính (kỹ thuật / tư duy / thể chất / thủ môn), hay nhóm cầu thủ
  theo profile? File 02 dùng cả 3 lớp để không bỏ sót, nhưng cần ba chốt
  lớp nào là chuẩn chính trước khi điền.
- Lưu ý bản quyền: công thức và giá trị instruction chi tiết của Football
  Manager là proprietary, không công bố đầy đủ. Sakura KHÔNG được copy
  số liệu FM rồi ghi là FM. Sakura phải định nghĩa tham số của riêng mình,
  có version, có fixture test, và chỉ tham khảo FM ở mức khái niệm đã công
  bố (formation có bóng/không bóng, role, visualiser).

## Câu 2 — Phase of play: khung có, state machine đầy đủ thì CHƯA

Spec ĐÃ có:
- Phase model: build-up, settled attack, out of possession, transition,
  set piece (subset).
- State machine MVP cho cầu thủ: hold position, support, press, mark/cover,
  duel, receive, pass, carry/dribble, shoot, recover, transition.
- Một số metric đã nêu tên: pressing distance/angle, pressing coordination,
  line spacing, space exposure, regain time, role compliance, chance quality,
  tactical violation trace.

Tài liệu EFI ba gửi BỔ SUNG khung phase chuẩn để đối chiếu (viết lại, không
chép nguyên văn):
- Trạng thái kiểm soát bóng: đội A, đội B, In Contest (không đội nào kiểm
  soát chắc chắn), Out of Play.
- Phase khi có bóng: build-up opposed, build-up unopposed, progression,
  long ball, final third, counter-attack, attacking transition.
- Phase khi không bóng: high press/block, mid press/block, low press/block,
  counterpress, recovery, defensive transition.
- Phase cố định: corner, free kick, throw-in, penalty.
- Metric mẫu: ball recovery time (từ lần kiểm soát cuối của đội mất bóng
  tới lần kiểm soát đầu của lần kiểm soát tiếp theo), line breaks (vượt
  tuyến nào, theo hướng nào, nhận bóng trong hay ngoài team shape),
  receptions behind midfield/defensive lines, defensive line height,
  team length (khoảng cách cầu thủ sâu nhất tới cao nhất, trừ thủ môn),
  team shape (role chức năng suy từ vị trí tương đối), final third entries
  theo 5 kênh, forced turnovers, pressure on ball (moderate/heavy theo
  khoảng cách, góc, số người áp sát), xG.

Spec CHƯA có — đây chính là phần ba yêu cầu ở câu 2:
- ☐ Định nghĩa start / progressing / stop cho từng state: trigger bắt đầu
  là event nào, điều kiện duy trì là gì, trigger kết thúc là gì, có
  hysteresis (thời gian tối thiểu, số frame liên tiếp) để state không
  nhấp nháy liên tục hay không.
- ☐ Metrics thời gian cho từng state: ví dụ mất bóng bao lâu thì giành lại
  được (theo zone, theo phase, theo đối thủ), tấn công bao lâu thì có bàn,
  phản công bao lâu thì tới cú sút/bàn, press bao lâu thì thành công/thất
  bại, block giữ được bao lâu trước khi bị xuyên, cầu thủ về đúng vị trí
  sau transition mất bao lâu.
- ☐ Chuỗi metric để "mổ" performance: từ metric tổng (đội) -> metric
  phase -> metric cầu thủ -> decision trace -> nguyên nhân (không có
  phương án chuyền lên, bị áp sát, rời vị trí để cover đúng, hay vi phạm
  instruction thật). Spec có yêu cầu decision trace, nhưng chưa có bảng
  mapping "metric lệch -> kiểm tra gì tiếp theo" cho hàng trăm metric.
- ☐ Phân loại metric: observed (đo trực tiếp từ event/tracking), derived
  (tính từ observed bằng công thức có version), inferred (suy luận, phải
  ghi confidence) — spec có yêu cầu phân loại, nhưng chưa có catalog áp
  dụng cho từng metric.

File 03 và 04 trong thư mục này là khung để lấp 2 khoảng trống trên, với
mẫu định nghĩa cho mỗi state và mỗi metric. Điền số liệu thật chỉ làm ở
Gate 0, sau khi ba duyệt khung và chốt định nghĩa class ở câu 1.

## Những gì kênh Modern Football Analyst / TopCorner bổ sung được

- Chủ đề hiện đại đã kiểm chứng từ kênh: 5-3-2, phá 4-4-2, phá press
  4-2-3-1 bằng midfield box, phá press 4-3-3, phá low block, phá mid block
  bằng ball-side overload, beat press bằng arrive from deep, tạo khoảng
  trống between the lines, và các phân tích HLV (Guardiola, Simeone, Emery,
  De Zerbi, Klopp và các đội khác).
- Video thuật ngữ của TopCorner: bảng thuật ngữ 24 khái niệm — vùng sân
  (width/depth, between the lines, Zone 14, half-space, compactness),
  tấn công (build-up, overlap/underlap, third-man run, line-breaking pass,
  overload to isolate, cutback), phòng ngự (line of engagement, pressing
  trigger, cover shadow, offside trap, second ball, transition),
  khái niệm HLV (rest defence, pinning, double pivot, box midfield,
  superiorities) và role đặc biệt (libero, false nine, Raumdeuter).
- Giá trị cho Sakura: đây là nguồn chủ đề và từ vựng để đặt tên phase,
  state, metric cho đúng ngôn ngữ HLV hiện đại. Không phải nguồn số liệu,
  không thay thế fixture test của sim.

## Rủi ro nếu triển khai ngay mà không lấp khoảng trống

1. Formation chỉ là 11 tọa độ đứng yên, cầu thủ không đổi shape theo
   phase/zone — đúng lỗi spec đã cảnh báo.
2. State nhấp nháy: press/defence bật tắt liên tục vì thiếu hysteresis,
   metric thời gian đo sai.
3. Kết luận cầu thủ "chậm" hoặc "chuyền về" sai nguyên nhân vì thiếu
   decision trace và thiếu metric trung gian.
4. Số liệu FM bị ghi nhầm thành số liệu Sakura, hoặc số liệu suy diễn bị
   ghi thành số liệu đo được.
