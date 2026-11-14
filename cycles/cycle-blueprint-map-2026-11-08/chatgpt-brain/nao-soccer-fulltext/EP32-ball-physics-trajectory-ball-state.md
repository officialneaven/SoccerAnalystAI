# EP32 — BALL PHYSICS, TRAJECTORY & BALL STATE SIMULATION (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ chín (chứa EP29–EP33, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại"), phần EP32 ngay sau EP31 và trước EP33. Trích bằng browser 2026-11-08 16:01–16:12 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP32 — BALL PHYSICS, TRAJECTORY & BALL STATE SIMULATION" — KHỚP với danh mục ("Ball Physics, Trajectory & Ball State"). Không có chỗ nào phải đánh dấu [...]; các công thức trình bày lại bằng ký hiệu văn bản tương đương với công thức hiển thị trên trang (x⃗, v⃗, a⃗, Δt, F⃗_Magnus ∝ ω⃗ × v⃗). **Lưu ý cho EP33:** tiêu đề tiếp theo trên trang là "EP33 — PLAYER ACTION EXECUTION & ANIMATION-INDEPENDENT ACTION STATE", KHÁC với danh mục ("Full-Match Scenario Orchestration, Match Flow & Simulation Clock") — cần xác minh lại tên EP33 khi trích.

---

# EP32 — BALL PHYSICS, TRAJECTORY & BALL STATE SIMULATION

EP31 xử lý thời điểm bóng tiếp xúc với cầu thủ. EP32 xử lý toàn bộ hành trình của bóng giữa các lần tiếp xúc.

Mục tiêu là bóng không chỉ chạy theo tọa độ đích của đường chuyền. Nó phải có quỹ đạo, vận tốc, gia tốc, độ xoáy, độ nảy, lực cản, độ cao và phản ứng với mặt sân, thời tiết, cầu thủ, cột dọc, xà ngang.

**Nguyên tắc:** Cầu thủ quyết định muốn làm gì với bóng. Ball Physics quyết định bóng thực sự chuyển động như thế nào.

## 32.1. Ball State Architecture

Tách bóng thành năm lớp trạng thái:

1. Kinematic State — vị trí, vận tốc, gia tốc.
2. Rotational State — spin, angular velocity.
3. Physical State — độ cao, độ nảy, ma sát, lực cản.
4. Interaction State — đang được kiểm soát, đang bay, đang bật, đang tranh chấp.
5. Ownership State — ai đang có quyền kiểm soát.

```typescript
interface BallState {
  position: Vector3;
  velocity: Vector3;
  acceleration: Vector3;

  rotation: Quaternion;
  angularVelocity: Vector3;

  height: number;
  verticalVelocity: number;

  spin: Vector3;

  physicalState:
    | "GROUND"
    | "ROLLING"
    | "BOUNCING"
    | "AIRBORNE"
    | "CONTACT";

  interactionState:
    | "CONTROLLED"
    | "RELEASED"
    | "LOOSE"
    | "CONTESTED"
    | "OUT_OF_PLAY";

  ownerPlayerId?: string;
  lastTouchPlayerId?: string;

  lastContactTick?: number;
  lastContactId?: string;
}
```

Không được gộp `physicalState`, `interactionState` và `ownershipState` thành một enum. Bóng có thể đang AIRBORNE, CONTESTED nhưng vẫn chưa có owner.

## 32.2. Ball trajectory model

Quỹ đạo cơ bản:

x⃗(t + Δt) = x⃗(t) + v⃗(t)Δt + ½a⃗(t)Δt²

v⃗(t + Δt) = v⃗(t) + a⃗(t)Δt

Gia tốc phụ thuộc:

- Gravity.
- Air resistance.
- Magnus force.
- Ground friction.
- Contact impulse.
- Surface response.

Không dùng cùng một công thức cho bóng lăn và bóng bay.

**Ball flight**

Các module:

- BF01 Gravity.
- BF02 Air Drag.
- BF03 Magnus Effect.
- BF04 Spin Decay.
- BF05 Flight Stability.
- BF06 Landing Prediction.
- BF07 Aerial Bounce.
- BF08 Trajectory Interception.

**Ground movement**

Các module:

- BG01 Rolling Resistance.
- BG02 Ground Friction.
- BG03 Surface Interaction.
- BG04 Ground Bounce.
- BG05 Ball Stop Prediction.
- BG06 Uneven Surface Response.

## 32.3. Ball spin và Magnus effect

Bóng xoáy không chỉ quay về mặt hình ảnh. Spin có thể làm thay đổi đường bay.

F⃗_Magnus ∝ ω⃗ × v⃗

Trong đó:

- ω⃗: angular velocity.
- v⃗: linear velocity.

Ứng dụng:

- Curved pass.
- Curling shot.
- In-swinging cross.
- Out-swinging cross.
- Free kick.
- Corner.
- Knuckle-like low-spin flight.

Cần phân biệt spin do kỹ thuật thực hiện và spin thay đổi do contact. Không được tạo đường cong chỉ vì loại hành động được đặt tên là `CURVED_SHOT`.

## 32.4. Ball Release Contract

Mỗi lần cầu thủ chuyền, sút, phá bóng hoặc đánh đầu, engine tạo một release request.

```typescript
interface BallReleaseRequest {
  playerId: string;

  releaseType:
    | "PASS"
    | "THROUGH_BALL"
    | "CROSS"
    | "CUTBACK"
    | "SHOT"
    | "CLEARANCE"
    | "HEADER"
    | "THROW";

  contactPoint: Vector3;
  launchVelocity: Vector3;
  spin: Vector3;

  intendedTarget?: Vector3;
  intendedReceiverId?: string;

  technique: string;
  executionQuality: number;

  sourceIntentId: string;
  sourceStateVersion: number;
}
```

