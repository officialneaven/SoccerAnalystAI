# EP38 — SHOOTING, FINISHING & REBOUND INTELLIGENCE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP38 ngay sau EP37 và trước EP39. Trích bằng browser 2026-11-08 17:18–17:19 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP38 — SHOOTING, FINISHING & REBOUND INTELLIGENCE" — KHỚP với danh mục. Không có câu nào bị cắt [...].

---

# EP38 — SHOOTING, FINISHING & REBOUND INTELLIGENCE

EP38 mở rộng IB19–IB22, A20–A21, GK01–GK12, EP31 và EP32.

Mục tiêu không phải tạo một hệ thống sút bóng có xác suất ghi bàn. Mục tiêu là mô phỏng toàn bộ quá trình: nhận biết cơ hội, lựa chọn kiểu sút, chuẩn bị cơ thể, tiếp xúc bóng, tạo quỹ đạo, thủ môn phản ứng, bóng bật ra và cầu thủ hai đội tranh bóng tiếp theo.

## 38.1 Shooting architecture diagram

```
SHOT OPPORTUNITY DETECTION
    ↓
SHOT SELECTION
    ↓
PREPARATION
    ↓
BALL CONTACT
    ↓
TRAJECTORY
    ↓
GOALKEEPER INTERACTION
    ↓
OUTCOME RESOLUTION
    ↓
REBOUND PROCESSING
    ↓
SECOND BALL COMPETITION
```

Không có đường tắt nào từ SHOT SELECTION tới GOAL.

## 38.2 Shot opportunity model

Một cầu thủ không sút vì bóng đang ở trước mặt anh ta. Anh ta sút vì một cơ hội hội đủ: góc sút, khoảng cách, vị trí thủ môn, thời gian chuẩn bị, áp lực, loại kỹ thuật khả thi và hướng di chuyển của bóng bật ra nếu sút trượt hoặc bị cản.

Hệ thống không đánh giá cơ hội sút bằng một giá trị "expected goals" duy nhất. Nó lưu cơ hội dưới dạng một mô hình có thể truy vấn, thử lại và giải thích được.

Các điều kiện cốt lõi:

- shootingAngle — góc mở của khung thành nhìn từ vị trí bóng.
- distanceToGoal — khoảng cách tới khung thành.
- goalkeeperPosition và goalkeeperSetState — thủ môn đang ở đâu và đã sẵn sàng chưa.
- shootingLane — các khe trống giữa các hậu vệ và tới khung thành.
- availablePreparationTime — thời gian từ khi nhận bóng tới khi đối thủ áp sát.
- pressureLevel — mức độ áp lực lên cầu thủ sút.
- reboundPotential — xác suất và hướng bóng bật ra.

Interface:

```TypeScript
interface ShotOpportunity {
  shooterId: string;

  ballPosition: Vector3;
  goalPosition: Vector3;

  shootingAngle: number;
  distanceToGoal: number;

  goalkeeperPosition: Vector2;
  goalkeeperSetState: string;

  blockingDefenderIds: string[];
  shootingLane: Vector2[];

  availablePreparationTime: number;
  pressureLevel: number;

  preferredTechnique: string[];

  expectedGoalMouthCoverage: number;
  reboundPotential: number;

  alternativeActions: string[];
}
```

## 38.3 Shot technique selection

Mỗi kiểu sút có điều kiện sử dụng riêng. Hệ thống không chọn kiểu sút vì nó mạnh nhất, mà vì nó phù hợp nhất với tình huống.

| Kiểu sút | Điều kiện sử dụng |
|---|---|
| Placed shot | Có thời gian và góc sút phù hợp |
| Driven shot | Cần lực và thời gian bay ngắn |
| Low shot | Khe thấp hoặc thủ môn có tư thế phù hợp |
| Chip | Thủ môn lao lên hoặc mất vị trí |
| Curled shot | Có góc tạo đường cong |
| First-time shot | Không đủ thời gian khống chế |
| Volley | Bóng ở trên không |
| Half-volley | Bóng vừa nảy |
| Header | Bóng trong vùng tiếp xúc đầu |
| Toe poke | Tình huống rất gấp |
| Emergency shot | Cửa sổ sút sắp đóng |

