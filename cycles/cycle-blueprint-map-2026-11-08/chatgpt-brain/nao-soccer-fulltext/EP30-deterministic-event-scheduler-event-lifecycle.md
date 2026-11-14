# EP30 — DETERMINISTIC EVENT SCHEDULER & EVENT LIFECYCLE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ chín (chứa EP29–EP33, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại"), phần EP30 ngay sau EP29 và trước EP31. Trích bằng browser 2026-11-08 15:48–15:57 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP30 — DETERMINISTIC EVENT SCHEDULER & EVENT LIFECYCLE" — KHỚP với danh mục. Các dòng từng bị khung "Cửa sổ ngữ cảnh đã đầy" che khuất đã được đọc lại bằng cách cuộn chồng lấn, không còn chỗ nào phải đánh [...].

---

# EP30 — DETERMINISTIC EVENT SCHEDULER & EVENT LIFECYCLE

EP29 đã xác định cách một tick được thực thi. EP30 khóa phần còn thiếu: event được tạo ở đâu, tồn tại bao lâu, ai được nhận, khi nào được xử lý, khi nào hết hiệu lực và làm sao bảo đảm không mất hoặc xử lý trùng event.

Đây là nền tảng để 22 cầu thủ phản ứng đồng bộ mà không biến engine thành hệ thống event hỗn loạn.

## 30.1. Phân loại event

Không được coi mọi event là một loại message giống nhau. Cần chia thành sáu nhóm theo ý nghĩa và vòng đời.

| Nhóm | Prefix | Ví dụ |
|---|---|---|
| World events | WE | Ball released, possession changed |
| Interaction events | IE | Player beaten, duel started, contact |
| Tactical events | TE | Pressing trigger, role changed |
| Perception events | PE | Threat detected, passing lane observed |
| Rule events | RE | Foul, offside, ball out, goal |
| System events | SE | Tick committed, transaction aborted |

Mỗi event phải có một nguồn phát có thẩm quyền. Ví dụ:

- possession_changed: Possession Resolver.
- player_collision: Contact/Physics Resolver.
- offside_detected: Rules Engine.
- role_changed: Tactical State Controller.
- threat_detected: Perception/Threat Evaluator.
- tick_committed: World State Committer.

Module khác có thể tiêu thụ event nhưng không được tự phát event thay mặt owner.

## 30.2. Event lifecycle

1 PROPOSED
Một module đề xuất event dựa trên quan sát hoặc kết quả xử lý.

2 VALIDATED
Kiểm tra schema, nguồn phát, state version, precondition và event identity.

3 COMMITTED
Event được xác nhận bởi transaction đã commit.

4 PUBLISHED
Event được đưa vào event stream chính thức.

5 SCHEDULED
Scheduler xác định thời điểm và nhóm subscriber cần nhận.

6 DELIVERED
Event được chuyển đến subscriber tương ứng.

7 ACKNOWLEDGED
Subscriber xác nhận đã nhận và xử lý event.

8 RESOLVED / EXPIRED / SUPERSEDED
Event hoàn tất, hết hạn hoặc bị một event mới hơn thay thế theo quy tắc.

Điểm quan trọng: PUBLISHED không đồng nghĩa với RESOLVED. Một event có thể được nhiều subsystem tiêu thụ và mỗi subscriber có trạng thái xử lý riêng.

Ví dụ possession_changed có thể đồng thời kích hoạt:

- Team vừa mất bóng: counterpress và defensive recovery.
- Team vừa giành bóng: counterattack và secure possession.
- Các cầu thủ gần bóng: phản ứng cục bộ.
- Tactical State Controller: chuyển phase.
- Match Analytics: mở possession sequence mới.
- Replay Recorder: ghi causal event.

Một subscriber xử lý xong không được khiến event bị xóa trước khi các subscriber còn lại nhận được.

## 30.3. Canonical Event Schema

