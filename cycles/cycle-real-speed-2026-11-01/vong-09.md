# Vòng 9 — C2 joint calibration sút + GK, 2 pass (IMPLEMENT + ĐO, 2026-11-01)

- Theo chẩn đoán vòng 7 + vòng 8: bài toán chung là volume + conversion cùng lúc (cắt volume mù kéo bàn dưới target). Vòng này giải chung bằng 2 lever, đo sau mỗi pass — pass 1 MISS, pass 2 sửa (ghi rõ cả hai, không giấu pass miss).

## Pass 1 (C2): box roll 7% → 4% + GK base 0.83 → 0.79

- Cơ sở solve từ anatomy post-C1 (c2-anatomy): box 283 sút / 19 bàn / 79 cứu / 18 block (on-target 34.6%, save rate box 80.6%); long 47/5/8/0; FK 41/6/11/0; header 5/1/3/0; pen 3/2/1/0. Tổng 379 sút / 33 bàn, conversion 8.7%.
- Solve: boxDec ~408/trận → roll 4% cho box shots ~16/trận; base −0.04 cho save rate box ~76% → bàn ~2.8/trận, sút ~25.5/trận.
- Kết quả pass 1 (10 seed): sút **253 (25.3 ✓ trong 22–28)** nhưng bàn **18 (1.8 ✗ dưới 25–30)**. Save rate box KHÔNG nhích (80.6% → 81.0%) dù base −0.04; FK save rate còn tăng 64.7% → 81.3%; conversion rơi 8.7% → 7.1%. Nguyên nhân: composition shift từ roll cut (sút còn lại tới từ vị trí gần hơn → saveProb cao hơn) + noise mẫu nhỏ (contest box n=58). Bài học: solve neo vào delta base là sai — phải neo vào realized đo được.
- Pass 1 KHÔNG được giữ làm trạng thái cuối (bàn dưới target là tệ hơn pre-C2 là 33, dù sút đã vào target).

## Pass 2 (C2b): GK base 0.79 → 0.69 (chỉ đổi base, giữ roll 4%)

- Neo lại: realized contest save rate đo được ở pass 1 là 80.0% tại base 0.79 → cắt thêm 0.10 nhắm realized ~70% (comparator thật ~70–72% overall on-target save rate).
- Test: **87/87 PASS**. LƯU Ý BACKUP (sửa theo QC-C2 M1): `gk-pre-c2b.ts` THỰC CHẤT là bản sao post-C2b (byte-identical với gk.ts hiện tại, base 0.69 + full comment hai pass) — lệnh `cp` chạy sau edit vì parent gọi cp và edit song song trong cùng batch, thứ tự không đảm bảo. Trạng thái code 0.79 của pass 1 KHÔNG có artifact backup; nó chỉ còn trong log đo c2-measure + comment gk.ts. Bài học thao tác: backup phải cp trước, xác nhận xong, rồi mới edit — không bao giờ gọi song song cp + edit. Diff tổng pre-c2 → hiện tại vẫn đúng: roll 0.07 → 0.04 + base 0.83 → 0.69 (qua trung gian 0.79, xem pass 1).

## Kết quả pass 2 (10 seed, log c2b-measure-20261101.log)

- HEADLINE: bàn **27 (2.7/trận ✓ trong 25–30)**, sút **255 (25.5/trận ✓ trong 22–28)**, chuyền 76.4%, fouls 125, corner 19, việt vị 34 (3.4/trận — cải thiện từ 41 nhưng vẫn trên target 2–3), cứu 61, thẻ 44, đỏ 5, pen 5, block 20.
- Per-type: box 156 sút / 16 bàn / 37 cứu / 16 block (on-target 34.0% ổn định, conv 10.3%, save rate **69.8% ✓ đúng mục tiêu**); long 46/3/6/0; FK 42/3/14/4 (wall block trở lại 4, save rate FK 82.4% n=17 — noisy, theo dõi); header 6/1/3/0; pen 5/4/1/0 (pen 0.5/trận, n nhỏ, theo dõi).
- Tổng kiểm: sút 156+46+42+6+5 = 255 ✓; bàn 16+3+3+1+4 = 27 ✓; cứu 37+6+14+3+1 = 61 ✓; block 16+4 = 20 ✓; conversion **10.6%** (thật ~11% ✓); save khóa 61/(61+27) = **69.3%** ✓.
- So với pass 1: sút giữ nguyên (~25) mà bàn 18 → 27 — đúng cơ chế joint solve (volume giữ, conversion sửa bằng save rate).

## Còn mở sau vòng 9 (không giấu)

- Chuyền 76.4% vs target 80–85% — chưa đóng (item calibration riêng, không thuộc vòng 9).
- Việt vị 34 (3.4/trận) vs target 2–3 — cần movement/timing (run timing, holding line), không sửa bằng roll catch (bẻ luật).
- Thẻ 44 (4.4/trận) vs target 3–4, đỏ 5 — theo dõi (post-C2b realization 44/125 = 35.2% vs nominal 28%, z ≈ +1.8σ, biên noise).
- Pen 5 (0.5/trận) vs ~0.3 — n nhỏ, theo dõi, không chỉnh roll pen theo noise.
- Block 20 (7.8% sút) vs thật ~25% — gap cơ chế đã biết (block theo target-proximity 2.5m, không phải lane-blocking); tăng block lúc này sẽ kéo bàn xuống, nên hoãn có lý do.
- QC-C2 chạy sau vòng này (diff pre-c2 → hiện tại + test + đo lại headline/anatomy).
- LAP-10X: vòng 10 = review tổng kết cycle (đối chiếu D5 + danh sách gap mở) — còn lại sau QC-C2.