Khi một kỹ thuật không thể thực hiện được, hệ thống không tạo ra nó một cách giả tạo. Nó chuyển sang kỹ thuật khả thi gần nhất hoặc từ bỏ cú sút và chọn hành động khác.

## 38.4 Shot execution

Cú sút được tính toán qua sáu giai đoạn, mỗi giai đoạn đều có thể thất bại:

1. Preparation — chân trụ, hướng cơ thể, vị trí chân sút và thời điểm vung chân.
2. Ball contact — điểm tiếp xúc trên bóng, hướng lực, lực và độ xoáy.
3. Trajectory generation — quỹ đạo bóng sau khi rời chân.
4. Goalkeeper interaction — thủ môn phán đoán hướng bóng và phản ứng.
5. Target arrival — bóng tới khung thành, bị chặn, ra ngoài hoặc vào lưới.
6. Rebound generation — nếu bóng không vào lưới, nó bật ra như thế nào.

Không có giai đoạn nào được bỏ qua vì kết quả cuối cùng đã được quyết định trước. Quỹ đạo phải được tính toán trước khi biết bóng có vào lưới hay không.

## 38.5 Shot outcome taxonomy

Kết quả của cú sút không chỉ là ghi bàn hoặc không ghi bàn. Mỗi kết quả đều có ý nghĩa chiến thuật riêng:

- Goal — bóng vào lưới.
- Saved — thủ môn cản phá thành công.
- Blocked — hậu vệ chặn bóng trước khi tới khung thành.
- Off target — bóng đi ra ngoài hoặc lên trên.
- Hit woodwork — bóng chạm cột hoặc xà.
- Deflected goal — bóng đổi hướng sau khi chạm cầu thủ và đi vào lưới.
- Deflected out — bóng đổi hướng và ra ngoài.
- Rebound — bóng bật ra và vẫn trong cuộc.
- Loose ball — bóng bật ra và không ai kiểm soát ngay lập tức.

Mỗi kết quả đều được lưu dưới dạng một sự kiện có thể truy vấn, không chỉ là một chuỗi văn bản.

## 38.6 Rebound Intelligence

Bóng bật ra không phải là một sự kiện ngẫu nhiên. Nó là hệ quả của cú sút, vị trí thủ môn và vật lý va chạm. Một cú sút bị cản phá có thể tạo ra cơ hội tốt hơn cú sút ban đầu, nếu cầu thủ tấn công đã sẵn sàng cho bóng bật ra.

Hệ thống theo dõi bóng bật ra ngay khi cú sút được thực hiện, không đợi tới khi bóng bật ra mới tính toán.

```TypeScript
interface ReboundContext {
  shotId: string;

  reboundOrigin: Vector3;
  reboundVelocity: Vector3;

  expectedLandingPosition: Vector3;
  landingTime: number;

  nearestAttackerId: string | null;
  nearestDefenderId: string | null;

  attackerReadiness: number;
  defenderReadiness: number;

  secondBallWinner: string | null;
}
```

Các yếu tố ảnh hưởng tới bóng bật ra:

- Vị trí bóng bật ra
- Vận tốc bóng bật ra
- Hướng bóng bật ra
- Cầu thủ nào gần bóng nhất
- Ai đang di chuyển về phía bóng
- Ai đã sẵn sàng cho bóng bật ra

Một tiền đạo giỏi không chỉ sút tốt. Anh ta di chuyển tới vị trí có khả năng nhận bóng bật ra cao nhất, ngay cả khi cú sút của đồng đội chưa được thực hiện.

## 38.7 Shot selection failure modes

