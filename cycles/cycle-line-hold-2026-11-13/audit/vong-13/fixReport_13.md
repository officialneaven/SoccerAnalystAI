# Fix Report vòng 13 — sửa DESIGN-T4-DELTA.md theo audit_13.md (FAIL: 0 Chặn / 2 Cần sửa / 2 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 12).
- **Đối chiếu:** `audit/vong-13/audit_13.md` (Q13-01…Q13-04); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_13.md` giữ nguyên;
  file này nằm trong `audit/vong-13/` (cùng vòng với audit nó sửa theo).
- **Kết quả:** 4/4 finding đã sửa trong delta. QC thiết kế lại lần 4 =
  **vòng 14** (`audit/vong-14/`); implementation QC dời sang **vòng 15**
  (xem §3).

## §0. Verify trước khi sửa — mọi claim QC13 kiểm lại trên disk

| Finding | Claim QC13 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q13-01 | Predicate "đang mở"/"còn mở" không định nghĩa; định nghĩa duy nhất trong delta là `eventTick === null` (§5.2 sweep) — mà P-b đã hủy (note "hủy:…") và resolve pre-kick (note "mất bóng", `correct: false`) đều có `eventTick = null` | `resolveBallPredictionOnPossessionLoss` (`line-hold.ts:447-456`): `correct = false`, `eventTick = null`, `leadTicks = null`, `note = "mất bóng tick N"` — đúng là đã đóng mà `eventTick = null`. Delta: sweep §5.2 dùng `(`eventTick === null`)` làm predicate "mở" (dòng 565 trước sửa); "đang mở"/"còn mở" xuất hiện ở §5.1 (dòng 368/379/389/424/447) và epilogue (dòng 585) mà không có định nghĩa nào. Epilogue ghi note "chưa kết thúc" lên mọi prediction có `eventTick = null` sẽ ghi đè note "hủy:" (tỉ lệ hủy → 0) và xóa dấu vết `correct: false` | ✅ ĐÚNG — Cần sửa thật |
| Q13-02 | Cả hai test QC12 yêu cầu đều vắng mặt (grep 0): `phaseSwitches[0].tick > 6` + không `from = null`; P-b mở cuối trận → note "chưa kết thúc", không còn kind `"ball"` nào `note = null` sau `run()` | grep delta: `phaseSwitches[0]` + `note = null` = 0 kết quả | ✅ ĐÚNG |
| Q13-03 | Trích dẫn dòng fix12 trôi 1: guard "686–693" (thực tế `:684–694`), ghi đè ":694" (thực tế `:695`) | grep `line-hold.ts`: guard ngoài `:683`, guard trong `:684`, ghi đè `lastPhase` tại `:695`, `lastSwitchTick` tại `:696`. Fix12 ghi guard "686–693" + ghi đè ":694" — cả hai đều sai 1–2 dòng. fixReport_12 §0 ghi ":694-695" cho hai lần gán — cũng sai (đúng là `:695-696`) | ✅ ĐÚNG (ghi chú: fixReport_12 là file vòng cũ, KHÔNG sửa lại — chỉ sửa delta; lỗi trích dẫn trong fix report cũ ở lại làm hồ sơ) |
| Q13-04 | Ca biên store null + context KHÔNG đổi (`buildAnticipationStore` trả null khi `!target`) — "hủy: ra store" hay "hủy: store rỗng" chưa rõ phạm vi ưu tiên (1) | Delta §5.1 trước sửa: câu store-null đứng sau nhánh "nếu context KHÔNG đổi" mà không nói rõ áp dụng cả khi context không đổi — đúng là mơ hồ phạm vi | ✅ ĐÚNG (Khuyến nghị) |

## §1. Bảng sửa theo từng finding (4/4)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q13-01 | Cần sửa | §5.1: **định nghĩa "mở" = `note === null`** (đoạn mới ngay đầu §5.1) — mọi đường resolve/hủy đều ghi note nên đây là predicate duy nhất cho "đang mở"/"còn mở" ở hook §5.1, sweep §5.2, hook `:3294` và epilogue cuối trận. Ghi rõ KHÔNG dùng `eventTick === null` (P-b hủy + mất bóng pre-kick đều giữ `eventTick = null` mà đã đóng; dùng sai sẽ ghi đè note "hủy:" và xóa `correct: false`). Thay predicate ở cả 5 chỗ: hook hủy ctx-change, hook `:3294`, bảng resolution ("đang mở của TARGET"), sweep §5.2 (`(`note === null`)`), epilogue ("còn mở (`note === null`)"). |
| Q13-02 | Cần sửa | Thêm 3 test còn thiếu vào bằng chứng verify: §6 — test unit `phaseSwitches[0].tick > 6` + không entry nào có `from = null`; §5.1 — P-b mở cuối trận → note "chưa kết thúc", sau `run()` không còn prediction kind `"ball"` nào có `note = null`; §5.2 — P-c mở cuối trận → note "run chưa kết thúc", sau `run()` không còn prediction kind `"run"` nào có `note = null`. |
| Q13-03 | Khuyến nghị | §6: guard → `line-hold.ts:684-694`, ghi đè → `:695` (theo grep thật). fixReport_12 không sửa lại (file vòng cũ). |
| Q13-04 | Khuyến nghị | §5.1: **phạm vi store-null** — quy tắc store-null áp dụng DÙ context có đổi hay không (store null tới được cả khi context KHÔNG đổi: `buildAnticipationStore` trả null khi `!target` trong khi carrier/possession giữ nguyên). Khi đó hủy với note "hủy: store rỗng tick N", không phải "hủy: ra store". "Hủy: ra store" chỉ dùng khi store mới non-null và member đã ra khỏi nó. |

## §2. LAP focused trên phần đã sửa (1 vòng I-R1)

Kiểm mọi đường đóng prediction có ghi note không (điều kiện để định nghĩa
"mở" = `note === null` đứng được):

- (a) Flight resolve (§5.1 bảng mapping): mọi nhánh ghi `eventTick` +
  `leadTicks` + `note` (lỗi + cờ đường ra). ✓
- (b) Mất bóng pre-kick: resolver ghi note "mất bóng" + `correct: false`.
  ✓ (`line-hold.ts:447-456`, kiểm lại trên code)
- (c) P-c resolver (`line-hold.ts:471-495`): "matched" ghi eventTick + note;
  "unfinished" ghi note; "no-direction" không ghi gì — nhưng sweep ghi note
  theo thiết kế fix11. ✓
- (d) Mọi đường hủy (ctx-change, ra store, store rỗng): ghi note "hủy:...". ✓
- (e) Epilogue cuối trận: ghi note cho cả P-b và P-c. ✓
- **Hole I-R1-1 (tìm được trong vòng này, đã sửa trong delta):**
  `resolvePhasePrediction` (kind "phase", `line-hold.ts:430-442`) đặt
  `eventTick` mà KHÔNG ghi note — theo thiết kế T1. Nếu định nghĩa "mở"
  áp cho kind "phase" thì prediction phase đã resolve sẽ bị coi là mở.
  Epilogue dẫn bằng "đóng mọi prediction còn mở" cũng mơ hồ phạm vi.
  **Sửa:** định nghĩa "mở" ghi rõ kind "phase" ngoài phạm vi (resolve qua
  vòng phase-resolution `sim.ts:2486-2491`); epilogue ghi rõ chỉ kind "run"
  và kind "ball", không chạm kind "phase".
- **Kết quả: 1 hole mới, đã sửa.**

## §3. Grep sau sửa + đánh số vòng tiếp theo

- `"phaseSwitches[0]"`: 1 (test §6). `"note = null"` trong test cuối trận:
  2 (P-b §5.1 + P-c §5.2).
- `"eventTick === null"` còn lại: chỉ trong đoạn định nghĩa "mở" (câu "KHÔNG
  dùng `eventTick === null`...") — không còn chỗ nào dùng nó làm predicate.
- `"line-hold.ts:684-694"` + `":695" ghi đè`: có; `"686-693"` / `":694" ghi
  đè`: 0.
- Marker `"fix13 Q13"`: đủ cho Q13-01 (định nghĩa + 5 chỗ thay predicate),
  Q13-02 (3 test), Q13-03 (số dòng), Q13-04 (phạm vi store-null) + hole
  I-R1-1 (kind "phase").
- **Design re-QC lần 4 = `audit/vong-14/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- **Implementation QC dời sang `audit/vong-15/`** — chỉ mở khi design re-QC
  vòng 14 PASS.
- Không ghi đè vòng cũ: `audit_13.md` + file này giữ nguyên trong
  `audit/vong-13/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 14 verdict PASS.
