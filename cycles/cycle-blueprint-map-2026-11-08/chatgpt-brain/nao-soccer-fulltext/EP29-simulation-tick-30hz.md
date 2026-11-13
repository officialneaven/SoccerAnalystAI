# EP29 — FULL TECHNICAL SPECIFICATION: SIMULATION TICK 30Hz (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ chín (chứa EP29–EP33, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại"), EP29 là phần đầu tiên của trả lời đó. Trích bằng browser 2026-11-08 15:27–15:48 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP29 — FULL TECHNICAL SPECIFICATION: SIMULATION TICK 30Hz" — KHỚP với danh mục ("Simulation Tick 30Hz"). Không có câu nào phải đánh dấu [...]: mọi đoạn bị khung xem cắt ngắn (các đoạn văn dài, đầu các khối mã TypeScript ở 29.5 và 29.9) đều đã được đọc lại đầy đủ từ giao diện hiển thị. Công thức ở 29.6 hiển thị dạng biểu thức toán học, chép lại là "Δt = 1/30 s". Dòng cuối EP29 ("Chưa được coi là pass nếu mới có spec") hiển thị dạng một thẻ/chip nổi bật, sau đó là tiêu đề EP30.

---

# EP29 — FULL TECHNICAL SPECIFICATION: SIMULATION TICK 30Hz

EP29 xác định chính xác cách engine vận hành trong từng tick 30Hz. Đây là hợp đồng thực thi chung cho toàn bộ 22 cầu thủ, bóng, trọng tài, chiến thuật, physics, interaction resolver và event system.

**Nguyên tắc quan trọng:** Engine không được biến 30Hz thành 30 lần chạy một chuỗi AI độc lập cho từng cầu thủ. Mỗi tick phải là một giao dịch mô phỏng đồng bộ: cùng đọc một trạng thái đã commit, cùng tạo ý định, cùng giải quyết tương tác, cùng cập nhật thế giới rồi mới commit.

## 29.1. Temporal contract

| Thành phần | Chu kỳ | Trách nhiệm |
|---|---|---|
| Simulation tick | 30Hz | Cập nhật trạng thái mô phỏng |
| Tick duration | 33,333 ms | Một đơn vị thời gian mô phỏng |
| Strategic decision | 90 ticks / 3s | Đánh giá lại kế hoạch chiến thuật cấp cao |
| Local reaction | Event-driven, tick-boundary | Phản ứng với tình huống mới |
| Physics integration | Mỗi tick, có thể substep | Chuyển động, va chạm, bóng |
| World commit | Mỗi tick | Công bố trạng thái mới |
| UI/analytics snapshot | 1Hz | Quan sát, hiển thị, thống kê |

**Không được nhầm ba loại tần suất:**

- **Strategic cadence:** khi nào tái đánh giá kế hoạch chiến thuật tổng thể.
- **Local decision cadence:** khi nào cầu thủ cần đưa ra quyết định cục bộ. Có thể được kích hoạt bởi sự kiện giữa hai lần strategic decision.
- **Physics cadence:** khi nào vị trí, vận tốc, bóng và va chạm được cập nhật.

Ví dụ: một cầu thủ bị vượt qua ở tick 120. Không cần chờ đến tick 180 mới phản ứng. Event có thể kích hoạt phản ứng ở tick kế tiếp, nhưng vẫn phải tuân thủ transaction boundary.

## 29.2. Một tick gồm 16 stages

**Simulation Tick Pipeline**

1. **S01 — Tick Initialization:** Mở tick, khóa snapshot đầu vào, xác định thời gian và state version.
2. **S02 — Event Intake:** Thu nhận event đến hạn, event từ tick trước và external commands hợp lệ.
3. **S03 — Context Resolution:** Cập nhật possession, match phase, tactical state, transition context và active interactions.
4. **S04 — Perception Update:** Cập nhật nhận thức của 22 cầu thủ, GK và referee theo tầm nhìn, occlusion, scanning.
5. **S05 — Spatial Analysis:** Tính không gian, passing lane, cover shadow, pressure, reachable zones và threat map.
6. **S06 — Decision Scheduling:** Xác định agent nào cần ra quyết định, agent nào tiếp tục intent đã cam kết.
7. **S07 — Intent Generation:** Tất cả agent tạo candidate intents từ cùng snapshot.
8. **S08 — Intent Validation:** Kiểm tra state version, preconditions, action compatibility và physical feasibility.
9. **S09 — Interaction Arbitration:** Giải quyết xung đột giữa các cầu thủ và các intent cùng tranh chấp một tương tác.
10. **S10 — Action Preparation:** Xác định trạng thái chuẩn bị hành động: tiếp cận, xoay người, đặt chân, lấy đà, timing.
11. **S11 — Physics Integration:** Tính acceleration, velocity, position, ball trajectory và contact.
12. **S12 — Contact & Duel Resolution:** Giải quyết tranh chấp bóng, tackle, shielding, aerial duel, collision và goalkeeper actions.
13. **S13 — Rules Evaluation:** Kiểm tra offside, foul, ball out, goal, advantage và restart.
14. **S14 — State Commit:** Commit toàn bộ kết quả theo transaction, tăng state version.
15. **S15 — Event Emission:** Phát các event có nguồn gốc từ trạng thái đã commit.
16. **S16 — Trace, Metrics & Scheduling:** Ghi interaction trace, kiểm tra invariant, xếp lịch phản ứng cho tick tiếp theo.

