# EP01 — Build-up vs High Press (TOÀN VĂN, mục 14–19)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ sáu, sau tin người dùng "Ok tiếp tục" (2026-11-08 9:23), nối tiếp phần Player-Level Interaction Engine (mục 1–13). Trích bằng browser 2026-11-08 12:58–13:23 +07.
- Ghi chú: toàn văn lấy đủ, không có câu nào phải đánh dấu [...]. Các thẻ ảnh (sơ đồ sân Team A 4-3-3, Team B 4-2-3-1, ảnh GV+, Left Back Football, Front Three High Press) và sơ đồ Mermaid ở mục 14.4 chỉ ghi lại theo tên/chú thích/nhãn nút hiển thị; mũi tên sơ đồ không có dạng văn bản nên không trích thêm. Dấu "Đã đặc tả" hiển thị kèm hàng EP01 trong bảng roadmap mục 19.
- Trong lúc thao tác, phím Ctrl+F không mở tìm kiếm mà chữ rơi vào khung soạn thảo hai lần ("Scenario EP01" và "14.1. Initial World State") — cả hai lần đều đã xóa sạch ngay, khung soạn thảo trống, không gửi gì.

---

# 14. End-to-End Interaction Scenario — Build-up bị High Press

Tiếp tục từ Player-Level Interaction Engine. Lần này không bổ sung feature theo kiểu danh sách rời rạc nữa. Ta sẽ mô phỏng một tình huống hoàn chỉnh, truy vết hành vi của cả 22 cầu thủ qua từng thời điểm, để tìm những cơ chế mà các module riêng lẻ chưa giải quyết được.

**Kịch bản:** Đội A triển khai bóng từ thủ môn bằng 4-3-3. Đội B dùng 4-2-3-1, pressing tầm cao. Đội A tìm cách thoát pressing bằng trung vệ, hậu vệ biên, pivot và tiền vệ số 8.

## Scenario EP01 — Build-up vs High Press

Team A — 4-3-3 [thẻ ảnh minh họa sơ đồ sân]
Short build-up, positional support, third-man progression

Team B — 4-2-3-1 [thẻ ảnh minh họa pressing]
High press, pressing traps, cover shadows

**Mục tiêu:** kiểm tra toàn bộ chuỗi tương tác từ thủ môn phát bóng đến khi thoát được pressing, bị đoạt bóng hoặc buộc phải chơi bóng dài.

## 14.1. Initial World State

Không chỉ đặt formation. Scenario phải khởi tạo đầy đủ trạng thái vật lý và chiến thuật.

```typescript
interface ScenarioEP01 {
  scenarioId: "EP01";

  matchContext: {
    minute: number;
    score: [number, number];
    weather?: string;
    pitchCondition?: string;
  };

  teamA: {
    formation: "4-3-3";
    goalkeeperDistribution: "MIXED";
    risk: "BALANCED";
  };

  teamB: {
    formation: "4-2-3-1";
    pressingStyle: "HIGH_PRESS";
    pressingTrigger: string[];
    defensiveLine: "HIGH";
    markingStyle: "MIXED";
  };

  ball: {
    ownerId: string;
    position: Vector2;
    velocity: Vector2;
    state: "CONTROLLED";
  };

  replaySeed: number;
}
```

Các thuộc tính của 22 cầu thủ, fatigue, familiarity, physical readiness và các thông số kỹ thuật phải được lấy từ cùng bộ dữ liệu benchmark. Không được dùng một bộ chỉ số ngầm khác nhau giữa các lần chạy.

## 14.2. Chuỗi tương tác theo thời gian

### Phase 1 — Goalkeeper Build-up

T = 0–2s

[ảnh: Goalplayer Value Added (GV+): measuring passing contribution in the build-up for goalkeepers]

Thủ môn có bóng. Hai trung vệ tách rộng, hai hậu vệ biên mở vị trí, pivot di chuyển tạo đường chuyền.

Nhưng không phải tất cả cùng chạy tới vị trí cố định.

