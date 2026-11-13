# EP56 — Player Awareness, Scanning & Attention Budget

ADD_ONLY · NO_REGRESSION — Perception Intelligence

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:15–10:17 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP56 đã trích hết: §56.1–§56.10, ngay trước tiêu đề EP57. Cả hai khối code TypeScript (PlayerAttentionState và PerceivedEntityMemory) đều hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP56 — Player Awareness, Scanning & Attention Budget

ADD_ONLY · NO_REGRESSION — Perception Intelligence

## 56.1. Mục tiêu

EP56 giải quyết giới hạn nhận thức của cầu thủ: cầu thủ không thể quan sát, hiểu và xử lý mọi thứ trên sân cùng một lúc.

Một cầu thủ thực tế có thể:

- Quan sát bóng nhưng không thấy cầu thủ chạy sau lưng.
- Quét vai trước khi nhận bóng.
- Biết có đối thủ ở gần nhưng không biết chính xác vị trí hiện tại.
- Nhận ra một đường chuyền nhưng không nhận ra phương án thứ hai.
- Bị mất thông tin khi quay lưng hoặc bị cầu thủ khác che khuất.
- Nhận ra nguy hiểm muộn vì đang tập trung vào một nhiệm vụ khác.
- Đưa ra quyết định dựa trên thông tin đã cũ.

EP56 mở rộng P01–P10, đặc biệt là Scanning, Visual Field, Occlusion, Perception Confidence và Spatial Awareness.

Nguyên tắc: World State biết sự thật; Player Agent chỉ biết những gì perception của chính cầu thủ đó có thể cung cấp.

## 56.2. Phân biệt Ground Truth và Player Knowledge

| Dữ liệu | Ground Truth | Player Knowledge |
|---|---|---|
| Vị trí đối thủ | Chính xác trong simulation | Ước lượng theo lần quan sát |
| Vận tốc đối thủ | Chính xác | Dự đoán |
| Hướng cơ thể đối thủ | Chính xác | Có thể chưa quan sát |
| Ý định đối thủ | Không nhất thiết có sẵn | Suy luận từ hành vi |
| Vị trí bóng | Chính xác | Phụ thuộc tầm nhìn và nhận thức |
| Đường chuyền khả thi | Có thể tính từ toàn bộ state | Chỉ biết những phương án đã nhận thức |
| Mối đe dọa | Được tính từ world state | Được nhận diện với confidence riêng |

Không được truyền trực tiếp toàn bộ WorldState vào thuật toán ra quyết định của cầu thủ rồi chỉ thêm một biến awareness.

## 56.3. Attention Budget

Tạo AttentionBudgetManager.

Cầu thủ có giới hạn về:

- Khả năng tập trung.
- Số mục tiêu có thể theo dõi.
- Tốc độ chuyển hướng chú ý.
- Thời gian xử lý thông tin.
- Khả năng duy trì quan sát khi vận động mạnh.
- Khả năng phân bổ chú ý giữa bóng, đối thủ, đồng đội và không gian.

```TypeScript
interface PlayerAttentionState {
  playerId: string;

  primaryAttentionTarget?: string;
  secondaryAttentionTargets: string[];

  attentionCapacity: number;
  currentAttentionLoad: number;

  focusDistribution: {
    ball: number;
    opponent: number;
    teammate: number;
    space: number;
    tacticalContext: number;
  };

  cognitiveLoad: number;

  attentionState:
    | "FOCUSED"
    | "SCANNING"
    | "DIVIDED"
    | "OVERLOADED"
    | "REFOCUSING";

  lastAttentionShiftTick: number;
  version: number;
}
```

Các giá trị attention là mô hình nhận thức, không phải xác suất chắc chắn cầu thủ nhìn thấy một đối tượng.

## 56.4. Scanning Behaviour

Scanning phải có mục đích và phụ thuộc tình huống.

Các kiểu scanning:

| Mã | Kiểu | Mô tả |
|---|---|---|
| SC01 | Pre-reception Scan | Quan sát trước khi nhận bóng |
| SC02 | Shoulder Check | Kiểm tra phía sau |
| SC03 | Ball Tracking | Theo dõi bóng |
| SC04 | Opponent Tracking | Theo dõi đối thủ nguy hiểm |
| SC05 | Space Scanning | Tìm khoảng trống |
| SC06 | Support Scanning | Tìm đồng đội hỗ trợ |
| SC07 | Defensive Scanning | Theo dõi runner và mối đe dọa |
| SC08 | Goalkeeper Scanning | Quan sát bóng, hàng thủ và người chạy chỗ |
| SC09 | Post-action Scan | Đánh giá tình huống sau hành động |
| SC10 | Reorientation Scan | Khôi phục thông tin sau khi đổi hướng |

Scanning không phải animation ngẫu nhiên. Nó phải liên kết với mục tiêu ra quyết định.

Ví dụ:

- Trước khi nhận bóng, tiền vệ có thể shoulder check để xác định đối thủ phía sau.
- Khi đang dẫn bóng tốc độ cao, khả năng quan sát chi tiết có thể bị hạn chế.
- Khi bóng ở xa, hậu vệ có thể chuyển chú ý sang runner thay vì nhìn bóng liên tục.

## 56.5. Perception Memory

Mỗi cầu thủ cần lưu thông tin quan sát gần nhất, không chỉ snapshot hiện tại.

```TypeScript
interface PerceivedEntityMemory {
  entityId: string;

  estimatedPosition: Vector2;
  estimatedVelocity: Vector2;

  estimatedOrientation?: number;

  lastObservedTick: number;

  confidence: number;

  observationSource:
    | "DIRECT_VISUAL"
    | "PERIPHERAL"
    | "TEAMMATE_SIGNAL"
    | "RECENT_TRACK"
    | "INFERENCE";

  visibility:
    | "VISIBLE"
    | "PARTIALLY_OCCLUDED"
    | "OCCLUDED"
    | "OUT_OF_VIEW";

  predictionUncertainty: number;
}
```

Thông tin cũ phải suy giảm độ tin cậy theo thời gian và mức độ biến động của đối tượng.

Không được tự động cập nhật vị trí đối thủ thành vị trí Ground Truth khi đối thủ đang bị che khuất.

## 56.6. Attention Switching

Chuyển hướng chú ý cũng có chi phí thời gian.

Ví dụ:

- Cầu thủ đang tập trung theo dõi bóng.
- Một tiền đạo đối phương bắt đầu chạy sau lưng.
- Cầu thủ phòng ngự nhận tín hiệu từ chuyển động ngoại vi.
- Chuyển hướng chú ý.
- Nhận diện runner.
- Tạo Defensive Responsibility.
- Bắt đầu tracking hoặc handover.

Không cho phép phát hiện, nhận diện và phản ứng tất cả trong cùng một tick nếu không có cơ chế phản ứng tức thời hợp lệ.

Tuy nhiên, không được biến attention thành độ trễ cứng cho mọi hành động. Các phản ứng đơn giản có thể được kích hoạt từ thông tin đã có sẵn.

## 56.7. Awareness Quality

Đánh giá nhận thức phải đa chiều:

- Information freshness.
- Visibility.
- Occlusion.
- Scan timing.
- Attention allocation.
- Prediction confidence.
- Perception error.
- Reaction opportunity.

Không tạo một điểm awareness duy nhất để trực tiếp nhân vào toàn bộ kỹ năng cầu thủ.

## 56.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| PA-F01 | Cầu thủ biết toàn bộ World State | Awareness toàn tri |
| PA-F02 | Scanning ngẫu nhiên | Chuyển động đầu không có mục đích |
| PA-F03 | Không có perception memory | Đối thủ biến mất khỏi nhận thức tức thời |
| PA-F04 | Thông tin cũ không giảm confidence | Phản ứng theo vị trí lỗi thời |
| PA-F05 | Attention không có giới hạn | Cầu thủ theo dõi mọi thứ |
| PA-F06 | Mọi cầu thủ scan cùng lúc | Hành vi đồng loạt giả tạo |
| PA-F07 | Không xét vận động | Quan sát không phù hợp trạng thái cơ thể |
| PA-F08 | Perception trực tiếp sửa World State | Sai ownership |
| PA-F09 | Scanning tạo độ trễ cứng | Cầu thủ phản ứng chậm bất hợp lý |
| PA-F10 | Không có trace nhận thức | Không thể giải thích quyết định sai |

## 56.9. Test Matrix

- PA-T01: Tiền vệ nhận bóng trong tư thế quay lưng.
- PA-T02: Shoulder check trước khi nhận bóng.
- PA-T03: Runner xuất hiện sau lưng hậu vệ.
- PA-T04: Đối thủ bị che khuất bởi cầu thủ khác.
- PA-T05: Cầu thủ đang sprint phải quan sát bóng.
- PA-T06: Cầu thủ theo dõi bóng và bỏ lỡ runner.
- PA-T07: Nhận tín hiệu từ teammate communication EP44.
- PA-T08: Thông tin đối thủ trở nên stale.
- PA-T09: Goalkeeper theo dõi bóng và người chạy chỗ.
- PA-T10: Cầu thủ thay đổi hướng và phải tái định hướng perception.
- PA-T11: Attention overload trong khu vực đông người.
- PA-T12: Cùng tình huống nhưng cầu thủ có profile scanning khác nhau.
- PA-T13: Perception confidence ảnh hưởng candidate selection.
- PA-T14: Không sử dụng hidden opponent intent.
- PA-T15: Same-seed perception replay.
- PA-T16: Không regression EP01–EP55.

## 56.10. Acceptance Gates

- G1: Ground Truth và Player Knowledge tách biệt.
- G2: Quyết định có thể truy ngược thông tin mà cầu thủ thực sự nhận thức.
- G3: Không có omniscient AI; không regression EP01–EP55.

---

*Tiếp theo trong tin trả lời là EP57 — Adaptive Opponent Interaction & Tactical Counter-Adaptation.*
