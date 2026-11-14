# EP41 — MATCH OFFICIALS, FOUL, ADVANTAGE & RULE ENFORCEMENT INTEGRATION (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP41 ngay sau EP40 (kết thúc bằng dòng "Tiếp theo: EP41: Match Officials & Rule Enforcement Integration.") và ngay trước EP42. Trích bằng browser 2026-11-08 17:36–17:39 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP41 — MATCH OFFICIALS, FOUL, ADVANTAGE & RULE ENFORCEMENT INTEGRATION" — KHỚP với danh mục. Không có câu nào bị cắt [...]. Chỉ có một phần EP41 đầy đủ trên toàn trang. Banner "Cửa sổ ngữ cảnh đã đầy" hiện ở cuối khung hội thoại trong lúc đọc — không bấm vào, không thao tác gì khác ngoài đọc/cuộn.

---

# EP41 — MATCH OFFICIALS, FOUL, ADVANTAGE & RULE ENFORCEMENT INTEGRATION

EP41 kết nối EP10 với toàn bộ engine. Rules Engine phải hoạt động như một subsystem có thẩm quyền về luật, không phải một tập điều kiện phụ nằm rải rác trong tackle, collision và possession code.

## 41.1. Rule authority

```
PLAYER ACTION
     |
     v
PHYSICAL INTERACTION
     |
     v
CONTACT / BALL EVENTS
     |
     v
RULE EVALUATION
     |
     +-------------------------+
     |            |            |
     v            v            v
   LEGAL         FOUL        OFFSIDE
     |            |            |
     v            v            v
 CONTINUE      ADVANTAGE     STOP PLAY
     |            |            |
     +------------+------------+
                  |
                  v
           MATCH STATE
```

Rules Engine là owner của quyết định luật. Các module khác chỉ cung cấp bằng chứng.

## 41.2. Foul evaluation

Contact không tự động là foul.

Cần phân tích:

Contact zone.

Contact timing.

Direction.

Relative velocity.

Ball-playing opportunity.

Nature of challenge.

Force and recklessness.

Location.

Applicable rule version.

```typescript
interface FoulEvaluationContext {
  offenderId: string;
  affectedPlayerId: string;

  contactId: string;
  ballPosition: Vector3;

  contactZone: string;
  contactDirection: Vector2;
  relativeVelocity: Vector2;

  challengeType: string;

  ballPlayedFirst: boolean;
  ballPlayingOpportunity: boolean;

  applicableRuleSetVersion: string;
}
```

ballPlayedFirst không phải một kết luận tự động rằng không phạm lỗi. Phải đánh giá toàn bộ hành vi tiếp theo và quy định luật áp dụng.

## 41.3. Advantage decision

Advantage không chỉ dựa trên khoảng cách đến khung thành.

Cần đánh giá:

Team giữ bóng sau foul.

Possession stability.

Forward progression.

Attacking opportunity.

Opponent pressure.

Player safety.

Tactical situation.

Expected benefit duration.

Nếu lợi thế không xuất hiện hoặc biến mất nhanh, referee cần đánh giá việc quay lại xử lý foul theo luật áp dụng.

## 41.4. Offside evaluation

Phải tách:

Offside position.

Active involvement.

Interference with opponent.

Interference with play.

Gaining an advantage.

Relevant deliberate play/deflection conditions.

Thời điểm đánh giá phải gắn với thời điểm đồng đội chơi hoặc chạm bóng theo luật, không phải thời điểm receiver nhận bóng.

## 41.5. Referee positioning

Referee cũng cần một agent có:

Positioning.

Movement.

Sightline.

Perception.

Event awareness.

Decision latency.

Rule knowledge.

Communication.

Referee không được biết mọi thứ mà engine biết. Hệ thống có thể xác định contact chính xác, nhưng quyết định của referee trên sân cần xét tầm nhìn và thông tin có thể quan sát theo mô hình mô phỏng.

Để tránh nhầm lẫn, cần hai lớp:

GroundTruthRuleEvaluation: xác định sự kiện theo luật.

RefereePerceptionAndDecision: mô hình quyết định của trọng tài nếu simulation muốn mô phỏng sai sót của con người.

Hai lớp phải có chế độ cấu hình riêng. Không được âm thầm biến sai sót perception thành thay đổi luật.

## 41.6. Rule versioning

```typescript
interface MatchRuleSet {
  ruleSetId: string;
  version: string;

  effectiveDate?: string;

  offsideRules: string;
  foulRules: string;
  advantageRules: string;
  disciplinaryRules: string;

  goalRules: string;
  restartRules: string;
  penaltyRules: string;

  configurationHash: string;
}
```

Mỗi match phải cố định rule set. Không được cập nhật luật giữa trận khi replay.

## 41.7. Test matrix EP41

R-T01: Offside position nhưng không active.

R-T02: Interfering with play.

R-T03: Interfering with opponent.

R-T04: Rebound sau save.

R-T05: Deliberate defensive play.

R-T06: Deflection.

R-T07: Foul khi tranh bóng.

R-T08: Contact hợp lệ.

R-T09: Advantage có lợi.

R-T10: Advantage không thành hiện thực.

R-T11: Ball out of play.

R-T12: Goal-line crossing.

R-T13: Penalty-area incident.

R-T14: Restart sau foul.

R-T15: Stale intents sau whistle.

R-T16: Referee sightline obstruction.

R-T17: Rule version replay.

G1: Rule ownership, evidence schema, rule version và referee context đầy đủ.

G2: Không có action tiếp tục trái với trạng thái luật đã commit.

G3: Không có goal, foul, offside hoặc restart sai theo rule set đã cấu hình.
