# Fix Report vòng 15 — sửa DESIGN-T4-DELTA.md theo audit_15.md (FAIL: 0 Chặn / 1 Cần sửa / 1 Khuyến nghị)

- **Cycle:** `cycles/cycle-line-hold-2026-11-13/`
- **Đối tượng sửa:** `DESIGN-T4-DELTA.md` (delta T4 sau fix round 14).
- **Đối chiếu:** `audit/vong-15/audit_15.md` (Q15-01, Q15-02); code đọc lại:
  `engine/src/sim.ts`, `engine/src/line-hold.ts`, `engine/test/line-hold.test.ts`.
- **Ngày sửa:** 2026-11-14 (giờ +07).
- **Quy tắc vòng:** không ghi đè vòng cũ. `audit_15.md` giữ nguyên;
  file này nằm trong `audit/vong-15/` (cùng vòng với audit nó sửa theo).
- **Kết quả:** 2/2 finding đã xử lý trong delta (Q15-01 sửa; Q15-02 không
  cần sửa delta — delta đã hedge đúng, chỉ ghi nhận). QC thiết kế lại lần 6
  = **vòng 16** (`audit/vong-16/`); implementation QC dời sang **vòng 17**
  (xem §3).

## §0. Verify trước khi sửa — mọi claim QC15 kiểm lại trên disk

| Finding | Claim QC15 | Kiểm lại | Kết quả |
|---|---|---|---|
| Q15-01 | Test (b) "gọi trực tiếp hook hai lần" không thực thi được như viết: hook P-b là code nội tuyến tại 2 call site (`sim.ts:2272` + `:3833`), delta nói rõ "không phải sửa trong `updateAnticipation`" — không tên hàm, không signature, không yêu cầu tách thành method. Precedent `any` chỉ chứng minh gọi được private method có sẵn (`updateAnticipation`), mà gọi nó thì bỏ qua hook hoàn toàn | Delta §5.1 trigger (trước sửa): hook mô tả là code tại 2 call site, "không phải sửa trong `updateAnticipation`" — đúng là không có tên/signature method nào. Gọi `updateAnticipation` qua `any` đúng là bỏ qua hook (hook nằm ở call site, không nằm trong method). fixReport_14 §2(b) viện precedent `any` sai chỗ — precedent chỉ chứng minh gọi được method có sẵn, không chứng minh gọi được hook nội tuyến | ✅ ĐÚNG — Cần sửa thật |
| Q15-02 | fixReport_14 §2(a) claim "hủy xảy ra ở mọi lần đổi context" nói quá ở mức phổ quát (hủy chỉ xảy ra khi có P-b đang mở); kết luận tồn tại thì đúng, delta đã hedge đúng ("chọn seed sau khi chạy thử") | Đúng: hủy cần P-b đang mở tồn tại — đổi context khi không có prediction mở nào thì không có gì để hủy. Delta §5.1 test (a) ghi "implementer chọn seed sau khi chạy thử" — đã hedge đúng, không cần sửa delta | ✅ ĐÚNG (Khuyến nghị — chỉ ghi nhận, không sửa file vòng cũ) |
| (QC15 verify thêm) | Test (a) seed 42 đứng được: QC15 chạy Sim thật full trận — seed 42 = 91 tackle-won (đầu tiên tick 4500, 1-0 khớp baseline), seed 1 = 105; site `:3294` đúng là pre-kick | Ghi nhận: "vd 42" trong test (a) nay có bằng chứng chạy thật từ QC15 (91 tackle-won seed 42) — không cần sửa delta | ✅ Ghi nhận |

## §1. Bảng sửa theo từng finding

| ID | Mức | Sửa trong delta |
|---|---|---|
| Q15-01 | Cần sửa | §5.1 trigger: hook nay là **method private có tên trên Sim** — `private syncBallPredictions(oldCtx: { possession: TeamSide; carrier: SimPlayer \| null } \| null, oldPlayers: SimPlayer[], tick: number): void` (tên lấy theo ví dụ QC15 nêu ở audit_15.md:106 — trùng tên đề xuất của chính QC). Method xử lý cả hai chiều diff, đọc context/membership MỚI từ `this.anticipationContext`/`this.anticipation` (đã cập nhật bởi `updateAnticipation` vừa gọi). Tại mỗi site: đọc cũ → gọi `updateAnticipation` → gọi `this.syncBallPredictions(oldCtx, oldPlayers, tick)`. KHÔNG sửa trong `updateAnticipation` (method riêng, gọi từ 2 site — giữ ranh giới fix11). Test (b) viết lại thành 3 lần gọi trực tiếp method qua `any`: (i) store chứa A → sinh prediction; (ii) A ra store (ctx không đổi) → hủy "hủy: ra store tick N"; (iii) context đổi → assert note của A vẫn là "hủy: ra store tick N". |
| Q15-02 | Khuyến nghị | Không sửa delta (delta đã hedge đúng). Chỉ ghi nhận ở đây: claim phổ quát trong fixReport_14 §2(a) là nói quá — hủy cần P-b đang mở tồn tại. |

## §2. LAP focused trên phần đã sửa (1 vòng K-R1)

- (a) Tên method không trùng code hiện có: grep `syncBallPredictions` toàn
  `engine/src/` = 0 (chỉ xuất hiện ở `audit_15.md:106` dưới dạng ví dụ đề
  xuất của QC — nay lấy đúng tên đó).
- (b) Signature khớp kiểu có sẵn: `oldCtx` cùng kiểu với field
  `anticipationContext` (`sim.ts:1854`:
  `{ possession: TeamSide; carrier: SimPlayer | null } | null`).
- (c) Cả hai call site đều có `tick` trong scope: `:2272` trong
  `microDecide(tick)` (`:2195`); `:3833` trong `decide(tick)` (`:3635`,
  dùng `tick` ngay tại `:3833`).
- (d) Method đọc state mới từ `this.anticipation`/`this.anticipationContext`
  — đều là field của Sim, đọc được; test đặt state mới qua `any` trước mỗi
  lần gọi (precedent `line-hold.test.ts:300`).
- **Kết quả: 0 hole mới.**

## §3. Grep sau sửa + đánh số vòng tiếp theo

- `"syncBallPredictions"`: 3 lần trong delta (định nghĩa method ở trigger,
  1 lần gọi ở mô tả site, 1 lần ở test (b)).
- `"fix15 Q15-01"`: 2 (trigger + test (b)).
- `"gọi trực tiếp hook hai lần"`: 0 (câu cũ đã thay bằng 3 lần gọi method).
- **Design re-QC lần 6 = `audit/vong-16/`** (QC thiết kế độc lập trên delta
  đã sửa theo fix này).
- **Implementation QC dời sang `audit/vong-17/`** — chỉ mở khi design re-QC
  vòng 16 PASS.
- Không ghi đè vòng cũ: `audit_15.md` + file này giữ nguyên trong
  `audit/vong-15/`.
- Không ghi `☑ Done` / `green_bug_free` — vòng này ☐ Not done cho tới khi
  QC vòng 16 verdict PASS.