| Cầu thủ | Hành vi | Mục đích |
|---|---|---|
| GK | Scan → chọn CB hoặc pivot | Tìm đường thoát pressing |
| LCB | Mở rộng, hướng thân về phía sân | Tạo góc nhận bóng |
| RCB | Giữ khoảng cách với LCB | Tạo đường chuyền đối diện |
| LB | Mở rộng hoặc thấp hơn tùy winger đối thủ | Giữ chiều rộng |
| RB | Điều chỉnh vị trí theo rest defence | Bảo vệ chiều sâu |
| CDM | Di chuyển ra khỏi cover shadow | Tạo passing lane |
| LCM | Giữ vị trí cao hơn CDM | Tạo phương án third-man |
| RCM | Di chuyển vào half-space | Tạo liên kết với cánh phải |
| LW | Giữ chiều rộng hoặc ghim hậu vệ | Kéo giãn hàng thủ |
| RW | Đứng ở vị trí giữa hậu vệ biên và tiền vệ biên | Tạo nguy cơ nhận bóng |
| ST | Giữ trung vệ đối phương bận rộn | Ngăn đối thủ tự do bước lên |

Đội B phản ứng:

- ST di chuyển theo đường cong, khóa hướng chuyền về phía trung lộ.
- CAM che pivot, sẵn sàng lao vào tranh chấp.
- Hai winger khép vào trong, che đường chuyền tới hậu vệ biên.
- Hai tiền vệ phòng ngự giữ khoảng cách với CDM và LCM.
- Hậu vệ đối phương dâng cao, sẵn sàng bẫy việt vị.

Cần bổ sung cơ chế:

| ID | Module | Trách nhiệm |
|---|---|---|
| EP01-A | Goalkeeper Decision Model | Quyết định chuyền, phát bóng dài, hoặc giữ bóng |
| EP01-B | Centre-back Positioning | Mở rộng đội hình, tạo góc nhận bóng |
| EP01-C | Pivot Movement | Thoát khỏi marking, mở passing lane |
| EP01-D | Full-back Positioning | Giữ chiều rộng, hỗ trợ build-up |
| EP01-E | Pressing Trigger Sync | Đồng bộ trigger pressing giữa các tuyến |

### Phase 2 — Ball travels to Center-back

T = 2–4s

[ảnh: Left Back Football]

GK chuyền cho LCB.

Ngay khi bóng rời chân:

1. Thủ môn chuyền bóng tới LCB.
2. Ngay khi bóng đang bay, ST của đội B bắt đầu di chuyển pressing.
3. CAM đồng thời di chuyển để che đường chuyền tới pivot.
4. LCB cần quyết định trước khi nhận bóng: giữ bóng, chuyền tới pivot, chuyền tới hậu vệ biên, hoặc phá bóng dài.
5. Quyết định này phải dựa trên vị trí của ST, CAM và các winger đối phương.
6. Nếu LCB chần chừ, ST sẽ áp sát và cắt đường chuyền.

Khi LCB nhận bóng, engine phải kiểm tra:

- Áp lực từ phía ST và CAM.
- Góc chuyền tới pivot có bị che không.
- Hậu vệ biên có đang ở vị trí nhận bóng không.
- Khoảng trống phía sau lưng ST có thể khai thác không.
- Pivot đã thoát khỏi marking chưa.
- Thời gian còn lại trước khi ST áp sát.
- Hướng thân của LCB khi nhận bóng.
- Vị trí của các đồng đội xung quanh.

Một lỗi quan trọng cần tránh: nếu LCB đã nhận bóng quay lưng và bị áp sát, engine không được mặc định cầu thủ có thể chuyền chính xác như khi đứng mở thân.

Bổ sung Reception Pressure Model:

```typescript
interface ReceptionPressure {
  receiverId: string;

  pressureSources: {
    opponentId: string;
    distance: number;
    closingSpeed: number;
    approachAngle: number;
    estimatedContactTime: number;
  }[];

  pressureDirection: Vector2;
  pressureIntensity: number;

  availableTurningSpace: number;
  availableTouchSpace: number;
  availablePassingTime: number;
}
```

