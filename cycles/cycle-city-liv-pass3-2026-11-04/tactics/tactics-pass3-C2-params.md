# Tactics pass 3 — C2: Params chiến thuật (tham số phân loại "song song rồi phân kỳ" vs chase)

- **Trạng thái:** ☐ Not done — chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập, không ghi green_bug_free.
- **Phạm vi:** CHỈ tham số chiến thuật để phân loại và đối chiếu nhãn W5. File này KHÔNG phải mapping số liệu hệ thống (L0–L7, event contract, tầng GK/energy...) — phần đó thuộc về `pass3-C2-params.md` của chat Hệ thống và không được làm lại ở đây. File này chỉ ghi: một episode muốn được gọi là chase / pressing / chạy chỗ đón bóng về mặt chiến thuật thì cần những tham số quan sát nào, W5 đáp ứng được tham số nào, và còn thiếu gì.
- **Nguồn:** video như `tactics-pass3-C2.md` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ); thời gian video danh nghĩa. Tỉ số chung cuộc: UNKNOWN. Phút trận: UNKNOWN.
- **Luật ghi:** tham số nào chưa đo được thì BLANK, không bịa số để lấp. Mọi "khoảng cách" ở 360p đều là ước lượng thị giác tương đối (sát nhau / giãn ra / vài thân người), không phải mét — ai cần số mét phải có tracking số hoặc video độ phân giải cao hơn, không quy đổi từ 360p.

## 1. Bộ tham số phân loại chiến thuật — áp cho W5

| Tham số chiến thuật | Định nghĩa thao tác (đủ để lần sau áp lại) | W5 đo được gì |
|---|---|---|
| Neo carrier (carrier anchor) | Bóng phân giải chắc ở chân một cầu thủ xác định được, trong ít nhất 1 frame của episode | KHÔNG CÓ — bóng giữa sân 3004.0 là chấm trắng trơ, không ở chân ai; bóng không ở chân cặp tiền cảnh trong bất kỳ frame nào 3003–3005. Tham số này trượt thì mọi nhãn chase/pressing đều trượt theo, bất kể các tham số khác ra sao. |
| Hướng tương đối (relative direction) | Hai cầu thủ cùng hướng qua ≥2 frame liên tiếp | CÓ ở mức chạy cùng hướng — cặp tiền cảnh cùng hướng phải màn hình qua f_0013→f_0014→f_0015 (3003.0–3004.0). Nhưng vì không có carrier, "cùng hướng" này chỉ là chạy song song, không phải "cùng hướng với carrier". Ghi đúng mức này, không nâng thành điều kiện chase. |
| Vector khoảng cách (closing vs separation) | Khoảng cách giữa hai cầu thủ thu hẹp bền vững (closing) hay giãn ra (separation) qua ≥2 frame | SEPARATION — từ sát nhau nhất ở 3004.0, giãn ra ở 3004.5 và giãn rõ ở 3005.0, tiếp tục giãn ở phần nới tới 3007.5. Vector này ngược với chase. |
| Thời lượng pha song song | Khoảng thời gian hai cầu thủ chạy sát nhau trước khi phân kỳ | ~1 giây (3003.0–3004.0 tới sát nhau, phân kỳ bắt đầu 3004.5). Ngắn, không bền vững như một pha bám đuổi. |
| Thời lượng pha phân kỳ quan sát được | Từ khi bắt đầu giãn ra tới hết cửa sổ / phần nới | ~3 giây (3004.5–3007.5), dài hơn pha song song — phân kỳ là diễn biến chủ đạo, không phải nhiễu cuối episode. |
| Vị trí bóng (territory) | Vùng sân của bóng: sân nhà / giữa sân / final-third / biên | Giữa sân quanh vòng tròn giữa sân, trôi phải màn hình; KHÔNG phải biên phải trong 3000–3005. Biên phải / vòng cấm chỉ bắt đầu lọt khung ở phần nới 3007.5. |
| Duel / tiếp xúc tranh chấp | Có tắc bóng, tranh chấp tay đôi, áp sát sát người quan sát được không | KHÔNG — không có tắc, không có duel, không có áp sát sát người nào trong cửa sổ chính. |
| Outcome của episode | Bóng tới chân ai, ai lấy bóng, có sút/chuyền/phạm lỗi sau episode không | BLANK toàn bộ — đỏ tiền cảnh không nhận bóng trong cửa sổ; đỏ giữa sân chưa khống chế bóng rời trong cửa sổ; không có sút/chuyền/phạm lỗi quan sát được sau episode. |
| Phase state từng đội | State theo luật phase, mỗi đội từ dữ liệu của chính nó | BLANK cả hai đội (xem `tactics-pass3-C2.md` §5). Không suy phase từ hướng chạy hay từ đội kia. |
| Class file 61 / flag file 54 | Class chuyền khi có đường chuyền phân class được; flag khi có kỳ vọng kèm theo | BLANK toàn cửa sổ — không có đường chuyền phân class nào, không có kỳ vọng nào để sinh flag. Cấm cờ trần. |

## 2. Ngưỡng quyết định — khi nào được gọi là chase, khi nào phải gọi là "song song rồi phân kỳ"

