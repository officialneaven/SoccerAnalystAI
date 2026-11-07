# Vòng 07 — Đoạn t=1500–1510 + t=2395–2405 (W3 progression + W4 back-pressure carry #11)

- Nguồn: video City–Liverpool, frames tự tách 1fps `vong-07/frames/a_f0001–a_f0011.jpg` (ffmpeg `-ss 1500 -t 11 -vf fps=1`; quy ước a_f0001≈1500, a_f0011≈1510) và `b_f0001–b_f0011.jpg` (`-ss 2395 -t 11 -vf fps=1`; b_f0001≈2395, b_f0011≈2405). Sai số mẫu 1fps so với mốc dossier có thể ±1 giây (cùng quy ước các vòng trước).
- Luật ghi: thời gian video (không có scorebug/đồng hồ live); mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định); chỉ ghi điều thấy trong frame. Chữ trên board quảng cáo (QNET, Asahi, Emirates, ETIHAD) không phải dữ liệu trận đấu.
- File chiến thuật mới cho vòng 07: CHƯA CÓ file `tactics-vong-07.md` tới cuối vòng này (tactics/ mới nhất vẫn là vòng 06). Vòng này vì vậy đối chiếu nhãn W3/W4 trong CYCLE.md và dossier `analysis/learning-full-match-city-liv.md` (§ W3, § W4, L2, L4, L9) bằng frame hệ thống, không bịa nội dung chiến thuật.
- Kết quả tổng: đoạn A KHỚP nhãn W3 ở mức định tính (City triển khai từ vòng tròn giữa sân tới mép arc, Liverpool chỉ có approach một phía, không có clamp 2 người); đoạn B KHỚP mẫu back-pressure carry của W4 về cơ chế (carrier giữ bóng qua 5 frame cận dù presser ngay sau lưng/bên), nhưng MÂU THUẪN số áo: dossier ghi Liverpool #11, còn frame cận b_f0006/b_f0008 đọc được dạng "23" ở lưng áo — ghi là mâu thuẫn chưa giải, không kết luận dossier sai và không đổi tên cầu thủ.

## Đoạn A — t=1500–1510 (W3)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 1500 (a_f0001) | Góc rộng live: vòng tròn giữa sân ở giữa frame. Cầu thủ áo xanh nhạt dàn quanh vòng tròn và hai phía; cầu thủ áo đỏ xen kẽ. Bóng ở 360p không phân giải chắc từng frame nên hướng triển khai đọc từ shape + camera, không bịa đường chuyền | Frame tự tách a_f0001 |
| 1501 (a_f0002) | Góc rộng live, bố cục gần như f0001, camera dịch nhẹ. Cụm xanh nhạt vẫn quanh giữa sân; có cầu thủ đỏ ở gần cụm xanh nhạt phía trung tâm (approach một phía, xem cặp state) | Frame tự tách a_f0002 |
| 1502 (a_f0003) | Camera lia: vòng tròn giữa sân dịch sang phải frame, cụm xanh nhạt dịch theo hướng cầu môn phía trái-trên. Chưa thấy cầu môn nào, chưa có sút | Frame tự tách a_f0003 |
| 1503 (a_f0004) | Góc cầu môn phía trái-trên bắt đầu lọt frame (vạch vòng cấm + arc). Cụm xanh nhạt đã tiến gần khu vực đó; cầu thủ đỏ lùi về phía goal-side. Chưa có bóng vào trong vòng cấm một cách chắc chắn, chưa có sút | Frame tự tách a_f0004 |
| 1504 (a_f0005) | Arc vòng cấm ở góc trên-trái rõ hơn; hình áo xanh lá nhỏ đứng gần đường cầu môn phía trái (ghi ở mức "hình áo xanh lá gần cầu môn", chưa xác nhận là GK — xem players P3). Cầu thủ xanh nhạt ở giữa-phải frame, cầu thủ đỏ ở phía phải | Frame tự tách a_f0005 |
| 1505 (a_f0006) | Cầu môn phía trái rõ hơn (lưới + board Emirates sau cầu môn). Hình áo xanh lá vẫn gần cầu môn trái; cụm xanh nhạt ở giữa frame, đỏ ở phía trên-phải. Không sút, không bóng vào vòng cấm chắc chắn | Frame tự tách a_f0006 |
| 1506 (a_f0007) | Bố cục gần như f0006: arc + cầu môn trái, hình áo xanh lá gần cầu môn, xanh nhạt giữa frame, đỏ phía phải. Không có pha xuyên line nào phân giải rõ | Frame tự tách a_f0007 |
| 1507 (a_f0008) | Board chuyển sang Asahi; cầu môn trái vẫn trong frame, hình áo xanh lá gần cầu môn. Xanh nhạt giữa frame, đỏ phía phải-trên. Không sút | Frame tự tách a_f0008 |
| 1508 (a_f0009) | Góc rộng live cuối cùng của đoạn: cầu môn trái + arc vẫn trong frame; cầu thủ đỏ ở góc dưới-phải đang chạy, xanh nhạt ở giữa frame. Vẫn không có sút, không có bóng vào vòng cấm chắc chắn — chuỗi rộng kết thúc mà chưa thành final-third penetration | Frame tự tách a_f0009 |
| 1509–1510 (a_f0010–a_f0011) | CUTAWAY: cận cảnh mặt HLV (board "LIVERPOOL" phía sau). Không có bóng, không có cầu thủ đang chơi bóng trong frame → LOẠI RA, không trích state, không dùng để kết luận diễn biến sau f0009 | Frame tự tách a_f0010–a_f0011 |

