# EP65 — Integrated Tactical Football Benchmark & Reference-Game Behaviour Mapping

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:30 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP65 đã trích hết: §65.1–§65.4 + mục "Tiến trình kiến trúc tiếp theo" (EP55–EP65) + câu cuối về EP66 (verbatim đầy đủ). Khối code TypeScript duy nhất (ReferenceBehaviourBenchmark) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- Với EP65, toàn bộ tin trả lời EP55 → EP65 đã được trích xong theo từng phần (EP55 §55.1–§55.12; EP56 §56.1–§56.10; EP57 §57.1–§57.10; EP58 §58.1–§58.10; EP59 §59.1–§59.10; EP60 §60.1–§60.9; EP61 §61.1–§61.8; EP62 §62.1–§62.8; EP63 §63.1–§63.8; EP64 §64.1–§64.8; EP65 §65.1–§65.4).
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP65 — Integrated Tactical Football Benchmark & Reference-Game Behaviour Mapping

EP65 bắt đầu một lớp kiểm định mới: so sánh hành vi engine với các nhóm hành vi thường thấy trong các dòng game bóng đá như FIFA 21, PES 2021, eFootball, FC và Football Manager.

Mục tiêu không phải clone cơ chế nội bộ không thể quan sát của những game đó. Mục tiêu là xác định hành vi cần đạt, cơ chế của engine hiện tại và bằng chứng cho thấy hành vi đó đã được mô phỏng.

## 65.1. Benchmark Dimensions

| Dimension | Hành vi cần kiểm định |
|---|---|
| Player Responsiveness | Cầu thủ phản ứng với tình huống |
| Ball Interaction | Chạm bóng và kiểm soát bóng |
| Tactical Movement | Di chuyển theo vai trò |
| Team Coordination | Phối hợp đồng đội |
| Defensive Behaviour | Jockey, marking, cover, press |
| Transition Behaviour | Phản công và hồi phục |
| Physical Interaction | Contact, momentum, balance |
| Match Intelligence | Đọc trận và điều chỉnh |
| Tactical Management | Thay đổi cấu trúc và instruction |
| Match Realism | Tính liên tục của trận đấu |

## 65.2. Reference Mapping Contract

```TypeScript
interface ReferenceBehaviourBenchmark {
  benchmarkId: string;

  referenceFamily:
    | "FIFA"
    | "PES"
    | "EFOOTBALL"
    | "EA_FC"
    | "FOOTBALL_MANAGER"
    | "FOOTBALL_REFERENCE";

  behaviourCategory: string;

  observableBehaviour: string;

  targetScenarioIds: string[];

  mappedModuleIds: string[];

  expectedOutcome: string;

  failureConditions: string[];

  evidenceReferences: string[];

  status:
    | "NOT_TESTED"
    | "IN_PROGRESS"
    | "PASSED"
    | "FAILED"
    | "NOT_COMPARABLE";
}
```

## 65.3. Không so sánh bằng cảm giác

Ví dụ: nếu muốn so sánh khả năng pressing, phải kiểm tra:

- Trigger.
- Hướng ép.
- Cự ly.
- Đồng bộ tuyến.
- Cover shadow.
- Hành động của người không trực tiếp pressing.
- Phản ứng của người cầm bóng.
- Khả năng thoát pressing.
- Chất lượng trạng thái sau pressing.

Không chỉ xem cầu thủ có chạy nhanh về phía người cầm bóng hay không.

## 65.4. Acceptance

Mỗi benchmark phải có:

- Reference behaviour.
- Scenario.
- Mapped engine modules.
- Trace.
- Comparison criteria.
- Known limitations.
- Regression result.

Không tuyên bố engine tốt hơn hoặc giống một game thương mại nếu chưa có dữ liệu so sánh tương ứng.

---

## Tiến trình kiến trúc tiếp theo

EP55–EP65: Từ hành vi đến khả năng chứng minh chất lượng

1. EP55–EP58: Event truth, nhận thức, thích nghi và học hỏi.
2. EP59–EP60: Calibration và full-match acceptance.
3. EP61–EP63: Performance, determinism và observability.
4. EP64: Simulation-to-visual synchronization.
5. EP65: Benchmark hành vi với các dòng game tham chiếu.

Câu cuối cùng của tin trả lời (verbatim):

"EP66 tiếp theo: Match Engine Data Architecture & Canonical Schema Registry — chuẩn hóa toàn bộ entity, state, event, intent, contract, version và migration để tránh việc hệ thống ngày càng mở rộng nhưng dữ liệu bị trùng, lệch cấu trúc hoặc hình thành nhiều nguồn sự thật cạnh tranh."
