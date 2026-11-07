# Chiến thuật pass 2 — P2-5: Players / roles (set piece + GK)

- ☐ Not done — hạng mục chiến thuật P2-5 chỉ, chưa qua LAP-10X, chưa qua audit theo vòng, chưa qua QC độc lập, không ghi green_bug_free.
- Chỉ làm chiến thuật. KHÔNG sửa engine, KHÔNG sửa UI, KHÔNG làm thay phần thông số của chat Hệ thống.
- Luật: số áo chỉ ghi khi đọc chắc trong đúng frame / moment đó, không dùng số áo làm khóa nối sang moment khác. Số áo không đọc được thì ghi role + "số áo không đọc được", KHÔNG đoán tên. Không gán tên từ khuôn mặt ở 360p; tên sau lưng chỉ ghi khi chữ đọc được rõ trong frame, và cũng không dùng làm khóa nối sang moment khác.
- Mọi card đều ghi rõ frame nguồn + live / cutaway / ăn mừng. Card ăn mừng / cutaway KHÔNG phải bằng chứng live action.
- Nguồn frame: hệ thống P2-5 (`pass2-P2-5/frames/` 2fps + `pass2-P2-5/frames-hi/` 5fps + crop cầu môn). Đợt chiến thuật này không tách frame mới.
- Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42 SEMENYO), CHƯA frame-proven. Người sút cả 4 bàn đều CHƯA frame-proven ở mức tiếp xúc sút.

## Liverpool (áo đỏ; GK áo vàng)

- **GK Liverpool (áo vàng) — số áo: 25 CHỈ ở frame góc sau cầu môn t2263, BLANK ở các frame live rộng.** Góc sau cầu môn t2263.0–2265.5 (cửa sổ bàn 1): lưng áo đọc được "25", đứng gần cột cầu môn trong lúc setup bóng chết. Live rộng + crop cầu môn các bàn: GK áo vàng trong cầu môn Liverpool ở t2279–2284.8 (set → dive D1 → nằm → đứng dậy), t2802–2806.6 (set, không bắt được dive), t3142.5–3153.2 (set trong góc rộng, không bắt được dive), t3585–3589.0 (set trong góc rộng, không bắt được dive), t4025–4031.8 (set → dive D2 → nằm → đứng lại). Ghi là cùng role GK Liverpool (một GK một đội một trận); claim số 25 chỉ dựa vào frame góc sau cầu môn, không dựa vào frame live rộng. Không gán tên.
  - Đọc chiến thuật: vai trò GK trong cả 5 cửa sổ là "giữ cầu môn ở tư thế set, rồi dive ngang thấp ở 2 ca đo được". Không đọc được xu hướng chọn hướng, thời gian phản ứng hay khả năng cứu thua — các tham số đó cần bóng bay + tiếp xúc sút, đều BLANK.
- **Liverpool #6 (áo đỏ, lưng áo "6") — ném biên, t2775.0–2787.0 (cửa sổ bàn 2).** Cầm bóng trên đầu, giữ tư thế ≥11.5s, ném ở ≈2786.5–2787.0 (chuyển sang góc rộng). Tên sau lưng không đọc chắc ở 360p → không gán tên. Chỉ ghi restart ném biên; người nhận + chuỗi sau ném ở mức chuyền = BLANK.
  - Đọc chiến thuật: vai trò "người thực hiện restart giữ bóng có chủ đích" — nhịp ném chậm, chờ đồng đội. Không đọc được bài ném biên, không đọc được vai trò của #6 sau khi ném (chuỗi sau ném BLANK ở mức chuyền).
- **Liverpool #17 — lưng áo đọc được "JONES" + "17", t2250.0–2253.0 (cửa sổ bàn 1, cụm dừng trận).** Chỉ là người đứng trong cụm dừng trận (cận cảnh sau lưng, không có action bóng). Không dùng card này để nối sang moment khác của Liverpool #17 trong trận (không có moment khác của #17 trong 5 cửa sổ này).
  - Đọc chiến thuật: không có — card này chỉ xác nhận sự hiện diện trong cụm dừng trận, không phải vai trò chiến thuật trong pha bóng.
