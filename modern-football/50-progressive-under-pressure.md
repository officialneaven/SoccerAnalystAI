# Chuyền tịnh tiến dưới áp lực pressing — một kỹ năng lõi, năm đầu đo

Ngày: 2026-10-30. Code: `player-database/progressive.ts` +
`progressive-demo.ts` (đã chạy). Nối vào matrix file 49 ở tầng
L4 (micro) → L3 (details) → L5 (performance).
Trạng thái: vòng 1, CHƯA qua QC, chưa green_bug_free.
HIỆU ĐÍNH (file 61, 2026-10-30): "press escape" ở đây là
FLAG (chuyền tiến triển khi bị pressing thì đã phá pressing),
KHÔNG phải class. Class ESCAPE (chuyền sống sót thuần:
pressing + sân nhà + không tiến triển) và class TRANSITION
(chuyền mở phản công, ưu tiên trên mọi class) được định
nghĩa ở file 61; chuyền tiến triển khi bị pressing mang
credit transition/build-up/progression tùy ngữ cảnh, không
mang class escape. Phần còn lại của file này giữ nguyên.

## Logic chuỗi: vì sao một kỹ năng mở ra năm đầu đo

Cầu thủ chuyền được bóng tịnh tiến DƯỚI ÁP LỰC PRESSING thì
đồng thời chứng minh được năm thứ, không phải một:

1. **Thoát được pressing.** Tịnh tiến thành công trong lúc bị
   pressing chính là phá pressing — không cần thêm định nghĩa
   riêng. Đo: lần phá pressing / lần bị pressing.
2. **Nhãn quan hệ thống — nhưng phải tách hai pha.** Cùng một
   vision nhưng biểu hiện khác nhau theo phase, nên KHÔNG gộp
   thành một số: nhãn quan TẤN CÔNG = keypass + tịnh tiến vào
   1/3 cuối; nhãn quan PHÒNG THỦ = line-break + tịnh tiến từ
   1/3 sân nhà (chuyền đầu sau khi đoạt bóng, chuyển hướng thoát
   pressing). Một cầu thủ có thể giỏi một pha và yếu pha còn lại
   — gộp lại sẽ giấu đúng cái cần thấy.
3. **Chuyền tốt ngắn/trung/dài.** Thoát pressing bằng đủ ba cự
   ly mới là thoát thật: ngắn để thoát người kèm gần, trung để
   vượt tuyến pressing đầu, dài để chuyển hướng sang cánh trống.
   Ngưỡng Sakura v1: ngắn <15m, trung 15–25m, dài ≥25m (khớp quy
   ước sim: short <15, through-ball >25). Đo: tỉ lệ thành công
   từng cự ly, cả khi tự do và khi bị pressing.
4. **Keypass là đầu ra cuối.** Tịnh tiến mà không tới được
   keypass thì chỉ là tịnh tiến vô hại; keypass mà không có tịnh
   tiến trước đó thì thường là bóng chết hoặc sút xa. Đo cặp này
   chung với nhau.
5. **Pressure delta — đầu đo chẩn đoán.** Tỉ lệ tịnh tiến thành
   công khi tự do trừ đi khi bị pressing. Delta càng lớn thì
   pressing càng làm hỏng cầu thủ đó; delta gần 0 thì cầu thủ
   đó "miễn nhiễm" pressing. Đây là đầu đo phân biệt cầu thủ
   chuyền hay khi trống với cầu thủ chuyền hay khi bị dí.

## Đo thật cần gì — và FM có gì

Đo thật cần event log: mỗi đường chuyền kèm cự ly, có tịnh tiến
không, có dưới áp lực không (đối thủ gần nhất ≤3m lúc chuyền),
có phá pressing không, ở 1/3 sân nào, có keypass không. Code
`compositeFromEvents` tính đủ 6 đầu đo từ log đó.

