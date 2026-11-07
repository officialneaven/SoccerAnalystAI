# Checkpoint Engine — giờ 0 (tiếp), 2026-10-31 ~23:35 giờ Việt Nam

- Trụ: ENGINE + SỐ LIỆU. Chỉ đo, không đổi số engine nào.
- Script verify: `check-buildup-actors.ts` (mới, trong thư mục cycle; không sửa `src/` hay `test/`). Seed 42, 1 trận.

## Câu hỏi
Build_up lệch hỏng nặng (seed 42: 3 pass vs 16 failed) là do (a) lỗi gắn nhãn phase, hay (b) đường phát bóng của GK bị gắn nhãn build_up?

## Kết quả: cả (a) và (b) đều KHÔNG phải cơ chế chính ở seed này
- 19 event build_up: 3 PASS (Mainoo, Amad, Mazraoui — đều outfield) và 16 FAILED — **tất cả 16 đều của cầu thủ outfield, 0 của GK**. Giả thuyết (b) bị LOẠI cho seed này.
- Trong 16 failed: **12 là chuyền NGƯỢC VỀ cho GK mà "receiver didn't reach landing"** (10 về Senne Lammens, 2 về David Raya), thêm 2 về Lammens với kick error khổng lồ (p=0.70, err=22.1m và 27.9m). Chỉ 2 failed về outfield (Yoro, Saliba, đều "didn't reach landing").
- Vị trí người chuyền hỏng: x≈31–36 (home) và x≈75–81 (away) — chuyền ngược từ ~30m về cầu môn mình.

## Chẩn đoán mới (provisional, 1 seed)
- Cơ chế trội là **GK-nhận-bóng hỏng ở khâu tới**: bóng chuyền về GK không tới được điểm rơi trong tay GK (GK không chạy ra đón? receiverReadiness của GK? điểm rơi không tới được?). Nhãn phase build_up nhìn chung là coherent (chuyền ngược trong lúc build-up đúng là build-up) — nên hướng sửa KHÔNG phải sửa nhãn, mà là điều tra model GK-nhận-bóng (gk.ts / receiverReadiness trong pass.ts).
- Giả thuyết "phase label không thống nhất" của coordinator cần sửa lại: anomaly build_up có vẻ là cơ chế (mechanistic), không phải phân loại (taxonomic). Cần xác nhận thêm seed trước khi khóa kết luận này.
- Quan sát phụ: 2 lỗi sút p=0.70 với err 22–28m trên đường chuyền về GK — model lỗi sút cho đường chuyền về GK sinh error rất lớn, cần xem có chủ đích không.

## Xác nhận thêm: GK phát bóng hỏng ~83%
- Event chuyền CỦA GK mọi phase (seed 42): pass=2, failed=10, success 16.7% → fail 83.3%, khớp claim coordinator (fail 82.5% trên 5 seed). Sub-bug GK distribution được xác nhận độc lập (1 seed).

## Chưa làm / xếp giờ sau
- Tỉ lệ hỏng của mọi đường chuyền VỀ GK trên tất cả phase (không chỉ build_up) — cần đếm `detail` bắt đầu bằng "to <GK>".
- Vì sao GK không tới điểm rơi: xem gk.ts + receiverReadiness cho GK trong pass.ts.
- Mix hỏng 10 seed (`measure-pass-failures.ts`) vẫn đang chạy nền — kết quả ghi file riêng khi handoff tới, không chạy lại.
- Run 00:22: (1) ghi kết quả mix; (2) `measure-goal-breakdown.ts` (GK save rate); (3) tỉ lệ hỏng về GK mọi phase + soi model GK-nhận-bóng.

## Cổng
Không đổi số engine, không deploy, không gửi ra ngoài. Kết luận trên là provisional (1 seed), chưa đủ để khóa calibration.
