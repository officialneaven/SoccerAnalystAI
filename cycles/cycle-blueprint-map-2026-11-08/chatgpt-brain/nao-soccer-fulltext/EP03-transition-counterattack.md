# EP03 — Transition & Counterattack (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP03 ngay sau EP02 và trước EP04. Trích bằng browser 2026-11-08 13:28–13:32 +07.
- Ghi chú: các câu bị cắt ngắn trong khung xem tự động ban đầu đã được lấy lại đầy đủ qua khung xem văn bản, nên toàn văn không còn chỗ nào đánh dấu [...]. Sơ đồ Mermaid ở mục 5 chỉ ghi lại nhãn các nút theo thứ tự hiển thị.

---

# EP03 — Transition & Counterattack

Scenario tiếp theo

Attack ↔ Defence

Mục tiêu: Mô phỏng khoảnh khắc chuyển trạng thái sau khi đổi quyền kiểm soát bóng. Đây là một trong những bài test quan trọng nhất vì nó buộc toàn bộ 22 cầu thủ phản ứng đồng thời, nhưng không được phản ứng giống nhau.

## 1. Scenario configuration

| Thành phần | Team A | Team B |
|---|---|---|
| Formation | 4-3-3 | 4-2-3-1 |
| Trạng thái ban đầu | Positional attack | Low/mid block |
| Khi mất bóng | Counterpress hoặc recovery | Counterattack hoặc secure possession |
| Khi đoạt bóng | Counterattack hoặc secure | Counterpress hoặc defensive recovery |
| Risk | Contextual | Contextual |
| Ưu tiên | Đọc tình huống và quyết định nhanh | Khai thác khoảng trống chuyển trạng thái |

EP03 không mặc định rằng cứ đoạt bóng là phản công, hoặc cứ mất bóng là counterpress.

## 2. Bốn loại transition khác nhau

### T1 — Immediate counterpress

Điều kiện:
- Bóng vừa đổi chủ.
- Đối phương đang ở tư thế nhận bóng khó.
- Có đủ cầu thủ gần bóng.
- Rest defence còn kiểm soát được đường phản công.

Hành vi:
- Cầu thủ gần bóng áp sát người cầm bóng hoặc khóa đường thoát.
- Cầu thủ thứ hai che passing lane.
- Cầu thủ thứ ba bảo vệ hướng thoát còn lại.
- Các cầu thủ xa bóng giữ cấu trúc, không chạy tất cả về bóng.
- Backline đánh giá nguy cơ bóng vượt qua tuyến đầu.

### T2 — Recovery and defensive reorganization

Điều kiện:
- Đối phương đã kiểm soát bóng.
- Counterpress không còn có lợi.
- Cấu trúc đội bị kéo giãn hoặc có nguy cơ bị xuyên tuyến.

Hành vi:
- Người gần bóng trì hoãn hướng tiến công.
- Các cầu thủ khác chạy về goal-side.
- Tuyến giữa khôi phục khoảng cách dọc và ngang.
- Hậu vệ ưu tiên bảo vệ khu vực nguy hiểm, không chạy theo bóng một cách mù quáng.

### T3 — Immediate counterattack

Điều kiện:
- Bóng được đoạt ở vị trí có thể tiến công.
- Đối thủ chưa kịp khôi phục defensive shape.
- Có ít nhất một phương án tiến bóng khả thi.
- Risk của hành động phù hợp với game state.

Hành vi:
- Người đoạt bóng đánh giá carry, pass, through-ball hoặc giữ bóng.
- Runner gần nhất có thể chạy chiều sâu.
- Runner thứ hai hỗ trợ half-space hoặc wide channel.
- Cầu thủ xa bóng có thể kéo giãn block.
- Một số cầu thủ giữ rest defence thay vì cùng lao lên.

### T4 — Secure possession

Điều kiện:
- Không có counterattack lane an toàn.
- Người nhận bóng chịu áp lực.
- Đội cần khôi phục cấu trúc.
- Đối phương đã khép khoảng trống.

