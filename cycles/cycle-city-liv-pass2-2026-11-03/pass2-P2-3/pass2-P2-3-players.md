☐ Not done — hạng mục pass 2, chưa qua LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.

# P2-3 — Players / roles visible (pass 2, City–Liverpool, rest defence)

- Luật: số áo không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên. Số áo chỉ được dùng trong đúng frame/moment đọc được nó — CẤM dùng số áo làm khóa nối sang moment khác (quy tắc W4 "2x" giữ nguyên). Không gán tên từ khuôn mặt ở 360p, không gán tên từ tên sau lưng đọc chưa chắc.
- Mọi card đều ghi rõ frame nguồn + live/cutaway/ăn mừng. Card ăn mừng/cutaway KHÔNG phải bằng chứng live action.
- Nguồn frame: `pass2-P2-3/frames/` (1fps, 7 cửa sổ) + 7 sheet tổng hợp. Mốc = thời gian video.

## Liverpool (áo đỏ)

- **GK Liverpool (áo vàng) — số áo: 25 ở frame góc sau cầu môn, BLANK ở frame live rộng.** Góc sau cầu môn f2263 (cửa sổ bàn 1): lưng áo đọc được "25", đứng gần cột cầu môn trong lúc setup bóng chết. Live rộng f2280/f2282/f2802/f2805/f3150/f3584/f4026/f4030: GK áo vàng trong cầu môn Liverpool, số áo không đọc được ở 360p. Ghi là cùng role GK Liverpool (một GK một đội một trận); claim số 25 chỉ dựa vào frame góc sau cầu môn, không dựa vào frame live rộng. Không gán tên. Tư thế: đứng/set ở f4026, nằm sát vạch cầu môn ở f4028, đứng lại ở f4030 (chuỗi tư thế, chưa gọi là dive/save — xem report §3.3).
- **Liverpool #6 (áo đỏ, lưng áo "6") — cận cảnh ném biên, f2776–f2789 (cửa sổ bàn 2).** Cầm bóng, giơ bóng lên đầu làm động tác ném biên (nhiều cell sheet nhất quán đọc được "6"). Tên sau lưng không đọc chắc ở 360p → không gán tên. Chỉ ghi restart ném biên; chuỗi sau ném biên ở mức chuyền = BLANK.
- **Liverpool #38 (áo đỏ, lưng áo "38") — phản ứng f1388 (cửa sổ peak1380) + duel cận ở sheet f1398–f1405.** f1388: hai tay ôm đầu (behaviour — chỉ ghi phản ứng, không suy nguyên nhân). Tên sau lưng chưa đọc chắc ở 360p → không gán tên (dù chữ sau lưng có thể gợi một cái tên, file này không đọc tên từ frame 360p). KHÔNG gán #38 là người nhận thẻ vàng f1389 (người nhận ngoài frame = UNKNOWN).
- **Các cầu thủ Liverpool còn lại trong frame rộng — role theo vị trí tương đối, số áo không đọc được.** Ghi chung: goal-side ở các lát cắt final-third (f2280/f2282: ~8; f2802: ~6; f2805: ~7; f3150: ~7; f3584: ~5–6; f4026/f4030: ~4–5), dàn đều giữa sân (f2795: ~6; f3570: ~5), advanced ở final-third City (f1376/f1378: ~4–5). Không đếm số cầu thủ chính xác tuyệt đối từ frame rộng 360p (người ngoài frame + người trùng nhau giữa các frame không phân biệt được) — các số trong report đều kèm ±1 hoặc ~.

## Man City (áo xanh nhạt)

