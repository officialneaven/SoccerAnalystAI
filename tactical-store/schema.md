# Schema kho chiến thuật — 13 nhóm, 118 chiều (v1, 2026-11-03)

Mục đích: một chiến thuật, sau khi trích từ video/bài phân tích, phải lưu đủ sâu để **engine sim sau này đọc thẳng được** — không chỉ để đọc chơi. Mỗi chiều là một field trong file JSON của tactic đó (xem `template.json`). Quy tắc chung cho mọi chiều:

- **BLANK** = nguồn không nói / không đo được. Ghi đúng chữ `BLANK`, không suy ra, không ghi 0, không dùng proxy.
- **PROVISIONAL** = có căn cứ trong nguồn nhưng chưa kiểm chứng độc lập, hoặc suy ra có ghi rõ suy luận. Mọi tham số lấy từ video đều PROVISIONAL, không khóa engine.
- **Claim của video ≠ sự thật đo được.** Dossier gốc là claim của video; tactic JSON giữ nguyên nhãn đó và ghi rõ loại nguồn (drill / trận thật / concept).
- **Position ≠ role (file 52).** Mọi vai trò ghi theo phase; role đổi theo phase thì ghi rõ từng phase.
- **Lý do chuyển phase (luật ba 2026-11-03).** Mọi switch state phải có lý do + bằng chứng; không có thì BLANK, không ghi switch trần.
- **Tư duy nhiều bước (luật ba 2026-11-03).** Mọi hành động ghi thêm: lý do/tư duy, bước tiếp theo nó chuẩn bị, và lối chơi nó phục vụ. Không ghi mechanics trần.
- Một tactic = một file JSON trong `tactics/`, tên `<số>-<kênh>-<tên-ngắn>.json`. Dossier văn bản gốc giữ nguyên trong `modern-football/`; JSON này là bản có cấu trúc của cùng tactic đó, không thay thế dossier.

## A. Định danh & provenance (8 chiều)

- **A01 tactic_id:** mã duy nhất, dạng `tac-<nguồn>-<số>` (vd `tac-galovic-075`).
- **A02 tên chiến thuật:** tên gọi theo video (giữ nguyên tên video nếu không có tên riêng).
- **A03 video_url:** link video gốc (YouTube hoặc nguồn khác).
- **A04 kênh / tác giả:** tên kênh + handle.
- **A05 ngày đăng + thời lượng:** ngày đăng video + độ dài (ghi cả hai nếu trang hiển thị lệch, như file 75: 9:36 vs 9:37).
- **A06 loại nguồn:** `drill` (bài tập mẫu) / `match` (phân tích trận thật) / `concept` (nguyên tắc khái quát) / `podcast` / khác. Loại nguồn quyết định giới hạn đọc (drill không suy ra shape thi đấu).
- **A07 dossier nguồn:** đường dẫn file dossier văn bản (vd `modern-football/75-*.md`).
- **A08 verdict + single-source:** verdict theo file 57 (ADDS_VALUE / AT_EXPECTATION / GOOD_SYSTEM_WEAK_SQUAD / MISFIT / INCONCLUSIVE) + có phải single-source không (N=3 theo file 56?).

## B. Lối chơi tổng thể (8 chiều)

- **B01 attacking identity:** đội này tấn công bằng cái gì (vd: đảo cánh rồi tạt, pressing ngược rồi đánh nhanh).
- **B02 defensive identity:** đội này phòng ngự bằng cái gì (block thấp, pressing cao, kèm người, zone).
- **B03 tempo:** nhanh / chậm / thay đổi theo phase (ghi rõ phase nào nhanh, phase nào chậm).
- **B04 risk profile:** chấp nhận rủi ro ở đâu (dâng cao, chuyền mạo hiểm, pressing gắt) và không chấp nhận ở đâu.
- **B05 nguyên tắc cốt lõi:** 3–5 nguyên tắc bất di bất dịch của lối chơi này (theo video).
- **B06 biến thể theo tỉ số:** dẫn / hòa / thua thì lối chơi đổi ra sao (ghi BLANK nếu video không nói).
- **B07 biến thể theo thời gian:** đầu trận / giữa trận / cuối trận có khác không (vd: cuối trận dẫn đủ bàn → control/recycle).
- **B08 đối thủ phù hợp / khắc chế:** lối chơi này hợp đánh đối thủ kiểu nào, sợ kiểu nào (chỉ ghi khi video nói hoặc có trận đối chứng).

