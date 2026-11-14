# EP06 — Direct Play & Aerial Contest (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP06 ngay sau EP05 và trước EP07. Trích bằng browser 2026-11-08 13:41–13:48 +07.
- Ghi chú: ba câu dài vốn bị khung xem văn bản cắt ngắn (câu Mục tiêu, câu về chín bước aerial contest, câu về cầu thủ gần nhất) đã được kiểm chứng bằng ảnh chụp màn hình tại đúng vị trí; không còn chỗ nào phải đánh [...]. Mục 2 có một thẻ hình ảnh ("Win the second ball, not the header - Tactics Journal", tacticsjournal.com) — chỉ ghi tên, không phải văn bản EP06.
- Trong lúc tìm vị trí, Ctrl+F lại không mở khung tìm kiếm mà "EP06" lọt vào khung soạn thảo — đã xóa ngay 4 ký tự bằng Backspace, không gửi đi, đoạn chat không có tin nhắn mới nào.

---

# EP06 — Direct Play & Aerial Contest

Mục tiêu: Kiểm tra bóng dài, bóng hai, aerial duel, tranh chấp vị trí, sự phối hợp giữa người phát bóng, receiver, runner, defender và goalkeeper.

## 1. Scenario configuration

| Thành phần | Team A | Team B |
|---|---|---|
| Formation | 4-3-3 | 4-4-2 |
| Approach | Mixed/direct play | Compact defensive block |
| Forward | ST làm target | CB tranh chấp |
| Support | Winger, CM, second striker zone | CM thu hồi bóng hai |
| Primary battle | First contact + second ball | Header + second-ball control |

## 2. Bóng dài không chỉ là một phép tính khoảng cách

[Trong trang, tại đây có một thẻ hình ảnh với tiêu đề "Win the second ball, not the header - Tactics Journal", liên kết tacticsjournal.com.]

Trước khi chuyền dài, hệ thống phải đánh giá:

- Receiver có thể đến điểm tranh chấp trước hay không.
- Defender có lợi thế vị trí hoặc hướng chạy hay không.
- Ball flight và landing prediction.
- Receiver có thể nhảy, bật nhảy hay phải giữ thăng bằng.
- Có teammate hỗ trợ bóng hai không.
- Nếu bóng bị đánh đầu phá ra, vùng rơi tiếp theo có ai kiểm soát.
- Nếu bóng vượt qua tất cả, goalkeeper có thể can thiệp hay không.

### Aerial contest phases

1. BALL_LAUNCHED
2. TRAJECTORY_ESTIMATED
3. LANDING_ZONE_PREDICTED
4. CONTESTANTS_IDENTIFIED
5. POSITIONAL_BATTLE
6. JUMP_TIMING
7. AERIAL_CONTACT
8. CONTACT_RESOLUTION
9. SECOND_BALL_REACTION

Không buộc tất cả aerial contest phải đi qua đủ chín bước. Ví dụ bóng không có đối thủ tranh chấp có thể được xử lý trực tiếp.

## 3. Module bổ sung

- AR01 Long-ball Target Evaluator
- AR02 Ball Flight Prediction
- AR03 Landing Zone Controller
- AR04 Aerial Contest Selection
- AR05 Jump Timing
- AR06 Body Positioning Duel
- AR07 Header Direction Selection
- AR08 Second-ball Prediction
- AR09 Second-ball Team Coordination
- AR10 Goalkeeper Aerial Intervention
- AR11 Clearance Outcome Evaluator
- AR12 Direct-play Risk Assessment

### Second-ball ownership

Không xác định người kiểm soát bóng hai chỉ bằng khoảng cách tới điểm rơi.

SecondBallCandidate cần tính:

- Time to arrival.
- Current velocity and momentum.
- Body orientation.
- Opponent arrival time.
- Contact readiness.
- Available support.
- Expected bounce direction.
- Space after contact.
- Physical readiness.

Cầu thủ gần nhất nhưng quay lưng, đang giảm tốc hoặc bị đối thủ chặn đường có thể thua cầu thủ xa hơn nhưng có hướng tiếp cận thuận lợi.

## 4. Failure modes

| ID | Failure |
|---|---|
| EP06-F01 | Ball landing teleport |
| EP06-F02 | Nearest-player-only contest |
| EP06-F03 | Header ignores body position |
| EP06-F04 | Defender jumps too early |
| EP06-F05 | Attacker and defender occupy identical coordinates |
| EP06-F06 | Second ball has no ownership prediction |
| EP06-F07 | All midfielders run to landing point |
| EP06-F08 | Header direction ignores teammate support |
| EP06-F09 | GK ignores aerial threat |
| EP06-F10 | Clearance has no follow-up |
| EP06-F11 | Long ball ignores receiver pressure |
| EP06-F12 | Repeated aerial contest creates unrealistic collisions |

## 5. Test matrix

- T01: ST đấu aerial với CB.
- T02: ST làm tường bằng header.
- T03: ST đánh đầu về phía teammate.
- T04: Defender phá bóng ra biên.
- T05: Defender phá bóng vào central zone.
- T06: Bóng hai có ba cầu thủ cùng tranh chấp.
- T07: Bóng bật vào đường chạy của winger.
- T08: Goalkeeper lao ra tranh chấp.
- T09: Aerial contest khi cầu thủ mệt.
- T10: Direct play bị đối thủ dự đoán và thu hồi.
- T11: Bóng dài vượt qua tuyến đầu.
- T12: Same-seed replay với cùng trajectory và state.
