# D8 — Chẩn đoán buildup-stop ≈ 0 (đo bằng field D4, không đổi behaviour)

- Script: d8-diagnose.ts, code D4 hiện tại, 10 seed (42,1–9), 186 fouls.
- Logic intent đã verify bằng recompute từ field: mismatch = 0. Nhánh đúng như code (không như comment cũ — xem cuối): counter-stop nếu ticksSincePossession ≤ 150 (kiểm tra TRƯỚC); dangerous-stop nếu foulThird low + distToFoulerGoal < 25 (KHÔNG điều kiện chain); buildup-stop nếu foulThird mid + chainPassCount ≥ 3; còn lại other.

## Số đo

- Intent: dangerous-stop 80 (43.0%), other 60 (32.3%), counter-stop 45 (24.2%), buildup-stop **1 (0.5%)**.
- Chain tại lúc foul: 0:57, 1:36, 2:29, 3:14, 4:15, 5+:35. Chain ≥ 3: 64/186 (34.4%) — chain KHÔNG phải bottleneck chung.
- Ticks ≤ 150: 45/186 (24.2%); ticks > 150: 141 (75.8%) — ticks KHÔNG phải bottleneck chung.
- Foul mid-third: chỉ 34/186 (18.3%). Bảng 2×2 trong mid:
  - ticks ≤ 150 × chain < 3: 16
  - ticks > 150 × chain < 3: 17
  - ticks > 150 × chain ≥ 3: **1** (= buildup-stop duy nhất)
  - ticks ≤ 150 × chain ≥ 3: 0 (chain ≥ 3 cần > 5s để xây nên gần như không bao giờ còn trong cửa counter-stop — hợp lý)

## Kết luận: không phải bug ngưỡng, mà là gap mô hình

- Ô buildup-stop (mid ∧ ticks > 150 ∧ chain ≥ 3) bị đói về cấu trúc vì HAI điều kiện gộp lại: (a) foul mid-third vốn hiếm (18%); (b) trong 34 foul mid thì 33 cái xảy ra ở chain < 3 — foul giữa sân trong engine này là foul pressing/transition lên carrier mới nhận bóng (chain non), còn chain dài (≥ 3) thì play đã tiến vào final/low third rồi mới bị foul (thành dangerous/other).
- Nguyên nhân sâu hơn: engine KHÔNG có quyết định "phạm lỗi chiến thuật" — foul chỉ sinh ra từ tackle hỏng (15% số tackle hỏng). Một cầu thủ không bao giờ CHỌN phạm lỗi để chặn buildup đang triển khai ở giữa sân. Ô buildup-stop đòi một hành vi có chủ đích mà engine chưa từng model — nên nó ≈ 0 là đúng với mô hình hiện tại, không phải ngưỡng sai.
- Hạ ngưỡng chain ≥ 3 → ≥ 2 sẽ chỉ thêm vài foul (ô mid ∧ ticks > 150 ∧ chain = 2, chưa đo tách) mà không sửa cơ chế — đó là tuning theo nhãn, không khuyến nghị.

## Lựa chọn (không làm gì trong D8 — cần ba quyết nếu muốn đi tiếp)

- (a) Chấp nhận: buildup-stop ≈ 0 là đặc tính của mô hình hiện tại (foul = tai nạn tackle, không có tactical foul). Giữ cell này như một ô hiếm, không ép số.
- (b) Thêm quyết định tactical foul: hậu vệ CHỌN phạm lỗi khi buildup thỏa điều kiện (mid third + chain ≥ 3 + carrier đang tiến + không còn cover), với xác suất riêng, tách khỏi tackle hỏng. Đây là behaviour change (tăng volume foul/thẻ) — cần quyết riêng, đo riêng, không nhét vào D8.

## Follow-up (không làm ngay vì QC-D4 đang chạy trên sim.ts hiện tại)

- Comment cũ ở đoạn intent logic (~sim.ts 1330) viết sai so với code: comment nói dangerous cần chain ≥ 2 và buildup chain ≥ 2; code thực tế: dangerous KHÔNG cần chain, buildup cần ≥ 3. Sửa comment này sau khi QC-D4 xong, gộp vào lần sửa sim.ts tiếp theo — không đụng sim.ts trong lúc QC đang verify diff.
