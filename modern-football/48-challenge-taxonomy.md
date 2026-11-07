# Thử thách thủ kiểu gì — phân loại, không chỉ đếm

Ngày: 2026-10-30. Code: `player-database/challenge.ts`, dữ liệu:
`teams-2026-27.json` (đã bổ sung sotFaced từ FBref vs-table).
Trạng thái: đã qua QC độc lập 2 vòng (vòng 1 FAIL vì B1/B2
+ NB1–NB4 → đã sửa → vòng 2 PASS cho 6 điểm sửa). Chưa đủ
LAP-10X nên chưa ghi green_bug_free.

## Câu hỏi của ba, tách thành 5 loại thử thách

"Exposure" ở file 45 mới chỉ đếm số lần bị thử thách. Ba hỏi sâu
hơn: thử thách KIỂU GÌ. Tách ra 5 loại, mỗi loại một cách đo và
một cách sửa khác nhau:

1. **Attempt sút bóng — lượng.** Đo: sút phải đối mặt/90 (có).
   Sửa: pressing/khối đội hình để đối phương sút ít đi.
2. **Xa hay gần — chất lượng sút.** Đo thật: khoảng cách sút từng
   cú (vùng <11m, 11–18m, >18m; hoặc trong/ngoài vòng cấm theo
   match report). Đo proxy hiện có: xGA mỗi sút phải đối mặt
   (cao = sút gần/ngon) + SoT% phải đối mặt (cao = sút chính
   xác, thường là sút gần/trung tâm). Sửa: cự ly phòng ngự, bịt
   trung lộ, không cho sút gần.
3. **Bị tạt bao lần — tạt vào 16m50.** Đo thật: CrsPA phải đối
   mặt (crosses into penalty area, cột CrsPA ở FBref passing
   vs-table) + tỉ lệ tạt thành công. Trạng thái: CỘT TỒN TẠI
   nhưng bản crawl text FBref không lấy được giá trị (chỉ hiện
   cột Ast) — để trống, KHÔNG bịa số. Lấy được bằng cách đọc
   trực tiếp trang FBref passing trên live browser hoặc Stathead.
   Sửa: bịt biên, kèm người trong cấm, chống tạt sớm.
4. **Bị phối hợp xuyên vào 16m50 bao lần — xuyên phá.** Đo thật:
   PPA phải đối mặt (passes into penalty area, FBref passing
   vs-table) + through balls vào cấm + carries vào cấm (Opta
   event) + cutbacks. Trạng thái: giống mục 3 — cột PPA tồn tại,
   crawl không lấy được giá trị, để trống. Sửa: bẫy việt vị,
   screen trước cấm, cắt đường chuyền xuyên tuyến.
5. **Cover thiếu — khoảng trống không người kèm.** Đo thật: cần
   event + tracking — sút phải đối mặt mà không có hậu vệ trong
   2–3m; xGA từ cutback/through ball; cầu thủ tự do trong cấm
   lúc sút; khoảng cách hậu vệ gần nhất và hậu vệ thứ hai lúc
   mất bóng. Trạng thái: dữ liệu tổng hợp KHÔNG có — cần Opta
   event/tracking (hoặc Opta Vision). Trong SIM thì đo được ngay
   (xem cuối file).

## Bảng profile thử thách — số đo được thật, 8 vòng

| Doi | Bi sut/90 | SoT% phai doi | xGA/sut (gan/ngon) | GA/SoT phai doi |
|---|---|---|---|---|
| Arsenal | 10.75 | 27.9 | 0.080 | 0.208 |
| Aston Villa | 15.75 | 30.2 | 0.106 | 0.316 |
| Bournemouth | 10.50 | 36.9 | 0.102 | 0.419 |
| Brentford | 15.00 | 30.8 | 0.104 | 0.243 |
| Brighton | 11.00 | 30.7 | 0.131 | 0.259 |
| Chelsea | 12.63 | 44.6 | 0.108 | 0.333 |
| Coventry | 16.75 | 26.9 | 0.094 | 0.417 |
| Crystal Palace | 16.88 | 33.3 | 0.129 | 0.422 |
| Everton | 14.50 | 29.3 | 0.105 | 0.265 |
| Fulham | 14.00 | 27.7 | 0.088 | 0.323 |
| Hull | 14.50 | 34.5 | 0.107 | 0.200 |
| Ipswich | 16.88 | 32.6 | 0.117 | 0.364 |
| Leeds | 14.25 | 29.8 | 0.096 | 0.176 |
| Liverpool | 12.50 | 25.0 | 0.109 | 0.320 |
| Man City | 11.00 | 35.2 | 0.100 | 0.290 |
| MU | 10.88 | 40.2 | 0.110 | 0.371 |
| Newcastle | 17.38 | 29.5 | 0.109 | 0.341 |
| Nottingham | 10.13 | 32.1 | 0.119 | 0.385 |
| Sunderland | 14.13 | 26.5 | 0.118 | 0.467 |
| Tottenham | 13.38 | 28.0 | 0.100 | 0.333 |

