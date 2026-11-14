# File 70 — Não bóng đá: chỉ mục toàn bộ kiến thức cốt lõi

Ngày cập nhật: 2026-11-14. Đây là chỉ mục, không phải bản sao toàn bộ kiến thức.
Nguyên tắc: mỗi mục ghi rõ file nguồn, trạng thái (ĐÃ CÓ / MỘT PHẦN / CHƯA CÓ / PROVISIONAL / SINGLE-SOURCE), và cái gì chưa được phép kết luận. Không ghi "toàn bộ kiến thức" rồi để trống bên trong.

## 1. Luật chơi — nguồn sự thật là IFAB, không phải trí nhớ
- Full 17 luật 2025/26, tóm tắt + đối chiếu engine: file 69.
- Điểm hay bị nhớ sai nhất, phải kiểm tra trước khi code: việt vị chỉ là vị trí thì không phạm lỗi; không việt vị từ phát bóng/ném biên/phạt góc; thủ môn 8 giây thành phạt góc, không phải đá phạt gián tiếp; đá phạt gián tiếp phải chạm người khác mới tính bàn; vai không phải tay.
- Chưa khóa: bản 2026/27 (ném biên/phát bóng đếm 5 giây, chỉ đội trưởng bắt buộc từ 2027) — cần đối chiếu bản gốc trước khi đưa vào engine.

## 2. Sân, bóng, thời gian — số cố định
- Sân quốc tế 100-110 x 64-75m, cầu môn 7,32 x 2,44m, khu phạt đền 16,5m, khu cầu môn 5,5m, chấm phạt đền 11m, vòng tròn/vòng cung 9,15m: file 69 Luật 1.
- Engine dùng 110 x 68m, 30 tick/giây, 90 phút: engine/src/sim.ts.
- Bóng: vật lý trọng lực 9,81, Magnus, nảy: engine/src/ball-physics.ts. Bóng hỏng, áp suất, chu vi: chỉ cần khi mô phỏng thiết bị, không cần cho sim hiện tại.

## 3. Vị trí, vai trò, đội hình theo phase — hệ đã có, không làm lại
- Position ≠ Role: vị trí là đứng ở đâu, vai trò là làm gì, expected = position base + role boost, chỉ residual mới đọc là phong độ: file 52.
- Formation là hàm của phase: 4-2-3-1 chỉ là nhãn xuất phát, build-up/progression thành 3-2-5, tấn công có tổ chức thành 2-2-6, chuyển đổi phòng ngự thành 2-3-5, phòng ngự có tổ chức thành 4-4-2: file 55.
- Hàng 6 trong 2-2-6 phân rã thành đúng 4 class: 2-2-2, 3-3, 4-2, 2-4: file 55. Bằng chứng Pep all-out 3-1-3-3 là single-source, không ép map slot.
- Phase state theo cặp đội (PROVISIONAL, chưa có bằng chứng trận thật, trigger switch BLANK, không khóa engine): file 87.
- Vị trí thử nghiệm chưa khóa: Bruno ML và Zirkzee MC không tới 88, Bruno không phải tiền vệ biên, phải loại khỏi ứng viên biên: ghi chú trong MEMORY, chưa thành file, chưa được QC.

## 4. Hành động, cờ, phase, event — hệ đo
- Cờ success/failed là tương đối theo expectation, cờ trần không ghi expectation là cấm dùng: file 54.
- Pass classes: một chuyền đúng một class, transition ưu tiên 0, escape, build-up, circulation, progression, final-third, pressEscape là FLAG không phải class: file 61.
- Event list theo file 66: Layer 0 bắt buộc có thời gian, phase, đội, tên cầu thủ thật, hành động, x/z, kỳ vọng, kết quả, nguồn; Layer 1 stats kèm mẫu số + phase + nguồn; Layer 2 chuỗi nhân quả + verdict hệ thống. Thiếu trường nào thì event đó là BLANK, không bịa.
- Gánh = giải thoát: đồng đội được giải thoát khỏi nhiệm vụ mặc định, tính theo tình huống, không cộng dồn: file 53.
- Thể lực: gauge V3, công thức fatigueFactor = 0,55 + 0,45 x energy/100, chấn thương x0,5: file 67.