Không phải stage nào cũng cần chạy toàn bộ logic nặng ở mỗi tick. Ví dụ, spatial analysis có thể cập nhật theo vùng bị ảnh hưởng; perception có thể dùng cache và age; tactical strategy có thể giữ nguyên khi không có trigger. Tuy nhiên, kết quả được sử dụng trong tick phải có state version và timestamp rõ ràng.

## 29.3. Transaction boundary

**Mỗi tick có ba vùng dữ liệu:**

- **READ:** snapshot đã commit ở đầu tick.
- **STAGING:** intents, candidate interactions, physics proposals và event proposals.
- **COMMITTED:** trạng thái thế giới mới, chỉ được công bố sau khi toàn bộ resolver hoàn thành.

```typescript
interface SimulationTickContext {
  matchId: string;
  tick: number;
  simulationTimeMs: number;
  deltaTime: number;

  readStateVersion: number;
  targetStateVersion: number;

  snapshot: WorldStateSnapshot;

  stagedEvents: EventProposal[];
  stagedIntents: PlayerIntent[];
  stagedPhysics: PhysicsProposal[];

  resolvedInteractions: ResolvedInteraction[];
  commitStatus: "OPEN" | "COMMITTED" | "ABORTED";
}
```

**Quy tắc bắt buộc:**

1. Không agent nào được ghi trực tiếp vào `snapshot`.
2. Không event listener nào được sửa world state.
3. Không cầu thủ nào được đọc trạng thái đang được một cầu thủ khác cập nhật dở.
4. Intent tạo từ version cũ phải được kiểm tra lại precondition trước khi thực thi.
5. Một tick chỉ được commit một lần.
6. Nếu transaction lỗi, engine phải abort hoặc khôi phục từ snapshot, không để lại trạng thái nửa commit.
7. Event phát ra từ tick đã commit không được bị phát lại khi replay cùng transaction.

## 29.4. Decision scheduler — 22 Player Agents

Không phải tất cả cầu thủ đều cần tính lại toàn bộ quyết định ở mỗi tick.

**Scheduler chia thành bốn nhóm:**

| Nhóm | Điều kiện | Hành vi |
|---|---|---|
| Critical reaction | Có nguy hiểm hoặc tương tác sắp xảy ra | Bắt buộc đánh giá ngay |
| Active interaction | Đang nhận bóng, tranh chấp, pressing, tackle, duel | Cập nhật theo tick |
| Committed action | Đã có intent hợp lệ và chưa bị vô hiệu | Tiếp tục intent |
| Stable positioning | Không có trigger mới, vị trí còn phù hợp | Duy trì intent, chỉ cập nhật khi cần |

**Ví dụ các trigger buộc đánh giá lại:**

- Bóng đổi quyền sở hữu.
- Người nhận bóng bị áp sát nhanh hơn dự kiến.
- Passing lane bị đóng.
- Cầu thủ đang chạy bị đối thủ chặn đường.
- Một cầu thủ đồng đội chiếm mất không gian dự kiến.
- Defensive line bị phá vỡ.
- Bóng bật ra thành loose ball.
- Một tactical instruction mới được kích hoạt.
- Cầu thủ có nguy cơ va chạm.
- Hành động đang chuẩn bị mất precondition.

Scheduler phải giữ được phản ứng chiến thuật ở những cầu thủ không trực tiếp gần bóng. Ví dụ: khi đối phương vượt qua tuyến pressing đầu tiên, trung vệ cuối cùng phải có thể nhận trigger dù không nằm trong vùng truy vấn cục bộ ban đầu.

