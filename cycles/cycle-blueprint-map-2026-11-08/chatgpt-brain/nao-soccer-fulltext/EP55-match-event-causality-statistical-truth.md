# EP55 — Match Event Causality & Statistical Truth

ADD_ONLY · NO_REGRESSION — Engine Specification

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:03–10:12 +07 (phần 1: §55.1–§55.6; phần 2: toàn bộ §55.1–§55.12).
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP55 đã trích hết: §55.1–§55.12, không còn câu kết riêng — sau §55.12 tin trả lời chuyển thẳng sang tiêu đề EP56. Cùng một tin trả lời còn chứa EP56–EP65 liên tiếp + câu EP66 tiếp theo (xem `nao-soccer-EP-catalog.md`); toàn văn EP56–EP65 đang trích tiếp.
- **LƯU Ý TRÍCH:** lúc trích lần đầu (10:03–10:14 13/11), một số khối code TypeScript và câu dài bị chế độ đọc của trình duyệt cắt ngắn — đã ghi rõ "[bị cắt trong chế độ đọc]" ở những chỗ đó (cùng mẫu [...] của lần trích EP48–EP54). **ĐÃ LẤY BÙ HẾT 13/11 10:48:** toàn bộ 7 chỗ cắt (§55.3 type MatchEventCategory + interface CanonicalMatchEvent; §55.4 sơ đồ chuỗi nhân quả + interface EventCausalityEdge + EventEvidence; §55.5 phần tiếp theo sơ đồ lifecycle; §55.6 type PossessionTruthState + interface PossessionTruthEvent + câu cuối; §55.7 interface StatisticalAttribution + câu cuối về version hóa; §55.8 câu cuối về entity IDs) đã đọc lại nguyên văn trên màn hình (browser task 6f3d7cbd, đối chiếu từng dòng kể cả dấu ";") và điền đủ — file này hiện KHÔNG còn chỗ cắt nào.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP55 — Match Event Causality & Statistical Truth

ADD_ONLY · NO_REGRESSION — Engine Specification

## 55.1. Mục tiêu

EP55 giải quyết một vấn đề nền tảng: engine phải phân biệt được điều gì thực sự xảy ra trên sân, điều gì được hệ thống suy luận, và điều gì được gán cho cầu thủ hoặc đội bóng dưới dạng thống kê.

Nếu không có sự phân biệt này, engine có thể tạo ra các kết quả tưởng như hợp lý nhưng sai về bản chất, ví dụ:

- Một đường chuyền bị chặn vẫn được ghi nhận là chuyền thành công.
- Một pha chạm bóng của hậu vệ bị tính thành interception dù hậu vệ không chủ động cắt đường chuyền.
- Một pha tackle thành công được ghi nhận dù bóng chưa thực sự đổi quyền kiểm soát.
- Một cú sút bị hậu vệ chặn vẫn được tính là shot on target.
- Một pha bóng bật ra bị tính thành hai lần mất bóng.
- Một pha tranh chấp có nhiều cầu thủ tham gia nhưng thống kê chỉ ghi nhận sai người thắng.
- Possession thay đổi chỉ vì cầu thủ chạm bóng, dù bóng vẫn thuộc quyền kiểm soát của đội cũ.

EP55 không tạo một physics engine hoặc event engine mới. Nó bổ sung lớp kiểm chứng nhân quả và chuẩn hóa thống kê phía trên các hệ thống hiện có, để mọi con số và mọi sự kiện trong trận đấu đều có thể truy nguyên được tới bằng chứng vật lý.

## 55.2. Ba tầng dữ liệu bắt buộc

| Tầng | Nội dung | Owner |
|---|---|---|
| Ground Truth | Điều thực sự xảy ra trong simulation state | World State, Physics, Rules |
| Event Interpretation | Diễn giải sự kiện từ dữ liệu thực tế | Event Causality |
| Statistical Attribution | Gán kết quả cho cầu thủ và đội | Match Analytics |

Ví dụ một đường chuyền:

1. Người chuyền release bóng.
2. Bóng đi theo quỹ đạo vật lý.
3. Hậu vệ chạm bóng.
4. Bóng đổi hướng.
5. Người nhận không tiếp cận được bóng.
6. Bóng được một cầu thủ khác thu hồi.