## 5. Stats có ý nghĩa, không phải stats rác — doctrine
- Một thông số có nghĩa chỉ khi qua đủ 7 test: ngữ cảnh, mẫu số đúng, so với kỳ vọng, đổi được quyết định, không double-count, gắn nguồn, thiếu thì BLANK không phải 0/proxy: file 62.
- Base stats động: chỉ lưu base kèm nguồn/mô hình/mùa/ngày, derived tính lúc đọc: file 42.
- Stats theo phase: game stats chỉ là INIT, metrics kèm exposure + nhãn TESTED/UNTESTED, exposure thấp thì shrinkage về prior giải: file 45.
- M01-M100 cầu thủ và T01-T100 đội, mỗi metric có công thức và nguồn (engine / FM / proxy / event log / tracking-only = null): file 31/39/47.
- Chuỗi nhân quả quyết định: tấn công tạo xG → thực thi xGoT-xG → dứt điểm G-xGoT, tổng đúng bằng G-xG; phòng ngự khối lượng → chất lượng xGA/cú sút → thủ môn xGA-GA; luck = điểm - xPts: file 47.

## 6. Đánh giá hệ thống chiến thuật — không so tactic khi chưa có kết quả thật
- Verdict so với kỳ vọng từ sức mạnh, tách PROCESS với OUTCOME, ngưỡng 3 bậc và luck 5 là provisional, dưới 5 trận là INCONCLUSIVE: file 57.
- Lệnh tạm dừng 2026-10-30: không so sánh tactic, không kết luận tactic nào tốt hơn cho tới khi ba nói tiếp. Ưu tiên là logic + engine gần thực tế kiểu FIFA, khắc nghiệt hơn FIFA, có hao hụt thể lực, di chuyển không bóng, tranh chấp, sai lầm khi mệt, chấn thương khi kiệt sức.
- Video phân rã: claims cần phase + bằng chứng, verdict CÓ/THIẾU/SAI/GIAI_QUYET, một video không lật mô hình, node cần N=3 nguồn độc lập mới established (provisional): file 56.
- Pattern mới từ dossier 87–91 (tất cả PROVISIONAL, single-source, chưa thành luật chung, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục H–I, không sao chép vào đây): file 87 (Dorgu phá low block), file 88 (pressing kèm người), file 89 (Howe gegenpressing), file 90 (bình luận quản trị, 0 pattern), file 91 (Carrick, 0 pattern).
- Dossier 92–96 (0 pattern mới, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục J–K, không sao chép vào đây): file 92 (PSG phá low block Arsenal, thất bại), file 93 (Brentford B phá low block, bài tập), file 94 (Brentford B phá low block, bản trích bài tập, trigger counter-pressing một phần), file 95 (Carrick, 0 pattern), file 96 (Baleba, 0 pattern).
- Dossier 97–101 (1 pattern mới một phần LB-3, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục L–M, không sao chép vào đây): file 97 (Pháp phá low block, LB-3 một phần), file 98 (xếp hạng chân sút phạt, 0 pattern), file 99 (counter-pressing ném biên, clip không lời, 0 pattern), file 100 (Bayern mid/low block, bài tập, 0 pattern), file 101 (Carrick, phê phán hệ thống, 0 pattern).
- Dossier 102–106 (0 pattern mới, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục N–O, không sao chép vào đây): file 102 (MU trước Man City 10 người, chẩn đoán lỗi, 0 pattern), file 103 (cánh trái Shaw – Rashford trước Everton, giả thuyết một trận, 0 pattern), file 104 (Mainoo mở khóa tuyến giữa, giả thuyết, 0 pattern), file 105 (Barcola vào Liverpool của Iraola, đề xuất, 0 pattern), file 106 (Baleba vào MU của Carrick, đề xuất / thương vụ được báo cáo, 0 pattern).
- Dossier 107–111 (1 pattern mới LD-1 phía phòng ngự low block, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục P–Q, không sao chép vào đây): file 107 (Real Madrid phá defensive block Leipzig, 0 pattern), file 108 (kim cương trung lộ Barcelona, video không lời, 0 pattern), file 109 (Arsenal phá mid-block Lille, 0 pattern), file 110 (podcast set piece Kapoor, cùng khách mời file 82 nên không tính nguồn độc lập thứ hai cho E1, 0 pattern), file 111 (low block World Cup 2026, LD-1 mới PROVISIONAL).
- Dossier 112–115 (0 pattern mới, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục R–S, không sao chép vào đây): file 112 (ném biên tạo cơ hội, khái niệm chung đã có, 0 pattern), file 113 (nguyên tắc phòng ngự hàng thủ 4 người, 0 pattern), file 114 (khởi động Como 1907, không transcript, 0 pattern), file 115 (hướng dẫn khởi động tiếng Đức, 0 pattern).
- Dossier 116–120 (3 pattern PROVISIONAL mới ở mức mô tả, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục T–U, không sao chép vào đây): file 116 (phản công Georgia 3-5-2 của David Webb, CA-1 mới PROVISIONAL), file 117 (Nagelsmann vs Paraguay, tham chiếu cùng nguồn cho LD-1, 0 pattern), file 118 ("Klopp's Germany" chưa xác định thật/giả định/mô phỏng, 0 pattern), file 119 (Arteta tấn công biên phá low block, LB-4 mới PROVISIONAL), file 120 (Man City xoay vị trí + tấn công biên vs Sunderland 4-4-2, LB-5 mới PROVISIONAL).
- Dossier 121–125 (8 pattern PROVISIONAL mới một phần, A5 có nguồn độc lập thứ hai, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục V–W, không sao chép vào đây): file 121 (Barcelona phá mid-block Sevilla, 0 pattern), file 122 (Barcelona "Win It, Then Attack", TR-2 mới PROVISIONAL), file 123 (taxonomy 8 hệ thống pressing, GP-3 + PR-5 mới PROVISIONAL), file 124 (pressing tiền vệ, PR-6 + W-2 mới PROVISIONAL), file 125 (Cifuentes tấn công mid-block, RD-1 + SW-1 + WT-1 mới PROVISIONAL, A5 lên 2 nguồn).
- Dossier 126–130 (8 pattern PROVISIONAL mới một phần, PR-5 có nguồn độc lập thứ hai, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục X–Y, không sao chép vào đây): file 126 (Barcelona pressing Aston Villa, SK-1 + MR-1 mới PROVISIONAL, PR-5 lên 2 nguồn), file 127 (PSG phá build-up/kèm lai Man City, CP-1 + RT-1 mới PROVISIONAL), file 128 (Leeds phá build-up Spurs, PR-7 + FL-1 + RD-2 mới PROVISIONAL), file 129 (bài tập chuyển đổi Hertha Berlin, 0 pattern), file 130 (MU vs Chelsea, W-3 cảnh báo mới PROVISIONAL).
- Dossier 131–135 (4 pattern PROVISIONAL mới một phần, CA-1 có nguồn độc lập thứ hai, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục Z, không sao chép vào đây): file 131 (Mourinho tactical glitch, không lời thoại, tiêu đề quét sai nên nhãn gần lỗ hổng 4 không còn đúng, 0 pattern), file 132 (bài tập Barcelona 5v3 kèm chuyển đổi, 0 pattern), file 133 (taxonomy 10 hệ thống build-up, RD-3 + DB-1 mới PROVISIONAL, CA-1 lên 2 nguồn), file 134 (Fabregas nhận bóng mở người half-turn, OP-1 mới PROVISIONAL), file 135 (Chelsea vs Man Utd 2-0, LB-6 mới PROVISIONAL; đính chính file 130: Rogers là cầu thủ Chelsea, ghi bàn tại Stamford Bridge).
- Dossier 136–140 (11 pattern PROVISIONAL mới một phần, B4 có nguồn độc lập thứ hai, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục BB–CC, không sao chép vào đây): file 136 (quy tắc ra quyết định của số 6, DM-1 mới PROVISIONAL; đính chính tiêu đề quét sai lần thứ hai, nhãn khớp lỗ hổng 3 không còn đúng), file 137 (điểm yếu của các HLV, OT-1 + ST-1 + PR-8 + LD-2 + W-4 cảnh báo + FB-1 + CR-1 + DT-1 mới PROVISIONAL; mọi tuyên bố 2026 đều là claim chưa kiểm chứng), file 138 (Hürzeler / Brighton, VA-1 mới PROVISIONAL; đề xuất bổ nhiệm chưa kiểm chứng), file 139 (bình luận Man Utd tệ nhất, tên HLV không xác định được, 0 pattern), file 140 (Barcelona push-pull, PP-1 mới PROVISIONAL, B4 lên 2 nguồn; transcript lặp từ 2:53).
- Dossier 141–145 (11 pattern PROVISIONAL mới một phần, SW-1 lên 3 nguồn, B4 lên 3 nguồn, PP-1 lên 2 nguồn, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục DD–EE, không sao chép vào đây): file 141 (Flick phá pressing cao 4-4-2, PB-1 mới PROVISIONAL, video không lời thoại), file 142 (Zabaleta nguyên tắc hậu vệ biên, IF-1 + FB-2 mới PROVISIONAL; đính chính tiêu đề quét sai lần thứ ba — Zabaleta chứ không phải Machín, không phải back three), file 143 (Flick/Barcelona, MF-1 + RD-4 + PR-9 + CP-2 mới PROVISIONAL, SW-1/B4/PP-1 thêm nguồn; "Rodri"/"Gordon" là claim chưa kiểm chứng, 168 bàn chính video tự nghi ngờ), file 144 (Chelsea 5-1 Bournemouth theo video, GR-1 + OL-1 mới PROVISIONAL, SW-1 lên 3 nguồn; mọi tuyên bố 2026 đều là claim chưa kiểm chứng), file 145 (Iraola hybrid pressing/counter-press, HP-1 + CP-3 mới PROVISIONAL; bổ nhiệm Iraola sang Liverpool chỉ là đề xuất của video, phần FM26 là mô phỏng trò chơi).
- Dossier 146–150 (11 pattern PROVISIONAL mới một phần, PR-2 có nguồn độc lập thứ hai, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục FF–GG, không sao chép vào đây): file 146 (xu hướng sút xa phá low block, LS-1 mới PROVISIONAL; số liệu Sics Atlas là claim chưa kiểm chứng, video không có nội dung bóng chết nên nhãn gần lỗ hổng 4 không còn đúng), file 147 (taxonomy 8 đội hình, RD-5 + RD-6 + WB-1 + CB-1 mới PROVISIONAL; RD-5 là shape rest defence 3-2-5 tường minh đầu tiên), file 148 (Arbeloa phá block/press 4-2, LB-7 mới PROVISIONAL; video không lời thoại, đính chính tiêu đề quét sai lần thứ tư — Arbeloa ở Fulham, không phải Real Madrid), file 149 (Brighton phơi bày Arsenal, ZM-1 + CO-1 + DR-1 mới PROVISIONAL, PR-2 lên 2 nguồn; CO-1 là pattern phạt góc tấn công chi tiết đầu tiên; tên "Bruno"/"Andres" chưa xác định được), file 150 (Como phơi bày Man Utd, ZN-1 + RT-2 mới PROVISIONAL; mọi tuyên bố trận đấu/thống kê đều là claim chưa kiểm chứng, tên "Santos" rất có thể là lỗi phụ đề).
- Dossier 151–155 (10 pattern PROVISIONAL mới một phần, SW-1 lên 4 nguồn, B4 lên 5 nguồn, không lỗ hổng nào đóng hoàn toàn — nội dung chi tiết chỉ ở file 86 mục HH–II, không sao chép vào đây): file 151 (Carrick phá pressing kèm người, PB-2 mới PROVISIONAL, video không lời thoại), file 152 (taxonomy 24 thuật ngữ, RD-7 mới PROVISIONAL, SW-1 lên 4 nguồn, B4 lên 4 nguồn), file 153 (Chelsea–Arsenal, FK-1 + W-5 cảnh báo mới PROVISIONAL; tỉ số chung cuộc không nêu bằng số, Chelsea dưới 0,5 xG là claim chưa kiểm chứng), file 154 (Arsenal–Man City Community Shield, MB-1 mới PROVISIONAL, PR-2 chỉ thêm tham chiếu cùng nguồn @FootballMeta), file 155 (masterclass Thiago, MZ-1 + AN-1 + FP-1 + OT-2 + IO-1 mới PROVISIONAL, B4 lên 5 nguồn; lời kể trực tiếp của cầu thủ từng chơi cùng Messi).
- Kênh chiến thuật: 12 kênh gốc + 5 bổ sung, dossier ở channels-progress-2026-10-30.md, Flick/Bayern đã INCONCLUSIVE, Zekko và 6-12 chưa làm xong, diagram PNG chưa giao được do browser không lưu được file.

