# Ma trận lan tỏa — stats → metrics → advanced metrics

Ngày: 2026-10-30. Code: `player-database/propagate.ts` + demo
`player-database/propagate-demo.ts` (chạy thật, output copy từ
terminal). Nối tiếp file 43: giá trị loadbalancer là đầu vào của
ma trận này.

## Luồng 3 tầng

Tầng 0 — Stats (đã qua loadbalancer, file 43): goals, shots, SoT,
xG, GA, xGA, big chances created/conceded, games. Mỗi stats là
trung bình của các nguồn cùng phạm vi, kèm min/max/range.

Tầng 1 — Metrics (tỉ lệ trực tiếp): shots/90, goals/90, xG/90,
SoT%.

Tầng 2 — Advanced metrics (tỉ lệ của tỉ lệ, hiệu số, chênh lệch):
G/Sh, G/SoT, xG/shot, G−xG, GA−xGA, xGDiff (xG−xGA), bigDiff.
Advanced không có công thức riêng ngoài các tầng dưới — đúng
luật atomic file 33: mọi số đều là aggregation hoặc product của
atomic/base, không metric nào được bịa công thức riêng.

## Ma trận fan-out — base nào lan tỏa tới advanced nào

| Base | Lan tỏa tới |
|---|---|
| goals | G/Sh, G/SoT, goals/90, G−xG |
| shots | G/Sh, SoT%, xG/shot, shots/90 |
| SoT | SoT%, G/SoT |
| xG | xG/shot, G−xG, xGDiff, xG/90 |
| GA | GA−xGA |
| xGA | GA−xGA, xGDiff |
| bigCreated | bigDiff |
| bigConceded | bigDiff |
| games | shots/90, goals/90, xG/90 |

Đọc ngược lại cũng là ma trận: mỗi advanced có danh sách base
đầu vào của nó. Ví dụ xGDiff phụ thuộc đúng 2 base (xG, xGA);
G/Sh phụ thuộc đúng 2 base (goals, shots). Đổi một base không
nằm trong danh sách thì advanced đó đứng yên — ma trận có chọn
lọc, không phải đổi gì cũng rung cả bảng.

## Demo chạy thật — Man City 2026/27, 8 vòng

Base loadbalancer City: goals 20, shots 117, SoT 44, xG 16.58
(trung bình 16.05/16.7/16.99), GA 8.5 (trung bình 9/8, flag số
đếm), xGA 9.64 (trung bình 8.84/10.44), bigCreated 30,
bigConceded 21, games 8.

Advanced BASE: G/Sh 0.171, SoT% 37.6, G/SoT 0.455, xG/shot 0.142,
G−xG +3.42, GA−xGA −1.14, xGDiff +6.94, bigDiff +9, shots/90
14.63, goals/90 2.50, xG/90 2.07.

LAN TỎA — chỉ đổi MỘT nguồn: Opta xG 16.7 → 17.7 (+1.0).
- Balanced xG: 16.58 → 16.91 (+0.33, vì chia cho 3 nguồn).
- Đổi theo: xG/shot 0.142 → 0.145, G−xG +3.42 → +3.09,
  xGDiff +6.94 → +7.27, xG/90 2.07 → 2.11.
- Đứng yên: G/Sh, SoT%, G/SoT, GA−xGA, bigDiff, shots/90,
  goals/90 — vì không phụ thuộc xG.

Đó chính là "lan tỏa như matrix": một ô nguồn đổi → một hàng
mean đổi → một cột advanced đổi theo đúng các ô có liên hệ,
các ô còn lại đứng yên, và mức độ lan tỏa bị chia nhỏ theo số
nguồn (1.0 ở nguồn → 0.33 ở mean → 0.003 ở xG/shot).

## Áp dụng cho cầu thủ — cùng một hình matrix

Matrix trên là cấp đội. Cấp cầu thủ dùng đúng hình này, chỉ đổi
hàng/cột: base = thuộc tính FM + số đếm mùa (passes, shots, key
passes, minutes) → metrics = /90, tỉ lệ (passAcc, progShare) →
advanced = GC/90, G−xG cầu thủ, suitability, current ability
(file 29/30/31/33). Tầng trạng thái động (energy, form) là một
cột nhân chung: đổi energy thì cả cột current ability lẫn
evalPass/evalShot cùng đổi (đã demo ở file 42).

## Cảnh báo khi đọc matrix

- Đừng đọc một advanced lẻ: G−xG tệ đi có thể do bàn giảm HOẶC
  xG tăng — matrix cho biết là do ô nào (file 42, patch-E).
- Đừng average advanced của các nguồn khác nhau: average ở tầng
  stats rồi mới tính advanced, không average ngược từ advanced
  lên (vì tỉ lệ không tuyến tính: mean của các G/Sh ≠ G/Sh của
  mean).
- Số đếm lệch (GA City 9 vs 8) lan tỏa vào GA−xGA: dùng GA chính
  thức 9 thì GA−xGA = −0.64, dùng balanced 8.5 thì −1.14. Ghi rõ
  đang dùng bản nào trong mọi bảng advanced.