Ground Truth phải ghi nhận các lần chạm và thay đổi trạng thái thực tế. Event Interpretation xác định đường chuyền đã bị deflection và không hoàn thành. Statistical Attribution có thể ghi nhận pass attempt không thành công và ball recovery cho cầu thủ thu hồi, thay vì gán interception cho hậu vệ.

Không được để module thống kê tự suy diễn lại sự kiện vật lý.

## 55.3. Canonical Match Event

Tạo một contract thống nhất cho các sự kiện quan trọng.

Khối code TypeScript:

```TypeScript
type MatchEventCategory =
  | "BALL_ACTION"
  | "BALL_MOVEMENT"
  | "PLAYER_MOVEMENT"
  | "CONTACT"
  | "DUEL"
  | "POSSESSION"
  | "DEFENSIVE_ACTION"
  | "ATTACKING_ACTION"
  | "GOALKEEPER_ACTION"
  | "RULE"
  | "RESTART"
  | "TACTICAL"
  | "PHYSICAL"
  | "MATCH_FLOW";

interface CanonicalMatchEvent {
  eventId: string;
  eventType: string;
  category: MatchEventCategory;

  matchId: string;
  tick: number;
  matchClockMs: number;

  worldStateVersion: number;

  primaryActorId?: string;
  secondaryActorIds: string[];
  teamId?: string;

  ballStateVersion?: number;

  location?: Vector2;
  relatedEntityIds: string[];

  causalParentIds: string[];

  sourceModule: string;
  sourceEventIds: string[];

  confidence: number;

  evidence: EventEvidence[];

  status:
    | "OBSERVED"
    | "VALIDATED"
    | "INTERPRETED"
    | "ATTRIBUTED"
    | "REJECTED"
    | "SUPERSEDED";
}
```

Một event phải có ID ổn định, không phụ thuộc vào tên hiển thị hoặc cách sắp xếp log.

## 55.4. Event Causality Graph

Mỗi sự kiện phải truy ngược được nguyên nhân.

Ví dụ (Plain text):

```
PASS_INTENT
  |
PASS_RELEASE
  |
BALL_TRAJECTORY
  |
DEFENDER_CONTACT
  |
BALL_DEFLECTION
  |
RECEIVER_MISSED_CONTACT
  |
LOOSE_BALL
  |
RECOVERY_BY_TEAM_B
  |
POSSESSION_CHANGE
```

Tạo MatchEventCausalityGraph.

Khối code TypeScript:

```TypeScript
interface EventCausalityEdge {
  parentEventId: string;
  childEventId: string;

  relation:
    | "CAUSED"
    | "CONTRIBUTED_TO"
    | "INTERRUPTED"
    | "INVALIDATED"
    | "RESULTED_IN"
    | "OBSERVED_AFTER";

  confidence: number;
}

interface EventEvidence {
  evidenceId: string;

  evidenceType:
    | "WORLD_STATE_DIFF"
    | "PHYSICS_CONTACT"
    | "BALL_TRAJECTORY"
    | "PLAYER_INTENT"
    | "RULE_EVALUATION"
    | "INTERACTION_TRACE"
    | "PERCEPTION_RECORD";

  sourceId: string;
  stateVersion: number;

  supportsEvent: boolean;
  description?: string;
}
```

Không được kết luận quan hệ CAUSED chỉ vì hai sự kiện xảy ra liên tiếp. Phải có bằng chứng về cơ chế hoặc phụ thuộc nhân quả.

## 55.5. Event Lifecycle

Sơ đồ (Plain text, như chế độ đọc hiển thị):

```
RAW_SIMULATION_EVENT
  |
  v
EVENT_NORMALIZATION
  |
  v
EVIDENCE_VALIDATION
  |
  v
CAUSAL_INTERPRETATION
  |
  v
STATISTICAL_ATTRIBUTION
  |
  v
CANONICAL_EVENT_COMMIT
  |
  v
MATCH_ANALYTICS
```

Các quy tắc:

1. Raw event không bị ghi đè.
2. Interpretation có thể được cập nhật khi có bằng chứng mới.
3. Statistical attribution phải tham chiếu canonical event.
4. Event bị bác bỏ vẫn được lưu lý do.
5. Event được sửa phải có version và lịch sử.
6. Không tạo hai canonical event cho cùng một lần tương tác vật lý.
7. Một raw event có thể đóng góp vào nhiều thống kê khác nhau nếu định nghĩa cho phép.

## 55.6. Possession Truth

Đây là phần đặc biệt quan trọng.

Phải phân biệt:

- Ball contact.
- Ball touch.
- Ball control.
- Controlled possession.
- Contested possession.
- Loose ball.
- Possession transfer.

Một cầu thủ chạm bóng không đồng nghĩa đội của cầu thủ đó đã kiểm soát bóng.

Khối code TypeScript:

```TypeScript
type PossessionTruthState =
  | "TEAM_CONTROLLED"
  | "PLAYER_CONTROLLED"
  | "CONTESTED"
  | "LOOSE"
  | "UNCONTROLLED"
  | "OUT_OF_PLAY";

interface PossessionTruthEvent {
  previousState: PossessionTruthState;
  nextState: PossessionTruthState;

  previousTeamId?: string;
  nextTeamId?: string;

  previousPlayerId?: string;
  nextPlayerId?: string;

  triggerEventId: string;

  controlEvidence: string[];

  transitionTick: number;
  worldStateVersion: number;
}
```

Ví dụ:

- Hậu vệ chạm bóng nhưng bóng vẫn đến chân tiền đạo: chưa chắc đổi possession.
- Thủ môn parry bóng: không mặc định possession chuyển sang đối thủ.
- Bóng bật ra khỏi chân tiền đạo và không ai kiểm soát: trạng thái phải là LOOSE.
- Hai cầu thủ tranh chấp: có thể là CONTESTED, không được ép thành một đội sở hữu ngay.

EP55 không thay thế Possession State Resolver hiện tại. Nó chuẩn hóa bằng chứng và kết quả của resolver.

## 55.7. Statistical Attribution Contract

Mỗi thống kê phải có định nghĩa rõ ràng, điều kiện hợp lệ, sự kiện nguồn và quy tắc gán cầu thủ.

Khối code TypeScript:

```TypeScript
interface StatisticalAttribution {
  attributionId: string;

  metricId: string;
  eventId: string;

  playerId?: string;
  teamId?: string;

  value: number;

  attributionRole:
    | "PRIMARY_ACTOR"
    | "ASSISTING_ACTOR"
    | "OPPOSING_ACTOR"
    | "RECOVERY_ACTOR"
    | "CONTRIBUTING_ACTOR";

  ruleVersion: string;

  evidenceEventIds: string[];

  status:
    | "PROVISIONAL"
    | "CONFIRMED"
    | "REJECTED"
    | "REVISED";
}
```

Ví dụ định nghĩa (Metric | Điều kiện ghi nhận):

| Metric | Điều kiện ghi nhận |
|---|---|
| Pass Attempt | Bóng được release với mục đích chuyền |
| Completed Pass | Đồng đội đạt được quyền kiểm soát theo tiêu chí nhận bóng |
| Interception | Chủ động cắt hoặc chiếm đường chuyền có bằng chứng |
| Tackle Won | Hành động tackle tạo ra kết quả đoạt hoặc chuyển quyền kiểm soát theo định nghĩa |
| Ball Recovery | Cầu thủ giành quyền kiểm soát bóng đang loose hoặc thuộc đối thủ |
| Shot | Hành động sút được xác nhận |
| Shot on Target | Cú sút có hướng vào khung thành nếu không bị cản, theo định nghĩa thống kê đã chọn |
| Blocked Shot | Cú sút bị cầu thủ đối phương chặn |
| Save | Thủ môn ngăn bóng đi vào khung thành |
| Clearance | Hành động chủ động đưa bóng ra khỏi khu vực nguy hiểm |
| Duel Won | Kết quả tranh chấp được xác định theo mục tiêu và quyền kiểm soát sau tương tác |

Các định nghĩa thống kê phải được version hóa. Nếu sau này thay đổi định nghĩa, dữ liệu cũ không được âm thầm tính lại bằng rule mới.

## 55.8. Event Deduplication

