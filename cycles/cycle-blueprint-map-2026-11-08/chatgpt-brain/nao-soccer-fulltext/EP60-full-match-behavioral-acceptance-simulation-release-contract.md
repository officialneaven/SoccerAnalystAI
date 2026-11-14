# EP60 — Full Match Behavioral Acceptance & Simulation Release Contract

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại" (09:49 AM ngày 13/11/2026, gửi theo lệnh trực tiếp của Danny "Tiếp tục" 09:48). Trích bằng browser 2026-11-13 10:23–10:24 +07.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ EP60 đã trích hết: §60.1–§60.9, ngay trước tiêu đề EP61. Khối code TypeScript duy nhất (FullMatchAcceptanceManifest) hiển thị đầy đủ trong chế độ đọc, không có chỗ nào bị cắt.
- **TRẠNG THÁI KIẾN THỨC: PROVISIONAL** — giả thuyết chưa đối chiếu/đo kiểm chứng thì không đưa vào engine (theo luật catalog).

---

# EP60 — Full Match Behavioral Acceptance & Simulation Release Contract

## 60.1. Mục tiêu

EP60 là lớp chấp nhận toàn bộ engine, không phải một module mô phỏng mới.

Nó phải xác nhận rằng các hệ thống EP01–EP59 hoạt động đồng bộ trong một trận đấu hoàn chỉnh.

Không chấp nhận một engine chỉ vì từng module riêng lẻ vượt qua unit test.

Một trận đấu có thể chứa hàng nghìn quyết định, hàng trăm chuỗi tương tác và nhiều lần chuyển trạng thái. EP60 kiểm tra tính liên tục từ lúc kickoff đến full-time.

## 60.2. Full Match Acceptance Dimensions

| Mã | Chiều | Yêu cầu |
|---|---|---|
| FM01 | Match Continuity | Không có state discontinuity |
| FM02 | Tactical Coherence | Hành vi phù hợp chiến thuật |
| FM03 | Player Behaviour | Cầu thủ có hành vi và bản sắc riêng |
| FM04 | Team Coordination | Các unit phối hợp |
| FM05 | Ball Interaction | Bóng được xử lý nhất quán |
| FM06 | Defensive Interaction | Phòng ngự có tổ chức và phản ứng |
| FM07 | Goalkeeper Behaviour | Thủ môn tích hợp đầy đủ |
| FM08 | Transition Quality | Chuyển trạng thái hợp lý |
| FM09 | Match Flow | Nhịp độ tự nhiên |
| FM10 | Physical Continuity | Fatigue và recovery nhất quán |
| FM11 | Rule Integrity | Luật được thực thi đúng |
| FM12 | Event Truth | Sự kiện và thống kê nhất quán |
| FM13 | Determinism | Cùng seed tái lập được |
| FM14 | Performance | Engine vận hành trong ngân sách |
| FM15 | Replay Integrity | Có thể tái dựng và truy nguyên |

## 60.3. Full Match Scenario

Một trận kiểm thử tích hợp phải bao gồm:

Kickoff. Build-up từ thủ môn. Đối thủ high press. Thoát pressing. Positional attack. Overload ở cánh. Third-man combination. Through-ball. Defensive line reaction. Shot. Save hoặc goal. Rebound hoặc restart. Possession transition. Counterattack. Defensive recovery. Set piece. Tactical adaptation. Substitution. Fatigue degradation. Late-game game management. Stoppage time. Full-time.

Các tình huống này phải diễn ra thông qua cùng một engine và cùng một World State, không được chạy thành các mini-game tách biệt rồi ghép kết quả.

## 60.4. Full Match Trace

Tạo FullMatchAcceptanceManifest.

```TypeScript
interface FullMatchAcceptanceManifest {
  matchId: string;

  engineVersion: string;
  ruleSetVersion: string;
  configurationVersion: string;

  seed: number;

  scenarioSetVersion: string;

  startTick: number;
  endTick: number;

  participants: string[];

  completedScenarioIds: string[];

  failedScenarioIds: string[];

  unresolvedRootCauses: string[];

  regressionStatus:
    | "PASS"
    | "FAIL"
    | "BLOCKED";

  deterministicReplayStatus:
    | "PASS"
    | "FAIL"
    | "NOT_RUN";

  statisticalAuditStatus:
    | "PASS"
    | "FAIL"
    | "NOT_RUN";

  evidenceReferences: string[];

  releaseDecision:
    | "ACCEPTED"
    | "REJECTED"
    | "PENDING";
}
```

## 60.5. Release Decision

Ba trạng thái:

- ACCEPTED: đủ bằng chứng, mọi gate bắt buộc vượt qua.
- REJECTED: có lỗi nghiêm trọng hoặc regression.
- PENDING: chưa đủ evidence hoặc còn nguyên nhân chưa xác định.

Không được tự động chuyển PENDING thành ACCEPTED chỉ vì các module đã được đánh dấu complete.

## 60.6. Definition of Done

Một feature chỉ được đánh dấu hoàn tất khi có:

- Specification.
- Module ownership.
- TypeScript contracts.
- Integration mapping.
- Unit tests.
- Scenario tests.
- Regression tests.
- Same-seed replay.
- Causal trace.
- Evidence.
- Root-cause closure nếu có lỗi.
- Architect sign-off theo gate tương ứng.

Không được dùng trạng thái green_bug_free nếu chưa có bằng chứng kiểm thử tương ứng.

## 60.7. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| FM-F01 | Module test pass nhưng full match fail | Tích hợp không đạt |
| FM-F02 | Không có full-match trace | Không debug được |
| FM-F03 | Chỉ kiểm tra kết quả cuối trận | Bỏ qua lỗi quá trình |
| FM-F04 | Regression không đầy đủ | Lỗi cũ tái xuất |
| FM-F05 | Không kiểm tra deterministic replay | Không tái lập được |
| FM-F06 | Evidence không gắn version | Không chứng minh được |
| FM-F07 | PENDING bị coi là PASS | Release giả |
| FM-F08 | Không giữ historical audit | Mất lịch sử |
| FM-F09 | Thống kê đẹp che giấu hành vi sai | Đánh giá sai realism |
| FM-F10 | Chỉ kiểm tra một kiểu chiến thuật | Engine thiếu khả năng tổng quát |

## 60.8. Final Acceptance Matrix

| Nhóm | EP |
|---|---|
| Core simulation | EP01–EP10 |
| Player intelligence | EP11–EP20 |
| Engineering architecture | EP21–EP36 |
| Ball and player interactions | EP37–EP44 |
| Match behavior and structure | EP45–EP53 |
| Cross-system integration | EP54 |
| Event and perception truth | EP55–EP56 |
| Opponent and team learning | EP57–EP58 |
| Calibration | EP59 |
| Full match acceptance | EP60 |

## 60.9. Release Gates

**G1 — Architecture & Specification**

- Feature catalog đầy đủ.
- Không trùng ownership.
- Contract có version.
- Dependencies có kiểm soát.
- Requirement-to-test traceability hoàn chỉnh.

**G2 — Staging & Behavioral Validation**

- Scenario tests.
- Multi-seed tests.
- Visual inspection.
- Physics and rule validation.
- Causal replay.
- Regression.
- Performance profiling.

**G3 — Production Release**

- Full-match acceptance.
- No unresolved critical defects.
- No unapproved regression.
- Evidence complete.
- Deterministic replay passed.
- Architect sign-off.

---

*Tiếp theo trong tin trả lời là EP61 — Simulation Performance, Computational Budget & Real-time Scheduling.*
