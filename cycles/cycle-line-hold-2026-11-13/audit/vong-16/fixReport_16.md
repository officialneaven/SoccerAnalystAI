# Fix Report vòng 16 — sửa DESIGN-T4-DELTA.md theo audit_16.md (FAIL: 0 Chặn / 1 Cần sửa / 0 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 15).
- **Đối chiếu:** `audit/vong-16/audit_16.md` (Q16-01); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_16.md` giữ nguyên;
  file này nằm trong `audit/vong-16/` (cùng vòng với audit nó sửa theo).
- **Kết quả:** 1/1 finding đã sửa trong delta. QC thiết kế lại lần 7 =
  **vòng 17** (`audit/vong-17/`); implementation QC dời sang **vòng 18**
  (xem §3).

## §0. Verify trước khi sửa — claim QC16 kiểm lại trên disk

| Finding | Claim QC16 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q16-01 | `syncBallPredictions(oldCtx, oldPlayers, tick)` không có đường nào lấy lead point cho `đónPosition` — chuỗi 5 mắt xích: `scorePassTargets` tính `mLead` (`sim.ts:3543`) nhưng `scored.push({m, score})` (`:3624`) vứt nó; "Nới ranh giới" chỉ sửa kiểu trả về; `buildAnticipationStore` vứt lead lần nữa (`.map(s => s.m)`, `:923`) và delta cấm sửa nó; `this.anticipation` chỉ có `players` (không lead); `scored` có lead chỉ sống dạng local ở 2 call site mà method không được truyền. Tính lại lead trong method cũng không được (thêm `perceivedMate` call, vi phạm cổng §9.4). Hệ quả: implementer phải tự bịa kênh truyền lead hoặc để `đónPosition = null` (phá bảng resolution §5.1); test (b)(i) chỉ assert "sinh" nên pass được cả khi `đónPosition = null` | `mLead = computeLeadPoint(...)` tại `:3543` ✓; `scored.push({ m, score })` tại `:3624` (chỉ giữ lead của best target `:3625-3628`) ✓; `buildAnticipationStore` `:911-923` `.map((s) => s.m)` vứt lead, param type `{m, score}[]` ✓; delta §5 cấm sửa anticipation store (dòng 349) ✓; `anticipation: { players: SimPlayer[]; side: TeamSide } \| null` (`:1849`, không lead) ✓; `scored` local ở cả hai site (`:2272` `{ target, scored }`, `:3833` `{ target, lead, scored, targetEst }`) ✓; `mLead` tính từ `perc` đã có sẵn — tính lại trong method cần perceived positions mới → thêm `perceivedMate` call, vi phạm §9.4 ✓ | ✅ ĐÚNG — Cần sửa thật |

## §1. Bảng sửa (1/1)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q16-01 | Cần sửa | §5.1 trigger: signature method thêm tham số `scored: { m: SimPlayer; score: number; lead: { x: number; y: number } }[]` — `private syncBallPredictions(oldCtx, oldPlayers, scored, tick)`; cả hai call site truyền `scored` (local đã có sẵn ở cả hai site). **Luật lấy lead:** với mỗi member mới, tra `scored` theo identity (`s.m === member`) lấy `lead` làm `đónPosition`. Tham số `scored` là đường duy nhất method lấy được lead (3 đường còn lại đều bịt: `buildAnticipationStore` vứt lead + cấm sửa; `this.anticipation` không có lead; tính lại vi phạm §9.4). Theo cấu tạo store ⊆ `scored` nên tra cứu luôn tìm thấy — nếu không tìm thấy thì đó là bug ở call site, implementer DỪNG và báo cáo (không tự bịa lead, không để `đónPosition = null` lặng lẽ). **"Nới ranh giới":** ghi rõ dòng push đổi thành `scored.push({ m, score, lead: mLead })` (`sim.ts:3624` — không đổi dòng này thì kiểu trả về mở rộng không compile được). **Test (b)(i):** (i) gọi với store chứa A + `scored` chứa lead của A → sinh prediction cho A với `đónPosition` bằng đúng lead đã truyền (assert bằng — không chỉ assert "sinh"). |

## §2. LAP focused trên phần đã sửa (1 vòng L-R1 — checklist data-flow)

QC16 ghi nhận mẫu sót lặp lại lần thứ tư (H-R1/I-R1/J-R1/K-R1): LAP focused
kiểm cơ chế đúng nhưng sót chiều "method có đủ dữ liệu vào không". Vòng này
chạy checklist data-flow cho MỌI cơ chế mới/đổi trong delta — mỗi giá trị
cơ chế cần phải truy được tới một tham số hoặc một field:

| Cơ chế | Giá trị cần | Nguồn | Đủ? |
|---|---|---|---|
| `syncBallPredictions` (Q16-01) | oldCtx, oldPlayers, `scored` có lead, tick | tham số (mới: `scored`) | ✅ (sau fix16) |
| `syncBallPredictions` | ctx/membership mới | field `this.anticipationContext` / `this.anticipation` | ✅ |
| `syncBallPredictions` | predictions mở + counters | `this.lineHold.predictions` / `this.lineHold.<counter>` | ✅ |
| Sweep P-c (§5.2) | runLog, predictions, tick | `this.runLog`, `this.lineHold.predictions`, param `tick` của `lineHoldTick` | ✅ |
| `phaseSwitches` append (§6) | lastPhase cũ, tick, phase mới | field recorder `lastPhase`, param `tick` của `noteCycle`, biến vòng `c.phase` | ✅ |
| Epilogue cuối trận (§5.1/§5.2) | predictions mở | `this.lineHold.predictions` trong `Sim.run()` | ✅ |
| Hysteresis (§2) | candidate, candidateSinceTick, tick | field `LineHoldEntry` (đã có trong type), param `tick` | ✅ |
| REST_POS (§3) | 7 ô provisional | hằng số trong bảng delta | ✅ |
| D7 (§6) | lịch sử switch + transitions | `phaseSwitches` (export mới) + `transitions` (recorder) | ✅ |
| P-b resolution (§5.1) | đónPosition, vị trí bóng lúc resolve | field prediction + `ballX/ballY` tại site resolve | ✅ |

- **Kết quả: 0 hole mới** (lỗ Q16-01 là hole duy nhất checklist này bắt được
  thêm — đã sửa ở §1).

## §3. Grep sau sửa + đánh số vòng tiếp theo

- `"syncBallPredictions(oldCtx, oldPlayers, scored, tick)"` (1 dòng): 1
  (test (b) — định nghĩa method ở trigger + câu gọi ở protocol ngắt dòng nên
  pattern 1 dòng không khớp, đếm riêng: định nghĩa có đủ 4 tham số
  (`oldCtx, oldPlayers, scored, tick`), protocol gọi đủ 4 đối số).
- `"syncBallPredictions(oldCtx, oldPlayers, tick)"` (signature cũ, thiếu
  `scored`): 0.
- `"scored.push({ m, score, lead: mLead })"`: 1 (đoạn "Nới ranh giới").
- `"fix16 Q16-01"`: 3 (signature + luật lấy lead + dòng push; test (b)(i)
  mang marker trong cùng câu assert).
- **Design re-QC lần 7 = `audit/vong-17/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- **Implementation QC dời sang `audit/vong-18/`** — chỉ mở khi design re-QC
  vòng 17 PASS.
- Không ghi đè vòng cũ: `audit_16.md` + file này giữ nguyên trong
  `audit/vong-16/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 17 verdict PASS.
