# Vòng 05 — Đoạn t=300–310 (W1: City BUILD-UP vs Liverpool MID-BLOCK CONTAINMENT)

- Nguồn: video City–Liverpool, frames tự tách 1fps `vong-05/frames/f0001–f0011.jpg` (ffmpeg `-ss 300 -t 11 -vf fps=1`; quy ước f0001≈300, f0011≈310).
- Luật ghi: thời gian video (không có scorebug/đồng hồ live); cặp state luôn khác nhau; mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định); chỉ ghi điều thấy trong frame. Stat trên board quảng cáo (ETIHAD, OKX) không phải dữ liệu trận đấu.
- File chiến thuật mới cho vòng 05: CHƯA CÓ file `tactics-vong-05.md` tới cuối vòng này — trong lúc vòng hệ thống làm, phía chiến thuật mới tách frame vào `tactics/frames-vong05/` (f0001–f0010 đã xuất hiện lúc kiểm tra giữa vòng), chưa có bản .md để đối chiếu. Vòng này vì vậy dùng nhãn W1 trong CYCLE.md làm nhãn làm việc, kiểm chứng bằng frame hệ thống, không bịa nội dung chiến thuật.
- Khác 4 vòng trước: đoạn này KHÔNG có bàn thắng, KHÔNG có cú sút, KHÔNG có cutaway nào — cả 11 frame đều là góc rộng live. Vì vậy vòng này không kiểm chứng L15 hay GK dive; giá trị của nó là ca âm tính cho catalog pressing (containment giữ nguyên suốt 10 giây, không có trigger press nào bật).

## Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 300 (f0001) | Góc rộng live: vòng tròn giữa sân ở mép dưới-trái frame, mép vòng cấm (penalty arc) ở mép phải frame. City áo xanh nhạt dàn rộng theo chiều ngang; Liverpool áo đỏ ở phía goal-side (phía phải, gần cầu môn hơn) so với cụm City. Bóng ở 360p không phân giải chắc được vị trí từng frame nên chỉ ghi ở mức movement, không bịa đường chuyền | Frame tự tách f0001 |
| 301–304 (f0002–f0005) | Camera lia chậm sang trái theo bóng; cụm cầu thủ hai đội dịch trái cùng nhau. City vẫn giữ bóng ở khu vực giữa sân phía Liverpool (giữa vòng tròn giữa sân và vòng cấm Liverpool, theo landmark hai đầu frame). Liverpool đỏ vẫn giữ phía goal-side, không có cầu thủ đỏ nào lao ra khỏi cụm để áp sát có tổ chức | Frame tự tách f0002–f0005 |
| 305–306 (f0006–f0007) | Dịch trái tiếp tục; ở f0007 một cầu thủ Liverpool áo đỏ ở giữa sân giơ một tay lên (chỉ ghi là cử chỉ giơ tay quan sát được, không suy thành chỉ đạo chiến thuật cụ thể). Không có pha tắc bóng, phạm lỗi hay tranh chấp tay đôi nào phân giải rõ ở 1fps | Frame tự tách f0006–f0007 |
| 307–309 (f0008–f0010) | City áo xanh nhạt ở phía phải-trung tâm frame có tư thế cúi người gần bóng (f0008–f0009, phóng to 2x vẫn không đọc được số áo, không xác nhận được đây có phải người cầm bóng liên tục hay không). Cụm đỏ vẫn ở phía goal-side (phía phải) của người này, không dâng lên pressing | Frame tự tách f0008–f0010 |
| 310 (f0011) | Vạch giữa sân xuất hiện ở mép trái frame, vòng tròn giữa sân chiếm nửa dưới-trái frame — camera đã lia đủ xa sang trái để thấy landmark này. Bóng thấy gần cầu thủ City áo xanh nhạt ở phía trên-trái frame; một cầu thủ City khác đứng gần vòng tròn giữa sân. Liverpool đỏ vẫn ở phía phải (goal-side) của bóng. Đoạn kết mà không có sút, không có bóng vào vòng cấm, không có restart nào | Frame tự tách f0011 |