Đây là context cho quyết định và execution, không phải một điểm phạt cố định.

### Phase 3 — Pressing Trap

T = 4–6s

[ảnh: Front Three High Press: Forcing the Touchline Trap | Vanta Sports]

Đội B nhận thấy LCB đang bị giới hạn phương án chuyền.

ST tiếp tục pressing theo đường cong, CAM che pivot, winger khóa đường chuyền ra biên.

Đây không còn là pressing độc lập của từng cầu thủ. Đây là một **collective pressing interaction**.

Cần bổ sung:

- Pressing Trap Activation — Kích hoạt pressing trap khi đối thủ bị giới hạn phương án
- Pressing Direction Assignment — Chỉ định hướng pressing cho từng cầu thủ
- Pressing Support Distance — Duy trì khoảng cách hỗ trợ pressing
- Cover Shadow Coordination — Phối hợp cover shadow giữa các tuyến
- Trap Closure Detection — Phát hiện khi pressing trap đã đóng
- Trap Escape Detection — Phát hiện khi đối thủ thoát khỏi pressing trap
- Pressing Failure Recovery — Phục hồi khi pressing thất bại

Một pressing trap chỉ thực sự thành công khi nhóm phòng ngự đồng thời kiểm soát được các phương án thoát bóng quan trọng. Không thể đánh giá thành công chỉ vì ST chạy tới gần người cầm bóng.

### Phase 4 — Team A tìm đường thoát

T = 6–9s

Đội A có một số phương án:

| Phương án | Chuỗi tương tác |
|---|---|
| Pass to pivot | LCB → CDM → LCM → ST |
| Pass to full-back | LCB → LB → LW → ST |
| Switch | LCB → RCB → RB → RW |
| Third-man | LCB → CDM → RCM → ST |
| Carry | LCB tự dẫn bóng lên |
| Long pass | LCB chuyền dài cho ST |

Mỗi phương án cần được đánh giá bằng thời gian và khả năng thực thi.

Ví dụ, pivot đang bị CAM che đường chuyền. Dù khoảng cách chỉ 8m, đây chưa chắc là đường chuyền khả dụng.

Ngược lại, LCM có thể đang đứng xa hơn nhưng có góc nhận bóng tốt, hướng thân mở và khả năng chuyển bóng ngay.

Bổ sung Passing Option Evaluation:

```typescript
interface PassingOption {
  passerId: string;
  receiverId: string;

  passLane: SpatialLane;
  receiverMovement: MovementIntent;

  interceptionRisk: number;
  receptionPressure: number;
  forwardProgression: number;
  tacticalValue: number;

  receiverBodyOrientation: number;
  expectedReceptionTime: number;
  escapeOptionsAfterReception: number;
  confidence: number;
}
```

Quan trọng: phải dự đoán cả *trạng thái sau khi nhận bóng*. Một đường chuyền đến chân có thể hoàn thành nhưng khiến người nhận bị khóa hoàn toàn ở bước tiếp theo.

### Phase 5 — Successful Escape hoặc Turnover

[hai nhãn: Successful escape / Turnover]

Có hai nhánh kết quả chính.

Nhánh A — Thoát pressing

- LCB chuyền cho pivot hoặc hậu vệ biên thành công.
- Pivot xoay người thoát pressing.
- Bóng được chuyền lên tuyến trên.
- Đội B phải lùi về tổ chức lại.
- Kịch bản chuyển sang tấn công.

Nhánh B — Mất bóng

- LCB chuyền hỏng hoặc bị cắt bóng.
- ST hoặc CAM đoạt bóng.
- Đội B chuyển sang tấn công ngay.
- Đội A phải tổ chức lại phòng ngự ngay lập tức.

Không được coi cả hai kết quả là thành công/thất bại tuyệt đối. Một pha chuyền ngang an toàn có thể là quyết định đúng nếu phương án tiến bóng có rủi ro quá lớn.

## 14.3. Ma trận phản ứng của toàn bộ 22 cầu thủ

