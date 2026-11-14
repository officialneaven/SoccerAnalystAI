# EP31 — CONTINUOUS COLLISION, PLAYER CONTACT & BALL CONTACT RESOLUTION (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ chín (chứa EP29–EP33, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại"), phần EP31 ngay sau EP30 và trước EP32. Trích bằng browser 2026-11-08 15:57–16:00 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP31 — CONTINUOUS COLLISION, PLAYER CONTACT & BALL CONTACT RESOLUTION" — KHỚP với danh mục. Không có câu nào bị cắt [...]. Lưu ý nguyên văn: mục 31.11 ghi EP31 là "tầng nền cho hệ thống Duel (EP26) và Tackle (EP30)" — ghi đúng như trên trang, chưa đối chiếu lại với danh mục (EP26 là Engineering Implementation Contract, EP30 là Event Scheduler theo danh mục).

---

EP31 — CONTINUOUS COLLISION, PLAYER CONTACT & BALL CONTACT RESOLUTION

EP31 là tầng nền vật lý tiếp xúc của toàn bộ hệ thống: nó quyết định hai thực thể có chạm nhau hay không, chạm ở đâu, chạm khi nào trong tick, và sau va chạm chúng phải tách ra, đổi hướng, đổi tốc độ, hoặc trao quyền kiểm soát bóng như thế nào. Không có EP31, mọi hành vi tranh chấp, tắc bóng, che chắn, đỡ bóng, sút bóng đều là ước lượng rời rạc và dễ xuyên qua nhau, mất bóng vô lý, hoặc dính vào nhau không tách ra được.

EP31 không mô phỏng vật lý mềm, không xử lý va chạm với khung thành, cột dọc, xà ngang, mặt sân, khán đài, và không thay thế trọng tài trong việc quyết định phạm lỗi. EP31 chỉ trả lời một câu hỏi duy nhất, nhưng trả lời chính xác trong mọi tick: hai thực thể đang di chuyển có tiếp xúc không, và nếu có thì hệ thống phải làm gì với tiếp xúc đó.

Các quyết định then chốt của EP31:
1. Va chạm phải được phát hiện liên tục theo thời gian (Continuous), không chỉ kiểm tra tại vị trí cuối tick, để cầu thủ chạy nhanh và bóng bay nhanh không xuyên qua nhau.
2. Mỗi thực thể có một Collision Shape rõ ràng, một vị trí, một vận tốc, và một trạng thái vật lý; mọi tính toán va chạm đều dựa trên các dữ liệu này, không dựa trên animation hay hình ảnh hiển thị.
3. Va chạm cầu thủ – cầu thủ và cầu thủ – bóng được xử lý bằng hai pipeline khác nhau, vì mục tiêu của chúng khác nhau: cầu thủ – cầu thủ là tách ra và tranh chấp, cầu thủ – bóng là kiểm soát, đỡ, phá, sút, hoặc chuyển quyền sở hữu.
4. Mọi tiếp xúc đều phải có thứ tự ưu tiên, điểm tiếp xúc, pháp tuyến tiếp xúc, độ xuyên, và thời điểm tiếp xúc; thiếu bất kỳ trường nào thì tiếp xúc đó không được giải quyết.
5. Không một thực thể nào được phép ở trạng thái chồng lấn sau khi tick kết thúc; nếu còn chồng lấn, hệ thống phải tách chúng ra bằng positional correction trước khi sang tick tiếp theo.

## 31.1. Collision Pipeline

| Giai đoạn | Đầu vào | Đầu ra | Ghi chú |
|---|---|---|---|
| 1 Broad Phase | Danh sách thực thể + vị trí | Danh sách cặp nghi ngờ | Loại bỏ cặp quá xa |
| 2 Narrow Phase | Cặp nghi ngờ + Collision Shape | Cặp thực sự va chạm | Kiểm tra hình học chính xác |
| 3 Continuous Detection | Cặp va chạm + vận tốc | Thời điểm tiếp xúc t_contact | Chống xuyên qua ở tốc độ cao |
| 4 Contact Generation | Cặp va chạm + t_contact | ContactContext | Điểm, pháp tuyến, độ xuyên |
| 5 Contact Response | ContactContext + trạng thái vật lý | Vận tốc mới + vị trí mới | Tách ra, đổi hướng, giảm tốc |
| 6 Ownership Resolution | ContactContext + BallState | BallContactResult | Ai kiểm soát bóng sau tiếp xúc |

