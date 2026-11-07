# Vòng 06 — Đoạn t=900–905 + t=5100–5110 (W2 + W7: final-third PROBING vs COMPACT BLOCK, 2 đầu sân)

- Nguồn: video City–Liverpool, frames tự tách 1fps `vong-06/frames/a_f0001–a_f0006.jpg` (ffmpeg `-ss 900 -t 6 -vf fps=1`; quy ước a_f0001≈900, a_f0006≈905) và `b_f0001–b_f0011.jpg` (`-ss 5100 -t 11 -vf fps=1`; b_f0001≈5100, b_f0011≈5110).
- Luật ghi: thời gian video (không có scorebug/đồng hồ live); mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định); chỉ ghi điều thấy trong frame. Chữ trên board quảng cáo (betway, C.P. COMPANY, etisalat, GO FOR MORE) không phải dữ liệu trận đấu.
- File chiến thuật mới cho vòng 06: CHƯA CÓ file `tactics-vong-06.md` tới cuối vòng này (tactics/ mới nhất vẫn là vòng 05). Vòng này vì vậy đối chiếu nhãn W2/W7 trong CYCLE.md và dossier `analysis/learning-full-match-city-liv.md` (§ W2, § W7, L12, L14) bằng frame hệ thống, không bịa nội dung chiến thuật.
- Kết quả tổng: đoạn A KHỚP nhãn W2 ở mức định tính; đoạn B KHÔNG KHỚP nhãn W7 trong cửa sổ 11 giây này (chỉ thấy giữa sân, không thấy final-third hay block gần cầu môn) — ghi là lệch cửa sổ, không ghi dossier sai, vì nguyên nhân lệch chưa xác định được ở 1fps/360p.

## Đoạn A — t=900–905 (W2)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 900 (a_f0001) | Góc rộng live: cầu môn ở góc trên-trái frame (bảng Emirates sau cầu môn). Bóng ở gần biên dọc phía dưới-trái, có 1 cầu thủ đỏ và 1 cầu thủ xanh nhạt tranh chấp gần bóng. Cụm xanh nhạt đứng phía goal-side (gần cầu môn trên-trái hơn) so với bóng; có bóng dáng áo xanh lá nhỏ gần đường cầu môn (ghi ở mức "hình áo xanh lá gần cầu môn", chưa xác nhận là GK — xem players P5) | Frame tự tách a_f0001 |
| 901 (a_f0002) | Camera lia phải theo bóng; bóng dịch vào trong từ biên trái. Cầu thủ đỏ ở phía dưới-trái vẫn gần bóng; cụm xanh nhạt vẫn ở phía goal-side, không có ai lao ra khỏi cụm để press cao | Frame tự tách a_f0002 |
| 902 (a_f0003) | Bóng tới khu vực mép vòng cấm (penalty arc ở phía trên frame). Cụm đỏ tiến gần arc; cụm xanh nhạt nén lại phía goal-side, đứng giữa bóng và cầu môn. Chưa có pha bóng nào đi vào trong vòng cấm một cách chắc chắn, chưa có sút | Frame tự tách a_f0003 |
| 903 (a_f0004) | Gần arc có 1 cầu thủ nằm sân (màu áo không phân giải chắc ở 360p) trong khi 1 cầu thủ đỏ và 1 cầu thủ xanh nhạt đứng sát đó. Nguyên nhân nằm sân = UNKNOWN (tắc bóng/ngã/va chạm đều có thể ở 1 frame); không thấy trọng tài rút thẻ, không thấy còi dừng trận hay restart nào trong frame này | Frame tự tách a_f0004 |
| 904 (a_f0005) | Bóng ở phía giữa-phải frame, gần 1 cầu thủ đỏ; 1 cầu thủ xanh nhạt áp sát từ phía goal-side. Cụm xanh nhạt vẫn nén gần arc, không dâng lên. Không sút, không bóng vào vòng cấm | Frame tự tách a_f0005 |
| 905 (a_f0006) | Cầu môn đã ra ngoài frame trái; bóng ở phía giữa-phải, cầu thủ đỏ gần bóng, cầu thủ xanh nhạt áp sát. Đoạn kết mà không có sút, không có bàn, không có restart nào | Frame tự tách a_f0006 |

