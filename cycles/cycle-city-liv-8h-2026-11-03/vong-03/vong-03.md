# Vòng 03 — Đoạn t=2790–2830 (bàn 2 của City, t≈2806 theo dossier)

- Nguồn: video City–Liverpool, dossier `analysis/learning-full-match-city-liv.md` (bàn 2: t≈2806, Haaland HIGH, không frame-proven), frames tự tách 1fps `vong-03/frames/f0001–f0041.jpg` (ffmpeg `-ss 2790 -t 41 -vf fps=1`; quy ước f0001≈2790, f0041≈2830, dung sai ±1–2s so với anchor dossier — bằng chứng: ăn mừng cận cảnh Haaland bắt đầu ở f0018≈2807, ngay sau mốc dossier 2806).
- Luật ghi: thời gian video (không có scorebug/đồng hồ live); cặp state luôn khác nhau; restart → BUILD-UP trước; chỉ ghi điều thấy trong frame. Frame cutaway, cận cảnh mặt, ăn mừng, HLV, khán đài đều loại ra khỏi live state. Stat trên board quảng cáo không phải dữ liệu trận đấu.
- File chiến thuật mới cho vòng 03: CHƯA CÓ file `tactics-vong-03.md` — tới cuối vòng này, `tactics/` mới nhất vẫn là file vòng 02 (03:46–03:47). Đối chiếu vòng này dùng dossier + các học từ vòng 01–02 (L15, GK dive, rest defence, quy tắc attack start S3 vòng 02), không bịa file chiến thuật vòng 03.

## Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2790–2795 | Live rộng liên tục: City giữ bóng, triển khai từ khu giữa sân về phía cầu môn Liverpool (cầu môn ở phía trên frame); Liverpool áo đỏ dàn goal-side, dịch chuyển theo bóng về phía biên gần camera | Frame tự tách f0001–f0006 |
| 2796–2799 | City tiếp tục tiến lên: cầu thủ áo xanh nhạt cầm bóng ở khu trung lộ → biên gần camera, hướng về vòng cấm Liverpool; cầu thủ đỏ gần nhất áp sát từ bên cạnh nhưng không quan sát được pha tắc bóng nào ở 1fps | Frame tự tách f0007–f0010 |
| 2800–2802 | City ở biên gần camera, ngoài vòng cấm Liverpool; bóng được đưa vào khu vực vòng cấm (hướng đưa bóng vào trong — chuyền sệt, chuyền bổng hay căng ngang — KHÔNG phân giải chắc ở 360p giữa các frame f0011–f0013, xem kết luận 3) | Frame tự tách f0011–f0013 |
| 2803–2805 | Live rộng trong vòng cấm: cầu thủ City áo xanh nhạt có mặt ở trung lộ và phía xa cầu môn; GK Liverpool áo vàng đứng/set trong khu vực cầu môn ở f0014–f0017, không đổi sang tư thế nằm trong các frame rộng này | Frame tự tách f0014–f0016 |
| ~2806 (f0017) | Frame rộng live cuối cùng trước khi cắt sang ăn mừng: vẫn thấy GK áo vàng đứng trong khu vực cầu môn và các cầu thủ đỏ quanh vòng cấm. Frame sút có tiếp xúc bóng rõ ràng KHÔNG bắt được ở 1fps trong đoạn này — khác vòng 01 và vòng 02 (cả hai đều có frame sút xác định được) | Frame tự tách f0017 |
| 2806–2807 | Bàn thắng City (mốc dossier t≈2806; ăn mừng cận cảnh bắt đầu ở f0018≈2807). Bằng chứng bàn thắng là chuỗi ăn mừng bắt đầu ngay sau đó + dossier, không phải một frame sút/bóng trong lưới bắt được | Dossier + frame tự tách f0018 |
| 2807–2820 | Ăn mừng: cận cảnh Haaland chạy ăn mừng (f0018–f0019), chạy về phía cột cờ góc (f0022≈2811), nhóm ôm nhau (f0025≈2814, f0028≈2817). Toàn bộ khoảng này là celebration → loại khỏi live state, chỉ dùng xác nhận scorer | Frame tự tách f0018–f0028 |
| 2820–2830 | Cắt cảnh: HLV (f0031≈2820, f0034≈2823, mặt nghiêng áo đen), cận cảnh GK Liverpool áo vàng (f0040≈2829), nhóm City ăn mừng (f0037≈2826, f0041≈2830). Không có frame rộng live, không có replay góc rộng, không có kickoff trong đoạn này → live sau kickoff CHƯA QUAN SÁT | Frame tự tách f0031–f0041 |