Một lần chạm bóng có thể tạo nhiều tín hiệu: Physics contact. Ball deflection. Player touch. Reaction event. Possession recalculation.

Đây không nhất thiết là năm sự kiện vật lý khác nhau.

Tạo EventIdentityResolver để xác định: Cùng một tương tác vật lý. Nhiều cách quan sát cùng sự kiện. Sự kiện con phát sinh từ sự kiện cha. Sự kiện mới thực sự xảy ra.

Không deduplicate chỉ dựa trên khoảng cách thời gian hoặc vị trí gần nhau. Phải kết hợp entity IDs, contact IDs, ball state versions và causal links.

## 55.9. Statistical Truth Audit

Tạo bộ kiểm tra thống kê tự động:

- Completed passes không thể lớn hơn pass attempts.
- Một cú sút không được đồng thời là goal và off target.
- Một lần possession transfer không được tạo hai đội sở hữu bóng cùng lúc.
- Một event không được attribution hai lần cho cùng metric và cùng actor nếu rule không cho phép.
- Assist phải tham chiếu một goal event hợp lệ.
- Save phải liên kết với shot hoặc tình huống bóng có nguy cơ vào khung thành.
- Interception phải có bằng chứng về hành động hoặc kết quả cắt đường bóng.
- Một event bị rejected không được đóng góp vào confirmed statistics.
- Event revision phải giữ lịch sử và lý do thay đổi.

## 55.10. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| EV-F01 | Gộp contact và possession | Sai quyền kiểm soát |
| EV-F02 | Event tự tạo không có ground truth | Thống kê giả |
| EV-F03 | Không lưu raw event | Không thể audit |
| EV-F04 | Causal link chỉ dựa thời gian | Nguyên nhân giả |
| EV-F05 | Attribution trùng | Thống kê bị nhân đôi |
| EV-F06 | Sửa event không có version | Replay không nhất quán |
| EV-F07 | Thống kê tự suy luận vật lý | Ownership conflict |
| EV-F08 | Deduplication quá mạnh | Mất sự kiện thực |
| EV-F09 | Deduplication quá yếu | Nhân đôi sự kiện |
| EV-F10 | Không version metric definition | So sánh dữ liệu sai |
| EV-F11 | Possession thay đổi khi chỉ chạm bóng | Sai possession timeline |
| EV-F12 | Không giữ bằng chứng | Không thể truy nguyên |

## 55.11. Test Matrix

- EV-T01: Completed pass.
- EV-T02: Pass bị interception.
- EV-T03: Pass bị deflection nhưng đồng đội vẫn nhận bóng.
- EV-T04: Pass bị chặn và bóng trở thành loose.
- EV-T05: Tackle chạm bóng nhưng đối thủ vẫn giữ quyền kiểm soát.
- EV-T06: Tackle làm bóng bật ra.
- EV-T07: Goalkeeper parry và second-ball recovery.
- EV-T08: Blocked shot.
- EV-T09: Shot on target và goal.
- EV-T10: Assist attribution.
- EV-T11: Một contact tạo nhiều raw events.
- EV-T12: Event deduplication.
- EV-T13: Event revision.
- EV-T14: Possession contested.
- EV-T15: Possession loose.
- EV-T16: Same-seed statistical replay.
- EV-T17: So sánh raw events với canonical events.
- EV-T18: Kiểm tra toàn bộ statistical invariants.
- EV-T19: Audit traceability đến physics và resolver.
- EV-T20: Kiểm tra không regression EP01–EP54.

## 55.12. Acceptance Gates

- G1 — Specification: Định nghĩa canonical event. Định nghĩa causal relations. Định nghĩa metric attribution. Version hóa statistical rules.
- G2 — Staging: Có thể truy ngược thống kê đến raw event, physics contact và world state. Không duplicate attribution. Không mất raw evidence.
- G3 — Release: Cùng seed và cùng rule version cho cùng statistical output. Mọi thống kê quan trọng có evidence. Không regression EP01–EP54.

---

*EP55 KHÔNG có câu kết riêng dạng "Tiếp theo: EP56..." — sau §55.12, tin trả lời chuyển thẳng sang tiêu đề "EP56 — Player Awareness, Scanning & Attention Budget".*