### Cặp state đoạn A

- **Suốt 1500–1508 (frame rộng): (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH).** Cặp giữ nguyên suốt 9 frame rộng.
  - City — đo từ dữ liệu của chính City: shape xanh nhạt dịch chuyển lãnh thổ từ quanh vòng tròn giữa sân (f0001–f0003) tới khu vực mép arc/cầu môn phía trái-trên (f0004–f0009); camera lia theo cùng hướng là bằng chứng phụ cho hướng triển khai. Chưa đủ tiêu chí PENETRATION (không có bóng vào trong vòng cấm chắc chắn, không có sút) và chưa đủ tiêu chí PROBING thuần (bóng vẫn đang tiến lãnh thổ, không phải giữ bóng chờ ở final-third) — nên PROGRESSION là nhãn đúng cho cả chuỗi rộng.
  - Liverpool — đo từ dữ liệu của chính Liverpool: áo đỏ ở gần cụm xanh nhạt ở đầu đoạn (f0001–f0002) theo hướng tiếp cận một phía, sau đó lùi dần về phía goal-side khi City tiến lên (f0004–f0009); KHÔNG có frame rộng nào cho thấy 2 cầu thủ đỏ cùng kẹp một carrier (clamp) — số lần clamp quan sát được = 0. Khoảng cách presser–carrier tính bằng mét = BLANK (360p/1fps không đo chắc ngưỡng 5m), nên "single-side approach" ở đây là phân loại định tính, không phải đo khoảng cách.
- **Sau cutaway (1509–1510): state hai đội = UNKNOWN.** Chuỗi rộng bị cắt ở f0009; việc City có chuyển sang PROBING hay PENETRATION sau đó là CHƯA QUAN SÁT, không suy từ cutaway HLV.
- **Khớp W3:** nhãn dossier § W3 (City PROGRESSION, Liverpool SINGLE-SIDE PRESS APPROACH, không clamp) được xác nhận ở mức định tính bởi cả hai phía độc lập. Điểm bổ sung so với dossier: chuỗi rộng thực tế đi xa hơn "quanh vòng tròn giữa sân" — tới mép arc nhưng dừng trước penetration; dossier mô tả điểm bắt đầu, vòng này ghi toàn bộ hành trình tới điểm cắt.

## Đoạn B — t=2395–2405 (W4)

### Diễn biến theo giây video

