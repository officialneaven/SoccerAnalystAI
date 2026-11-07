# Checkpoint Engine — giờ 7 (run nhẹ cuối trước chốt), 2026-11-01 ~06:22–06:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo kiểm chứng + chốt danh sách, KHÔNG mở đo nặng mới, không chạy sim mới, không sửa `src/` hay `test/`, không sửa UI, không làm việc trụ Chiến thuật.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), diag-engine 5 seed + anomaly chuyền về GK (giờ 1), trace timeout + corner (giờ 2), calibration design 10 seed + review độc lập giờ 3, sửa chữ quyết #4 + design sút 2 tầng + bảng foul theo seed/intent (giờ 4), đo v2 sút 2 tầng + review độc lập giờ 5, đo thẻ seed mới 10–19 + review độc lập giờ 6. Giờ này làm đúng việc review giờ 6 chỉ định: KHÔNG đo nặng mới — chốt danh sách quyết cho báo cáo 07:15.

## Đã làm trong giờ 7

### 1. Kiểm chứng không đổi số engine (đọc mtime, không sửa)
- `engine/src/sim.ts` mtime 2026-10-31 06:15 UTC, `engine/src/gk.ts` 04:08 UTC — đều trước đợt 8h (bắt đầu 23:15 VN = 16:15 UTC 2026-10-31). Không file `src/`/`test/` nào bị chạm trong đêm theo các checkpoint giờ 0–6.
- Đã xác nhận các file checkpoint giờ 0–6 + 2 review độc lập giờ 5, 6 + design calibration + design sút 2 tầng đều tồn tại trong `runs/`; không ghi đè file cũ nào. File giờ này là file mới `engine-hour7-2026-11-01.md`.
- Không ping ba: checkpoint chỉ ghi file, theo luật cycle (chỉ ping khi kẹt cổng — giờ này không có kẹt cổng mới).

### 2. Danh sách quyết CHỜ BA DUYỆT RIÊNG — dùng nguyên văn cho báo cáo chốt 07:15

**A. 4 quyết giờ 3 (chưa áp dụng, chưa đổi số nào):**
1. **Trần flight 90 tick** (sim.ts ~2033/2048, `age > 90`): có scale theo quãng đường/tốc độ bóng không, hay giữ trần cứng? Bằng chứng: 3 case seed 42 resolve đúng age=91 khi bóng còn cách GK ~28–30m, quãng 76–80m cần ~4.6s > 3s. Đây là ràng buộc trội của notReached tới GK.
2. **Target selection chuyền về GK:** có cấm chọn GK cho đường chuyền dài (vượt ~50m, từ cuối sân đối phương) không? Bằng chứng: passer ở x≈81–85 chuyền ngược toàn sân về GK; chỉ đường 30–32m mới sống qua trần 3s.
3. **Wiring field file-66 cho pass_failed:** thêm distance/underPressure/third (và lead point nếu có) vào emit pass_failed ở sim.ts ~2008–2156. Chỉ thêm field quan sát, KHÔNG đổi số engine — vẫn cần duyệt riêng vì chạm emit, kèm test.
4. **Thứ tự + mục tiêu calibration sút+GK+chặn:** đo chung đã xong; khi duyệt, chỉnh theo lever đã chẩn đoán (kick base, control base, control radius, interception radius — KHÔNG yếu arrival contests). Mục tiêu phải dùng đơn vị MỖI ĐỘI (sửa chữ giờ 4 theo review giờ 3): sút 12.25 ∈ [11,14] — ĐÚNG; chuyền ~536 ∈ [440,545] — đúng; bàn 0.85 < 1.2–1.6 — dưới; completion 73.4% < 90% — dưới; xG 0.73 < 1.3–1.6 — dưới. CẤM trình "mục tiêu cũ mâu thuẫn với baseline" nói chung — chỉ gap bàn/completion/xG mỗi đội là thật.

**B. Kết luận thẻ giờ 6 — KHÔNG đề xuất đổi pCard (để ba khỏi phải quyết đổi số trong đêm):**
- Mẫu mới độc lập seed 10–19: realization 37/141 = 26.2% vs nominal 28% (kỳ vọng 39.5, z = −0.47) — variance bình thường, KHÔNG có gap hệ thống.
- Số gộp 61/263 = 23.2% (z = −1.74) KHÔNG dùng làm bằng chứng lệch: trộn mẫu gốc cực đoan đã gợi ra câu hỏi (selection effect) với mẫu tái lập; hai phía p ≈ 0.08, không đạt 0.05. Kết luận giữ nguyên: không tăng pCard khi chưa có duyệt riêng; thực tế là không có cơ sở tăng.
- Bằng chứng phẳng 0.28 đứng vững từ event: mọi yellow_card đều mang `p=0.28` (34/34 seed mới). p của second_yellow vẫn BLANK từ event (chỉ suy từ đường code chung).

