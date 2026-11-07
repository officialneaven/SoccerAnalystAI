# Vì sao đội khác chuyển hoá tấn công hiệu quả hơn — phễu chuyển hoá

Ngày: 2026-10-30. Câu hỏi ba: vì sao Arsenal và các đội khác chuyển
hoá tấn công hiệu quả hơn MU. Trả lời bằng phễu, không bằng cảm giác.
Phễu có 4 tầng: vào final third → keypass → sút → bàn. Rò rỉ ở tầng
nào thì nguyên nhân ở tầng đó, không đổ chung cho "dứt điểm kém".

## Kết quả trái với tiền đề — phải nói trước

Theo FM84 mùa 2025, giải quốc nội, theo CLB thực tế, Arsenal KHÔNG
chuyển hoá tốt hơn MU. MU ghi nhiều bàn hơn, dứt điểm tốt hơn, và
tạo ra nhiều hơn. Đội chuyển hoá tốt hơn MU thật sự trong dữ liệu này
là Man City, và chỉ ở tầng dứt điểm, không phải tầng tạo cơ hội.

## Phễu FM 2025 (38 vòng, số tổng cả mùa)

| Đội | Bàn | xG | Bàn−xG | Sút | xG/sút | Bàn/sút | Sút trúng đích | Keypass | Bàn/keypass | CCC | Bàn/CCC | Tịnh tiến |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Arsenal | 44 | 53.5 | −9.5 | 439 | 0.122 | 0.100 | 41.9% | 284 | 0.155 | 79 | 0.56 | 1250 |
| Man City | 61 | 53.5 | +7.5 | 500 | 0.107 | 0.122 | 39.0% | 356 | 0.171 | 56 | 1.09 | 1283 |
| Liverpool | 49 | 45.9 | +3.1 | 404 | 0.114 | 0.121 | 42.8% | 410 | 0.120 | 66 | 0.74 | 1278 |
| MU | 59 | 59.4 | −0.4 | 483 | 0.123 | 0.122 | 42.7% | 439 | 0.134 | 62 | 0.95 | 1587 |
| Chelsea | 43 | 39.5 | +3.5 | 360 | 0.110 | 0.119 | 40.0% | 337 | 0.128 | 58 | 0.74 | 1260 |
| Tottenham | 28 | 35.4 | −7.4 | 311 | 0.114 | 0.090 | 41.8% | 324 | 0.086 | 45 | 0.62 | 870 |

Đọc từng tầng:
- Tầng tạo ra: MU tạo NHIỀU NHẤT — keypass 439 (Arsenal chỉ 284),
  tịnh tiến 1587 (cao nhất nhóm), xA 47.5 (cao nhất nhóm), sút 483.
  MU không thiếu cơ hội, không thiếu bóng vào.
- Tầng chất lượng cú sút: xG/sút MU 0.123 = Arsenal 0.122, cao hơn
  City 0.107. Tức cú sút trung bình của MU không tệ hơn Arsenal,
  và còn tốt hơn City.
- Tầng dứt điểm: bàn/sút MU 0.122 = City 0.122, cao hơn Arsenal
  0.100 và Tottenham 0.090. MU dứt điểm sút tốt ngang City, hơn
  Arsenal rõ rệt.
- Tầng cơ hội rõ rệt (CCC): Arsenal tạo nhiều CCC nhất (79) nhưng
  chuyển hoá tệ nhất (0.56 bàn/CCC). MU 0.95 bàn/CCC, City 1.09
  (ghi nhiều bàn hơn cả số CCC — tức ghi cả từ cơ hội không rõ
  rệt). Cá nhân: Saka (Arsenal) ghi 9 bàn với xG 17.1, lệch −8.1,
  là lệch âm lớn nhất PL trong nhóm đủ phút — một mình Saka đã
  giải thích phần lớn vì sao Arsenal "tạo nhiều mà ghi ít" mùa đó.
- Kết luận tầng: City hơn MU ở bàn/keypass (0.171 so với 0.134)
  và bàn−xG (+7.5 so với −0.4) — tức tiền đạo City biến keypass
  thành bàn tốt hơn và dứt điểm vượt xG. Arsenal thua MU ở cả
  bàn/sút và bàn/CCC, nên "Arsenal chuyển hoá tốt hơn" không
  đúng với mùa 2025 này.

