# EP57 — Adaptive Opponent Interaction & Tactical Counter-Adaptation

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:18–10:19 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP57 đã trích hết: §57.1–§57.10, ngay trước tiêu đề EP58. Cả hai khối code TypeScript (OpponentBehaviourPattern và TacticalAdaptationProposal) cùng sơ đồ Adaptation Pipeline đều hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP57 — Adaptive Opponent Interaction & Tactical Counter-Adaptation

## 57.1. Mục tiêu

EP57 mở rộng Opponent Manager OM01–OM08 và C26 Opponent Manager Simulation.

Mục tiêu là làm cho đối thủ có khả năng nhận diện, ghi nhớ và phản ứng với các mẫu hành vi lặp lại của đội kia.

Ví dụ:

- Đối thủ liên tục triển khai bóng qua một hậu vệ biên.
- Đội phòng ngự nhận ra xu hướng này.
- Họ điều chỉnh hướng pressing để ép bóng sang phía còn lại.
- Đội tấn công nhận ra pressing trap.
- Đội tấn công thay đổi cách build-up.
- Đối thủ lại điều chỉnh theo phương án mới.

Đây là quá trình thích nghi hai chiều, không phải hệ thống tự động biết trước chiến thuật của đối thủ.

## 57.2. Adaptation Pipeline

```
OBSERVED MATCH EVENTS
        |
        v
BEHAVIOR PATTERN DETECTION
        |
        v
PATTERN CONFIDENCE
        |
        v
TACTICAL WEAKNESS / THREAT ASSESSMENT
        |
        v
COUNTER-ADAPTATION PROPOSAL
        |
        v
TACTICAL INSTRUCTION ARBITRATION
        |
        v
PLAYER / UNIT EXECUTION
        |
        v
OUTCOME EVALUATION
        |
        v
TACTICAL MEMORY UPDATE
```

Mọi nhận định về đối thủ phải xuất phát từ dữ liệu có thể quan sát được. Không đọc trực tiếp hidden tactical instructions hoặc hidden player intents của đội đối phương.

## 57.3. Opponent Behaviour Pattern

```TypeScript
interface OpponentBehaviourPattern {
  patternId: string;

  observedTeamId: string;

  patternType:
    | "BUILD_UP_SIDE_BIAS"
    | "PASSING_ROUTE_BIAS"
    | "RUNNING_CHANNEL_BIAS"
    | "PRESSING_TRIGGER"
    | "DEFENSIVE_LINE_TENDENCY"
    | "TRANSITION_TENDENCY"
    | "SET_PIECE_PATTERN"
    | "PLAYER_BEHAVIOUR_PATTERN";

  observedEventIds: string[];

  firstObservedTick: number;
  lastObservedTick: number;

  occurrenceCount: number;
  confidence: number;

  alternativeExplanations: string[];

  status:
    | "UNCONFIRMED"
    | "EMERGING"
    | "CONFIRMED"
    | "OUTDATED"
    | "INVALIDATED";
}
```

Một hành vi xảy ra một lần không đủ để kết luận đó là chiến thuật cố định.

## 57.4. Tactical Adaptation Proposal

Mỗi đề xuất điều chỉnh phải nêu:

- Vấn đề được phát hiện.
- Bằng chứng quan sát.
- Độ tin cậy.
- Hành động đề xuất.
- Lợi ích kỳ vọng.
- Rủi ro.
- Chi phí chuyển đổi.
- Điều kiện hủy.
- Thời gian đánh giá lại.

```TypeScript
interface TacticalAdaptationProposal {
  proposalId: string;

  proposingTeamId: string;
  targetOpponentId: string;

  detectedPatternIds: string[];

  proposedInstructions: string[];

  expectedBenefits: string[];
  expectedRisks: string[];

  confidence: number;
  urgency: number;

  adaptationCost: number;

  validUntilTick?: number;

  cancellationConditions: string[];

  status:
    | "PROPOSED"
    | "APPROVED"
    | "REJECTED"
    | "ACTIVE"
    | "EVALUATING"
    | "REVERTED"
    | "EXPIRED";
}
```

## 57.5. Counter-Adaptation