| Mã | Lỗi | Biểu hiện | Nguyên nhân hệ thống |
|---|---|---|---|
| EP38-F01 | Sút khi không có góc | Bóng đi ra ngoài hoặc bị chặn | shootingAngle không được kiểm tra trước khi sút |
| EP38-F02 | Sút khi thủ môn đã sẵn sàng | Bóng bị bắt gọn | goalkeeperSetState bị bỏ qua |
| EP38-F03 | Chọn sai kỹ thuật | Cú sút không phù hợp với tình huống | Kỹ thuật được chọn theo sức mạnh, không theo điều kiện |
| EP38-F04 | Sút quá sớm | Không có thời gian chuẩn bị | availablePreparationTime bị đánh giá sai |
| EP38-F05 | Sút quá muộn | Cửa sổ sút đã đóng | Thời gian phản ứng quá chậm |
| EP38-F06 | Bỏ qua khe sút tốt hơn | Sút vào vị trí thủ môn đang đứng | shootingLane không được phân tích |
| EP38-F07 | Không tính tới bóng bật ra | Mất cơ hội ghi bàn từ bóng bật ra | reboundPotential không được tính toán |
| EP38-F08 | Sút khi có đường chuyền tốt hơn | Mất cơ hội ghi bàn rõ ràng hơn | alternativeActions không được đánh giá |
| EP38-F09 | Sút khi bị áp lực cao | Cú sút thiếu chính xác | pressureLevel bị đánh giá thấp |
| EP38-F10 | Không di chuyển sau khi sút | Mất bóng bật ra | Cầu thủ sút không tham gia tranh bóng tiếp theo |
| EP38-F11 | Sút khi bóng chưa được kiểm soát | Cú sút thiếu ổn định | Ball control không được xác nhận trước khi sút |
| EP38-F12 | Sút từ khoảng cách không phù hợp | Bóng không tới khung thành hoặc quá yếu | distanceToGoal không được kiểm tra |

## 38.8 Test matrix

- EP38 S-T01 — Sút từ góc hẹp với thủ môn đã sẵn sàng.
- EP38 S-T02 — Sút từ góc rộng với thủ môn chưa sẵn sàng.
- EP38 S-T03 — Sút khi có hậu vệ chặn giữa bóng và khung thành.
- EP38 S-T04 — Sút khi không có khe sút nào.
- EP38 S-T05 — Chọn placed shot khi có thời gian và góc sút phù hợp.
- EP38 S-T06 — Chọn driven shot khi cần lực và thời gian bay ngắn.
- EP38 S-T07 — Chọn chip khi thủ môn lao lên.
- EP38 S-T08 — Chọn first-time shot khi không có thời gian khống chế.
- EP38 S-T09 — Chọn volley khi bóng ở trên không.
- EP38 S-T10 — Chọn header khi bóng trong vùng tiếp xúc đầu.
- EP38 S-T11 — Sút bị thủ môn cản phá và tạo ra bóng bật ra.
- EP38 S-T12 — Sút chạm cột và bật ra.
- EP38 S-T13 — Sút bị hậu vệ chặn.
- EP38 S-T14 — Sút đổi hướng sau khi chạm cầu thủ.
- EP38 S-T15 — Bóng bật ra tới vị trí tiền đạo đã di chuyển trước.
- EP38 S-T16 — Bóng bật ra tới vị trí hậu vệ đã sẵn sàng.
- EP38 S-T17 — Cầu thủ sút di chuyển sau khi sút để tranh bóng bật ra.
- EP38 S-T18 — Cầu thủ sút đứng yên sau khi sút và mất bóng bật ra.
- EP38 S-T19 — Sút khi có đường chuyền tốt hơn.
- EP38 S-T20 — Sút khi không có cơ hội nào và mất bóng.

Kiểm tra theo nhóm:

- G1 — Shot opportunity detection: S-T01, S-T02, S-T03, S-T04.
- G2 — Shot technique selection: S-T05, S-T06, S-T07, S-T08, S-T09, S-T10.
- G3 — Rebound intelligence: S-T11, S-T12, S-T15, S-T16, S-T17, S-T18.