## C. Phase & shape (10 chiều)

Các phase chuẩn: build-up, organised attack, defensive transition, organised defence, rest defence, set pieces (tấn công + phòng ngự tách riêng khi video tách).

- **C01 shape từng phase:** sơ đồ từng phase (vd build-up 3-5-2), ghi rõ nguồn là sơ đồ video hay suy ra.
- **C02 tempo từng phase:** nhịp từng phase (giữ bóng / đẩy nhanh / trì hoãn).
- **C03 width từng phase:** dùng biên tới đâu, biên nào là biên chính.
- **C04 depth từng phase:** đội dâng cao tới đâu, line cao nhất/thấp nhất.
- **C05 line height:** vị trí các tuyến (hậu vệ / giữa / tấn công) theo mét tương đối hoặc mô tả (cao/giữa/thấp) — số mét chỉ ghi khi đo được, không ước lượng thành số.
- **C06 compactness:** độ nén dọc + ngang của block (số người trong block, khoảng cách tuyến nếu có).
- **C07 chuyển phase trigger:** sự kiện nào làm đổi phase (mất bóng, giành bóng, bóng chết, đối thủ đổi shape).
- **C08 lý do chuyển phase:** theo luật ba: mỗi switch phải có lý do + bằng chứng (vd: dẫn đủ bàn → control/recycle, thủ nhẹ bảo toàn quân số). Không có thì BLANK.
- **C09 switch conditions:** điều kiện đủ để switch (không chỉ trigger — vd: vừa mất bóng VỪA còn người sau bóng mới counter-press).
- **C10 phase BLANK:** phase nào video không nói thì liệt kê ở đây, không suy ra từ sơ đồ xuất phát.

## D. Vị trí, bố trí, dàn trải (10 chiều)

- **D01 vị trí xuất phát từng tuyến:** vị trí đứng của từng tuyến khi bắt đầu phase (theo sơ đồ video).
- **D02 zone hoạt động từng vị trí:** mỗi vị trí được phép hoạt động trong vùng nào (biên/trung lộ, cao/thấp).
- **D03 hành lang di chuyển:** đường chạy chuẩn của từng vị trí (vd: wingback overlap theo biên, DM băng lên).
- **D04 khoảng cách giữa các tuyến:** dọc (hậu vệ–giữa, giữa–tấn công) và ngang (giữa các cầu thủ cùng tuyến) — chỉ ghi số khi đo được.
- **D05 width sử dụng:** đội dùng bao nhiêu chiều ngang sân, khi nào bung biên, khi nào thu hẹp.
- **D06 depth sử dụng:** đội dùng bao nhiêu chiều sâu, khi nào dâng, khi nào lùi.
- **D07 dàn trải khi có bóng:** spacing khi tấn công (ai giữ width, ai giữ depth, ai ở half-space).
- **D08 dàn trải khi mất bóng:** spacing khi phòng ngự (thu về đâu, block đặt ở đâu).
- **D09 rest-defence bố trí:** số người ở lại sau bóng + vị trí của họ (line nào, cách hàng tấn công bao xa) — không có số thì BLANK, không ghi nguyên tắc thay số.
- **D10 set-piece bố trí:** bố trí đá phạt / phạt góc / ném biên (nếu video nói; không thì BLANK).

## E. Vai trò theo phase (10 chiều)

