# Loadbalancer — mỗi metrics một bảng con, nhiều nguồn lấy trung bình

Ngày: 2026-10-30. Code: `player-database/loadbalancer.ts` +
demo `player-database/loadbalancer-demo.ts` (chạy thật, output dưới
đây copy từ terminal, không gõ tay).

## Luật (ba chốt)

1. Mỗi metrics có một bảng con riêng, mỗi nguồn một dòng, ghi rõ
   nguồn + mô hình (với xG) + mùa + phạm vi + ngày lấy.
2. Stats nào có thì fill stats đó; nguồn nào không có thì để
   TRỐNG — không bao giờ fill 0, vì 0 là một giá trị, không phải
   "không có".
3. Một metrics có nhiều nguồn thì lấy TRUNG BÌNH làm giá trị
   loadbalancer. Ví dụ của ba: 64, 65, 67, 70 → 66.5.
4. Chỉ average các giá trị CÙNG phạm vi: cùng mùa, cùng số trận,
   cùng định nghĩa. Khác phạm vi thì ghi riêng, không trộn.
5. Luôn kèm độ phân tán (min, max, range) và số nguồn n, để thấy
   các nguồn đồng thuận hay lệch nhau.
6. Riêng số đếm chính xác (bàn thắng, trận đấu, điểm số): nếu các
   nguồn lệch nhau thì trung bình chỉ là "mean của các nguồn",
   không phải số liệu chính thức — phải gắn flag, không được dùng
   mean đó như thể là sự thật.

## Bảng con — số thật, PL 2026/27 sau 8 vòng

### T-XG-CITY — Man City xG (bàn kỳ vọng)

| Nguồn | Model | Giá trị | Mùa | Phạm vi | Ngày lấy |
|---|---|---|---|---|---|
| Understat | Understat xG | 16.05 | 2026/27 | PL 2026/27, 8 vòng | 2026-10-30 |
| Opta | Opta xG | 16.7 | 2026/27 | PL 2026/27, 8 vòng | 2026-10-30 |
| football-data | football-data xG | 16.99 | 2026/27 | PL 2026/27, 8 vòng | 2026-10-30 |
| **LOADBALANCER (trung bình)** | 3 nguồn | **16.58** | | | |

Độ phân tán: min 16.05, max 16.99, range 0.94.

### T-XG-BRIGHTON — Brighton xG (bàn kỳ vọng)

| Nguồn | Model | Giá trị |
|---|---|---|
| Understat | Understat xG | 16.06 |
| Opta | Opta xG | 16.2 |
| **LOADBALANCER** | 2 nguồn | **16.13** |

Độ phân tán: range 0.14 — hai mô hình đồng thuận cao.

### T-GOALS-MU — MU bàn thắng (bàn) — FLAG số đếm

| Nguồn | Giá trị |
|---|---|
| Bảng xếp hạng | 10 |
| FBref | 9 |
| **LOADBALANCER** | **9.5** |

Flag: số đếm chính xác lệch nhau — mean 9.5 chỉ là trung bình
các nguồn, không phải số liệu chính thức; nhiều khả năng lệch 1
là bàn phản lưới (xem file 41). Khi tính advanced thì ghi rõ dùng
10 (chính thức) hay 9.5 (balanced).

### T-SHOTS-MU — MU số sút (sút)

| Nguồn | Giá trị |
|---|---|
| FBref | 155 |
| TheSportsGuru | 155 |
| **LOADBALANCER** | **155** |

Range 0 — đồng thuận tuyệt đối.

### T-POINTS-ARSENAL — Arsenal điểm (điểm)

| Nguồn | Giá trị |
|---|---|
| Renderfoot | 21 |
| NBC Sports | 21 |
| Vavel | 21 |
| **LOADBALANCER** | **21** |

### EX-USER — Ví dụ của ba: một metrics 4 nguồn (điểm)

| Nguồn | Giá trị |
|---|---|
| Nguồn A | 64 |
| Nguồn B | 65 |
| Nguồn C | 67 |
| Nguồn D | 70 |
| **LOADBALANCER** | **66.5** |

(64+65+67+70)/4 = 266/4 = 66.5. Range 6.

### T-XG-MU — MU xG (chỉ 1 nguồn đúng phạm vi)

| Nguồn | Model | Giá trị |
|---|---|---|
| Understat | Understat xG | 13.23 |
| **LOADBALANCER** | 1 nguồn | **13.23** |

Ghi chú: MU xG 12.53 của rg.org là sau 7 vòng, KHÔNG average
chung với 13.23 sau 8 vòng — khác phạm vi thì ghi riêng, không
trộn. Đây là lỗi dễ mắc nhất khi làm loadbalancer: average hai
snapshot khác thời điểm thì ra số không thuộc về thời điểm nào.

## Áp dụng cho toàn bộ metrics — không chỉ 7 bảng mẫu này

Mẫu trên là 7 bảng con minh họa. Quy tắc áp cho mọi metrics trong
hệ (M01–M100 file 31, T01–T100 file 39, funnel file 40/41, atomic
file 33): mỗi metrics = một bảng con như trên, thêm nguồn mới là
thêm một dòng, giá trị loadbalancer tự tính lại. Khi một metrics
chưa có nguồn nào thì bảng vẫn tồn tại với trạng thái "chưa có
nguồn" — để trống, không bịa số, không fill 0.
