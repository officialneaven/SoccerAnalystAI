# Fix Report vòng 14 — sửa DESIGN-T4-DELTA.md theo audit_14.md (FAIL: 0 Chặn / 1 Cần sửa / 2 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 13).
- **Đối chiếu:** `audit/vong-14/audit_14.md` (Q14-01…Q14-03); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`, `engine/test/line-hold.test.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_14.md` giữ nguyên;
  file này nằm trong `audit/vong-14/` (cùng vòng với audit nó sửa theo).
- **Kết quả:** 3/3 finding đã sửa trong delta (Q14-03: phần claim sai trong
  fixReport_13 không sửa lại — file vòng cũ; phần marker thiếu trong delta
  đã bổ sung). QC thiết kế lại lần 5 = **vòng 15** (`audit/vong-15/`);
  implementation QC dời sang **vòng 16** (xem §3).

## §0. Verify trước khi sửa — mọi claim QC14 kiểm lại trên disk

| Finding | Claim QC14 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q14-01 | Fix13 làm đủ nửa cơ chế Q13-01 nhưng thiếu test bảo vệ — grep "còn nguyên" = 0; test cuối trận hiện có ("không còn kind `"ball"` nào có `note = null` sau `run()`") mù trước failure mode ghi đè (epilogue ghi đè vẫn pass trong khi tỉ lệ hủy = 0 và `correct: false` bị xóa) | grep delta "còn nguyên" = 0. Test cuối trận đúng là mù: prediction bị ghi đè nhận note "chưa kết thúc" ≠ null nên vẫn pass test "không còn `note = null`". Cùng mẫu lỗi Q13-02 vòng trước (test yêu cầu rõ mà thiếu) | ✅ ĐÚNG — Cần sửa thật |
| Q14-02 | Câu định nghĩa liệt kê "no-direction ghi note" lược mất chủ thể — resolver không ghi (trả `"no-direction"` không chạm field), sweep mới ghi | `resolveRunPrediction` (`line-hold.ts:471-495`): nhánh net=0 `return "no-direction"` không chạm field nào; sweep ghi note theo thiết kế fix11. Câu định nghĩa §5.1 dòng 359 đúng là không nêu ai ghi | ✅ ĐÚNG (Khuyến nghị) |
| Q14-03 | fixReport_13 §3 sai chi tiết (claim `"eventTick === null"` "chỉ trong đoạn định nghĩa" — thực tế 3 chỗ, thêm dòng 593 ở sweep; marker "fix13 Q13" overstated — Q13-03 không có marker nào, Q13-01 chỉ 2/5 chỗ mang marker) | grep delta: "fix13 Q13-01" chỉ ở 2 chỗ (định nghĩa :356, sweep :592); 4 chỗ thay predicate còn lại (:386 hook, :449 bảng, :472 hook `:3294`, :613 epilogue) không mang marker; "fix13 Q13-03" = 0. Nội dung sửa trong delta thì đúng — chỉ claim trong fix report sai | ✅ ĐÚNG (Khuyến nghị — phần fix report không sửa lại, phần marker thiếu trong delta đã bổ sung, xem §1) |

## §1. Bảng sửa theo từng finding (3/3)

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q14-01 | Cần sửa | §5.1 evidence: **test bảo vệ predicate "mở"** (ghi rõ test cuối trận cũ mù trước failure mode ghi đè): (a) trace cuối trận (seed có hủy + mất bóng — implementer chọn seed sau khi chạy thử, vd 42): tồn tại prediction note bắt đầu "hủy:" (epilogue ghi đè sẽ cho 0) VÀ tồn tại prediction note "mất bóng tick N" với `correct: false` (ghi đè sẽ xóa); (b) unit test gọi trực tiếp hook hai lần trên cùng Sim: hủy một P-b rồi đổi context — assert note vẫn giữ NGUYÊN (không bị ghi đè thành "hủy: đổi carrier"). Cả hai là cổng fail. Match-level: báo cáo số note "hủy:" + tỉ lệ hủy theo seed. |
| Q14-02 | Khuyến nghị | §5.1 định nghĩa "mở": "no-direction ghi note" → "no-direction ghi note (sweep ghi — resolver trả `"no-direction"` mà không chạm field nào)". |
| Q14-03 | Khuyến nghị | Delta: bổ sung marker còn thiếu — 4 chỗ thay predicate Q13-01 (:386, :449, :472, :613) nay đều mang "(SỬA fix13 Q13-01)"; §6 sửa số dòng nay mang "(SỬA fix13 Q13-03: số dòng guard/ghi đè)". fixReport_13 §3 giữ nguyên (file vòng cũ — không ghi đè). |

## §2. LAP focused trên phần đã sửa (1 vòng J-R1)

Kiểm test bảo vệ mới viết ra có implement được không:

- (a) Trace cuối trận: hủy xảy ra ở mọi lần đổi context (mỗi đường chuyền)
  nên note "hủy:" tồn tại trong bất cứ trận đầy đủ nào; mất bóng pre-kick
  qua tackle tại `sim.ts:3294` (`tick % 900 === 0`) — implementer chọn seed
  sau khi chạy thử (đã ghi rõ trong test, không fix cứng seed chưa kiểm).
- (b) Unit test hai lần gọi hook: test suite đã có precedent truy cập
  private Sim qua `any` (`engine/test/line-hold.test.ts:300`:
  `const sim: any = new Sim(...)`) — gọi trực tiếp hook / `updateAnticipation`
  trong test là làm được theo pattern có sẵn.
- **Kết quả: 0 hole mới.**

## §3. Grep sau sửa + đánh số vòng tiếp theo

- `"giữ NGUYÊN"`: 1 (test (b) — assert note không bị ghi đè); test (a) kiểm
  bằng sự tồn tại của note "hủy:" / "mất bóng" trong trace cuối trận, không
  dùng cụm "giữ nguyên".
- `"fix13 Q13-01"`: 6 chỗ (định nghĩa, 5 chỗ thay predicate — sweep đã có
  từ fix13, 4 chỗ bổ sung ở fix14). `"fix13 Q13-03"`: 1 (§6).
- `"no-direction ghi note (sweep ghi"`: 1 (định nghĩa đã sửa).
- **Design re-QC lần 5 = `audit/vong-15/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- **Implementation QC dời sang `audit/vong-16/`** — chỉ mở khi design re-QC
  vòng 15 PASS.
- Không ghi đè vòng cũ: `audit_14.md` + file này giữ nguyên trong
  `audit/vong-14/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 15 verdict PASS.
