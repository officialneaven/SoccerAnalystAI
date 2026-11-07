# Vòng 08 — Đoạn t=3000–3005 + t=5395–5405 (W5 transition chase + W8 deep block cuối trận)

- Nguồn: video City–Liverpool, frames tự tách 1fps `vong-08/frames/a_f0001–a_f0006.jpg` (ffmpeg `-ss 3000 -t 6 -vf fps=1`; quy ước a_f0001≈3000, a_f0006≈3005) và `b_f0001–b_f0011.jpg` (`-ss 5395 -t 11 -vf fps=1`; b_f0001≈5395, b_f0011≈5405). Sai số mẫu 1fps so với mốc dossier có thể ±1 giây (cùng quy ước các vòng trước).
- Luật ghi: thời gian video (không có scorebug/đồng hồ live); mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định); chỉ ghi điều thấy trong frame. Chữ trên board quảng cáo (betway, Emirates, ALDAR, Mandarin Oriental Abu Dhabi) không phải dữ liệu trận đấu.
- File chiến thuật mới cho vòng 08: CHƯA CÓ file `tactics-vong-08.md` tới cuối vòng này (tactics/ mới nhất vẫn là vòng 07). Vòng này vì vậy đối chiếu nhãn W5/W8 trong CYCLE.md và dossier `analysis/learning-full-match-city-liv.md` (§ W5, § W8, L3, L10, L14) bằng frame hệ thống, không bịa nội dung chiến thuật.
- Kết quả tổng: đoạn A KHÔNG KHỚP RÕ nhãn W5 ở mức cửa sổ liên tục (chỉ có tư thế giống chase ở 2 frame cuối, nhưng carrier + bóng không phân giải chắc, vị trí là khu vực vòng tròn giữa sân chứ không phải biên phải như dossier ghi); đoạn B KHỚP nhãn W8 ở mức định tính (Liverpool FINAL-THIRD PROBING suốt 11 frame, City DEEP COMPACT BLOCK goal-side gần vòng cấm, 0 sút, 0 penetration chắc chắn). Pass 1 kết thúc tại vòng này.

## Đoạn A — t=3000–3005 (W5)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 3000 (a_f0001) | Góc rộng live: vòng tròn giữa sân ở giữa frame. Cầu thủ áo đỏ và áo xanh nhạt dàn xen kẽ quanh vòng tròn; có hình áo đen ở giữa sân (khả năng là trọng tài, không xác nhận vai trò từ 1 frame). Bóng ở 360p không phân giải chắc; không thấy pha sprint đuổi nào phân biệt được | Frame tự tách a_f0001 |
| 3001 (a_f0002) | Góc rộng live, bố cục gần như f0001. Cầu thủ đỏ ở góc dưới frame đang chạy, nhưng bóng + carrier không phân giải chắc nên không gán được đây là người đuổi hay người mang bóng | Frame tự tách a_f0002 |
| 3002 (a_f0003) | Camera lia nhẹ: vòng tròn giữa sân dịch sang phải frame; hai đội vẫn dàn ở khu vực giữa sân, không có cầu môn nào lọt frame, không có sút | Frame tự tách a_f0003 |
| 3003 (a_f0004) | Góc rộng live: vòng tròn giữa sân ở giữa frame; đỏ và xanh nhạt xen kẽ hai phía. Không có cặp đuổi–bị đuổi nào phân biệt được; không có sút | Frame tự tách a_f0004 |
| 3004 (a_f0005) | Góc rộng live: ở khu vực dưới-giữa frame, một cầu thủ đỏ nghiêng người về trước, một cầu thủ xanh nhạt ngay sau lưng — tư thế GIỐNG chase (người sau đuổi người trước), nhưng bóng không phân giải chắc và không chứng minh được ai cầm bóng nên chỉ ghi là "tư thế giống chase", không ghi là transition chase episode | Frame tự tách a_f0005 |
| 3005 (a_f0006) | Góc rộng live: ở khu vực dưới frame, cầu thủ xanh nhạt ở phía trái-trước, cầu thủ đỏ ở phía phải-sau trong tư thế sprint nghiêng người — lại là tư thế giống chase, cùng hướng với f0005, nhưng bóng vẫn không phân giải chắc, carrier vẫn UNKNOWN | Frame tự tách a_f0006 |

### Cặp state đoạn A