| Video t | Diễn biến | Nguồn |
|---|---|---|
| 2395 (b_f0001) | Góc rộng live: hai đội dàn ở khu vực giữa sân, arc vòng cấm ở mép phải frame. Bóng không phân giải chắc; có hình áo đen giữa sân (khả năng là trọng tài, không xác nhận vai trò từ 1 frame) | Frame tự tách b_f0001 |
| 2396 (b_f0002) | Góc rộng live: vòng tròn giữa sân ở phía trái frame. Bóng lộ ở khu vực dưới-trái frame; cầu thủ đỏ ở ngay trên-phải bóng, cầu thủ xanh nhạt ở phía trái-sau đang bám theo | Frame tự tách b_f0002 |
| 2397 (b_f0003) | Góc rộng live: bóng vẫn ở khu vực dưới-trái; cầu thủ đỏ ở ngay trên-phải bóng (tư thế đang mang bóng), cầu thủ xanh nhạt ở phía trái-sau. Tính liên tục giữa carrier rộng này và carrier cận ở f0004+ KHÔNG chứng minh được ở 360p — ghi là hai lát cắt của cùng cửa sổ, không gộp thành một cầu thủ đã xác nhận | Frame tự tách b_f0003 |
| 2398 (b_f0004) | Cận live (KHÔNG phải cutaway: vẫn thấy bóng + cả hai đấu sĩ + mặt sân): cầu thủ đỏ tóc vàng mang bóng ở giữa frame, bóng ngay trước chân; hậu vệ City áo xanh nhạt ở phía trái, hơi sau lưng carrier; một cầu thủ xanh nhạt khác ở phía sau-phải, xa hơn | Frame tự tách b_f0004 |
| 2399 (b_f0005) | Cận live: carrier đỏ tóc vàng vẫn giữ bóng ở chân, thân hơi nghiêng che bóng; hậu vệ xanh nhạt ở phía trái, sát bên/sau lưng carrier, chưa có pha tắc bóng trước mặt nào | Frame tự tách b_f0005 |
| 2400 (b_f0006) | Cận live: carrier quay lưng về camera, số áo đọc được dạng "23" (xem mâu thuẫn dưới); bóng ở phía trước-phải carrier trên mặt sân; hậu vệ xanh nhạt ở phía trái-sau, rất sát carrier — đúng hình thái back-pressure (press từ sau lưng/bên, carrier che bóng bằng thân) | Frame tự tách b_f0006 |
| 2401 (b_f0007) | Cận live: carrier đỏ vẫn đứng vững, di chuyển sang phải frame; hậu vệ xanh nhạt ở phía trái đã tụt lại/mất thăng bằng tương đối, không còn sát carrier như f0006. Bóng không phân giải chắc trong frame này, nhưng carrier vẫn là người chủ động di chuyển, không có cảnh bị cướp bóng | Frame tự tách b_f0007 |
| 2402 (b_f0008) | Cận live: carrier đỏ (lưng áo đọc dạng "23") chạy tách khỏi camera, bóng ở mép dưới frame phía trước carrier; hậu vệ từng press đã ra ngoài frame trái; một cầu thủ xanh nhạt khác ở phía phải frame có cử chỉ chắp tay trước ngực (nội dung giao tiếp = UNKNOWN, không ghi là appeal hay vỗ tay). Carrier KHÔNG bị cướp bóng trong bất kỳ frame cận nào tới đây | Frame tự tách b_f0008 |
| 2403 (b_f0009) | CUTAWAY: cận cảnh lưng áo City đọc được "KHUSANOV 45". Không có bóng, không có đối thủ trong frame → LOẠI RA khỏi state trận đấu; KHÔNG dùng để kết luận cầu thủ này là hậu vệ press ở f0004–f0008 (tính liên tục không chứng minh được) | Frame tự tách b_f0009 |
| 2404–2405 (b_f0010–b_f0011) | CUTAWAY: cận cảnh mặt/upper-body cầu thủ City (f0011 đọc được logo City + "ETIHAD AIRWAYS" trên áo). Không có bóng, không có diễn biến sân → LOẠI RA | Frame tự tách b_f0010–b_f0011 |

### Cặp state đoạn B

