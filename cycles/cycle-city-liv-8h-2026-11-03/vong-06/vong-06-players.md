# Vòng 06 — Card cầu thủ / role (đoạn 900–905 + 5100–5110, W2 + W7)

Quy tắc: số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên. Chỉ ghi điều thấy trong frame. Không gộp các cầu thủ cùng màu áo thành một cầu thủ duy nhất khi tính liên tục qua các frame không chứng minh được ở 360p/1fps.

## Đoạn A (900–905)

### P1 — Nhóm Liverpool cầm bóng / thăm dò (áo đỏ, số áo không đọc được)

- Hành động: cầm bóng ở khu vực 1/3 sân phía cầu môn trên-trái suốt 900–905 (a_f0001–a_f0006); bóng từ biên trái dịch vào tới mép penalty arc, di chuyển ngang/vào trong, không xuyên qua line xanh nhạt, không vào trong vòng cấm, không sút.
- Di chuyển: tiến dần về phía arc theo từng frame; tốc độ chạy, quãng đường, số lần chạm bóng: BLANK (1fps + 360p không đo chắc).
- Không card riêng cho "người cầm bóng chính": không phân biệt chắc được cầu thủ đỏ gần bóng ở a_f0001 có phải cùng người với cầu thủ đỏ gần bóng ở a_f0005–a_f0006 hay không — không gộp, không đoán tên.

### P2 — Cụm City goal-side / block (áo xanh nhạt, số áo không đọc được)

- Hành động: đứng phía goal-side của bóng suốt đoạn A, shape nén gần vòng cấm/arc (a_f0001–a_f0006); có cầu thủ áp sát người cầm bóng từ phía goal-side ở a_f0005–a_f0006 nhưng không rời cụm để press cao.
- Vai trò quan sát được: COMPACT BLOCK (giữ line, bọc lót phía cầu môn), không phải pressing cá nhân. Số lần rời block lao lên press có tổ chức = 0 quan sát được.
- Không card riêng từng người: ở 360p, số áo trong frame rộng không đọc được, không đoán tên.

### P3 — Cầu thủ nằm sân gần arc (màu áo không phân giải chắc, a_f0004 ≈903)

- Hành động: nằm sân gần penalty arc trong a_f0004, có 1 cầu thủ đỏ và 1 cầu thủ xanh nhạt đứng sát đó.
- Nguyên nhân nằm sân = UNKNOWN (tắc bóng/ngã/va chạm đều có thể ở 1 frame); không thấy thẻ phạt, không thấy còi dừng trận hay restart nào trong frame này. Không ghi đây là phạm lỗi hay chấn thương.
- Không gán đội cho cầu thủ này: màu áo không phân giải chắc ở 360p — ghi "đội chưa xác định", không đoán.

### P4 — Trọng tài đoạn A (áo đen, không phải cầu thủ)

- Hành động: xuất hiện ở khu vực giữa sân trong nhiều frame đoạn A (rõ nhất a_f0001–a_f0003), di chuyển theo nhịp trận đấu. Ghi nhận để tránh nhầm trọng tài áo đen thành cầu thủ hai đội khi đếm cụm.
- Không có thẻ phạt, còi dừng trận hay restart nào quan sát được trong đoạn A.

### P5 — Hình áo xanh lá gần cầu môn trên-trái (vai trò GK CHƯA XÁC NHẬN, a_f0001–a_f0003)

- Hành động: hình nhỏ áo xanh lá đứng gần đường cầu môn trên-trái trong a_f0001–a_f0003; ở các frame sau cầu môn ra ngoài frame nên không theo dõi tiếp được.
- Không ghi đây là thủ môn City: không đọc được số áo, không thấy tư thế set/dive rõ, không thấy pha cứu thua nào. Mọi nhận xét về GK từ đoạn A ngoài "có hình áo xanh lá gần cầu môn" đều là BLANK. Không ghi "GK đứng sai vị trí" hay "GK không tham gia block".

## Đoạn B (5100–5110)

### P6 — Nhóm Liverpool giữa sân (áo đỏ, số áo không đọc được)

- Hành động: dàn đều khu vực giữa sân suốt 5100–5110 (b_f0001–b_f0011), ở cả hai phía vạch giữa sân; không có cụm nén goal-side nào, không có pressing có tổ chức nào phân giải rõ.
- Không ghi vai trò phase (probing/block/press) cho nhóm này: bóng không phân giải chắc, không cầu môn nào lọt frame — phase = CHƯA PHÂN LOẠI ĐƯỢC (xem vong-06.md).

### P7 — Nhóm City giữa sân (áo xanh nhạt, số áo không đọc được)

- Hành động: dàn đều khu vực giữa sân suốt 5100–5110 (b_f0001–b_f0011), xen kẽ với nhóm đỏ quanh vòng tròn giữa sân; không có shape nén gần cầu môn nào trong đoạn.
- Không ghi vai trò phase cho nhóm này vì cùng lý do P6. Cầu thủ xanh nhạt giơ tay ở b_f0010–b_f0011 được tách riêng thành P8, không gộp vào nhóm này.

### P8 — Cầu thủ City giơ tay ngang (áo xanh nhạt, số áo không đọc được, b_f0010–b_f0011 ≈5109–5110)

- Hành động: ở phía phải frame (b_f0010) rồi góc dưới-phải frame (b_f0011), giơ một tay ngang. Đây là cử chỉ duy nhất dạng "giao tiếp" quan sát được trong đoạn B.
- Không suy diễn: không ghi cử chỉ này là appeal xin penalty, gọi đồng đội hay phản ứng trọng tài — frame tĩnh 1fps không cho biết đối tượng nhận hay nội dung giao tiếp. Không có cụm ăn mừng, không có bóng trong lưới trong frame nên đây KHÔNG phải ăn mừng bàn thắng; outcome của tình huống = UNKNOWN.
- Lưu ý đối chiếu: dossier § W7 ghi cầu thủ Liverpool giang tay ở t=5110; frame của vòng này cho thấy cầu thủ ÁO XANH NHẠT giơ tay ở ~5109–5110 — mâu thuẫn actor chưa giải, cần phía chiến thuật đối chiếu lại frame gốc (xem vong-06.md).

### P9 — Trọng tài đoạn B (áo đen, không phải cầu thủ)

- Hành động: xuất hiện ở khu vực giữa sân trong nhiều frame đoạn B (rõ nhất b_f0002–b_f0008), di chuyển theo nhịp trận đấu. Không có thẻ phạt, còi dừng trận hay restart nào quan sát được trong đoạn B.

### P10 — Thủ môn hai đội đoạn B (chưa quan sát)

- Không thủ môn nào lọt frame trong 5100–5110: không cầu môn nào xuất hiện trong cả 11 frame. Không card live nào cho GK từ đoạn B; mọi nhận xét về GK trong đoạn này là BLANK.