- **Các cầu thủ Liverpool còn lại trong frame rộng — role theo vị trí tương đối, số áo không đọc được.** Ghi chung theo hệ thống P2-5 (số kế thừa P2-3, không đếm lại ở đợt chiến thuật này): goal-side ở các lát cắt final-third (bàn 1: ~8 + GK; bàn 2: ~6–7 + GK; bàn 3: ~7 + GK; bàn 4: ~5–6 + GK; peak 4030: ~4–5 + GK); dàn đều giữa sân (bàn 2: ~6; bàn 4: ~5); dàn rộng ở góc sau lưng người ném biên bàn 2 (không đếm chính xác từ góc sau lưng). Không đếm số cầu thủ chính xác tuyệt đối từ frame rộng 360p (người ngoài frame + người trùng nhau giữa các frame không phân biệt được).
  - Đọc chiến thuật: chỉ ở mức mô tả "goal-side shape khi City ở final-third" và "dàn rộng khi triển khai / chờ restart". Không suy ra sơ đồ số (4-4-2, 5-3-2...) hay vai trò DF / MF / FW từ các frame này — tracking chỉ phân biệt goalkeeper vs player, không có nhãn vị trí.
- **Cầu thủ Liverpool râu (áo đỏ) — CUTAWAY, t4019.5–4024.5 (cửa sổ peak 4030).** Cận mặt, không có action, không đọc được số áo, không gán tên. Loại khỏi live state; không nối cutaway này sang pha 4025+ (cutaway ở giữa cắt đứt chuỗi).

## Man City (áo xanh nhạt; GK áo xanh lá)

- **Cầu thủ City giữ bóng ở restart bàn 1 — số áo không đọc được.** Áo xanh nhạt, tóc vàng buộc đuôi ngựa, ôm bóng hai tay, trọng tài đứng cạnh, t2255.5–2262.5; cúi người t2266.0–2269.5; đứng quan sát t2270.0–2274.5. Role: người giữ bóng ở restart bóng chết.
  - **KHÔNG gộp với #9** dù cùng kiểu tóc: số áo không đọc được ở các frame giữ bóng / cúi người (frame cúi f_0045 chỉ thấy một phần số ở mép trên lưng áo, không đọc chắc). Quy tắc P2-3 giữ nguyên: không nối identity qua kiểu tóc. Card này và card #9 ăn mừng dưới đây là hai card tách riêng.
  - Đọc chiến thuật: vai trò "người thực hiện / chuẩn bị restart bóng chết" — giữ bóng chậm, có kiểm soát của trọng tài. Phương án đá cụ thể = BLANK (delivery không thấy).
- **City #9 (áo xanh nhạt, lưng áo "9") — ĂN MỪNG ONLY, t2287.5–2288.0 (bàn 1), t2807.0+ (bàn 2), t3589.2+ (bàn 4).** Lưng áo "9" đọc được ở các frame ăn mừng; là người chạy ăn mừng trung tâm ở cả 3 bàn (cùng kiểu tóc vàng buộc đuôi ngựa). Scorer ở mức HIGH-theo-ăn-mừng cho cả 3 bàn, CHƯA frame-proven ở mức tiếp xúc sút (không có frame sút nào của #9 trong 5 cửa sổ này). Tên Haaland đã xác lập từ vòng 02/03 + P2-2 (celebration focus) — dùng lại xác lập cũ, không phải đọc mới trong P2-5. Không có action live nào của #9 được ghi trong hạng mục này ngoài việc là người ăn mừng.
  - Đọc chiến thuật: không suy vai trò live (vị trí, tuyến chạy, kiểu sút) từ card ăn mừng. Card này chỉ giữ mức scorer HIGH-theo-ăn-mừng, chờ ba quyết (CLOSING-pass2 §5) và chờ clip liên tục ở mức tiếp xúc sút nếu muốn nâng lên proven.
- **City #42 (áo xanh nhạt) — ĂN MỪNG ONLY, t3155.0+ (bàn 3) và t2814.5 (tham gia ăn mừng nhóm bàn 2).** Lưng áo "42" đọc được ở frame ăn mừng bàn 3. Khớp HIGH-theo-ăn-mừng của vòng 04 (#42 SEMENYO), vẫn CHƯA frame-proven ở mức người sút (tiếp xúc sút không phân giải được). Card bàn 2 chỉ ghi "tham gia ăn mừng nhóm", không phải bằng chứng sút bàn 2.
  - Đọc chiến thuật: như card #9 — không suy vai trò live từ ăn mừng. Scorer bàn 3 giữ nguyên HIGH-theo-ăn-mừng, không nâng, không hạ trong file này.