```typescript
type EventStatus =
  | "PROPOSED"
  | "VALIDATED"
  | "COMMITTED"
  | "PUBLISHED"
  | "SCHEDULED"
  | "DELIVERED"
  | "ACKNOWLEDGED"
  | "RESOLVED"
  | "EXPIRED"
  | "SUPERSEDED"
  | "REJECTED";

type EventPriority =
  | "CRITICAL"
  | "HIGH"
  | "NORMAL"
  | "LOW";

interface MatchEvent {
  eventId: string;
  matchId: string;

  eventType: string;
  eventVersion: number;
  schemaVersion: number;

  sourceModule: string;
  sourceEntityId?: string;

  createdAtTick: number;
  committedAtTick?: number;
  scheduledForTick?: number;

  sourceStateVersion: number;
  committedStateVersion?: number;

  priority: EventPriority;
  status: EventStatus;

  primaryEntityIds: string[];
  relatedEntityIds: string[];
  position?: Vector2;
  regionId?: string;

  causalParentIds: string[];
  correlationId: string;
  payload: Record<string, unknown>;

  expiresAtTick?: number;
  supersedesEventId?: string;
}
```

Các trường không được bỏ qua:

- eventId: định danh duy nhất trong một match.
- sourceStateVersion: event được tạo dựa trên state nào.
- committedStateVersion: state nào đã xác nhận event.
- causalParentIds: nguyên nhân trực tiếp dẫn đến event.
- correlationId: nhóm các event thuộc cùng một interaction.
- scheduledForTick: tick dự kiến xử lý.
- expiresAtTick: giới hạn hiệu lực nếu event có thời hạn.

Không dùng timestamp thực của máy chạy simulation làm nguồn quyết định logic. Thời gian mô phỏng phải dựa trên tick và simulation clock.

## 30.4. Event time semantics

Cần phân biệt bốn mốc thời gian:

| Mốc | Ý nghĩa |
|---|---|
| createdAtTick | Tick phát hiện hoặc đề xuất event |
| committedAtTick | Tick event được xác nhận |
| scheduledForTick | Tick event được đưa vào lịch xử lý |
| processedAtTick | Tick subscriber thực sự xử lý |

Ví dụ:

- Tick 100: bóng bị hậu vệ chạm và đổi hướng.
- Tick 100: Physics Resolver tạo ball_deflected.
- Tick 100: Contact Resolution xác nhận kết quả.
- Cuối tick 100: World State commit.
- Tick 101: cầu thủ liên quan nhận event và đánh giá lại đường bóng.

Không được ghi event tại tick 100 rồi để cầu thủ đọc một vị trí bóng chưa commit.

Hai loại event scheduling

A. Boundary events
Được xử lý tại đầu tick tiếp theo hoặc tại boundary được quy định.
Ví dụ: possession changed, player beaten, tactical instruction changed.

B. In-transaction events
Được tạo và tiêu thụ bởi các stage phía sau trong cùng transaction khi dependency cho phép.
Ví dụ: Physics xác định contact xảy ra → Contact Resolver xử lý → Rules Engine kiểm tra foul.
In-transaction event không được quay ngược lại kích hoạt một stage đã hoàn thành trong cùng tick.
Nếu cần phản ứng từ stage trước, phải schedule sang tick sau.

## 30.5. Event dependency graph

Một event có thể kích hoạt nhiều event tiếp theo. Nhưng dependency phải được khai báo rõ.

Ví dụ chuỗi chuyền bóng:

```
PASS_INTENT_COMMITTED
|
v
BALL_RELEASED
|
v
BALL_FLIGHT_UPDATED
|
v
+----------------+
|                |
v                v
RECEIVER_TRACKING    DEFENDER_INTERCEPTION_CHECK
|                |
v                v
RECEPTION_WINDOW     INTERCEPTION_CONTACT
|                |
v                v
BALL_RECEIVED        POSSESSION_CHANGED
|                |
v                v
FIRST_TOUCH          TRANSITION_TRIGGER
```

Một nhánh có thể kết thúc, nhánh khác vẫn tiếp tục. Không giả định event chain luôn chạy tuyến tính.

```typescript
interface EventDependency {
  parentEventId: string;
  childEventType: string;

  condition: string;
  requiredStateVersion?: number;

  executionBoundary:
    | "SAME_TRANSACTION"
    | "NEXT_TICK"
    | "NEXT_VALID_BOUNDARY";

  invalidatedBy: string[];
  maxOccurrences?: number;
}
```

