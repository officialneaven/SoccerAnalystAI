# EP61 — Simulation Performance, Computational Budget & Real-time Scheduling

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:24–10:25 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP61 đã trích hết: §61.1–§61.8, ngay trước tiêu đề EP62. EP61 không có khối code nào trong chế độ đọc, nên không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP61 — Simulation Performance, Computational Budget & Real-time Scheduling

## 61.1. Mục tiêu

Sau khi mở rộng đến EP60, engine có thể có hàng trăm module, hàng nghìn intent, nhiều spatial queries và event-driven reactions.

Rủi ro tiếp theo: engine mô phỏng đúng nhưng không chạy ổn định ở tốc độ yêu cầu.

EP61 tối ưu hiệu năng mà không giảm độ trung thực.

Không được giải quyết performance bằng cách âm thầm giảm số cầu thủ, giảm tần suất tương tác, bỏ qua collision hoặc đơn giản hóa decision pipeline.

## 61.2. Performance Budget

Duy trì:

- Simulation: 30Hz.
- Tick budget: 33.333ms.
- Strategic decision cadence: 90 ticks.
- Local event-driven reaction: theo sự kiện, không phải đợi strategic cycle.
- Snapshot: 1Hz, chỉ phục vụ observability/UI.

Phân bổ ngân sách phải được đo thực tế. Không mặc định mỗi module có một phần ba mili giây hoặc một con số cố định khi chưa profiling.

## 61.3. Computational Workload

| Mã | Khối lượng | Cách xử lý |
|---|---|---|
| PC01 | World State Update | Incremental state updates |
| PC02 | Perception | Visibility cache và spatial queries |
| PC03 | Spatial Analysis | Broad-phase filtering |
| PC04 | Decision Generation | Event-driven activation |
| PC05 | Intent Resolution | Conflict indexing |
| PC06 | Movement | Reuse path data khi còn hợp lệ |
| PC07 | Physics | Spatial partitioning |
| PC08 | Collision | Broad-phase/narrow-phase |
| PC09 | Event Processing | Event batching có kiểm soát |
| PC10 | Replay Logging | Incremental append |
| PC11 | Analytics | Asynchronous derived computation |
| PC12 | UI Snapshot | Read-only projection |

## 61.4. Priority Scheduling

Không phải tất cả tác vụ đều có cùng mức ưu tiên.

| Mức | Tác vụ |
|---|---|
| P0 | Physics, rules, world commit, interaction validity |
| P1 | Active ball interactions, collision, emergency reactions |
| P2 | Critical tactical and defensive reactions |
| P3 | Normal player decisions and support |
| P4 | Non-critical tactical analysis |
| P5 | Analytics, visualization, historical summaries |

Việc phân tầng không được phép khiến một cầu thủ quan trọng bị bỏ qua chỉ vì ở xa bóng. Last defender, goalkeeper, runner sau lưng và các cầu thủ liên quan đến một đường chuyền nguy hiểm phải được đánh thức theo dependency graph.

## 61.5. Spatial Query Optimization

Dùng:

- Spatial hash/grid hoặc cấu trúc phù hợp với kích thước sân.
- Broad-phase candidate filtering.
- Narrow-phase exact checks.
- Cached neighborhood queries.
- Invalidation khi vị trí hoặc trạng thái liên quan thay đổi.

Cache chỉ được tái sử dụng khi dependency và state version còn hợp lệ.

## 61.6. Performance Failure Modes

| ID | Lỗi |
|---|---|
| PC-F01 | Bỏ qua cầu thủ xa bóng nhưng vẫn có vai trò chiến thuật |
| PC-F02 | Cache stale |
| PC-F03 | Event queue tăng không kiểm soát |
| PC-F04 | Full-world scan quá nhiều lần |
| PC-F05 | Analytics chặn simulation |
| PC-F06 | UI render ảnh hưởng tick |
| PC-F07 | Physics bị giảm độ chính xác âm thầm |
| PC-F08 | Scheduler tạo starvation |
| PC-F09 | Performance khác nhau theo thứ tự cập nhật agent |
| PC-F10 | Memory leak trong replay/event history |

## 61.7. Test Matrix

- PC-T01: 30Hz sustained simulation.
- PC-T02: High-density penalty-box interactions.
- PC-T03: 22 Player Agents active.
- PC-T04: Event burst.
- PC-T05: Full-match replay.
- PC-T06: Spatial-query stress.
- PC-T07: Long-running memory test.
- PC-T08: UI detached from simulation.
- PC-T09: Worst-case simultaneous reactions.
- PC-T10: Performance under multiple seeds.
- PC-T11: No skipped critical events.
- PC-T12: No regression EP01–EP60.

## 61.8. Acceptance Gates

- G1: Có workload inventory và performance budget.
- G2: Profiling chứng minh không bỏ qua tương tác quan trọng.
- G3: Duy trì tick budget theo tiêu chuẩn release đã xác định, không giảm tính năng hoặc độ chính xác âm thầm.

---

*Tiếp theo trong tin trả lời là EP62 — Simulation Determinism, Randomness Governance & Reproducibility.*
