# EP15 — Integrated Full-match Stress Test (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP15 ngay sau EP14 và trước EP16. Trích bằng browser 2026-11-08 14:13–14:14 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP15 — Integrated Full-match Stress Test" — KHỚP với danh mục. Các câu bị cắt ngắn trong khung trích xuất văn bản đã được đọc trọn vẹn lại qua ảnh chụp màn hình khi cuộn tới từng mục, nên không còn chỗ nào phải đánh [...].

---

# EP15 — Integrated Full-match Stress Test

Không thể kết luận engine hoạt động tốt chỉ bằng việc chạy từng scenario riêng biệt. Cần một trận đấu đầy đủ trong đó các tình huống tự phát sinh theo diễn biến trận.

## 1. Match configuration

| Thuộc tính | Giá trị |
|---|---|
| Team A | 4-3-3 |
| Team B | 4-2-3-1 |
| Simulation | 30 ticks/second |
| Strategic decision | Mỗi 90 ticks |
| Snapshot | 1Hz |
| Duration | 90 phút |
| Seeds | Baseline 3 seeds, sau đó mở rộng |
| Match mode | Full autonomous 11v11 |
| Tactical adaptation | Enabled |
| Transition | Enabled |
| Set pieces | Enabled |
| Referee/rules | Enabled |
| Goalkeeper AI | Enabled |

Đây là cấu hình benchmark kế thừa, không phải cấu hình bắt buộc cho mọi test đơn lẻ.

## 2. Full-match event coverage

Một trận đầy đủ phải ghi nhận khả năng xuất hiện và xử lý:

- Build-up và progression.
- Positional attack.
- Counterattack.
- Counterpress.
- Defensive recovery.
- Wing overload.
- Central combination.
- Through-ball.
- Cross và cutback.
- Aerial contest.
- Second-ball.
- Shooting và rebound.
- Goalkeeper save/distribution.
- Offside.
- Foul và advantage.
- Corner, free kick, throw-in, goal kick.
- Tactical intervention.
- Opponent adaptation.
- Fatigue-dependent behaviour.
- End-game game-state adaptation.

Không ép mọi event phải xảy ra trong một trận. Đối với các sự kiện hiếm, dùng dedicated scenario để bảo đảm coverage.

## 3. Full-match invariants

Đây là các điều kiện không được vi phạm:

| ID | Invariant |
|---|---|
| INV01 | Luôn có 22 cầu thủ hợp lệ trên sân, trừ tình huống luật cho phép thay đổi |
| INV02 | Một cầu thủ không thể thực hiện hai hành động vật lý bất tương thích cùng lúc |
| INV03 | Bóng chỉ có một trạng thái ownership hợp lệ tại một thời điểm |
| INV04 | Không có cầu thủ teleport |
| INV05 | Không có action thực thi khi precondition đã bị invalidated |
| INV06 | Không bỏ qua luật thi đấu |
| INV07 | Không có intent bị mắc kẹt vô hạn |
| INV08 | Không có tactical instruction tự ý biến mất |
| INV09 | Không có marking assignment mâu thuẫn chưa được giải quyết |
| INV10 | Không có physics update phụ thuộc thứ tự xử lý cầu thủ |
| INV11 | Không có interaction ghi trực tiếp world state ngoài transaction |
| INV12 | Replay phải tái tạo được causal event sequence |
| INV13 | Không có ball/player position vượt khỏi giới hạn luật và sân |
| INV14 | Mọi possession change phải có nguyên nhân |
| INV15 | Mọi transition phải có trạng thái bắt đầu và điều kiện kết thúc |

## 4. Performance and stability measurements

Ngoài gameplay quality, cần thu thập:

- Tick processing time: p50/p95/p99.
- Player decision latency.
- Number of active intents.
- Number of invalidated intents.
- Resolver conflict count.
- Dependency graph size.
- Event queue length.
- Spatial query cost.
- Perception update cost.
- Memory usage.
- Snapshot serialization cost.
- Replay storage size.
- Deterministic replay divergence.

Không đặt một performance threshold tùy tiện. Đo baseline, xác định budget theo target runtime và thiết bị, sau đó khóa budget ở G3.
