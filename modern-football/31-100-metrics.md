# 100 chỉ số tương tác với toàn bộ CSDL — Sakura v1

Ngày: 2026-10-30. Theo yêu cầu ba: thêm 100 chỉ số, trong đó
có thông số chạy, quãng đường di chuyển, quãng đường pressing
tầm thấp/tầm cao, quãng đường sprint để cướp bóng, chỉ số tranh
chấp, chỉ số phạm lỗi chiến thuật (ngăn phản công, ngăn tình
huống nguy hiểm, ngăn build-up từ giữa sân), và 100 chỉ số đó
tương tác động với toàn bộ CSDL.

## File

- `player-database/metrics.ts`: định nghĩa đủ 100 chỉ số
  (M01–M100), mỗi chỉ số có nhóm, đơn vị, công thức, nguồn,
  và danh sách trường tương tác (thuộc tính, stats, suitability,
  tactic, form, fatigue).
- `player-database/pl-metrics-100.json` (2.5 MB, 1,462 cầu thủ)
  + `pl-metrics-100.csv` (bản rút gọn): giá trị FM + proxy cho
  mùa 2025 giải quốc nội.
- `engine/measure-metrics.ts`: đo các chỉ số engine trong một
  trận sim 90 phút, ra per-player metrics (xem mẫu dưới).

## Cấu trúc 100 chỉ số

- A. Chạy / di chuyển: M01–M15 (quãng đường tổng, sprint,
  jog, walk, hiệp 1/2, độ sụt hiệp 2, chạy không bóng, chạy chỗ,
  lùi về, tăng tốc).
- B. Pressing: M16–M30 (số lần, thành công, quãng đường pressing
  tổng / tầm cao / tầm trung / tầm thấp, thời gian pressing,
  pressing dẫn tới mất bóng, PPDA, pressing theo tỉ số, 15 phút
  cuối, hiệu quả pressing).
- C. Sprint cướp bóng: M31–M40 (quãng đường, số lần, trung bình
  mỗi lần, tỉ lệ thành công, bọc lót, thời gian phản ứng, theo
  từng 1/3 sân, proxy FM).
- D. Tranh chấp: M41–M55 (thắng/thua, tỉ lệ thắng, tackle, key
  tackle, trên không, cắt bóng, thu hồi, mất bóng, chặn, phá,
  theo 1/3 sân, chỉ số tổng hợp).
- E. Phạm lỗi chiến thuật: M56–M70 (phạm lỗi/bị phạm lỗi, thẻ,
  ngăn phản công M60, ngăn nguy hiểm M61, ngăn build-up M62,
  tổng chiến thuật M63, tỉ lệ chiến thuật M64, proxy FM M65,
  theo 1/3 sân, phạm lỗi dẫn tới thẻ, lỗi dẫn tới bàn thua).
- F. Chuyền / build-up: M71–M80 (chuyền/90, chính xác, tịnh
  tiến, key pass, CCC, tạt, one-touch, through ball, độ dài
  chuyền, build-up từ giữa sân thành công).
- G. Dứt điểm: M81–M88 (sút, trúng đích, xG, bàn−xG, sút ngoài
  vòng cấm, penalty).
- H. Thủ môn: M89–M94 (save%, xG prevented, sạch lưới, bàn thua,
  chơi chân, lao ra).
- I. Tương tác động / suy hao: M95–M100 (sụt hiệu suất hiệp 2,
  hệ số mệt mỏi, điểm phong độ, điểm thích hợp tổng hợp, nguy
  cơ chấn thương, placeholder điểm rơi).

## Tương tác động nghĩa là gì ở đây

Mỗi chỉ số không đứng một mình: nó nhận đầu vào từ nhiều lớp
CSDL cùng lúc, và đổi khi một lớp đổi. Ví dụ:
- M19 quãng đường pressing đổi khi pressIntensity của tactic
  đổi, khi stamina/work_rate của cầu thủ đổi, và khi fatigue
  đổi (mệt thì tốc độ × energyFactor, quãng đường pressing
  hiệp 2 giảm).
- M60 phạm lỗi ngăn phản công đổi khi decisions/aggression đổi,
  khi tactic pressing đổi, và khi trạng thái trận đấu đổi (vừa
  mất bóng trong 5 giây).
- M98 điểm thích hợp tổng hợp = positionSuitability ×
  (tacticSuitability/100) × (formValue/3): đổi tactic hoặc đổi
  form là đổi điểm, không cần tính lại từ đầu.
- M95/M96/M99 là cầu nối giữa suy hao và mọi chỉ số khác:
  energy thấp → tốc độ, chuyền, sút, tranh chấp đều nhân
  energyFactor; energy <25 → nguy cơ chấn thương >0.

## Kết quả FM (mùa 2025, giải quốc nội, ≥900 phút)