Đối thủ cũng phải nhận diện được khi chiến thuật của mình bị khai thác.

Ví dụ:

- Đội A liên tục overload cánh phải.
- Đội B dịch chuyển hàng thủ sang cánh phải.
- Đội A chuyển sang overload-to-isolate.
- Đội B nhận ra cánh xa đang bị khai thác.
- Đội B điều chỉnh vị trí tiền vệ trụ và hậu vệ biên.
- Đội A tìm phương án thứ ba.

Không được để hai đội liên tục đổi chiến thuật mỗi vài tick. Phải có thời gian nhận diện, đánh giá, quyết định, thực thi và quan sát kết quả.

## 57.6. Adaptation Confidence & Delay

Confidence cần phụ thuộc:

- Số lần quan sát.
- Tính nhất quán của pattern.
- Chất lượng perception.
- Tình huống có lặp lại hay không.
- Khả năng có lời giải thích khác.
- Mức độ thay đổi của đối thủ.

Adaptation delay phải phân biệt:

- Delay nhận diện.
- Delay ra quyết định.
- Delay truyền instruction.
- Delay tổ chức đội hình.
- Delay thực thi.

Không dùng một con số delay chung cho tất cả.

## 57.7. Adaptation Effectiveness

Một thay đổi chiến thuật không mặc định thành công.

Theo dõi:

- Pattern occurrence trước và sau.
- Không gian đối thủ tạo được.
- Số lần pressing trap thành công.
- Khả năng tiến triển của đối thủ.
- Chất lượng cơ hội.
- Chi phí vị trí của đội thích nghi.
- Khoảng trống mới do điều chỉnh tạo ra.

Nếu đối thủ đã thay đổi hành vi, pattern cũ phải được cập nhật hoặc hết hiệu lực.

## 57.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| OA-F01 | Đọc hidden tactics | Đối thủ toàn tri |
| OA-F02 | Kết luận từ một sự kiện | Adaptation sai |
| OA-F03 | Không có adaptation delay | Thay chiến thuật tức thời |
| OA-F04 | Hai đội đổi chiến thuật liên tục | Tactical oscillation |
| OA-F05 | Không đánh giá hiệu quả | Điều chỉnh không có học hỏi |
| OA-F06 | Không ghi nhận chi phí adaptation | Điều chỉnh miễn phí |
| OA-F07 | Pattern cũ không hết hiệu lực | Phản ứng theo dữ liệu lỗi thời |
| OA-F08 | Adaptation bypass instruction arbitration | Xung đột tactical state |
| OA-F09 | Đối thủ chỉ có một phương án phản ứng | Hành vi máy móc |
| OA-F10 | Không có alternative explanation | Nhận diện nhầm chiến thuật |

## 57.9. Test Matrix

- OA-T01: Nhận diện build-up lệch một cánh.
- OA-T02: Nhận diện đường chuyền xuyên tuyến lặp lại.
- OA-T03: Điều chỉnh pressing trap.
- OA-T04: Đội tấn công đổi phương án build-up.
- OA-T05: Đội phòng ngự phản ứng với overload-to-isolate.
- OA-T06: Nhận diện pattern giả do tình huống ngẫu nhiên.
- OA-T07: Adaptation confidence tăng theo bằng chứng.
- OA-T08: Pattern hết hiệu lực khi đối thủ thay đổi.
- OA-T09: Counter-adaptation hai chiều.
- OA-T10: Tactical oscillation prevention.
- OA-T11: Adaptation có chi phí tổ chức.
- OA-T12: Đánh giá adaptation effectiveness.
- OA-T13: Không đọc hidden opponent intent.
- OA-T14: Same-seed deterministic replay.
- OA-T15: Không regression EP01–EP56.

## 57.10. Acceptance Gates

- G1: Pattern detection, adaptation proposal và instruction arbitration có ownership riêng.
- G2: Đối thủ thích nghi từ bằng chứng quan sát được, có độ trễ và chi phí hợp lý.
- G3: Hai đội có thể thích nghi qua nhiều chu kỳ mà không bị tactical oscillation; không regression EP01–EP56.

---

*Tiếp theo trong tin trả lời là EP58 — Team Tactical Memory & Collective Learning.*