maxOccurrences là giới hạn chống vòng lặp cho những dependency vẫn có thể lặp. Nó không thay thế việc sửa nguyên nhân tạo vòng lặp.

## 30.6. Subscription và routing

Không broadcast mọi event đến cả 22 cầu thủ.

Scheduler định tuyến dựa trên:

1. Entity liên quan.
2. Spatial region.
3. Tactical responsibility.
4. Interaction dependency.
5. Team/unit membership.
6. Threat relevance.
7. Event priority.

Ví dụ khi bóng bị mất:

- Cầu thủ vừa mất bóng: nhận event trực tiếp.
- Các cầu thủ trong vùng counterpress: nhận theo spatial và tactical relevance.
- Hậu vệ cuối cùng: nhận threat event nếu cấu trúc phòng ngự bị đe dọa, dù ở xa bóng.
- Các cầu thủ không liên quan: không cần đánh giá lại toàn bộ candidate actions.

```typescript
interface EventSubscription {
  subscriberId: string;
  eventTypes: string[];

  entityFilter?: string[];
  regionFilter?: string[];

  tacticalFilter?: string[];
  priorityThreshold?: EventPriority;

  deliveryMode:
    | "DIRECT"
    | "SPATIAL"
    | "TACTICAL"
    | "DEPENDENCY";

  enabled: boolean;
}
```

Spatial routing chỉ là một phương thức lọc. Nó không được loại bỏ các subscriber có trách nhiệm chiến thuật ở xa vùng bóng.

## 30.7. Event deduplication và idempotency

Mỗi subscriber phải xử lý event theo cơ chế idempotent.

Ví dụ possession_changed được gửi lại do retry hoặc replay. Một subscriber không được:

- Kích hoạt counterpress hai lần.
- Reset tactical state hai lần.
- Tạo hai possession sequence.
- Hủy cùng một intent hai lần rồi tạo hai intent thay thế.

```typescript
interface EventDeliveryRecord {
  eventId: string;
  subscriberId: string;
  deliveryAttempt: number;

  status:
    | "PENDING"
    | "DELIVERED"
    | "ACKNOWLEDGED"
    | "FAILED";

  processedAtTick?: number;
  resultReference?: string;
}
```

Idempotency key:

```typescript
const idempotencyKey =
  `${eventId}:${subscriberId}`;
```

Đối với event có tác động lên world state, idempotency phải được bảo đảm ở cấp transaction, không chỉ bằng cache trong RAM.

## 30.8. Event expiration và supersession

Không phải event nào cũng tồn tại vĩnh viễn.

Ví dụ:

- passing_lane_opened: hết hiệu lực khi lane bị đóng.
- receiver_available: hết hiệu lực khi receiver đổi hướng hoặc bị đánh dấu.
- pressing_trigger: hết hiệu lực khi bóng chuyển sang vùng khác hoặc điều kiện pressing biến mất.
- loose_ball_detected: hết hiệu lực khi bóng đã được kiểm soát.
- player_beaten: có thể được thay thế bởi defensive_recovery_completed.

Cần phân biệt:

- EXPIRED: điều kiện hiệu lực không còn tồn tại.
- SUPERSEDED: event mới thay thế event cũ.
- RESOLVED: event đã hoàn tất mục đích.
- REJECTED: event không hợp lệ ngay từ đầu.

Không xóa event cũ khỏi replay history khi nó hết hiệu lực.

## 30.9. Deterministic Event Scheduler

Scheduler phải bảo đảm cùng một event stream và cùng trạng thái đầu vào sẽ tạo cùng lịch xử lý.

Thứ tự ưu tiên đề xuất:

1. Rule-critical events.
2. Physical danger/contact events.
3. Possession and ball-state events.
4. Immediate tactical transition events.
5. Active interaction events.
6. Local perception and support events.
7. Analytics and non-critical observation events.

Đây là thứ tự ưu tiên xử lý, không phải quyền ghi đè kết quả vật lý hoặc luật thi đấu.

