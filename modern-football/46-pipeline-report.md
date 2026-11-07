# Báo cáo pipeline thống nhất — PL 2026/27 sau 8 vòng, 20 đội

Ngày chạy: 2026-10-30. Cycle: `cycles/cycle-pipeline-2026-10-30/CYCLE.md`
— trạng thái ☐ Not done, chờ QC độc lập vòng 2 (người build không
tự ký). Code: `player-database/pipeline.ts`, dữ liệu:
`player-database/teams-2026-27.json`.

Lịch sử sửa theo QC vòng 1 (QC FAIL vì 1 finding chặn, xem CYCLE):
- B1 (chặn): câu kết luận sai về SoT% của MU đã sửa — MU 25.8%
  chỉ thấp thứ hai bảng, sau Nottingham 21.9%.
- NB2: đã điền điểm 4 đội từ bảng OddAlerts (Everton 10, Hull 10,
  Ipswich 10, Leeds 11).
- NB3: đã thêm ghi chú cầu nối xG với file 43/44 (xem cuối file).
- NB1: 3 ô xG/90 lệch 0.01 do JS toFixed làm tròn float — giữ
  nguyên output của pipeline để bảng khớp code byte-for-byte,
  ghi chú làm tròn ở cuối file; không đổi thứ tự hay kết luận.

## Cách pipeline chạy (4 tầng, nối file 42–45)

1. Nhập liệu: mỗi field kèm nguồn (file 42) — G/GA chính thức
   (OddAlerts = bảng xếp hạng, gồm bàn phản lưới), Sh/SoT và
   shots faced từ FBref, xG/xGA model Understat (OddAlerts),
   big chances một phần từ MrFixitsTips, điểm số đủ 20 đội từ
   bảng OddAlerts.
2. Loadbalancer (file 43): field nào có nhiều nguồn thì trung
   bình; ở đây mỗi field chính chỉ có một nguồn đúng định nghĩa
   nên giá trị loadbalancer = giá trị nguồn đó; cột OGdiff ghi
   chênh lệch định nghĩa với FBref scorer goals.
3. Metrics → advanced (file 44): G/Sh, SoT%, G/SoT, xG/shot,
   G−xG, GA−xGA, xGDiff, Sh/90, G/90, xG/90.
4. Phase-conditional (file 45): defensive rate = GA/shots faced,
   attacking rate = G/shots, shrinkage về prior giải 0.1017
   (222 bàn / 2182 sút) với weight 50, ngưỡng TESTED exposure
   ≥ 80 (cả 20 đội đều đạt sau 8 vòng).

## Kiểm tra toàn vẹn (pipeline tự assert, fail thì dừng)

Tổng bàn thắng = tổng bàn thủng = 222; tổng sút ra = tổng sút
phải đối mặt = 2182. Tổng bàn phản lưới toàn giải (chính thức
trừ FBref scorer goals) = 10, tập trung ở Brighton (3), còn lại
mỗi đội 0–1.

## Bảng advanced — PL 2026/27, 8 vòng

