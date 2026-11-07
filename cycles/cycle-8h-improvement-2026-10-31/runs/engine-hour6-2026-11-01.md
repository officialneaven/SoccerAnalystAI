# Checkpoint Engine — giờ 6, 2026-11-01 ~05:22–05:30 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU duy nhất. Chỉ đo, không đổi số engine nào, không sửa `src/` hay `test/` (mtime sim.ts vẫn 2026-10-31 06:15 UTC, gk.ts 04:08 UTC — đều trước đợt 8h), không sửa UI, không làm việc trụ Chiến thuật.
- Trạng thái cycle: ☐ Not done (chưa LAP-10X đầy đủ, chưa green_bug_free cho bất kỳ deliverable mới nào trong 8h này).
- Việc giờ trước đã xong (không làm lại): verify diag2 (giờ 0), diag-engine 5 seed + anomaly chuyền về GK (giờ 1), trace timeout + corner (giờ 2), calibration design 10 seed + review độc lập giờ 3, sửa chữ quyết #4 + design sút 2 tầng + bảng foul theo seed/intent (giờ 4), đo v2 sút 2 tầng + review độc lập giờ 5. Giờ này làm đúng việc chính review giờ 5 chỉ định: calibration thẻ trên seed mới.

## Đã làm trong giờ 6

### 1. Kiểm tra trước khi chạy (đọc code, không sửa) — 3 điểm khóa cách đếm
- (a) Chỉ MỘT đường emit `foul` (sim.ts ~1329) và MỘT đường roll thẻ (~1340–1355): `pCard = 0.28 × (0.5 + aggression/20)`; fixture không có aggression nên `?? 10` cho pCard phẳng 0.28. Mỗi roll thành công emit đúng MỘT trong hai: `yellow_card` (lần đầu) hoặc `second_yellow` (+ `red_card`). Vậy số roll thành công = yellow_card + second_yellow, chính xác theo cấu trúc code — định nghĩa (b) của design giờ 3 vẫn đúng.
- (b) Thứ tự intent xét TRƯỚC roll thẻ: counter-stop (≤150 tick sau đổi possession) TRƯỚC, rồi dangerous-stop (fouler low third + cách goal fouler < 25m, code KHÔNG kiểm tra chain — comment nói chain ≥ 2 là lệch, đã ghi từ giờ 4), rồi buildup-stop (mid third + chainPassCount ≥ 3), còn lại other. Hệ quả: foul mid-third trong cửa sổ 5s sau đổi possession luôn bị xếp counter-stop, không bao giờ tới nhánh buildup.
- (c) `sentOff` chỉ ghi nhận (đá tiếp 11v11); code vẫn roll thẻ cho cầu thủ đã bị đuổi, mỗi thành công lại emit second_yellow + red_card. Split theo trạng thái thẻ trước foul dưới đây kiểm tra điều này bằng số đo.

### 2. Script + chạy đo thẻ trên 10 seed MỚI (1 pass tuần tự, không song song)
- File: `runs/measure-cards-seeds10-19.ts`, log: `runs/measure-cards-seeds10-19-20261101.log` (23.5s).
- Cùng fixture MU–Arsenal + 90 phút + config như baseline giờ 3, chỉ đổi seed: 10–19 (không trùng 42,1–9).
- Per-seed (foul / Y / 2Y / R / cards(b) / realization): 10: 13/4/0/0/4/30.8%; 11: 15/4/0/0/4/26.7%; 12: 17/5/0/0/5/29.4%; 13: 14/1/0/0/1/7.1%; 14: 14/3/0/0/3/21.4%; 15: 15/5/1/1/6/40.0%; 16: 15/5/1/1/6/40.0%; 17: 16/3/0/0/3/18.8%; 18: 12/3/1/1/4/33.3%; 19: 10/1/0/0/1/10.0%. Tổng cộng khớp từng số: foul 141, Y 34, 2Y 3, R 3, cards(b) 37; không foul nào thiếu intent (noIntent = 0 mọi seed).

