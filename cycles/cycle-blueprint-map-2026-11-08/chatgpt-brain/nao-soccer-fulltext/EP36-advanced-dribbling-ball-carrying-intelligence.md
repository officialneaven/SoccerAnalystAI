# EP36 — ADVANCED DRIBBLING & BALL-CARRYING INTELLIGENCE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP36 ngay sau EP35. Trích bằng browser 2026-11-08 16:58–17:05 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP36 — ADVANCED DRIBBLING & BALL-CARRYING INTELLIGENCE" — KHỚP với danh mục. **6 chỗ bị cắt [...] đã lấy bù hết 20:29 +07 (10/10 cùng EP25):** (1) sơ đồ 36.1 đầy đủ tới Next Decision; (2) interface DribbleContext đầy đủ (forwardSpace → leftSpace → rightSpace liên tiếp, không trường xen giữa); (3) 7 bullet 36.4 sau "Đọc hướng di chuyển"; (4) đầu 36.6 + 5 yếu tố burst; (5) interface BallCarryControl đầy đủ; (6) G3 đầy đủ. File này hiện không còn [...] nào trong nội dung. Mục chung "EP34–EP36: Integration contract" (sau G3 của EP36, trước EP37 — bảng 10 dòng dữ liệu dùng chung + câu cấm tạo nguồn dữ liệu thứ hai) đã lưu riêng tại `EP34-EP36-integration-contract.md` (21:17 +07), KHÔNG thuộc riêng EP36.
- Lưu ý: phần "EP34–EP36: Integration contract" chung nằm ngay sau G3 của EP36 — KHÔNG thuộc EP36 nên không trích vào đây; ghi lại để lấy sau nếu cần.

---

# EP36 — ADVANCED DRIBBLING & BALL-CARRYING INTELLIGENCE

EP36 mở rộng IB04–IB08, B25–B28, DV01–DV02 và D31.
Mục tiêu không phải tạo ra nhiều skill move hơn. Mục tiêu là mô phỏng cầu thủ lựa chọn khi nào giữ bóng, khi nào tăng tốc, khi nào đổi hướng, khi nào đánh lừa hậu vệ và khi nào phải nhả bóng.
Một hệ thống dribbling tốt không phải hệ thống khiến cầu thủ liên tục rê bóng đẹp. Nó phải biết rê bóng có mục đích và biết dừng rê bóng đúng lúc.

## 36.1. Dribbling architecture

[Khối "Văn bản thuần túy" — sơ đồ bị giao diện cắt ngắn theo chiều ngang; các tầng theo thứ tự hiển thị:]
Ball Carrier Perception → Dribble Context Analysis → Space Value / Defender Read / Support Options → Dribble Candidate → Action Selection → Carry / Feint / Burst
```
        +-----------+-----------+
        |           |           |
        v           v           v
      Carry       Feint       Burst
        |           |           |
        +-----------+-----------+
                    |
                    v
              Duel / Contact
                    |
                    v
              Ball Control
                    |
                    v
              Next Decision
```

## 36.2. Dribbling modes

| Mode | Mục đích |
| Controlled carry | Giữ bóng trong tầm kiểm soát |
| Close dribble | Rê bóng trong không gian hẹp |
| Running carry | Dẫn bóng khi chạy |
| Sprint carry | Tăng tốc đưa bóng qua khoảng trống |
| Lateral carry | Dẫn bóng ngang để tạo góc |
| Diagonal carry | Dẫn bóng chéo phá cấu trúc |
| Shielded carry | Che bóng khi bị áp sát |
| Escape dribble | Thoát pressing |
| Deceleration dribble | Giảm tốc dụ đối thủ |
| Burst dribble | Tăng tốc vượt qua đối thủ |
| Stop-start | Dừng rồi tăng tốc |
| Skill-based dribble | Dùng kỹ thuật để thay đổi phản ứng defender |

## 36.3. Dribble context

Trước khi chọn hành động, cầu thủ cần đánh giá:
- Khoảng trống phía trước.
- Khoảng trống bên trái/phải.
- Defender approach direction.
- Defender body orientation.
- Defender closing speed.
- Cover defender.
- Support teammate.
- Ball-carrier body orientation.
- Turnover consequence.
- Tactical purpose.

[Khối TypeScript — phần đầu interface bị cắt khỏi khung xem, chỉ đọc được từ giữa khối trở đi:]
```typescript
interface DribbleContext {
  carrierId: string;

  ballControlQuality: number;
  pressureLevel: number;

  forwardSpace: number;
  leftSpace: number;
  rightSpace: number;

  primaryDefenderId?: string;
  defenderClosingSpeed?: number;
  defenderApproachAngle?: number;

  coverDefenderIds: string[];
  supportPlayerIds: string[];

  escapeRoutes: Vector2[];

  tacticalPurpose:
    | "PROGRESSION"
    | "ESCAPE_PRESS"
    | "DRAW_DEFENDER"
    | "CREATE_OVERLOAD"
    | "PROTECT_POSSESSION"
    | "ENTER_BOX"
    | "TIME_MANAGEMENT";
}
```

## 36.4. Defender response model

Defender không được phản ứng theo một quy tắc cố định như: ball carrier đổi hướng → defender lập tức đổi hướng theo.
Defender phải có perception và decision riêng:
• Đọc hướng di chuyển.
• Quan sát bóng và thân người.
• Đánh giá khoảng cách.
• Dự đoán hành động tiếp theo.
• Giữ khoảng cách jockey.
• Bảo vệ hướng nguy hiểm.
• Chờ thời điểm tackle.
• Nhận hỗ trợ từ cover defender.