## Phễu engine (trận mẫu seed 100, MU 1–3 Arsenal — 1 trận, không
## phải kết luận chung)

| Tầng | MU | Arsenal |
|---|---|---|
| Vào final third | 79 | 86 |
| Keypass | 7 | 9 |
| Keypass / lần vào | 0.09 | 0.10 |
| Chuyền vào vòng cấm | 29 | 20 |
| Chuyền phá tuyến | 50 | 83 |
| Bàn / lần vào (T100) | 0.013 | 0.035 |

Trong trận mẫu này, MU rò rỉ ở tầng vào → keypass và vào → sút:
vào vòng cấm nhiều hơn (29 so với 20) nhưng keypass ít hơn, và
bàn ít hơn. Cơ chế trong sim giải thích được: xác suất ghi bàn =
chất lượng sút (khoảng cách/góc/áp lực) × finishing × energy ×
chain × GK × sức mạnh tương đối. Arsenal có 3 lợi thế cộng dồn:
(1) sức mạnh tương đối 92 so với 85.8 nhân vào mọi cú sút và
đường chuyền; (2) phá tuyến nhiều hơn (83 so với 50) nên sút
trong thế hàng thủ chưa kịp tổ chức, áp lực thấp hơn, góc tốt
hơn; (3) cầu thủ dứt điểm có CA cao hơn (Saka 187). MU không
thua ở "sút không vào" mà thua ở "vào rồi không tạo được cú
sút tốt" — khác với câu chuyện FM 2025.

## Mùa này (2026/27) thì khác cả hai câu chuyện trên

Theo file 38, vấn đề của MU mùa này không phải chỉ là chuyển hoá
tấn công: hàng thủ error-prone, mất điểm từ thế dẫn trước, và
khi đang dẫn thì số sút sụt từ 19.7 xuống 3.0/90 (The Athletic).
Tức MU mùa này vừa thủng vì lỗi cá nhân, vừa tự bóp tấn công
khi đang dẫn — đó là hai rò rỉ khác với phễu 2025. Bảng chuyển
hoá mùa 2026/27 của Arsenal và các đội khác thì đợt này chưa có
số Opta xác minh được, nên con không ghi số mùa này cho họ ở đây
— ghi số mùa này mà không có nguồn là bịa.

## Cơ chế chung: đội chuyển hoá tốt hơn nhờ 6 thứ, theo thứ tự

1. Vị trí sút tốt hơn: sút từ cutback và chọc khe trung lộ có
   chất lượng cao hơn sút xa và tạt bổng — cùng một cú sút nhưng
   khoảng cách/góc/áp lực khác nhau thì xác suất khác nhau.
2. Phá tuyến nhiều hơn: chuyền qua 2 đối phương làm hàng thủ
   chưa kịp tổ chức, sút sau đó chịu áp lực thấp hơn.
3. Keypass/lần vào cao hơn: có bài bản cố định (third-man,
   chồng biên → căng ngang sệt) thay vì vào rồi chuyền ngang.
4. Tiền đạo dứt điểm vượt xG: finishing + composure cao, và
   sút trúng đích nhiều (SoT% cao) — City là ví dụ: xG/sút thấp
   nhưng bàn/sút cao.
5. Bóng hai và sút bồi: sút không vào vẫn thành cơ hội thứ hai
   nếu có người xâm nhập vòng cấm (McTominay kiểu mẫu).
6. Cố định: một phần bàn không qua phễu tấn công mở — đội mạnh
   cố định chuyển hoá cả những lần vào không thành keypass.

## Vậy MU cần sửa tầng nào — theo từng nguồn dữ liệu

- Theo FM 2025: không cần sửa chuyển hoá — MU đã tốt; cần giữ
  mức tạo ra (keypass, tịnh tiến) và đừng để CCC rơi như Arsenal.
- Theo engine mẫu: sửa tầng vào → keypass: tăng phá tuyến
  (50 → ngang Arsenal 83) và tăng keypass/lần vào (0.09 → 0.15+),
  bằng bài chồng biên → cutback và third-man (file 35, file 39).
- Theo mùa 2026/27 thật: sửa lỗi cá nhân phòng ngự và quản lý
  trận khi đang dẫn trước khi nói tới chuyển hoá tấn công —
  vì bàn thua từ lỗi và mất điểm từ thế dẫn mới là rò rỉ lớn
  nhất mùa này (file 38).
