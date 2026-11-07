# Re-QC vòng 2 — Bản nháp thiết kế sửa L5b (AMEND-C) (2026-11-06)

- Verdict: **PASS** — đủ để triển khai. Không còn finding chặn.
- QC: subagent độc lập (verify-only), không sửa file, không triển khai code. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-06 ~17:27.
- File QC: `design-offball-runs-AMEND-C-DRAFT.md` (28.982 byte, sửa 2026-11-06 17:24).

## B1 — §4.2: SỬA ĐÚNG, đã kiểm chứng độc lập bằng chạy thật

- QC chạy lại `run-b1.ts` (node, không sửa script): output khớp từng số với bảng trong nháp (sprint-run 14,27 m; jog-run 5,77 m; no-live-run 16,38 m; toward/sideways khớp).
- Sanity: helper sửa cho đúng 4,485 / 8,073 / 5,25; ca standing-receiver cho lead x = 70,27 (snapshot test ≈ 70,31 — sai số dừng lặp 0,04 m). Kiểm chứng chéo exec canonical (8,073/4,485/4,485, cùng d0): away 19,57 / 7,50 / 19,89 m — khớp chính xác với nháp.
- Hệ số fixed-point `1/(1 − exec/20)`: QC tính độc lập từ output hàm — away lead / (exec×t0) = 1,491 / 1,221 / 1,237 so với công thức 1,493 / 1,222 / 1,238 (lệch ≤ 0,002 do taper/lặp). Ví dụ standing-receiver: 1,677 chính xác.
- Tỉ lệ DIAG-L5 §1 **không phải** hệ số fixed-point — kiểm chứng từ raw: ratio-of-means = 1,66 / 1,77 / 1,85 (tái tạo chính xác), nhưng median từng flight = 0,95 / 0,95 / 0,00; mean từng flight = 1,66 / 2,32 / 2,02 — mean bị kéo bởi outlier, median xa hẳn. Số QC-1 ước (14,71 / 7,66 / 24,44) quả thật không dùng được: đối chiếu band mới (9,99–18,55 / 4,04–7,50 / 11,47–21,29) thì 7,66 và 24,44 nằm ngoài band.
- Thứ tự hướng nhất quán cả 3 ca: away > sideways > toward. Dải 4–17 m chứa cả 3 giá trị away (5,77–16,38). Band ±30% bắt được bug 30× (lead hỏng 0,26–0,82 m) với biên lớn, và bắt cả implementation tuyến tính qua ca sprint (tuyến tính 8,91 < cận dưới band 9,99).

## N1–N8: tất cả đã sửa đúng (kiểm chứng từng cái)

- **N1:** seed 42, SUCCESS, sprint-run, flightTicks ≥ 30 — QC tính từ raw: **n = 189, static 100,0%, mean exactDisp 0,358 ≈ 0,36 m**. Ngưỡng mean ≥ 1 m phân biệt được code hỏng (0,36 < 1). Lý do dùng mean (receiver bị tường kẹp tại line có thể đứng tại target) đúng cơ chế — DIAG-L5 Q1: wall-clamped static 100% cả hai nhóm.
- **N2:** tập SUCCESS-only + ngưỡng static < 50%. Tính cả flight hỏng thì static chỉ 84,5% (n = 245) — QC tính lại đúng 0,845, nên SUCCESS-only là cần thiết. **PRE không có flight sprint-run nào** — raw PRE: 3.240 flightRows, toàn no-live-run, sprint-run = 0, nên câu về PRE đã xóa đúng.
- **N3:** `suite-l5-fix2.log`: **pass 117, fail 2, tổng 119**. Nháp ghi "119 test snapshot (117 pass + 2 d3-gk đỏ)" ở §5.2/§5.4.
- **N4:** live `sim.ts` đọc `ticksPerSecond` ở **16 chỗ** (grep), đúng như comment sửa trong nháp. Comment cũ sai sự thật đã sửa: giá trị 30 giờ được enforce bằng assert constructor. Constructor ở live `:367`, check 11 cầu thủ ở `:371` — nháp dẫn `:367` cho constructor là đúng dòng.
- **N5:** cả 2 bản scratch đã liệt kê đủ với đúng 2 điểm gọi production mỗi bản. `diag-l5.ts:7` import helper từ `./scratch-l5d/src/pass.ts`; ×30 tay ở **372–373** (đếm dòng trực tiếp).
- **N6:** DIAG-L5 §0: PRE 3-seed stand 0,449 / fracRecvStatic 0,609 = 44,9% / 60,9% như nháp; footnote số 10 seed 59,4% / 45,0% đầy đủ.
- **N7:** §4.1 diễn đạt lockstep đã sửa: "bằng **công thức** displacement của movePlayer trên cùng input (0,1495 ở pace 15 / energy 100)", kèm lý do displacement thật bị kẹp.
- **N8:** `movePlayer` snapshot **663** / live **502** (grep trực tiếp); `mExecSpeedMS` snapshot 2002–2005, dùng ở 2007; lời gọi discount ở snapshot 2043–2050 (const ở 2043, arg inline ở 2049, đóng ở 2050).