`intendedTarget` không phải vị trí bắt buộc bóng phải đến.

Ví dụ: cầu thủ muốn chuyền vào khoảng trống trước mặt winger. Bóng có thể đi lệch do body orientation, chân thuận, áp lực, contact quality hoặc execution error.

## 32.5. Pass trajectory và receiver interaction

Đường chuyền phải được đánh giá theo cả hành trình lẫn thời điểm nhận bóng.

Các yếu tố:

- Release point.
- Launch velocity.
- Ball height.
- Spin.
- Receiver movement.
- Opponent interception.
- Predicted landing point.
- Reception body orientation.
- First-touch options.
- Pressure at arrival.

Không đánh giá một đường chuyền thành công chỉ vì bóng đến gần receiver.

Phải phân biệt:

- Ball reached target zone.
- Receiver contacted ball.
- Receiver controlled ball.
- Receiver controlled ball while maintaining intended progression.

Một đường chuyền đến đúng vị trí nhưng receiver không thể xử lý dưới áp lực vẫn là một tình huống thất bại về chất lượng phối hợp.

## 32.6. Interception prediction

Mỗi defender cần được đánh giá khả năng tiếp cận quỹ đạo bóng.

```typescript
interface BallInterceptionCandidate {
  playerId: string;

  predictedContactPoint: Vector3;
  predictedContactTime: number;

  reachable: boolean;
  reachConfidence: number;

  bodyOrientationCost: number;
  accelerationCost: number;
  interceptionDifficulty: number;

  requiredAction:
    | "RUN"
    | "SPRINT"
    | "JUMP"
    | "SLIDE"
    | "BLOCK"
    | "HEADER";
}
```

Không chỉ so sánh khoảng cách từ cầu thủ đến bóng. Một cầu thủ đứng gần nhưng phải xoay người 180 độ và tăng tốc có thể không đến kịp.

## 32.7. Goalkeeper và ball trajectory

Goalkeeper cần đọc:

- Ball velocity.
- Ball spin.
- Shot trajectory.
- Deflection probability.
- Flight time.
- Goal-mouth intersection.
- Reachable save region.
- Catch/parry feasibility.

Goalkeeper Agent đưa ra intent. Ball Physics xác định quỹ đạo thực. GK Contact Resolver xác định contact có xảy ra hay không.

Không được để GK bắt bóng chỉ vì AI chọn `CATCH`.

## 32.8. Ball Boundary và Goal Detection

Phân biệt:

- Bóng vượt touchline.
- Bóng vượt goal line.
- Bóng đi vào khung thành.
- Bóng chạm cột dọc.
- Bóng chạm xà ngang.
- Bóng chạm lưới.
- Bóng vẫn còn trong sân sau khi chạm cột/xà.

Goal detection phải dùng vị trí và thời điểm bóng vượt mặt phẳng goal line, không dùng việc bóng chỉ tiến gần vùng khung thành.

Các module:

- BF09 Goal-plane Intersection.
- BF10 Touchline Intersection.
- BF11 Goalpost Collision.
- BF12 Crossbar Collision.
- BF13 Net Interaction.
- BF14 Out-of-play Confirmation.

## 32.9. Failure modes EP32

| ID | Failure | Hậu quả |
|---|---|---|
| EP32-F01 | Instant target movement | Bóng dịch chuyển tức thời |
| EP32-F02 | No spin response | Quỹ đạo thiếu tự nhiên |
| EP32-F03 | Incorrect ground friction | Bóng lăn quá lâu hoặc dừng quá nhanh |
| EP32-F04 | Unrealistic bounce | Bóng nảy không hợp lý |
| EP32-F05 | Wrong landing prediction | Cầu thủ chạy đến sai điểm |
| EP32-F06 | Pass-to-target teleport | Bóng luôn đến đúng đích |
| EP32-F07 | Receiver distance-only success | Chuyền thành công giả |
| EP32-F08 | No interception window | Hậu vệ không thể cắt đường chuyền |
| EP32-F09 | Goal detection by proximity | Bàn thắng giả |
| EP32-F10 | Ball owner conflicts with flight | Bóng đang bay nhưng vẫn có owner sai |
| EP32-F11 | GK forced save | Thủ môn bắt bóng bất chấp trajectory |
| EP32-F12 | Contact resets trajectory incorrectly | Bóng đổi hướng phi vật lý |

## 32.10. Test matrix EP32

- T01: Short ground pass.
- T02: Long driven pass.
- T03: Lofted pass.
- T04: Through-ball.
- T05: In-swinging cross.
- T06: Out-swinging cross.
- T07: Curled shot.
- T08: Low driven shot.
- T09: Ball deflection.
- T10: Header.
- T11: GK parry.
- T12: Ground bounce.
- T13: Goalpost collision.
- T14: Crossbar collision.
- T15: Goal-line intersection.
- T16: Interception by a moving defender.
- T17: Receiver running onto the ball.
- T18: Ball trajectory replay determinism.

**G1:** Ball state, release contract, trajectory, contact và boundary logic đầy đủ.

**G2:** Pass, shot, cross, interception, deflection, bounce và goalkeeper interactions hoạt động qua cùng Ball Physics.

**G3:** Full-match không có teleport, trajectory discontinuity, false goal hoặc ownership corruption.
