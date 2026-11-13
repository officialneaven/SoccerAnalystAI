# EP43 — FULL MATCH CAUSAL REPLAY, DEBUGGER & INTERACTION EXPLORER (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ mười (chứa EP34–EP44, bắt đầu sau tin nhắn người dùng "Tiếp" 10:53), phần EP43 ngay sau EP42. Trích bằng browser 2026-11-08 17:52–18:08 +07 (2 lượt). Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP43 — FULL MATCH CAUSAL REPLAY, DEBUGGER & INTERACTION EXPLORER" — KHỚP với danh mục. **ĐÃ ĐẦY ĐỦ, không còn chỗ [...]:** phần 1 (tới 43.6 Decision) + phần 2 (43.6 phần sau, 43.7–43.10, gates) đã hoàn tất; toàn bộ các chỗ [...] trong phần 1 (sơ đồ 43.1, cuối interface MatchReplayManifest, danh sách "Replay phải lưu...", sơ đồ ví dụ 43.4, bảng 43.5) đều đã đọc lại và lấp đầy.
- **Đính chính:** câu kết sang EP44 đã thấy qua khung xem văn bản ở lượt trước ("Tiếp theo sau EP43 sẽ là EP44 — Replay Sharing, Multi-Match Analysis & Match Comparison.") là KHÔNG đúng với trang — truy vấn "Tiếp theo sau EP43" trên toàn trang không trả về dòng nào, ảnh chụp màn hình cho thấy sau G3 là đường phân cách rồi tới ngay tiêu đề EP44, không có câu chuyển tiếp nào. EP43 kết thúc ở G3. EP44 thực tế trên trang là "INTEGRATED PLAYER-TO-PLAYER COMMUNICATION & TEAM COORDINATION" — KHỚP với danh mục.
- Lưu ý nhỏ: qua khung xem văn bản toàn đoạn còn thấy một dòng "Causal deduplication: event tương đương trong cùng causal chain không được tạo lặp vô hạn." — không xác định được vị trí trên màn hình trong EP43 (không nằm sau danh sách node của 43.4, không nằm trong 43.7 hay 43.8), nên không đưa vào toàn văn EP43 và không suy diễn vị trí của nó.

---

# EP43 — FULL MATCH CAUSAL REPLAY, DEBUGGER & INTERACTION EXPLORER

EP43 là công cụ để tìm ra vì sao engine tạo ra một trận đấu như vậy.
Đây không chỉ là chức năng xem lại trận đấu. Nó là hệ thống có khả năng truy ngược từ kết quả trên sân về quyết định, thông tin, intent, resolver, physics và các module đã tạo ra kết quả đó.
Nếu không có EP43, việc sửa engine sẽ dễ trở thành thử số, chạy lại và hy vọng tốt hơn.

## 43.1. Replay architecture

```
MATCH_INPUTS
|
v
WORLD_STATE_SNAPSHOTS
|
v
EVENT_STREAM
|
v
PLAYER_INTENTS
|
v
INTERACTION_TRACES
|
v
RESOLVER_DECISIONS
|
v
PHYSICS / CONTACT RESULTS
|
v
COMMITTED WORLD STATES
|
v
CAUSAL REPLAY ENGINE
|
+------------+------------+------------+
|            |            |
v            v            v
TIMELINE     PLAYER TRACE   WORLD DIFF
|            |            |
+------------+------------+------------+
|
v
FAILURE DIAGNOSIS
|
v
REGRESSION TEST
```

Replay phải tái dựng được cả trạng thái và nguyên nhân. Chỉ lưu video hoặc vị trí cầu thủ theo thời gian là không đủ.

## 43.2. Replay data model

```typescript
interface MatchReplayManifest {
  matchId: string;
  engineVersion: string;
  ruleSetVersion: string;
  configurationHash: string;
  calibrationProfileVersion: string;
  randomSeed: number;
  startTick: number;
  endTick: number;
  snapshotIndex: SnapshotIndexEntry[];
  eventStreamReference: string;
  traceStreamReference: string;
  playerProfileVersion: string;
  tacticalConfigVersion: string;
  replayStatus:
    | "COMPLETE"
    | "PARTIAL"
    | "CORRUPTED";
}
```

Replay phải lưu hoặc có khả năng tái tạo:
• Initial world state.
• External inputs.
• Random state.
• Tactical configurations.
• Rule version.
• Engine version.
• Committed state versions.
• Event sequence.
• Interaction traces.
• Relevant physics/contact results.

Không chỉ lưu seed. Seed không đủ để tái dựng nếu engine, configuration hoặc random stream đã thay đổi.

## 43.3. Four replay modes

| Mode | Chức năng |
| Visual Replay | Xem lại diễn biến |
| Deterministic Replay | Chạy lại cùng inputs và kiểm tra kết quả |
| Causal Replay | Đi từ outcome ngược về nguyên nhân |
| Perturbation Replay | Thay đổi một yếu tố để kiểm tra tác động |

Perturbation Replay không được sửa trực tiếp committed state giữa trận. Nó phải tạo một replay branch có cấu hình thay đổi rõ ràng.

Ví dụ:
• Branch A: receiver giữ nguyên movement commitment.
• Branch B: receiver được phép đổi target khi path bị chặn.
• So sánh: lead, arrival time, NOT_REACHED, reception quality và regression ở các tình huống khác.

## 43.4. Causal Interaction Graph

Mỗi pha bóng phải có thể biểu diễn thành đồ thị nhân quả.