| Doi | Diem | G/Sh | SoT% | G/SoT | xG/Sh | G-xG | GA-xGA | xGDiff | Sh/90 | G/90 | xG/90 | OGdiff |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Arsenal | 21 | 0.121 | 32.7 | 0.371 | 0.139 | -1.90 | -1.88 | 8.02 | 13.38 | 1.63 | 1.86 | 0 |
| Aston Villa | 11 | 0.099 | 26.4 | 0.375 | 0.099 | 0.00 | -1.41 | -4.41 | 11.38 | 1.13 | 1.13 | 0 |
| Bournemouth | 9 | 0.103 | 34.5 | 0.300 | 0.115 | -1.29 | 4.43 | 4.72 | 14.50 | 1.50 | 1.66 | 1 |
| Brentford | 11 | 0.118 | 29.4 | 0.400 | 0.122 | -0.52 | -3.45 | 2.07 | 14.88 | 1.75 | 1.81 | 0 |
| Brighton | 16 | 0.162 | 30.3 | 0.535 | 0.113 | 6.94 | -4.52 | 4.54 | 17.75 | 2.88 | 2.01 | 3 |
| Chelsea | 13 | 0.159 | 40.2 | 0.395 | 0.100 | 6.26 | 4.06 | -0.20 | 13.38 | 2.13 | 1.34 | 0 |
| Coventry | 6 | 0.071 | 29.4 | 0.240 | 0.089 | -1.58 | 2.39 | -5.03 | 10.63 | 0.75 | 0.95 | 0 |
| Crystal Palace | 7 | 0.102 | 34.1 | 0.300 | 0.114 | -1.04 | 1.63 | -7.33 | 11.00 | 1.13 | 1.25 | 1 |
| Everton | 10 | 0.073 | 34.9 | 0.211 | 0.086 | -1.41 | -3.14 | -2.73 | 13.63 | 1.00 | 1.18 | 0 |
| Fulham | 8 | 0.070 | 31.3 | 0.222 | 0.106 | -4.14 | 0.18 | 2.32 | 14.38 | 1.00 | 1.52 | 1 |
| Hull | 10 | 0.105 | 30.2 | 0.346 | 0.099 | 0.45 | -4.39 | -3.84 | 10.75 | 1.13 | 1.07 | 0 |
| Ipswich | 10 | 0.143 | 40.5 | 0.353 | 0.115 | 2.30 | 0.23 | -6.07 | 10.50 | 1.50 | 1.21 | 0 |
| Leeds | 11 | 0.095 | 33.7 | 0.281 | 0.109 | -1.36 | -4.99 | -0.63 | 11.88 | 1.13 | 1.29 | 1 |
| Liverpool | 15 | 0.089 | 31.7 | 0.282 | 0.110 | -2.52 | -2.88 | 2.64 | 15.38 | 1.38 | 1.69 | 1 |
| Man City | 21 | 0.171 | 37.6 | 0.455 | 0.137 | 3.95 | 0.16 | 7.21 | 14.63 | 2.50 | 2.01 | 0 |
| MU | 7 | 0.065 | 25.8 | 0.250 | 0.085 | -3.23 | 3.43 | 3.66 | 19.38 | 1.25 | 1.65 | 1 |
| Newcastle | 11 | 0.125 | 28.1 | 0.444 | 0.103 | 2.10 | -1.16 | -5.26 | 12.00 | 1.50 | 1.24 | 0 |
| Nottingham | 6 | 0.044 | 21.9 | 0.200 | 0.101 | -7.79 | 0.38 | 4.17 | 17.13 | 0.75 | 1.72 | 0 |
| Sunderland | 5 | 0.063 | 33.3 | 0.188 | 0.119 | -5.39 | 0.67 | -1.94 | 12.00 | 0.75 | 1.42 | 0 |
| Tottenham | 9 | 0.070 | 27.2 | 0.258 | 0.077 | -0.80 | -0.71 | -1.91 | 14.25 | 1.00 | 1.10 | 1 |

## Bảng phase-conditional — phòng ngự và tấn công

## Bang phase-conditional — phong ngu (GA/ShFaced) va tan cong (G/Sh), kem shrinkage
| Doi | Bi sut | Thu/sut raw | Thu/sut shrunk | Sut ra | Ban/sut raw | Ban/sut shrunk | Trang thai | Big tao/thung |
|---|---|---|---|---|---|---|---|---|
| Arsenal | 86 | 0.058 | 0.074 | 107 | 0.121 | 0.115 | TESTED | —/12 |
| Aston Villa | 126 | 0.095 | 0.097 | 91 | 0.099 | 0.100 | TESTED | —/— |
| Bournemouth | 84 | 0.155 | 0.135 | 116 | 0.103 | 0.103 | TESTED | 29/— |
| Brentford | 120 | 0.075 | 0.083 | 119 | 0.118 | 0.113 | TESTED | —/— |
| Brighton | 88 | 0.080 | 0.088 | 142 | 0.162 | 0.146 | TESTED | —/— |
| Chelsea | 101 | 0.149 | 0.133 | 107 | 0.159 | 0.141 | TESTED | —/— |
| Coventry | 134 | 0.112 | 0.109 | 85 | 0.071 | 0.082 | TESTED | —/— |
| Crystal Palace | 135 | 0.141 | 0.130 | 88 | 0.102 | 0.102 | TESTED | —/— |
| Everton | 116 | 0.078 | 0.085 | 109 | 0.073 | 0.082 | TESTED | —/— |
| Fulham | 112 | 0.089 | 0.093 | 115 | 0.070 | 0.079 | TESTED | —/— |
| Hull | 116 | 0.069 | 0.079 | 86 | 0.105 | 0.104 | TESTED | —/— |
| Ipswich | 135 | 0.119 | 0.114 | 84 | 0.143 | 0.128 | TESTED | —/— |
| Leeds | 114 | 0.053 | 0.068 | 95 | 0.095 | 0.097 | TESTED | —/— |
| Liverpool | 100 | 0.080 | 0.087 | 123 | 0.089 | 0.093 | TESTED | —/— |
| Man City | 88 | 0.102 | 0.102 | 117 | 0.171 | 0.150 | TESTED | 30/21 |
| MU | 87 | 0.149 | 0.132 | 155 | 0.065 | 0.074 | TESTED | 18/25 |
| Newcastle | 139 | 0.101 | 0.101 | 96 | 0.125 | 0.117 | TESTED | —/— |
| Nottingham | 81 | 0.123 | 0.115 | 137 | 0.044 | 0.059 | TESTED | 25/— |
| Sunderland | 113 | 0.124 | 0.117 | 96 | 0.063 | 0.076 | TESTED | 23/26 |
| Tottenham | 107 | 0.093 | 0.096 | 114 | 0.070 | 0.080 | TESTED | —/— |


