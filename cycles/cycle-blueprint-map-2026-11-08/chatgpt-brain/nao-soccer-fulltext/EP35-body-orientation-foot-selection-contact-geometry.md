# EP35 — BODY ORIENTATION, FOOT SELECTION & CONTACT GEOMETRY (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP35 ngay sau EP34 và ngay trước EP36 (đã xác nhận EP36 bắt đầu ngay sau G3 của EP35). Trích bằng browser 2026-11-08 16:50–16:58 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP35 — BODY ORIENTATION, FOOT SELECTION & CONTACT GEOMETRY" — KHỚP với danh mục. Không có chỗ nào bị cắt [...]; đã đối chiếu lại bằng ảnh phóng to từng màn hình.

---

# EP35 — BODY ORIENTATION, FOOT SELECTION & CONTACT GEOMETRY

EP35 xử lý một nguyên nhân rất quan trọng của bóng đá giả: cầu thủ có thể chuyền, sút, khống chế hoặc tackle từ mọi hướng như nhau.

Trong bóng đá thật, cùng một cầu thủ, cùng một khoảng cách đến bóng nhưng khác hướng thân người, chân thuận, vị trí bóng và áp lực sẽ tạo ra hành động rất khác nhau.

EP35 kết nối:
• M07 Body Orientation.
• M08 Gaze.
• B01–B03 Ball Reception và First Touch.
• IB12–IB18 Passing và Shooting.
• EP31 Contact Geometry.
• EP33 Action Execution.
• EP34 Locomotion.

## 35.1. Body orientation model

Không dùng một biến direction để biểu diễn toàn bộ cơ thể.

```typescript
interface PlayerBodyOrientation {
  facingDirection: number;
  torsoDirection: number;
  headDirection: number;

  movementDirection: number;
  gazeDirection: number;

  leftFootPosition: Vector2;
  rightFootPosition: Vector2;

  preferredContactFoot: "LEFT" | "RIGHT";
  activeContactFoot?: "LEFT" | "RIGHT";

  bodyLean: number;
  bodyTwist: number;
}
```

Các hướng có thể chênh lệch góc:
• Đang chạy về trước.
• Thân người hơi xoay ngang.
• Đầu quay nhìn bóng.
• Chân thuận đặt phía trước.
• Chân còn lại giữ thăng bằng.

Đây là điều kiện để mô phỏng scanning, receiving, shielding và passing có tính tự nhiên.

## 35.2. Ball-body relative geometry

Tại thời điểm chuẩn bị nhận bóng, engine phải xác định vị trí tương đối của bóng với cơ thể.

Các vùng:
• Front.
• Front-left.
• Front-right.
• Side-left.
• Side-right.
• Behind-left.
• Behind-right.
• Directly behind.
• Above-body.

Vị trí bóng cần được đánh giá trong hệ tọa độ local của cầu thủ, không chỉ tọa độ sân.

```typescript
interface RelativeBallGeometry {
  distance: number;
  relativeAngle: number;

  ballHeight: number;
  ballVelocityDirection: number;

  bodyZone: string;

  reachableByLeftFoot: boolean;
  reachableByRightFoot: boolean;

  requiredBodyRotation: number;
  requiredMovementAdjustment: Vector2;
}
```

## 35.3. Foot selection engine

Chọn chân tiếp xúc không chỉ dựa trên chân thuận.

Các yếu tố:
1. Chân có thể tiếp cận bóng.
2. Góc tiếp xúc.
3. Hướng hành động mong muốn.
4. Thời gian chuẩn bị.
5. Áp lực đối phương.
6. Trạng thái thăng bằng.
7. Chân đang trụ.
8. Kỹ thuật phù hợp.
9. Chân thuận và kỹ năng chân không thuận.