- **Suốt 3000–3005 (frame rộng): cặp state = CHƯA PHÂN LOẠI ĐƯỢC, không ép cặp giả.**
  - Lý do: để ghi (City CARRY, Liverpool TRANSITION CHASE) hay cặp ngược lại đều cần xác định được carrier + bóng + hướng đuổi, mà cả ba đều không phân giải chắc ở 360p/1fps trong đoạn này. Tư thế giống chase ở a_f0005–a_f0006 chỉ đủ làm ứng viên, không đủ thành episode (xem params S1).
  - Điều ghi chắc được: cả hai đội đều đang ở khu vực giữa sân (visible quanh vòng tròn giữa sân), không có cầu môn nào trong frame, 0 sút, 0 bàn, 0 restart quan sát được trong 6 frame.
- **Không khớp W5 ở mức cửa sổ:** dossier § W5 ghi "bóng ở biên phải, cầu thủ đỏ Liverpool chạy sprint từ phía sau-trái đuổi theo cầu thủ City mang bóng". Frame vòng này cho thấy: (1) vị trí là khu vực vòng tròn giữa sân, không phải biên phải; (2) không frame nào xác định được carrier là City; (3) tư thế giống chase chỉ xuất hiện ở 2 frame cuối, không phải suốt cửa sổ. Đây là mâu thuẫn/độ lệch cần đối chiếu lại bằng clip liên tục ở pass 2, không kết luận dossier sai — có thể mốc W5 của dossier lấy từ một lát cắt khác trong cùng cửa sổ, hoặc từ frame cách xa hơn.
- **So với vòng 06 đoạn B (tiền lệ):** vòng 06 đoạn B cũng kết luận CHƯA PHÂN LOẠI ĐƯỢC thay vì ép cặp giả khi bóng không phân giải chắc và cầu môn ngoài frame. Vòng này áp dụng cùng nguyên tắc, chỉ khác ở chỗ đoạn A có thêm 2 frame tư thế giống chase — vẫn chưa đủ tiêu chí episode.

## Đoạn B — t=5395–5405 (W8)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 5395 (b_f0001) | Góc rộng live: cầu môn City ở góc phải-trên frame, vạch vòng cấm + arc rõ. Cầu thủ đỏ ở khu vực giữa-dưới frame đang tiến lên; cầu thủ xanh nhạt goal-side gần vòng cấm; hình áo xanh lá nhỏ gần cầu môn (ghi ở mức "hình áo xanh lá gần cầu môn", chưa xác nhận là GK — xem players P6) | Frame tự tách b_f0001 |
| 5396 (b_f0002) | Góc rộng live: bố cục gần như f0001; cầu thủ đỏ ở giữa-dưới frame gần bóng (bóng nhỏ, chỉ đọc ở mức "gần chân cầu thủ đỏ", không phân giải chắc đường bóng); xanh nhạt vẫn goal-side gần arc | Frame tự tách b_f0002 |
| 5397 (b_f0003) | Góc rộng live: đỏ ở giữa frame tiến gần arc hơn; xanh nhạt dàn goal-side trong/ngoài mép vòng cấm; cầu môn phải-trên vẫn trong frame; không sút | Frame tự tách b_f0003 |
| 5398 (b_f0004) | Góc rộng live: đỏ ở giữa-dưới frame, xanh nhạt quanh arc; hình áo xanh lá vẫn gần cầu môn phải-trên. Không có bóng vào trong vòng cấm một cách chắc chắn, không sút | Frame tự tách b_f0004 |
| 5399 (b_f0005) | Góc rộng live: đỏ ở giữa-dưới frame; xanh nhạt vẫn giữ cụm goal-side gần vòng cấm; không xuyên line nào phân giải rõ | Frame tự tách b_f0005 |
| 5400 (b_f0006) | Góc rộng live: đỏ ở giữa frame; xanh nhạt quanh arc và mép vòng cấm; cầu môn phải-trên vẫn trong frame; không sút | Frame tự tách b_f0006 |
| 5401 (b_f0007) | Góc rộng live: bóng nhỏ ở khu vực dưới-giữa frame gần cầu thủ đỏ; xanh nhạt vẫn goal-side; không sút | Frame tự tách b_f0007 |
| 5402 (b_f0008) | Góc rộng live: đỏ ở phía trái-dưới frame gần bóng; xanh nhạt dàn quanh arc; không sút | Frame tự tách b_f0008 |
| 5403 (b_f0009) | Góc rộng live: bóng nhỏ ở dưới-giữa frame; đỏ và xanh nhạt xen kẽ quanh khu vực trước vòng cấm; không sút | Frame tự tách b_f0009 |
| 5404 (b_f0010) | Góc rộng live: đỏ ở giữa-dưới frame; xanh nhạt vẫn cụm goal-side gần vòng cấm; hình áo xanh lá vẫn gần cầu môn phải-trên | Frame tự tách b_f0010 |
| 5405 (b_f0011) | Góc rộng live cuối đoạn: cầu môn phải-trên + arc vẫn trong frame; đỏ ở giữa-dưới frame, xanh nhạt goal-side quanh arc; chuỗi kết thúc mà không có sút, không có bóng vào vòng cấm chắc chắn — vẫn là probing, chưa thành penetration | Frame tự tách b_f0011 |