## Đọc kết quả — 5 điểm đáng chú ý nhất

1. Tấn công tệ nhất: Nottingham 0.044 bàn/sút (sút 137 lần, ghi
   6), rồi Sunderland 0.063, MU 0.065. MU không thiếu sút (155,
   nhiều nhất giải) mà thiếu sút tốt: xG/sút 0.085, thấp thứ hai
   toàn bảng (chỉ cao hơn Tottenham 0.077); SoT% 25.8%, thấp thứ
   hai bảng (chỉ cao hơn Nottingham 21.9%).
2. Phòng ngự tệ nhất theo exposure: Bournemouth thủng 0.155 mỗi
   sút phải đối mặt (13 bàn từ chỉ 84 sút), Chelsea và MU cùng
   0.149. Sau shrinkage cả ba vẫn đứng cuối — thủ tệ thật, không
   phải do bị sút nhiều. Ngược lại Leeds thủng chỉ 0.053 mỗi sút
   (6 bàn từ 114 sút) — thủ tốt nhất bảng này.
3. Chuyển hoá tốt nhất: Man City 0.171 bàn/sút, Brighton 0.162
   (nhưng Brighton có 3 bàn phản lưới trong 23 bàn — OGdiff cao
   nhất, nên G/SoT 0.535 của Brighton phải đọc kèm cột này),
   Chelsea 0.159.
4. xGDiff: Arsenal +8.02 và City +7.21 dẫn đầu; Crystal Palace
   −7.33 và Ipswich −6.07 cuối bảng. Forest là trường hợp lạ:
   xGDiff +4.17 (tạo cơ hội tốt thứ 5) nhưng chỉ ghi 6 bàn,
   G−xG −7.79 tệ nhất giải — vấn đề của Forest là dứt điểm,
   không phải tạo cơ hội.
5. MU trong pipeline: G/Sh 0.065, xG/shot 0.085, G−xG −3.23,
   GA−xGA +3.43, thủ/sút 0.149 (shrunk 0.132), công/sút 0.065
   (shrunk 0.074). Cả hai đầu đều tệ sau khi đã chuẩn hoá theo
   exposure — kết luận này không phụ thuộc vào việc chọn định
   nghĩa bàn thắng nào (xem ghi chú dưới).

## Ghi chú định nghĩa — để QC và người đọc sau khỏi lẫn

- Defensive rate ở đây dùng GA chính thức nên khác file 45 (dùng
  FBref scorer goals conceded): MU 0.149 thay vì 0.138, Newcastle
  0.101 thay vì 0.086, City 0.102 thay vì 0.091. Thứ tự trong mẫu
  6 đội chung của hai file không đổi.
- Ba đội thủ tệ nhất theo bảng này là Bournemouth, Chelsea, MU
  (0.155, 0.149, 0.149) — đây là nhận định riêng của file 46, vì
  file 45 chỉ có mẫu 6 đội và không hề có Chelsea hay Bournemouth.
- Big chances trống ở đa số đội: chỉ có một phần từ MrFixitsTips.
- xPts OddAlerts (MU 12.28) khác xPts TACTIX (MU 10.4) do khác
  phương pháp tính từ cùng xG — chỉ làm tham chiếu, không đưa
  vào advanced, không trộn hai nguồn xPts.
- Cầu nối xG với file 43/44: file này dùng xG mô hình Understat
  duy nhất (City 16.05, xGDiff +7.21), còn file 43/44 dùng balanced
  mean nhiều mô hình (City 16.58, xGDiff +6.94). Cả hai đều đúng
  theo định nghĩa riêng; so sánh chéo hai file phải trừ đi phần
  chênh do đổi mô hình.
- Làm tròn: các số trong bảng là output trực tiếp của pipeline
  (JS toFixed); 3 ô xG/90 (Brentford 1.81, Palace 1.25, Leeds 1.29)
  lệch 0.01 so với làm tròn half-up thập phân do float nhị phân
  (1.815 lưu thành ~1.814999…), không đổi thứ tự hay kết luận.
