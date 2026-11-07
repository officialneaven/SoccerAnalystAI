# Checkpoint Engine — giờ 5, 2026-11-01 ~04:22–04:35 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo + chuẩn bị, không đổi số engine nào, không sửa `src/` hay `test/` (mtime sim.ts vẫn 2026-10-31 06:15 UTC, trước đợt 8h; gk.ts 04:08 UTC), không sửa UI, không làm việc trụ Chiến thuật.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), diag-engine 5 seed + anomaly chuyền về GK (giờ 1), trace timeout + corner (giờ 2), calibration design 10 seed + review độc lập giờ 3, sửa chữ quyết #4 + design sút 2 tầng + bảng foul theo seed/intent (giờ 4). Giờ này làm đúng việc chính review giờ 4 chỉ định: đo v2 sút 2 tầng.

## Đã làm trong giờ 5

### 1. Ba kiểm tra trước khi chạy (đọc code, không sửa) — cả 3 đều thay đổi cách đếm so với design ban đầu
- (a) Penalty: nhánh `resolvePenaltyFlight` emit `penalty` lúc sút (type riêng, không phải shot) + 1 `shot` mỗi lần đá ở arrival; lần đá lại emit shot có detail `retaken (void)` và KHÔNG có outcomeFlag. V2 đếm void riêng, LOẠI khỏi n penalty cuối (script đo giờ 3 đã đếm void vào off-target nếu có — v2 không lặp lại; trong 10 seed này void = 0 nên không ảnh hưởng đối chiếu).
- (b) Tường FK: khi tường chặn, chỉ emit `block` với detail `blocked free kick xG=...` (sim.ts ~2071), KHÔNG có shot event. V2 đếm tường từ block event, báo riêng, không gộp vào n shot-event của FK.
- (c) Save header/open-play: cả hai đều qua `gkCatchSave` → detail `caught saveProb=` giống hệt nhau; chỉ `parried header` / `parried penalty` là khác biệt trong detail. V2 join save → loại sút theo TICK (arrival tick = save tick ở cả 3 đường); save không có shot cùng tick → UNMATCHED, >1 shot cùng tick → AMBIGUOUS, không ép loại.

### 2. Script + chạy đo v2 (1 pass tuần tự, không song song)
- File: `runs/measure-shot2tier-v2.ts`, log: `runs/measure-shot2tier-v2-20261101.log`.
- Cùng 10 seed 42,1–9 + fixture MU–Arsenal + 90 phút như baseline giờ 3; chạy 2 lần (lần 2 sau khi sửa hiển thị block của penalty thành BLANK-by-construction), số giống hệt nhau — sim deterministic theo seed.
- Đối chiếu KHỚP TOÀN BỘ với baseline giờ 3: raw shot events 245, goal events 17, save events 71, block event mở 22 = flight blocked 22, flagMismatch 0 ở mọi loại (onTarget flag ↔ blocked/saveProb/outcomeFlag không mâu thuẫn lần nào).
- Tổng xG theo loại cộng lại ≈ 14.59, khớp baseline 14.60 (chênh lệch làm tròn).

### 3. Bảng v2 arrival-resolved (penalty báo riêng; header block = BLANK-by-construction)

| Loại | n | off | blocked | GK-contest | bàn | saved | P(onTarget) thực / mean pOnTarget | P(block\|onTarget) | mean saveProb / thực save | mean xG | P(goal) thực / implied |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Box | 154 | 82 | 17 | 55 | 11 | 44 | 46.8% / 0.434 | 23.6% | 0.835 / 80.0% | 0.033 | 7.1% / 5.9% |
| Long | 28 | 21 | 0 | 7 | 0 | 7 | 25.0% / 0.231 | 0.0% | 0.836 / 100% (n=7) | 0.041 | 0.0% / 4.1% |
| FK | 49 | 29 | 5 | 15 | 0 | 15 | 40.8% / 0.443 | 25.0% | 0.833 / 100% (n=15) | 0.046 | 0.0% / 5.1% |
| Header | 7 | 3 | BLANK | 4 | 1 | 3 | 57.1% / 0.666 | BLANK | 0.597 / 75.0% (n=4) | 0.141 | 14.3% / 23.0% |
| Penalty | 7 | 0 (missed) | BLANK | 2 | 5 | 2 | 100% / BLANK (không có roll pOnTarget) | BLANK | 0.705 (chỉ 2 contest) / 100% | 0.731 | 71.4% / n/a |

