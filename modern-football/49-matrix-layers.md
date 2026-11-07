# Mạng lưới matrix nhiều layer — từ init stats tới real stats cầu thủ

Ngày: 2026-10-30. Code: `player-database/matrix-layers.ts` +
`matrix-demo.ts` (đã chạy). Cycle:
`cycles/cycle-matrix-layers-2026-10-30/CYCLE.md`.
Trạng thái: đã qua QC độc lập 2 vòng (vòng 1 FAIL vì B1 trộn quần thể + NB1–NB4 → đã sửa → vòng 2 PASS cho 5 điểm sửa). Chưa đủ LAP-10X nên chưa ghi green_bug_free.

## Kiến trúc 8 tầng

Mỗi tầng chỉ được tính từ tầng dưới, không nhảy tầng, không
công thức riêng (luật atomic file 33). Mỗi metric kèm exposure
và trạng thái đo (luật phase-conditional file 45, loadbalancer
file 43: thiếu = trống, không fill 0).

| Tầng | Nội dung | Nguồn hiện có |
|---|---|---|
| L0 INIT | Base stats: 52 thuộc tính FM, CA/PA, proficiency từng vị trí, thể lực nền (stamina, natural fitness) | FM84, `pl-players-full.json` |
| L1 REAL | Stats thật theo phase, có exposure, shrinkage về prior giải khi exposure thấp, UNTESTED khi dưới ngưỡng | FM 2025, file 45 |
| L2 BIG ADVANCED | Chuỗi nhân quả: xG→xGoT→G, xGA→GA, loadbalancer mean nhiều nguồn, xPts, luck | File 43/44/47 |
| L3 DETAILS | Chi tiết nhỏ hơn: theo phase, theo zone, theo loại hành động (key/progressive/cross/dribble/press/possession net/distance/sprints) | File 31/39/45/48 |
| L4 MICRO | Chi tiết nhỏ nhất: 5 yếu tố ba nêu (bảng dưới) | Một phần proxy, một phần BLANK |
| L5 PERFORMANCE | Chỉ số performance của cầu thủ = percentile của các metric L1–L3, tính TRÊN CÙNG quần thể với L0 (cầu thủ ≥450 phút, 401 người) — đây mới là thang so sánh chung; trộn quần thể làm delta sai lệch (QC B1) | Tính từ dữ liệu thật |
| L6 DELTA | So sánh L5 với L0: delta = percentile performance − percentile base, theo từng cặp construct | Demo dưới |
| L7 FORM | Trajectory: slope + direction (giỏi lên / kém đi / phẳng) + điểm rơi = vị trí peak của performance index làm mượt | Cần chuỗi từng trận; công thức peak chính thức chờ ba chốt; ngưỡng direction ±0.5 cũng là provisional, không phải hằng số chính thức |

## 5 yếu tố ba nêu — map vào matrix

| Yếu tố | Slot trong matrix | Định nghĩa đo | Trạng thái hiện tại |
|---|---|---|---|
| Thể lực | L0 (stamina, natural fitness) → L3 (distance/90, sprints/90) → L4 (đường cong mệt: performance phút 75+ so với 0–15) → L5 | Fatigue factor atomic 0.55+0.45×energy/100 (file 33, engine v0.7) | Proxy có; đường cong mệt cần event/sim |
| Phán đoán | L0 (decisions) → L4 (quyết định tốt / quyết định dưới áp lực) | Proxy hiện tại: (key+progressive)/possession-lost | Proxy có; đo thật cần event |
| Điểm rơi | L7 (vị trí peak của performance index làm mượt, tham số W, λ) | Peak = argmax chuỗi làm mượt; W=5, λ=0 hiện tại là provisional | CHỜ BA CHỐT công thức; không trình bày mặc định như công thức của ba |
| Bóng hai | L4 | Bóng hai thắng / bóng hai tranh chấp trong 3s sau duel, phá bóng, sút bị chặn, thủ môn đẩy ra | BLANK ở dữ liệu thật (FM chỉ có possession_won); đo được ngay trong sim |
| Ngăn chặn từ xa kém | L4 (phía thủ) | xGA từ sút >18m / sút >18m phải đối mặt + lượng sút xa phải đối mặt | BLANK ở dữ liệu tổng hợp 2026/27; proxy duy nhất là xGA/sút + SoT% phải đối mặt (file 48) |

## Demo 1 — Bruno Fernandes, FM 2025 (số thật)

L0: passing 18, vision 18, decisions 13, stamina 20, technique 18,
off_the_ball 16, CA 178. L1–L3: 3051 phút, key passes 2.89/90,
progressive 3.54/90, goal contribution 0.68/90, distance 12.68
km/90, sprints 13.04/90, possession net +6.02/90, pressures
4.93/90 (thành công 25.1%), cross acc 18.4%, G−xG +4.07,
A−xA −2.38.

L5 vs L0 → L6 delta (percentile; cả base % và perf % đều trên cùng quần thể ≥450 phút, 401 cầu thủ; percentile theo quy tắc strict <: % quần thể có giá trị < x, nên cầu thủ ở giá trị max không bao giờ đạt 100):

