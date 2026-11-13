# EP08 — Late-game Tactical Adaptation (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP08 ngay sau EP07 và trước EP09. Trích bằng browser 2026-11-08 13:50–14:01 +07.
- Ghi chú: các câu dài bị cắt ngắn đã được đọc đủ bằng truy vấn văn bản và ảnh chụp màn hình; khối mã TypeScript đọc hết bằng cách kéo thanh cuộn trong hộp mã — không còn chỗ nào phải đánh [...]. Mục 2 có hình ảnh "How to Analyse Football Matches Like a Coach" (kickpilot.me) — chỉ ghi tên, không phải văn bản EP08. Sơ đồ Mermaid ở mục 4 chỉ ghi nhãn các nút theo thứ tự vòng lặp.
- Lưu ý nhỏ: báo cáo trích lần này ghi "trả lời ChatGPT thứ tư" — không khớp bản đồ đã xác lập (trả lời chứa EP02–EP18 là trả lời thứ bảy; trả lời thứ tư là đoạn ngắn mở đầu Player-Level). Nội dung EP08 khớp vị trí sau EP07/trước EP09 nên vẫn nhận; số thứ tự "thứ tư" là lỗi đếm của lần trích, không dùng.

---

# EP08 — Late-game Tactical Adaptation

**Mục tiêu:** Kiểm tra engine khi trận đấu thay đổi theo thời gian: tỷ số, thời gian còn lại, thể lực, cầu thủ bị đuối, đối thủ đổi chiến thuật và các chỉ thị trong trận.

Đây là scenario kết nối Tactical State & Intervention System, Opponent Manager Simulation, Tactical Effectiveness, Transition Engine và toàn bộ Player Interaction Engine.

## 1. Scenario configuration

| Thành phần | Team A | Team B |
|---|---|---|
| Formation ban đầu | 4-3-3 | 4-2-3-1 |
| Game state | Đang dẫn 1 bàn | Đang bị dẫn 1 bàn |
| Thời gian | Phút 70–90+ | Phút 70–90+ |
| Initial behaviour | Control / Balanced | Chasing goal |
| Adaptation | Bảo vệ lợi thế | Tăng áp lực tìm bàn |
| Risk | Thay đổi theo threat | Tăng có kiểm soát |

Không cố định phút 70 là bắt đầu thay đổi. Trigger phải đến từ game state và tình huống thực tế.

## 2. Tactical intervention scenarios

[Hình ảnh trong bản gốc: "How to Analyse Football Matches Like a Coach" — kickpilot.me]

### A. Team A bảo vệ tỷ số

Các chỉ thị có thể được kích hoạt:

- Giảm pressing intensity.
- Giữ bóng khi có điều kiện.
- Ưu tiên secure possession.
- Hạn chế rủi ro ở central zone.
- Giữ một số cầu thủ ở rest defence.
- Chuyển sang defensive shape phù hợp.
- Không tự động lùi toàn đội về penalty box.

### B. Team B tìm bàn gỡ

Các chỉ thị có thể được kích hoạt:

- Tăng urgency.
- Tăng số runner vào box.
- Fullback dâng cao.
- Chuyển thành dual formation tấn công.
- Tăng direct passing khi có cơ hội.
- Đưa thêm cầu thủ vào vùng second ball.
- Goalkeeper có thể tham gia hỗ trợ ở tình huống cuối trận nếu điều kiện chiến thuật cho phép.

Urgency, pressing intensity, passing length và risk là các chiều độc lập. Không được gộp tất cả thành một biến aggression.

## 3. Tactical Intervention Event

TypeScript