- **E01 role từng vị trí × phase:** bảng: vị trí × phase → role (vd: DM ở build-up là người chuyền chéo dài; ở biến thể 2 là người băng biên tạt).
- **E02 role đổi theo phase:** role nào đổi khi đổi phase, đổi ở trigger nào.
- **E03 role chính / role phụ:** mỗi vị trí có role chính + role phụ khi tình huống đổi (vd: tiền đạo vừa dứt điểm vừa làm người nối).
- **E04 vai trò thủ lĩnh tổ chức:** ai là người tổ chức lối chơi (đọc trận, gọi switch, giữ nhịp).
- **E05 vai trò tự do (free role):** ai được phép rời vị trí, rời trong giới hạn nào.
- **E06 vai trò pressing:** ai press đầu tiên, ai press thứ hai, ai giữ shape.
- **E07 vai trò cover:** ai là người cover mặc định (nối nhóm I).
- **E08 vai trò transition:** ai là người đầu tiên phản ứng khi đổi trạng thái (giành bóng / mất bóng).
- **E09 vai trò set piece:** ai đá, ai chạy chỗ, ai ở lại (tách tấn công/phòng ngự nếu có).
- **E10 xung đột role:** khi hai role đòi cùng một người trong một tình huống thì ưu tiên cái nào (video có nói thì ghi, không thì BLANK).

## F. Việc cần làm — task theo role × phase (10 chiều)

- **F01 task list theo role × phase:** từng role, từng phase phải làm những việc gì (liệt kê, có thứ tự).
- **F02 thứ tự ưu tiên task:** khi không làm hết được thì bỏ task nào trước, giữ task nào.
- **F03 điều kiện bắt đầu task:** trigger nào thì bắt đầu task (vd: bóng tới chân, đối thủ dâng, đồng đội chạy).
- **F04 điều kiện kết thúc task:** khi nào thì task xong / chuyển task khác.
- **F05 tiêu chí hoàn thành:** làm sao biết task đạt (vd: chuyền tới đúng chân, tới đúng line, đúng thời điểm — chỉ ghi tiêu chí đo được, không ghi "đúng thời điểm" chung chung thành tiêu chí).
- **F06 task khi không có bóng:** việc phải làm khi đội mình không giữ bóng (chạy chỗ, giữ shape, pressing, cover).
- **F07 task khi đội bạn có bóng:** việc phải làm khi đối thủ cầm bóng (khác F06 ở góc nhìn: phản ứng với đối thủ, không phải giữ shape nhà).
- **F08 task khẩn (mất bóng):** việc phải làm ngay trong 3–5 giây đầu sau khi mất bóng.
- **F09 task giữ nhịp (recycle):** việc phải làm khi cần giữ bóng, giảm nhịp, bảo toàn tỉ số.
- **F10 task cá nhân theo nhân tố:** nếu video nêu tên cầu thủ cụ thể phải làm gì thì ghi theo tên; không nêu tên thì BLANK, không gán tên từ suy đoán.

## G. Phản ứng cần có (12 chiều)

- **G01 trigger pressing:** điều gì kích hoạt pressing (chuyền ngang, chạm bóng lỗi, đối thủ quay lưng, bóng ra biên...).
- **G02 phản ứng khi mất bóng:** chuỗi counter-press nhiều bước (bước 1: ai áp sát; bước 2: ai khóa lane; bước 3: ai lùi về shape nếu không lấy lại được).
- **G03 phản ứng khi bị pressing:** thoát pressing bằng cách nào (chuyền 1 chạm, third-man, đảo cánh, phá dài) theo từng zone.
- **G04 phản ứng khi đối thủ đổi shape:** đối thủ đổi sơ đồ / dâng cao / lùi sâu thì đội này đổi gì theo.
- **G05 phản ứng theo tỉ số:** dẫn / hòa / thua thì phản ứng khác nhau ra sao (nối B06 nhưng ở mức hành động cụ thể).
- **G06 phản ứng theo thời gian:** đầu / giữa / cuối trận phản ứng khác nhau ra sao.
- **G07 phản ứng khi thiếu người / thừa người:** thẻ đỏ, chấn thương, đối thủ thiếu người thì làm gì.
- **G08 phản ứng khi bị dẫn:** cần gỡ thì đổi gì (dâng line, thêm người tấn công, chấp nhận rủi ro ở đâu).
- **G09 phản ứng khi dẫn đủ bàn:** control qua lại, giữ bóng, recycle, thủ nhẹ bảo toàn quân số, giảm tranh chấp rủi ro (luật ba 2026-11-03; ngưỡng "đủ bàn" vẫn BLANK cho tới khi đo từ trận thật — chỉ là ví dụ 4-0 hiệp hai / 3-0 phút 80, không phải ngưỡng cứng).
- **G10 chuỗi phản ứng nhiều bước:** ít nhất một chuỗi đầy đủ step 1 → 2 → 3 cho một tình huống mẫu (vd: mất bóng → presser đầu → khóa lane → lùi shape), mỗi bước ghi actor + action + điều kiện chuyển bước.
- **G11 quyết định phạm lỗi / trì hoãn:** video có nêu chiến thuật phạm lỗi, câu giờ, đá phạt nhanh/chậm không (ghi theo video; engine hiện tại chưa có tactical-foul, ghi rõ là chưa map).
- **G12 phản ứng sai → sửa sao:** video có nêu lỗi thường gặp và cách sửa không (vd: chạy sai thời điểm thì sửa bằng trigger nào).