### Cặp state đoạn A

- **Suốt 900–905: (Liverpool FINAL-THIRD PROBING, City COMPACT BLOCK).** Cặp giữ nguyên cả 6 giây.
  - Liverpool — đo từ dữ liệu của chính Liverpool: áo đỏ cầm bóng ở khu vực 1/3 sân phía cầu môn trên-trái (bóng từ biên trái dịch vào tới mép arc trong 6 giây), bóng di chuyển ngang/vào trong nhưng không xuyên qua line xanh nhạt gần nhất, không vào trong vòng cấm, không sút — đúng tiêu chí probing của L12 (chưa phải penetration).
  - City — đo từ dữ liệu của chính City: áo xanh nhạt luôn ở phía goal-side của bóng (giữa bóng và cầu môn trên-trái), shape nén gần vòng cấm/arc, không có cầu thủ xanh nhạt nào rời cụm để lao lên press người cầm bóng trong bất kỳ frame nào — đúng tiêu chí COMPACT BLOCK của L14 (đa số visible ở gần vòng cấm mình + goal-side). Số lần rời block lao lên press có tổ chức = 0 quan sát được.
- **Khớp W2:** nhãn dossier § W2 được xác nhận ở mức định tính bởi cả hai phía độc lập (đỏ probing + xanh block), không phải suy từ một phía.

## Đoạn B — t=5100–5110 (W7, kiểm chứng lại)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 5100 (b_f0001) | Góc rộng live: KHÔNG có cầu môn nào trong frame; vạch giữa sân ở mép trái, vòng tròn giữa sân ở phía trái frame. Hai đội dàn đều khu vực giữa sân (đỏ và xanh nhạt xen kẽ cả hai phía vòng tròn). Bóng ở 360p không phân giải chắc vị trí từng frame nên chỉ ghi ở mức shape, không bịa đường chuyền | Frame tự tách b_f0001 |
| 5101–5104 (b_f0002–b_f0005) | Camera lia trái chậm; vòng tròn giữa sân dịch sang phải qua frame. Cả hai đội vẫn dàn ở khu vực giữa sân, không đội nào co về gần cầu môn (không có cầu môn nào lọt frame trong cả 4 frame). Không sút, không bóng vào vòng cấm | Frame tự tách b_f0002–b_f0005 |
| 5105–5107 (b_f0006–b_f0008) | Vòng tròn giữa sân chiếm phần lớn nửa dưới frame. Cầu thủ đỏ và xanh nhạt vẫn dàn đều hai phía vạch giữa sân; không có cụm nén goal-side nào, không có pressing có tổ chức nào phân giải rõ | Frame tự tách b_f0006–b_f0008 |
| 5108–5109 (b_f0009–b_f0010) | Một cầu thủ xanh nhạt ở phía phải frame giơ một tay ngang (cử chỉ giơ tay quan sát được; nội dung giao tiếp = UNKNOWN). Không có cụm ăn mừng, không có bóng trong lưới trong frame | Frame tự tách b_f0009–b_f0010 |
| 5110 (b_f0011) | Cầu thủ xanh nhạt ở góc dưới-phải frame vẫn giơ tay ngang. Các cầu thủ đỏ dàn đều giữa sân. Đoạn kết mà không có sút, không có bàn, không có restart nào; outcome của tình huống giơ tay = UNKNOWN | Frame tự tách b_f0011 |

### Cặp state đoạn B — CHƯA PHÂN LOẠI ĐƯỢC, không ép cặp giả

