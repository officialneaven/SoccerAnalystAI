# TRẢ LỜI CHATGPT THỨ SÁU — §14 END-TO-END INTERACTION SCENARIO + EP01–EP18 (TOÀN VĂN — ĐANG LẤY DỞ, PHẦN 1)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ sáu, ngay sau tin nhắn người dùng thứ sáu "Ok tiếp tục" (Hôm nay 9:23) và trước tin nhắn người dùng thứ bảy "Tiếp tục ko dừng lại.". Trích bằng browser 2026-11-08 19:08–19:10 +07. Không dùng Ctrl+F.
- Tiêu đề đầy đủ như hiển thị: "14. End-to-End Interaction Scenario — Build-up bị High Press".
- **XÁC MINH PHẠM VI (đã đính chính — xem ghi chú cuối file):** trả lời thứ sáu CHỈ chứa EP01 (§14–§19), KHÔNG chứa EP02–EP18 và KHÔNG chứa mục "Phần tiếp theo: EP19". Nhãn cũ trong catalog ("trả lời 6 = EP01, trả lời 7 = EP02–EP18, trả lời 8 = EP19–EP28") là ĐÚNG — khẳng định ngược lại trong phần 1 của file này (rằng trả lời 6 chứa EP01–EP18) là SAI, đã được đính chính bằng ranh giới tin nhắn trên trang ở phần 2. Không cần đếm lại điểm này cho re-audit v3.
- **TRẠNG THÁI: ĐẦY ĐỦ (HOÀN TẤT).** Trả lời thứ sáu đã trích đủ toàn văn EP01 (§14 mở đầu + 14.1 + 14.2 Phase 1–5 + §14.3 + §14.4 + §15–§19), không còn phần nào chưa trích, không có câu nào bị cắt [...] trong toàn bộ trả lời. Không có bảng status map hay owner chung riêng.

---

# 14. End-to-End Interaction Scenario — Build-up bị High Press

Tiếp tục từ Player-Level Interaction Engine. Lần này không bổ sung feature theo kiểu danh sách rời rạc nữa. Ta sẽ mô phỏng một tình huống hoàn chỉnh, truy vết hành vi của cả 22 cầu thủ qua từng thời điểm, để tìm những cơ chế mà các module riêng lẻ chưa giải quyết được.

Kịch bản: Đội A triển khai bóng từ thủ môn bằng 4-3-3. Đội B dùng 4-2-3-1, pressing tầm cao. Đội A tìm cách thoát pressing bằng trung vệ, hậu vệ biên, pivot và tiền vệ số 8.

## Scenario EP01 — Build-up vs High Press

Team A — 4-3-3
[Ảnh minh họa sân bóng]
Short build-up, positional support, third-man progression

Team B — 4-2-3-1
[Ảnh minh họa pressing]
High press, pressing traps, cover shadows

Mục tiêu: kiểm tra toàn bộ chuỗi tương tác từ thủ môn phát bóng đến khi thoát được pressing, bị đoạt bóng hoặc buộc phải chơi bóng dài.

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
    inPossession: "4-3-3";
    outOfPossession: "4-1-4-1";
    buildUpStyle: "SHORT";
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

[Ảnh minh họa: Goalplayer Value Added (GV+)]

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

- ST gây áp lực lên GK, điều chỉnh hướng chạy để che một đường chuyền.
- CAM khóa pivot hoặc áp sát khi bóng được phát.
- LW/RW định hướng pressing vào trung vệ tương ứng.
- Hai CDM giữ khoảng cách bảo vệ trung lộ.
- Hàng thủ dịch chuyển theo bóng, không tự động lao lên cùng lúc.

Cần bổ sung cơ chế:

| ID | Module | Trách nhiệm |
|---|---|---|
| EP01-A | Build-up Shape Generator | Sinh cấu trúc triển khai bóng |
| EP01-B | Goalkeeper Passing Scanner | Phân tích các lựa chọn phát bóng |
| EP01-C | Pressing Direction Controller | Điều khiển hướng áp sát |
| EP01-D | Passing Lane Availability | Đánh giá đường chuyền có thực sự mở |
| EP01-E | Defensive Line Synchronization | Đồng bộ hàng thủ đối phương |