| Cặp construct | Base % | Perf % | Delta | Đọc |
|---|---|---|---|---|
| vision → key passes/90 | 98.8 | 97.3 | −1.5 | Khớp: đá đúng như base |
| stamina → distance/90 | 99.5 | 96.8 | −2.7 | Khớp: máy chạy đúng như base |
| off_the_ball → goal contribution/90 | 91.8 | 96.0 | +4.2 | Nhỉnh hơn base (đổi dấu so với bản trộn quần thể trước đó) |
| decisions → judgment proxy 0.68 | 36.2 | 70.5 | +34.3 | Vượt xa base (proxy) — bản trộn quần thể trước đó ghi nhầm +6.1 |
| passing → pass accuracy 90.9% | 98.5 | 56.8 | −41.7 | CẶP SAI — xem dưới |
| technique → progressive actions 4.4/90 | 98.3 | 45.6 | −52.6 | CẶP SAI — xem dưới |

**Phát hiện quan trọng của chính demo này:** hai delta âm lớn
không có nghĩa Bruno kém đi. Chúng là cặp construct lệch nhau:
pass accuracy của Bruno (chuyền mạo hiểm lên trên) không so
được với pass accuracy của trung vệ chuyền ngang an toàn, và
progressive actions của Bruno (ít rê bóng, 0.86/90) không so
được với tiền vệ cánh/hậu vệ biên. Vì vậy L6 bắt buộc mang cờ
"pair quality": cặp khớp construct mới được dùng để kết luận
giỏi lên/kém đi; cặp lệch chỉ được báo cáo kèm cảnh báo, không
được đưa vào L7. Phiên bản tiếp theo của L6 phải dùng percentile
theo nhóm vị trí (so AMC với AMC), không phải percentile toàn
giải thô.

L4 micro Bruno: fitness proxy 12.68 km/90 (base stamina 20);
judgment proxy 0.68; bóng hai BLANK; ngăn chặn từ xa không áp
dụng cho cầu thủ tấn công (ngược lại, Bruno là mối đe dọa từ
xa: 28/83 sút ngoài cấm, long_shots 15).
L7 Bruno: KHÔNG tính được — file hiện tại chỉ có 1 điểm mùa
2025, trajectory cần ≥2 điểm. Demo cách tính trên chuỗi minh
họa [50,55,62,70,66,58] — KHÔNG phải số thật của cầu thủ
nào — cho slope +2.31 (improving) và peak ở
index 5 — và chính demo này lộ ra một tính chất: peak làm mượt
(W=5) rơi vào index cuối dù đỉnh thô ở index 3. Vị trí điểm rơi
NHẠY với W và λ — đó là lý do công thức điểm rơi phải do ba
chốt, không được lấy mặc định.

## Demo 2 — MU team, 2026/27, 8 vòng (số thật)

L0: strength 85.8, rank strength-implied thứ 3 (file 22).
L1: G 10, GA 13, sút 155, sút phải đối mặt 87.
L2: G−xG −3.23, GA−xGA +3.43, xGDiff +3.66.
L3: challenge profile 10.88 sút/90, SoT% 40.2%, xGA/sút 0.110,
GA/SoT 0.371.
L4 micro MU: distantPrevention BLANK, bóng hai BLANK, fitness
BLANK, judgment BLANK — ở tầng tổng hợp đội, 4 ô này không có
số thật, chỉ có proxy xGA/sút + SoT% cho chất lượng sút phải
đối mặt.
L6 delta: rank thực 16 vs rank strength-implied 3 = −13 bậc;
điểm 7 vs xPts 12.28 = luck −5.28. Đội đang đá dưới base rất xa;
khoảng cách đó gồm may mắn (điểm so với xPts) và thực thi +
thủ (file 47) — hai đơn vị khác nhau (bậc rank và điểm) nên
không chia tỉ lệ "một nửa".
L7 form MU: BLANK — chỉ có tổng 8 vòng, không có chuỗi từng
trận; muốn tính slope và điểm rơi của MU thì cần per-match
series (OddAlerts có từng vòng, chưa kéo).

## Gap mở (không giấu)

1. Công thức điểm rơi chính thức: chờ ba.
2. Per-match series (đội và cầu thủ): chưa kéo — L7 đội và
   trajectory cầu thủ đa điểm đều bị chặn ở đây.
3. Bóng hai, ngăn chặn từ xa, phán đoán thật, đường cong mệt:
   cần event/tracking (Opta/StatsBomb) hoặc đo trong sim — sim
   đo được cả 4 ngay từ vị trí từng tick (file 48 C1–C5).
4. L6 v2: percentile theo nhóm vị trí + cặp construct khớp,
   nếu không delta sẽ đánh lừa như hai cặp sai trong demo 1.
5. Player-level pipeline 2026/27: hiện chỉ có team-level; cầu
   thủ 2026/27 chưa có dữ liệu per-90 hàng loạt.
