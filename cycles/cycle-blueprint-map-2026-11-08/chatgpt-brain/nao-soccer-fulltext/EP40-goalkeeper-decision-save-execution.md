# EP40 — GOALKEEPER DECISION & SAVE EXECUTION (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP40 ngay sau EP39 và ngay trước EP41. Trích bằng browser 2026-11-08 17:25–17:36 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP40 — GOALKEEPER DECISION & SAVE EXECUTION" — **danh mục ghi thừa từ "Positioning"** ("Goalkeeper Decision, Positioning & Save Execution"); "Positioning" chỉ là tên mục 40.2 bên trong EP40. Đã sửa danh mục theo tiêu đề trên trang. Không có câu nào bị cắt [...]: các khối mã và sơ đồ đã được đọc đủ khi cuộn từng nửa màn hình. Sơ đồ ASCII ở 40.1 chép lại theo đúng các nút và luồng hiển thị; độ dài các đường gạch nối theo hiển thị trên trang.

---

# EP40 — GOALKEEPER DECISION & SAVE EXECUTION

EP40 mở rộng EP11 và GK01–GK12. Không tạo thủ môn như một object có vài animation DIVE, CATCH, PUNCH. GK phải là một Player Agent chuyên biệt, sử dụng cùng perception, decision, movement, action execution, contact, physics và event pipeline.

## 40.1. Goalkeeper architecture

```
BALL / ATTACK PERCEPTION
|
v
THREAT ANALYSIS
|
+----------------------------+
|              |             |
v              v             v
SHOT READ    CROSS READ    THROUGH BALL
|              |             |
v              v             v
GOAL POSITION  CLAIM AREA  SWEEPER ACTION
|
v
SAVE DECISION
|
+----------------------------+
|              |             |
v              v             v
CATCH        PARRY         DIVE
|              |             |
+--------------+-------------+
|
v
BALL CONTACT
|
v
BALL OUTCOME
|
v
RECOVERY / REBOUND
```

## 40.2. Goalkeeper positioning

GK positioning không chỉ là đứng ở tâm khung thành.

Cần xét:
• Ball position.
• Ball-carrier position.
• Shooting angle.
• Defender coverage.
• Defensive line depth.
• Threat of through-ball.
• Cross delivery position.
• Near/far post exposure.
• Potential rebound.
• GK movement state.

```typescript
interface GoalkeeperPositionContext {
  goalkeeperId: string;
  goalCenter: Vector2;
  goalWidth: number;
  ballPosition: Vector3;
  ballCarrierId?: string;

  shootingAngle: number;
  distanceToGoal: number;

  defensiveLineDepth: number;
  nearestThreatIds: string[];

  preferredPosition: Vector2;
  actualPosition: Vector2;

  repositionUrgency: number;
}
```

GK phải giữ khả năng di chuyển giữa các vùng bảo vệ. Không được teleport về tâm khung thành sau mỗi tình huống.

## 40.3. Shot anticipation

GK phải ước lượng trajectory trước khi biết chính xác kết quả.

Các yếu tố:
• Shooter body orientation.
• Shooting foot.
• Contact preparation.
• Ball position.
• Opponent pressure.
• Available shooting angle.
• Shooter tendencies.
• Ball velocity sau release.

Phải phân biệt:
• Pre-shot anticipation.
• Post-release trajectory estimation.
• Post-deflection trajectory update.

Không cho GK biết chính xác hướng sút trước khi thông tin đó có thể được quan sát.

## 40.4. Save technique selection

| Technique | Điều kiện |
| Set position | Chuẩn bị đối mặt cú sút |
| Standing save | Bóng gần tầm thân |
| Low dive | Bóng đi thấp, lệch ngang |
| High dive | Bóng cao và xa |
| Foot save | Phản xạ gần thân |
| Smother | Bóng thấp, đối mặt attacker |
| Catch | Khả năng bắt bóng an toàn |
| Parry | Không thể bắt an toàn |
| Punch | Bóng bổng và có nguy cơ va chạm |
| One-hand save | Tầm với hoặc hướng bóng đặc biệt |

GK không được chọn CATCH chỉ vì muốn giữ possession. Phải đánh giá tốc độ bóng, độ xoáy, tầm với, áp lực và khả năng kiểm soát sau tiếp xúc.

## 40.5. Save execution feasibility

```typescript
interface SaveFeasibility {
  goalkeeperId: string;

  predictedContactPoint: Vector3;
  predictedContactTime: number;

  reachDistance: number;
  reachableHeight: number;

  movementRequired: Vector2;
  reactionTimeAvailable: number;

  bodySetState: string;
  balanceState: number;

  selectedTechnique: string;
  executionConfidence: number;
}
```

Cần xét cả thời gian phản ứng và thời gian di chuyển. Một GK có thể có tầm với đủ xa nhưng không kịp thực hiện động tác.

## 40.6. GK distribution

Sau khi kiểm soát bóng, GK phải chọn:
• Roll.
• Short throw.
• Long throw.
• Short goal kick.
• Long goal kick.
• Driven kick.
• Lofted kick.
• Quick distribution.
• Delayed distribution.

Quyết định dựa trên pressing, cấu trúc đội, khoảng trống, vị trí receiver, rủi ro mất bóng và tactical instructions.

Không tự động chọn đường chuyền ngắn chỉ vì đội đang chơi possession.

## 40.7. GK recovery

Sau khi dive hoặc parry:
• Đánh giá balance.
• Xác định hướng nằm.
• Tính thời gian đứng dậy.
• Nhận diện rebound threat.
• Quyết định tiếp tục bắt bóng hay recovery.
• Truyền thông tin cho defenders.

GK đang nằm không được thực hiện save thứ hai tức thời nếu chưa có khả năng tiếp xúc vật lý.

## 40.8. Test matrix EP40

• GK-T01: Shot trung tâm.
• GK-T02: Shot sát cột gần.
• GK-T03: Shot sát cột xa.
• GK-T04: Shot thấp.
• GK-T05: Shot cao.
• GK-T06: Shot bị che tầm nhìn.
• GK-T07: Deflected shot.
• GK-T08: Rebound sau parry.
• GK-T09: One-on-one.
• GK-T10: Through-ball và sweeper.
• GK-T11: Near-post cross.
• GK-T12: Far-post cross.
• GK-T13: Aerial crowd.
• GK-T14: Catch vs punch.
• GK-T15: Quick distribution.
• GK-T16: Late-game emergency advance.
• GK-T17: Save khi GK mất thăng bằng.
• GK-T18: Same shot, different goalkeeper attributes.
• GK-T19: Replay determinism.

G1: GK positioning, anticipation, save feasibility, contact và recovery đầy đủ.

G2: GK thực hiện save thông qua cùng contact và ball physics pipeline.

G3: Không có instant save, forced catch, teleport hoặc rebound không có trajectory.