### Phase 2 — Ball travels to Center-back

T = 2–4s

[Ảnh minh họa: Left Back Football]

GK chuyền cho LCB.

Ngay khi bóng rời chân:

1. LCB bắt đầu điều chỉnh hướng cơ thể.
2. ST đối thủ đổi hướng chạy để ép LCB về phía biên.
3. LW đối thủ thu hẹp đường chuyền về LB hoặc pivot.
4. CDM đội A kiểm tra phía sau vai trước khi di chuyển.
5. LCM đội A điều chỉnh vị trí để tạo phương án chuyền thứ ba.
6. RCB đội A giữ cấu trúc hỗ trợ phía xa.

Khi LCB nhận bóng, engine phải kiểm tra:

- Hướng bóng tới.
- Tốc độ bóng.
- Hướng thân người hiện tại.
- Khoảng cách và vận tốc đối thủ áp sát.
- Chân thuận.
- Đường chuyền an toàn.
- Không gian phía trước.
- Khả năng hỗ trợ của đồng đội.

Một lỗi quan trọng cần tránh: nếu LCB đã nhận bóng quay lưng và bị áp sát, engine không được mặc định cầu thủ có thể chuyền chính xác như khi đứng mở thân.

Bổ sung `Reception Pressure Model`:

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

---

### Phase 3 — Pressing Trap

T = 4–6s

[Ảnh minh họa pressing trap]

Đội B nhận thấy LCB đang bị giới hạn phương án chuyền.

ST tiếp tục pressing theo đường cong, CAM che pivot, winger khóa đường chuyền ra biên.

Đây không còn là pressing độc lập của từng cầu thủ. Đây là một collective pressing interaction.

Cần bổ sung:

- Pressing Trap Activation.
- Pressing Direction Assignment.
- Pressing Support Distance.
- Cover Shadow Coordination.
- Trap Closure Detection.
- Trap Escape Detection.
- Pressing Failure Recovery.

Một pressing trap chỉ thực sự thành công khi nhóm phòng ngự đồng thời kiểm soát được các phương án thoát bóng quan trọng. Không thể đánh giá thành công chỉ vì ST chạy tới gần người cầm bóng.

### Phase 4 — Team A tìm đường thoát

T = 6–9s

Đội A có một số phương án:

| Phương án | Chuỗi tương tác |
|---|---|
| Pass to pivot | LCB → CDM → xoay người hoặc chuyền tiếp |
| Pass to full-back | LCB → LB → winger hoặc midfielder |
| Switch | LCB → RCB → RB/RW |
| Third-man | LCB → LCM → CDM/forward |
| Carry | LCB dẫn bóng vượt tuyến pressing |
| Long pass | LCB/GK vượt qua tuyến pressing |

Mỗi phương án cần được đánh giá bằng thời gian và khả năng thực thi.

Ví dụ, pivot đang bị CAM che đường chuyền. Dù khoảng cách chỉ 8m, đây chưa chắc là đường chuyền khả dụng.

Ngược lại, LCM có thể đang đứng xa hơn nhưng có góc nhận bóng tốt, hướng thân mở và khả năng chuyển bóng ngay.

Bổ sung `Passing Option Evaluation`:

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

Quan trọng: phải dự đoán cả trạng thái sau khi nhận bóng. Một đường chuyền đến chân có thể hoàn thành nhưng khiến người nhận bị khóa hoàn toàn ở bước tiếp theo.

### Phase 5 — Successful Escape hoặc Turnover

Successful escape · Turnover

Có hai nhánh kết quả chính.

Nhánh A — Thoát pressing

- Người nhận có đủ không gian.
- Các cầu thủ hỗ trợ mở góc chuyền tiếp.
- Tuyến pressing đầu tiên bị vượt qua.
- Đội A chuyển sang progression.
- Đội B phải tái tổ chức defensive block.

Nhánh B — Mất bóng

- Defender interception hoặc receiver mất bóng.
- Đội A lập tức chuyển sang counterpress/recovery.
- Đội B đánh giá cơ hội phản công.
- Rest defence của đội A quyết định mức độ nguy hiểm.