Khi hai event cùng mức ưu tiên, scheduler dùng thứ tự ổn định dựa trên:

- scheduledForTick.
- priority.
- dependencyDepth.
- eventId stable ordering.

Không dùng thứ tự listener được đăng ký hoặc thứ tự event xuất hiện trong một mảng làm tie-break ngầm.

## 30.10. Event loop protection

Các tình huống có thể gây vòng lặp:

```
PLAYER_MOVED
→ SPACE_CHANGED
→ PLAYER_REPOSITIONED
→ PLAYER_MOVED
```

Hoặc:

```
TACTICAL_STATE_CHANGED
→ ROLE_CHANGED
→ POSITION_CHANGED
→ TACTICAL_STATE_CHANGED
```

Cần ba lớp bảo vệ:

- Causal deduplication: event tương đương trong cùng causal chain không được tạo lặp vô hạn.
- Dependency cycle detection: phát hiện chu trình không hợp lệ trong graph.
- Bounded reaction: subscriber không được tạo một event mới giống hệt chỉ vì vừa xử lý event đó.

Không cấm chuỗi event lặp tự nhiên. Ví dụ bóng bật qua lại giữa hai cầu thủ có thể tạo nhiều contact event hợp lệ. Chỉ chặn vòng lặp không có thay đổi thực tế trong world state hoặc không có tiến triển causal.

## 30.11. Failure modes EP30

| ID | Failure | Hậu quả |
|---|---|---|
| EP30-F01 | Duplicate delivery | Một phản ứng xảy ra nhiều lần |
| EP30-F02 | Lost event | Cầu thủ không nhận biết thay đổi |
| EP30-F03 | Premature event visibility | Agent đọc event trước commit |
| EP30-F04 | Wrong subscriber routing | Cầu thủ quan trọng không được đánh thức |
| EP30-F05 | Spatial-only routing | Hậu vệ xa bóng bỏ qua threat |
| EP30-F06 | Stale event execution | Phản ứng với tình huống đã hết |
| EP30-F07 | Event dependency cycle | Event loop |
| EP30-F08 | Listener-order dependency | Kết quả thay đổi theo thứ tự đăng ký |
| EP30-F09 | Non-idempotent retry | Duplicate state mutation |
| EP30-F10 | Premature cleanup | Event bị xóa khi subscriber khác chưa xử lý |
| EP30-F11 | Wrong tick boundary | Phản ứng trước hoặc sau thời điểm hợp lệ |
| EP30-F12 | Unversioned payload | Không thể xác định event dựa trên state nào |
| EP30-F13 | Causal parent missing | Không truy nguyên được nguyên nhân |
| EP30-F14 | Event priority starvation | Event mức thấp không bao giờ được xử lý |
| EP30-F15 | Unbounded event fan-out | Chi phí tăng mạnh khi một event broadcast rộng |

## 30.12. Test matrix EP30

- T01: Một event có nhiều subscriber.
- T02: Subscriber nhận event theo đúng boundary.
- T03: Duplicate delivery không tạo duplicate reaction.
- T04: Event hết hạn trước khi được xử lý.
- T05: Event bị supersede bởi event mới.
- T06: Event phát sinh trong transaction chỉ kích hoạt stage hợp lệ.
- T07: Event routing đến defender ở xa nhưng có trách nhiệm chiến thuật.
- T08: Event dependency graph không tạo vòng lặp vô hạn.
- T09: Thay đổi thứ tự listener không đổi causal result.
- T10: Retry subscriber không gây duplicate mutation.
- T11: Replay event stream khôi phục cùng state.
- T12: Stress test khi nhiều event cùng phát sinh.
- T13: Kiểm tra event priority starvation.
- T14: Event cleanup không xóa lịch sử replay.
- T15: Event trace liên kết đầy đủ với InteractionTrace và MatchEvent.

G1: Event schema, ownership, lifecycle, scheduling và routing được đặc tả.

G2: Delivery, deduplication, expiration, replay và deterministic scheduling chạy đúng.

G3: Full-match không mất event trọng yếu, không tạo event loop, không có duplicate state mutation và không có regression.
