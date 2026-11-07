# Đánh giá trận đấu: thông số → thông số cấp cao → list event

Ngày: 2026-10-31. Mục đích: khi xem/đánh giá một trận, màn hình phải hiện đủ 3 tầng, và list event phải được sinh ra từ chính các tầng đó, không phải ghi tay rời rạc.

Nguyên tắc gốc (không đổi):
- File 62 luật thống kê rác: thông số chỉ có nghĩa khi qua 7 test (ngữ cảnh, mẫu số đúng, so với kỳ vọng, đổi được quyết định, không đếm trùng, gắn nguồn, thiếu = BLANK chứ không phải 0/proxy).
- File 54 cờ action: cờ thành công/thất bại chỉ có nghĩa khi ghi kèm kỳ vọng lúc đó; cờ trần không kỳ vọng là cấm dùng.
- File 55 shape theo phase: đội hình là hàm của phase, 4-2-3-1 chỉ là nhãn xuất phát.
- File 61 pass classes: một đường chuyền đúng một class (transition, escape, build-up, circulation, progression, final-third); pressEscape là FLAG, không phải class.
- File 57 đánh giá hệ thống: tách PROCESS (tạo cơ hội, thực thi) với OUTCOME (điểm, bàn), verdict chỉ khi đủ mẫu.

## Tầng 0 — Event thô (đầu vào, không phải kết luận)

Mỗi event bắt buộc có: `t` (giây file + đồng hồ trận nếu có), `phase` (file 55), `team`, `player` (tên thật, không mã vai trò chung), `action`, `x, z` (mét, hệ timeline-v1), `expectation` (kỳ vọng lúc đó), `outcome`, `source` (tracking / ghi tay từ khung hình / engine / FM).

Các action tối thiểu phải có để sinh được tầng 1-2:
pass, carry, dribble, duel, tackle, interception, clearance, shot, save, foul, offside, press (người pressing + người bị pressing + 1/3 sân), error (lỗi cá nhân tách lỗi hệ thống, file 36).

Không có tracking thì không bịa tọa độ. Ghi tay từ khung hình chỉ được ghi những gì nhìn thấy: vị trí tương đối, không ghi tốc độ, không ghi xG.

## Tầng 1 — Thông số (low-level, đo được, chia theo phase)

Nhóm theo file 31 (M01-M100, cầu thủ/trận) và file 39 (T01-T100, chiến thuật đội):

1. Build-up: thời gian lên bóng tới final third, entry rate, số lần vào 1/3 cuối.
2. Tịnh tiến: progressive pass/carry, line-break pass, số lần phá tuyến.
3. Tạo cơ hội: keypass, into-box, cutback, shot, xG (chỉ khi có model xG, không tự chế).
4. Thoát pressing: escape rate (thoát pressing / tổng lần bị pressing), pressEscape flag theo file 61.
5. Phòng ngự: duel thắng, tackle, interception, PPDA (chỉ khi có tracking, nếu không để BLANK), số lần bị sút.
6. Chuyển đổi: thời gian phản công, số lần chuyển đổi thành sút.
7. Cá nhân: quãng đường theo effort, sprint, pressing distance theo 1/3 sân từ góc nhìn người pressing (lỗi đã sửa ở file 31).

Mọi số tầng 1 phải ghi kèm: mẫu số (per 90 / per phase / per sequence), phase, nguồn. Số không có mẫu số là số rác, không hiện lên màn hình đánh giá.

## Tầng 2 — Thông số cấp cao (high-level, đổi được quyết định)

Đây là tầng ba cần nhìn đầu tiên khi đánh giá trận, không phải tầng 1. Tầng 2 luôn là phép trừ / phép chia của tầng 1, không phải số đếm mới:

### A. Tấn công 3 khâu (file 47, file 64)
- Tạo cơ hội: xG
- Thực thi: xGoT - xG (âm = sút hỏng, ra ngoài / nhẹ / vào thẳng thủ môn)
- Dứt điểm: G - xGoT (âm = trúng đích rồi vẫn không thắng thủ môn)
- Kiểm chứng cộng: (xGoT - xG) + (G - xGoT) = G - xG, không còn phần dư.

