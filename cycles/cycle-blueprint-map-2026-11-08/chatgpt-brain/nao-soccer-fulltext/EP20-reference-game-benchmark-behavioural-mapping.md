# EP20 — Reference Game Benchmark & Behavioural Mapping (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ tám (chứa EP19–EP28, bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP20 ngay sau EP19 và trước EP21. Trích bằng browser 2026-11-08 14:30–14:38 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP20 — Reference Game Benchmark & Behavioural Mapping" — KHỚP với danh mục. Các câu dài bị cắt ngắn trong khung xem chữ đã được đọc đủ trực tiếp trên màn hình bằng cách cuộn tới từng đoạn (đoạn mở đầu, ghi chú dưới bảng, đoạn sau mục FM, ghi chú mục 4, ghi chú mục 5 và toàn bộ khối mã TypeScript ở mục 3), không còn chỗ nào phải đánh [...].

---

# EP20 — Reference Game Benchmark & Behavioural Mapping

Mục tiêu EP20 là xác định chính xác engine cần học hỏi gì từ từng game tham chiếu. Không biến việc so sánh thành nhận xét chung kiểu “FIFA đã nhanh hơn” hoặc “PES thật hơn”.

## 1. Benchmark dimensions

| Dimension | FIFA 21 | PES 2021 | eFootball | FC 26 | FM26 | FM27 |
|---|---|---|---|---|---|---|
| Player movement | Reference | Reference | Reference | Reference | Reference | Reference |
| Ball interaction | Reference | Reference | Reference | Reference | Reference | Reference |
| 1v1 duel | Reference | Reference | Reference | Reference | Reference | Reference |
| Team tactics | Reference | Reference | Reference | Reference | Reference | Reference |
| Off-ball behaviour | Reference | Reference | Reference | Reference | Reference | Reference |
| Tactical adaptation | Reference | Reference | Reference | Reference | Reference | Reference |
| Match simulation | Reference | Reference | Reference | Reference | Reference | Reference |
| Decision realism | Reference | Reference | Reference | Reference | Reference | Reference |

Bảng này là phạm vi benchmark, không phải khẳng định game nào thắng ở từng hạng mục. Muốn chấm điểm phải có replay, tình huống tương đương và evidence.

## 2. Behavioural benchmark categories

### FIFA 21 / EA SPORTS FC 26

Cần benchmark:
- Player response khi đổi hướng.
- Ball carrier responsiveness.
- Dribbling variation.
- Skill move execution.
- Defensive jockeying.
- Physical contact.
- Passing and shooting execution.
- Player switching và team control nếu sau này có input simulation.
- Animation-independent gameplay interaction.

### PES 2021 / eFootball

Cần benchmark:
- Ball shielding.
- First-touch control.
- Body orientation.
- Momentum and turning.
- Physical duel.
- Ball trapping.
- Player movement continuity.
- Defensive positioning.
- Contact outcomes.
- Ball physics interaction.

### Football Manager 26 / FM27

Cần benchmark:
- Tactical role behaviour.
- In/out-of-possession formation.
- Off-ball movement.
- Pressing and defensive compactness.
- Role interaction.
- Tactical instruction persistence.
- Opponent adaptation.
- Tactical effectiveness.
- Late box arrival.
- Passing risk and line-breaking.
- Fatigue-dependent movement.
- Team shape changes.

Không sao chép nguyên xi một hệ thống điều khiển hoặc cơ chế độc quyền. Chỉ trích xuất hành vi quan sát được và biểu diễn bằng các module độc lập của engine.

## 3. Reference behaviour record

```TypeScript
interface ReferenceBehaviour {
  referenceId: string;
  game: string;
  gameVersion: string;

  scenarioId: string;
  observedBehaviour: string;

  preconditions: Record<string, unknown>;
  eventSequence: string[];

  playerRoles: string[];
  spatialContext: Record<string, unknown>;

  expectedInteraction: string;
  observedOutcome: string;

  captureEvidenceIds: string[];
  confidence: number;

  mappedFeatures: string[];
  limitations: string[];
}
```

Một record chỉ được đánh dấu VERIFIED khi có evidence đủ rõ. Không suy luận cơ chế nội bộ của game chỉ từ một video ngắn.

## 4. Benchmark scorecard

Chấm riêng từng chiều:
- behavioural_similarity
- spatial_similarity
- temporal_similarity
- interaction_similarity
- tactical_similarity
- decision_similarity
- physical_plausibility
- causal_explainability

Không tạo điểm tổng hợp duy nhất ngay từ đầu. Nếu cần tổng điểm, phải công khai trọng số và giữ nguyên điểm từng chiều để tránh che khuất lỗi.

## 5. Cross-game feature mapping

| Behaviour | Engine mapping |
|---|---|
| PES shielding | IB04, IB05, DV02 |
| FIFA/FC dribbling | IB06–IB08, B25–B28 |
| PES body orientation | M07, B01–B03 |
| FM dual formations | C23, TS01–TS08 |
| FM role transitions | C24, T12 |
| FM line-breaking passing | A26, A27, IB13–IB18 |
| FM half-space runs | A23, OB13 |
| FM defensive stepping-up | D26, DB10, DB11 |
| FC/FIFA 1v1 defending | D31, DV01 |
| FM late box arrival | A31, A35, C30 |
| FM tactical tweaks | C21, C22, C31, C32 |
| FM tactical effectiveness | C27 |
| FM27 fatigue-dependent movement | B31, M11, DT09 |

Mapping chỉ là điểm kết nối. Một behaviour có thể cần nhiều module, và một module có thể phục vụ nhiều behaviour.
