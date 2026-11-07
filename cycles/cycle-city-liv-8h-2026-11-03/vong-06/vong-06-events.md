# Vòng 06 — Events (đoạn 900–905 + 5100–5110, W2 + W7)

Quy tắc: 1 dòng / event; class/flag/thông số chỉ ghi khi quan sát được, còn lại ghi BLANK hoặc UNKNOWN, không bịa. Không có sút, không có bàn, không có restart nào quan sát được trong cả hai đoạn.

## Đoạn A (900–905, W2)

| # | Video t | Event | Class / flag / thông số |
|---|---|---|---|
| A-E1 | 900 (a_f0001) | Tranh chấp gần biên dọc dưới-trái: cầu thủ đỏ và cầu thủ xanh nhạt cùng gần bóng | Loại tranh chấp (tắc bóng/che bóng/tranh tay đôi) = BLANK ở 360p; không ghi ai thắng tranh chấp vì frame sau bóng đã dịch vào trong mà không thấy rõ pha thắng bóng |
| A-E2 | 900–902 (a_f0001–a_f0003) | Bóng dịch từ biên trái vào tới mép penalty arc (chuỗi di chuyển bóng, không tách được từng đường chuyền riêng) | Class file 61 = BLANK (không phân giải chắc từng đường chuyền ở 360p/1fps); hướng bóng: ngang/vào trong, chưa xuyên line — phù hợp probing, không phải penetration (tiêu chí L12) |
| A-E3 | 903 (a_f0004) | 1 cầu thủ nằm sân gần penalty arc, có cầu thủ đỏ + xanh nhạt đứng sát | Nguyên nhân = UNKNOWN; đội của cầu thủ nằm sân = chưa xác định (màu áo không phân giải chắc); không có thẻ phạt, không có restart quan sát được trong frame |
| A-E4 | 904–905 (a_f0005–a_f0006) | Bóng ở phía giữa-phải frame gần cầu thủ đỏ, cầu thủ xanh nhạt áp sát từ phía goal-side | Áp sát từ phía goal-side trong block, KHÔNG tính là pressing rời block (press-out count đoạn A = 0); không sút, không bóng vào vòng cấm |
| A-E5 | (cả đoạn A) | City giữ shape block, Liverpool giữ bóng thăm dò — không có event sút/bàn/restart nào | Sút = 0 quan sát được; bàn = 0 quan sát được; restart = 0 quan sát được; GK save/dive = CHƯA QUAN SÁT (hình áo xanh lá gần cầu môn chưa xác nhận là GK) |

## Đoạn B (5100–5110, W7 kiểm chứng lại)

| # | Video t | Event | Class / flag / thông số |
|---|---|---|---|
| B-E1 | 5100–5107 (b_f0001–b_f0008) | Hai đội dàn đều khu vực giữa sân, camera lia trái theo bóng (vòng tròn giữa sân dịch phải qua frame) | Bóng không phân giải chắc vị trí từng frame → class file 61 = BLANK cho toàn bộ đoạn B; không gán chuyền/carry nào |
| B-E2 | 5109–5110 (b_f0010–b_f0011) | Cầu thủ xanh nhạt giơ một tay ngang (phía phải rồi góc dưới-phải frame) | Loại cử chỉ: communication gesture (ứng viên atlas, dossier L11) — nội dung/đối tượng nhận = UNKNOWN; KHÔNG phải ăn mừng (không cụm ăn mừng, không bóng trong lưới); outcome tình huống = UNKNOWN |
| B-E3 | (cả đoạn B) | Không có event sút/bàn/restart/tranh chấp rõ nào | Sút = 0 quan sát được; bàn = 0 quan sát được; restart = 0 quan sát được; pressing có tổ chức = 0 quan sát được; GK = CHƯA QUAN SÁT (không cầu môn nào lọt frame) |

## Tổng hợp event vòng 6

- Tổng event ghi nhận: 8 dòng (A: 5, B: 3), trong đó 0 sút, 0 bàn, 0 restart, 0 chuyền class được.
- Event duy nhất có tính chất "hành động cầu thủ đặc biệt": B-E2 (giơ tay) và A-E3 (nằm sân, nguyên nhân UNKNOWN).
- Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong cả hai đoạn — không phải "Liverpool không ghi bàn". Tỉ số chung cuộc: UNKNOWN.