## Cặp state từng lát cắt

- **Suốt 300–310: (City BUILD-UP, Liverpool MID-BLOCK CONTAINMENT).** Cặp này giữ nguyên cả đoạn, không switch state nào trong 10 giây — khác các vòng bàn thắng (state đổi nhanh quanh pha sút).
  - City — đo từ dữ liệu của chính City: áo xanh nhạt giữ bóng, dàn rộng theo chiều ngang (có cầu thủ ở biên xa, ở trung tâm và gần vòng tròn giữa sân trong cùng một frame), bóng di chuyển ngang/dịch trái theo camera (hướng về phía giữa sân, không phải tiến thẳng vào vòng cấm). Không có pha xâm nhập vòng cấm, không có sút — nên đây là BUILD-UP dạng circulation/chờ thời cơ, không phải FINAL-THIRD PROGRESSION hay PENETRATION.
  - Liverpool — đo từ dữ liệu của chính Liverpool: áo đỏ luôn ở phía goal-side của bóng (phía phải frame, gần cầu môn Liverpool hơn), dịch trái thành cụm khi bóng dịch trái, giữ khoảng cách đội hình mà không có cầu thủ nào rời cụm để lao lên áp sát người cầm bóng trong bất kỳ frame nào. Đó là bằng chứng trực tiếp cho CONTAINMENT, không phải suy từ việc "City đang cầm bóng nên Liverpool phải phòng ngự".
- **Về tên "MID-BLOCK":** nhãn này được giữ ở mức nhãn làm việc có bằng chứng định tính — cụm đỏ chiếm khu vực giữa vòng tròn giữa sân và vòng cấm Liverpool (không dâng cao tới vạch giữa sân, không co hẳn vào trong vòng cấm trong đoạn này). Độ sâu chính xác của block tính bằng mét là BLANK (không đo được chắc ở 360p, cầu môn Liverpool không lọt frame), nên không ghi block line bằng số.
- **Không có switch sang press:** trong 11 frame, số lần cầu thủ Liverpool rời cụm để áp sát có tổ chức = 0 quan sát được. Đây là ca âm tính cho pass 2 P2-4 (catalog pressing trigger): bóng dịch về phía giữa sân vẫn không bật trigger press của Liverpool trong đoạn này.

## Kết luận vòng 5

1. W1 khớp ở mức định tính: City BUILD-UP (giữ bóng, dàn rộng, di chuyển ngang/về giữa sân, không xâm nhập vòng cấm) đối đầu Liverpool MID-BLOCK CONTAINMENT (cụm đỏ goal-side, dịch theo bóng thành khối, 0 lần rời cụm press trong 11 frame). Không có bằng chứng nào trong đoạn này phá nhãn W1, nhưng cũng không có đường chuyền nào đủ rõ để class file 61 — xem vong-05-events.md và vong-05-params.md § bổ sung S1.
2. Không có bàn thắng nào trong đoạn này. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong đoạn này (đoạn không có sút nào của đội nào) — không phải "Liverpool không ghi bàn". Tỉ số chung cuộc: UNKNOWN — đoạn này không có scorebug, không có graphic tỉ số nào.
3. Thủ môn hai đội: CHƯA QUAN SÁT trong đoạn này (không GK nào lọt frame rộng 300–310). Không ghi gì về phong độ hay vị trí GK từ đoạn này.
4. Giới hạn: hướng tấn công tổng thể (City tấn công về phía cầu môn nào) không khóa được chỉ từ 11 frame này — cầu môn Liverpool không lọt frame, chỉ có mép penalty arc ở đầu đoạn và vạch giữa sân ở cuối đoạn. Cặp state trên không phụ thuộc vào việc khóa hướng tấn công tổng thể, vì nó đo từ vị trí tương đối bóng–cụm đỏ–cầu môn phía phải frame trong từng frame.
