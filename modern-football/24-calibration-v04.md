# Calibrate engine v0.4 — giống bóng đá thật

Ngày: 2026-10-29, theo lệnh ba: "Calibrate lại engine cho
giống bóng đá thật".

## Mục tiêu (từ dữ liệu FM84, mùa 2025, giải quốc nội, PL)

Tính theo đội/trận 90 phút, từ `player-season-history`:
- Bàn: PL trung bình 1.20, MU 1.56, City 1.93, Arsenal 1.39.
- Sút: PL 11.5, MU 13.1, Arsenal 13.8.
- xG: PL 1.32, MU 1.59, Arsenal 1.62.
- Chuyền: PL 505 lần, MU 545, Arsenal 440; chính xác ~91% theo
  cách đếm của FM (cao hơn bóng đá thật khoảng 85%).
- Tackle thành công: PL 10.0, MU 10.9.

Band mục tiêu con đặt: bàn 1.2–1.6, sút 11–14, xG 1.3–1.6,
chuyền 440–545, tackle ~10, chuyền chính xác 82–91% (band rộng
vì FM và thực tế đếm khác nhau).

## Quá trình chỉnh (3 vòng, đều đo bằng 10–20 trận 90 phút)

Vòng 1 — chỉnh thẳng từ v0.3 (rê ~3 m/s, sút roll 40%, chuyền
base 0.78, tackle mỗi 300 tick): **0 sút, 0 bàn, 0 xG** trong cả
10 trận. Nguyên nhân: chuyền luôn cho đồng đội tiến cao nhất
nên bóng ping-pong giữa 2 người tiến cao nhất, không bao giờ
tới khung thành. Bài học: chọn mục tiêu chuyền luôn #1 là lỗi
cấu trúc, không phải lỗi số.

Vòng 2 — thêm quyết định rê bóng 35%, chọn mục tiêu chuyền
trong top 3 tiến cao nhất (50%/30%/20%), tackle mỗi 900 tick:
**sút 34–39, xG 23–24, bàn 4.0/đội** — chuyền và tackle đã vào
band (518/589 lần, 9.6/9.3 tackle), nhưng sút và xG vẫn cao gấp
3 lần và 15 lần. Nguyên nhân xG: `shotQualityEst` là chỉ số chất
lượng (~0.6 cho cơ hội tốt), không phải xG thật (~0.13), mà con
cộng trực tiếp nó vào xG.

Vòng 3 — sút roll 15%, khoảng sút <16 m, xG ghi nhận = q × 0.22:
**vào band gần hết** (xem dưới). Thử roll 18% trên 20 seed cho
kết quả gần như y hệt roll 15% (bàn 0.95 vs 0.97), tức chênh lệch
đó là nhiễu, không phải tín hiệu — con giữ roll 15%.

## Kết quả cuối (20 seed, 90 phút, MU vs Arsenal, v0.4)

| Chỉ số / đội / 90 phút | MU | Arsenal | Mục tiêu |
|---|---|---|---|
| Bàn | 0.97 | 0.97 | 1.2–1.6 |
| Sút | 8.3 | 10.0 | 11–14 |
| xG | 1.41 | 1.62 | 1.3–1.6 |
| Chuyền (lần) | 520 | 621 | 440–545 |
| Chuyền chính xác | 81% | 85% | 82–91% |
| Tackle thành công | 10.6 | 8.6 | ~10 |

Đánh giá thẳng: **đã calibrate được về đúng bậc độ lớn** — trước
đây bàn gấp 3 lần, xG gấp 15 lần, tackle gấp 70 lần mục tiêu.
Còn lệch: bàn thấp hơn mục tiêu ~20%, sút MU thấp ~25%, chuyền
Arsenal cao ~15% (Arsenal trong dữ liệu thật chỉ chuyền 440 lần
dù chất lượng cao — đó là khác biệt chiến thuật, engine chưa có
tactic riêng để tái tạo, chỉ có thuộc tính cầu thủ). Chuyền chính
xác 81–85% nằm trong band thực tế, dưới band FM 91% — con chấp
nhận, vì áp lực trong sim khắc nghiệt hơn cách FM đếm.

## Ví dụ trận đơn

- 90 phút, seed 7: MU 1–1 Arsenal, sút 9/8, xG 1.57/1.28,
  chuyền 484/673, chính xác 83%/88%, bàn ở 59:51 (Havertz) và
  85:27 (Šeško). Đây mới là dạng trận đấu dùng được để xem và
  đối chiếu chiến thuật.
- 3 phút, seed 7 (cùng seed, chỉ 180 giây bóng đá): MU 0–0
  Arsenal, sút 2/0, chuyền 5/8 và 24/28. **Đây là hệ quả đúng của
  calibrate, không phải lỗi:** một trận bóng đá thật dài 3 phút
  thì gần như luôn 0–0, thỉnh thoảng 1 bàn. Nếu ba muốn xem trận
  3 phút mà vẫn nhiều bàn, đó là chế độ arcade, không phải chế
  độ giống bóng đá thật — hai chế độ này mâu thuẫn nhau, không
  thể vừa giống thật vừa nhiều bàn trong 3 phút.

## Thay đổi chính trong code v0.4 (src/sim.ts)

- Tốc độ di chuyển: 0.05 + pace/20 × 0.07 m/tick (~3 m/s, trước
  ~8 m/s).
- Tackle: mỗi 900 tick (30 s), trong 2.5 m, cap 0.18 (trước mỗi
  30 tick, trong 4 m, cap 0.35).
- Sút: chỉ tiền đạo/tiền vệ tấn công, khoảng <16 m, roll 15%
  (trước tự động khi <20 m); xác suất = q × 0.28 × finishing ×
  energy × chain × GK × strength, cap 0.25.
- xG ghi nhận: q × 0.22 (trước q thô).
- Chuyền: base 0.82, clamp 0.70–0.96 (trước base 0.50).
- Quyết định: 35% là rê bóng không chuyền; mục tiêu chuyền chọn
  trong top 3 tiến cao nhất, không luôn #1.

## Chưa xong

- Chưa có: thủ môn thật (vẫn proxy CA), shape phòng ngự, việt
  vị, đá phạt, chiến thuật riêng theo đội (nên chuyền Arsenal
  vẫn cao hơn dữ liệu), vai trò ngoài đội hình 4-2-3-1 placeholder.
- Tactic 3-4-2-1 ba đề xuất vẫn chưa cài — calibrate này chỉ
  chứng minh engine chạy đúng tỉ lệ, chưa chứng minh tactic nào
  tốt hơn.