## 29.5. Intent staging và conflict resolution

Tất cả intent được tạo từ cùng một snapshot, sau đó mới phân giải.

```typescript
interface IntentProposal {
  intentId: string;
  playerId: string;
  domain:
    | "MOVEMENT"
    | "BALL"
    | "DEFENCE"
    | "DUEL"
    | "POSITION"
    | "REACTION";

  action: string;
  targetPlayerId?: string;
  targetPosition?: Vector2;

  sourceStateVersion: number;

  priority: number;
  urgency: number;
  confidence: number;

  preconditions: IntentPrecondition[];
  cancelConditions: IntentCondition[];
  interruptConditions: IntentCondition[];

  commitmentUntilTick?: number;
  tacticalPurpose?: string;
}
```

### Ví dụ: cùng một bóng, ba cầu thủ tranh chấp

- Attacker A chạy đến bóng.
- Defender B lao vào tackle.
- Defender C chạy về cover.

Resolver không được xử lý theo thứ tự A → B → C rồi cho C đọc kết quả trung gian. Cả ba phải được đánh giá trong cùng transaction.

**Resolver phải xét:**

- Thời gian tiếp cận bóng.
- Vận tốc và hướng di chuyển.
- Body orientation.
- Khả năng đổi hướng.
- Khoảng cách tiếp xúc.
- Hành động đang committed.
- Quyền ưu tiên và tính hợp lệ của hành động.
- Hỗ trợ từ đồng đội.
- Nguy cơ collision.
- Thời điểm contact thực tế.

Kết quả không nhất thiết là người gần bóng nhất thắng. Người gần hơn nhưng quay lưng, mất thăng bằng hoặc không thể tiếp cận đường bóng hợp lệ có thể thua người đến sau.

## 29.6. Physics integration và substeps

Mỗi tick có thời lượng:

Δt = 1/30 s

Engine có thể chia tick thành nhiều physics substeps để giảm tunneling và xử lý contact chính xác hơn. Tuy nhiên, substep không được trở thành một strategic decision tick độc lập.

```typescript
interface PhysicsStepConfig {
  tickDeltaTime: number;
  substepCount: number;

  integratePlayers: boolean;
  integrateBall: boolean;
  detectContacts: boolean;
  resolveConstraints: boolean;
}
```

**Các hệ thống cần tích hợp:**

- Player acceleration/deceleration.
- Turning và angular response.
- Momentum và balance.
- Sprint acceleration và fatigue.
- Ball velocity, spin, drag, bounce.
- Player-player collision.
- Player-ball contact.
- Goalpost/crossbar/net contact.
- Ground friction và aerial trajectory.

**Điểm cần khóa:** Physics không tự quyết định ý định chiến thuật. Physics chỉ thực thi các hành động đã được resolver chấp nhận và tính toán phản ứng vật lý hợp lệ.

## 29.7. Event timing contract

| Event phát sinh | Có thể ảnh hưởng | Thời điểm phản ứng |
|---|---|---|
| Ball released | Receiver, defenders | Tick tiếp theo hoặc substep tiếp theo nếu event nội bộ đã được resolver xác định |
| Passing lane closed | Passer, support players | Tick tiếp theo |
| Player beaten | Defender, cover defenders | Tick tiếp theo |
| Ball deflected | Nearby players, GK | Ngay trong contact resolution; agent phản ứng ở boundary hợp lệ tiếp theo |
| Possession changed | Cả hai đội | Sau commit, phản ứng từ tick tiếp theo |
| Tactical tweak activated | Tactical state, affected agents | Theo activation boundary đã khai báo |
| Foul/offside/out of play | Toàn trận | Rule resolution khóa hành động liên quan và chuyển sang restart |

Không cho phép event phát ra trong lúc resolver đang chạy làm thay đổi candidate list giữa chừng. Event nội bộ có thể được dùng trong cùng tick nếu nó thuộc một stage sau trong pipeline và được xác định rõ dependency; các phản ứng agent thông thường được đưa vào lịch tick kế tiếp.

## 29.8. Determinism và order independence

**Cùng:**

- Initial world state.
- Engine version.
- Configuration.
- Player attributes.
- Seed.
- Input event stream.

**Thì phải cho cùng causal result khi thay đổi:**

- Thứ tự duyệt 22 cầu thủ.
- Thứ tự tạo candidate intents.
- Thứ tự đăng ký event listeners.
- Thứ tự xử lý các cặp collision.
- Thứ tự các candidate actions.
- Thứ tự lưu snapshot.