### 3. Kết quả — gap thẻ giờ 4 KHÔNG tái lập ngoài mẫu, buildup-stop vẫn 0
- Realization seed mới: 37/141 = **26.2%** vs nominal 28% (kỳ vọng 39.5, z = −0.47) — nằm trong variance bình thường.
- Gộp với baseline giờ 3: 61/263 = **23.2%** (kỳ vọng 73.6, z = −1.74) — đã thu hẹp từ −2.1σ xuống −1.74σ, không còn là bằng chứng lệch hệ thống. Kết luận giờ này: KHÔNG có cơ sở tăng pCard trong đêm; gap giờ 4 nhiều khả năng là variance mẫu. Vẫn TUYỆT ĐỐI không chỉnh pCard khi chưa có duyệt riêng của ba.
- Bằng chứng phẳng 0.28 đứng vững: mọi yellow_card đều mang `p=0.28` (34/34, 0 cái thiếu p). p của second_yellow vẫn BLANK từ event (detail không mang p, chỉ suy từ đường code chung — không ghi số p cho 2Y từ event).
- Realization theo intent — không có hiệu ứng intent (đúng thiết kế một roll chung): counter-stop 10/33 = 30.3%, dangerous-stop 15/62 = 24.2%, other 12/46 = 26.1%.
- Realization theo trạng thái thẻ trước foul: prior 0: 34/121 = 28.1% (trùng nominal); prior 1: 3/19 = 15.8% (n nhỏ, kỳ vọng 5.3, z ≈ −1.2, chưa có ý nghĩa); prior 2+ (đã đuổi): 1 foul, 0 thẻ — mẫu quá nhỏ, không kết luận gì về roll sau đuổi.
- Intent seed mới — mix gần giống 5 seed giờ 4, buildup vẫn tuyệt đối 0: dangerous-stop 62 (44.0%), counter-stop 33 (23.4%), other 46 (32.6%), **buildup-stop 0 (0%)**. Gộp với dump 5 seed (0/54): buildup-stop = **0/195 foul có đo intent**. Đây là tái lập mạnh, khác hẳn gap thẻ (đã thu hẹp): nhánh buildup gần như không bao giờ kích hoạt — hoặc vì foul mid-third hiếm khi rơi ngoài cửa sổ 5s kèm chain ≥ 3, hoặc vì chainPassCount hiếm khi ≥ 3 tại thời điểm foul. Cơ chế nào gãy thì event hiện tại KHÔNG cho biết (foul detail không mang third/chain/khoảng cách) — attribution vẫn BLANK, không suy đoán thành kết luận. Hướng đo sau (chỉ đo, chưa sửa): cần trace nội bộ hoặc emit thêm field mới phân biệt được "mid nhưng chain < 3" vs "mid + chain ≥ 3 nhưng trong cửa sổ counter" — cả hai đều cần duyệt riêng vì chạm emit/code.
- Số phụ ghi nhận, không phải kết luận: foul/trận seed mới 14.10 (baseline 12.20, 5 seed 10.80 — gộp 20 seed = 13.15/trận); thẻ/trận seed mới 3.70 (baseline 2.40 — gộp 3.05/trận, vào khoảng mục tiêu 3–4 trong comment code); bàn seed mới 27/10 trận = 2.70/trận (baseline 1.70 — chỉ ghi nhận từ tỉ số các trận đo thẻ, không phân tích bàn trong giờ này, không dùng làm baseline bàn mới).

## Không làm trong giờ này (theo cổng)
- Không sửa `src/`/`test/`, không đổi số engine, không áp dụng 4 quyết giờ 3 hay bất kỳ thay đổi behaviour thẻ/intent nào khi chưa có duyệt riêng của ba.
- Không chạy sim song song: 1 pass tuần tự duy nhất, máy 2 CPU.
- Không ping ba: checkpoint chỉ ghi file; 4 quyết + câu hỏi mục tiêu (đơn vị mỗi đội) + gap buildup-stop chờ báo cáo chốt 07:15.

## Việc còn mở (theo thứ tự cho các giờ sau)
1. Run 06:22 làm NHẸ theo review giờ 5: không mở đo nặng mới — chốt danh sách quyết cho báo cáo 07:15 (4 quyết giờ 3 + mục tiêu đơn vị mỗi đội + toàn bộ baseline khóa + v2 sút + gap thẻ đã thu hẹp + gap buildup-stop 0/195).
2. Sau 07:15: không làm thêm việc cải thiện mới; chỉ ghi checkpoint chốt và dừng (theo lệnh cycle).
3. Các tầng còn mở chưa đụng trong đêm: fatigue, recycle, tốc độ, atlas — để ngoài đợt 8h này trừ khi ba lệnh tiếp.

## Cổng
Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production trừ khi ba bấm riêng. Không bịa dữ liệu, thiếu = BLANK. Deliverable chưa đủ LAP-10X + audit theo vòng + QC độc lập thì giữ Not done, không ghi green_bug_free. Dừng ngay khi ba nói dừng ở bất kỳ chat nào, hoặc quá 2026-11-01 07:15.
