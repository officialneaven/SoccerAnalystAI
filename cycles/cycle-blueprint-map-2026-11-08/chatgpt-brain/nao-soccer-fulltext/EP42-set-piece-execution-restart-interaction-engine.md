# EP42 — SET-PIECE EXECUTION & RESTART INTERACTION ENGINE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP42 ngay sau EP41 và ngay trước EP43. Trích bằng browser 2026-11-08 17:39–17:52 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP42 — SET-PIECE EXECUTION & RESTART INTERACTION ENGINE" — KHỚP với danh mục. Không có câu nào bị cắt [...]: các mục 42.1–42.10, bảng 42.2, bảng EP42-F01–F10 và danh sách SP-T01–SP-T20 đã được xác minh bằng ảnh chụp đã lưu + truy vấn theo từng mục; các dòng bị biểu ngữ "Cửa sổ ngữ cảnh đã đầy" che tạm thời đều đã được đọc lại ở màn hình cuộn tiếp theo. Sơ đồ 42.1: các đường nối nét đứt rẽ nhánh sau FIRST CONTACT ghi lại theo đúng dạng hiển thị trên trang.

---

# EP42 — SET-PIECE EXECUTION & RESTART INTERACTION ENGINE

EP42 mở rộng EP09 và C01–C34. Set piece không được mô phỏng như một tình huống cố định gồm cầu thủ đứng đúng vị trí rồi bóng tự động bay đến điểm định sẵn.

Một quả phạt góc, đá phạt, ném biên hay phát bóng lên đều phải có:

• Tactical setup.
• Player assignments.
• Movement coordination.
• Opponent response.
• Ball delivery.
• Contact and duel resolution.
• Second-ball reaction.
• Transition after the outcome.

## 42.1. Set-piece state machine

```
RESTART_AWARDED
  |
  v
SETUP PHASE
  |
  v
PLAYER ASSIGNMENT
  |
  v
OPPONENT ORGANIZATION
  |
  v
RUN / MOVEMENT PREPARATION
  |
  v
DELIVERY EXECUTION
  |
  v
BALL FLIGHT
  |
  v
FIRST CONTACT
  |
  v
+---+---+---+
|   |   |
v   v   v
SHOT   CLEARANCE   DEFLECTION
|   |   |
+---+---+---+
  |
  v
SECOND BALL
  |
  v
POSSESSION / TRANSITION
```

Không được bỏ qua setup và opponent organization chỉ để tiết kiệm simulation time. Có thể dùng các trạng thái setup đã tính trước, nhưng phải lưu đầy đủ assignment và movement context.

## 42.2. Set-piece types

| Type | Các interaction chính |
| Corner | Near/far post, central targets, screens, runs |
| Free kick direct | Wall, GK positioning, shot trajectory |
| Free kick indirect | Delivery, decoy, aerial duel |
| Throw-in | Support, marking, quick restart |
| Goal kick | Build-up, long distribution, aerial contest |
| Penalty | GK anticipation, shooter execution, rebound |
| Kick-off | Initial formation, possession structure |

## 42.3. Corner attack intelligence

Cầu thủ tấn công có thể nhận các assignment:

• Near-post run.
• Far-post run.
• Central attack.
• Edge-of-box position.
• Short-corner option.
• Screen/block movement.
• Rebound coverage.
• Rest defence.

Các assignment phải tạo ra movement intent thực tế. Không được teleport cầu thủ đến điểm đánh đầu.

```typescript
interface CornerAttackAssignment {
  playerId: string;
  role:
    | "NEAR_POST_RUNNER"
    | "FAR_POST_RUNNER"
    | "CENTRAL_ATTACKER"
    | "EDGE_COVER"
    | "SHORT_OPTION"
    | "SCREEN"
    | "REBOUND_SUPPORT"
    | "REST_DEFENCE";
  targetZone: string;
  movementTrigger: string;
  timingWindow: [number, number];
  preferredContactType?: string;
  fallbackAction?: string;
}
```

## 42.4. Corner defence

Phòng ngự phạt góc phải hỗ trợ nhiều cơ chế:

• Zonal marking.
• Man marking.
• Hybrid marking.
• Near-post protection.
• Far-post protection.
• Goalkeeper claim zone.
• Edge-of-box protection.
• Clearance responsibility.
• Second-ball recovery.

