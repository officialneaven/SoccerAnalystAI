# Cầu thủ — P2-2: Liverpool BUILD-UP sau khi thủng lưới

- ☐ Not done — file players của P2-2 chỉ, chưa qua LAP-10X, chưa qua QC độc lập, không ghi green_bug_free.
- Quy tắc: chỉ ghi role + vị trí + hành động nhìn thấy trong frame. Số áo chỉ ghi khi đọc được chắc; không đọc được thì ghi "số áo không đọc được", KHÔNG đoán tên. Người chỉ thấy ở cutaway (ăn mừng cận cảnh, bench, cận cảnh mặt) KHÔNG có thẻ live — ghi riêng ở cuối file, loại ra khỏi dữ liệu trận đấu.
- Mốc frame: g1 = t2320–2449 (sau bàn 1), g2 = t2830–2959 (sau bàn 2), g3 = t3180–3309 (sau bàn 3). Bàn 4 dùng lại vòng 01, không lập thẻ mới (xem ghi chú cuối).

## Sau bàn 1 (g1)

- **LIV-KICKOFF-1 — Cầu thủ Liverpool ở điểm giữa sân, kickoff.** Role: tiền vệ / tiền đạo đá kickoff (không phân biệt được ở frame đội hình). Vị trí: vòng tròn giữa sân, g1_0034–0036 (2353–2355). Hành động: đứng ở đội hình kickoff, sau đó Liverpool triển khai. Số áo: không đọc được. Ghi chú: khoảnh khắc bóng lăn khỏi điểm giữa sân không bắt được từng giây.
- **LIV-BUILD-1 — Nhóm cầu thủ Liverpool triển khai ở sân nhà / giữa sân.** Role: hậu vệ + tiền vệ triển khai (nhiều người, không tách cá nhân ở frame rộng). Vị trí: nửa sân Liverpool → giữa sân → vùng cầu môn City, g1_0034–0070 (2353–2389). Hành động: dàn rộng, đưa vùng bóng lên tới vùng cầu môn City ở 2364–2374, rồi recycle về giữa sân ở 2379–2389. Số áo: không đọc được ở frame rộng.
- **LIV-CARRIER-1 — Carrier đỏ tóc vàng, lát cận 1v1.** Role: cầu thủ mang bóng (tiền vệ / tiền đạo, không phân biệt được ở frame cận). Vị trí: giữa sân, g1_0080 (2399). Hành động: mang bóng, bóng ở chân, thân che bóng trước hậu vệ xanh nhạt tư thế thấp ở phía trái, chưa có tắc bóng trước mặt trong frame. Số áo: không đọc được. Ghi chú QUAN TRỌNG: ngoại hình (tóc vàng) giống mô tả carrier W4 ở cycle 8h, nhưng tính liên tục giữa hai pha KHÔNG chứng minh được — KHÔNG gộp thẻ này với carrier W4, không ghi đây là cùng một cầu thủ, không dùng số 2x của W4 cho thẻ này.
- **CITY-BLOCK-1 — Nhóm cầu thủ City goal-side.** Role: hậu vệ + tiền vệ phòng ngự (nhiều người). Vị trí: goal-side, quanh vùng cầu môn City ở 2364–2374, rồi giữa sân ở 2379–2449. Hành động: giữ vị trí goal-side, không lao lên tắc bóng đo chắc, không episode press tập thể. Số áo: không đọc được ở frame rộng.
- **CITY-GK-1 — Thủ môn City.** Role: thủ môn. Vị trí: trong cầu môn City, g1_0045–0055 (2364–2374). Hành động: đứng trong cầu môn khi Liverpool probing; không có pha cứu thua nào trong cửa sổ. Kit: áo xanh lá (phân biệt với GK Liverpool áo vàng). Số áo: không đọc được.
- **CITY-DEF-1 — Hậu vệ City ở lát cận 2399.** Role: hậu vệ áp sát carrier. Vị trí: phía trái carrier đỏ tóc vàng, g1_0080 (2399). Hành động: tư thế thấp, áp sát từ phía bên, chưa tắc bóng trước mặt trong frame. Số áo: không đọc được. Ghi chú: không gộp với City #45 ở W4 — không có bằng chứng quần/lưng áo 45 trong frame này.

## Sau bàn 2 (g2)

