# EP39 — DEFENSIVE ENGAGEMENT, TACKLE & BALL RECOVERY INTELLIGENCE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP39 ngay sau EP38 và ngay trước EP40. Trích bằng browser 2026-11-08 17:19–17:25 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP39 — DEFENSIVE ENGAGEMENT, TACKLE & BALL RECOVERY INTELLIGENCE" — KHỚP với danh mục (chỉ khác chữ hoa/thường). Không có câu nào bị cắt [...]: các dòng từng bị biểu ngữ cuối trang che đã được đọc lại bằng cách cuộn từng nửa trang. Sơ đồ 39.1 trích nguyên văn theo cấu trúc hiển thị trên trang (độ dài dấu gạch ngang giữ theo hình thức hiển thị).

---

# EP39 — DEFENSIVE ENGAGEMENT, TACKLE & BALL RECOVERY INTELLIGENCE

EP39 mở rộng D01–D31, DB01–DB20, DV01–DV12 và EP31.

Mục tiêu: hậu vệ phải biết khi nào áp sát, khi nào giữ khoảng cách, khi nào hướng đối thủ ra biên, khi nào chặn đường chuyền, khi nào tackle và khi nào phải lùi về bảo vệ khung thành.

Một hệ thống phòng ngự thật không phải 11 cầu thủ cùng lao vào người cầm bóng.

## 39.1. Defensive engagement architecture

```
THREAT PERCEPTION
|
v
DEFENSIVE RESPONSIBILITY
|
v
ENGAGEMENT DECISION
+--------------------------------+
| | |
v v v
CONTAIN JOCKEY PRESS
| | |
+--------------------------------+
|
v
TACKLE WINDOW
|
+--------------------------------+
| |
v v
COMMIT TACKLE HOLD POSITION
|
v
CONTACT RESOLUTION
|
v
DUEL RESOLUTION
|
+----------------------------+
| |
v v
BALL WON BALL NOT WON
| |
v v
POSSESSION CHANGE RECOVERY / COVER
```

## 39.2. Defensive responsibility

Mỗi defender phải hiểu trách nhiệm hiện tại:
• Press ball carrier.
• Protect central lane.
• Cover teammate.
• Track runner.
• Protect far post.
• Guard cutback lane.
• Hold defensive line.
• Recover behind the ball.
• Contest second ball.

Trách nhiệm có thể thay đổi theo tactical state và sự kiện. Không gán cố định mỗi defender vào một attacker.

```typescript
interface DefensiveResponsibility {
  playerId: string;
  primaryResponsibility:
    | "PRESS_BALL"
    | "PROTECT_ZONE"
    | "MARK_RUNNER"
    | "COVER_TEAMMATE"
    | "HOLD_LINE"
    | "RECOVER"
    | "PROTECT_BOX"
    | "PROTECT_CUTBACK";
  targetEntityId?: string;
  targetZoneId?: string;
  priority: number;
  assignedAtTick: number;
  handoverConditions: string[];
  releaseConditions: string[];
}
```

## 39.3. Engagement distance

Không sử dụng một khoảng cách pressing cố định cho tất cả cầu thủ và mọi tình huống.

Engagement distance phụ thuộc:
• Ball carrier velocity.
• Defender velocity.
• Approach angle.
• Available support.
• Defensive line position.
• Distance to goal.
• Nearby passing options.
• Risk of being beaten.
• Cover defender location.

Một hậu vệ có cover phía sau có thể chủ động áp sát mạnh hơn. Hậu vệ cuối cùng không có cover cần thận trọng hơn.

## 39.4. Tackle decision

Tackle phải được chọn dựa trên một cửa sổ có thể thực hiện.

```typescript
interface TackleFeasibility {
  defenderId: string;
  attackerId: string;

  predictedBallPosition: Vector2;
  predictedContactTime: number;

  approachAngle: number;
  relativeVelocity: Vector2;

  footReachability: number;
  bodyBalance: number;

  ballExposure: number;
  coverAvailability: number;

  foulRiskContext: number;

  feasible: boolean;
}
```

Các candidate:
• Standing tackle.
• Poke tackle.
• Block tackle.
• Sliding tackle.
• Shoulder challenge.
• Interception.
• Contain.
• Continue jockey.

Không được cho defender tackle chỉ vì attacker đang ở gần.

## 39.5. Tackle outcomes

• Clean ball win.
• Ball deflection.
• Attacker retains possession.
• Defender misses ball.
• Foul.
• Defender becomes off-balance.
• Loose ball created.
• Ball goes out of play.

Mỗi kết quả phải xuất phát từ contact geometry, timing, player attributes, physical state và rules evaluation.

## 39.6. Defensive recovery

Nếu tackle thất bại hoặc bị vượt qua, defender phải chuyển sang hành động tiếp theo:
• Turn and recover.
• Sprint goal-side.
• Track attacker.
• Protect passing lane.
• Cover teammate.
• Recover central position.
• Delay counterattack.

Không được reset defender về vị trí đội hình ban đầu. Recovery phải diễn ra liên tục từ trạng thái vật lý hiện tại.

## 39.7. Defensive tests

• D-T01: Jockey trước dribbler.
• D-T02: Press từ phía trước.
• D-T03: Press từ góc bên.
• D-T04: Chặn đường chuyền.
• D-T05: Handover marking.
• D-T06: Double team.
• D-T07: Standing tackle.
• D-T08: Sliding tackle.
• D-T09: Tackle thất bại và recovery.
• D-T10: Defender cuối cùng không được lao ra vô lý.
• D-T11: Cover defender hỗ trợ.
• D-T12: Bảo vệ cutback lane.
• D-T13: Defender đối đầu skill move.
• D-T14: Defensive transition sau khi mất người.
• D-T15: Fatigue làm thay đổi khả năng pressing.
• D-T16: Multi-defender collision.
• D-T17: Foul và advantage integration.
• D-T18: Replay order independence.

G1: Defensive responsibility, engagement, tackle feasibility, contact và recovery đầy đủ.
G2: Defender không chỉ chạy theo bóng; có contain, cover, handover, press và tackle coordination.
G3: Phòng ngự có thể bị vượt qua nhưng phải có nguyên nhân và phản ứng tiếp theo hợp lý.