Không để hai hậu vệ cùng nhận một trách nhiệm khiến khu vực khác bị bỏ trống.

Cần kết nối D23 Adaptive Marking, D25 Doubling-up Defence, D27 Near-post Corner Defence và D28 Defensive Header Intelligence.

## 42.5. Delivery intelligence

Người đá phạt góc cần chọn:

• Inswinging.
• Outswinging.
• Driven delivery.
• Lofted delivery.
• Short corner.
• Low cutback.
• Near-post delivery.
• Far-post delivery.
• Central delivery.

Lựa chọn dựa trên:

• Attacking assignments.
• Defender positions.
• GK position.
• Delivery foot.
• Ball placement.
• Weather/surface configuration.
• Opponent defensive strategy.

Điểm đến dự kiến không phải kết quả bắt buộc. Ball Physics và contact mới xác định quỹ đạo và kết quả.

## 42.6. Free-kick intelligence

Tình huống đá phạt trực tiếp cần:

• Shot vs cross vs short pass.
• Wall positioning.
• GK wall visibility.
• Shooter body orientation.
• Ball placement.
• Curvature and trajectory.
• Defensive player positioning.
• Rebound and second-ball setup.

Đá phạt gián tiếp cần thêm decoy runs, blocker movement và timing coordination.

## 42.7. Throw-in intelligence

Ném biên không phải một đường chuyền miễn phí.

Cần:

• Short support.
• Forward option.
• Backward reset.
• Long throw.
• Marking pressure.
• Touchline trapping.
• Second-ball preparation.

Một cầu thủ có thể nhận bóng nhưng bị khóa ngay ở đường biên. Receiver prediction và passing intelligence từ EP37 phải được tái sử dụng.

## 42.8. Penalty interaction

Penalty gồm hai agent chính:

• Shooter.
• Goalkeeper.

Hai bên có perception, tendency, decision và action execution riêng.

Không cho GK biết chính xác hướng sút trước khi có đủ thông tin. Không cho shooter tự động ghi bàn theo chỉ số penalty.

Phải hỗ trợ:

• Shooter run-up.
• GK set position.
• Shot direction.
• Shot height.
• Timing.
• GK anticipation.
• Save contact.
• Rebound.
• Rule enforcement.

## 42.9. Failure modes EP42

| ID | Failure | Hậu quả |
| EP42-F01 | Static set-piece formation | Cầu thủ đứng im |
| EP42-F02 | Assignment conflict | Nhiều cầu thủ cùng chiếm vùng |
| EP42-F03 | Unrealistic target arrival | Cầu thủ đến vị trí bằng teleport |
| EP42-F04 | Opponent blind response | Đối thủ không phản ứng |
| EP42-F05 | Fixed delivery outcome | Bóng luôn đến đúng target |
| EP42-F06 | No second-ball reaction | Cầu thủ đứng nhìn bóng bật ra |
| EP42-F07 | Duplicate marking | Khu vực khác bị bỏ trống |
| EP42-F08 | GK ignores traffic | Thủ môn bỏ qua vật cản |
| EP42-F09 | Invalid restart state | Bóng được chơi khi chưa hợp lệ |
| EP42-F10 | No transition after clearance | Đội không chuyển sang trạng thái tiếp theo |

## 42.10. Test matrix EP42

• SP-T01: Near-post corner.
• SP-T02: Far-post corner.
• SP-T03: Central corner.
• SP-T04: Short corner.
• SP-T05: Zonal defending.
• SP-T06: Man marking.
• SP-T07: Hybrid marking.
• SP-T08: Goalkeeper claim.
• SP-T09: Corner clearance.
• SP-T10: Second-ball attack.
• SP-T11: Direct free kick.
• SP-T12: Indirect free kick.
• SP-T13: Free-kick wall.
• SP-T14: Short throw-in.
• SP-T15: Long throw-in.
• SP-T16: Goal kick under high press.
• SP-T17: Penalty save.
• SP-T18: Penalty rebound.
• SP-T19: Restart interruption.
• SP-T20: Same set piece against different opponent strategies.

G1: Setup, assignment, delivery, opponent response và restart contracts đầy đủ.

G2: Mọi set piece đi qua cùng player, ball, contact, rules và event systems.

G3: Không có tình huống set piece scripted outcome hoặc formation teleport.
