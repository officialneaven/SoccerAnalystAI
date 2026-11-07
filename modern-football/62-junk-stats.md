# Luật thống kê rác — liệt kê không phải ý nghĩa

Ngày: 2026-10-30. Vấn đề ba chỉ ra: bóng đá hiện đại ngập
thông số rác — những con số chỉ liệt kê (đếm được bao nhiêu)
mà không có ý nghĩa (không nói được hay/dở, không đổi được
quyết định). File này gọi tên bệnh, đặt 7 bài test để phân
biệt, và bảng thay thế cho từng loại rác quen thuộc. Từ nay
mọi thông số mới trong hệ thống phải qua 7 test này, hoặc
bị dán nhãn "chỉ liệt kê — không dùng để đánh giá".
Trạng thái: QC vòng 2 PASS (chỉ 4 điểm sửa sau vòng 1:
B1 + NB1–NB3, đối chiếu trực tiếp file gốc và code);
chưa green_bug_free (chưa LAP-10X).

## Vì sao rác không chỉ vô dụng mà còn hại

Số liệt kê khi được dùng để đánh giá sẽ thưởng cho hành vi
sai: cầu thủ chuyền ngang sân nhà để đẹp accuracy, đội giữ
bóng vô hại để đẹp possession, tiền đạo sút bừa để đẹp số
cú sút. Số đo trở thành mục tiêu thì nó ngừng đo chất
lượng — đó là cơ chế khiến rác lan: càng nhiều số liệt kê
được tôn lên thành tiêu chí, cầu thủ càng chơi theo số đó
thay vì chơi để thắng. Vì vậy rác phải bị loại khỏi tầng
đánh giá, không phải chỉ ghi chú "tham khảo".

## 7 bài test: một thông số có ý nghĩa khi và chỉ khi...

1. CÓ NGỮ CẢNH. Gắn phase/vùng/áp lực/trạng thái. Số không
   gắn ngữ cảnh là liệt kê. (File 55: formation theo phase;
   file 61: chuyền theo class.)
2. CÓ MẪU SỐ ĐÚNG. Gắn exposure; dưới ngưỡng thì UNTESTED,
   không xếp hạng. Per90 chỉ có nghĩa khi đủ phút.
   (File 45.)
3. CÓ KỲ VỌNG ĐỂ ĐỐI CHIẾU. Số phải so được với cái đáng
   ra phải đạt: flag = kết quả so kỳ vọng (file 54), chuỗi
   nhân quả phân rã được (file 47).
4. ĐỔI ĐƯỢC QUYẾT ĐỊNH. Nếu số đó không làm thay đổi một
   quyết định huấn luyện, chiến thuật hay chuyển nhượng thì
   nó là trang trí, dù đúng. (Chuẩn file 47: decisive.)
5. KHÔNG DOUBLE-COUNT, KHÔNG TRỘN SCOPE/NGUỒN. Một hành
   động chỉ tính một lần vào một chỗ; nhiều nguồn thì chỉ
   trung bình khi cùng scope (file 43), và trung bình ở tầng
   số thô rồi mới tính số nâng cao (file 44).
6. CÓ THẺ NGUỒN + MÔ HÌNH + NGÀY. Mọi số đều ghi nguồn,
   mô hình (xG Opta ≠ xG Understat ≠ xG FM — không bao giờ
   trộn một field), ngày chốt. (File 42.)
7. THIẾU THÌ TRỐNG. Không có dữ liệu thì BLANK, không 0,
   không proxy lén, không suy từ số khác. (File 43/50/61.)

Một số trượt BẤT KỲ test nào cũng chưa được dùng để đánh
giá — nó chỉ được ở tầng liệt kê, ghi rõ nhãn đó.

## Bảng rác quen thuộc → thay bằng gì (đều có file đối chiếu)

