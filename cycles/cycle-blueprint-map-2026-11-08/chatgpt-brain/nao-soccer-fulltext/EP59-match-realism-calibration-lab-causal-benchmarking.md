# EP59 — Match Realism Calibration Lab & Causal Benchmarking

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:21–10:22 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP59 đã trích hết: §59.1–§59.10, ngay trước tiêu đề EP60. EP59 không có khối code nào trong chế độ đọc, nên không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP59 — Match Realism Calibration Lab & Causal Benchmarking

## 59.1. Mục tiêu

Đến EP58, kiến trúc đã có nhiều hệ thống mô phỏng tương tác, chiến thuật, nhận thức, thể chất và thích nghi.

Nhưng có một rủi ro rất lớn:

Một engine có nhiều tính năng không đồng nghĩa với một engine mô phỏng bóng đá tốt.

EP59 tạo môi trường kiểm định thực tế, nơi mỗi hành vi được đánh giá bằng:

- Cấu trúc nguyên nhân.
- Tính hợp lý chiến thuật.
- Khả năng thực thi vật lý.
- Tính liên tục của tương tác.
- Sự khác biệt giữa cầu thủ và đội bóng.
- Phản ứng của đối thủ.
- Kết quả thống kê.
- Khả năng tái lập.

Không được dùng việc tăng hoặc giảm trọng số để che giấu lỗi cơ chế.

## 59.2. Calibration Dimensions

| Mã | Chiều | Câu hỏi |
|---|---|---|
| CR01 | Tactical Realism | Hành vi có hợp lý chiến thuật không? |
| CR02 | Spatial Realism | Cầu thủ có chiếm lĩnh không gian hợp lý không? |
| CR03 | Interaction Realism | Cầu thủ có tương tác tự nhiên không? |
| CR04 | Physical Realism | Chuyển động và tiếp xúc có hợp lý không? |
| CR05 | Decision Realism | Quyết định có phù hợp thông tin và tình huống không? |
| CR06 | Temporal Realism | Timing có hợp lý không? |
| CR07 | Collective Realism | Các cầu thủ có phối hợp như một đội không? |
| CR08 | Individual Realism | Cầu thủ có bản sắc riêng không? |
| CR09 | Opponent Realism | Đối thủ có phản ứng hợp lý không? |
| CR10 | Statistical Realism | Thống kê có phản ánh sự kiện thực tế không? |
| CR11 | Match Flow Realism | Trận đấu có nhịp độ tự nhiên không? |
| CR12 | Causal Integrity | Mọi kết quả có nguyên nhân truy được không? |

## 59.3. Reference Scenario Library

Mỗi tình huống benchmark phải có:

- Scenario ID.
- Starting World State.
- Tactical Configuration.
- Player Profiles.
- Opponent Configuration.
- Random Seed.
- Expected Behavior Range.
- Forbidden Outcomes.
- Metrics.
- Trace Requirements.
- Regression Baseline.

Ví dụ:

| Mã | Tình huống |
|---|---|
| CR-S01 | Build-up trước high press |
| CR-S02 | Build-up trước mid block |
| CR-S03 | Positional attack trước low block |
| CR-S04 | Overload-to-isolate |
| CR-S05 | Third-man combination |
| CR-S06 | Counterattack |
| CR-S07 | Defensive recovery |
| CR-S08 | Through-ball và offside |
| CR-S09 | Wing crossing và box occupation |
| CR-S10 | Cutback attack |
| CR-S11 | Aerial duel |
| CR-S12 | Goalkeeper parry và rebound |
| CR-S13 | Pressing trap |
| CR-S14 | Late-game game management |
| CR-S15 | Opponent tactical adaptation |
| CR-S16 | Fatigue-dependent interaction |
| CR-S17 | Set-piece interaction |
| CR-S18 | Full-match stress test |

## 59.4. Calibration Method

Mỗi lỗi phải được xử lý theo thứ tự:

- Xác định hành vi sai.
- Tìm event và state version liên quan.
- Truy ngược causal graph.
- Xác định module tạo ra nguyên nhân.
- Phân biệt lỗi perception, decision, intent, arbitration, execution, physics hoặc interpretation.
- Tạo root-cause report.
- Đề xuất sửa đúng module owner.
- Chạy lại scenario.
- Chạy regression.
- Lưu evidence.

Không được bắt đầu bằng cách điều chỉnh hàng loạt hệ số.

## 59.5. Multi-seed Testing

Một seed duy nhất không đủ để xác nhận realism.

Phải phân biệt:

- Same-seed deterministic replay: kiểm tra tính tái lập.
- Multi-seed variation: kiểm tra phân phối hành vi.
- Controlled perturbation: kiểm tra độ nhạy với thay đổi nhỏ.
- Scenario stress test: kiểm tra điều kiện cực đoan.
- Cross-profile test: so sánh cầu thủ và đội bóng khác nhau.

Không yêu cầu tất cả seed cho kết quả giống nhau. Chỉ yêu cầu cùng seed, cùng cấu hình, cùng engine version phải tái lập đúng.

## 59.6. Distribution-based Acceptance

Không chỉ đánh giá average.

Mỗi metric quan trọng phải có:

- Mean.
- Median.
- P10.
- P90.
- P95.
- Variance.
- Outlier rate.
- Context stratification.

Ví dụ với pass lead:

Không chỉ đo mean lead.

Phải phân tích theo sprint run, diagonal run, turning receiver, pressured reception, pass type và fatigue.

Phải phân biệt lead do người chuyền chọn, lead do receiver movement và lead do execution deviation.

Một metric đạt trung bình không được phép che giấu một nhóm tình huống thất bại nghiêm trọng.

## 59.7. Quality Gates

Không có điểm tổng duy nhất có thể bù trừ mọi lỗi.

Một scenario chỉ được chấp nhận nếu:

- Không có lỗi luật nghiêm trọng.
- Không có lỗi vật lý nghiêm trọng.
- Không có causal break.
- Không có hidden-information leak.
- Không có resolver bypass.
- Không có regression chưa xử lý.
- Metrics nằm trong phạm vi chấp nhận đã được định nghĩa.
- Evidence đầy đủ.

## 59.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| CR-F01 | Chỉ benchmark bằng mean | Che giấu outlier |
| CR-F02 | Chỉnh weight để ép metric | Không sửa root cause |
| CR-F03 | Chỉ test một seed | Không thấy độ biến thiên |
| CR-F04 | Chỉ đánh giá visual | Hành vi bên dưới sai |
| CR-F05 | Không lưu baseline | Không phát hiện regression |
| CR-F06 | Không phân loại theo context | Kết luận sai |
| CR-F07 | Đánh giá bằng điểm tổng | Một lỗi nghiêm trọng bị che |
| CR-F08 | Không lưu evidence | Không thể xác nhận hoàn thành |

## 59.9. Test Matrix

- CR-T01: Same-seed replay.
- CR-T02: Multi-seed behavior distribution.
- CR-T03: Controlled perception perturbation.
- CR-T04: Controlled movement perturbation.
- CR-T05: Controlled passing perturbation.
- CR-T06: Tactical profile comparison.
- CR-T07: Player personality comparison.
- CR-T08: Fatigue comparison.
- CR-T09: Opponent adaptation comparison.
- CR-T10: Statistical truth validation.
- CR-T11: Full-match stress.
- CR-T12: Regression baseline comparison.
- CR-T13: Severe failure preservation.
- CR-T14: Causal root-cause report completeness.
- CR-T15: Evidence-based release gate.

## 59.10. Acceptance Gates

- G1: Benchmark scenarios, expected behavior ranges và failure criteria được định nghĩa.
- G2: Có multi-seed, causal diagnosis và regression baseline.
- G3: Không release khi còn lỗi nghiêm trọng dù điểm trung bình tốt.

---

*Tiếp theo trong tin trả lời là EP60 — Full Match Behavioral Acceptance & Simulation Release Contract.*