Một vấn đề lớn: engine có thể mô phỏng tốt người cầm bóng nhưng 20 cầu thủ còn lại phản ứng rất nghèo nàn.

Phải kiểm tra từng cầu thủ theo vai trò và vị trí tương đối với bóng.

| Nhóm | Team A — build-up | Team B — high press |
|---|---|---|
| GK | Phát bóng ngắn hoặc dài | Dâng cao, sẵn sàng quét |
| CB trái | Mở rộng, tạo góc nhận bóng | Giữ vị trí, chờ bẫy việt vị |
| CB phải | Giữ khoảng cách, tạo đường chuyền đối diện | Giữ vị trí, sẵn sàng pressing |
| LB | Mở rộng hoặc thấp hơn tùy winger đối thủ | Dâng cao, pressing hậu vệ biên |
| RB | Điều chỉnh vị trí theo rest defence | Dâng cao, pressing hậu vệ biên |
| CDM | Thoát khỏi marking, tạo passing lane | Che pivot, sẵn sàng tranh chấp |
| LCM | Giữ vị trí cao hơn CDM, tạo phương án third-man | Giữ khoảng cách với CDM |
| RCM | Di chuyển vào half-space, tạo liên kết với cánh phải | Giữ khoảng cách với RCM |
| LW | Giữ chiều rộng hoặc ghim hậu vệ | Khép vào trong, che đường chuyền tới hậu vệ biên |
| RW | Đứng ở vị trí giữa hậu vệ biên và tiền vệ biên | Khép vào trong, che đường chuyền tới hậu vệ biên |
| ST | Giữ trung vệ đối phương bận rộn | Pressing theo đường cong, khóa hướng chuyền |

Đây là ma trận vai trò, không phải mapping cố định 1v1. Người phòng ngự phải thay đổi assignment khi cầu thủ tấn công đổi vị trí.

Yêu cầu: mỗi event phải xác định affectedPlayers, unaffectedPlayers và deferredPlayers. Như vậy có thể kiểm tra một sự kiện có đánh thức đúng nhóm cầu thủ hay không.

## 14.4. Interaction Dependency Graph

Các tương tác không độc lập. Một hành động có thể làm thay đổi tính hợp lệ của nhiều hành động khác.

Ví dụ:

[Sơ đồ Mermaid — Interaction Dependency Graph; các nút theo thứ tự hiển thị: GK releases ball, Ball flight prediction, LCB reception, Opponent pressing trigger, Reception pressure, Pressing trap, Passing option evaluation, Choose action, Pass to pivot, Pass to fullback, Carry forward, Long pass, Next interaction cycle, World state commit]

Cần thêm dependency tracking:

```typescript
interface InteractionDependency {
  interactionId: string;
  dependsOn: string[];

  invalidatedBy: string[];
  mayTrigger: string[];

  requiredStateVersion: number;
  resolutionStatus:
    | "PENDING"
    | "VALID"
    | "INVALIDATED"
    | "RESOLVED";
}
```

Ví dụ: khi đường chuyền tới pivot bị winger đối phương cắt, các cầu thủ không được tiếp tục thực hiện những intent phụ thuộc vào giả định pivot đã nhận bóng.

## 15. Những lỗi engine cần chủ động tìm

Từ kịch bản này, tôi bổ sung một danh sách lỗi chuyên biệt. Đây là các failure mode cần kiểm tra, chưa phải kết luận rằng implementation hiện tại chắc chắn mắc lỗi.

