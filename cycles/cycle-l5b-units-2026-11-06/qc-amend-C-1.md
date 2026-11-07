# Re-QC vòng 1 — Bản nháp thiết kế sửa L5b (AMEND-C) (2026-11-06)

- Verdict: **FAIL — 1 finding chặn (B1)**. Phần còn lại về cơ bản đúng; B1 phải sửa rồi re-QC vòng 2. Không triển khai với §4.2 như hiện tại.
- QC: subagent độc lập (verify-only), không sửa file, không chạy code production. Bản ghi này do con chép lại từ báo cáo QC giao 2026-11-06 ~17:14.
- File QC: `design-offball-runs-AMEND-C-DRAFT.md` (23.002 byte).

## Đã xác minh ĐÚNG (không finding)

- **Hướng (a) đúng.** Grep toàn repo: 38 lần xuất hiện `jogSpeedMS|sprintSpeedMS`, tất cả trong `cycles/cycle-l5-velocity-2026-11-06/` (snapshot, scratch, diag script) — không có điểm gọi nào khác ngoài 2 điểm production trong `decide()` (snapshot `sim.ts:2002–2005` → `computeLeadPoint`, `:2043–2050` → `unreachableLeadDiscount`). Cả hai đều muốn m/s. `movePlayer` không gọi helper (tự inline công thức). `offball.ts` không gọi helper. Không có helper tốc độ nào khác trả sai đơn vị (`receiverReadiness`/`turnPenalty` nhận m/s thật; `PASS_SPEED_M_S`/`SHOT_SPEED_M_S` là hằng m/s; `peakSpeed`/`instSpeed` tính bằng displacement × ticksPerSecond).
- **Mâu thuẫn test trong snapshot đúng như nháp mô tả.** `pass.test.ts:108–120` assert helper = 0,1495/0,175/0,315 (m/tick, comment ghi rõ "Speeds are in m/tick here") trong khi các test lead ngay dưới truyền `execSpeedMS: 4.485/8.073/9.45/8/5` (m/s thật).
- **Mọi giá trị tính tay đều đúng:** pace 15 → jog 0,1495 m/tick = 4,485 m/s, sprint 8,073; pace 20 → 0,175 = 5,25, sprint 9,45; energy 50 → ×0,775 = 3,476; injured → ×0,5 = 2,2425.
- **Số DIAG-L5 trích đúng:** mean lead 0,18 m (L5) / 1,24 m (PRE); tỉ lệ 1,66/1,77/1,85; Q2 (30/22/12/1/0/0), Q3, Q4 — tất cả khớp `DIAG-L5.md` và `diag-l5-raw.json`.
- **Phạm vi sạch:** không có cơ chế nào ngoài lỗi đơn vị lọt vào; §7 giữ nguyên từng ngưỡng; ngoại lệ 2 test d3-gk ghi đúng; §3 đầy đủ và đúng thứ tự; snapshot đã chứa fix taper `tc >= 0`, hiệu chỉnh D1, cờ N12.
- **Cổng sanity mean lead > 1 m đứng được** (tripwire chống lỗi 30×). **NOT_REACHED ≤ 10 "có ý nghĩa trở lại" là đúng.** Breakdown runSpeed giữ cổng cứng nhất quán AMEND-B §5.3 + N11.

## B1 — CHẶN: §4.2 — giá trị kỳ vọng và dung sai ±30% mâu thuẫn với hành vi fixed-point của chính hàm

- Bảng DIAG-L5 §1: tỉ lệ lead đo được / lead dự đoán (exec sai đơn vị × thời gian bay thực) = **1,66 / 1,77 / 1,85**. Hàm không trả `exec × t_thực`; nó trả fixed point `exec × t*` với `t*` tự phụ thuộc vào lead — khuếch đại `1/(1−exec/20)` (test standing-receiver trong snapshot: `exec 8.073 × 1,5 s = 12,11 m`, hàm trả **20,31 m**, tỉ lệ 1,677).
- Giá trị kỳ vọng §4.2 (= dự đoán ×30 = `exec_đúng × t_thực`) bỏ qua hệ số này. Áp hệ số đo được: sprint-run ≈ 14,71 m (band 6,20–11,52), jog-run ≈ 7,66 m (band 3,03–5,63), no-live-run ≈ 24,44 m (band 9,25–17,17) — **cả 3 ca ngoài band**. Dung sai ±30% chỉ bao tới 1,3×, hẹp hơn hệ số ~1,7 mà nháp tự ghi là BLANK.
- Hệ quả: test §4.2 như viết sẽ **FAIL trên code sửa đúng**, không chỉ FAIL trên code hỏng — test chặn vòng vì lý do sai. Dải 4–13 m ở §0 mắc cùng lỗi (ước lượng tuyến tính ×30, không phải dải fixed-point thật).
- Cách sửa (drafter chọn một, re-QC vòng 2 kiểm chứng): (a) chạy hàm đã sửa đơn vị trên đúng các ca tái tạo từ `diag-l5-raw.json` và đặt kỳ vọng theo output fixed-point thật; hoặc (b) nới dung sai bao được hệ số đã biết (vd. ×/÷2) và ghi rõ lý do; hoặc (c) viết lại §4.2 thành test dải (vd. 3–25 m) thay vì điểm ±30%. Đồng thời sửa dải thiết kế 4–13 m ở §0 cho khớp (hoặc ghi rõ nó là ước lượng tuyến tính, không phải dải fixed-point).