- **City #42 (áo xanh nhạt) — ĂN MỪNG ONLY, f3153 (cửa sổ bàn 3).** Quần đọc được "42" ở frame ăn mừng sau bàn 3. Khớp HIGH-theo-ăn-mừng của vòng 04, vẫn CHƯA frame-proven ở mức người sút (tiếp xúc sút không phân giải được trong cửa sổ này). Không gán tên trong file này (tên SEMENYO theo vòng 04 vẫn ở mức đọc tên sau lưng ở 360p, chưa xác nhận chính thức — giữ nguyên trạng thái chờ ba ở CLOSING §4.1).
- **City #9 (áo xanh nhạt, lưng áo "9") — ĂN MỪNG ONLY, sheet cửa sổ bàn 1 (f2285+).** Lưng áo "9" đọc được ở cell sheet ăn mừng bàn 1; tên Haaland đã xác lập từ vòng 02/03 + P2-2 (celebration focus) — dùng lại xác lập cũ, không phải đọc mới trong P2-3. Không có action live nào của #9 trong 7 cửa sổ này (các frame cận cảnh cầu thủ tóc vàng ở f2256/f2285 không đọc được số áo → không gộp thành #9).
- **City GK (áo xanh lá) — live rộng + góc sau cầu môn, số áo không đọc được.** Trong cầu môn City ở f1376/f1378 (final-third Liverpool); đứng gần cầu môn ở góc sau cầu môn f4012 (cửa sổ peak4030, số sau lưng không đọc chắc). Chỉ ghi role + màu áo; không gán tên.
- **Cầu thủ City cầm bóng ở tình huống bóng chết f2256 (cửa sổ bàn 1) — số áo không đọc được.** Áo xanh nhạt, tóc vàng buộc đuôi ngựa, ôm bóng, trọng tài đứng cạnh. Role: người giữ bóng ở restart. Không gộp với #9 (số áo không đọc được ở frame này) dù cùng kiểu tóc — quy tắc không nối identity qua kiểu tóc.
- **Cầu thủ City nằm sân f2180 (cửa sổ peak2180) — số áo không đọc được.** Áo xanh nhạt, nằm ở giữa frame final-third trong lúc City tấn công. Nguyên nhân UNKNOWN (không ghi phạm lỗi/chấn thương/diving). Không gán tên.
- **Cầu thủ City bị trọng tài ra hiệu f2187 (cửa sổ peak2180) — số áo không đọc được.** Áo xanh nhạt, đứng đối diện trọng tài đang giơ tay ra hiệu. Có thẻ hay không = chưa quan sát (không thấy thẻ trong frame này). Không gán tên.
- **Các cầu thủ City còn lại trong frame rộng — role theo vị trí tương đối, số áo không đọc được.** Ghi chung: advanced ở final-third Liverpool (f2280: 6 ± 1; f2282: 5–6; f2802: ~5; f2805: ~3; f3150: ~5; f3584: 4–5; f2180: ~7; f4026/f4030: ~5), dàn đều giữa sân (f2795: 5; f3570: 5), goal-side ở final-third City (f1376: ~6 visible, trong đó ~3 giữa bóng và cầu môn; f1378: ~5–6 visible, ~3–4 giữa bóng và cầu môn). Không thấy pressing swarm (nhiều presser cùng lao vào vùng bóng) trong bất kỳ frame rộng nào — chỉ ghi absence ở mức frame, không ghi "City không press" thành luật.

## Vai trò khác (không phải cầu thủ)

- **Trọng tài — giơ thẻ vàng f1389 (cửa sổ peak1380), ra hiệu f2187 (cửa sổ peak2180), đứng cạnh người cầm bóng f2256.** Thẻ vàng ở f1389 là fact (thẻ vàng giơ cao, rõ trong frame cận); người nhận thẻ = UNKNOWN (ngoài frame). Không gán tên trọng tài.
- **Người ngồi box f3125–f3141 (cửa sổ bàn 3) — cutaway, không gán tên.** Người đàn ông áo khoác, phụ nữ áo sọc, ghế xanh logo City, 17 frame liên tiếp. Loại khỏi live state.
- **Cận mặt cầu thủ Liverpool đầu cửa sổ peak4030 (f4000–f4010, f4019–f4023) — cutaway, không gán tên, không đọc được số áo.** Loại khỏi live state (dù khuôn mặt có thể gợi tên, file này KHÔNG gán tên từ khuôn mặt ở 360p).
- **Cận mặt/cận cảnh cầu thủ City cửa sổ bàn 1 (f2266–f2278) — cutaway, không gán tên, không đọc được số áo.** Loại khỏi live state.
