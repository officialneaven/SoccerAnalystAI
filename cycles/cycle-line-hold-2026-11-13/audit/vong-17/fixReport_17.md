# Fix Report vòng 17 — tidy Khuyến nghị sau QC17 PASS (0 Chặn / 0 Cần sửa / 3 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 16).
- **Đối chiếu:** `audit/vong-17/audit_17.md` (Q17-01…Q17-03); code đọc lại:
  `engine/src/sim.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Tính chất vòng này:** QC17 đã **PASS** (0 Chặn) — delta được implement
  ngay. Vòng này chỉ áp 2 Khuyến nghị vào delta dưới dạng tidy làm rõ
  (không đổi quyết định thiết kế nào), để implementer khỏi phải tự suy ra.
  Không mở QC thiết kế mới cho 2 tidy này — implementation QC vòng 18 sẽ
  kiểm implementation theo delta đã tidy. File này nằm trong `audit/vong-17/`
  (cùng vòng với audit nó sửa theo).
- **Kết quả:** 2/3 khuyến nghị đã áp vào delta (Q17-01, Q17-02); Q17-03
  không cần sửa delta (QC17 đã tự verify 5 cơ chế, không hole ẩn).

## §0. Verify trước khi sửa

| Finding | Claim QC17 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q17-01 | "Nới ranh giới" chưa nêu tên hai khai báo kiểu phải nới cùng (`sim.ts:3455` annotation trả về, `:3492` khai báo local) | `:3455` `scored: { m: SimPlayer; score: number }[];` trong annotation trả về của `scorePassTargets` ✓; `:3492` `const scored: { m: SimPlayer; score: number }[] = [];` ✓ — cả hai phải nới cùng kiểu mở rộng thì code mới compile | ✅ ĐÚNG |
| Q17-02 | Test (b)(i) chưa pin `oldPlayers = []` cho lần gọi đầu | Đúng — test (b)(i) nói "gọi với store chứa A" mà không pin đầu vào lần đầu; lần gọi đầu có `oldCtx = null` thì `oldPlayers` tự nhiên là `[]` (không có store cũ) — pin rõ để test không mơ hồ | ✅ ĐÚNG |
| Q17-03 | LAP L-R1 tuyên bố "MỌI cơ chế" nhưng sót 5 cơ chế (QC17 đã tự verify cả 5 đều truy được, không hole ẩn) | Ghi nhận — không sửa delta (không có hole để sửa); LAP L-R1 §2 trong fixReport_16 giữ nguyên (file vòng cũ) | ✅ Ghi nhận, không sửa |

## §1. Bảng tidy (2/2 áp được)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q17-01 | Khuyến nghị | "Nới ranh giới": ghi rõ hai khai báo kiểu phải nới cùng — annotation trả về `sim.ts:3455` và khai báo local `sim.ts:3492` (cùng thêm `lead: { x: number; y: number }`). Không đổi thiết kế. |
| Q17-02 | Khuyến nghị | Test (b)(i): pin lần gọi đầu (`oldCtx = null`, `oldPlayers = []`). Không đổi thiết kế. |
| Q17-03 | Khuyến nghị | Không sửa delta. |

## §2. Trạng thái vòng

- Design T4 **PASS QC17 (0 Chặn)** — chuyển sang implement. Vòng tiếp theo
  là **implementation QC (`audit/vong-18/`)**, sau khi implementer xong.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  implementation QC vòng 18 verdict PASS.
