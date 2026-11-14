# EP13 — Match Rhythm, Decision Timing & Naturalness (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại."), phần EP13 ngay sau EP12 và trước EP14. Trích bằng browser 2026-11-08 14:09–14:10 +07. Không dùng Ctrl+F.
- Ghi chú: các câu hiển thị đầy đủ trong khung xem văn bản, không bị cắt ngắn, không cần đánh [...].

---

EP13 — Match Rhythm, Decision Timing & Naturalness

Một engine có thể đúng luật, đúng vị trí và có đầy đủ action nhưng vẫn không giống bóng đá nếu nhịp tương tác không tự nhiên.

Ví dụ:

- Chuyền bóng liên tục quá nhanh.
- Cầu thủ nhận bóng rồi quyết định ngay lập tức dù đang quay lưng.
- Defender phản ứng ngay khi bóng vừa rời chân người chuyền.
- Mọi cầu thủ luôn chạy tối đa tốc độ.
- Không có nhịp dừng, quan sát, giữ bóng hoặc điều chỉnh cơ thể.
- Tất cả các quyết định đều tối ưu hoàn hảo.

1. Decision timing model

Bổ sung:

DT01 Decision Readiness
DT02 Action Preparation
DT03 Visual Scanning Delay
DT04 Perception-to-Decision Latency
DT05 Decision Commitment
DT06 Action Execution Window
DT07 Action Interruptibility
DT08 Reaction Time Variation
DT09 Fatigue Decision Degradation
DT10 Pressure-induced Decision Degradation

Phải tách ba khái niệm:

| Khái niệm | Ý nghĩa |
|---|---|
| Perception latency | Thời gian để nhận biết tình huống |
| Decision latency | Thời gian để lựa chọn hành động |
| Execution latency | Thời gian chuẩn bị và thực hiện |

Không gộp cả ba thành một reactionDelay.

2. Decision quality

Chất lượng quyết định chịu ảnh hưởng bởi:

- Player attributes.
- Awareness.
- Anticipation.
- Composure.
- Technique.
- Tactical familiarity.
- Current pressure.
- Information confidence.
- Physical readiness.
- Decision time available.

Không tạo lỗi bằng random penalty. Nếu cầu thủ đưa ra quyết định sai, trace phải giải thích được vì sao: thiếu thông tin, đọc sai tình huống, bị áp lực, lựa chọn phương án khó, hoặc không đủ thời gian.

3. Test matrix

DT-T01: Nhận bóng quay lưng.
DT-T02: Nhận bóng khi bị áp sát.
DT-T03: Đối thủ thay đổi hướng áp sát bất ngờ.
DT-T04: Cầu thủ scanning trước khi nhận bóng.
DT-T05: Cầu thủ không scanning.
DT-T06: Decision window rất ngắn.
DT-T07: Fatigue làm giảm execution quality.
DT-T08: Composure ảnh hưởng quyết định dưới áp lực.
DT-T09: Action bị interrupt.
DT-T10: Player giữ bóng để chờ support.
DT-T11: Cầu thủ đưa ra quyết định không tối ưu nhưng hợp lý.
DT-T12: Same seed replay.