## 7. Engine hiện tại — cái gì đã chạy, cái gì chưa
- Một match engine duy nhất, không sim song song thứ hai, visualization chỉ đọc output engine: chốt 2026-10-31.
- Đã có: ball flight, pass lead point + scorer tương đối, sút pre-roll v1, thẻ roll từng lỗi, pressing credit siết lại, vx/vy từng cầu thủ.
- Số đo mới nhất: bàn 3,00, sút 32, chuyền 74,5%, việt vị 6,6, vàng 4,00 — xem study §3.4 và compare-1h-synthesis.md.
- Chưa có: GK subsystem nối vào trận, jockeying/blocking, đá phạt trực tiếp sút thật, ném biên/phát bóng event, bóng rơi, handball, DOGSO/SPA, thay người, hiệp phụ/luân lưu, 10v11 sau thẻ đỏ.
- Motion: 24 clip Mixamo, không clip trượt đất thật, không GK dive, không nhận bóng hông/sau lưng, không pressing clip riêng: viewer-3d/action-atlas-atomic.md.

## 8. Dữ liệu thật — đội, cầu thủ, mùa giải
- Top 50 CLB châu Âu theo hệ số UEFA 5 năm + 20 ĐTQG theo FIFA 07/10/2026, kèm HLV/sơ đồ/lối chơi/trụ cột, và 4 mâu thuẫn cần xác minh chính thức: file 37.
- MU mùa 2026/27 thật: khởi đầu tệ nhất 34 năm, lỗi dẫn tới bàn chưa có số Opta chính xác, không được bịa số, không lấy số mùa trước bác nhận định của ba: file 38.
- Player DB FM84: attributes/vai trò/phong độ/proficiency, thiếu thì BLANK, không lấy 0 làm proxy.
- Club strength file 22, bảng MW8, team performance file 60: A1 xPts MAE 4,80, A2 MAE 2,90, baseline teamIndex cũ MAE 2,25, còn chờ ba quyết giữ trần 0,5 hay nới trần.