## Phạm vi: sạch

- Engine live còn nguyên: `engine/src/sim.ts` md5 `46e3a691595a02ce96bb25030e4520fd` (pre-L4 sạch).
- Toàn bộ nháp vẫn là **ĐỀ XUẤT, chờ re-QC** (header + Phụ lục B). Các chữ "Đã chốt" trong Phụ lục B chỉ nói về AMEND-B và quyết định quy trình — không có phần nào của AMEND-C bị ghi thành đã chốt lén. Tham chiếu CYCLE.md R3 có thật (dòng 21).

## Nit không chặn (sửa kèm lúc triển khai, không cần re-QC vòng 3)

- **N10 — §4.2, parenthetical về median chưa đúng cho cả 3 nhóm.** Nháp viết tỉ lệ DIAG-L5 "bị kéo bởi perturbation của target và outlier (median ≈ 0,95 trên từng flight)". QC tính từ raw: median từng flight = **0,95 / 0,95 / 0,00** (sprint / jog / no-live). Nhóm no-live-run có median 0,00 vì 61,8% flight có leadDist == 0 (không có live run → lead nằm tại chỗ). Kết luận mà câu này phục vụ (tỉ lệ mean không phải hệ số fixed-point) vẫn đúng — median 0,00 của nhóm no-live càng củng cố nó — nhưng câu chữ cần sửa thành median theo từng nhóm (0,95 / 0,95 / 0,00) hoặc giới hạn ở sprint/jog-run.
- **N11 — §1.2, anchor dòng của lời gọi discount trong 2 bản scratch.** Nháp ghi "unreachableLeadDiscount ở 2056" / "ở 2148" — đó là dòng đóng `);` của lời gọi; lời gọi bắt đầu ở **2049** / **2141** (const `reachDiscount`). Nên dẫn dòng bắt đầu cho nhất quán.
- **N12 — §1.2, nhãn "vSprintMS" dễ đọc nhầm thành biến local.** Trong `sim.ts` snapshot không có biến tên `vSprintMS`; lời gọi ở 2043–2050 truyền `sprintSpeedMS(...)` inline (dòng 2049). `vSprintMS` là tên **tham số** của `unreachableLeadDiscount` trong `pass.ts`. Dòng trong bảng đã ghi rõ `sprintSpeedMS(...)` inline nên vẫn tìm được — chỉ cần thêm "(tham số của hàm)".

## Kết luận

**PASS.** B1 đã sửa đúng theo hướng (a) của QC-1 — kỳ vọng là output fixed-point thật, chạy lại khớp từng số; N1–N8 đều sửa đúng và kiểm chứng được từ raw data / code / log. Triển khai được AMEND-C với 3 nit N10–N12 sửa kèm.