- Save kinds theo detail: caught 53 / parried 13 / parriedBehind 5 = 71; deflected 0, `parried header` 0, `parried penalty` 0.
- Save join theo tick: box 44, FK 15, long 7, penalty 2, header 3 = 71; UNMATCHED 0, AMBIGUOUS 0 — khớp đúng từng số saved của bảng trên.
- Tường FK trong mẫu này: 0 block → FK attempted = 49 + 0 = 49 (cơ chế tường có thật trong code, mẫu này không kích hoạt lần nào — ghi là 0 đo được, không phải BLANK).

### 4. Đọc kết quả (quan sát, CHƯA phải kết luận calibration, KHÔNG chỉnh số trong đêm)
- Tầng 1 sát tầng 2 ở box/long/FK/header: mean pOnTarget lệch realized ≤ ~9.5 điểm phần trăm (box 43.4% vs 46.8%, long 23.1% vs 25.0%, FK 44.3% vs 40.8%, header 66.6% vs 57.1%, n header chỉ 7). Không có bằng chứng tầng 1 accuracy lệch lớn.
- Box là tầng 2 sạch nhất: mean saveProb 0.835 vs thực 80.0%, block 23.6%, implied P(goal) 5.9% vs thực 7.1% — gần nhau, không chỉ ra lever đơn nào hỏng.
- Dấu hỏi lớn nhất cho calibration sút (chưa kết luận bug, chưa chỉnh): FK + long = 0 bàn / 77 sút, 22/22 GK-contest đều bị cứu. Nếu lấy mean saveProb ~0.83 làm chuẩn na ná, xác suất 22/22 cứu ≈ 0.016 — thấp nhưng saveProb từng cú khác nhau và n còn nhỏ; cần thêm seed trước khi nghĩ tới chỉnh save base hay accuracy FK/long. Ghi nhận, không nâng thành bug.
- Header: mean saveProb 0.597 thấp hẳn open-play (~0.835) — đúng thiết kế contest header dễ ghi bàn hơn; thực 3/4 cứu, 1 bàn, n quá nhỏ để kết luận.
- Penalty: 5/7 bàn đến từ dive ≠ placement (không có contest, không saveProb); chỉ 2 contest và cả 2 đều cứu; mean xG 0.731 vs thực 71.4% — sát nhau. Penalty KHÔNG thuộc bảng 2 tầng vì không có roll pOnTarget.
- Deflect 0/71 và parried-header/parried-penalty 0: mọi save header + penalty trong mẫu đều là caught; nhánh deflect (30% khi near-post/stretch) không kích hoạt lần nào trong 71 save — ghi nhận để calibration GK kiểm tra tần suất điều kiện near-post/stretch, chưa kết luận nhánh chết.
- FK wall-block 0 và penalty void 0: hai đường code có thật nhưng mẫu 10 seed không kích hoạt — khi đo thêm seed phải đếm lại hai đường này, không giả định chúng luôn bằng 0.

## Không làm trong giờ này (theo cổng)
- Không sửa `src/`/`test/`, không đổi số engine, không áp dụng 4 quyết giờ 3 hay bất kỳ thay đổi behaviour sút/GK/thẻ nào khi chưa có duyệt riêng của ba.
- Không chạy sim song song: 2 lần chạy đều tuần tự, 1 pass/lần, máy 2 CPU.
- Không ping ba: checkpoint chỉ ghi file; 4 quyết + câu hỏi mục tiêu (đơn vị mỗi đội) chờ báo cáo chốt 07:15.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Calibration thẻ: realization 19.7% vs nominal 28% + buildup-stop 0/54 (giờ 4) — đo thêm seed tuần tự để kiểm tra có phải variance không; TUYỆT ĐỐI không tăng pCard chỉ vì −2.1σ.
2. Sút 2 tầng tiếp theo (nếu ba duyệt hướng): thêm seed cho FK/long (0 bàn hiện tại) + kiểm tra tần suất điều kiện deflect; vẫn chỉ đo, chưa chỉnh.
3. 4 quyết giờ 3 vẫn chờ ba duyệt riêng (trần flight 90 tick, cấm chuyền dài về GK, wiring field pass_failed, mục tiêu số theo đơn vị mỗi đội).
4. Các tầng còn mở: fatigue, recycle, tốc độ, atlas — mỗi giờ một việc, theo diagnostic, không song song.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