### B. Phòng ngự 3 khâu (file 47)
- Lượng: số sút phải đối mặt / 90
- Chất lượng: xGA mỗi sút phải đối mặt
- Thủ môn: xGA - GA (âm = thủ môn cứu thua kỳ vọng, hoặc lỗi kèm người cuối)

### C. May mắn / kỳ vọng
- Điểm - xPts (dương = hơn kỳ vọng, âm = thiếu may mắn). File 57: |luck| >= 5 chỉ gắn flag, không tự thành verdict.

### D. Shape + liberation + role (file 52, 53, 55)
- Shape theo phase: build-up / progression / organised attack / defensive transition / organised defence, mỗi phase một shape, không dùng một sơ đồ cho cả trận.
- Liberation theo tình huống: cầu thủ giải thoát bao nhiêu đồng đội khỏi nhiệm vụ mặc định, tính theo từng tình huống, không cộng dồn cả trận.
- Role: position != role, expected = position base + role boost, chỉ residual mới đọc là phong độ.

### E. Verdict hệ thống (file 57, chỉ khi đủ dữ liệu)
ADDS_VALUE / AT_EXPECTATION / GOOD_SYSTEM_WEAK_SQUAD / MISFIT / INCONCLUSIVE (<5 trận, hoặc thiếu CA/xPts/creation/execution/GK thì INCONCLUSIVE, không đoán).

## Cách sinh list event từ 3 tầng (không ghi tay)

List event chỉ sinh ra khi một event thô làm thay đổi một thông số tầng 2, hoặc vượt ngưỡng tầng 1. Quy tắc:

1. Mọi shot → event, kèm xG, xGoT, G, delta thực thi + dứt điểm.
2. Mọi keypass / into-box / cutback → event, kèm class chuyền file 61 + phase.
3. Mọi line-break / press escape → event, kèm flag pressEscape + 1/3 sân lúc chuyền.
4. Mọi error dẫn tới sút / bàn → event, tách lỗi cá nhân / lỗi hệ thống / lỗi do mệt (file 36).
5. Mọi pha chuyển đổi thành sút trong 10 giây → event, kèm thời gian chuyển đổi.
6. Mọi event còn lại (chuyền circulation, di chuyển không bóng bình thường) KHÔNG vào list chính, chỉ ở trong timeline đầy đủ. List chính phải ngắn, đọc được, không phải dump toàn bộ timeline.

Mỗi dòng list event bắt buộc có:
`id, match_clock, phase, team, player, action, pass_class, x, z, expectation, outcome_flag (file 54), delta_tang2 (ví dụ +xG, +xGoT-xG), anim (map sang FBX trong timeline-v1), link_frame (tới frame 2D/3D cùng tick)`

Ví dụ dòng (định dạng, chưa phải dữ liệu thật):
`E012 | 20:24 | progression | MU | <tên thật> | pass | progression | x, z | kỳ vọng: phá tuyến giữa | thành công | +keypass, vào final third | Soccer Pass.fbx | frame t=1500`

## Áp vào trận MU vs Bournemouth hiện có — audit thẳng

Dữ liệu thật hiện có: 4 khung hình (03:44, 12:04, 20:24, 28:44, đều 0-0), file cắt ở 2000-2200s, không có tracking, không có danh sách sút, không có xG trận này.

Vậy màn hình đánh giá trận này hôm nay phải hiện:
- Tầng 0: 4 khung hình + đồng hồ + tỉ số, không thêm event nào chưa nhìn thấy.
- Tầng 1: HẦU HẾT BLANK (không PPDA, không xG, không quãng đường), chỉ có số đếm khung hình là thật.
- Tầng 2: BLANK toàn bộ (không xG → không thực thi, không dứt điểm; không xGA → không thủ môn; không xPts trận này → không luck).
- List event: CHƯA SINH ĐƯỢC, vì chưa có event thô có tên cầu thủ + tọa độ + kỳ vọng. Sinh list từ file mẫu 10 giây sẽ là bịa, đã audit fail ở file timeline/AUDIT-vs-real-match-2026-10-31.md.

Muốn có màn hình đánh giá thật cho trận này, cần theo thứ tự: full trận hoàn chỉnh → tracking hoặc ghi tay tọa độ từng pha chính → event thô có tên thật → script tính tầng 1 → trừ ra tầng 2 → lọc ra list event theo 6 quy tắc trên. Bỏ qua bước nào cũng thành số rác.
