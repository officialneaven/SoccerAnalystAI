# EP33 — PLAYER ACTION EXECUTION & ANIMATION-INDEPENDENT ACTION STATE (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ chín (chứa EP29–EP33, bắt đầu sau tin nhắn người dùng "Tiếp tục ko dừng lại"), phần EP33 ngay sau EP32, kết thúc ở các cổng G1/G2/G3 của EP33, ngay trước phần tóm tắt "Chuỗi kiến trúc đã mở rộng / Core Simulation — EP29 đến EP33" (phần tóm tắt KHÔNG thuộc EP33 nên không trích). Trích bằng browser 2026-11-08 16:12–16:34 +07. Không dùng Ctrl+F.
- Ghi chú: **TIÊU ĐỀ ĐÃ XÁC MINH — DANH MỤC SAI:** tiêu đề thực tế trên trang là "EP33 — PLAYER ACTION EXECUTION & ANIMATION-INDEPENDENT ACTION STATE", KHÔNG phải "Full-Match Scenario Orchestration, Match Flow & Simulation Clock" như danh mục hiện ghi. Đã xác minh bằng cách đọc trực tiếp trên trang (cuộn tới vị trí EP33, ngay sau các cổng G1/G2/G3 của EP32). Danh mục cần sửa lại theo tiêu đề này (ghi vào re-audit v3). Không có câu nào bị cắt [...]: hai khối mã (sơ đồ 33.1 và interface 33.2) có thanh cuộn riêng nên đã cuộn trong khối mã để đọc hết.
- Lưu ý: khung tìm kiếm văn bản toàn trang có trả về một số dòng mang số hiệu 33.x với tiêu đề khác (ví dụ "33.1. Action State Machine", "33.6. Deterministic & replayable action ordering", tới 33.13, và EP34 "BALL CONTROL, FIRST TOUCH & BALL RETENTION PHYSICS") — những dòng đó KHÔNG thuộc phần EP33 trong trả lời EP29–EP47 này (đã kiểm chứng bằng ảnh chụp màn hình: 33.1 của phần này là "Action execution lifecycle", 33.6 là "Action execution quality", 33.7 là "Test matrix EP33", và EP34 tiếp theo trong chuỗi này là "Player Locomotion & Biomechanical Movement"). Chúng thuộc nội dung khác có cùng cách đánh số ở phần sau của đoạn hội thoại — cần làm rõ khi re-audit v3.

---

# EP33 — PLAYER ACTION EXECUTION & ANIMATION-INDEPENDENT ACTION STATE

EP33 nối Player Agent với hành động thực tế. Đây là tầng nằm giữa quyết định và contact.

Mục tiêu là không để cầu thủ vừa nhận intent đã lập tức thực hiện hành động hoàn chỉnh. Cầu thủ cần có khả năng chuẩn bị, điều chỉnh, cam kết, thực hiện, bị gián đoạn và hồi phục.

Điểm quan trọng: EP33 không yêu cầu model 3D hoặc pose animation. Nó mô tả logic thực thi độc lập với hình ảnh. Sau này có thể kết nối với Three.js, GLB hoặc animation controller mà không phải viết lại interaction engine.

## 33.1. Action execution lifecycle

```
ACTION_SELECTED
|
v
PREPARATION
|
v
ALIGNMENT
|
v
COMMITMENT
|
v
EXECUTION
|
v
CONTACT / ACTION_EFFECT
|
v
FOLLOW_THROUGH
|
v
RECOVERY
|
v
READY
```

Các nhánh đặc biệt:
- CANCELLED: hành động bị hủy trước khi cam kết.
- INTERRUPTED: hành động bị một tương tác mới làm gián đoạn.
- FAILED: không thể thực hiện do precondition hoặc physical constraint.
- PARTIAL: hành động đã thực hiện một phần nhưng không đạt kết quả dự kiến.

Ví dụ cầu thủ đang chuẩn bị chuyền nhưng đối thủ áp sát quá nhanh. Nếu hành động chưa commit, cầu thủ có thể đổi sang shielding hoặc one-touch pass. Nếu đã commit và chân bắt đầu vung, khả năng hủy bị giới hạn.

## 33.2. Action State Contract