| Thông số rác (liệt kê) | Vì sao rác | Thay bằng (ý nghĩa) |
|---|---|---|
| Tổng số chuyền, accuracy tổng | Trộn escape + circulation + build-up vào một số; chuyền ngang sân nhà làm đẹp accuracy (file 61 demo MINH HỌA, không phải số thật: 92% accuracy nhưng chỉ 15% hiệu quả) | effectiveShare + successRate theo class (file 61) |
| Quãng đường chạy tổng | Không phân effort (sprint/jog/walk), không phân phase | Quãng đường theo effort + sprint-to-steal (file 31, engine); distance theo phase CHƯA XÂY (sim chưa có phase detection — file 55). Caveat: file 31 tự flag sprint 3–5 km/trận cao hơn thật (~0.5–1 km) vì effort=sprint bị gán quá thường xuyên, cần ngưỡng chặt hơn trước khi dùng số này để đánh giá |
| Số lần tắc bóng / pressing tổng | Solo pressing cũng đếm như phối hợp; số lần không nói hiệu quả | Pressing effectiveness: effective % + solo share (file 34, MẪU SIM SEED 100, không phải số thật: MU effective 5.4%, solo 82%) |
| Số cú sút | Sút bừa cũng đếm như sút ngon | Chuỗi xG → xGoT → G: execution + finishing tách riêng (file 47) |
| Tỉ lệ kiểm soát bóng | Giữ bóng vô hại ở sân nhà cũng đếm như nhau | Tỉ trọng chuyền theo class, trong đó tỉ trọng chuyền ở 1/3 cuối (file 61); tỉ lệ vào 1/3 cuối (entries/90) CHƯA XÂY (sim đã có counter finalThirdEntries nhưng chưa có tỉ lệ nào từ nó); possession value vẫn là ứng viên chưa xây (file 32) |
| Điểm/hạng để kết luận chiến thuật hay/dở | Điểm trộn may mắn + chất lượng đội + đối thủ | System-eval: process vs outcome tách riêng, đối chiếu sức mạnh (file 57) |
| Một số tổng hợp cầu thủ không rõ thành phần | Không biết số đó từ đâu ra, cặp base/perf lệch quần thể | Delta theo cặp có gắn cờ chất lượng cặp, cùng quần thể (file 49; bài học QC B1) |
| Trung bình cộng của các tỉ lệ nâng cao | Tỉ lệ phi tuyến — trung bình tỉ lệ ≠ tỉ lệ của trung bình | Trung bình ở tầng số thô rồi mới tính nâng cao (file 44) |
| xG không ghi mô hình | Opta/Understat/FM là 3 số khác nhau | Thẻ mô hình bắt buộc, không trộn field (file 42) |
| Số lần chạm bóng để kết luận đóng góp | Chạm nhiều chưa chắc giải phóng ai | Liberation: đếm đồng đội được giải thoát (file 53) |

## QC vòng 1 — FAIL (B1) và cách sửa

- B1 (chặn): "distance theo phase" được ghi là thay thế
  đã có nhưng không tồn tại ở đâu (file 31 không có chữ
  phase; file 49 chỉ nêu tên tầng; sim chưa có phase
  detection). ĐÃ SỬA: bỏ khỏi ô thay thế, ghi rõ CHƯA XÂY.
- NB1: hai số nhắc lại rớt nhãn phạm vi — 92%/15% là demo
  MINH HỌA file 61, MU 5.4%/82% là MẪU SIM SEED 100. Đã
  thêm nhãn vào bảng.
- NB2: "tỉ lệ vào 1/3 cuối" viện dẫn file 61 nhưng file 61
  không có tỉ lệ này (chỉ có tỉ trọng theo class). Đã sửa
  thành tỉ trọng chuyền ở 1/3 cuối + ghi tỉ lệ vào là mục
  cần xây.
- NB3: quãng đường theo effort được đưa vào cột thay thế
  mà không nhắc caveat file 31 (sprint 3–5 km cao hơn
  thật). Đã thêm caveat vào ô.

## QC vòng 2 — PASS (chỉ 4 điểm sửa sau vòng 1)

- B1: ĐẠT — "distance theo phase" chỉ còn xuất hiện với
  nhãn CHƯA XÂY; quãng đường theo effort + sprint-to-steal
  có thật trong sim và file 31; grep phase trong sim = 0,
  sim chưa có phase detection nên chú thích đúng.
- NB1: ĐẠT — 92%/15% gắn nhãn demo MINH HỌA file 61
  (cầu thủ A: accuracy 92.0%, effectiveShare 15.0%);
  MU 5.4%/82% gắn nhãn MẪU SIM SEED 100 file 34
  (1104/1340 solo = 82%, 72 effective = 5.4%).
- NB2: ĐẠT — hàng possession ghi tỉ trọng chuyền ở 1/3
  cuối (share class final-third, file 61), tỉ lệ vào 1/3
  cuối ghi CHƯA XÂY (sim chỉ có counter finalThirdEntries,
  chưa có tỉ lệ nào từ nó).
- NB3: ĐẠT — caveat file 31 đủ 4 yếu tố: sprint 3–5 km,
  thật ~0.5–1 km, gán sprint quá thường xuyên, cần ngưỡng
  chặt hơn.
- Phạm vi: vòng 2 chỉ kiểm 4 điểm sửa, không kiểm lại
  toàn bộ file; chưa green_bug_free (chưa LAP-10X).

## Ranh giới áp dụng

- Tầng liệt kê vẫn được giữ (đếm để biết chuyện gì xảy
  ra), nhưng cấm dùng nó để kết luận hay/dở, xếp hạng, hay
  so sánh cầu thủ/đội. Liệt kê là nguyên liệu, không phải
  kết luận.
- Số mô tả (descriptive) không tự động thành số đánh giá
  (evaluative). Muốn lên tầng đánh giá thì qua đủ 7 test.
- Khi một số mới được đề xuất, người đề xuất phải chỉ ra:
  ngữ cảnh của nó, mẫu số của nó, kỳ vọng đối chiếu của nó,
  và quyết định nó làm đổi. Thiếu một trong bốn thì chưa
  phải thông số — mới là ý tưởng đếm.