FM tổng hợp KHÔNG có: chuyền dưới pressing, cự ly chuyền,
1/3 sân của đường chuyền. Nên demo FM chỉ là proxy, và ba ô
dưới-áp-lực / cự ly / tách vision đều trả BLANK — không suy ra
từ proxy.

## Demo — MU 2025, proxy FM (số thật, chưa phải composite đủ)

| Cầu thủ | Tịnh tiến/90 | Key/90 | Tịnh tiến+key/90 | Tỉ lệ tịnh tiến | Mất bóng/90 | Vision | Composure |
|---|---|---|---|---|---|---|---|
| Mainoo | 7.05 | 1.02 | 8.07 | 12.0% | 5.30 | 14 | 16 |
| Baleba | 7.02 | 0.73 | 7.74 | 12.0% | 5.42 | 14 | 15 |
| Bruno | 3.54 | 2.89 | 6.43 | 7.5% | 9.41 | 18 | 14 |
| Mbeumo | 3.85 | 2.21 | 6.07 | 7.1% | 16.70 | 13 | 15 |
| Mount | 3.92 | 1.45 | 5.37 | 6.7% | 12.37 | 12 | 13 |
| Cunha | 3.42 | 1.43 | 4.84 | 7.3% | 15.03 | 12 | 14 |
| Ugarte | 4.29 | 0.35 | 4.64 | 7.1% | 7.77 | 10 | 10 |

Đọc đúng, không suy quá proxy:

- **Máy tịnh tiến của MU 2025 là Mainoo và Baleba từ tuyến
  dưới**, gấp đôi Bruno (7.05/7.02 so với 3.54), tỉ lệ tịnh
  tiến 12.0% số đường chuyền, mất bóng chỉ ~5.3–5.4/90.
- **Bruno là đầu ra cuối, không phải máy chở bóng**: key cao
  nhất 2.89/90 nhưng tịnh tiến chỉ 3.54/90 và mất bóng 9.41/90
  — đúng profile số 10 đá mạo hiểm ở 1/3 cuối.
- **Mbeumo là đầu ra kèm rủi ro cao**: key 2.21/90 nhưng mất
  bóng 16.70/90, cao nhất nhóm — profile tiền đạo cánh, không
  phải tiền vệ thoát pressing.
- **Cái composite này sinh ra để trả lời mà proxy chưa trả lời
  được:** Mainoo/Baleba tịnh tiến nhiều + mất bóng ít GỢI Ý
  kháng pressing tốt, nhưng không CHỨNG MINH được — mất bóng
  ít có thể là chuyền an toàn. Muốn biết ai thật sự chuyền
  tịnh tiến được dưới pressing thì phải có pressure delta, mà
  pressure delta đang BLANK.

## Sim đo được gần đủ ngay

Sim hiện đã đếm: progPass, lineBreakPass, keyPass, pressEscape,
passShort, passLong, finalThirdPass, intoBoxPass. Chỉ còn thiếu
hai bổ sung nhỏ để tính đủ composite: mỗi đường chuyền gắn thêm khoảng
cách đối thủ gần nhất lúc chuyền (cờ dưới-áp-lực) và 1/3 sân lúc
chuyền (phía sân nhà cần tag riêng, phía cuối đã có). Cự ly trung
suy ra từ tổng trừ ngắn trừ dài, hoặc thêm một bộ đếm. Tức sim
cách composite đủ hai bổ sung nhỏ, không cần xây lại.

## Phần sau dấu + để ngỏ

Tin nhắn của ba kết thúc bằng dấu +, tức danh sách còn nối
tiếp. Composite này thiết kế mở: ba cứ thêm đầu đo sau dấu +
(ví dụ first-touch dưới pressing, mang bóng thoát pressing,
chuyền một chạm dưới pressing) thì con nối vào tầng L4 micro
theo cùng một luật đo — mỗi đầu đo kèm định nghĩa, exposure và
trạng thái đo được/proxy/trống.
