# Phân tích 1 trận sim — MU 3-4-2-1 vs Arsenal, seed 100, 90 phút

Ngày: 2026-10-30. Trận này lấy từ so sánh tactic file 25
(seed 100, variant 3-4-2-1). Phân tích chỉ từ event log
(`engine/analyse-match.ts`), không chạy lại AI, không bịa thêm.
Mọi con số dưới đây đều đếm từ log, và phần cuối tách rõ đâu là
đọc bóng đá được, đâu là artefact của sim.

## Tỉ số và chỉ số chung

- MU 2–1 Arsenal. MU sút 11, xG 1.82, chuyền 448/545 (82%).
  Arsenal sút 7, xG 1.09, chuyền 492/587 (84%).
- Tổng events: 1,423. Chạy lại cùng seed cho trace giống hệt.

## Bàn thắng và chain dẫn tới bàn

1. **09:30 — MU, Šeško.** Chain 27 giây, 5 đường chuyền:
   Šeško → Bruno (23 m) → Šeško (9 m) → Bruno (23 m) →
   Mainoo (42 m) → Šeško (25 m) → sút, q=0.77, p=0.11.
   Đọc: liên kết Bruno–Šeško là trục chính, Mainoo là người
   chuyển hướng ở giữa. Xác suất sút chỉ 0.11 mà vào — bàn này
   mang nhiều may mắn hơn là áp đảo.
2. **11:06 — Arsenal, Havertz.** Chain 15 giây, có 2 cú sút:
   Tzolis → Havertz (9 m) → sút hỏng 11:00 → de Ligt nhận bóng
   rồi chuyền hỏng 11:03 → Havertz cướp lại → sút và ghi 11:06,
   q=0.70, p=0.10. Đọc: bàn "second ball" — MU phá bóng không
   xong, Arsenal sút bồi ngay trong 6 giây. Đây là dạng bàn
   thật ngoài đời cũng có.
3. **61:24 — MU, Šeško.** Chain 21 giây, 5 đường chuyền:
   Cunha → Mainoo (24 m) → Cunha (19 m) → Šeško (8 m) →
   Bruno (29 m) → Šeško (15 m) → sút, q=0.77, p=0.11.
   Đọc: số 10 thứ hai (Cunha) tham gia trực tiếp vào chain ghi
   bàn — đây là bằng chứng cụ thể cho 3-4-2-1 trong trận này,
   không phải chỉ là tỉ số chung.

## Per-player (chỉ tính event trong log)

| Cầu thủ | Vị trí | Chuyền | Sút | Bàn | Tackle |
|---|---|---|---|---|---|
| Šeško (MU) | STC | 131/167 | 11 | 2 | 0 |
| Havertz (ARS) | STC | 141/164 | 6 | 1 | 0 |
| Bruno (MU) | AMC | 103/114 | 0 | 0 | 0 |
| Eze (ARS) | AMC | 116/135 | 0 | 0 | 3 |
| Saka (ARS) | AMR | 97/106 | 0 | 0 | 1 |
| Cunha (MU) | AMC | 83/98 | 0 | 0 | 1 |
| Tzolis (ARS) | AML | 74/97 | 1 | 0 | 1 |
| Mainoo (MU) | MC | 69/79 | 0 | 0 | 2 |
| de Ligt (MU) | DC | 24/40 | 0 | 0 | 10 |
| Rice (ARS) | MC | 21/25 | 0 | 0 | 6 |
| Dorgu (MU) | WBL | 12/17 | 0 | 0 | 1 |
| Mazraoui (MU) | WBR | 6/6 | 0 | 0 | 0 |
| Yoro (MU) | DC | 4/5 | 0 | 0 | 1 |
| Martínez (MU) | DC | 1/2 | 0 | 0 | 1 |

Đọc thận trọng: Bruno chuyền 103 lần nhưng 0 sút; Cunha 83 lần
nhưng 0 sút; Dorgu chỉ 12 lần, Mazraoui chỉ 6 lần — wing-back
gần như không tham gia trong log, dù đội hình 3-4-2-1 lý thuyết
phải dùng wing-back nhiều. Đây là dấu hiệu artefact, xem phần
cuối.

## Chuỗi kiểm soát bóng

- MU: 120 đợt, trung bình 21.8 giây, 3.7 chuyền/đợt, 11 đợt có
  sút, 2 đợt có bàn.
- Arsenal: 120 đợt, trung bình 23.3 giây, 4.1 chuyền/đợt, 7 đợt
  có sút, 1 đợt có bàn.
