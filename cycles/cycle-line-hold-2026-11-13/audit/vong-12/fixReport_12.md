# Fix Report vòng 12 — sửa DESIGN-T4-DELTA.md theo audit_12.md (FAIL: 0 Chặn / 2 Cần sửa / 1 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 11).
- **Đối chiếu:** `audit/vong-12/audit_12.md` (Q12-01…Q12-03); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_12.md` giữ nguyên;
  file này nằm trong `audit/vong-12/` (cùng vòng với audit nó sửa theo —
  như fixReport_10 trong `audit/vong-10/`, fixReport_11 trong
  `audit/vong-11/`).
- **Kết quả:** 3/3 finding đã sửa trong delta. QC thiết kế lại lần 3 =
  **vòng 13** (`audit/vong-13/`); implementation QC dời sang **vòng 14**
  (xem §3).

## §0. Verify trước khi sửa — mọi claim QC12 kiểm lại trên disk

| Finding | Claim QC12 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q12-01 | Chỗ append `phaseSwitches` (:696, cùng chỗ set `lastSwitchTick`) nằm ngoài guard `lastPhase !== null` nên ghi cả lần gán phase đầu tiên (`from = null`, tick 6) | `noteCycle` (`line-hold.ts:670-700`): guard ngoài `if (lastPhase !== c.phase)` (`:684`) chạy cả lần đầu (null ≠ phase đầu); guard trong `if (lastPhase !== null)` (`:686`) chỉ bao ring-flush (`:687-692`); `lastPhase = c.phase` + `lastSwitchTick = tick` tại `:694-695` nằm NGOÀI guard trong. Append tại `:696` sẽ ghi `{tick: 6, from: null}` cho mỗi đội — sai kiểu `{tick, team, from: PhaseLabel, to: PhaseLabel}`, thêm 2 dòng switch giả vào bảng D7 | ✅ ĐÚNG — Cần sửa thật |
| Q12-02 | Epilogue cuối trận mới thêm chỉ đóng P-c; luật "hết trận" của P-b (§5.1, note "chưa kết thúc") vẫn không có executor | Delta dòng 453 (trước sửa): "- Hết trận mà prediction chưa resolve → `correct: null`, note \"chưa kết thúc\"." — không nêu executor nào; epilogue §5.2 chỉ nói "đóng mọi prediction P-c còn mở" | ✅ ĐÚNG |
| Q12-03 | Chưa ghi thứ tự ưu tiên note hủy khi đổi context + store null cùng lúc, hoặc carrier + possession cùng đổi (thường gặp sau tackle) | Đúng là delta §5.1 chỉ liệt kê 2 note ("hủy: đổi carrier" / "hủy: đổi possession") + 1 note store rỗng, không có luật khi nhiều điều kiện cùng đúng | ✅ ĐÚNG (Khuyến nghị) |

## §1. Bảng sửa theo từng finding (3/3)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q12-01 | Cần sửa | §6: append `phaseSwitches` **chỉ khi `lastPhase` cũ `!== null`** — trong cùng guard `if (this.lastPhase[c.team] !== null)` bao quanh ring-flush (`line-hold.ts:686-693`), ghi `from` = lastPhase cũ (đọc trước khi `:694` ghi đè), `to = c.phase`, `tick`. Ghi rõ KHÔNG append ở lần gán phase đầu tiên + lý do (sai kiểu, 2 dòng switch giả) + `:696` nằm ngoài guard nên không phải chỗ append. |
| Q12-02 | Cần sửa | §5.2 epilogue mở rộng sang **cả P-b**: trong `Sim.run()`, trước khi ráp `MatchResult`, đóng mọi prediction còn mở — P-c (note "run chưa kết thúc") VÀ P-b (mọi kind:"ball" còn mở, note "chưa kết thúc", `correct`/`eventTick`/`leadTicks` giữ null). §5.1: luật "hết trận" nay ghi rõ executor là epilogue này. |
| Q12-03 | Khuyến nghị | §5.1: **thứ tự ưu tiên note hủy** khi nhiều điều kiện cùng đúng, chỉ ghi MỘT note: (1) store mới null → "hủy: store rỗng tick N" (store biến mất hoàn toàn — không sinh prediction mới nào); (2) possession đổi → "hủy: đổi possession tick N" (sự kiện thô hơn, bao cả carrier đổi kèm theo sau tackle); (3) carrier đổi → "hủy: đổi carrier tick N". |

## §2. LAP focused trên phần đã sửa (1 vòng H-R1)

- (a) Guard append: guard trong (`:686-693`) đóng TRƯỚC khi `:694` ghi đè
  `lastPhase` — `from` đọc trong guard là lastPhase cũ thật. Append trong
  guard này không bao giờ thấy `from = null` (guard đã loại null).
- (b) Epilogue P-b: prediction P-b nằm cùng mảng `this.lineHold.predictions`
  với P-c (kind `"ball"` vs `"run"`) — epilogue duyệt mọi prediction mở và
  rẽ nhánh theo kind; không cần site mới.
- (c) Ưu tiên note: 3 nhánh loại trừ nhau theo thứ tự (store null → không
  sinh mới; possession → carrier) — mỗi prediction hủy nhận đúng 1 note;
  tỉ lệ hủy (đếm note bắt đầu bằng "hủy:") không đổi.
- **Kết quả: 0 hole mới.**

## §3. Grep sau sửa + đánh số vòng tiếp theo

- `":696"` còn 1 lần — trong chú thích sửa ở §6 ("`:696` nằm ngoài guard nên
  không phải chỗ append"), ghi rõ vị trí cũ sai, không phải chỉ thị.
- `"P-c còn mở"` / `"chỉ P-c"` (epilogue cũ): 0 — không còn câu nào nói
  epilogue chỉ đóng P-c.
- Marker `"fix12 Q12"`: 3 dòng (Q12-01, Q12-02 ở §5.2, Q12-03) + 1 marker
  Q12-02 ở §5.1 bị tách dòng ("SỬA fix12" cuối dòng, "Q12-02" đầu dòng sau)
  — đủ 4 vị trí sửa cho 3 finding.
- **Design re-QC lần 3 = `audit/vong-13/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- **Implementation QC dời sang `audit/vong-14/`** — chỉ mở khi design re-QC
  vòng 13 PASS.
- Không ghi đè vòng cũ: `audit_12.md` + file này giữ nguyên trong
  `audit/vong-12/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 13 verdict PASS.