## 9. Cái gì CHƯA có trong não — ghi rõ để không tưởng là có
- Chi tiết từng giải đấu: luật thay người riêng từng giải, VAR protocol từng giải, luật trẻ em/sân nhỏ/futsal/bóng đá nữ khác luật 11 người nam.
- Chiến thuật từng HLV từng mùa, từng trận cụ thể: chỉ có file 37 tổng quan, chưa có phân rã từng trận.
- Dữ liệu tracking thật (tọa độ từng giây): chưa có, sample timeline hiện tại là SAMPLE_ONLY_NOT_REAL_DATA.
- Y học thể thao chi tiết: chấn thương theo loại, hồi phục theo ngày, tải tập luyện — chỉ có mô hình energy/injury đơn giản trong sim.
- Luật trọng tài nâng cao: tín hiệu cờ chi tiết, quản lý trận đấu, xử lý sự cố khán giả/sân bãi — không cần cho sim, chỉ cần khi làm module trọng tài.

## 10. Cách dùng não này khi làm việc tiếp theo
- Trước mọi việc dự án: đọc lại cả hai nguồn instruction (Drive .instruction + repo officialneaven/instructions), mở CYCLE, LAP-10X, audit theo vòng, QC độc lập, chưa đủ vòng thì giữ Not done.
- Khi code luật nào: mở file 69, đọc luật đó, rồi mở bản gốc IFAB luật đó, rồi mới code, rồi test bằng số đo, không code theo trí nhớ.
- Khi đo stats nào: mở file 62 và 66, kiểm tra mẫu số, phase, nguồn, expectation, rồi mới kết luận.
- Khi ba gửi video/kênh mới: xử lý ở chat Chiến thuật này, phân rã theo file 56, không gộp verdict theo kênh, không kết luận tactic khi đang tạm dừng.
