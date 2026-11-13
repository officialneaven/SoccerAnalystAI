# EP10 — Offside, Advantage, Fouls & Referee Interaction (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP10 ngay sau EP09 và trước EP11. Trích bằng browser 2026-11-08 14:02–14:03 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP10 — Offside, Advantage, Fouls & Referee Interaction" — KHỚP với danh mục; tên "Offside & The Final Third" do lần trích trước báo là SAI. Không có câu nào bị cắt [...]. Phần tiếp theo được báo là "EP11 — Goalkeeper Save, Deflection & Rebound Ownership" — khác tên trong danh mục ("Goalkeeper as an Integrated Player Agent"); tên thật sẽ xác minh khi lấy EP11.

---

EP10 — Offside, Advantage, Fouls & Referee Interaction

Đây là nhóm cơ chế luật thi đấu phải được kết nối trực tiếp với movement, passing, collision và interaction resolver. Nếu thiếu nhóm này, engine có thể tạo ra những pha bóng nhìn hợp lý nhưng kết quả luật không hợp lệ.

1. Referee and rule interaction modules

RF01 Offside Position Evaluator
RF02 Offside Involvement Evaluator
RF03 Offside Line Prediction
RF04 Pass Release Timestamp
RF05 Foul Contact Evaluator
RF06 Advantage Decision
RF07 Ball Out-of-Play Detector
RF08 Restart Selection
RF09 Disciplinary Event Evaluator
RF10 Goal Validation
RF11 Penalty Area Incident Evaluator
RF12 Referee Positioning & Sightline

Offside phải được kiểm tra tại thời điểm đồng đội chơi/chạm bóng theo luật, không phải thời điểm receiver nhận bóng.

OffsideEvaluationContext:

```typescript
interface OffsideEvaluationContext {
  attackingPlayerId: string;
  passingPlayerId: string;

  passReleaseTick: number;
  passReleaseBallPosition: Vector2;

  attackerPositionAtRelease: Vector2;
  secondLastOpponentPositionAtRelease: Vector2;
  ballPositionAtRelease: Vector2;

  activeInvolvement: boolean;
  interferingWithOpponent: boolean;
  gainingAdvantage: boolean;

  outcome:
    | "NOT_OFFSIDE"
    | "OFFSIDE_POSITION_ONLY"
    | "OFFSIDE_OFFENCE"
    | "PENDING";
}
```

Phải xử lý các trường hợp:

- Cầu thủ ở vị trí việt vị nhưng không tham gia tình huống.
- Cầu thủ nhận bóng từ đối thủ chơi bóng có chủ đích.
- Cầu thủ gây ảnh hưởng đến tầm nhìn hoặc khả năng chơi bóng của thủ môn.
- Cầu thủ cản trở đối thủ tranh chấp bóng.
- Bóng bật ra từ thủ môn hoặc tình huống cứu thua.
- Pass release và receiver movement cùng xảy ra trong một tick.

Đây là nhóm luật có thể thay đổi theo phiên bản Laws of the Game. Cần version hóa rule set, không hardcode logic vào Player Agent.

2. Foul and advantage

Không thể chỉ xác định foul dựa trên việc hai cầu thủ chạm nhau.

Cần đánh giá:

- Contact location.
- Contact direction.
- Relative velocity.
- Challenge timing.
- Attempt to play the ball.
- Recklessness hoặc excessive force theo rule set.
- Tactical impact.
- Ball control trước và sau va chạm.

Advantage không được biến thành quy tắc tự động "có lợi thế vị trí thì cho chơi tiếp". Phải đánh giá khả năng tiếp tục tấn công, mức độ lợi thế, thời điểm và luật áp dụng.

3. Failure modes

| ID | Failure |
|---|---|
| EP10-F01 | Offside evaluated at reception |
| EP10-F02 | Offside position automatically becomes offence |
| EP10-F03 | Offside ignores interference |
| EP10-F04 | Defender collision causes impossible foul |
| EP10-F05 | Foul ignored because ball was played |
| EP10-F06 | Advantage continues after benefit disappears |
| EP10-F07 | Ball out-of-play detected late |
| EP10-F08 | Goal validated before rule checks |
| EP10-F09 | Restart leaves stale player intents active |
| EP10-F10 | Rule result depends on processing order |
