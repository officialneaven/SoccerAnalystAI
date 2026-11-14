# EP07 — Defensive Block & Pressing Trap (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP07 ngay sau EP06 và trước EP08. Trích bằng browser 2026-11-08 13:48–13:49 +07. Không dùng Ctrl+F (tìm vị trí từ khung xem văn bản toàn đoạn).
- Ghi chú: dòng số "10" đứng riêng giữa tiêu đề mục "2. Pressing trap" và đoạn văn mở đầu là đúng như khung xem văn bản của trang hiển thị (các mục tương tự trong cùng trả lời cũng có dòng số đứng riêng như vậy) — giữ nguyên, không phải lỗi trích. Không có câu nào bị cắt [...].

---

## EP07 — Defensive Block & Pressing Trap

Mục tiêu: Đánh giá chất lượng phòng ngự tập thể. Không chỉ đo xem cầu thủ có áp sát bóng hay không, mà phải xác định đội phòng ngự có kiểm soát được các phương án tấn công của đối phương hay không.

### 1. Scenario configuration

Để kiểm tra pressing, phải xây dựng một context với một đội chủ động pressing và một đội build-up. Dưới đây là cấu hình đề xuất:

| Thành phần | Team A | Team B |
|---|---|---|
| Formation | 4-3-3 | 4-2-3-1 |
| Behaviour | Positional attack | Mid-block → pressing trap |
| Defensive line | — | Contextual |
| Pressing | — | Trigger-based |
| Main objective | Tìm đường progression | Hướng đối thủ vào vùng có thể kiểm soát |

### 2. Pressing trap

10

Một pressing trap chỉ được coi là hình thành khi đội phòng ngự đồng thời:

- Định hướng người cầm bóng.
- Giới hạn hướng chuyền thoát.
- Có cover phía sau người pressing.
- Kiểm soát đường chuyền vào trung tâm.
- Có phương án phản ứng nếu đối phương vượt qua tuyến pressing.

Một cầu thủ chạy áp sát nhưng đồng đội không khóa lane thì chưa phải pressing trap.

### 3. Pressing coordination model

Bổ sung PressingUnitContext:

```typescript
interface PressingUnitContext {
  pressingUnitId: string;
  triggerEventId: string;
  ballCarrierId: string;
  pressingDirection: Vector2;
  intendedTrapZone: string;
  primaryPresserId: string;
  secondaryPresserIds: string[];
  coverPlayers: string[];
  blockedPassingLanes: string[];
  allowedEscapeLanes: string[];
  backlineSupport: string[];
  midfieldCompactness: number;
  trapStatus:
    | "PREPARING"
    | "FORMING"
    | "ACTIVE"
    | "ESCAPED"
    | "FAILED"
    | "CANCELLED";
}
```

Các allowedEscapeLanes rất quan trọng: đội phòng ngự đôi khi cố tình cho phép đối thủ chuyền ra một phía, nhưng đã chuẩn bị người tiếp tục áp sát ở đó.

### 4. Defender decisions

Defender phải đánh giá liên tục các quyết định:

- Press hay contain?
- Jockey để hướng đối thủ hay tackle?
- Step out hay hold line?
- Follow runner hay handover?
- Double team hay bảo vệ central lane?
- Intercept hay duy trì defensive shape?
- Khi một tuyến bị vượt qua, ai delay và ai recover?

Không để một instruction pressing bắt tất cả 11 người cùng lao lên.

### 5. Failure modes

Các lỗi được kiểm tra trong EP07:

| ID | Failure |
|---|---|
| EP07-F01 | Ball chasing |
| EP07-F02 | Pressing trigger without support |
| EP07-F03 | Cover shadow does not match body orientation |
| EP07-F04 | Defensive line steps without synchronization |
| EP07-F05 | Midfield and backline separation |
| EP07-F06 | Pressing trap leaves central escape |
| EP07-F07 | All defenders double-team |
| EP07-F08 | Marking assignment never changes |
| EP07-F09 | Defender tackles from impossible angle |
| EP07-F10 | Opponent escapes but defenders do not recover |
| EP07-F11 | Pressing continues after trigger expires |
| EP07-F12 | Low block behaves like high press |

### 6. Test matrix

Test cases EP07:

- T01: GK build-up vào pressing trap.
- T02: CB chuyền ra fullback.
- T03: Pivot nhận bóng giữa hai tuyến.
- T04: Winger nhận bóng sát biên.
- T05: Opponent switch vượt qua pressing.
- T06: Defender stepping-up theo ST.
- T07: Defender handover runner.
- T08: Counterpress sau khi pressing bị vượt qua.
- T09: Pressing intensity giảm theo stamina.
- T10: Opponent manager thay đổi hướng build-up.
- T11: Block chuyển từ mid-block sang low-block.
- T12: Same-seed replay.