Không được coi cả hai kết quả là thành công/thất bại tuyệt đối. Một pha chuyền ngang an toàn có thể là quyết định đúng nếu phương án tiến bóng có rủi ro quá lớn.

## 14.3. Ma trận phản ứng của toàn bộ 22 cầu thủ

Một vấn đề lớn: engine có thể mô phỏng tốt người cầm bóng nhưng 20 cầu thủ còn lại phản ứng rất nghèo nàn.

Phải kiểm tra từng cầu thủ theo vai trò và vị trí tương đối với bóng.

| Nhóm | Team A — build-up | Team B — high press |
|---|---|---|
| GK | Quét lựa chọn chuyền, hỗ trợ cấu trúc | Định hướng áp lực lên GK |
| CB trái | Nhận bóng, tạo góc thoát | Pressing và khóa đường chuyền |
| CB phải | Hỗ trợ, giữ rest defence | Giữ cấu trúc pressing |
| LB | Mở rộng hoặc tạo overload | Winger đối thủ theo dõi |
| RB | Hỗ trợ phía xa, giữ cân bằng | Winger đối thủ định hướng pressing |
| CDM | Tìm điểm nhận bóng | CAM che đường chuyền |
| LCM | Tạo third-man option | CDM đối thủ theo dõi |
| RCM | Hỗ trợ half-space | CDM đối thủ giữ vùng |
| LW | Kéo giãn hàng thủ | RB đối thủ điều chỉnh |
| RW | Chiếm vị trí nhận bóng | LB đối thủ điều chỉnh |
| ST | Ghim hàng thủ và tạo chiều sâu | CB đối thủ kiểm soát ST |

Đây là ma trận vai trò, không phải mapping cố định 1v1. Người phòng ngự phải thay đổi assignment khi cầu thủ tấn công đổi vị trí.

Yêu cầu: mỗi event phải xác định affectedPlayers, unaffectedPlayers và deferredPlayers. Như vậy có thể kiểm tra một sự kiện có đánh thức đúng nhóm cầu thủ hay không.

## 14.4. Interaction Dependency Graph

Các tương tác không độc lập. Một hành động có thể làm thay đổi tính hợp lệ của nhiều hành động khác.

Ví dụ:

```
GK releases ball
        ↓
Ball flight prediction
        ↙        ↘
LCB reception    Opponent pressing trigger
        ↓                ↓
Reception pressure    Pressing trap
        ↘        ↙
  Passing option evaluation
        ↓
Choose action
        ↙     ↓     ↘     ↘
Pass to pivot  Pass to fullback  Carry forward  Long pass
        ↓
Next interaction cycle
        ↓
World state commit
```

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
| F01 | Ball-centric AI | 21 cầu thủ chỉ chạy theo bóng |
| F02 | Formation magnet | Cầu thủ luôn bị kéo về điểm formation |
| F03 | Instant awareness | Cầu thủ biết mọi thứ ngay lập tức |
| F04 | Target oscillation | Đổi hướng liên tục vì target thay đổi |
| F05 | Pressing without coordination | Nhiều cầu thủ lao vào cùng một người |
| F06 | Fake passing lanes | Đường chuyền mở trên tọa độ nhưng bị che thực tế |
| F07 | Blind reception | Nhận bóng không quan tâm hướng thân người |
| F08 | Static marking | Kèm người cố định, không bàn giao |
| F09 | Duplicate runs | Nhiều đồng đội cùng chạy một hành lang |
| F10 | Reaction delay | Cầu thủ không phản ứng với event quan trọng |
| F11 | Instant tactical shift | Formation đổi ngay không có quá trình di chuyển |
| F12 | Resolver race condition | Kết quả phụ thuộc thứ tự xử lý cầu thủ |
| F13 | Endless press | Pressing liên tục bất kể stamina |
| F14 | Broken rest defence | Cả đội cùng dâng lên, không còn bảo vệ chiều sâu |
| F15 | Dead-end reception | Chuyền đến người nhận nhưng không có phương án tiếp theo |
| F16 | Deterministic perfection | Cầu thủ luôn chọn quyết định tối ưu bất kể năng lực |
| F17 | State flickering | Phase và tactical state liên tục bật tắt |
| F18 | Invalid intent continuation | Intent cũ vẫn thực thi sau khi điều kiện đã mất |

