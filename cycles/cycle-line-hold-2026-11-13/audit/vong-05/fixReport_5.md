# Fix report vòng 5 — Design line-hold 4-2-3-1 (cycle-line-hold-2026-11-13)

- **Ngày**: 13/11/2026
- **Người sửa**: DESIGNER subagent (fix round 5)
- **Ứng với**: `audit/vong-05/audit_5.md` (QC độc lập vòng 5 — FAIL theo bar
  0 blocker + 0 major + 0 open minor: 3/3 phần còn lại của vòng 3 CLOSED
  (R3-01, R3-02, R3-05), 6/6 findings vòng 4 CLOSED (R4-01..R4-06, gồm
  1 major R4-02), 0 REOPENED, 1 finding mới R5-01 (minor))
- **Phạm vi sửa**: `DESIGN-LINE-HOLD-4231.md` (1793 → 1815 dòng) +
  `LAP-10X-DESIGN.md` (vòng 23 + chốt sau fix round 5) +
  `audit/vong-04/fixReport_4.md` (chỉ thêm ghi chú ERRATA ở cuối file, không
  sửa nội dung cũ). Không sửa spec tactics, không chạm engine code, không
  commit/push/deploy.
- **Instruction mirror đã đọc**: `~/workspace/instruction/` đồng bộ 2026-10-16
  (ghi theo C15).
- **Engine đối chiếu**: `engine/src/sim.ts` + `engine/src/gk.ts` — mọi trích
  dẫn code dưới đây đều đọc trực tiếp bằng `awk` in số dòng, không đọc theo
  trí nhớ vị trí dòng.

## Chi tiết sửa