## H. Tầm nhìn & thân (8 chiều)

- **H01 scanning trước khi nhận:** cầu thủ phải quét nhìn khi nào, nhìn cái gì (đối thủ sau lưng, lane, đồng đội chạy).
- **H02 hướng thân khi nhận:** thân mở về hướng nào khi đỡ bóng (theo vị trí + phase).
- **H03 tầm nhìn chuyền:** lane nào ưu tiên nhìn trước (dọc / chéo / ngang), lane nào cấm chuyền.
- **H04 nhìn trước mấy nhịp:** cầu thủ phải thấy trước bao nhiêu bước (nhận → chuyền → chạy — nối luật tư duy nhiều bước).
- **H05 giao tiếp:** gọi tên, giơ tay, đổi tay — tín hiệu nào dùng khi nào (gesture không suy ra nội dung nếu video không nói).
- **H06 nhìn đối thủ:** đọc pressing đối thủ bằng dấu hiệu nào (tư thế, khoảng cách, số người).
- **H07 nhìn đồng đội:** đọc chạy chỗ đồng đội bằng dấu hiệu nào (hướng chạy, tốc độ, tay).
- **H08 điểm mù / BLANK:** video không nói gì về tầm nhìn thì ghi BLANK, không bịa scanning (clip thiếu trong atlas là gap đã biết).

## I. Cover đồng đội (10 chiều)

- **I01 ai cover ai:** bảng cover: người A cover cho người B khi nào (theo phase).
- **I02 trigger cover:** điều gì kích hoạt cover (đồng đội dâng lên, đồng đội bị qua mặt, đối thủ overload).
- **I03 khoảng cách cover:** cover đứng cách người được cover bao xa, ở góc nào (goal-side?).
- **I04 cover vs mark vs guard:** phân biệt rõ: cover (lấp khoảng trống), mark (theo người), guard (giữ zone) — không dùng lẫn.
- **I05 rotation khi cover:** khi A lên cover thì ai lấp vị trí của A (chuỗi rotation).
- **I06 cover trong transition:** mất bóng / giành bóng thì cover đổi ra sao trong 3–5 giây đầu.
- **I07 cover ở rest defence:** người ở lại sau bóng cover cho nhau như nào, ai là chốt chặn cuối.
- **I08 cover biên / trung lộ:** cover ở biên khác cover ở trung lộ ra sao (số người, khoảng cách).
- **I09 cover thủ môn:** thủ môn có dâng làm sweeper không, khi nào, tới line nào.
- **I10 cover thất bại → ai lấp:** khi cover bị phá (bị qua mặt, bị hút) thì lớp tiếp theo là ai.

## J. Chuỗi & mẫu tấn công (8 chiều)

- **J01 chuỗi build-up steps:** từng bước build-up theo thứ tự (actor + action + đích), có điều kiện chuyển bước.
- **J02 chuỗi tấn công mẫu (variants):** các biến thể tấn công (vd file 75: biến thể 1 tạt biên, biến thể 2 DM băng biên tạt), mỗi biến thể ghi đủ steps.
- **J03 third-man patterns:** mẫu người thứ ba (người chạy không bóng tạo lane cho người thứ hai chuyền).
- **J04 rotations:** đổi vị trí có chủ đích (ai đổi với ai, khi nào, để làm gì).
- **J05 overloads:** tạo hơn người ở đâu (biên / trung lộ / half-space), bằng cách nào, mấy người.
- **J06 đảo cánh steps:** chuỗi đảo cánh theo thứ tự (kéo sang một phía → qua trung lộ → sang biên yếu).
- **J07 mẫu cố định (set-piece routines):** routine đá phạt / phạt góc theo từng bước (nếu video nói).
- **J08 chuỗi pressing (trap steps):** chuỗi pressing bẫy đối thủ theo từng bước (dụ vào biên / khóa lane giữa).