Không dùng thứ tự mảng hoặc ID cầu thủ làm lợi thế chiến thuật ngầm.

Nếu solver cần tie-break, dùng quy tắc xác định rõ ràng: thời điểm contact, tính hợp lệ, khả năng thực thi, context và stable tie-break key. Random variation chỉ được dùng qua random stream có kiểm soát, tách biệt theo subsystem và replay được.

## 29.9. Performance instrumentation

Không đặt ngưỡng millisecond tùy tiện trước khi đo runtime mục tiêu. Mỗi stage phải tự đo:

```typescript
interface TickPerformanceReport {
  tick: number;
  stages: Record<string, {
    durationMs: number;
    invocationCount: number;
    cacheHitRate?: number;
  }>;

  activeAgents: number;
  evaluatedAgents: number;
  generatedIntents: number;
  acceptedIntents: number;
  rejectedIntents: number;

  resolverConflicts: number;
  activeDuels: number;
  collisionPairs: number;
  emittedEvents: number;

  snapshotBytes: number;
  traceBytes: number;
}
```

Theo dõi p50/p95/p99 theo từng stage, không chỉ tổng tick. Một tick chạy nhanh trung bình nhưng có spike ở resolver hoặc spatial query vẫn có thể làm simulation mất nhịp.

## 29.10. Failure modes EP29

| ID | Failure | Hậu quả |
|---|---|---|
| EP29-F01 | Sequential player mutation | Cầu thủ xử lý sau hưởng lợi từ state mới |
| EP29-F02 | Mixed state versions | Intent sử dụng context không nhất quán |
| EP29-F03 | Late reaction | Cầu thủ phản ứng trễ sau sự kiện |
| EP29-F04 | Duplicate event processing | Phản ứng hai lần |
| EP29-F05 | Stale intent execution | Hành động tiếp tục dù precondition mất |
| EP29-F06 | Physics bypass | Cầu thủ hoặc bóng teleport |
| EP29-F07 | Resolver order bias | Kết quả phụ thuộc thứ tự duyệt |
| EP29-F08 | Strategic over-scheduling | Tính lại chiến thuật nặng không cần thiết |
| EP29-F09 | Reaction under-scheduling | Cầu thủ xa bóng bỏ qua nguy cơ |
| EP29-F10 | Partial commit | Thế giới ở trạng thái nửa cập nhật |
| EP29-F11 | Event feedback loop | Event kích hoạt event vô hạn |
| EP29-F12 | Snapshot mistaken as state | UI snapshot 1Hz bị dùng làm nguồn physics |
| EP29-F13 | Substep decision drift | Mỗi physics substep tạo quyết định chiến thuật không kiểm soát |
| EP29-F14 | Non-deterministic tie-break | Replay cho kết quả khác |
| EP29-F15 | Tick deadline starvation | Một stage chiếm hết ngân sách thời gian |

## 29.11. Test matrix và Acceptance

- T01: 22 cầu thủ cùng tạo intent từ một state version.
- T02: Đổi thứ tự duyệt cầu thủ, kết quả không đổi.
- T03: Ba cầu thủ tranh chấp một bóng.
- T04: Event ball deflection kích hoạt phản ứng hợp lệ.
- T05: Intent bị vô hiệu trước thời điểm thực thi.
- T06: Foul phát sinh giữa tương tác, action liên quan bị khóa.
- T07: Một cầu thủ ngoài vùng gần bóng nhận threat event.
- T08: Physics substep không tạo strategic decision ngoài lịch.
- T09: Abort transaction không để lại state dở dang.
- T10: Event không bị xử lý trùng khi replay.
- T11: Snapshot 1Hz không can thiệp simulation state.
- T12: Full-match stress với 22 agents và nhiều tương tác đồng thời.
- T13: Cùng seed chạy lại cho cùng causal event sequence.
- T14: Thay đổi thứ tự listeners và candidate generation.
- T15: Kiểm tra tick latency p50/p95/p99 và stage bottleneck.

**G1:** Có đầy đủ tick contract, ownership, state version, event timing, scheduler, intent lifecycle và failure modes.

**G2:** Chạy được test transaction, concurrency, replay, order independence và event lifecycle.

**G3:** Chạy full match, không có critical invariant violation, không có regression và đạt performance budget đã đo trên runtime mục tiêu.

Chưa được coi là pass nếu mới có spec