| Finding | Nguyên nhân gốc | Cách sửa | File đã đổi | Verify (lệnh / bằng chứng) | Trạng thái |
|---------|----------------|----------|-------------|-----------------------------|------------|
| R5-01 (minor) | Luật "điểm bóng tới" kind `"ball"` (§6.1) cho hai tọa độ khác nhau trong đúng trường hợp thủ môn bắt gọn. Head rule (b) định nghĩa "vị trí bóng (`ballX`, `ballY`) tại THỜI ĐIỂM `flight` → null" — nhưng trong `resolveShotFlight`, tại `flight` → null (`sim.ts:4122`) thì `ballX/ballY` vẫn là điểm đích đã clamp (`:3990-3991` trong `advanceFlight`), còn thủ môn đang ở `(gk.x, gk.y)`, cách điểm đích một khoảng `gkDist`. Gloss cùng section lại ghi "thủ môn bắt gọn → vị trí thủ môn tại tick bắt". Bóng chỉ về tới vị trí thủ môn SAU ĐÓ, trong `gkCatchSave` (`:4869-4870`: `ballX = gk.x; ballY = gk.y;`) — tức sau thời điểm head rule quy định đọc. Hai cách đọc lệch nhau đúng `gkDist`: reach thủ môn theo `gk.ts` (`gkReachM`) là ~1.3–3.9 m (hai GK của fixture đều 3.26 m), và save vẫn có thể xảy ra ngoài reach với xác suất giảm (`beyond = max(0, gkDist − reachM)`), nên lệch có thể vượt 3.26 m. B-16 (ngưỡng "đoán đúng") còn BLANK nên không thể viện dung sai. Design cũng không nói GK bắt có tính là "receiver nhận" theo (a) hay rơi vào (b) — T2 phải đoán. Câu "head rule nay khớp chúng" (§6.1 kind `"ball"`) vì vậy là SAI ở đúng trường hợp này | **CHỌN (A): GK bắt gọn là trường hợp (a) — receiver = GK, điểm = vị trí GK tại tick bắt.** Lý do chọn (A) thay vì (B): `gkCatchSave` đặt `carrier = gk` (`sim.ts:4867`) — thủ môn TRỞ THÀNH carrier mới, đúng định nghĩa nhánh (a) "có receiver nhận bóng → vị trí receiver tại tick nhận (carrier mới = receiver)"; chọn (B) (điểm đích đã clamp) sẽ cho một "điểm bóng tới" mà bóng không bao giờ tới (bóng dừng ở vị trí GK, cách điểm đích `gkDist`), và sẽ mâu thuẫn với `carrier = gk` — prediction đúng về điểm đích nhưng sai về người giữ bóng tiếp theo vẫn được tính là đúng. Cụ thể sửa trong §6.1 kind `"ball"` (:1457-1501): (1) head rule (a) thêm "thủ môn bắt gọn thuộc (a), không thuộc (b): receiver = thủ môn, điểm = vị trí thủ môn tại tick bắt"; head rule (b) thu hẹp thành "không ai nhận (và thủ môn không bắt gọn)"; (2) gloss "thủ môn bắt gọn → vị trí thủ môn tại tick bắt" rút khỏi danh sách điểm theo (b), thay bằng ghi chú sửa R5-01 nêu rõ vì sao vị trí cũ sai (tại `:4122` `ballX/ballY` vẫn là điểm đích đã clamp `:3990-3991`; bóng chỉ về vị trí GK sau đó trong `gkCatchSave` `:4869-4870`, đồng thời `carrier = gk`); (3) câu cũ "head rule nay khớp chúng" BỎ — ghi rõ câu này là SAI ở đúng trường hợp GK bắt, head rule (a)/(b) nay khớp các gloss còn lại; (4) T2 đọc vị trí GK tại tick bắt (`ballX/ballY` sau `gkCatchSave`, hoặc `gk.receiptX/Y` — `sim.ts:4872-4873`), không đọc `ballX/ballY` tại thời điểm `flight` → null; (5) **cùng một lựa chọn áp cho penalty được GK cứu**: penalty đi chung đường `flight` → null ở `:4122` rồi `resolvePenaltyFlight` (`:4394+`) — cứu bắt gọn gọi `gkCatchSave` (`:4437`) nên thuộc (a), điểm = vị trí GK tại tick bắt; penalty bị parry thì `startLooseBall` (bóng lỏng) nên thuộc (b), điểm = điểm đích đã clamp đọc tại `flight` → null. Không đặt số mới, B-16 giữ BLANK | `DESIGN-LINE-HOLD-4231.md` §6.1 kind `"ball"` (:1457-1501) | `awk 'NR==3990\|\|NR==3991' sim.ts` → clamp điểm đích trong `advanceFlight`; `awk 'NR==4122' sim.ts` → `this.flight = null;` trong `resolveShotFlight`; `awk 'NR>=4867 && NR<=4873' sim.ts` → `carrier = gk` (:4867), `ballX = gk.x; ballY = gk.y;` (:4869-4870), `gk.receiptX/Y = gk.x/gk.y` (:4872-4873); `awk 'NR==4250' sim.ts` → `gkCatchSave` trong `resolveShotFlight` (sút open-play); `awk 'NR==4394' sim.ts` → `resolvePenaltyFlight`; `awk 'NR==4437' sim.ts` → `gkCatchSave` trong `resolvePenaltyFlight` (penalty cứu bắt gọn); `gk.ts:50-65` → `gkReachM` ~1.3–3.9 m, fixture GKs 3.26 m (đọc trực tiếp, khớp audit_5); `grep -n "head rule nay khớp chúng" DESIGN` → chỉ còn 1 hit là câu trích lịch sử trong chính ghi chú sửa R5-01 (:1483, ghi rõ là bản cũ SAI) — không còn câu khẳng định live nào; `grep -n "thủ môn bắt gọn" DESIGN` → 2 hit, cả hai đều trong đoạn sửa R5-01; `grep -n "R5-01" DESIGN` → 2 hit (§6.1 head rule + ghi chú sửa) | đã sửa |

## Kiểm hồi quy (không mở lại finding vòng 1–4)

- **Các trường hợp kind `"ball"` khác không đổi:** ra ngoài (clamp
  `:3903-3904` → null `:3914`), vào lưới (clamp `:3990-3991` → null
  `:4122`, x đã clamp về 0/110 = điểm cắt vạch cầu môn), bóng lỏng/parry/
  block (vị trí bóng tại `flight` → null = vị trí dừng) — rework vòng 5
  chỉ di chuyển trường hợp GK bắt từ (b) sang (a), không chạm các gloss
  còn lại; câu kết "Một định nghĩa, bao hết các trường hợp" nay ghi rõ
  "GK bắt gọn thuộc (a), các trường hợp còn lại không ai nhận thuộc (b)".