- **Lát rộng 2395–2397: (Liverpool MIDFIELD CARRY, City SINGLE-SIDE TRACKING).** Liverpool: áo đỏ ở ngay cạnh bóng ở khu vực dưới-trái frame (f0002–f0003), di chuyển cùng bóng. City: áo xanh nhạt bám theo từ phía trái-sau, không có cầu thủ thứ hai kẹp cùng lúc. Cặp khác nhau, mỗi phía đọc từ dữ liệu của chính mình.
- **Lát cận 2398–2402: (Liverpool BACK-PRESSURE CARRY, City BACK-PRESSURE DEFENDING).** Liverpool: carrier giữ bóng qua 5 frame cận liên tiếp dù presser ngay sau lưng/bên (f0004–f0008), không bị cướp bóng lần nào — đúng mẫu back-pressure carry của dossier (L4/L9), và là ca thứ ba sau OP-4 Dalot và W4-gốc. City: chỉ có MỘT presser sát carrier trong các frame cận (cầu thủ xanh nhạt thứ hai ở f0004 ở phía sau-phải, xa, không tham gia kẹp); presser tiếp cận từ sau lưng/bên, không có pha tắc bóng trước mặt nào trong 5 frame.
- **Sau cutaway (2403–2405): outcome của pha 1v1 = UNKNOWN.** Tinh chỉnh so với dossier (ghi outcome UNKNOWN chung): trong chuỗi cận, carrier KHÔNG bị cướp bóng (tới f0008 carrier vẫn chủ động, presser đã tụt lại) — nhưng kết cục cuối (chuyền/sút/phạm lỗi/tiếp tục carry) không quan sát được vì broadcast cắt sang cận cảnh cầu thủ City. Ghi "không bị cướp bóng trong chuỗi cận + kết cục cuối UNKNOWN", không ghi "carrier thắng pha bóng".

### Mâu thuẫn số áo W4 — cần phía chiến thuật đối chiếu lại (chưa giải)

- Dossier § W4 ghi carrier là Liverpool #11 (áo đỏ, tóc vàng).
- Frame cận vòng này: lưng áo carrier ở b_f0006 và b_f0008 đọc được dạng "23" (hai chữ số, chữ số thứ hai dạng 3). Ở 360p không loại trừ tuyệt đối khả năng đọc nhầm do nhiễu/mờ, nhưng hai frame độc lập cùng cho dạng "23" nên không thể bỏ qua.
- Xử lý theo luật trung thực: vòng này ghi carrier là "cầu thủ Liverpool áo đỏ tóc vàng, số áo đọc dạng 23 (chưa frame-proven tuyệt đối, mâu thuẫn dossier #11)"; KHÔNG đổi dossier, KHÔNG đoán tên cầu thủ, KHÔNG gộp carrier này với bất kỳ cầu thủ #11 hay #23 nào khác trong trận. Chuyển vào pool kiểm chứng pass 2 (clip liên tục + đối chiếu frame gốc của dossier cho t=2400).

## Kết luận vòng 7

1. W3 khớp định tính ở đoạn A: City PROGRESSION từ giữa sân tới mép arc (f0001–f0009), Liverpool SINGLE-SIDE PRESS APPROACH với 0 lần clamp quan sát được; ranh giới progression→final-third được giữ chặt — arc lọt frame chưa đủ thành penetration khi không có bóng vào vòng cấm hay sút.
2. W4 khớp về cơ chế ở đoạn B: back-pressure carry giữ bóng qua 5 frame cận, presser sau lưng không tự động thắng bóng (L4 được thêm một ca xác nhận); đồng thời phát sinh mâu thuẫn số áo #11 (dossier) vs dạng "23" (frame vòng này) cần đối chiếu lại, không tự giải.
3. Phân biệt shot-type được làm rõ thêm: cận live 1v1 (b_f0004–b_f0008, còn thấy bóng + cả hai đấu sĩ) LÀ dữ liệu trận đấu; cận cảnh cầu thủ đơn lẻ sau đó (b_f0009–b_f0011, a_f0010–a_f0011, không bóng/không đối thủ) là cutaway và bị loại — xem params S3.
4. Không có bàn thắng nào trong cả hai đoạn. Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC trong cả hai đoạn — không phải "Liverpool không ghi bàn". Tỉ số chung cuộc: UNKNOWN — hai đoạn đều không có scorebug, không có graphic tỉ số nào.
5. Thủ môn: đoạn A chỉ có hình áo xanh lá gần cầu môn trái (chưa xác nhận là GK, như vòng 06); đoạn B không có GK nào lọt frame rộng/cận live. Mọi chỉ số GK từ vòng này = BLANK.
6. Giới hạn: khoảng cách presser–carrier (ngưỡng 5m) không đo được ở 360p/1fps; tính liên tục carrier rộng→cận ở đoạn B không chứng minh được; outcome cuối pha 1v1 đoạn B UNKNOWN do broadcast cắt cảnh.