## N1–N8 — Không chặn (sửa kèm trong cùng lần sửa)

- **N1:** §4.3(i) `exactDisp > 0` không phân biệt được code hỏng — mean exactDisp trên code hỏng là 0,18 m (sprint-run 0,27 m) > 0, nên (i) PASS trên code hỏng. Chỉ (ii) (tỉ lệ static < 100%) mới FAIL trên code hỏng. Sửa: nâng (i) lên ngưỡng có ý nghĩa (vd. `exactDisp ≥ 1 m`, hoặc ≥ 50% leadDist).
- **N2:** §4.3(ii) chưa định nghĩa scenario — "tỉ lệ static trong scenario < 100%": một flight thì tỉ lệ chỉ 0% hoặc 100%; tập flight thì chưa ghi tập nào, ngưỡng nào. Sửa: định nghĩa rõ (vd. mọi flight sprint-run có flightTicks ≥ 30 ở seed 42, assert static rate < 100% — tốt hơn < 50%).
- **N3:** §5.2/§5.4 ghi sai số lượng test ("101 test cũ") — suite trong snapshot là **119 test** (101 pre-L4 + 6 AMEND-A + 12 AMEND-B; log L5-fix2: 117 pass + 2 fail = 119). Sửa số: 119 test snapshot (kỳ vọng 117 pass + 2 d3-gk đỏ) + test mới §4.
- **N4:** `TICKS_PER_SECOND = 30` hard-code một giá trị config, và comment "today the engine assumes fixed 30 everywhere" là **sai** — `sim.ts` đọc `this.config.ticksPerSecond` ở ~15 chỗ. Sửa: (a) assert `ticksPerSecond === 30` trong constructor `Sim` để đổi tick rate thì nổ to thay vì sai lặng; hoặc (b) truyền tick rate làm tham số cho helper. Tối thiểu sửa comment cho đúng sự thật.
- **N5:** §1.2 thiếu 2 bản scratch trong bảng kiểm kê (`scratch-l5-instr/src/sim.ts`, `scratch-l5d/src/sim.ts`, mỗi bản đúng 2 điểm gọi production). Liệt kê để khỏi ai soát lại; ghi rõ `diag-l5.ts` import helper từ `scratch-l5d` và tự ×30 tay nên vẫn nhất quán sau fix.
- **N6:** §5.3 trộn hai nền số không ghi rõ — cột PRE recvStatic 59,4% / stand 45,0% là trung bình **10 seed**; cột L5-broken 77,8% / 41,1% là **3 seed**. Nền 3-seed của PRE theo DIAG-L5 §0 là 60,9% / 44,9%. Sửa: ghi nền nhất quán.
- **N7:** §4.1 diễn đạt lockstep chưa chính xác — displacement thật của `movePlayer` bị kẹp bởi khoảng cách tới target và nhân `effortMult`, nên test chỉ assert **giá trị công thức** (0,1495 ở pace 15/energy 100). Sửa diễn đạt thành "bằng công thức displacement của movePlayer".
- **N8:** số dòng tham chiếu lệch — `movePlayer` ở snapshot dòng **663** (nháp ghi 675), live dòng **502** (nháp ghi 514); `mExecSpeedMS` ở 2002–2005 (nháp ghi 2004–2007). Sửa số dòng.

## Kết luận

**FAIL.** Chỉ B1 chặn: §4.2 phải viết lại kỳ vọng/dung sai theo hành vi fixed-point thật. N1–N8 sửa kèm trong cùng lần sửa; re-QC vòng 2 phải soát lại tất cả. Khi B1 được sửa đúng, nháp đủ để triển khai.