- **Không gán cặp state phase cho đoạn B.** Lý do, ghi rõ từng phía:
  - Liverpool: trong 11 frame chỉ thấy shape dàn đều khu vực giữa sân, không thấy bóng ở 1/3 sân đối phương, không thấy cầu môn nào — không đủ dữ liệu để ghi FINAL-THIRD PROBING.
  - City: trong 11 frame không thấy shape nén gần cầu môn nào, không thấy goal-side block — không đủ dữ liệu để ghi COMPACT BLOCK.
  - Ép một cặp khác nhau giả tạo (ví dụ tự đặt "BUILD-UP vs CONTAINMENT") khi bóng còn không phân giải chắc sẽ vi phạm luật trung thực. Đúng luật phase thì cặp thật luôn khác nhau, nhưng cửa sổ này không cho đủ dữ liệu để đọc cặp đó — ghi là giới hạn phương pháp, chuyển sang pass 2 kiểm chứng bằng clip liên tục.
- **Lệch so với nhãn W7:** dossier § W7 mô tả Liverpool tấn công cầu môn City (góc trên-phải) với City block nén sâu, và cầu thủ Liverpool giang tay ở t=5110. Trong cửa sổ 5100–5110 tách 1fps của vòng này: (1) không có cầu môn nào lọt frame, chỉ có vòng tròn giữa sân — không xác nhận được final-third; (2) cử chỉ giơ tay quan sát được ở ~5109–5110 thuộc về cầu thủ ÁO XANH NHẠT (phía phải/dưới-phải frame), không phải áo đỏ như dossier ghi — ở 360p/1fps không loại trừ được khả năng lệch mẫu 1 giây hoặc dossier dùng frame khác, nên ghi là MÂU THUẪN CHƯA GIẢI, không ghi dossier sai và không ghi vòng này sai. Cần phía chiến thuật đối chiếu lại frame gốc của họ cho t=5110.
- **Cử chỉ giơ tay không phải ăn mừng:** không có cụm ăn mừng, không có bóng trong lưới trong frame — outcome UNKNOWN, khớp cảnh báo của dossier (không nhầm thành bàn thắng).

## Kết luận vòng 6

1. W2 khớp định tính ở đoạn A: Liverpool FINAL-THIRD PROBING (bóng tới mép arc, di chuyển ngang/vào trong, không xuyên line, không sút) đối đầu City COMPACT BLOCK (xanh nhạt goal-side, nén gần arc, 0 lần rời block press trong 6 frame). Tiêu chí L12 (probing vs penetration) và L14 (compact block) đều có thêm một ca xác nhận độc lập.
2. W7 KHÔNG xác nhận được trong cửa sổ 5100–5110 ở 1fps: chỉ thấy giữa sân, không thấy final-third hay block; cử chỉ giơ tay thuộc về áo xanh nhạt chứ không phải áo đỏ như dossier. Đây là ca lệch cửa sổ/actor cần kiểm chứng lại bằng clip liên tục (pass 2), không phải bằng chứng bác bỏ W7 — dossier có thể đã xem frame khác hoặc cửa sổ khác trong cùng tình huống.
3. Không có bàn thắng nào trong cả hai đoạn. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong cả hai đoạn (không có sút nào của đội nào) — không phải "Liverpool không ghi bàn". Tỉ số chung cuộc: UNKNOWN — hai đoạn đều không có scorebug, không có graphic tỉ số nào.
4. Thủ môn: đoạn A có hình áo xanh lá nhỏ gần đường cầu môn trên-trái ở a_f0001–a_f0003 nhưng chưa xác nhận là GK (không đọc được số áo, không thấy tư thế set/dive rõ) — ghi ở mức "hình nghi GK, chưa xác nhận", không dùng làm dữ liệu GK. Đoạn B: GK hai đội đều CHƯA QUAN SÁT (không cầu môn nào lọt frame).
5. Giới hạn: hướng tấn công tổng thể của đoạn B không khóa được (không cầu môn nào lọt frame); cầu thủ nằm sân ở a_f0004 nguyên nhân UNKNOWN; bóng ở đoạn B không phân giải chắc nên không class chuyền nào được gán.