- **City — lưng áo đọc được "MATHEUS N.", t2249.0–2250.0 (cửa sổ bàn 1, cụm dừng trận).** Chỉ là người đứng trong cụm dừng trận (cận cảnh sau lưng, không có action bóng). Chỉ ghi chữ sau lưng đọc được; không dùng làm khóa nối sang moment khác (không có moment khác của cầu thủ này trong 5 cửa sổ này).
- **GK City (áo xanh lá) — góc sau cầu môn + mép frame, số áo không đọc được.** Setup ở đầu sân City t4015.0–4019.0 (đứng gần cầu môn, giơ hai tay ở t4017.0 — loại phân phối BLANK). Trong cầu môn City ở các frame góc khi play ở nửa sân Liverpool: chỉ xuất hiện ở mép frame, không có dive / save nào quan sát được. Chỉ ghi role + màu áo; không gán tên.
  - Đọc chiến thuật: vai trò duy nhất đọc được là "GK tổ chức phân phối từ phía sau" ở setup 4015–4019 (đọc từ động tác giơ tay). Hướng phân phối, người nhận, và mọi dive / save của GK City trong hạng mục này = chưa quan sát.
- **Cầu thủ City áo xanh nhạt nằm sân gần vòng cung, t4028.0–4028.4 (cửa sổ peak 4030, góc rộng 5fps) — số áo không đọc được.** Nằm sân trong lúc GK Liverpool đang nằm sát vạch (cùng khoảng thời gian với dive D2). Nguyên nhân nằm = UNKNOWN (không ghi phạm lỗi / chấn thương / diving, không ghi là "người sút ngã sau khi sút"). Không gán tên.
  - Đọc chiến thuật: không có — chỉ ghi tư thế nằm, không mapping sang event nguyên nhân nào.
- **Các cầu thủ City còn lại trong frame rộng — role theo vị trí tương đối, số áo không đọc được.** Ghi chung theo hệ thống P2-5 (số kế thừa P2-3, không đếm lại ở đợt chiến thuật này): advanced ở final-third Liverpool (bàn 1: 5–6; bàn 2: ~5 rồi ~3 ở frame rộng cuối; bàn 3: ~5; bàn 4: 4–5; peak 4030: ~5); dàn đều giữa sân (bàn 2: 5; bàn 4: 5). Không thấy pressing swarm trong các frame rộng này (ghi absence ở mức frame, không ghi thành luật).
  - Đọc chiến thuật: chỉ ở mức "presence ở final-third" khi tấn công cầu môn Liverpool. Không suy ra sơ đồ số hay vai trò tuyến từ các frame này.

## Vai trò khác (không phải cầu thủ)

- **Trọng tài (áo đen) — đứng cạnh người giữ bóng t2255.5–2262.5 (bàn 1); đứng trong cụm dừng trận t2245.0–2246.5.** Không có thẻ nào quan sát được trong 5 cửa sổ này (thẻ vàng f1389 của P2-3 nằm ngoài cửa sổ P2-5). Không gán tên trọng tài.
  - Đọc chiến thuật: sự hiện diện của trọng tài cạnh người giữ bóng là một phần của tín hiệu "restart có kiểm soát, không đá nhanh" ở bàn 1 — không suy thêm về quyết định trọng tài (nguyên nhân dừng trận = UNKNOWN).
- **Người ngồi box t3125.0–3142.0 (cửa sổ bàn 3) — cutaway, không gán tên.** Người đàn ông áo khoác, phụ nữ áo sọc, ghế xanh logo City, 17s liên tiếp. Loại khỏi live state.
- **Cận mặt GK Liverpool áo vàng t2247.0–2254.5 và t2274.5–2278.5 (cửa sổ bàn 1) — cutaway, không gán tên, không đọc được số áo.** Loại khỏi live state (chỉ dùng để xác nhận "không thấy bóng được đá trong đoạn cận cảnh", không dùng làm action).
- **Cận mặt người giữ bóng City t2270.0–2274.5 (cửa sổ bàn 1) — cutaway, không gán tên, không đọc được số áo.** Loại khỏi live state, cùng lý do trên.

## Ghi chú về identity — những gì KHÔNG được nối

1. Người giữ bóng restart bàn 1 (số áo không đọc được) KHÔNG nối sang #9 ăn mừng, dù cùng kiểu tóc vàng buộc đuôi ngựa.
2. Số 25 của GK Liverpool CHỈ ở frame góc sau cầu môn t2263 — không dùng số này làm bằng chứng cho các moment dive (dive được ghi bằng role GK + màu áo, không bằng số áo).
3. #9 ở 3 lần ăn mừng và #42 ở ăn mừng bàn 3 là các lần đọc số áo trong từng frame ăn mừng riêng — không dùng chúng làm khóa nối sang action live, và không nâng scorer lên frame-proven.
4. #6 ném biên, #17 "JONES", "MATHEUS N." chỉ có đúng một moment trong 5 cửa sổ này — không nối sang moment khác trong trận.