Ví dụ:

```
PASSER SCANS
|
v
RECEIVER IDENTIFIED
|
v
THROUGH-BALL SELECTED
|
v
LEAD TARGET RESOLVED
|
v
PASS RELEASED
|
+-------+-------+
|               |
v               v
RECEIVER RUNS   DEFENDER TRACKS
|               |
v               v
PATH BLOCKED    PRESSURE INCREASES
|
+-------+-------+
|
v
RECEIVER REPLANS
|
v
BALL ARRIVAL WINDOW
|
+-------+-------+
|               |
v               v
REACHED         NOT_REACHED
|               |
v               v
FIRST TOUCH     CAUSAL FAILURE
```

Mỗi node phải có reference đến:
• Module.
• State version.
• Event ID.
• Intent ID.
• Tick.
• Input snapshot.
• Output.
• Decision reason.
• Parent nodes.

## 43.5. State Diff Explorer

Debugger phải so sánh được hai trạng thái liên tiếp.

Ví dụ:

| Field | Before | After | Cause |
| Ball position | P0 | P1 | Physics |
| Ball velocity | V0 | V1 | Contact |
| Receiver target | T0 | T1 | Movement replanning |
| Defender target | D0 | D1 | Threat event |
| Possession | A | LOOSE | Contact resolver |
| Tactical phase | ATTACK | TRANSITION | Possession event |

Không được chỉ hiển thị `position changed`. Phải truy ra module nào có quyền tạo thay đổi đó.

## 43.6. Interaction Inspector

Click một cầu thủ trong replay phải xem được:

Player Context
• Position.
• Velocity.
• Body orientation.
• Gaze.
• Fatigue.
• Balance.
• Current role.
• Tactical state.

Perception
• Ball estimate.
• Teammate estimates.
• Opponent estimates.
• Occlusion.
• Threats.
• Confidence.
• Information age.

Decision
• Candidate actions.
• Selected action.
• Rejected actions.
• Decision reasons.
• Decision latency.

Movement
• Target.
• Path.
• Commitment.
• Actual trajectory.
• Path deviation.

Interaction
• Related players.
• Duel stage.
• Contact geometry.
• Resolver outcome.

Execution
• Action lifecycle.
• Ball contact.
• Physics result.
• Interrupted conditions.

Causality
• Parent events.
• Child events.
• Related traces.
• State versions.

## 43.7. Timeline Explorer

Timeline cần hỗ trợ nhiều lớp đồng bộ:
• Match clock.
• Simulation ticks.
• Ball events.
• Player actions.
• Possession changes.
• Tactical changes.
• Duel events.
• Referee events.
• Substitution/restart nếu có.
• Performance spikes.

Người dùng có thể chọn một event và nhảy đến tick tương ứng, sau đó mở causal chain.

## 43.8. Root Cause Explorer

Khi một invariant hoặc metric thất bại, hệ thống phải phân loại nguyên nhân theo ownership map.
Ví dụ `receiver_not_reached`:

```
FAILURE: RECEIVER_NOT_REACHED
|
v
ROOT CAUSE CLASSIFIER
|
+-------+-------+-------+
|       |       |       |
v       v       v       v
PASS    PLAYER  BALL    RESOLVER
|       |       |       |
v       v       v       v
Target  Path    Flight  Stale
Error   Error   Error   Intent
```

Nếu chưa đủ bằng chứng, kết quả phải là UNRESOLVED, không được tự kết luận một module cụ thể.

## 43.9. Replay perturbation tests

• RP-T01: Cùng seed, cùng engine, cùng configuration.
• RP-T02: Thay đổi thứ tự xử lý agent.
• RP-T03: Thay đổi thứ tự event listeners.
• RP-T04: Thay đổi thứ tự candidate actions.
• RP-T05: Thay đổi physics substep count.
• RP-T06: A/B movement commitment.
• RP-T07: A/B receiver prediction.
• RP-T08: A/B pressing coordination.
• RP-T09: A/B goalkeeper anticipation.
• RP-T10: A/B tactical adaptation.
• RP-T11: Replay từ snapshot giữa trận.
• RP-T12: Khôi phục match từ failure package.
• RP-T13: So sánh causal graph.
• RP-T14: Tìm tick đầu tiên có divergence.
• RP-T15: Regression toàn bộ scenario matrix.

## 43.10. Failure modes EP43

| ID | Failure | Hậu quả |
| EP43-F01 | Replay missing inputs | Không tái dựng được trận |
| EP43-F02 | Random state incomplete | Kết quả không lặp lại |
| EP43-F03 | Causal parent missing | Không tìm được nguyên nhân |
| EP43-F04 | State diff without owner | Không xác định module gây thay đổi |
| EP43-F05 | Replay branch mutates original | Mất tính toàn vẹn dữ liệu |
| EP43-F06 | Snapshot gap | Không thể khôi phục trạng thái |
| EP43-F07 | Trace inconsistency | Event và intent không khớp |
| EP43-F08 | False root cause | Sửa sai module |
| EP43-F09 | Version mismatch | Replay sai engine/configuration |
| EP43-F10 | Performance overhead | Debugger làm sai kết quả benchmark |

G1: Replay manifest, causal graph, state diff và interaction inspector đầy đủ.
G2: Có thể tái dựng match, tìm divergence và khôi phục failure package.
G3: Mọi lỗi critical đều có thể tái hiện và truy nguyên đến module hoặc được đánh dấu unresolved có bằng chứng.