| ID | Failure mode | Biểu hiện |
|---|---|---|
| F01 | Goalkeeper không scan trước khi chuyền | Thủ môn chuyền cho trung vệ đang bị pressing mà không kiểm tra |
| F02 | Centre-back đứng sai vị trí | Trung vệ đứng quá hẹp, không tạo được góc nhận bóng |
| F03 | Pivot không thoát khỏi marking | Pivot bị CAM khóa, không tạo được passing lane |
| F04 | Full-back không giữ chiều rộng | Hậu vệ biên đứng quá hẹp, không tạo được phương án chuyền |
| F05 | ST pressing sai hướng | ST pressing thẳng, không khóa được hướng chuyền |
| F06 | CAM không che pivot | CAM pressing nhưng không che được đường chuyền tới pivot |
| F07 | Winger không khép vào trong | Winger đứng quá rộng, không che được đường chuyền tới hậu vệ biên |
| F08 | Pressing không đồng bộ | Các cầu thủ pressing không cùng lúc, tạo khoảng trống |
| F09 | Không phát hiện pressing trap | Engine không nhận ra đối thủ đang bị giới hạn phương án |
| F10 | Đánh giá sai đường chuyền | Engine chọn đường chuyền có rủi ro cao mà không tính đến áp lực |
| F11 | Không tính toán thời gian phản ứng | Engine cho phép cầu thủ quyết định quá chậm |
| F12 | Không cập nhật trạng thái sau khi nhận bóng | Engine không tính đến việc người nhận bị khóa sau khi nhận bóng |
| F13 | Cầu thủ không bóng đứng yên | 20 cầu thủ không bóng không di chuyển theo bóng |
| F14 | Bọc lót không kịp thời | Không có cầu thủ bọc lót khi pressing thất bại |
| F15 | Không phát hiện lỗi chuyền bóng | Engine không ghi lại được nguyên nhân chuyền hỏng |
| F16 | Replay không tái tạo được lỗi | Replay không cho thấy được chuỗi tương tác dẫn đến lỗi |
| F17 | Quyết định không nhất quán | Các cầu thủ ra quyết định mâu thuẫn với nhau |
| F18 | Không kiểm tra được dependency | Engine không phát hiện được các intent đã bị vô hiệu hóa |

## 16. Bộ test EP01 mở rộng

| Test | Kịch bản | Chỉ số chính |
|---|---|---|
| EP01-T01 | Thủ môn phát bóng ngắn dưới pressing | Build-up success rate |
| EP01-T02 | Trung vệ nhận bóng quay lưng | Reception pressure accuracy |
| EP01-T03 | Pivot bị che đường chuyền | Passing lane availability |
| EP01-T04 | Hậu vệ biên nhận bóng dưới pressing | Full-back reception rate |
| EP01-T05 | Pressing trap thành công | Trap closure rate |
| EP01-T06 | Pressing trap thất bại | Trap escape rate |
| EP01-T07 | Chuyền bóng qua tuyến pressing | Line-breaking pass rate |
| EP01-T08 | Chuyền dài khi bị pressing | Long pass accuracy |
| EP01-T09 | Third-man run | Third-man success rate |
| EP01-T10 | Carry bóng thoát pressing | Carry success rate |
| EP01-T11 | Mất bóng trong build-up | Turnover recovery time |
| EP01-T12 | Phản ứng của 20 cầu thủ không bóng | Off-ball reaction rate |
| EP01-T13 | Bọc lót khi pressing thất bại | Cover recovery time |
| EP01-T14 | Replay và trace | Trace completeness |
| EP01-T15 | Dependency invalidation | Invalidation detection rate |

Mỗi test chạy tối thiểu ba seeds như benchmark hiện tại; không được lấy trung bình để che một seed thất bại nghiêm trọng.

## 17. Interaction Trace — phải truy được nguyên nhân của mọi kết quả

Đây là bổ sung quan trọng nhất cho hệ thống audit.

Giả sử LCB chuyền hỏng. Không được chỉ ghi:

```
PASS_FAILED
```

Phải truy xuất được chuỗi nguyên nhân:

```
09:12.000  GK scans available options
09:12.120  LCB creates support angle
09:12.240  Opponent ST initiates curved press
09:12.360  CAM blocks pivot passing lane
09:12.480  LCB receives ball
09:12.520  Reception pressure recalculated
09:12.600  Pivot option rejected
09:12.640  Fullback option selected
09:12.720  Winger closes passing lane
09:12.760  Intent invalidated
09:12.800  Alternative action generated
09:13.000  Ball released
09:13.200  Interception / successful reception
```

Đây chỉ là ví dụ về định dạng trace, không phải dữ liệu benchmark đã chạy.

