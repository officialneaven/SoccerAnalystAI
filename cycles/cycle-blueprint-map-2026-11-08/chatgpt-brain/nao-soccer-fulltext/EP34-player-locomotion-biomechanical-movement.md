# EP34 — PLAYER LOCOMOTION & BIOMECHANICAL MOVEMENT (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP34 ngay sau EP33 và trước EP35. Trích bằng browser 2026-11-08 16:34–16:50 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP34 — PLAYER LOCOMOTION & BIOMECHANICAL MOVEMENT" — KHỚP với danh mục. Không có câu nào bị cắt [...]: phần còn lại của khối mã 34.2 (LocomotionContext) nằm trong khối mã có cuộn nội bộ, đã cuộn trong khối mã để đọc đủ. Lưu ý kiểm chứng: phần mở đầu EP34 trên trang chỉ gồm đoạn giới thiệu, "Mục tiêu:" và "Phân biệt ba thứ:" — không có danh sách "Phạm vi của EP34 bao gồm" hay đoạn "Kiến trúc tổng thể của EP34…" trong EP34; các dòng đó chỉ xuất hiện ở phần tóm tắt/chuỗi kiến trúc khác trong đoạn nên không đưa vào toàn văn.

---

# EP34 — PLAYER LOCOMOTION & BIOMECHANICAL MOVEMENT

EP34 mở rộng Movement Engine đã có trong EP01–EP28. Không tạo một locomotion engine thay thế M01–M14; bổ sung cơ chế sinh chuyển động có quán tính, giới hạn thể chất và khả năng chuyển trạng thái liên tục.

Mục tiêu: cầu thủ không di chuyển như quân cờ trượt trên mặt phẳng. Họ phải tăng tốc, giảm tốc, đổi hướng, giữ thăng bằng, điều chỉnh bước chạy và chịu ảnh hưởng của mệt mỏi.

Phân biệt ba thứ:
• MovementIntent: cầu thủ muốn đi đâu và vì sao.
• LocomotionController: cầu thủ có thể di chuyển như thế nào.
• PhysicsIntegrator: chuyển động thực tế sau khi tính lực, vận tốc, va chạm và giới hạn vật lý.

## 34.1. Locomotion architecture

```
Player Tactical / Interaction Intent
|
v
Movement Intent
|
v
Locomotion Controller
|
+----------+----------+
|          |          |
v          v          v
Gait    Steering   Balance
Control Control    Control
|          |          |
+----------+----------+
|
v
Motion Constraints
|
v
Physics Integrator
|
```

Locomotion không được tự chọn mục tiêu chiến thuật. Nó chỉ chuyển mục tiêu và action intent thành yêu cầu chuyển động có thể thực thi.

## 34.2. Locomotion state machine

```typescript
type LocomotionState =
 | "IDLE"
 | "WALK"
 | "JOG"
 | "RUN"
 | "SPRINT"
 | "DECELERATING"
 | "TURNING"
 | "SIDE_STEPPING"
 | "BACKPEDAL"
 | "SHUFFLING"
 | "JUMPING"
 | "AIRBORNE"
 | "LANDING"
 | "OFF_BALANCE"
 | "FALLING"
 | "GROUND"
 | "RECOVERING";

interface LocomotionContext {
 playerId: string;
 currentState: LocomotionState;
 previousState: LocomotionState;

 velocity: Vector2;
 acceleration: Vector2;
 facingDirection: number;

 targetVelocity: Vector2;
 desiredSpeed: number;

 gaitPhase: number;
 balanceState: number;

 transitionStartedAtTick: number;
 transitionProgress: number;
}
```

Không được chuyển trạng thái trực tiếp từ SPRINT sang IDLE nếu vận tốc thực tế vẫn còn lớn. Cầu thủ phải giảm tốc theo giới hạn deceleration.

Tương tự, từ FALLING không thể lập tức chuyển sang SPRINT; phải có giai đoạn tiếp đất và phục hồi.

## 34.3. Acceleration và deceleration

Cầu thủ có khả năng tăng tốc và giảm tốc khác nhau.

Các thuộc tính cần tách:
• acceleration: khả năng tăng vận tốc.
• topSpeed: vận tốc tối đa.
• deceleration: khả năng giảm vận tốc.
• turningAgility: khả năng đổi hướng.
• balance: khả năng duy trì ổn định.
• repeatedSprintCapacity: khả năng lặp lại các pha tăng tốc.
• stamina: năng lượng thể chất hiện tại.

Không dùng một thuộc tính speed để đại diện tất cả.

```typescript
interface LocomotionAttributes {
 acceleration: number;
 topSpeed: number;
 deceleration: number;
 turningAgility: number;
 lateralAgility: number;
 balance: number;
 coordination: number;
 repeatedSprintCapacity: number;
 stamina: number;
}
```

Gia tốc thực tế phải chịu ảnh hưởng bởi:
• Vận tốc hiện tại.
• Hướng chạy.
• Góc đổi hướng.
• Mặt sân.
• Mức mệt mỏi.
• Trạng thái cơ thể.
• Contact và external forces.