**C. Gap còn mở cần duyệt PHƯƠNG PHÁP ĐO (không phải duyệt sửa số) trước khi chẩn đoán tiếp:**
- **Buildup-stop = 0/195 foul** (0/141 seed mới + 0/54 dump cũ, 15 trận). Tái lập mạnh, ngược với gap thẻ đã thu hẹp. Cơ chế vẫn BLANK: foul detail không mang third/chain/khoảng cách nên không phân biệt được "mid nhưng chain < 3" vs "mid + chain ≥ 3 nhưng trong cửa sổ counter 5s". Hướng đo sau cần duyệt riêng: trace nội bộ hoặc emit thêm field — cả hai đều chạm emit/code.
- **FK + long = 0 bàn / 77 sút, 22/22 GK-contest đều bị cứu** (v2 giờ 5). Nếu lấy mean saveProb ~0.83 làm chuẩn na ná, xác suất 22/22 cứu ≈ 0.016 — thấp nhưng saveProb từng cú khác nhau và n còn nhỏ. Cần thêm seed trước khi nghĩ tới chỉnh save base hay accuracy FK/long. Chưa phải bug, chưa chỉnh.
- **Đường code có thật nhưng mẫu 10 seed không kích hoạt:** deflect 0/71 save, tường FK chặn 0, penalty void 0, parried header/parried penalty 0. Khi đo thêm seed phải đếm lại, không giả định luôn bằng 0. Tần suất điều kiện near-post/stretch của deflect chưa đo.

### 3. Baseline đã khóa — tóm tắt để báo cáo chốt khỏi tra lại nhiều file

| Hạng mục | Baseline khóa (nguồn) |
|---|---|
| Đo chung | 10 seed 42,1–9, fixture MU–Arsenal, 90 phút, 1 pass tuần tự (giờ 3, `measure-calib-10seed-20261101.log`) |
| Bàn / sút / xG | 17 bàn / 1.70/trận; 245 sút / 24.50 (blocked 22, on-target 88, off-target 135); xG Sakura provisional 14.60 / 1.46/trận (không phải Opta) |
| Save rate (định nghĩa khóa) | 71/(71+17) = 80.7%; 5 seed cùng định nghĩa 81.4% (khác 80.5% gkDist-only giờ 1 do khác định nghĩa, không mâu thuẫn) |
| Chuyền | 7876 pass / 2852 fail = 73.4% success; tới GK 5/138 = 96.5% fail (notReached 93); GK phát bóng 44/159 = 78.3% fail (notReached 111) |
| Sút 2 tầng v2 (giờ 5) | Box 154 (bàn 11, saved 44, mean saveProb 0.835 vs thực 80.0%); Long 28 (0 bàn); FK 49 (0 bàn, tường 0); Header 7 (1 bàn, mean saveProb 0.597); Penalty 7 (5 bàn, không roll pOnTarget). Đối chiếu khớp toàn bộ baseline giờ 3: raw shot 245, goal 17, save 71, block mở 22, flagMismatch 0; save join theo tick UNMATCHED 0, AMBIGUOUS 0 |
| Thẻ | 10 seed: 122 foul (12.20/trận), yellow_card 21, yellow-shown 24, red 3, kỳ vọng 34.2 ở 0.28/foul. Seed mới 10–19: 141 foul (14.10/trận), Y 34, 2Y 3, R 3, cards(b) 37, 3.70/trận. Gộp 20 seed: 263 foul, 13.15/trận, 3.05 thẻ/trận (vào khoảng mục tiêu 3–4 trong comment code — chỉ ghi nhận) |
| Việt vị | Presence correct-frame 7016/108040 = 6.5% (10 seed), ổn định vs 6.4% (5 seed) — không còn là việc mở lớn; events 35 (3.50/trận) |
| Corner | 25 corner → 7 header shots (4 on-target, 1 bàn); GK 8s corner 8 (0.80/trận, chưa có số cũ đối chiếu) |
| Định nghĩa khóa | Save rate, shot split, 3 cách đếm thẻ, offside correct-frame, pass_failed x/y = bóng lúc resolve, pass_failed distance/underPressure/third = BLANK cho tới khi wiring xong |

## Không làm trong giờ này (theo cổng)
- Không chạy sim mới, không chạy sim song song, không sửa `src/`/`test/`, không áp dụng 4 quyết giờ 3 hay bất kỳ thay đổi behaviour nào khi chưa có duyệt riêng của ba.
- Không mở tầng mới: fatigue, recycle, tốc độ, atlas vẫn chưa đụng trong đêm — để ngoài đợt 8h này trừ khi ba lệnh tiếp.
- Không ping ba qua đêm.

## Việc còn mở (cho báo cáo chốt 07:15, không phải việc làm thêm trong đêm)
1. Báo cáo chốt 07:15 ở chat Engine: dùng danh sách quyết §2 trên + baseline §3; sau 07:15 không làm thêm việc cải thiện mới, chỉ ghi checkpoint chốt và dừng (theo lệnh cycle).
2. Sau đợt 8h, nếu ba duyệt: (a) 4 quyết giờ 3 theo thứ tự, (b) phương pháp đo buildup-stop (trace/emit field), (c) thêm seed cho FK/long + tần suất điều kiện deflect — mỗi việc một pass tuần tự, kèm test khi chạm emit.
3. Các tầng chưa đụng: fatigue, recycle, tốc độ, atlas.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