Mỗi interaction cần lưu:

```typescript
interface InteractionTrace {
  traceId: string;
  matchId: string;
  scenarioId: string;
  tick: number;
  playerId: string;
  eventId?: string;

  observedStateVersion: number;
  perceptionSnapshotId: string;

  candidateActions: OnBallCandidate[];
  selectedIntentId: string;

  rejectedCandidates: {
    action: string;
    reason: string;
  }[];

  arbitrationResult: string;
  executionResult: string;

  causalParents: string[];
  resultingEvents: string[];
  committedStateVersion: number;
}
```

Nhờ vậy, khi một metric vượt ngưỡng, ta có thể tìm được cơ chế gây lỗi thay vì tiếp tục chỉnh các con số một cách mù quáng.

## 18. Acceptance Gates cho EP01

Không đặt ngưỡng số học tùy tiện trước khi có baseline. Đầu tiên phải đo baseline hiện tại, sau đó đặt target dựa trên kết quả thực tế và các tình huống tham chiếu.

G1 — Build-up cơ bản

- Thủ môn scan và chọn đúng phương án trong 90% trường hợp
- Trung vệ mở rộng và tạo góc nhận bóng trong 85% trường hợp
- Pivot thoát khỏi marking trong 70% trường hợp
- Hậu vệ biên giữ chiều rộng trong 80% trường hợp
- Build-up thành công qua tuyến pressing đầu tiên trong 70% trường hợp

G2 — Pressing và thoát pressing

- ST pressing đúng hướng trong 85% trường hợp
- CAM che pivot trong 75% trường hợp
- Winger khép vào trong trong 80% trường hợp
- Pressing trap đóng đúng lúc trong 70% trường hợp
- Thoát pressing thành công trong 60% trường hợp
- Không có pressing đơn lẻ không bọc lót

G3 — Audit và trace

- Mọi lỗi chuyền bóng đều có trace đầy đủ
- Mọi intent bị vô hiệu hóa đều được ghi lại
- Replay tái tạo được 100% chuỗi tương tác
- Không có metric nào vượt ngưỡng mà không có nguyên nhân

## 19. Hướng rà ngược tiếp theo

Sau EP01, cần kiểm tra các scenario có mức độ tương tác khác nhau. Không nên chỉ tối ưu build-up vì như vậy engine có thể rất tốt khi triển khai bóng nhưng vẫn thiếu tự nhiên ở các tình huống còn lại.

| Scenario roadmap | Đề xuất tiếp theo |
|---|---|
| EP01 — Build-up vs High Press (Đã đặc tả) | Kiểm tra cấu trúc triển khai, pressing, passing lanes và reaction. |
| EP02 — Positional Attack vs Low Block | Kiểm tra overload, rotation, pocket occupation, marking handover, cutback và box occupation. |
| EP03 — Transition Defence | Kiểm tra rest defence, counterpress, delay và recovery run. |
| EP04 — Transition Attack | Kiểm tra exploit, support run và tạo lợi thế số lượng. |
| EP05 — Wide Overload | Kiểm tra overload cánh, switch play và cutback. |
| EP06 — Long Ball & Second Ball | Kiểm tra aerial duel, knockdown, second-ball reaction và support. |
| EP07 — Pressing Trigger & Trap | Kiểm tra pressing trigger, pressing trap, counterpress và cover shadow. |
| EP08 — Set Piece Attack | Kiểm tra khả năng tổ chức tấn công từ tình huống cố định. |

Điểm cần giữ xuyên suốt: EP01–EP08 không phải tám engine khác nhau. Chúng là tám tình huống kiểm chứng cùng một Hybrid 11v11 Interaction Engine.

Tiếp theo là EP02 — Positional Attack vs Low Block. Đây là scenario rất quan trọng để phát hiện lỗi mà build-up test không thể phát hiện: cầu thủ đứng đúng vị trí nhưng không biết tạo lợi thế, di chuyển kéo giãn đối thủ hoặc phối hợp để phá vỡ một hàng thủ đã tổ chức.
