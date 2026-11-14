# EP19 — Match Realism Calibration System (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), EP19 là phần đầu tiên của trả lời đó. Không lấy phần "Phần tiếp theo: EP19" ở cuối trả lời thứ bảy (chỉ là tiêu đề nhắc). Trích bằng browser 2026-11-08 14:24–14:30 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP19 — Match Realism Calibration System" — KHỚP với danh mục. Các câu bị cắt ngắn trong khung xem văn bản đã được đọc đầy đủ trực tiếp trên trang khi cuộn, không còn chỗ nào phải đánh [...]. Trang có hiện thông báo "Cửa sổ ngữ cảnh đã đầy" nhưng nội dung EP19 nằm phía trên thông báo đó và vẫn đọc được.

---

# EP19 — Match Realism Calibration System

EP19 là lớp hiệu chỉnh chất lượng hành vi cho toàn bộ engine. Nó không tạo ra một AI hoặc physics engine mới. Nó đo lường, tìm nguyên nhân sai lệch và điều chỉnh các module đang tồn tại.

Mục tiêu là giải quyết một vấn đề quan trọng: một trận đấu có thể chạy đúng logic nhưng vẫn không giống bóng đá thật.

Ví dụ:

- Cầu thủ chuyền đúng người nhưng chuyền quá sớm.
- Defender áp sát đúng người nhưng sai góc.
- Winger chạy đúng lane nhưng không biết khi nào nên giữ width.
- Midfielder hỗ trợ đúng vị trí nhưng khoảng cách không hợp lý.
- Đội hình chuyển trạng thái đúng nhưng toàn đội di chuyển đồng loạt như robot.
- Cầu thủ luôn chọn phương án tối ưu, khiến trận đấu thiếu sai lầm và thiếu tính cá nhân.

## 1. Calibration architecture

Sơ đồ Mermaid, các nút theo thứ tự hiển thị trên trang:

Reference Match Data → Reference Event Normalizer → Comparable Event Dataset
Engine Match Replay → Engine Event Normalizer → Comparable Event Dataset
Comparable Event Dataset → Metric Extraction → Behavioural Comparison → Deviation Classification → Causal Diagnosis → Calibration Proposal → Controlled A/B Replay → Improvement without Regression? — Yes → Accept Calibration → Versioned Calibration Profile; — No → Reject / Investigate

Các thành phần:

- CAL01 Reference Data Ingestion
- CAL02 Event Normalization
- CAL03 Match Context Alignment
- CAL04 Behaviour Metric Extractor
- CAL05 Distribution Comparator
- CAL06 Deviation Classifier
- CAL07 Causal Diagnosis
- CAL08 Parameter Calibration
- CAL09 A/B Replay Controller
- CAL10 Regression Guard
- CAL11 Calibration Profile Registry
- CAL12 Calibration Confidence Evaluator

## 2. Năm nhóm realism

### CAL-A — Temporal Realism

Đo thời gian và nhịp tương tác.

| Metric | Ý nghĩa |
|---|---|
| time_to_scan | Thời gian từ khi xuất hiện tình huống đến hành vi scanning |
| time_to_decision | Thời gian từ perception đến decision |
| time_to_execute | Thời gian từ quyết định đến hành động |
| ball_release_interval | Khoảng cách thời gian giữa các lần chuyền |
| support_arrival_time | Thời gian teammate đến vị trí hỗ trợ |
| defensive_reaction_delay | Độ trễ phản ứng phòng ngự |
| transition_duration | Thời gian hoàn tất chuyển trạng thái |
| action_commitment_duration | Thời gian duy trì một hành động |
| pressing_synchronization | Mức đồng bộ thời điểm pressing |
| movement_speed_profile | Phân phối tốc độ theo hành động |

Không đặt mục tiêu mọi cầu thủ phản ứng càng nhanh càng tốt. Phản ứng nhanh nhưng thiếu quan sát hoặc không phù hợp tình huống cũng là sai.

### CAL-B — Spatial Realism

Đo phân bố và quan hệ không gian.

| Metric | Ý nghĩa |
|---|---|
| team_length | Chiều dài đội hình |
| team_width | Chiều rộng đội hình |
| line_spacing | Khoảng cách giữa các tuyến |
| unit_spacing | Khoảng cách giữa các cầu thủ cùng unit |
| support_distance | Khoảng cách hỗ trợ |
| defensive_compactness | Độ compact của đội phòng ngự |
| lane_separation | Mức phân tách các lane |
| box_occupation_distribution | Phân bố người trong penalty area |
| rest_defence_coverage | Độ phủ bảo vệ khi tấn công |
| space_control_duration | Thời gian kiểm soát một vùng |

Phải phân tích theo phase, possession state, ball location và tactical configuration. Không so sánh compactness của low block với high press như cùng một mục tiêu.