### Cặp state đoạn B

- **Suốt 5395–5405 (11 frame rộng): (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK).** Cặp giữ nguyên suốt 11 frame.
  - Liverpool — đo từ dữ liệu của chính Liverpool: áo đỏ liên tục ở khu vực 1/3 sân City (trước vòng cấm, quanh arc), tiến lên qua các frame nhưng không có bóng vào trong vòng cấm chắc chắn, không có sút — đúng tiêu chí PROBING (L12: giữ bóng/chờ ở final-third, chưa xuyên line), chưa đủ tiêu chí PENETRATION.
  - City — đo từ dữ liệu của chính City: áo xanh nhạt dàn goal-side, cụm gần vòng cấm/arc suốt 11 frame, không có lần nào cả cụm rời block để press lên cao; độ sâu (sát vòng cấm) + độ nén (cụm quanh arc) khớp DEEP COMPACT BLOCK (L14), sâu hơn block ở vòng 06 đoạn A (block ở mép arc, chưa sát vòng cấm như ở đây).
- **Khớp W8:** nhãn dossier § W8 (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) được xác nhận ở mức định tính bởi cả hai phía độc lập, suốt 11 frame — đây là ca xác nhận độc lập cho L14, sau vòng 06 đoạn A (COMPACT BLOCK) và vòng 07 đoạn A (PROGRESSION, không phải block).
- **Về mệt mỏi cuối trận:** nhiều cầu thủ trong đoạn B đứng dáng thẳng, không có tư thế sprint rõ trong các frame rộng — nhưng dossier § W8 đã cảnh báo không đo được reliably walking share hay hands-on-hips ở 360p + frame rời, và vòng này xác nhận lại giới hạn đó: dáng thẳng trong frame tĩnh không bằng tốc độ đo được, nên mọi chỉ số fatigue-visible từ đoạn này = BLANK, không ghi "City/Liverpool đã mệt" hay "không mệt".

## Kết luận vòng 8

1. W5 không khớp rõ ở cửa sổ 3000–3005: chỉ có tư thế giống chase ở a_f0005–a_f0006, carrier + bóng không phân giải chắc, vị trí giữa sân chứ không phải biên phải như dossier — cặp state đoạn A = CHƯA PHÂN LOẠI ĐƯỢC, chuyển pool kiểm chứng pass 2 (clip liên tục quanh t=3000–3005 + đối chiếu mốc gốc của dossier).
2. W8 khớp định tính ở đoạn B: (Liverpool FINAL-THIRD PROBING, City DEEP COMPACT BLOCK) giữ nguyên 11 frame, 0 sút, 0 penetration chắc chắn — ca xác nhận độc lập cho L14 và cho ranh giới probing/penetration (L12).
3. Pass 1 hoàn tất tại vòng này (vòng 01–08 đều đã làm). Vòng tiếp theo là pass 2 theo thứ tự CYCLE.md (P2-1 so sánh 3 bàn Haaland — lưu ý bàn 3 đã tách khỏi nhóm Haaland từ vòng 04, xem params).
4. Không có bàn thắng nào trong cả hai đoạn. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong cả hai đoạn — không phải "Liverpool không ghi bàn". Tỉ số chung cuộc: UNKNOWN — hai đoạn đều không có scorebug, không có graphic tỉ số nào.
5. Thủ môn: đoạn A không có GK nào lọt frame; đoạn B chỉ có hình áo xanh lá gần cầu môn phải-trên (chưa xác nhận là GK, như vòng 06/07). Mọi chỉ số GK từ vòng này = BLANK.
6. Giới hạn: khoảng cách presser–carrier (ngưỡng 5m) không đo được ở 360p/1fps; tốc độ chạy/walking share không đo được từ frame tĩnh 1fps; tính liên tục cá nhân qua các frame rộng không chứng minh được.