## 16. Bộ test EP01 mở rộng

| Test | Kịch bản | Chỉ số chính |
|---|---|---|
| EP01-T01 | GK phát bóng ngắn | Passing option validity |
| EP01-T02 | CB nhận bóng dưới áp lực | Reception quality |
| EP01-T03 | Pressing trap | Team synchronization |
| EP01-T04 | Pivot bị cover shadow | Lane validity |
| EP01-T05 | Third-man escape | Spatial progression |
| EP01-T06 | Full-back escape | Support network quality |
| EP01-T07 | Carry escape | Movement continuity |
| EP01-T08 | Long-ball escape | Aerial contest validity |
| EP01-T09 | Pressing interception | Turnover causality |
| EP01-T10 | Counterpress after turnover | Reaction latency |
| EP01-T11 | Opponent counterattack | Rest-defence integrity |
| EP01-T12 | Pressing failure | Defensive recovery |
| EP01-T13 | Repeated high press | Fatigue adaptation |
| EP01-T14 | Change pressing direction | Tactical instruction response |
| EP01-T15 | Same scenario, same seed | Replay repeatability |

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

G1 — Specification

- 22 cầu thủ có vai trò và context rõ ràng.
- Các event có trigger và affected-player rules.
- Có dependency graph.
- Có các nhánh thành công, thất bại và phương án thay thế.
- Có metric và failure condition.

G2 — Staging

- Chạy được EP01 từ đầu đến cuối.
- Không có intent xung đột chưa được giải quyết.
- Không có cập nhật phụ thuộc thứ tự cầu thủ.
- Interaction trace đầy đủ.
- Replay cùng seed cho kết quả có thể tái lập.
- Không hồi quy các test cũ.

G3 — Production

- Đạt tiêu chuẩn chất lượng đã hiệu chuẩn.
- Không có lỗi nghiêm trọng trong các nhánh tương tác.
- Performance nằm trong ngân sách.
- Evidence đầy đủ ở nhiều trạng thái trận đấu.

## 19. Hướng rà ngược tiếp theo

Sau EP01, cần kiểm tra các scenario có mức độ tương tác khác nhau. Không nên chỉ tối ưu build-up vì như vậy engine có thể rất tốt khi triển khai bóng nhưng vẫn thiếu tự nhiên ở các tình huống còn lại.

### Scenario roadmap — Đề xuất tiếp theo

1. EP01 — Build-up vs High Press [Đã đặc tả] — Kiểm tra cấu trúc triển khai, pressing, passing lanes và reaction.
2. EP02 — Positional Attack vs Low Block — Kiểm tra overload, rotation, pocket occupation, marking handover, cutback và box occupation.
3. EP03 — Transition & Counterattack — Kiểm tra mất bóng, counterpress, recovery run, rest defence và phản công hai chiều.
4. EP04 — Wing Attack & Defensive Overload — Kiểm tra overlap, underlap, 2v1, 3v2, crossing, cutback và defensive cover.
5. EP05 — Central Combination & Third-man — Kiểm tra one-two, third-man run, blindside run, wall pass và chuyển động đồng bộ.
6. EP06 — Direct Play & Aerial Contest — Kiểm tra long pass, target forward, aerial duel, second ball và defensive line reaction.
7. EP07 — Defensive Block & Pressing Trap — Kiểm tra compactness, pressing trigger, cover shadow, marking và defensive shifting.
8. EP08 — Late-game Tactical Adaptation — Kiểm tra fatigue, mental state, tactical tweaks, risk management và formation transitions.

Điểm cần giữ xuyên suốt: EP01–EP08 không phải tám engine khác nhau. Chúng là tám tình huống kiểm chứng cùng một Hybrid 11v11 Interaction Engine.

Tiếp theo là EP02 — Positional Attack vs Low Block. Đây là scenario rất quan trọng để phát hiện lỗi mà build-up test không thể phát hiện: cầu thủ đứng đúng vị trí nhưng không biết tạo lợi thế, di chuyển kéo giãn đối thủ hoặc phối hợp để phá vỡ một hàng thủ đã tổ chức.