- **Được gọi là transition chase khi và chỉ khi đủ cả 3:** (1) neo carrier xác định được, (2) chaser phía sau carrier cùng hướng qua ≥2 frame, (3) vector thu hẹp bền vững hướng tới carrier. Thiếu 1 là không đủ chuẩn — đây là chuẩn S1 của vòng 08, file chiến thuật này giữ nguyên, không nới lỏng.
- **Phải gọi là "chạy song song rồi phân kỳ" khi:** có chạy cùng hướng + sát nhau một khoảnh khắc + vector giãn ra sau đó + không có bóng trong làn chạy đó. Đây là nhãn riêng, không phải "chase yếu", không phải "chase chưa thành", không phải pressing episode ở mức thấp.
- **Chống cherry-pick (bắt buộc):** không được trích riêng đoạn thu hẹp 3003.0→3004.0 làm bằng chứng closing khi đoạn ngay sau đó (3004.5–3005.0) đảo chiều thành separation. Một episode được phân loại bằng toàn bộ diễn biến của nó, không bằng đoạn thuận lợi nhất.
- **Chống gộp làn (bắt buộc):** hai cầu thủ cùng màu áo ở hai làn khác nhau (R-FG tiền cảnh vs R-MID giữa sân) là hai tham số độc lập — không cộng dồn thành một episode, không dùng hành động của người này làm bằng chứng cho nhãn của người kia.

## 3. Sáu tầng tư duy chiến thuật (perception → game-state → style → intent → action → consequence) — cho nhãn "song song rồi phân kỳ"

| Tầng | Nội dung (chỉ điều quan sát/suy luận có căn cứ frame; còn lại BLANK) |
|---|---|
| 1. Perception (nhận thức) | Làn tiền cảnh trống phía trước; khối bóng trôi phải màn hình; cặp tiền cảnh sát nhau ở 3004.0 rồi một người tăng tốc, một người tụt lại; bóng rời giữa sân không ở chân ai. |
| 2. Game-state (trạng thái trận đấu) | Tỉ số: UNKNOWN. Phút trận: UNKNOWN. Phase đội: BLANK (không gán). Do đó không suy động cơ từ game-state (không "đuổi gỡ", không "bảo toàn tỉ số"). |
| 3. Style (lối chơi) | BLANK — một episode không bóng 8 giây không đủ để gán style đội hay style cá nhân cho Liverpool hay City. |
| 4. Intent (ý đồ quan sát được) | Đỏ tiền cảnh: chạy trước tới vị trí mới ở phải màn hình (đọc từ hướng chạy + làn trống). KHÔNG phải ý đồ "đuổi carrier" — không có carrier trong làn của anh ta, và anh ta vượt lên trước chứ không đuổi từ phía sau. Xanh da trời tiền cảnh: BLANK (không phân biệt được "không muốn đuổi" với "không đuổi kịp" từ frame). Đỏ giữa sân: tiếp cận để xử lý bóng rời. |
| 5. Action (hành động) | Song song 3003.0–3004.0 → phân kỳ 3004.5–3005.0 → đỏ sprint một mình tới 3007.5 (phần nới); song song với đó, đỏ giữa sân tiếp cận bóng rời ở 3005.0. Không bóng ở chân cặp tiền cảnh; không duel; không pressing episode. |
| 6. Consequence (hậu quả chiến thuật) | Tạo khoảng tách (separation) giữa cặp tiền cảnh; đỏ có mặt trước ở làn phải màn hình. Hậu quả với bóng (nhận bóng / tạo cơ hội / lấy bóng): BLANK — bóng không tới chân đỏ tiền cảnh trong cửa sổ, đỏ giữa sân chưa khống chế bóng rời trong cửa sổ. Hậu quả catalog: W5 xóa khỏi catalog transition chase và catalog pressing; T4 vẫn 0 ca đủ chuẩn. |

## 4. Tham số còn BLANK và điều kiện để lấp (không tự lấp bằng suy đoán)

1. Số mét / km/h của pha song song và pha phân kỳ — cần tracking số hoặc video độ phân giải cao hơn; không quy đổi từ ước lượng thị giác 360p.
2. Số áo / tên cầu thủ — cần frame cận cảnh phân giải được lưng áo; trong cửa sổ wide này không có.
3. Outcome pha chạy chỗ sau 3007.5 và outcome tiếp cận bóng rời sau 3005.0 — cần cửa sổ rộng hơn sau mốc này (clip tiếp theo), không suy từ cửa sổ hiện tại.
4. Phase state từng đội — cần chuỗi chuyền trước/sau + vị trí cầu môn + carrier phân giải được; hiện chưa có.
5. Nguyên nhân trigger của bất kỳ pressing nào (nếu có) — C2 không tìm được nguyên nhân mới; câu hỏi P2-4 Q1 vẫn mở, chờ ba quyết có mở clip liên tục tìm nguyên nhân hay không.
6. Lối chơi đội suy từ W5 — cần nhiều episode cùng loại, không suy từ một episode đơn lẻ.

## 5. Ranh giới với các file khác (ghi để không lan việc)

- File này không thay đổi nhãn W7, không chốt carrier W4, không quyết switch 3720, không quyết CROSS hay scorer bàn 3, không quyết bất kỳ mục nào trong 16 quyết định CLOSING-pass2 §5.
- File này không sửa dossier, CLOSING hay INDEX — việc cập nhật hồ sơ thuộc về ba (FIXES-pass4 đã ghi hướng sửa F2 cho W5).
- Không tách frame mới trong hạng mục chiến thuật này: bằng chứng clip hệ thống đã liên tục, spot-check 2 frame sẵn có (f_0015, f_0017) đã khớp mô tả hệ thống, nên không cần thêm frame và không ghi đè frame cycle cũ. Nếu lần mổ sau cần frame mới, tách bằng ffmpeg vào thư mục `tactics/` của hạng mục đó, không ghi đè frame cycle cũ.
