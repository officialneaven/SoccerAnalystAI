# EP11 — Goalkeeper as an Integrated Player Agent (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18 (mở đầu bằng "Tiếp tục từ EP02 và mở rộng thành chuỗi scenario kiểm thử xuyên suốt engine…"), phần EP11 ngay sau EP10 và trước EP12. Trích bằng browser 2026-11-08 14:03–14:07 +07. Không dùng Ctrl+F (chỉ cuộn trang).
- Ghi chú: tiêu đề đầy đủ trên trang là "EP11 — Goalkeeper as an Integrated Player Agent" — KHỚP với danh mục; tên "Goalkeeper Save, Deflection & Rebound Ownership" do lần trích trước báo là SAI, không có phần nào mang tên đó trong đoạn. Không có câu nào bị cắt [...].

---

# EP11 — Goalkeeper as an Integrated Player Agent

Thủ môn không nên là một module chỉ có `saveShot()`. GK phải là một Player Agent có perception, positioning, decision, movement, ball interaction, duels và team coordination riêng.

## 1. Goalkeeper interaction matrix

| Domain | Behaviour |
|---|---|
| Positioning | Goal-centering, angle reduction, depth adjustment |
| Perception | Ball tracking, shot preparation, screen detection |
| Decision | Hold line, advance, rush out, stay |
| Shot response | Set position, dive, parry, catch |
| Aerial | Claim, punch, retreat |
| 1v1 | Delay, narrow angle, commit |
| Distribution | Throw, roll, short pass, long kick |
| Sweeper | Cover space behind defensive line |
| Coordination | Organize backline and restart shape |
| Recovery | Return to goal after emergency action |

## 2. Goalkeeper decision architecture

- GK01 Goal Threat Perception
- GK02 Goal-centering Controller
- GK03 Shot Trajectory Estimator
- GK04 Save Technique Selector
- GK05 Catch vs Parry Evaluator
- GK06 One-on-one Controller
- GK07 Sweeper Keeper Controller
- GK08 Cross Claim Evaluator
- GK09 Goalkeeper Distribution
- GK10 Goalkeeper Recovery
- GK11 Defensive Line Communication
- GK12 Rebound Threat Evaluator

GK phải lựa chọn giữa catch và parry theo tốc độ, hướng bóng, độ khó, khả năng giữ bóng, traffic và nguy cơ rebound. Không được mặc định mọi cú sút đều có một phản ứng save duy nhất.

## 3. Test matrix

- GK-T01: Shot trung tâm.
- GK-T02: Shot góc gần.
- GK-T03: Shot góc xa.
- GK-T04: Shot bị che khuất.
- GK-T05: Deflection.
- GK-T06: Rebound sau parry.
- GK-T07: 1v1.
- GK-T08: Through-ball sau lưng hàng thủ.
- GK-T09: Cross vào near-post.
- GK-T10: Cross vào far-post.
- GK-T11: Aerial crowd.
- GK-T12: Short distribution dưới pressing.
- GK-T13: Long distribution.
- GK-T14: Sweeper action ngoài box.
- GK-T15: GK advance cuối trận.
- GK-T16: Same-seed replay.