## Cặp state từng lát cắt

- **Lúc triển khai 2790–2799: (City FINAL-THIRD PROGRESSION, Liverpool GOAL-SIDE SHAPE).** City: bóng + cầu thủ tiến dần từ giữa sân về phía cầu môn Liverpool, dọc biên gần camera. Liverpool: đo từ dữ liệu của chính Liverpool — các cầu thủ đỏ giữ vị trí goal-side, dịch theo bóng, không thấy presser đỏ nào lao ra khỏi cụm để áp sát có tổ chức trong các frame rộng này. Tên block chi tiết (low block / mid block / compact block) là BLANK — độ nén và độ sâu không đo được chắc ở 360p, không ép tên.
- **Lúc đưa bóng vào vòng cấm 2800–2805: (City FINAL-THIRD PENETRATION, Liverpool GOAL-SIDE REACTION).** City: bóng đã vào khu vực vòng cấm, cầu thủ City có mặt ở trung lộ và phía xa cầu môn. Liverpool: các cầu thủ đỏ quanh vòng cấm, GK đứng/set trong cầu môn. Vì frame sút không bắt được, cặp này mô tả lát cắt "bóng trong vòng cấm" chứ không phải lát cắt "thời điểm sút" — không được gán số cover/presser của lát cắt này thành số của thời điểm sút.
- **Sau bàn, trong đoạn này: KHÔNG CÓ cặp state live nào.** Ăn mừng (2807–2820) không phải state trận đấu; HLV/khán đài/cận cảnh GK (2820–2830) là cutaway. **Kickoff sau bàn 2 và đợt Liverpool triển khai sau khi thủng lưới: CHƯA QUAN SÁT trong đoạn 2790–2830** — giống vòng 02 (kết bằng replay + chuyển cảnh), khác vòng 01 (kickoff quan sát được ở 3630). Liverpool BUILD-UP sau bàn 2 trong đoạn này là BLANK, chuyển sang pool pass 2 P2-2 (cùng với sau bàn 1 và state City sau kickoff ở 3720 của vòng 01).

## Kết luận vòng 3

1. Bàn 2 là trường hợp L15 KHÔNG kiểm chứng được ở 1fps trong đoạn này: vòng 01 có frame sút (1 presser ngang + 0 cover), vòng 02 có frame sút (0 cover), vòng 03 KHÔNG có frame sút bắt được — nên không được ghi "bàn 2 khớp L15" hay "bàn 2 phá L15". Cần clip liên tục / replay (trong đoạn này không có replay rộng nào) hoặc frame rate cao hơn trước khi kết luận; đây là đầu vào bắt buộc cho pass 2 P2-1 (so sánh 3 bàn Haaland).
2. Khác vòng 01 và vòng 02 ở GK: vòng 01 dive KHÔNG QUAN SÁT ĐƯỢC, vòng 02 dive quan sát được ở mức 1 frame (đứng → nằm), vòng 03 GK vẫn đứng/set trong frame rộng cuối cùng (f0017) rồi cắt sang ăn mừng — nên **tư thế dive cho bàn 2 là CHƯA QUAN SÁT ĐƯỢC**, không ghi "GK không dive" hay "GK dive chậm" (dive có thể xảy ra trong khoảng cắt cảnh giữa f0017 và f0018).
3. Đường đưa bóng cuối vào vòng cấm (2800–2802) KHÔNG phân loại được ở 360p: chuyền sệt, chuyền bổng, căng ngang hay cắt bóng đều có thể, vì vậy class file 61 của pha này và câu hỏi "CROSS có tính là pass hay action riêng" đều giữ BLANK — đây là ca kiểm chứng trực tiếp cho quyết định đang chờ của ba về CROSS (xem vong-03-params.md § bổ sung).
4. Scorer giữ nguyên: Haaland, độ tin cậy CAO (celebration focus Haaland ở nhiều frame: f0018–f0019 cận cảnh mặt, f0022 chạy về cột cờ góc, f0025–f0028 nhóm ôm nhau), KHÔNG frame-proven (không có frame sút nào đọc được số áo người sút). Không nâng cấp thành proven.
5. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong đoạn này (đoạn chỉ có 1 bàn City + ăn mừng + cutaway). Tỉ số chung cuộc: UNKNOWN — trong đoạn này không có scorebug live nào, không có graphic tỉ số nào được dùng.