```typescript
interface PlayerActionExecution {
  actionExecutionId: string;
  playerId: string;

  actionType: string;

  lifecycle:
    | "SELECTED"
    | "PREPARATION"
    | "ALIGNMENT"
    | "COMMITTED"
    | "EXECUTING"
    | "CONTACT"
    | "FOLLOW_THROUGH"
    | "RECOVERY"
    | "READY"
    | "CANCELLED"
    | "INTERRUPTED"
    | "FAILED"
    | "PARTIAL";

  startedAtTick: number;
  committedAtTick?: number;
  contactAtTick?: number;
  completedAtTick?: number;

  requiredBodyOrientation?: number;
  requiredContactZone?: string;

  preparationProgress: number;
  executionProgress: number;

  cancelability:
    | "FULL"
    | "LIMITED"
    | "NONE";

  interruptConditions: string[];
  requiredConditions: string[];

  sourceIntentId: string;
  targetEntityId?: string;
}
```

Không sử dụng preparationProgress và executionProgress như các animation percentages giả lập. Chúng đại diện cho tiến trình logic của hành động.

## 33.3. Action families

| Nhóm | Hành động |
|---|---|
| Movement | Walk, jog, sprint, turn, stop |
| Reception | Cushion, trap, one-touch, chest control |
| Passing | Short, long, through, switch, cross, cutback |
| Dribbling | Carry, feint, turn, skill move |
| Shooting | Placed, driven, chip, volley, header |
| Defence | Jockey, contain, tackle, block, intercept |
| Aerial | Jump, contest, header, landing |
| Goalkeeper | Set, dive, catch, parry, punch, distribute |
| Recovery | Regain balance, get up, decelerate, reorient |

Mỗi action family có contract riêng nhưng phải dùng chung lifecycle và resolver.

## 33.4. Action feasibility

Một hành động chỉ được thực hiện nếu đủ điều kiện.

Ví dụ:

**Pass feasibility**
- Ball control phù hợp.
- Chân có thể tiếp cận bóng.
- Body orientation đủ phù hợp hoặc có thể điều chỉnh.
- Không bị contact làm gián đoạn.
- Còn đủ time window.
- Release point hợp lệ.

**Tackle feasibility**
- Khoảng cách tiếp cận.
- Góc tackle.
- Tốc độ tương đối.
- Khả năng kiểm soát cơ thể.
- Thời điểm bóng có thể được tiếp xúc.
- Trạng thái chuyển động hiện tại.

**Shot feasibility**
- Ball position.
- Contact foot.
- Balance.
- Pressure.
- Shooting preparation.
- Available contact window.

Action feasibility phải được kiểm tra lại tại các mốc quan trọng, không chỉ một lần khi chọn action.

## 33.5. Action interruption

Các sự kiện có thể làm gián đoạn:
- Opponent contact.
- Ball moved outside contact reach.
- Balance lost.
- Required space closed.
- Foul.
- Offside stoppage.
- New emergency.
- Player collision.
- Possession changed.

Tuy nhiên, không được hủy hành động chỉ vì xuất hiện một intent mới có priority cao hơn. Phải xét action commitment và interruptibility.

Ví dụ:
- Cầu thủ đang chạy hỗ trợ: có thể đổi hướng nhanh.
- Cầu thủ đang xoay người: đổi hướng bị giới hạn.
- Cầu thủ đã bắt đầu vung chân sút: không thể lập tức chuyển sang chạy.
- Cầu thủ đang trên không: không thể lập tức thực hiện ground tackle.

## 33.6. Action execution quality

Chất lượng hành động chịu ảnh hưởng bởi:
- Player attributes.
- Body orientation.
- Balance.
- Momentum.
- Pressure.
- Fatigue.
- Time available.
- Technical familiarity.
- Perception confidence.
- Contact geometry.

Không áp dụng một hệ số execution quality chung cho mọi action. Ví dụ, cầu thủ có thể chuyền tốt khi đứng yên nhưng chuyền kém khi chạy ở tốc độ cao và bị áp sát từ phía sau.

## 33.7. Test matrix EP33

- T01: One-touch pass.
- T02: Pass after body alignment.
- T03: Shot interrupted before commitment.
- T04: Shot interrupted after commitment.
- T05: Dribble canceled by pressure.
- T06: Tackle interrupted by loss of balance.
- T07: Jump followed by aerial contact.
- T08: Landing followed by recovery.
- T09: First touch while sprinting.
- T10: Emergency clearance.
- T11: Action precondition invalidation.
- T12: Same action with different player attributes.
- T13: Same player under different fatigue levels.
- T14: Action execution replay determinism.
- T15: Action state integration with 3D animation adapter.

**G1:** Lifecycle, action contracts, feasibility, commitment và interruption đầy đủ.
**G2:** Mọi action đi qua cùng lifecycle và unified resolver; không action nào bỏ qua physics.
**G3:** Hành động có tính liên tục, không snap, không hủy vô lý, không thực hiện hành động bất khả thi.
