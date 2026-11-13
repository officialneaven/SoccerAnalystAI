# EP25 — Automated Scenario Harness & Simulation Laboratory (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT chứa EP19–EP28 (bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP25 ngay sau EP24 và trước EP26. Trích bằng browser 2026-11-08 15:07–15:16 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP25 — Automated Scenario Harness & Simulation Laboratory" — KHỚP với danh mục. **4 [...] đã lấy bù hết 20:29 +07 (10/10 cùng EP36):** (1) khối mã mục 2 đầy đủ (teamConfigs: string[] rồi dòng trống rồi durationTicks); (2) câu sau khối mã mục 2 đầy đủ (dependency và tác động tới coverage); (3) interface SimulationFailurePackage đầy đủ; (4) câu sau khối mã mục 5 đầy đủ (causal proof). File này hiện không còn [...] nào trong nội dung.

---

# EP25 — Automated Scenario Harness & Simulation Laboratory

Từ đây, cần một môi trường chạy test độc lập với giao diện MatchViewer. MatchViewer là nơi quan sát; Scenario Harness mới là nơi điều khiển, chạy, lặp lại và đánh giá simulation.

## 1. Harness architecture

- SH01 Scenario Registry
- SH02 Scenario Initializer
- SH03 Match Configuration Loader
- SH04 Seed Controller
- SH05 Simulation Runner
- SH06 Event Capture
- SH07 State Snapshot Capture
- SH08 Interaction Trace Capture
- SH09 Assertion Engine
- SH10 Regression Comparator
- SH11 Failure Reproducer
- SH12 Evidence Packager

## 2. Scenario definition

```TypeScript
interface SimulationScenario {
  scenarioId: string;
  name: string;
  version: string;
  initialState: string;
  teamConfigs: string[];

  durationTicks: number;
  seed: number;

  enabledFeatures: string[];
  disabledFeatures: string[];

  expectedEvents: string[];
  forbiddenEvents: string[];

  invariants: string[];
  assertions: string[];

  capture: {
    worldSnapshots: boolean;
    interactionTraces: boolean;
    eventLog: boolean;
    playerDecisions: boolean;
    spatialData: boolean;
    performanceData: boolean;
  };
}
```

Không dùng disabledFeatures để âm thầm bỏ qua module bắt buộc. Nếu scenario cần tắt một tính năng, phải ghi rõ lý do, dependency và tác động tới coverage.

## 3. Scenario execution modes

| Mode | Purpose |
|---|---|
| Single run | Chạy một tình huống |
| Seed batch | Chạy nhiều seed |
| Replay | Tái hiện một tình huống đã lưu |
| A/B | So sánh hai phiên bản |
| Stress | Kiểm tra tải và số lượng interaction |
| Perturbation | Thay đổi thứ tự xử lý để kiểm tra determinism |
| Fault injection | Cố ý tạo điều kiện lỗi để kiểm tra khả năng phát hiện |
| Full match | Chạy toàn trận |

## 4. Fault injection examples

- Intent producer gửi target không hợp lệ.
- Dependency sử dụng state version cũ.
- Defender đổi marking trong lúc attacker đã commit run.
- Bóng đổi ownership trong khi một cầu thủ chuẩn bị chuyền.
- Một event bị phát hai lần.
- Một module không trả về candidate action.
- Một action bị interrupt ở thời điểm contact.
- Hai cầu thủ cùng tranh chấp một bóng.
- Tactical instruction mới xung đột với instruction cũ.
- Replay bị thay đổi thứ tự event listener.

Harness phải xác nhận engine phát hiện và xử lý lỗi, không chỉ xác nhận trận đấu vẫn tiếp tục.

## 5. Failure package

Mỗi lỗi phải tự động tạo một package:

```TypeScript
interface SimulationFailurePackage {
  failureId: string;
  scenarioId: string;
  testId: string;
  engineVersion: string;
  calibrationVersion: string;

  seed: number;
  failureTick: number;

  expected: unknown;
  actual: unknown;

  relevantPlayerIds: string[];
  relevantEventIds: string[];
  relevantTraceIds: string[];

  stateBefore: string;
  stateAfter: string;

  dependencyGraph: string;
  resolverDecisions: string[];

  suspectedOwnerModules: string[];
  reproductionInstructions: string[];
}
```

Đây là bằng chứng để tìm nguyên nhân, không phải hệ thống tự động kết luận module nào sai khi chưa có causal proof.