Đọc bảng: SoT% phải đối mặt cao = sút đối phương chính xác
(thường gần/trung tâm); xGA/sút cao = sút đối phương ngon;
GA/SoT cao = sút trúng đích rồi vẫn vào nhiều (thủ môn + kèm
người cuối có vấn đề).

## 4 kiểu thử thách (phân loại từ bảng trên)

- **Kiểu A — "Ít nhưng ngon":** lượng thấp, chất lượng cao.
  MU (10.88 sút/90, xGA/sút 0.110, SoT% 40.2%, GA/SoT 0.371),
  Forest (10.13, 0.119, 32.1%, 0.385), Bournemouth (10.50, 0.102,
  36.9%, 0.419). Vấn đề không phải bị dội bom mà là mỗi lần bị
  sút đều là sút ngon và chính xác.
- **Kiểu B — "Dội bom":** lượng cao nhất giải. Newcastle
  (17.38/90), Palace (16.88), Ipswich (16.88), Coventry (16.75).
  Trong đó Palace là tệ thứ hai mọi chiều: lượng 16.88 (đồng hạng hai với Ipswich, cùng 135/8) + xGA/sút
  0.129 + GA/SoT 0.422 — bị thử thách kiểu gì cũng thua.
- **Kiểu C — "Nhiều nhưng xử lý được":** lượng cao, chất lượng
  và tỉ lệ vào đều thấp. Leeds (14.25, 0.096, 0.176), Brentford
  (15.00, 0.104, 0.243), Hull (14.50, 0.107, 0.200). Đây là kiểu
  thủ tốt thật: bị sút nhiều mà không thủng tương xứng.
- **Kiểu D — "Ít và dở":** lượng thấp, chất lượng thấp — thủ
  tốt nhất theo nghĩa ngăn chặn. Arsenal (10.75, 0.080, 0.208),
  Liverpool (12.50, SoT% phải đối mặt thấp nhất 25.0%).

## Trường hợp đặc biệt — Sunderland và MU

- Sunderland: GA/SoT 0.467 cao nhất giải — sút trúng đích vào
  gần một nửa — trong khi lượng chỉ 14.13/90 và SoT% chỉ 26.5%
  (thấp). Tức Sunderland không bị sút nhiều, sút trúng đích
  cũng ít, nhưng cứ trúng đích là vào: đây là lỗi thủ môn +
  kèm người cuối, không phải lỗi khối đội hình.
- MU: lượng thấp thứ tư giải (10.88/90) nhưng SoT% 40.2% cao
  thứ hai giải (chỉ sau Chelsea 44.6%), xGA/sút 0.110 cao,
  GA/SoT 0.371 cao. Kết luận: MU KHÔNG thua vì bị dội bom —
  MU thua vì những cú sút ít ỏi đó đều là sút ngon, chính xác,
  và vào nhiều. Số này hét lên "cover thiếu trong cấm" (khe
  giữa trung vệ, cắt bóng ngang, kèm người ở cột xa), nhưng để
  chỉ ra cover thiếu Ở ĐÂU thì cần event/tracking — dữ liệu
  tổng hợp chỉ tới được đây, không được bịa thêm.

## Đo trong sim — taxonomy này cài được ngay

Engine sim có vị trí từng cầu thủ từng tick nên 5 loại trên đều
đo được trực tiếp, không cần chờ Opta:
- C1: sút phải đối mặt kèm khoảng cách hậu vệ gần nhất lúc sút
  (cover thiếu = sút mà hậu vệ gần nhất >3m, hoặc không ai
  trong 5m).
- C2: khoảng cách sút từng cú, chia vùng <11m / 11–18m / >18m.
- C3: số lần bị tạt vào cấm (sim đã có sự kiện cross) + tỉ lệ
  tạt tới được đồng đội.
- C4: số lần bị chuyền/carry xuyên vào 16m50 (sim đã có
  intoBoxPass, passThrough (through-ball) và cutbackPass đều đã có trong sim; cái thực sự cần là làm cho cutback đo được khác 0 (file 39 đã ghi: mẫu đo 0 do carrier bị kéo vào trung lộ).
- C5: khoảng trống cover = khoảng cách hậu vệ gần nhất tới cầu
  thủ tự do nguy hiểm nhất trong cấm tại thời điểm sút.
Đây là việc build tiếp theo cho sim, nối với file 39 (T-metrics
đã có intoBox/cutback nhưng chưa có khoảng cách hậu vệ lúc sút).
Ghi chú định nghĩa: GA/SoT trong file này dùng GA chính thức (MU 13/35 = 0.371), nhất quán với file 46; đối chiếu trực tiếp với FBref vs-table (12/35 = 0.343) sẽ ra số khác do bàn phản lưới.