- **LIV-BUILD-2 — Nhóm cầu thủ Liverpool triển khai.** Role: hậu vệ + tiền vệ triển khai. Vị trí: nửa sân Liverpool (2839–2844) → giữa sân (2854) → nửa sân Liverpool lần 2 (2894) → giữa sân (2904) → nửa sân City (2914) → giữa sân (2924–2954). Hành động: dàn rộng, đưa vùng bóng lên nửa sân City ở 2914 rồi recycle về giữa sân; không vào vòng cấm City trong cửa sổ. Số áo: không đọc được ở frame rộng. Ghi chú: hai lát sân nhà (2839–2854 và 2894–2904) ghi tách — không xác nhận được là cùng một đợt hay hai đợt (live bị ngắt bởi replay/cutaway ở 2864–2884).
- **CITY-BLOCK-2 — Nhóm cầu thủ City goal-side.** Role: hậu vệ + tiền vệ phòng ngự. Vị trí: goal-side trong mọi frame wide của g2. Hành động: giữ vị trí, không episode press tập thể nào đo được. Số áo: không đọc được.
- **LIV-GK-2 — Thủ môn Liverpool.** Role: thủ môn. Vị trí: trong cầu môn Liverpool (góc phải-trên frame), g2_0010–0015 (2839–2844) và g2_0065 (2894). Hành động: đứng trong cầu môn khi Liverpool triển khai ở sân nhà; không có frame nào cho thấy GK cầm bóng phân phối trong đoạn này. Kit: áo vàng. Số áo: không đọc được.

## Sau bàn 3 (g3)

- **LIV-BUILD-3 — Nhóm cầu thủ Liverpool triển khai.** Role: hậu vệ + tiền vệ triển khai. Vị trí: nửa sân Liverpool (3224–3234) → giữa sân (3244–3264) → vùng cầu môn City (3274–3304). Hành động: dàn rộng, đưa vùng bóng lên tới vùng cầu môn City và ở lại đó tới cuối cửa sổ đọc được (3304); không có cú sút nào quan sát được. Số áo: không đọc được ở frame rộng.
- **CITY-BLOCK-3 — Nhóm cầu thủ City goal-side / box defence.** Role: hậu vệ + tiền vệ phòng ngự. Vị trí: goal-side, quanh vùng cấm City ở 3274–3304. Hành động: giữ vị trí goal-side, không lao lên tắc bóng đo chắc trong các frame vùng cấm. Số áo: không đọc được.
- **CITY-GK-3 — Thủ môn City.** Role: thủ môn. Vị trí: trong cầu môn City, g3_0095–0125 (3274–3304). Hành động: đứng trong cầu môn khi Liverpool probing; không có pha cứu thua nào trong cửa sổ. Kit: áo xanh lá. Số áo: không đọc được.
- **LIV-GK-3 — Thủ môn Liverpool.** Role: thủ môn. Vị trí: trong cầu môn Liverpool (góc trái-trên frame), g3_0045–0055 (3224–3234). Hành động: đứng trong cầu môn khi Liverpool triển khai ở sân nhà; không có frame nào cho thấy GK cầm bóng phân phối trong đoạn này. Kit: áo vàng. Số áo: không đọc được.

## Sau bàn 4 — dùng lại vòng 01, không lập thẻ mới

- Các thẻ live của đợt sau bàn 4 đã có trong `../../cycle-city-liv-8h-2026-11-03/tactics/tactics-vong-01-players.md` (Liverpool cầm bóng giữa sân 3676–3720, City goal-side, không presser trong 5m). File này không sao chép lại các thẻ đó, không sửa file vòng 01.

## Chỉ thấy ở cutaway — LOẠI RA khỏi dữ liệu live

- Cầu thủ City ôm nhau ăn mừng sau bàn 1 (g1_0001–0029), sau bàn 2 (g2_0001–0005), sau bàn 3 (g3_0001–0024): không lập thẻ live, không dùng để suy state/shape.
- Bench cutaway: g1_0030, g1_0033 (2352), g2_0045 (2874), g3_0075 (3254): người trên bench không phải dữ liệu trận đấu.
- Cận cảnh mặt cầu thủ đỏ ở g3_0040 (3219): reaction, loại ra; không gán tên, không gán hành động live.
- Cận cảnh lưng áo City số 9 ở g2_0105 (2934) và cận cảnh cầu thủ City ở g2_0055 (2884): cutaway, loại ra; số 9 ở đây chỉ xác nhận ở mức "cầu thủ City mặc áo 9 xuất hiện ở cutaway", không phải bằng chứng cho một pha live nào trong P2-2.
- Replay: g2_0035 (2864, bóng bay về cầu môn), g3_0025 (3204) và g3_0035 (3214, bóng cận cảnh trước cầu môn): là replay bàn thắng, không phải live — không lập thẻ live từ replay.
