# EP64 — Visual Match Representation, Motion Continuity & Animation Synchronization

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:28–10:29 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP64 đã trích hết: §64.1–§64.8, ngay trước tiêu đề EP65. Khối code TypeScript duy nhất (AnimationPresentationRequest) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP64 — Visual Match Representation, Motion Continuity & Animation Synchronization

## 64.1. Mục tiêu

Đến đây, engine có thể tạo ra hành vi đúng về mặt logic nhưng biểu diễn hình ảnh vẫn có thể khiến trận đấu trông không thật.

EP64 giải quyết khoảng cách giữa:

- Simulation State.
- Movement Execution.
- Body Pose.
- Animation.
- Visual Interpolation.
- Rendered Match Representation.

Hình ảnh không được phép trở thành nguồn sự thật thay cho simulation.

## 64.2. Tách Simulation và Presentation

| Layer | Owner | Trách nhiệm |
|---|---|---|
| Simulation State | World State | Trạng thái thật |
| Movement Execution | EP34 | Vận động vật lý |
| Body Orientation | EP35 | Hướng cơ thể |
| Ball Physics | EP32 | Quỹ đạo bóng |
| Action Execution | EP33 | Thực thi hành động |
| Animation Mapping | EP64 | Chọn biểu diễn |
| Visual Interpolation | EP64 | Làm mượt hiển thị |
| Render | Presentation Layer | Vẽ hình ảnh |

Animation không được tự quyết định kết quả chuyền, sút, va chạm hoặc tackle.

## 64.3. Motion Continuity

Các tình huống cần chuyển động liên tục:

- Jog → sprint.
- Sprint → deceleration.
- Turn → receive ball.
- Receive → first touch.
- Dribble → body feint.
- Dribble → pass.
- Pass → follow movement.
- Tackle → balance recovery.
- Jump → landing.
- Dive → goalkeeper recovery.

Mỗi transition phải tôn trọng:

- Velocity.
- Acceleration.
- Body orientation.
- Balance.
- Contact state.
- Movement commitment.
- Action preparation.
- Recovery time.

Không cho phép animation reset làm cầu thủ thay đổi vị trí vật lý.

## 64.4. Animation Selection Contract

```TypeScript
interface AnimationPresentationRequest {
  playerId: string;

  simulationActionId: string;
  actionType: string;

  bodyStateVersion: number;

  movementDirection: Vector2;
  bodyOrientation: number;

  movementSpeed: number;
  balanceState: number;

  contactContext?: string;

  priority: number;

  requiredPoseConstraints: string[];

  fallbackPresentation?: string;
}
```

Presentation Layer có thể chọn animation gần nhất phù hợp với trạng thái thật. Nếu không có animation phù hợp, nó phải dùng fallback hợp lệ, không được thay đổi simulation để ép animation.

## 64.5. Visual Interpolation

Simulation chạy 30Hz; rendering có thể chạy với tần suất khác.

Interpolation phải:

- Không thay đổi authoritative state.
- Không tạo bóng đi xuyên qua cầu thủ.
- Không làm cầu thủ trông như teleport.
- Không gây lệch vị trí tương tác khi debug.
- Không làm sai thứ tự các sự kiện quan trọng.

Replay có thể cung cấp chế độ:

- Simulation-accurate.
- Render-smoothed.
- Frame-by-frame.
- Causal overlay.

## 64.6. Failure Modes

| ID | Lỗi |
|---|---|
| AN-F01 | Animation điều khiển physics |
| AN-F02 | Pose reset gây teleport |
| AN-F03 | Body orientation không khớp hướng chạy |
| AN-F04 | Ball contact animation lệch thời điểm contact |
| AN-F05 | Chuyển động bị giật khi đổi action |
| AN-F06 | Visual interpolation che giấu lỗi simulation |
| AN-F07 | Animation fallback sai trạng thái |
| AN-F08 | Replay render khác authoritative event timing |

## 64.7. Test Matrix

- AN-T01: Jog-to-sprint.
- AN-T02: Sprint-to-turn.
- AN-T03: Receive-and-turn.
- AN-T04: First-time pass.
- AN-T05: Dribble-to-feint.
- AN-T06: Tackle-and-recovery.
- AN-T07: Aerial jump-and-landing.
- AN-T08: Goalkeeper dive-and-recovery.
- AN-T09: Collision during animation transition.
- AN-T10: Different rendering rates.
- AN-T11: Visual interpolation without state mutation.
- AN-T12: Replay frame alignment.
- AN-T13: No regression EP01–EP63.

## 64.8. Acceptance Gates

- G1: Simulation/presentation ownership tách biệt.
- G2: Animation phản ánh đúng trạng thái, không điều khiển kết quả vật lý.
- G3: Render ở các frame rate khác nhau không làm thay đổi simulation outcome.

---

*Tiếp theo trong tin trả lời là EP65 — Integrated Tactical Football Benchmark & Reference-Game Behaviour Mapping.*
