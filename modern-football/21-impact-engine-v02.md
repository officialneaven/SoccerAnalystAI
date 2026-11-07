# Engine v0.2 — mọi thông số ảnh hưởng tới mọi sự kiện

Ngày: 2026-10-29, theo câu ba nhắc: "mọi thông số nó đều ảnh
hưởng đến mọi sự kiện". Đây chính là nguyên tắc đã ghi ở file
08-impact-matrix.md, và v0.1 đã vi phạm nó.

## v0.1 sai ở đâu (nhận lỗi)

- Sút chỉ dùng: khoảng cách + góc + áp lực (khoảng cách) + finishing.
- Chuyền chỉ dùng: passing + vision + áp lực (khoảng cách).
- Di chuyển chỉ dùng: pace.
- Không có: thủ môn đối phương, tackling của hậu vệ, thể lực
  giảm dần, chuỗi sự kiện trước đó, vị trí đồng đội không chạm bóng.
- Hậu quả demo: MU 167 – 167 Arsenal trong 180 s, vì cầu thủ giữ
  bóng rê thẳng tới khung thành và sút mỗi 0.5 s với xác suất tới
  0.95. Đó không phải là sim, đó là công thức đơn lẻ chạy lặp.

## v0.2 thay đổi gì

Mọi sự kiện giờ là tích của nhiều yếu tố, và các yếu tố được ghi
vào `detail` của event để đối chiếu được:

- Di chuyển: pace × thể lực (energy). Energy giảm theo quãng đường
  đã chạy, stamina cao thì giảm chậm hơn. Energy factor =
  0.7 + 0.3 × energy/100.
- Tranh bóng (event mới `tackle`, mỗi 30 tick, hậu vệ trong 4 m):
  tackling × work rate của hậu vệ × (1.2 − decisions/20 của người
  giữ bóng) × energy của hậu vệ. Thành công thì đổi quyền kiểm soát.
- Sút: shot_quality_est (khoảng cách, góc, áp lực) × finishing ×
  energy × chain × GK factor. Áp lực giờ gồm cả khoảng cách tới
  hậu vệ gần nhất VÀ tackling của hậu vệ đó. GK factor dùng CA
  của thủ môn đối phương làm proxy, ghi rõ là proxy, không phải
  thuộc tính thủ môn thật (handling/reflexes chưa có trong fixture).
- Chuyền: passing × vision × decisions × energy × chain − khoảng
  cách chuyền − áp lực lên người nhận (khoảng cách + tackling của
  hậu vệ gần người nhận nhất).
- Chain: hành động thành công trong cùng đợt kiểm soát bóng tăng
  1.15 cho hành động tiếp theo, hết hiệu lực sau 90 tick (3 s)
  không có thành công mới, và reset khi đổi quyền kiểm soát hoặc
  giao bóng lại. Đây là dạng đơn giản nhất của "tác động lan truyền
  theo thời gian" trong file 08, chưa phải ma trận đầy đủ.

## Phân biệt rõ: trọng số engine ≠ ô impact

- Trọng số trong code v0.2 là PROVISIONAL, dùng để sim chạy được.
- Ô impact trong file 08 (0.00–1.00, theo ngữ cảnh zone/phase/
  đối thủ/tỉ số/thời gian) vẫn là UNKNOWN cho tới khi đo bằng
  ablation: cùng seed, cùng tactic, chỉ tắt/giảm một yếu tố, đo
  sự kiện thay đổi bao nhiêu, kèm sample count và variance.
- Không được lấy trọng số provisional trong code ra ghi thành ô
  impact, và không được ghi 0.00 cho ô chưa đo.

## Kết quả demo v0.2 (180 s, MU XI vs Arsenal XI, fixture FM84)

| Seed | Tỉ số | Sút MU/ARS | Chuyền MU/ARS | Tackle |
|---|---|---|---|---|
| 42 | 3–4 | 8/8 | 5/4 | 25 |
| 1 | 4–5 | 9/12 | 2/7 | 39 |
| 2 | 5–5 | 11/10 | 3/3 | 35 |
| 3 | 2–3 | 9/10 | 4/9 | 24 |
| 4 | 5–3 | 14/11 | 3/3 | 26 |

Test: 6/6 pass, gồm cùng seed cho trace giống hệt, replay seek
khớp snapshot, analytics khớp event log.
Thành thật: tỉ số 2–5 bàn mỗi đội trong 180 s bóng đá vẫn còn
cao so với bóng đá thật. v0.2 chỉ sửa được cấu trúc (nhiều yếu
tố, có tranh bóng, có thể lực, có chain), chưa calibrate được
tần suất sút / thời lượng đợt kiểm soát / tỉ lệ bàn thắng theo
phút. Calibration đó là bước tiếp theo, đo bằng ablation và so
với dữ liệu thật, không phải chỉnh số cho tới khi tỉ số "trông
đẹp".

## Liên hệ với đính chính mùa giải (file 20)

Cùng một nguyên tắc, áp cho dữ liệu:
- Sự kiện (bàn, kiến tạo) phải gán cho CLB thực tế thi đấu trong
  mùa đó, không gán theo CLB hiện tại.
- Thông số (CA, passing, vision, finishing...) thì mang theo cầu
  thủ sang CLB mới và ảnh hưởng tới sự kiện tương lai ở CLB mới.
- Nhầm hai thứ này với nhau là lỗi đã xảy ra ở file 19.
