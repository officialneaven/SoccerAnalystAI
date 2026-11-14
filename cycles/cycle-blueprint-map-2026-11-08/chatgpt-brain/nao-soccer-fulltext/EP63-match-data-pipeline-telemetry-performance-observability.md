# EP63 — Match Data Pipeline, Telemetry & Performance Observability

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:27–10:28 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP63 đã trích hết: §63.1–§63.8, ngay trước tiêu đề EP64. Khối code TypeScript duy nhất (SimulationTelemetryRecord) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP63 — Match Data Pipeline, Telemetry & Performance Observability

## 63.1. Mục tiêu

EP63 tạo hệ thống quan sát engine xuyên suốt trận đấu.

Không chỉ lưu kết quả cuối cùng. Phải có khả năng xem:

- Tại tick nào quyết định được tạo.
- Module nào tạo intent.
- Vì sao các intent khác bị từ chối.
- Player Agent đã nhận thức được gì.
- World State thay đổi ra sao.
- Hành động được thực thi như thế nào.
- Kết quả được gán thành event và statistic nào.

## 63.2. Telemetry Layers

| Mã | Lớp | Nội dung |
|---|---|---|
| OB01 | Tick Telemetry | Tick duration, stage timing |
| OB02 | Player Telemetry | Player state and decisions |
| OB03 | Ball Telemetry | Trajectory and contact |
| OB04 | Tactical Telemetry | Formation, roles, instructions |
| OB05 | Interaction Telemetry | Intents, arbitration, duels |
| OB06 | Spatial Telemetry | Zones, lanes, control |
| OB07 | Physical Telemetry | Fatigue, velocity, balance |
| OB08 | Event Telemetry | Canonical and raw events |
| OB09 | Statistical Telemetry | Attribution and metrics |
| OB10 | System Telemetry | Memory, CPU, scheduling |

## 63.3. Observability Data Contract

```TypeScript
interface SimulationTelemetryRecord {
  telemetryId: string;

  matchId: string;
  tick: number;

  moduleId: string;
  entityId?: string;

  recordType:
    | "STATE"
    | "DECISION"
    | "INTENT"
    | "EXECUTION"
    | "EVENT"
    | "PERFORMANCE"
    | "ERROR";

  worldStateVersion: number;

  relatedIntentIds: string[];
  relatedEventIds: string[];

  payloadReference: string;

  recordedAtSimulationTick: number;
}
```

Không ghi toàn bộ World State lặp lại ở mọi telemetry record. Dùng version reference, delta và snapshot có kiểm soát.

## 63.4. Observability Modes

- Live Monitor: quan sát simulation hiện tại.
- Player Inspector: xem một cầu thủ.
- Ball Inspector: xem tương tác bóng.
- Tactical Inspector: xem tổ chức đội.
- Event Explorer: xem timeline sự kiện.
- Causal Explorer: xem nguyên nhân.
- Performance Profiler: xem chi phí tính toán.
- Statistical Audit: xác minh thống kê.
- Replay Comparison: so sánh hai lần chạy.

EP43 sở hữu giao diện và logic replay/debugger; EP63 cung cấp telemetry và dữ liệu quan sát. Không tạo debugger thứ hai.

## 63.5. Data Retention

Phân biệt:

- Raw event: không âm thầm ghi đè.
- High-frequency telemetry: có retention policy.
- Key snapshots: lưu tại các checkpoint.
- Full replay: lưu theo manifest.
- Derived analytics: có thể tái tạo từ nguồn.
- Error evidence: phải giữ theo chính sách audit.

## 63.6. Failure Modes

| ID | Lỗi |
|---|---|
| OB-F01 | Telemetry làm chậm simulation |
| OB-F02 | Dữ liệu thiếu state version |
| OB-F03 | Không truy được intent |
| OB-F04 | Derived analytics không có source |
| OB-F05 | Log bị ghi đè |
| OB-F06 | Event timeline không đồng bộ match clock |
| OB-F07 | Không phân biệt simulation time và wall-clock time |
| OB-F08 | Snapshot không nhất quán |

## 63.7. Test Matrix

- OB-T01: Telemetry cho mọi critical interaction.
- OB-T02: Player decision trace.
- OB-T03: Ball contact trace.
- OB-T04: Tactical instruction trace.
- OB-T05: Event-to-statistics trace.
- OB-T06: Performance telemetry overhead.
- OB-T07: Replay comparison.
- OB-T08: Snapshot consistency.
- OB-T09: Long-match retention.
- OB-T10: Evidence reconstruction.
- OB-T11: No regression EP01–EP62.

## 63.8. Acceptance Gates

- G1: Telemetry contracts và ownership rõ ràng.
- G2: Critical interaction có thể được kiểm tra mà không cần suy đoán từ video.
- G3: Observability không làm sai timing hoặc kết quả simulation.

---

*Tiếp theo trong tin trả lời là EP64 — Visual Match Representation, Motion Continuity & Animation Synchronization.*