Hành vi:
- Ưu tiên pass an toàn, shielding hoặc giữ bóng.
- Các cầu thủ tạo support triangle.
- Team shape dần ổn định.
- Chỉ chuyển sang progression khi có cơ hội thực tế.

## 3. 22-player reaction model

Không sử dụng quy tắc "đổi possession → cả đội đổi formation ngay".

Mỗi cầu thủ nhận một TransitionResponseContext riêng:

TypeScript
```
interface TransitionResponseContext {
  transitionId: string;
  teamId: string;
  playerId: string;
  previousTeamState: "ATTACK" | "DEFENCE" | "TRANSITION";
  newTeamState: "ATTACK" | "DEFENCE" | "TRANSITION";
  transitionType: "COUNTERPRESS" | "RECOVERY" | "COUNTERATTACK" | "SECURE_POSSESSION";
  triggerEventId: string;
  ballPosition: Vector2;
  ballCarrierId?: string;
  nearestOpponentId?: string;
  restDefenceState: RestDefenceState;
  responseRole: "PRESS" | "COVER" | "RECOVER" | "RUN" | "SUPPORT" | "HOLD";
  targetPosition: Vector2;
  priority: number;
  reactionDelayMs: number;
  mustRecoverLane?: string;
  isCounterpressEligible: boolean;
  isCounterattackOpportunity: boolean;
  decisionDeadlineTick: number;
  contextVersion: number;
}
```

Các giá trị số phải được lấy từ engine và calibration; không mặc định các ngưỡng khoảng cách hoặc thời gian.

Ví dụ khi Team A mất bóng ở right half-space:
- RW: có thể áp sát người nhận bóng nếu ở gần và có góc tiếp cận phù hợp.
- RCM: khóa đường chuyền vào central midfielder.
- RB: đánh giá có nên counterpress hay phải giữ vị trí chống wide counter.
- CDM: bảo vệ central lane và đường chuyền xuyên tuyến.
- RCB: kiểm soát ST đối phương và khoảng trống phía sau.
- LCB: cân bằng chiều sâu với RCB.
- LB: giữ far-side compactness hoặc theo runner tùy threat.
- LW: hồi về bảo vệ far-side lane.
- LCM: bảo vệ pocket trung tâm.
- ST: có thể gây áp lực lên đường chuyền trả về, nhưng không nhất thiết chạy đuổi bóng.
- GK: cập nhật vị trí theo nguy cơ counterattack.

Đội B cũng có 11 phản ứng riêng: người đoạt bóng chọn hành động, các runner tìm đường tiến lên, các cầu thủ còn lại giữ rest defence hoặc tạo support. Không được để cả 11 người cùng lao lên hoặc cùng lùi về.

## 4. Transition arbitration

Cần bổ sung một lớp quyết định chuyên biệt nhưng vẫn đi qua Unified Interaction Resolver:

TR01 Transition Event Detector
TR02 Transition Context Builder
TR03 Counterpress Eligibility
TR04 Recovery Responsibility
TR05 Counterattack Opportunity Evaluator
TR06 Secure Possession Selector
TR07 Transition Role Assignment
TR08 Transition Completion Detector
TR09 Transition Memory
TR10 Transition Conflict Resolver

TR10 không phải resolver vật lý thứ hai. Nó phân giải xung đột chiến thuật trước khi gửi intent vào resolver chính.

Ví dụ: một RB vừa có lệnh overlap, vừa nhận lệnh recovery. Hệ thống không được đơn giản xóa lệnh overlap. Nó phải đánh giá ưu tiên theo transition context, lane, threat và thời gian.

## 5. EP03 — Transition Dependency Graph