Ví dụ, cầu thủ đang chạy 8m/s không thể lập tức chuyển hướng 90 độ và tiếp tục giữ nguyên 8m/s.

## 34.4. Steering và turning

Cần phân biệt:
1. Desired direction: hướng cầu thủ muốn di chuyển.
2. Current velocity direction: hướng vận tốc thực tế.
3. Facing direction: hướng thân người.
4. Gaze direction: hướng nhìn.
5. Contact direction: hướng tiếp xúc dự kiến.

Năm hướng này không nhất thiết trùng nhau.

Ví dụ: một tiền đạo chạy chéo về phía trước nhưng quay đầu nhìn bóng. Hướng chạy và hướng nhìn khác nhau. Một tiền vệ nhận bóng quay lưng với khung thành nhưng vẫn có thể quan sát bằng scanning.

Turning Controller phải tính:
• Góc cần xoay.
• Tốc độ xoay khả dụng.
• Vận tốc hiện tại.
• Khoảng trống để xoay.
• Áp lực đối thủ.
• Action commitment.
• Nguy cơ collision.

## 34.5. Gait và stride control

Gait không chỉ để phục vụ animation. Nó cung cấp trạng thái vận động hữu ích cho engine.

Các gait:
| Gait | Mục đích |
| Walk | Di chuyển ít khẩn cấp |
| Jog | Duy trì hỗ trợ |
| Run | Tiếp cận hoặc thoát pressing |
| Sprint | Tăng tốc tối đa |
| Side-step | Di chuyển ngang |
| Shuffle | Jockey và giữ khoảng cách |
| Backpedal | Lùi trong khi hướng về đối thủ |
| Crossover | Chuyển hướng mạnh |
| Recovery steps | Lấy lại thăng bằng |

Các tham số:
• Stride frequency.
• Stride length.
• Ground contact duration.
• Push-off force.
• Foot placement.
• Gait transition delay.

Không cần mô phỏng từng cơ và khớp xương trong phiên bản 2D. Tuy nhiên, cần có locomotion constraints để animation adapter về sau nhận được trạng thái hợp lý.

## 34.6. Momentum và balance

Balance không được tính bằng một xác suất ngẫu nhiên duy nhất.

Cần xét:
• Vận tốc và gia tốc.
• Góc thân người so với hướng di chuyển.
• Điểm đặt chân.
• Lực tiếp xúc.
• Trạng thái đang tăng tốc hay giảm tốc.
• Tình trạng thể lực.
• Mặt sân.
• Thời điểm contact.

```typescript
interface BalanceContext {
 centerOfMass: Vector2;
 supportDirection: Vector2;

 movementMomentum: Vector2;
 externalForce: Vector2;

 bodyLean: number;
 footSupportState: string;

 balanceMargin: number;
 recoveryCapability: number;
}
```

balanceMargin mô tả mức ổn định còn lại trước khi cầu thủ mất thăng bằng. Khi bị đẩy, cầu thủ có thể:
• Điều chỉnh bước chân.
• Giảm tốc.
• Xoay thân.
• Chống chân.
• Mất thăng bằng.
• Ngã.

Kết quả phụ thuộc cả contact geometry lẫn khả năng phục hồi.

## 34.7. Fatigue-dependent locomotion

Mệt mỏi phải ảnh hưởng đến chuyển động theo thời gian, không chỉ giảm top speed bằng một hệ số chung.

Phân tách:
• Aerobic fatigue.
• Anaerobic fatigue.
• Repeated sprint fatigue.
• Local muscular fatigue.
• Recovery rate.

Ví dụ: một cầu thủ vừa thực hiện ba pha sprint liên tiếp có thể vẫn chạy ở tốc độ cao trong thời gian ngắn nhưng khả năng tăng tốc lần tiếp theo bị giảm.

Không reset fatigue ngay sau một khoảng nghỉ ngắn.

## 34.8. Locomotion tests

| Test | Kịch bản |
| L-T01 | Đứng yên tăng tốc lên sprint |
| L-T02 | Sprint rồi giảm tốc |
| L-T03 | Đổi hướng 45°, 90°, 180° |
| L-T04 | Chạy chéo trong khi nhìn bóng |
| L-T05 | Backpedal khi giữ defensive line |
| L-T06 | Side-step khi jockey |
| L-T07 | Sprint sau khi vừa đổi hướng |
| L-T08 | Chạy khi bị shoulder contact |
| L-T09 | Chạy sau khi mất thăng bằng |
| L-T10 | Sprint lặp lại khi mệt |
| L-T11 | Landing sau aerial duel |
| L-T12 | Recovery sau tackle thất bại |
| L-T13 | Hai cầu thủ có attributes khác nhau |
| L-T14 | Thay đổi thứ tự xử lý agent |
| L-T15 | Full-match locomotion replay |

G1: Có state machine, locomotion contract, acceleration, steering, balance và fatigue model.
G2: Chuyển động liên tục, không snap, không đổi hướng tức thời, không vi phạm physical constraints.
G3: Kiểm chứng bằng phân phối acceleration, deceleration, turning time, sprint duration, recovery và movement continuity; không chỉ kiểm tra hình ảnh.
