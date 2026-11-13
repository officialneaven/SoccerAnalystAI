# EP04 — Wing Attack & Defensive Overload (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP04 ngay sau EP03 và trước EP05. Trích bằng browser 2026-11-08 13:32–13:38 +07.
- Ghi chú: **4 chỗ bị khung xem cắt ngắn đã lấy bù hết 20:39 +07 (8/8 cùng EP12):** (1) câu "Mục tiêu" đầy đủ tới defensive cover; (2) câu về các module WI ở cuối mục 3 đầy đủ; (3) khối mã interface DeliveryOpportunity đầy đủ; (4) câu về Cross đầy đủ. File này hiện không còn [...] nào trong nội dung. Mục 2 có 3 hình minh họa (tiêu đề: "Football/Soccer: Combination in wide areas (Tactical: Combination play, Beginner)", "Tactical Analysis: Inverted Fullbacks - Breaking The Lines", "Pressing Traps – Sideline Trap Game – Coach Notes") — chỉ ghi tên, không phải văn bản EP04.

---

## EP04 — Wing Attack & Defensive Overload

Mục tiêu: Mô phỏng toàn bộ cuộc đấu ở hành lang biên: 1v1, 2v1, 2v2, overlap, underlap, pressing trap, crossing, cutback, far-post occupation và defensive cover.

### 1. Scenario configuration

| Thành phần | Team A | Team B |
|---|---|---|
| Formation | 4-3-3 | 4-4-2 |
| Tấn công | Wide overload | Wide-side defence |
| Phương án | Overlap, underlap, 1v1, switch | Press, contain, double team |
| Box attack | Near/far/central targets | Zone protection |
| Transition | Counterpress | Counterattack |

### 2. Các cấu hình đấu biên

[Trong khung xem, dưới tiêu đề mục 2 có 3 hình minh họa, với tiêu đề: "Football/Soccer: Combination in wide areas (Tactical: Combination play, Beginner)", "Tactical Analysis: Inverted Fullbacks - Breaking The Lines", "Pressing Traps – Sideline Trap Game – Coach Notes".]

| Situation | Attacking objective | Defensive response |
|---|---|---|
| 1v1 | Beat defender hoặc tạo góc chuyền | Jockey, contain, tackle |
| 2v1 | Buộc defender chọn người | Delay, contain, midfielder cover |
| 2v2 | Tạo lợi thế bằng timing và rotation | Handover, pressing coordination |
| 3v2 | Overload và mở lane | Double team hoặc protect central |
| 2v3 | Reset hoặc switch | Pressing trap, lane closure |
| Winger isolated | Tạo đột phá cá nhân | Force outside/inside theo tactical plan |
| Overlap | Tạo outside passing option | Fullback/midfielder handover |
| Underlap | Khai thác inside channel | CB/CM cover và tracking |

### 3. Những tương tác bắt buộc

**Attacking side**
- Winger đánh giá khoảng cách, góc tiếp cận, tốc độ và hướng cơ thể của defender.
- Fullback quyết định overlap, underlap, support hoặc hold.
- CM đánh giá có nên tạo overload hay giữ central balance.
- ST pin CB hoặc chạy vào near-post/far-post.
- Winger phía xa giữ width hoặc bó vào theo bóng.
- CDM bảo vệ counterattack lane.

**Defending side**
- Fullback chọn jockey, contain, press hoặc tackle.
- Wide midfielder đánh giá có nên double team.
- CM bảo vệ half-space và cutback lane.
- CB dịch chuyển theo ball threat nhưng không bỏ central zone vô điều kiện.
- Far-side fullback giữ khoảng cách với CB.
- GK điều chỉnh vị trí theo cross/shoot threat.

New module: Wide-side Interaction Controller
- WI01 Wide Duel Context
- WI02 Overlap Timing
- WI03 Underlap Timing
- WI04 Wide Overload Evaluation
- WI05 Double-team Coordination
- WI06 Touchline Constraint
- WI07 Cross Window Evaluation
- WI08 Cutback Window Evaluation
- WI09 Defensive Handover
- WI10 Far-side Box Coordination

Các module này cung cấp context và intent; không tự điều khiển chuyển động hoặc ghi trực tiếp vị trí.

### 4. Cross and cutback decision

Không cho phép quy tắc đơn giản kiểu "đến sát biên ngang thì tạt".

Mỗi phương án phải đánh giá:

TypeScript
```
```typescript
interface DeliveryOpportunity {
  ballCarrierId: string;
  deliveryType: "CROSS" | "CUTBACK" | "LOW_CROSS" | "PULLBACK";
  targetZones: string[];

  receiverCandidates: Array<{
    playerId: string;
    arrivalTime: number;
    defenderDistance: number;
    separationQuality: number;
    expectedContactType: string;
  }>;

  blockingDefenders: string[];
  goalkeeperPosition: Vector2;
  laneAccessibility: number;
  ballDeliveryDifficulty: number;
  secondBallSupport: string[];

  turnoverRisk: number;
  counterattackExposure: number;
}
```
```

Cross vào một khu vực có thể hợp lệ ngay cả khi không có receiver chắc chắn, ví dụ tạo cơ hội tranh chấp bóng hai. Nhưng engine phải đánh giá đó là một quyết định có chủ đích, không phải chuyền lỗi được ngụy trang thành tạt bóng.

### 5. EP04 — Failure modes and tests

| ID | Failure | Test |
|---|---|---|
| EP04-F01 | Defender attacks ball too early | 1v1 body feint |
| F02 | Defender never commits | Attacker repeatedly isolates defender |
| F03 | Double team leaves central lane open | 2v1 + central runner |
| F04 | Overlap collides with winger | Overlap timing |
| F05 | Underlap enters occupied space | Underlap + half-space occupancy |
| F06 | Fullback ignores winger | Winger receives near touchline |
| F07 | CB abandons central box | Cross from wide zone |
| F08 | Far-side defender ball-watches | Switch + far-post run |
| F09 | Automatic crossing | Empty box / blocked lane |
| F10 | Cutback without support | Ball reaches byline |
| F11 | No second-ball reaction | Blocked cross or clearance |
| F12 | Counterpress ignores rest defence | Turnover after overlap |