Ví dụ:
• Bóng ở phía phải nhưng cầu thủ đang chạy nhanh: dùng chân phải có thể thuận tiện hơn.
• Bóng ở phía trái và có đủ thời gian: xoay người để dùng chân thuận có thể tạo đường chuyền tốt hơn.
• Bóng đến quá nhanh: one-touch bằng chân gần bóng có thể là lựa chọn duy nhất.
• Bóng phía sau: có thể phải dùng gót hoặc xoay toàn thân.

```typescript
interface FootSelectionResult {
  selectedFoot: "LEFT" | "RIGHT" | "HEAD" | "BODY";

  contactReachability: number;
  preparationTime: number;

  contactAngle: number;
  balanceCost: number;
  techniqueSuitability: number;

  expectedExecutionQuality: number;
}
```

## 35.4. Contact window

Mỗi hành động có một khoảng thời gian mà contact có thể thực hiện hợp lệ.

Ví dụ:
• Bóng đang đến gần chân.
• Bóng vừa vào vùng tiếp xúc.
• Bóng đang rời khỏi vùng tiếp xúc.

Không được để cầu thủ sút khi bóng đã vượt qua điểm contact hợp lệ mà không có động tác điều chỉnh phù hợp.

Contact window phụ thuộc:
• Ball velocity.
• Ball height.
• Player velocity.
• Foot trajectory.
• Body orientation.
• Action preparation.
• Contact reach.

## 35.5. Body orientation và passing

Một cầu thủ có thể nhìn thấy đồng đội nhưng chưa chắc có thể chuyền chính xác ngay lập tức.

Phải xét:
• Góc thân người.
• Góc chân tiếp xúc.
• Khoảng cách đến bóng.
• Hướng di chuyển.
• Chân thuận.
• Áp lực.
• Thời gian xoay người.
• Đường chuyền cần tạo.

Tách ba trường hợp:
• PASS_WITH_CURRENT_ORIENTATION.
• ROTATE_THEN_PASS.
• ONE_TOUCH_PASS.

Không được luôn ưu tiên xoay về hướng chuyền tốt nhất. Dưới pressing, one-touch pass có thể hợp lý hơn dù chất lượng kỹ thuật thấp hơn.

## 35.6. Body orientation và defending

Defender cần định hướng cơ thể để vừa kiểm soát đối thủ vừa bảo vệ hướng nguy hiểm.

Các trạng thái:
• Face ball carrier.
• Half-open stance.
• Side-on jockey.
• Backpedal.
• Turn and recover.
• Shoulder contact stance.
• Block lane stance.

Ví dụ: defender không nên quay lưng hoàn toàn với bóng khi đối thủ đang có thể chuyền xuyên tuyến. Nhưng nếu vừa bị vượt qua, họ có thể cần quay người và sprint recovery thay vì tiếp tục jockey.

## 35.7. Test matrix EP35

• BO-T01: Nhận bóng quay lưng.
• BO-T02: Nhận bóng khi đang chạy.
• BO-T03: One-touch bằng chân không thuận.
• BO-T04: Xoay người rồi chuyền.
• BO-T05: Sút khi thân người mất cân bằng.
• BO-T06: Bóng đến phía sau cơ thể.
• BO-T07: Bóng đến ở góc hẹp.
• BO-T08: Jockey với body orientation phù hợp.
• BO-T09: Defender chuyển từ jockey sang sprint recovery.
• BO-T10: Tackle với chân tiếp xúc phù hợp.
• BO-T11: Header khi bóng ở nhiều độ cao.
• BO-T12: GK định hướng cơ thể theo shot trajectory.
• BO-T13: Áp lực làm thay đổi lựa chọn chân.
• BO-T14: So sánh cầu thủ thuận chân trái/phải.
• BO-T15: Replay cùng seed.

G1: Body coordinate, foot selection, contact window và orientation contracts đã đầy đủ.

G2: Passing, receiving, defending, shooting và tackling sử dụng cùng nguồn body orientation.

G3: Không có hành động tiếp xúc bất khả thi về hình học; kết quả có tương quan với góc cơ thể và khả năng kỹ thuật.