- Chạy nhiều nhất: Sarr (Crystal Palace) 13.37 km/90, Amad (MU)
  13.23, Udogie (Spurs) 13.20.
- Pressing nhiều nhất: Minteh (Brighton) 11.86 lần/90, Mbeumo
  (MU) 11.28, Mundle (Sunderland) 10.92.
- Tranh chấp thắng nhiều nhất (định nghĩa FM, xem lưu ý):
  Will Sweet 27.76/90, Van Dijk 26.68, Djiga 24.93.
- Phạm lỗi nhiều nhất: Austbø 3.42/90, Shaw 1.97, Timber 1.90.

## Mẫu engine (trận seed 100, MU 3-4-2-1 vs Arsenal, sau khi sửa
## 3 lỗi đo — xem phần lỗi dưới)

- Tổng quãng đường đội: MU 123.0 km, Arsenal 100.4 km (22 cầu
  thủ, tức trung bình 11.2 / 9.1 km mỗi người — đúng tầm thật).
- Quãng đường pressing đội: MU 75.9 km (cao 3.0, trung 13.2,
  thấp 59.6), Arsenal 51.6 km (cao 3.9, trung 11.1, thấp 36.7).
  Thấp chiếm đa số vì Arsenal kiểm soát bóng nhiều ở phần sân
  MU, nên MU pressing chủ yếu ở sân nhà — hợp lý về hướng,
  nhưng tổng pressing vẫn quá cao (xem lỗi).
- Phạm lỗi theo ý đồ, toàn đội: MU ngăn phản công 1, ngăn nguy
  hiểm 0, ngăn build-up 0, khác 6; Arsenal 1 / 2 / 1 / 4. Tức
  phần lớn phạm lỗi trong sim là phạm lỗi thường (tackle hỏng),
  không phải chiến thuật — đây là kết quả thật của sim, không
  phải cứ phạm lỗi là chiến thuật.
- Sprint cướp bóng (đã sửa thành quãng đường của episode):
  Havertz 0.02 km / 2 lần — tức mỗi lần sprint cướp bóng chỉ
  vài chục mét, đúng tầm thật, khác hẳn bản lỗi trước (28 km).

## 3 lỗi đo đã bắt và sửa trong lúc làm (ghi rõ, không giấu)

1. Pressing third tính sai: bản đầu dùng attackCoord của người
   giữ bóng, nên MU pressing ở sân nhà bị tính thành "tầm cao".
   Đã sửa thành góc nhìn của người pressing: cao = bóng ở 1/3
   cuối sân đối phương, thấp = bóng ở 1/3 sân nhà.
2. Thủ môn bị tính pressing/tackle như cầu thủ thường (Lammens
   41 lần tackle, 5.79 km pressing). Đã loại GK khỏi pressing
   và khỏi tackle check.
3. Sprint-to-steal cộng dồn sai: bản đầu cộng toàn bộ pressDist
   tích lũy mỗi lần cướp bóng (Lammens 28.16 km / 8 lần). Đã
   sửa thành quãng đường của riêng episode pressing đó.

## Những gì vẫn chưa thực tế (phải nói rõ)

- Tổng quãng đường pressing vẫn quá cao: 62% quãng đường MU là
  pressing, vì bán kính pressing 15–35 m quá rộng và cầu thủ
  luôn drift về phía người giữ bóng khi trong bán kính. Ngoài
  đời pressing distance chỉ là một phần nhỏ của tổng quãng
  đường. Cần thu hẹp bán kính hoặc chỉ tính pressing khi cầu
  thủ chủ động áp sát (tốc độ cao, hướng về người giữ bóng).
- Quãng đường sprint mỗi cầu thủ 3–5 km/trận, cao hơn thật
  (~0.5–1 km sprint + ~1–2 km chạy tốc độ cao). Nguyên nhân:
  effort=sprint được gán quá thường xuyên (người giữ bóng ở
  thoáng, hậu vệ trong 10 m). Cần ngưỡng sprint chặt hơn.
- PPDA (M27), thời gian phản ứng cướp bóng (M36), độ dài chuyền
  (M79), thủ môn lao ra (M94) là tracking-only: FM không có,
  JSON để null, không bịa. Engine đo được một phần (PPDA có thể
  tính từ event log của sim, chưa cài).
- M41 tranh chấp thắng theo định nghĩa FM (tackle + header +
  possession_won) rộng hơn định nghĩa duel của Opta, nên số
  tuyệt đối cao hơn Opta — chỉ dùng để so sánh trong hệ FM84.
- M65 phạm lỗi chiến thuật proxy (FM) chỉ là ước tính theo vị
  trí + aggression, không phải số đo ý đồ thật; số đo thật chỉ
  có trong sim (M60–M63) hoặc event data có gắn nhãn ý đồ.
