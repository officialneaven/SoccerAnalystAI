# EP05 — Central Combination & Third-man Interaction (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP05 từ tiêu đề EP05 đến hết mục 6, ngay trước tiêu đề EP06. Trích bằng browser 2026-11-08 13:38–13:41 +07.
- Ghi chú: không có chỗ nào bị cắt phải đánh [...]. Mục 2 có ba thẻ hình ảnh tham chiếu (tiêu đề: "Guardiola's Class — It's Just a Sport"; "Dynamic Triangle: One-Touch Passing & Third-Man Run Combination | Vanta Sports"; "Manchester City's rotations - Tactics Journal") — chỉ ghi tên, không phải văn bản EP05.

---

# EP05 — Central Combination & Third-man Interaction

Mục tiêu: Kiểm tra khả năng phối hợp trung lộ khi không gian chật, đối thủ gây áp lực từ nhiều hướng và đường chuyền trực tiếp thường bị khóa.

## 1. Scenario configuration

| Thành phần | Team A | Team B |
|---|---|---|
| Formation | 4-3-3 | 4-2-3-1 |
| Attacking structure | 2-3-5 | Compact central block |
| Main objective | Phối hợp trung lộ, phá tuyến | Khóa pocket, chặn đường chuyền xuyên tuyến |
| Key interactions | Wall pass, third-man, rotation | Cover shadow, marking, interception |
| Risk | Balanced | Controlled |

## 2. Mẫu phối hợp trung lộ

[Trong mục này trang hiển thị ba thẻ hình ảnh tham chiếu, với tiêu đề: "Guardiola's Class — It's Just a Sport"; "Dynamic Triangle: One-Touch Passing & Third-Man Run Combination | Vanta Sports"; "Manchester City's rotations - Tactics Journal".]

### Pattern A — Wall pass

1. RCM chuyền vào ST.
2. ST nhận bóng dưới áp lực, giữ bóng hoặc trả lại.
3. LCM chạy vượt qua tuyến CM đối phương.
4. RCM hoặc CDM quyết định chuyền vào đường chạy của LCM.

Không được giả định ST luôn trả bóng một chạm. ST phải lựa chọn tùy áp lực, body orientation, support và khả năng xoay người.

### Pattern B — Third-man combination

1. CDM chuyền RCM.
2. RCM chuyền vào ST.
3. LCM chạy vào khoảng trống vừa được tạo.
4. ST layoff vào đường chạy của LCM.

Đường chuyền thứ ba chỉ được chọn nếu receiver có khả năng tiếp tục hành động sau khi nhận bóng.

### Pattern C — Positional rotation

- RCM bó vào pocket.
- RW giữ width.
- RB overlap hoặc invert.
- ST di chuyển lệch khỏi trung tâm.
- LCM khai thác zone được mở.

Rotation phải giữ nguyên identity và trách nhiệm của cầu thủ. Việc đổi vị trí không có nghĩa là đổi người hoặc mất trách nhiệm phòng ngự sau khi mất bóng.

### Pattern D — Disguise and turn

- Người nhận bóng giả hướng chuyền.
- Defender thay đổi body orientation.
- Receiver chọn turn, layoff hoặc shield.
- Người hỗ trợ đọc hướng bóng và mở phương án tiếp theo.

## 3. Module bổ sung

- CC01 Combination Pattern Evaluator
- CC02 Wall-pass Controller
- CC03 Third-man Timing
- CC04 Layoff Direction Selector
- CC05 Central Pocket Rotation
- CC06 Defender Attention Manipulation
- CC07 Passing Sequence Continuity
- CC08 Combination Interruption Handler
- CC09 Central Pressure Escape
- CC10 Combination Risk Evaluation

CC07 phải theo dõi cả chuỗi phối hợp. Nếu một mắt xích bị chặn, các cầu thủ khác phải nhận event và chọn phương án thay thế, không tiếp tục chạy theo một sequence đã mất tính khả thi.

## 4. Central Combination Context

TypeScript

```typescript
interface CombinationContext {
  combinationId: string;
  pattern:
    | "WALL_PASS"
    | "THIRD_MAN"
    | "ONE_TWO"
    | "ROTATION"
    | "DISGUISED_PASS"
    | "CUSTOM";
  participants: string[];
  ballCarrierId: string;
  intendedReceiverId: string;
  thirdManId?: string;

  sequenceStep: number;
  expectedNextActions: string[];

  defensivePressure: {
    nearestDefenders: string[];
    coverShadows: string[];
    blockedLanes: string[];
    interceptionThreats: string[];
  };

  timingWindow: {
    earliestViableTime: number;
    latestViableTime: number;
  };

  abortConditions: string[];
  fallbackOptions: string[];
}
```

## 5. Failure modes

| ID | Failure |
|---|---|
| EP05-F01 | Pass-and-stand: chuyền xong đứng yên |
| EP05-F02 | Third-man runs too early |
| EP05-F03 | Wall pass vào chân defender |
| EP05-F04 | Receiver quay lưng nhưng vẫn cố turn |
| EP05-F05 | Rotation làm mất central balance |
| EP05-F06 | Nhiều cầu thủ cùng vào pocket |
| EP05-F07 | Sequence tiếp tục sau khi lane đã đóng |
| EP05-F08 | Layoff sai hướng |
| EP05-F09 | Defender không đọc được chuỗi phối hợp |
| EP05-F10 | Central overload nhưng không tạo lợi thế |
| EP05-F11 | Pass sequence không tính pressure khi nhận |
| EP05-F12 | Mất bóng nhưng không có transition response |

## 6. Test matrix

- T01: Wall pass trước hai CM.
- T02: Third-man run khi ST bị marking.
- T03: Third-man run bị defender đọc trước.
- T04: Layoff khi receiver chịu áp lực phía sau.
- T05: Rotation giữa RB, RCM và RW.
- T06: Pocket mở rồi đóng trước khi bóng đến.
- T07: Receiver bị chặn hướng quay người.
- T08: Chuyền vào ST nhưng ST phải shield.
- T09: Combination bị cắt giữa sequence.
- T10: Phản ứng sau khi combination thành công.
- T11: Phản ứng sau turnover.
- T12: Đối thủ thích nghi sau khi bị khai thác lặp lại.