Sơ đồ Mermaid — các nút theo thứ tự hiển thị trên trang: PossessionChangeEvent, TransitionContextBuilder, EvaluateBallPressure, EvaluateTeamShape, EvaluateOpponentThreat, TransitionResponseSelection, PlayerIntentGeneration, UnifiedInteractionResolver, Movement/Duel/BallExecution, NewWorldState, TransitionResolved?, StablePossessionorDefensiveShape, ReplayandCausalTrace, No, Yes.

Transition chỉ kết thúc khi đạt điều kiện ổn định phù hợp, không phải khi một timer hết hạn.

TransitionContext phải giữ:
- Sự kiện gây chuyển trạng thái.
- Người đoạt bóng hoặc mất bóng.
- Các cầu thủ đang tham gia pressing/recovery.
- Các threat chưa được kiểm soát.
- Đường chuyền và vùng nguy hiểm đang mở.
- Rest defence hiện tại.
- Các intent đang tiếp diễn hoặc bị interrupt.
- Điều kiện kết thúc transition.

## 6. EP03 — Failure modes

| ID | Failure | Hậu quả |
|---|---|---|
| EP03-F01 | All-player Counterpress | Cả đội lao về bóng, mất rest defence |
| EP03-F02 | No Counterpress Coordination | Nhiều người đuổi bóng nhưng không khóa đường chuyền |
| EP03-F03 | Instant Formation Switch | Đội hình đổi trạng thái không có chuyển động |
| EP03-F04 | Counterattack Tunnel Vision | Cứ đoạt bóng là chuyền lên |
| EP03-F05 | Recovery Ball Watching | Cầu thủ chạy về nhưng không bảo vệ threat |
| EP03-F06 | Untracked Runner | Runner phía xa không được nhận diện |
| EP03-F07 | Transition Context Loss | Mất thông tin về sự kiện gây chuyển trạng thái |
| EP03-F08 | Persistent Invalid Intent | Cầu thủ tiếp tục hành động không còn hợp lệ |
| EP03-F09 | Duplicate Recovery | Nhiều cầu thủ cùng bảo vệ một vùng, bỏ vùng khác |
| EP03-F10 | Broken Rest Defence | Đối phương phản công qua tuyến không được bảo vệ |
| EP03-F11 | Premature Transition Complete | Engine cho rằng ổn định dù vẫn còn threat |
| EP03-F12 | Endless Transition | Đội liên tục đổi trạng thái nhưng không ổn định |
| EP03-F13 | Stale Threat Assessment | Quyết định dựa trên vị trí đối phương đã lỗi thời |
| EP03-F14 | Processing Order Bias | Kết quả khác nhau do thứ tự xử lý cầu thủ |

## 7. EP03 — Test matrix

| Test | Kịch bản |
|---|---|
| EP03-T01 | Mất bóng khi đang overload cánh |
| EP03-T02 | Mất bóng ở central pocket |
| EP03-T03 | Mất bóng trong final third |
| EP03-T04 | Mất bóng khi fullback đang overlap |
| EP03-T05 | Counterpress thành công |
| EP03-T06 | Counterpress thất bại, chuyển sang recovery |
| EP03-T07 | Đoạt bóng và có đường phản công trực tiếp |
| EP03-T08 | Đoạt bóng nhưng phải secure possession |
| EP03-T09 | Đoạt bóng dưới áp lực hai người |
| EP03-T10 | Counterattack với runner ở hai half-space |
| EP03-T11 | Đối phương chuyền vượt tuyến pressing |
| EP03-T12 | Bóng hai sau clearance |
| EP03-T13 | Chuyển trạng thái khi cầu thủ mệt |
| EP03-T14 | Chuyển trạng thái khi đội đang dẫn bàn |
| EP03-T15 | Chuyển trạng thái khi đội đang bị dẫn |
| EP03-T16 | Same seed, same committed-state replay |

Metrics bổ sung: transition_response_latency, counterpress_cohesion, recovery_lane_coverage, counterattack_opportunity_quality, transition_completion_validity, rest_defence_survival, untracked_threat_duration.
