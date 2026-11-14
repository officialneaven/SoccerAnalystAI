# EP58 — Team Tactical Memory & Collective Learning

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:19–10:20 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP58 đã trích hết: §58.1–§58.10, ngay trước tiêu đề EP59. Khối code TypeScript duy nhất (TacticalMemoryRecord) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP58 — Team Tactical Memory & Collective Learning

## 58.1. Mục tiêu

EP57 cho phép đội bóng thích nghi trong trận. EP58 bổ sung khả năng lưu giữ kinh nghiệm và duy trì những điều đã học qua các tình huống tiếp theo.

Phải phân biệt:

- Player Memory: kinh nghiệm và nhận thức của từng cầu thủ.
- Unit Memory: kinh nghiệm của một nhóm cầu thủ.
- Team Tactical Memory: kinh nghiệm chiến thuật toàn đội.
- Match Tactical Memory: lịch sử thích nghi trong trận hiện tại.
- Opponent Memory: thông tin đã quan sát về đối thủ.

Không cho phép một cầu thủ tự động biết toàn bộ kinh nghiệm của đồng đội. Thông tin phải được truyền qua quan sát, giao tiếp, tổ chức chiến thuật hoặc kinh nghiệm được chia sẻ.

## 58.2. Memory Layers

| Mã | Lớp | Phạm vi |
|---|---|---|
| TM01 | Individual Experience | Cầu thủ |
| TM02 | Role Experience | Kinh nghiệm trong role |
| TM03 | Unit Coordination Memory | Nhóm cầu thủ |
| TM04 | Team Tactical Memory | Toàn đội |
| TM05 | Opponent Behaviour Memory | Đối thủ |
| TM06 | Match Event Memory | Các sự kiện trong trận |
| TM07 | Adaptation Memory | Kết quả điều chỉnh |
| TM08 | Tactical Failure Memory | Những tình huống thất bại |

## 58.3. Tactical Memory Record

```TypeScript
interface TacticalMemoryRecord {
  memoryId: string;

  ownerType:
    | "PLAYER"
    | "UNIT"
    | "TEAM"
    | "MATCH";

  ownerId: string;

  memoryType:
    | "SUCCESSFUL_PATTERN"
    | "FAILED_PATTERN"
    | "OPPONENT_TENDENCY"
    | "ROLE_EXPERIENCE"
    | "COORDINATION_EXPERIENCE"
    | "TACTICAL_ADAPTATION";

  situationSignature: string;

  observedEventIds: string[];

  outcomeSummary: string;

  confidence: number;
  reliability: number;

  firstLearnedTick: number;
  lastReinforcedTick: number;

  decayState: number;

  applicabilityConditions: string[];

  memoryVersion: number;
}
```

## 58.4. Memory Formation

Một tình huống chỉ trở thành tactical memory khi:

- Có sự kiện thực tế.
- Có bối cảnh đủ rõ.
- Có thể xác định kết quả.
- Có liên hệ giữa hành vi và kết quả.
- Có mức confidence phù hợp.
- Không có bằng chứng mạnh cho một nguyên nhân khác.

Ví dụ: đội bóng ba lần thoát pressing thành công bằng third-man combination. Hệ thống có thể ghi nhận đây là một pattern có hiệu quả trong bối cảnh tương tự.

Không được học rằng third-man combination luôn tốt. Memory phải lưu điều kiện áp dụng: vị trí, pressing structure, receiver availability, khoảng cách hỗ trợ và chất lượng cầu thủ.

## 58.5. Memory Retrieval

Khi gặp tình huống mới, hệ thống tìm các memory tương đồng theo:

- Tactical phase.
- Spatial zone.
- Opponent structure.
- Player roles.
- Pressure context.
- Possession state.
- Game state.
- Physical readiness.

Memory chỉ tạo ra bằng chứng hoặc gợi ý. Quyết định hiện tại vẫn phải đi qua perception, candidate evaluation và resolver.

## 58.6. Memory Sharing

Một memory cá nhân không tự động trở thành memory toàn đội.

Cơ chế chia sẻ:

- Giao tiếp giữa cầu thủ.
- Unit tactical coordination.
- Team instruction.
- Training/familiarity đã có trong profile.
- Quan sát cùng một sự kiện.

Phải có độ trễ và độ tin cậy của thông tin truyền đạt.

## 58.7. Memory Decay & Invalidation

Memory có thể:

- Được củng cố.
- Giảm confidence.
- Hết hiệu lực.
- Bị thay thế.
- Bị bác bỏ bởi bằng chứng mới.

Ví dụ: đối thủ từng thường xuyên build-up qua cánh trái, nhưng sau khi đổi cấu trúc họ chuyển sang trung lộ. Memory cũ không được xóa lịch sử, nhưng phải giảm tính áp dụng.

## 58.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| TM-F01 | Mọi cầu thủ chia sẻ toàn bộ memory | Team omniscience |
| TM-F02 | Học từ một sự kiện | Overfitting |
| TM-F03 | Memory không có điều kiện áp dụng | Học sai |
| TM-F04 | Không decay | Dùng kinh nghiệm lỗi thời |
| TM-F05 | Memory tự quyết định hành động | Bypass decision pipeline |
| TM-F06 | Không lưu nguồn bằng chứng | Không audit được |
| TM-F07 | Memory của hai unit xung đột | Phối hợp sai |
| TM-F08 | Memory không phân biệt tương quan và nhân quả | Học sai chiến thuật |

## 58.9. Test Matrix

- TM-T01: Ghi nhớ pattern build-up thành công.
- TM-T02: Ghi nhớ pressing trap thất bại.
- TM-T03: Củng cố memory sau nhiều lần quan sát.
- TM-T04: Giảm confidence khi pattern không còn xuất hiện.
- TM-T05: Cầu thủ chia sẻ thông tin qua EP44.
- TM-T06: Unit memory không tự động truyền toàn đội.
- TM-T07: Truy xuất memory trong tình huống tương tự.
- TM-T08: Không áp dụng memory sai bối cảnh.
- TM-T09: Memory bị bác bỏ bởi bằng chứng mới.
- TM-T10: Same-seed replay.
- TM-T11: Không regression EP01–EP57.

## 58.10. Acceptance Gates

- G1: Memory có owner, source và applicability conditions.
- G2: Học hỏi có bằng chứng, có decay và không tạo omniscience.
- G3: Memory chỉ ảnh hưởng decision pipeline qua các cơ chế hợp lệ; không regression EP01–EP57.

---

*Tiếp theo trong tin trả lời là EP59 — Match Realism Calibration Lab & Causal Benchmarking.*