- Đợt dài nhất: Arsenal 72:24–74:12 (108 giây, 24 chuyền, 0 sút);
  MU 27:27–29:03 (96 giây, 16 chuyền, 0 sút); MU 13:30–15:00
  (90 giây, 12 chuyền, 0 sút). Tức cả hai đội đều có những đợt
  triển khai dài nhưng kết thúc không sút — giống bóng đá thật
  ở chỗ không phải đợt nào cũng ra cơ hội.

## Sút theo từng 15 phút

| Khoảng | Sút MU/ARS | Bàn MU/ARS |
|---|---|---|
| 0–15' | 4/5 | 1/1 |
| 15–30' | 2/0 | 0/0 |
| 30–45' | 2/0 | 0/0 |
| 45–60' | 0/0 | 0/0 |
| 60–75' | 1/2 | 1/0 |
| 75–90' | 2/0 | 0/0 |

Trận này dồn vào 15 phút đầu (2 bàn, 9 sút), sau đó lắng xuống,
15 phút 45–60' không có sút nào từ cả hai đội, rồi MU ghi bàn
quyết định ở 61:24.

## Phần quan trọng nhất: đâu là artefact của sim, không được đọc
thành bóng đá thật

1. **Chỉ tiền đạo cắm sút và ghi bàn.** Cả 11 sút MU đều là
   Šeško, 6/7 sút Arsenal là Havertz. Bruno, Cunha, Saka, Eze
   không sút lần nào dù là tiền vệ tấn công. Nguyên nhân: bóng
   luôn được chuyền cho người tiến cao nhất (STC), và chỉ STC
   mới thường xuyên ở trong vùng sút khi tới lượt quyết định.
   Vì vậy "Šeško là người hùng" trong trận này là kết luận của
   sim, không phải của bóng đá.
2. **Tiền đạo chuyền nhiều nhất trận.** Šeško 131/167, Havertz
   141/164 — tiền đạo cắm lại là người chuyền nhiều nhất, trong
   khi trung vệ Martínez chỉ 1/2, Yoro 4/5. Nguyên nhân cùng
   như trên: possession_change chọn người gần bóng nhất, mà
   bóng sống chủ yếu ở khu vực cuối sân, nên trung vệ ít khi
   thành người giữ bóng. Đừng đọc bảng per-player này như bảng
   thống kê cầu thủ thật.
3. **Wing-back gần như vắng mặt.** Dorgu 12 chuyền, Mazraoui 6
   chuyền trong 90 phút — quá thấp cho vai trò wing-back trong
   3-4-2-1. Nguyên nhân: anchor wing-back ở (38,8)/(38,60) xa
   trục bóng, và mục tiêu chuyền luôn chọn người tiến cao nhất
   nên bóng ít khi ra biên.
4. **Thể lực bão hoà.** Mọi cú sút ghi bàn đều có energy=0.70,
   tức mức sàn của hệ số thể lực. Tính nhẩm: cầu thủ chạy ~0.1 m
   mỗi tick, mất ~0.085 energy mỗi tick, nên energy về 0 sau
   khoảng 40 giây đầu trận và ở sàn suốt trận. Vì vậy stamina
   gần như không còn tác động sau phút đầu — mô hình thể lực
   cần sửa trước khi dùng nó để kết luận về thể lực cầu thủ.
5. **Chain bonus gần như không tác dụng lên sút.** Cả 3 bàn đều
   có chain=1.00, vì cú sút cách đường chuyền thành công cuối
   9–21 giây, vượt quá 90 tick hiệu lực của chain. Chain chỉ
   tác dụng lên chuyền tiếp theo, ít khi lên sút.

## Kết luận phân tích

- Về mặt trận đấu: MU thắng 2–1 nhờ 2 chain tấn công qua trục
  Bruno/Cunha–Mainoo–Šeško, và Arsenal chỉ ghi được 1 bàn từ
  second ball sau pha phá bóng hỏng của MU.
- Về mặt sim: trận này chứng minh engine chạy được, log đủ để
  phân tích chain, đợt kiểm soát và phân bổ thời gian — nhưng
  cũng phơi ra 5 artefact trên. Muốn phân tích cầu thủ theo vai
  trò thật (wing-back, số 10 sút, trung vệ triển khai), phải sửa
  mô hình chuyền (không luôn chọn người tiến cao nhất), mô hình
  sút (cho AMC/AML/AMR sút nhiều hơn), và mô hình thể lực (không
  bão hoà sau 40 giây) trước đã.
- File chạy phân tích: `engine/analyse-match.ts` — chạy
  `node analyse-match.ts ./fixtures-mu-3421-vs-arsenal.json 100`.