### CAL-C — Decision Realism

Đo chất lượng lựa chọn.

| Metric | Ý nghĩa |
|---|---|
| candidate_action_count | Số phương án khả thi |
| selected_action_context_validity | Mức phù hợp context của phương án chọn |
| decision_confidence | Độ tin cậy của quyết định |
| risk_acceptance | Mức chấp nhận rủi ro |
| option_rejection_reason | Lý do loại bỏ phương án |
| decision_under_pressure | Chất lượng quyết định dưới áp lực |
| decision_under_fatigue | Chất lượng quyết định khi mệt |
| anticipation_accuracy | Khả năng dự đoán tình huống |
| mistake_causal_validity | Sai lầm có nguyên nhân hợp lý |
| decision_variation | Độ đa dạng quyết định trong cùng loại tình huống |

Một cầu thủ có thể chọn sai nhưng vẫn phải là một quyết định có thể giải thích. Không sử dụng random error để làm trận đấu trông tự nhiên.

### CAL-D — Interaction Realism

Đo tương tác giữa các cầu thủ và bóng.

- 1v1 engagement distance.
- Defender approach angle.
- Jockey-to-tackle transition.
- Shielding success context.
- Aerial contest positioning.
- Collision avoidance quality.
- Marking handover timing.
- Pressing support timing.
- Third-man coordination.
- Rebound reaction.
- Loose-ball competition.
- Goalkeeper intervention timing.

### CAL-E — Tactical Realism

Đo mức độ chiến thuật được thể hiện bằng hành vi thực tế.

- Formation state adherence.
- Role responsibility adherence.
- Tactical instruction execution.
- Overload creation.
- Overload conversion.
- Defensive displacement.
- Pressing trap effectiveness.
- Counterpress coordination.
- Transition shape recovery.
- Tactical adaptation effectiveness.
- Opponent response quality.
- Tactical effectiveness by player.

Phân biệt: Formation adherence không có nghĩa là cầu thủ phải đứng đúng vị trí formation mọi thời điểm. Một cầu thủ rời vị trí để tạo lợi thế có thể đang thực hiện đúng chiến thuật.

## 3. Calibration phải dựa trên phân phối, không dựa trên một con số trung bình

Ví dụ khi đo thời gian chuyền bóng:

Không chỉ đo:

```typescript
meanPassInterval = 2.4;
```

Phải lưu:

```typescript
interface BehaviourDistribution {
  metricId: string;
  sampleCount: number;

  mean: number;
  median: number;
  standardDeviation: number;

  p05: number;
  p25: number;
  p75: number;
  p95: number;

  contextDimensions: Record<string, string>;
  sampleQuality: number;
}
```

Phải phân tầng dữ liệu theo:

- Position.
- Role.
- Player attributes.
- Match phase.
- Pressure level.
- Ball zone.
- Fatigue.
- Tactical instruction.
- Opponent structure.

Nếu chỉ dùng trung bình toàn trận, engine có thể đạt con số đẹp nhưng vẫn có hành vi sai nghiêm trọng ở những tình huống cụ thể.

## 4. Calibration diagnosis

Khi metric lệch, hệ thống phải truy tìm nguyên nhân trước khi điều chỉnh.

Ví dụ: support_arrival_time quá chậm.

Không được lập tức tăng tốc độ chạy của toàn bộ cầu thủ. Phải phân tích:

1. Support intent được tạo muộn?
2. Perception không phát hiện nhu cầu hỗ trợ?
3. Candidate position được chọn quá xa?
4. Path planner tránh đường quá mức?
5. Movement commitment không cho phép đổi hướng?
6. Acceleration hoặc stamina không phù hợp?
7. Tactical instruction làm giảm ưu tiên?
8. Resolver liên tục trì hoãn intent?
9. Cầu thủ phải tránh collision?
10. Metric đang đo sai điểm bắt đầu hoặc kết thúc?

Mỗi calibration change phải chỉ ra module chịu trách nhiệm và causal evidence.

## 5. Calibration profile

```typescript
interface CalibrationProfile {
  profileId: string;
  version: string;
  engineVersion: string;

  scope:
    | "GLOBAL"
    | "TEAM"
    | "PLAYER"
    | "POSITION"
    | "ROLE"
    | "SCENARIO";

  contextFilters: Record<string, unknown>;

  parameters: Record<string, number>;

  sourceEvidenceIds: string[];
  baselineVersion: string;

  regressionResults: string[];
  confidence: number;

  status:
    | "PROPOSED"
    | "TESTING"
    | "ACCEPTED"
    | "REJECTED"
    | "DEPRECATED";
}
```

Calibration phải version hóa. Không sửa trực tiếp một bộ tham số đang được dùng để benchmark mà không lưu lại phiên bản cũ.