- **Không chạm §1.3 / §3.8 / §7.1:** triangle 10 tam giác, ma trận 25 hàng,
  BLANK B-01..B-23 không thêm/bớt; không có số bịa mới (các số trong rework
  đều là số đã có trong engine: `:3990-3991`, `:4122`, `:4250`, `:4394`,
  `:4437`, `:4867-4873`, reach GK ~1.3–3.9 m là số PROVISIONAL đã có trong
  `gk.ts`).
- **Errata fixReport_4 (không phải finding của design):** audit vòng 5 §E
  ghi nhận dòng verify R4-06 của fixReport_4 ghi số chưa chính xác (cụm
  "B-18 được đo xong" bị ngắt dòng :337–:338 nên grep nguyên cụm cho 0 hit
  tổng cộng, không phải "0 + 1 hit ở :338") — đã thêm ghi chú ERRATA có
  ngày ở cuối `audit/vong-04/fixReport_4.md`, KHÔNG sửa lặng nội dung cũ.
  Kết luận thực chất của R4-06 vẫn đúng (không còn câu khẳng định live
  nào). Bài học verify grep cụm dài bị ngắt dòng đã ghi trong errata.

## Chưa sửa được
- **Không có finding R5 nào chưa sửa.** 1 finding mới R5-01 (minor) đã sửa
  trong fix round 5.
- **Còn mở ngoài phạm vi fix round (không phải finding vòng 5): F-02 (phần
  gốc — defect hình học ở anchor nghỉ):** tam giác duy nhất của LDM—RDM
  (LDM—RDM—CAM) vẫn suy biến diện tích 0 ở trạng thái nghỉ — việc loại bỏ
  hẳn defect vẫn thuộc tactics chat / Danny, không phải của design này
  (đã ghi từ fixReport_1/2/3/4 + audit vòng 5 §D).

## Đề nghị cho audit_6
- Verify fix R5-01 trên file sửa: head rule (a) có ghi GK bắt thuộc (a)
  với receiver = GK + điểm = vị trí GK tại tick bắt không; head rule (b)
  có thu hẹp loại trừ GK bắt không; gloss GK bắt còn nằm trong danh sách
  điểm theo (b) không; câu "head rule nay khớp chúng" còn tồn tại dạng
  khẳng định live không (chỉ còn câu trích lịch sử trong ghi chú sửa, ghi
  rõ là bản cũ SAI); T2 có hướng dẫn đọc vị trí GK tại tick bắt
  (`gkCatchSave` / `gk.receiptX/Y`) thay vì `ballX/ballY` tại `flight` →
  null không; lựa chọn có áp tường minh cho penalty được GK cứu
  (`resolvePenaltyFlight` `:4394+` → `gkCatchSave` `:4437` thuộc (a);
  parry → bóng lỏng thuộc (b)) không.
- Verify bằng đọc trực tiếp `sim.ts` bằng `awk` có in số dòng cho mọi trích
  dẫn mới (`:3990-3991` clamp, `:4122` null, `:4250` catch open-play,
  `:4394`/`:4437` penalty, `:4867-4873` `gkCatchSave`), theo cùng phương
  pháp audit vòng 5.
- Kiểm hồi quy: các trường hợp kind `"ball"` khác (ra ngoài / vào lưới /
  bóng lỏng) không đổi; ma trận 25 hàng, bảng diện tích 10 tam giác duy
  nhất, BLANK B-01..B-23 đủ mặt trong §7.1; `grep "0 finding mở"` không
  có claim khẳng định nào từ designer (xem LAP vòng 23 + chốt sau fix
  round 5).
- LAP-10X: verify vòng 23 + chốt sau fix round 5 KHÔNG chứa claim
  "0 finding mở từ audit vòng 5".

## Follow-up cho coordinator (KHÔNG thuộc fix round — parent/coordinator sở hữu)
- **CYCLE-README.md — T1/T3 row** vẫn chưa đồng bộ REQ-LH-06/07 (đã nêu ở
  fixReport_1/2/3/4 + audit vòng 4 §E + audit vòng 5 §E; designer không
  tự sửa — đúng thẩm quyền).
- **F-02 (phần gốc)** vẫn mở theo thẩm quyền tactics/Danny (xem "Chưa sửa
  được").