## K. Conditions layers — tầng điều kiện (8 chiều)

Mỗi tầng là một điều kiện có thể đổi hành vi; ghi rõ giá trị nào thì hành vi đổi ra sao. Không có thì BLANK.

- **K01 tỉ số:** dẫn / hòa / thua (mức nào thì đổi — ngưỡng chính xác vẫn BLANK).
- **K02 thời gian:** phút trận / hiệp (sớm / giữa / cuối).
- **K03 quân số:** đủ / thiếu / thừa người.
- **K04 khu vực sân:** sân nhà / giữa sân / final-third (hành vi đổi theo zone).
- **K05 shape đối thủ:** đối thủ block thấp / pressing cao / kèm người / zone.
- **K06 thể lực / trận đấu dài:** cuối trận, đá nhiều trận liên tiếp thì nhịp đổi ra sao.
- **K07 sân nhà / khách:** nếu video nêu khác biệt sân nhà–khách.
- **K08 luật / trọng tài:** nếu video nêu yếu tố luật (vd: thủ môn giữ bóng 8 giây → phạt góc) ảnh hưởng lối chơi.

## L. Engine mapping — phục vụ engine sim sau này (8 chiều)

- **L01 module engine tương ứng:** từng nhóm (C/D/E/F/G/H/I/J/K) map vào module engine nào (decide, movement, pass, pressing, team-roles, gk, set pieces) — chưa có module thì ghi `NO_MODULE`.
- **L02 tham số PROVISIONAL:** tham số nào lấy từ tactic này, giá trị bao nhiêu, nguồn là chiều nào — tất cả PROVISIONAL, không khóa.
- **L03 giả thuyết test được:** câu nào từ tactic này có thể viết thành test (vd: "DM băng biên tạt khi biến thể 2" → test overlap run).
- **L04 chưa map được:** chiều nào chưa có module/tham số tương ứng + lý do (vd: scanning chưa có state thân trong engine).
- **L05 xung đột với engine hiện tại:** tactic này mâu thuẫn gì với hành vi engine hiện tại (vd: engine offside flag 25% vs run xuyên tuyến không chặn line).
- **L06 độ ưu tiên implement:** P0 (áp ngay) / P1 (sau khi có module) / P2 (chờ dữ liệu thật) cho từng mapping.
- **L07 test cần chạy:** test nào phải chạy trước khi áp mapping (tên test hoặc mô tả test).
- **L08 trạng thái:** `NOT_APPLIED` / `TESTING` / `APPLIED` cho từng mapping — mặc định NOT_APPLIED ở v1.

## M. Trung thực & kiểm chứng (8 chiều)

- **M01 BLANK list:** liệt kê mọi chiều BLANK (đếm được, đối chiếu được).
- **M02 PROVISIONAL list:** liệt kê mọi chiều PROVISIONAL.
- **M03 claim của video vs đo thật:** claim nào của video đã có trận thật đối chứng, claim nào chưa.
- **M04 nguồn độc lập:** có đủ N=3 nguồn độc lập (file 56) không; nếu không thì còn thiếu nguồn nào.
- **M05 cần gì để nâng verdict:** dữ liệu nào sẽ đổi INCONCLUSIVE thành verdict khác.
- **M06 mâu thuẫn với tactic khác:** tactic này mâu thuẫn gì với tactic đã lưu khác (ghi rõ, không tự phân xử).
- **M07 ngày cập nhật:** lần cuối file JSON này được sửa + sửa cái gì.
- **M08 người duyệt:** ai duyệt tactic này vào kho (mặc định: chưa duyệt — người viết không tự duyệt; ba hoặc QC độc lập duyệt).