[Khối mã liệt kê các phản ứng:]
HOLD_DISTANCE. CLOSE_ANGLE. MATCH_DIRECTION. BLOCK_EXIT. DELAY_ATTACKER. COMMIT_TACKLE. HANDOVER_TO_COVER. RECOVER_GOAL_SIDE.
Đây là phần kết nối trực tiếp với D31 Dynamic 1v1 Duel Controller, không tạo defender AI riêng.

## 36.5. Feint và deception

Body feint có ba thành phần:
1. Deceptive body movement.
2. Opponent perception and interpretation.
3. Actual ball movement.
Feint chỉ có tác dụng khi defender có thể đọc sai tín hiệu hoặc phản ứng không kịp.
Ví dụ:
- Attacker nghiêng vai sang trái.
- Defender chuyển trọng tâm sang trái.
- Attacker đẩy bóng sang phải.
- Defender phải đổi hướng trong khi momentum vẫn đang hướng trái.
Không được cho feint tự động vượt qua defender. Nếu defender giữ khoảng cách tốt và không commit sớm, feint có thể không tạo lợi thế.

## 36.6. Burst và acceleration window

Sau feint hoặc stop-start, cầu thủ cần một khoảng thời gian để chuyển từ kiểm soát bóng sang tăng tốc.
Chất lượng burst phụ thuộc:
- Current velocity.
- Acceleration.
- Balance.
- Ball control.
- Foot placement.
- Defender momentum.
- Available space.
- Fatigue.
Một cầu thủ có thể đánh lừa defender thành công nhưng vẫn không vượt qua được nếu tốc độ tăng tốc thấp hoặc bóng bị đẩy quá xa.

## 36.7. Ball distance during carrying

Đây là cơ chế rất quan trọng.
Khoảng cách bóng với cầu thủ không được cố định.
Khi controlled dribble:
- Touch nhỏ.
- Bóng gần chân.
- Tần suất chạm cao.
Khi running carry:
- Touch dài hơn.
- Bóng đi trước.
- Tần suất chạm thấp hơn.
Khi sprint carry:
- Touch có thể dài hơn đáng kể.
- Cầu thủ phải đánh đổi khả năng kiểm soát lấy tốc độ.
- Defender có thể tranh chấp bóng trong khoảng thời gian bóng nằm ngoài tầm chân.
[Khối TypeScript "BallCarryControl" bị giao diện cắt ngắn, không đọc trọn được các trường; chỉ đọc được phần cuối:]
```typescript
interface BallCarryControl {
  carrierId: string;

  desiredTouchDistance: number;
  actualBallDistance: number;

  nextTouchTime: number;
  predictedNextTouchPoint: Vector2;

  controlEnvelope: number;

  currentCarryMode: string;
  controlRisk: number;
  recoveryReachability: number;
}
```

`controlEnvelope` là vùng mà cầu thủ có khả năng lấy lại bóng với điều kiện chuyển động hiện tại. Nó không phải một vòng tròn cố định quanh cầu thủ.

## 36.8. Dribble candidate selection

Các candidate:
- Continue carry.
- Accelerate.
- Decelerate.
- Feint.
- Skill move.
- Turn.
- Shield.
- Pass.
- Shoot.
- Draw defender.
- Release ball into space.
Không dùng một công thức cố định khiến skill move luôn được ưu tiên khi có defender.
Cần phân tích:
- Expected progression.
- Expected separation.
- Ball retention probability.
- Turnover consequence.
- Defender response.
- Support availability.
- Tactical value.
- Execution difficulty.
- Time window.
Candidate có lợi thế kỹ thuật nhưng tạo rủi ro mất bóng lớn có thể bị loại bỏ.

## 36.9. Dribbling tests

| Test | Kịch bản |
| DR-T01 | Controlled carry trong không gian rộng |
| DR-T02 | Close dribble trong không gian hẹp |
| DR-T03 | Sprint carry với bóng phía trước |
| DR-T04 | Feint khi defender lao vào |
| DR-T05 | Feint khi defender giữ khoảng cách |
| DR-T06 | Stop-start với defender có momentum |
| DR-T07 | Escape dribble trước pressing trap |
| DR-T08 | Shielding khi bị áp sát |
| DR-T09 | Dribbling khi bị áp sát từ phía sau |
| DR-T10 | Dribbling trong trạng thái mệt |
| DR-T11 | Dribbling khi có hai defender |
| DR-T12 | Skill move khi defender giữ khoảng cách |
| DR-T13 | Dribbling dưới áp lực pressing liên tục |
| DR-T14 | Controlled carry trong trạng thái bị dẫn bàn |
| DR-T15 | Kiểm soát bóng trong không gian hẹp khi không có áp lực |
| DR-T16 | Dribbling khi đồng đội chạy vào đúng khoảng trống |
| DR-T17 | Dribbling và pressing trap – escape routes |
| DR-T18 | Dribbling khi bị áp sát phía trước |

[Tiêu chí chấp nhận hiển thị ngay sau bảng test, không thấy tiêu đề số mục riêng trên các màn hình đã đọc:]
G1 — Dribble context, carry control, defender response, feint và burst contracts đầy đủ.
G2 — Dribbling đi qua cùng perception, action execution, collision và duel resolution.
G3 — Có sự khác biệt có nguyên nhân giữa các cầu thủ, không lạm dụng skill move, không có bóng dính chân hoặc bóng chạy tách khỏi cầu thủ không hợp lý.
