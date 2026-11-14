# EP21 — Match Data Intelligence & Event Analytics (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP21 ngay sau EP20 và trước EP22. Trích bằng browser 2026-11-08 14:38–14:50 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP21 — Match Data Intelligence & Event Analytics" — KHỚP với danh mục. Sơ đồ Mermaid ở mục 1 trên trang chỉ hiển thị sơ đồ đã dựng, không hiển thị mã nguồn Mermaid — bản trích trình bày đúng các nút và luồng như trang hiển thị. Cả hai khối mã TypeScript (MatchEvent, MetricDefinition) và các câu bị cắt trong chế độ xem trợ năng đã được đọc trọn vẹn trực tiếp trên trang, không còn chỗ nào phải đánh [...].

---

# EP21 — Match Data Intelligence & Event Analytics

Một engine mô phỏng bóng đá cần có khả năng giải thích tại sao trận đấu diễn ra như vậy. Không chỉ lưu tỷ số, số cú sút hay tỷ lệ chuyền bóng.

EP21 xây dựng lớp dữ liệu trận đấu từ cùng một nguồn sự thật: committed world state và interaction events.

## 1. Analytics architecture

[Sơ đồ Mermaid như hiển thị trên trang — các nút và luồng: Committed World State, Interaction Trace và Rule Events → Event Collector → Canonical Match Event Stream → Event Classification → Metric Aggregation → Spatial Analytics, Tactical Analytics, Player Analytics, Team Analytics → Match Viewer. Trang chỉ hiển thị sơ đồ đã dựng, không hiển thị mã nguồn Mermaid, nên trình bày đúng các nút và luồng như trang hiển thị.]

### Module list

- MI01 Canonical Event Collector
- MI02 Event Classification
- MI03 Possession Sequence Analyzer
- MI04 Passing Network Analyzer
- MI05 Spatial Event Analyzer
- MI06 Player Contribution Analyzer
- MI07 Tactical Pattern Analyzer
- MI08 Defensive Action Analyzer
- MI09 Transition Analyzer
- MI10 Chance Quality Analyzer
- MI11 Match Timeline
- MI12 Metric Provenance
- MI13 Analytics Snapshot Builder
- MI14 Replay-to-Analytics Linker

## 2. Canonical match event

Mỗi event phải có ID, timestamp, tick, state version và causal links.

```TypeScript
interface MatchEvent {
  eventId: string;
  matchId: string;
  tick: number;
  gameTime: number;

  eventType: string;
  eventSubtype?: string;

  teamId?: string;
  playerId?: string;
  relatedPlayerIds: string[];

  ballPosition?: Vector2;
  startPosition?: Vector2;
  endPosition?: Vector2;

  phase: string;
  possessionState: string;

  parentEventIds: string[];
  interactionTraceId?: string;

  preStateVersion: number;
  postStateVersion: number;

  outcome: string;
  tags: string[];
}
```

Không được tạo một event analytics độc lập nếu nó không thể truy ngược về interaction hoặc committed state tương ứng.

## 3. Analytics cần có

### Possession intelligence

- Possession sequences.
- Possession duration.
- Possession start/end zones.
- Progression direction.
- Ball circulation.
- Possession under pressure.
- Turnover causes.
- Possession value progression.

### Passing intelligence

- Pass map.
- Pass network.
- Passing lanes.
- Line-breaking passes.
- Defender-bypass passes.
- Pass-to-feet.
- Through-ball attempts.
- Switches.
- Progressive passes.
- Passes into pressure.
- Passes creating third-man opportunities.

### Spatial intelligence

- Heatmap.
- Action zones.
- Average positions by phase.
- Occupancy map.
- Space creation.
- Space exploitation.
- Defensive coverage.
- Pressure map.
- Passing lane availability.
- Box occupation.

### Defensive intelligence

- Pressure events.
- Pressing triggers.
- Pressing trap success.
- Interceptions.
- Tackles.
- Marking handovers.
- Covering actions.
- Defensive line breaks.
- Counterpress recoveries.
- Defensive transition failures.

### Attacking intelligence

- Overloads.
- Runs behind defensive line.
- Half-space occupation.
- Cutback opportunities.
- Cross targets.
- Box arrivals.
- Rebound attacks.
- Third-man combinations.
- Shot creation sequences.

## 4. Metric provenance

Một chỉ số phải giải thích được cách nó được tính.

```TypeScript
interface MetricDefinition {
  metricId: string;
  name: string;
  version: string;

  inputEventTypes: string[];
  requiredFields: string[];

  calculationMethod: string;
  aggregationMethod: string;

  filters: Record<string, unknown>;
  exclusions: string[];

  sourceModuleIds: string[];
  validationTests: string[];
}
```

Ví dụ Progressive Pass phải có định nghĩa rõ về:

- Điểm xuất phát.
- Điểm kết thúc.
- Hướng tiến công.
- Khoảng cách tiến lên.
- Trường hợp chuyền ngang nhưng tạo progression qua vị trí receiver.
- Cách xử lý chuyền vượt tuyến hoặc đổi cánh.

Không được đổi định nghĩa metric giữa các trận mà vẫn so sánh như cùng một dữ liệu.

## 5. Match Viewer integration

Các biểu đồ, bản đồ và timeline phải lấy dữ liệu từ cùng một analytics snapshot.

| UI component | Data source |
|---|---|
| 2D pitch | Spatial analytics |
| Heatmap | Player location snapshots |
| Pass map | Canonical pass events |
| Pressure map | Pressure events |
| Ball movement map | Ball trajectory and touch events |
| Tactical phase | Phase state history |
| Event log | Canonical match event stream |
| Player popup | Player analytics |
| Team statistics | Team aggregation |
| Replay controls | Match event timeline |

Click một event phải cho phép truy cập interaction trace và replay đúng tình huống. Ví dụ click một đường chuyền bị chặn phải xem được:

- Người chuyền đã nhìn thấy gì.
- Các phương án chuyền khả thi.
- Defender nào khóa lane.
- Vì sao phương án khác bị loại.
- Tại tick nào intent được commit.
- Bóng bị intercept thế nào.
