# Cờ success / failed cho từng action — chấm theo kì vọng

Ngày: 2026-10-30. Code: `player-database/action-flags.ts` +
`action-flags-demo.ts` (đã chạy). Nối vào contract event của
data engine file 51 và chuỗi decisive file 47.
Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding
chặn (demo 9 action khớp, hai trường hợp ranh giới đúng, cờ
chính/thành phần và hackXg dẫn xuất nhất quán, log minh họa
và baseline PROVISIONAL ghi rõ, nối tầng đúng hướng với luật
BLANK). 4 điểm không chặn NB1–NB4 đã sửa (hàm sút xa enforce
ngưỡng ≥25m trả null khi gần hơn; câu nối file 47 sửa thành
dạng liên tục vs nhị phân; dòng cuối demo sửa thành tỉ lệ cờ
hackXg 2/3, excess cần baseline riêng; contract file 51 đã bổ
sung 3 trường), không cần QC lại. Chưa đủ LAP-10X nên chưa ghi
green_bug_free.

## Luật cờ

Mỗi action mang một cờ success/failed, và cờ chỉ có nghĩa khi
đi kèm expectation của nó và outcome đo được:

**cờ = outcome đạt expectation trở lên.**

Cờ trần — success mà không ghi expectation là gì — là cờ
không kiểm chứng được, cấm dùng. Cờ cũng không được giấu cờ
thành phần: khi một action gồm hai phần, cả hai cờ thành phần
đều giữ lại bên cạnh cờ chính, để một action "failed" vẫn
nhìn thấy nó failed ở phần nào.

## Bốn action ví dụ của ba — định nghĩa kì vọng cho từng loại

- **Chuyền xuyên tuyến tạo keypass.** Action như ba mô tả gồm
  cả hai phần: xuyên được tuyến VÀ tạo keypass. Cờ chính =
  cả hai. Một đường chuyền xuyên tuyến nhưng đồng đội nhận
  xong không dứt điểm được = FAILED ở cờ chính, nhưng cờ
  thành phần lineBroken vẫn true — nhìn thấy được là execution
  đạt, outcome chưa đạt. Kì vọng ở đây không phải một con số
  mà là một điều kiện hai phần, và điều kiện đó phải ghi rõ
  trong cờ.
- **Sút xa (≥25m, theo chuẩn long của file 50).** Kì vọng =
  xG của cú sút đó. Cờ chính = chất lượng sút đạt mô hình,
  tức xGoT ≥ xG. Ghi bàn là cờ outcome riêng. Điểm quan trọng:
  một cú sút xa bị thủ môn cản vẫn có thể SUCCESS về chất
  lượng nếu xGoT của nó vượt xG — kì vọng của sút xa không
  phải "phải ghi bàn", vì xG của sút xa vốn thấp; kì vọng là
  "chất lượng sút phải xứng với mô hình".
- **Hack xGoal.** Đây không phải một loại action riêng — nó là
  cờ dẫn xuất trên mỗi cú sút: xGoT > xG, tức chất lượng dứt
  điểm đánh bại mô hình. Một cầu thủ "hack" được xGoal là cầu
  thủ mà tỉ lệ cờ hackXg của anh ta vượt baseline một cách hệ
  thống qua nhiều mẫu, không phải một cú sút may mắn. Ở tầng
  tổng hợp, hack = excess của cờ hackXg, không phải một con
  số bịa riêng.
- **Tạt sớm (early cross).** Tạt trước khi hàng thủ kịp set
  shape. Kì vọng = tới được đồng đội trong box. Keypass là cờ
  thành phần riêng: một quả tạt tới được đồng đội nhưng đồng
  đội không dứt điểm được vẫn SUCCESS ở cờ chính, FAILED ở
  cờ keypass.

## Cầu thủ "đạt kì vọng ở mọi action" nghĩa là gì

Ma trận cờ của một cầu thủ là bảng success rate theo từng
loại action. Cầu thủ kiểu Rodri mà ba nêu = success ở MỌI
loại: chuyền xuyên tuyến, sút xa, hack xGoal, tạt sớm — không
phải chỉ giỏi một loại. Vì vậy hồ sơ cờ phải đọc theo hàng
ngang: một cầu thủ success 80% ở chuyền xuyên tuyến nhưng
failed gần hết ở sút xa là cầu thủ lệch, không phải cầu thủ
toàn diện. Và excess so với baseline của giải cho cùng loại
action mới là thứ phân biệt "đạt kì vọng" với "vượt kì vọng":
success rate cao ở một loại action mà baseline của giải cũng
cao thì không có gì đặc biệt.

## Nối vào các tầng đã có

- **Contract event (file 51):** mỗi PassEvent/ShotEvent phải
  mang thêm expectation + outcome để cờ tính được — chuyền
  cần lineBroken + keypass, sút cần xG + xGoT + scored, tạt
  cần completedToBox + keypass. Event không có các trường này
  thì cờ của nó là BLANK, không được suy từ proxy.
- **Chuỗi decisive (file 47):** execution (xGoT − xG) và
  finishing (G − xGoT) là cùng một chuỗi ở dạng liên tục; cờ
  là dạng nhị phân của từng hiệu (đếm số cú xGoT ≥ xG, đếm số
  bàn) — tổng hiệu khác với đếm cờ dương, không được đồng
  nhất hai thứ. Cờ action là tầng vi mô của cùng một chuỗi,
  không phải hệ đo mới cạnh tranh với nó.
- **Liberation (file 53):** hành động của người được giải
  thoát cũng mang cờ — giá trị giải thoát của X đo bằng cờ
  success của Y sau khi được giải thoát, không đo bằng số lần
  Y chạm bóng.

## Demo — log minh họa, không phải dữ liệu thật

Demo chạy 9 action minh họa: lineBreakPass 2/3 success
(excess +0.317 so với baseline provisional 0.35), longShot 2/3
(excess +0.267 so với 0.40), earlyCross 2/3 (excess +0.367 so
với 0.30). Log này KHÔNG phải dữ liệu trận thật của Rodri hay
bất kỳ cầu thủ nào — nó chỉ chứng minh cơ chế cờ chạy đúng,
kể cả trường hợp ranh giới: sút xa xG 0.03, xGoT 0.25 nhưng
không ghi bàn vẫn SUCCESS về chất lượng; chuyền xuyên tuyến
nhưng không thành keypass vẫn FAILED ở cờ chính dù lineBroken
true. Baseline trong demo là PROVISIONAL, chưa phải baseline
giải thật — không được trích baseline demo như số liệu giải.

## Gap mở

1. Baseline thật của giải cho từng loại action (tỉ lệ success
   trung bình của PL) — chưa có, demo đang dùng số provisional.
2. Ngưỡng sút xa: file 50 dùng ≥25m cho long, file 49 dùng
   >18m cho distant prevention — hai ngưỡng này khác nhau vì
   khác mục đích, nhưng cần ghi rõ khi nào dùng ngưỡng nào để
   không trộn mẫu.
3. Cờ cho các loại action còn lại (tackle, press escape, tranh
   chấp tay đôi) — chưa định nghĩa kì vọng cho từng loại.