Sơ đồ luồng:
[Player A] → Broad Phase → Narrow Phase → Continuous Detection → Contact Generation → Contact Response → [Player A']
[Player B] ↗ (cùng pipeline)
[Ball] → Broad Phase → Narrow Phase → Continuous Detection → Contact Generation → Ownership Resolution → [Ball']

## 31.2. Collision Primitives & Player Collision Shape

Cầu thủ được mô hình hoá bằng một hình trụ đứng (capsule) trong không gian 2D, với bán kính r và chiều cao h. Bóng được mô hình hoá bằng một hình tròn với bán kính r_ball.

- Capsule là hình phù hợp nhất cho cầu thủ vì nó mô tả tốt thân người khi di chuyển, xoay, và tranh chấp; hình tròn quá nhỏ sẽ bỏ qua vai và hông, hình chữ nhật quá cứng sẽ tạo ra va chạm góc không tự nhiên.
- Bóng là hình tròn vì nó lăn và bay theo mọi hướng; không cần phân biệt mặt trước, mặt sau, hay cạnh của bóng.
- Mỗi thực thể có một Collision Shape riêng, không chia sẻ với thực thể khác; khi cầu thủ thay đổi tư thế (ví dụ: xoạc bóng, nhảy lên đánh đầu), Collision Shape cũng thay đổi theo: khi xoạc, capsule nằm ngang và dài hơn; khi nhảy, capsule cao hơn và hẹp hơn.
- Collision Shape không bao gồm tay, chân duỗi ra ngoài thân, hay các phần phụ trợ; chỉ bao gồm phần thân chính có thể va chạm vật lý.

```typescript
interface PlayerCollisionShape {
  shapeType: "CAPSULE" | "CIRCLE";
  radius: number; // r
  height: number; // h, chỉ dùng cho CAPSULE
  center: Vec2;
  orientation: number; // góc xoay, radian
}

interface BallCollisionShape {
  shapeType: "CIRCLE";
  radius: number; // r_ball
  center: Vec2;
}
```

## 31.3. Continuous Collision Detection (CCD)

- Continuous Collision Detection phải kiểm tra toàn bộ quỹ đạo di chuyển trong tick, không chỉ điểm cuối.
- Nếu hai thực thể di chuyển về phía nhau với vận tốc cao, chúng có thể đi xuyên qua nhau trong một tick nếu chỉ kiểm tra tại vị trí cuối.
- CCD sử dụng swept volume: thay vì kiểm tra hình tại một điểm, hệ thống kiểm tra hình quét dọc theo hướng di chuyển.
- Thời điểm tiếp xúc được tính bằng:
t_contact = min{ t | Collision(A(t),B(t))=true }
trong đó A(t), B(t) là vị trí của hai thực thể tại thời điểm t trong tick, t ∈ [0, dt].
- Nếu không tìm được t_contact, hai thực thể không va chạm trong tick này.
- Nếu tìm được t_contact, hệ thống phải xử lý va chạm tại đúng thời điểm đó, sau đó tiếp tục mô phỏng phần thời gian còn lại của tick.

```typescript
interface SweptCollisionQuery {
  entityAId: string;
  entityBId: string;
  startA: Vec2;
  endA: Vec2;
  startB: Vec2;
  endB: Vec2;
  deltaTime: number; // dt
}
```

## 31.4. Broad Phase & Narrow Phase

Broad Phase:
- Mục tiêu là loại bỏ nhanh các cặp thực thể không thể va chạm, để Narrow Phase chỉ phải xử lý một số lượng nhỏ cặp.
- Sử dụng Spatial Grid hoặc Sweep and Prune: chia sân thành các ô lưới, mỗi thực thể chỉ kiểm tra với các thực thể trong cùng ô hoặc ô kề.
- Một cặp chỉ được đưa vào Narrow Phase nếu khoảng cách giữa chúng nhỏ hơn tổng bán kính va chạm cộng với quãng đường di chuyển tối đa trong tick.

Narrow Phase:
- Kiểm tra hình học chính xác giữa hai Collision Shape: capsule-capsule, capsule-circle, circle-circle.
- Trả về true nếu hai hình giao nhau, false nếu không.
- Nếu true, tính toán độ xuyên (penetration depth) và pháp tuyến tiếp xúc (contact normal).

```typescript
interface CollisionPair {
  entityAId: string;
  entityBId: string;
  distance: number;
  isColliding: boolean;
  penetrationDepth: number; // 0 nếu không va chạm
}
```

## 31.5. Contact Geometry & Contact Generation

Khi hai thực thể va chạm, hệ thống phải tạo ra một ContactContext chứa đầy đủ thông tin để giải quyết tiếp xúc:

- Điểm tiếp xúc (contact point): vị trí chính xác nơi hai hình chạm nhau, tính bằng trung bình của hai điểm gần nhất trên mỗi hình.
- Pháp tuyến tiếp xúc (contact normal): vector đơn vị vuông góc với bề mặt tiếp xúc, hướng từ thực thể A sang thực thể B.
- Độ xuyên (penetration depth): khoảng cách hai hình đã chồng lấn lên nhau; nếu bằng 0 thì chỉ chạm nhẹ, nếu lớn hơn 0 thì đã xuyên vào nhau.
- Thời điểm tiếp xúc (t_contact): thời điểm trong tick mà va chạm xảy ra, tính từ CCD.
- Vận tốc tương đối (relative velocity): hiệu vận tốc của hai thực thể tại điểm tiếp xúc, dùng để tính impulse.

```typescript
interface ContactContext {
  entityAId: string;
  entityBId: string;
  contactPoint: Vec2;
  contactNormal: Vec2; // đơn vị, từ A sang B
  penetrationDepth: number;
  timeOfContact: number; // t_contact, trong [0, dt]
  relativeVelocity: Vec2;
}
```

## 31.6. Contact Response

Contact Response quyết định sau va chạm, vận tốc và vị trí của mỗi thực thể thay đổi như thế nào. EP31 sử dụng impulse-based response:

- Impulse được tính từ vận tốc tương đối dọc theo pháp tuyến tiếp xúc, khối lượng của hai thực thể, và hệ số đàn hồi (restitution).
- Công thức impulse:
j = -(1 + e) * v_rel · n / (1/m_A + 1/m_B)
trong đó e là hệ số đàn hồi (0 = va chạm mềm, 1 = va chạm đàn hồi hoàn toàn), v_rel là vận tốc tương đối, n là pháp tuyến tiếp xúc, m_A, m_B là khối lượng của hai thực thể.
- Sau khi tính impulse, vận tốc mới của mỗi thực thể là:
v_A' = v_A - (j / m_A) * n
v_B' = v_B + (j / m_B) * n
- Positional correction: nếu hai thực thể còn chồng lấn sau khi đổi vận tốc, hệ thống phải đẩy chúng ra khỏi nhau dọc theo pháp tuyến, với độ lớn bằng penetration depth, chia theo tỉ lệ khối lượng nghịch đảo.
- Friction: ma sát tiếp tuyến làm giảm vận tốc tương đối dọc theo bề mặt tiếp xúc; hệ số ma sát phụ thuộc vào loại tiếp xúc (ví dụ: vai chạm vai có ma sát cao, bóng chạm chân có ma sát thấp).

## 31.7. Contact Taxonomy — Phân loại tiếp xúc

| Loại tiếp xúc | Thực thể | Mức độ | Kết quả | Mô tả |
|---|---|---|---|---|
| SHOULDER_TO_SHOULDER | Player-Player | Soft | Giữ tốc độ, giảm nhẹ | Tranh chấp song song |
| FRONT_BLOCK | Player-Player | Hard | Dừng hoặc bật ra | Chắn trước mặt |
| REAR_PUSH | Player-Player | Hard | Bật ra + foul risk | Đẩy từ phía sau |
| SIDE_TACKLE | Player-Player | Hard | Ngã hoặc bật ra | Tắc bóng từ bên |
| SLIDE_TACKLE | Player-Player | Hard | Ngã + foul risk | Xoạc bóng |
| BODY_SHIELD | Player-Player | Soft | Giữ vị trí, bóng an toàn | Che chắn bóng |
| BALL_CONTROL | Player-Ball | Soft | Bóng dính vào chân | Khống chế bóng |
| BALL_BLOCK | Player-Ball | Hard | Bóng bật ra | Chặn bóng |
| BALL_DEFLECT | Player-Ball | Soft | Bóng đổi hướng nhẹ | Đỡ bóng nhẹ |

## 31.8. Player–Ball Contact Zones

Vị trí tiếp xúc giữa cầu thủ và bóng quyết định loại hành động có thể xảy ra và độ chính xác của nó:

| Vùng tiếp xúc | Độ cao | Độ kiểm soát | Hành động điển hình |
|---|---|---|---|
| CHEST | Cao | Trung bình | Đỡ bóng, khống chế |
| HEAD | Cao | Thấp | Đánh đầu |
| FOOT_INSTEP | Thấp | Cao | Sút, chuyền |
| FOOT_INSIDE | Thấp | Cao | Chuyền ngắn, khống chế |
| FOOT_OUTSIDE | Thấp | Trung bình | Chuyền má ngoài |
| THIGH | Trung bình | Trung bình | Đỡ bóng đùi |
| SHIN | Thấp | Thấp | Chặn bóng, phá bóng |
| BACK | Cao | Thấp | Đỡ bóng lưng (hiếm) |

- Vùng tiếp xúc được xác định từ vị trí tương đối giữa bóng và cầu thủ tại thời điểm tiếp xúc.
- Mỗi vùng có một hệ số kiểm soát riêng; ví dụ FOOT_INSTEP có hệ số kiểm soát cao khi sút, nhưng thấp khi đỡ bóng bổng.
- Nếu bóng tiếp xúc với nhiều vùng cùng lúc, vùng có độ ưu tiên cao nhất được chọn.
- Vùng tiếp xúc ảnh hưởng trực tiếp đến BallContactOutcome: một pha đỡ ngực khác hoàn toàn một pha sút mu trong.

## 31.9. Contact Ownership & Ball Contact Resolution

Khi cầu thủ tiếp xúc với bóng, hệ thống phải quyết định ai sở hữu bóng sau tiếp xúc, và bóng sẽ đi đâu:

```typescript
type BallContactOutcome =
  | "CONTROLLED" // Cầu thủ kiểm soát bóng
  | "DEFLECTED" // Bóng bật ra, chưa ai kiểm soát
  | "BLOCKED" // Bóng bị chặn, dừng lại hoặc bật ra
  | "SHOT" // Bóng được sút đi
  | "PASSED" // Bóng được chuyền đi
  | "CLEARED" // Bóng được phá lên
  | "LOST" // Cầu thủ mất bóng sau tiếp xúc
```

```typescript
interface BallContactResult {
  ballId: string;
  playerId: string;
  outcome: BallContactOutcome;
  contactZone: string;
  newBallVelocity: Vec2;
  newBallOwnerId: string | null;
  timestamp: number;
}
```

Quy tắc sở hữu:
- Nếu cầu thủ đang kiểm soát bóng và tiếp xúc là CONTROLLED, cầu thủ giữ bóng.
- Nếu cầu thủ đối phương tiếp xúc với bóng và outcome là DEFLECTED hoặc BLOCKED, bóng trở thành tự do (không ai sở hữu) cho đến khi một cầu thủ khác kiểm soát được nó.
- Nếu tiếp xúc là SHOT, PASSED, hoặc CLEARED, bóng rời khỏi chân cầu thủ với vận tốc mới, và quyền sở hữu chuyển sang trạng thái chờ: ai chạm bóng tiếp theo sẽ là chủ sở hữu mới.
- Nếu hai cầu thủ cùng tiếp xúc với bóng trong cùng một tick, cầu thủ có thời điểm tiếp xúc sớm hơn (t_contact nhỏ hơn) được ưu tiên; nếu cùng thời điểm, cầu thủ có độ kiểm soát cao hơn (dựa trên vùng tiếp xúc và chỉ số kỹ thuật) được ưu tiên.

## 31.10. Multi-Body Contact & Contact Islands

Trong bóng đá, va chạm hiếm khi chỉ xảy ra giữa hai thực thể; thường có ba hoặc nhiều cầu thủ cùng tranh chấp một quả bóng trong cùng một tick. EP31 xử lý trường hợp này bằng Contact Islands:

- Một Contact Island là một nhóm các thực thể được nối với nhau bằng các tiếp xúc trong cùng một tick.
- Ví dụ: Cầu thủ A chạm Cầu thủ B, Cầu thủ B chạm Bóng, Bóng chạm Cầu thủ C → A, B, C, và Bóng thuộc cùng một Contact Island.
- Tất cả các tiếp xúc trong cùng một Island phải được giải quyết cùng nhau, trong nhiều vòng lặp (iterations), cho đến khi không còn chồng lấn hoặc đạt số vòng lặp tối đa.
- Thứ tự giải quyết trong Island: tiếp xúc có t_contact sớm nhất được giải quyết trước, sau đó đến các tiếp xúc còn lại.
- Nếu sau số vòng lặp tối đa mà vẫn còn chồng lấn, hệ thống phải tách các thực thể ra bằng positional correction mạnh, và ghi log cảnh báo để phân tích sau.

```typescript
interface ContactIsland {
  islandId: string;
  entityIds: string[];
  contacts: ContactContext[];
  iterationCount: number;
}
```

## 31.11. Collision & Duel Integration

EP31 không đứng độc lập: nó là tầng nền cho hệ thống Duel (EP26) và Tackle (EP30). Bảng dưới đây mô tả cách va chạm tương tác với Duel:

| ID | Hành động A | Hành động B | Kết quả va chạm | Kết quả sở hữu bóng |
|---|---|---|---|---|
| DV01 | TACKLE | BALL_CONTROL | TACKLE thắng → bóng đổi chủ | Bóng đổi chủ, đối phương mất bóng |
| DV02 | TACKLE | BALL_BLOCK | TACKLE thắng → bóng bật ra | Bóng tự do, tranh chấp tiếp |
| DV03 | SHOULDER_CHARGE | BODY_SHIELD | Người che chắn giữ bóng | Không đổi chủ |
| DV04 | SHOULDER_CHARGE | BALL_CONTROL | Người tranh chấp thắng → bóng đổi chủ | Bóng đổi chủ |
| DV05 | SLIDE_TACKLE | BALL_CONTROL | Xoạc trúng bóng → bóng đổi chủ | Bóng đổi chủ |
| DV06 | SLIDE_TACKLE | BALL_CONTROL (trượt) | Xoạc trượt → ngã + foul risk | Phạm lỗi có thể xảy ra |
| DV07 | PRESSURE | BALL_CONTROL | Ép đối phương mất bóng | Bóng đổi chủ hoặc bóng lỗi |
| DV08 | INTERCEPT | BALL_PASS | Cắt bóng thành công | Bóng đổi chủ |
| DV09 | BLOCK | BALL_SHOT | Chặn cú sút | Bóng bật ra, không vào lưới |
| DV10 | SAVE | BALL_SHOT | Thủ môn cứu thua | Bóng bật ra hoặc bắt dính |
| DV11 | HEADER_DUEL | BALL_AIR | Ai thắng không chiến → kiểm soát bóng | Bóng đổi chủ hoặc bóng tự do |
| DV12 | SHIELD | PRESSURE | Che chắn thành công → giữ bóng | Không đổi chủ |

## 31.12. Failure Modes

| ID | Lỗi | Nguyên nhân | Hậu quả | Cách khắc phục |
|---|---|---|---|---|
| F01 | Tunneling | CCD không phát hiện va chạm ở tốc độ cao | Bóng xuyên qua cầu thủ | Tăng số bước kiểm tra CCD, giảm dt |
| F02 | Sticking | Positional correction không đủ | Hai cầu thủ dính vào nhau | Tăng positional correction, thêm separation impulse |
| F03 | Jitter | Impulse quá lớn hoặc lặp lại | Cầu thủ rung lắc liên tục | Giảm restitution, thêm damping |
| F04 | False Positive | Broad Phase quá rộng | Va chạm giả, cầu thủ dừng vô lý | Thu hẹp Broad Phase, kiểm tra Narrow Phase kỹ hơn |
| F05 | False Negative | Narrow Phase bỏ qua va chạm thật | Xuyên qua nhau không phát hiện | Kiểm tra lại Collision Shape, tăng độ chính xác hình học |
| F06 | Ownership Flapping | Hai cầu thủ cùng chạm bóng liên tục | Bóng đổi chủ liên tục trong vài tick | Thêm ownership lock trong 2-3 tick sau khi đổi chủ |
| F07 | Ball Stuck | Bóng kẹt giữa hai cầu thủ | Bóng không di chuyển được | Đẩy bóng ra theo hướng có khoảng trống lớn nhất |
| F08 | Player Stuck | Cầu thủ kẹt giữa hai cầu thủ khác | Cầu thủ không di chuyển được | Đẩy cầu thủ ra theo hướng có khoảng trống lớn nhất |
| F09 | Island Explosion | Contact Island quá lớn | Hiệu năng giảm mạnh | Giới hạn kích thước Island, tách Island lớn thành nhiều Island nhỏ |
| F10 | Contact Order Wrong | Giải quyết tiếp xúc sai thứ tự | Kết quả va chạm không tự nhiên | Sắp xếp tiếp xúc theo t_contact trước khi giải quyết |
| F11 | Restitution Too High | Hệ số đàn hồi quá cao | Bóng nảy quá mạnh sau va chạm | Giảm restitution cho từng loại tiếp xúc |
| F12 | Friction Too Low | Ma sát quá thấp | Cầu thủ trượt qua nhau | Tăng friction cho tiếp xúc Player-Player |
| F13 | CCD Miss at Edge | Va chạm xảy ra đúng tại biên tick | Bỏ qua va chạm | Kiểm tra cả điểm đầu và điểm cuối của tick |
| F14 | Multi-Contact Overload | Quá nhiều tiếp xúc trong một tick | Hiệu năng giảm, kết quả không ổn định | Giới hạn số tiếp xúc mỗi tick, ưu tiên tiếp xúc quan trọng nhất |
| F15 | Shape Mismatch | Collision Shape không khớp với tư thế cầu thủ | Va chạm không chính xác | Cập nhật Collision Shape theo tư thế mỗi tick |

## 31.13. Test Matrix

| ID | Test | Đầu vào | Kỳ vọng | Mức độ |
|---|---|---|---|---|
| T01 | CCD High Speed | Bóng bay 30 m/s về phía cầu thủ | Phát hiện va chạm, không xuyên qua | Critical |
| T02 | CCD Player Sprint | Cầu thủ chạy 10 m/s về phía nhau | Phát hiện va chạm trước khi chồng lấn | Critical |
| T03 | Shoulder Charge | Hai cầu thủ chạy song song, vai chạm vai | Cả hai giữ tốc độ, giảm nhẹ | High |
| T04 | Front Block | Cầu thủ chắn trước mặt đối phương | Đối phương dừng hoặc bật ra | High |
| T05 | Ball Control | Bóng đến chân cầu thủ với tốc độ thấp | Cầu thủ kiểm soát bóng | Critical |
| T06 | Ball Shot | Cầu thủ sút bóng | Bóng bay với vận tốc mới | Critical |
| T07 | Ball Deflect | Bóng chạm ngực cầu thủ | Bóng đổi hướng nhẹ, chưa ai kiểm soát | High |
| T08 | Multi-Body Island | Ba cầu thủ cùng tranh một bóng | Giải quyết Island, không còn chồng lấn | Critical |
| T09 | Ownership Lock | Hai cầu thủ cùng chạm bóng trong 2 tick liên tiếp | Bóng không đổi chủ liên tục | High |
| T10 | Tunneling Prevention | Bóng bay 40 m/s qua cầu thủ | Không xuyên qua, phát hiện va chạm | Critical |
| T11 | Sticking Prevention | Hai cầu thủ va chạm và dính vào nhau | Tách ra sau 1 tick | High |
| T12 | Jitter Prevention | Va chạm lặp lại nhiều lần | Không rung lắc | Medium |
| T13 | Contact Order | Ba tiếp xúc cùng tick, t_contact khác nhau | Giải quyết theo thứ tự t_contact | High |
| T14 | Ball Stuck Recovery | Bóng kẹt giữa hai cầu thủ | Bóng được đẩy ra | High |
| T15 | Performance | 22 cầu thủ + 1 bóng, 60 ticks/giây | Xử lý va chạm < 2ms mỗi tick | Critical |

- Mỗi test phải chạy trong môi trường mô phỏng độc lập, không phụ thuộc vào animation hay render.
- Mỗi test phải kiểm tra cả trường hợp biên: vận tốc bằng 0, vận tốc rất cao, va chạm tại đúng biên của tick, va chạm đồng thời nhiều thực thể.
- Test phải đo thời gian xử lý va chạm trên mỗi tick; nếu vượt quá ngân sách thời gian cho phép, pipeline phải được tối ưu lại.

Ghi chú kiểm thử tự động:
- G1. Chạy toàn bộ test suite sau mỗi thay đổi của EP31, EP32, EP26, EP30.
- G2. Test phải bao phủ cả ba loại va chạm: cầu thủ – cầu thủ, cầu thủ – bóng, và va chạm đồng thời nhiều thực thể.
- G3. Bất kỳ thay đổi nào làm tăng số lượng false positive hoặc false negative trong phát hiện va chạm đều phải được xem là regression và phải sửa trước khi merge.