---

## Ghi chú kết thúc trả lời thứ sáu + đính chính phạm vi

- EP01 kết thúc bằng câu "Tiếp theo là EP02 — Positional Attack vs Low Block. …" như trên; sau đó là các nút tác vụ của trả lời, rồi tới tin nhắn người dùng thứ bảy "Tiếp tục ko dừng lại.". Câu kết sang trả lời thứ bảy chính là câu trên. Trả lời thứ bảy mở đầu bằng "Tiếp tục từ EP02 và mở rộng thành chuỗi scenario kiểm thử xuyên suốt engine. Không dừng ở mô tả hành vi: mỗi scenario phải chỉ rõ 22 cầu thủ tham gia thế nào, intent nào được tạo, tương tác nào kích hoạt, resolver xử lý ra sao, trạng thái thế giới thay đổi thế nào và bằng chứng nào chứng minh hành vi đúng." và "Nguyên tắc xuyên suốt: EP02–EP08 là các bài kiểm thử của cùng một Hybrid 11v11 Engine, không phải các engine riêng. Giữ nguyên toàn bộ module đã đặc tả; phần mới chỉ được bổ sung và kết nối theo ADD_ONLY + NO_REGRESSION."
- **Đính chính:** báo cáo phần 1 của file này từng khẳng định trả lời 6 chứa EP01 + EP02–EP18 + mục "Phần tiếp theo: EP19" — SAI. Kiểm tra lại bằng ranh giới tin nhắn trên trang: trả lời 6 CHỈ chứa EP01 (§14–§19); sau câu kết EP02 là bộ nút tác vụ rồi tới tin nhắn "Tiếp tục ko dừng lại."; trả lời 7 mới chứa EP02–EP18; mục "Phần tiếp theo: EP19" nằm ở cuối trả lời 7, sau EP18, ngay trước tin nhắn "Tiếp" và trả lời 8 (EP19–EP28). Nhãn cũ trong catalog (trả lời 6 = EP01, 7 = EP02–EP18, 8 = EP19–EP28) là ĐÚNG và được giữ nguyên.

---

## PHỤ LỤC — Mục "Phần tiếp theo: EP19 — Match Realism Calibration" (KHÔNG thuộc trả lời thứ sáu)

Mục này nằm ở cuối **trả lời thứ bảy**, sau EP18, ngay trước tin nhắn người dùng "Tiếp" và trả lời thứ tám (mở đầu bằng tiêu đề "EP19 — Match Realism Calibration System"). Lưu ở đây vì nó chưa từng được lưu trong file EP19 ("Không lấy phần 'Phần tiếp theo: EP19' ở cuối trả lời thứ bảy (chỉ là tiêu đề nhắc)") hay file EP18. Đã đọc và kiểm chứng trực tiếp trên màn hình 2026-11-08 19:11–19:19 +07.

## Phần tiếp theo: EP19 — Match Realism Calibration

Sau khi hoàn thành tích hợp, cần một lớp calibration chuyên biệt để đối chiếu hành vi engine với bóng đá thực tế.

Calibration phải tách thành năm nhóm độc lập:

1. Temporal realism: nhịp chuyền, nhận bóng, pressing, chuyển trạng thái, phản ứng.
2. Spatial realism: khoảng cách đội hình, compactness, spacing, lane, cover.
3. Decision realism: chất lượng lựa chọn, thời gian quyết định, sai lầm có nguyên nhân.
4. Interaction realism: duel, collision, handover, overload, phối hợp.
5. Tactical realism: khả năng tạo lợi thế, thay đổi shape, thích nghi đối thủ.

Mỗi nhóm phải có dataset, metric, baseline và replay riêng. Không dùng một chỉ số tổng hợp duy nhất để che các lệch chuẩn riêng.

Đặc biệt, cần phân biệt hai mục tiêu:

- Behavioural fidelity: cầu thủ tương tác giống bóng đá thực tế.
- Game-specific fidelity: tái tạo những đặc trưng gameplay của từng game tham chiếu.

Hai mục tiêu này có thể khác nhau. Không được hy sinh tính hợp lý của bóng đá chỉ để bắt chước một cơ chế riêng của một game.