```typescript
interface TacticalInterventionEvent {
  interventionId: string;
  teamId: string;
  source:
    | "MANAGER"
    | "AUTOMATIC_GAME_STATE"
    | "PLAYER_REACTION"
    | "OPPONENT_ADAPTATION";
  trigger: {
    type: string;
    gameTime: number;
    scoreState: string;
    contextVersion: number;
  };
  changes: Array<{
    instructionId: string;
    category: string;
    previousValue: unknown;
    newValue: unknown;
    scope: "TEAM" | "UNIT" | "PLAYER";
    targetIds: string[];
  }>;
  persistence:
    | "UNTIL_CANCELLED"
    | "UNTIL_PHASE_END"
    | "UNTIL_TRIGGER";
  priority: number;
  expiresAt?: number;
  status: "PROPOSED" | "ACTIVE" | "SUSPENDED" | "EXPIRED" | "CANCELLED";
}
```

Một intervention không được ghi đè toàn bộ tactic. Nó chỉ sửa các thuộc tính liên quan; các instruction không bị ảnh hưởng tiếp tục có hiệu lực.

## 4. Opponent adaptation loop

Sơ đồ Mermaid — các nút theo thứ tự, với vòng lặp quay lại nút đầu:

ObserveMatchEvents → AnalyzeOpponentShape → DetectWeakness → EstimateAdaptationConfidence → SelectTacticalResponse → CheckTacticalContradictions → ApplyAdaptationDelay → ActivateInstructions → ObserveResult → UpdateTacticalMemory → (quay lại) ObserveMatchEvents

Opponent manager không được biết intent nội bộ của đối thủ. Nó chỉ được quan sát các dấu hiệu có thể quan sát: vị trí, movement, passing pattern, defensive structure, substitutions hoặc sự thay đổi lặp lại trong hành vi.

### Adaptation examples

- Đối phương liên tục khai thác half-space → thu hẹp midfield coverage.
- Đối phương overload cánh → tăng wide-side support.
- Đối phương pressing cao → tăng support phía sau tuyến pressing.
- Đối phương sử dụng bóng dài → thay đổi aerial contest và second-ball coverage.
- Đối phương đưa nhiều người vào box → tăng box protection nhưng không bỏ hoàn toàn cutback lane.

## 5. Late-game failure modes

| ID | Failure |
|---|---|
| EP08-F01 | Instant tactic transformation |
| EP08-F02 | Contradictory instructions |
| EP08-F03 | Old instruction never expires |
| EP08-F04 | Adaptation reacts to one noisy event |
| EP08-F05 | Opponent manager knows hidden intent |
| EP08-F06 | Trailing team attacks without rest defence |
| EP08-F07 | Leading team becomes completely passive |
| EP08-F08 | Fatigue changes speed but not decision quality |
| EP08-F09 | Tactical familiarity has no execution effect |
| EP08-F10 | Role change breaks player identity |
| EP08-F11 | Tactical intervention causes intent flickering |
| EP08-F12 | Goalkeeper advance has no recovery logic |
| EP08-F13 | Multiple instructions persist indefinitely |
| EP08-F14 | Score state changes but team behaviour does not |
| EP08-F15 | Substitution or role change invalidates old dependencies |

## 6. Test matrix

- T01: Đội dẫn bàn giảm pressing intensity.
- T02: Đội bị dẫn tăng attacking urgency.
- T03: Chuyển dual formation từ defensive sang attacking.
- T04: Fullback chuyển role theo possession state.
- T05: Opponent thích nghi với overload cánh.
- T06: Opponent thích nghi với third-man combination.
- T07: Cầu thủ mệt nhưng vẫn duy trì tactical responsibility.
- T08: Cầu thủ mới vào có role familiarity khác.
- T09: Hai instruction xung đột.
- T10: Instruction hết hạn khi phase thay đổi.
- T11: Thủ môn tham gia tấn công cuối trận.
- T12: Đội bị dẫn ghi bàn gỡ và phải tái cân bằng tactic.
- T13: Đội dẫn bàn bị ép liên tục.
- T14: Tactic mới bị đối phương phản ứng ngược.
- T15: Same-seed replay.
