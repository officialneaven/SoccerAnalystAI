# Báo cáo QC ĐỘC LẬP — giờ 5 — Viewer Premium — 2026-11-01 ~03:21–03:35 (+07, Asia/Ho_Chi_Minh)

- Vai trò: QC độc lập, KHÔNG phải builder. Không sửa code nguồn, không build lại, không sửa file HTML.
- Đối tượng đo (không đổi trong lúc QC — chứng minh bằng byte size):
  - `~/workspace/your_files/tactical-lab-matchviewer-real-v3-3d-premium.html`: **11.141.821 byte lúc bắt đầu, 11.141.821 byte lúc kết thúc** — không thay đổi.
  - File nguồn chỉ đọc để đối chiếu: `~/workspace/matchviewer_v3_premium_script.js`.
  - Checkpoint builder đối chiếu: `runs/hour-04-ui-2026-11-01.md` (đã đọc trước khi đo).
- Phương pháp RIÊNG của QC (không copy số giờ 4, không chạy lại script hour04):
  - Script mới: `~/tools/pw/qc-hour05-independent.mjs` (không có script nào hour04-prefixed/postfix trong lần chạy này).
  - Playwright headless + SwiftShader, `?lite=1`, desktop 1440×900, mobile 390×844.
  - Thời gian chờ RIÊNG: **2600 ms sau mỗi seek** (giờ 4 dùng 2000 ms broadcast / 1200 ms TV / 2200 ms close); mobile chờ **7100 ms** sau load để qua mốc tự ẩn (giờ 4 dùng 6500 ms).
  - Đo chồng nhãn bằng rect thật của `.plabel3d` trong khung `#pitch3d`: cặp chồng = giao > 2 px cả hai chiều. Hook `window.__labelOverlap` chỉ dùng để đối chiếu (pairsBefore/pairsAfter/shifted/nudged/faded), không thay cho đo rect.
  - Đổi camera bằng `page.selectOption('#camera', …)` thật (giờ 4 dispatch event `change` bằng tay) — sát hành vi người dùng hơn.
- Ảnh + số thô (thư mục MỚI, không ghi đè thư mục giờ trước): `~/workspace/your_files/qc-hour05-shots/` — `qc-broadcast-t60.png`, `qc-mobile-390.png`, `qc-report.json`.
- Trạng thái cycle: ☐ Not done — xem Verdict cuối.

## 1. Claim F1 — broadcast sweep 0 cặp chồng sau thuật toán đẩy 6 nấc + lệch ngang — PASS

Broadcast sweep đầy đủ t = 0, 5, …, 60 (đo rect độc lập của QC, 22 nhãn visible ở mọi t):

| t | visible | cặp chồng (rect) | hook pairsBefore → after | shifted | nudged | faded |
|---|---------|------------------|--------------------------|---------|--------|-------|
| 0 | 22 | 0 | 10 → 0 | 6 | 0 | 0 |
| 5 | 22 | 0 | 4 → 0 | 5 | 0 | 0 |
| 10 | 22 | 0 | 6 → 0 | 5 | 0 | 0 |
| 15 | 22 | 0 | 7 → 0 | 5 | 0 | 0 |
| 20 | 22 | 0 | 11 → 0 | 5 | 0 | 0 |
| 25 | 22 | 0 | 29 → 0 | 8 | 1 | 0 |
| 30 | 22 | 0 | 11 → 0 | 5 | 0 | 0 |
| 35 | 22 | 0 | 16 → 0 | 8 | 0 | 0 |
| 40 | 22 | 0 | 6 → 0 | 5 | 0 | 0 |
| 45 | 22 | 0 | 10 → 0 | 6 | 0 | 0 |
| 50 | 22 | 0 | 5 → 0 | 5 | 0 | 0 |
| 55 | 22 | 0 | 19 → 0 | 9 | 0 | 0 |
| 60 | 22 | 0 | 16 → 0 | 6 | 0 | 0 |

- **Cặp chồng broadcast cao nhất = 0 ở mọi mốc.** Tổng faded = 0 toàn sweep; tổng nudged = 1, chỉ ở t25 — khớp hướng kết luận giờ 4 (đẩy dọc 4–6 nấc giải quyết gần hết, lệch ngang là lưới an toàn), nhưng đây là số đo mới của QC với thời gian chờ và cách đổi camera khác.
- Lưu ý trung thực: các giá trị `pairsBefore` đo được trùng khớp giờ 4 ở các mốc đối chiếu được (t25 = 29, t60 = 16). Đây là hệ quả dự kiến của cùng một sim xác định (seed 42, cùng dữ liệu frame) chạy lại, không phải copy — script, thời gian chờ và cách đổi camera đều khác, và đo rect được tính lại từ đầu.
- Ảnh `qc-broadcast-t60.png` (chụp được lần này — xem §5): cụm phải gồm Mainoo / Fernandes / Zubimendi / Rice và Šeško / Gabriel xếp dọc, đọc được từng tên; không thấy nhãn nào đè nhau.

## 2. Hồi quy TV + close — PASS

- TV t = 0/15/30/45/60: visible 8/9/10/10/11, **0 cặp chồng ở cả 5 mốc** (hook after = 0, before 6/3/2/1/7).
- Close t = 0/30/60: visible 6/8/8, **0 cặp chồng ở cả 3 mốc** (hook after = 0, before 6/1/4).
- Không có hồi quy do fix broadcast: TV và close vẫn sạch như giờ 3.

## 3. Claim F2 — select camera mobile 390 hiện đầy đủ và dùng được — PASS

Đo trên viewport 390×844, sau 7100 ms (qua mốc tự ẩn 5000 ms):

- `#glb-status` (banner "Đã tải: sân Euro Arena + 22 cầu thủ xương khớp"): `display = none` — tự ẩn đúng như claim.
- Select `#camera`: rect x239, w130, right369, trong khi mép phải khung sân = 381 — không tràn, không bị cắt.
- `elementFromPoint` tại mép phải select trả về chính `#camera`; tại tâm select cũng trả về `#camera` — không còn bị banner đè (đây chính là lỗi giờ 4 đã chỉ ra).
- `pitch3d.clientHeight = 560` — chiều cao sân mobile không đổi sau fix.
- `documentElement.scrollWidth = 390` — không tràn ngang.
- Đổi select bằng `selectOption` thật sang `broadcast`: `camValue = broadcast` — dùng được, không chỉ hiện hình.
- Ảnh `qc-mobile-390.png`: select "TV Broadcast · moving" hiện đầy đủ góc phải-trên, không còn banner, tag "TACTICAL CAMERA / 3D" còn nguyên. (Ảnh chụp trước thao tác đổi select nên vẫn hiển thị TV — đúng trạng thái mặc định.)

## 4. Mặc định mở = tv — PASS

- `document.getElementById('camera').value` ngay sau load, trước mọi thao tác đổi camera của QC: `tv`. Mobile đo riêng cũng `camValueBefore = tv`.

## 5. Shape fill alpha 0.2 — PASS (source + nhìn ảnh, kèm giới hạn)

- Source trong bản build: vật liệu hull có `transparent:true, opacity:0.2` với màu đội (MU 0xc8102e / ARS 0xe67e22) — khớp đúng claim 0.2.
- Visual trên `qc-broadcast-t60.png`: vùng phủ đỏ/cam mờ, vạch cỏ vẫn nhìn xuyên qua, viền hull đậm hơn vùng fill — không phải màu plain đặc.
- Giới hạn trung thực (giống QC giờ 3): opacity là giá trị khai báo trong material; QC không đo alpha pixel-by-pixel từ WebGL (SwiftShader không tách alpha fill khỏi cỏ một cách đáng tin), nên phần visual là kiểm mắt trên ảnh thật, không phải số đo alpha.

## 6. Pageerror — PASS

- Desktop (toàn bộ sweep + chuyển camera): **0 pageerror**.
- Mobile (load + đổi select): **0 pageerror**.

## 7. Quirk giờ 4 về ảnh desktop — KHÔNG tái diễn lần này

- Giờ 4 báo `page.screenshot` desktop timeout 2 lần và element screenshot `#stage` cũng lỗi. Lần này QC chụp full-page thành công ngay lần đầu (`qc-broadcast-t60.png`, 671.772 byte) và ảnh mobile thành công (`qc-mobile-390.png`, 94.989 byte). Quirk giờ 4 do đó được ghi nhận là thoáng qua trong phiên đó, không phải lỗi cố định của trang — và lần này F1 đã có cả số đo rect lẫn ảnh broadcast t60 mới, lấp đúng khoảng trống bằng chứng mà giờ 4 tự ghi nhận.

## Finding mới

- Không có finding chặn mới. Một quan sát không chặn: cụm nhãn bên phải ở broadcast t60 rất dày (nhiều tên xếp sát nhau quanh một điểm), nhưng theo định nghĩa đo (> 2 px cả hai chiều) vẫn là 0 cặp chồng và mắt thường đọc được từng tên trên ảnh. Nếu mật độ còn tăng ở dữ liệu khác, fallback mờ 0.35 vẫn là lưới cuối chưa từng kích hoạt trong sweep này (faded = 0) — không claim đã xử lý mọi mật độ, chỉ claim sweep này sạch.

## Verdict tổng: PASS cho F1 + F2 (QC độc lập)

- F1 (broadcast 0 cặp chồng toàn sweep): **PASS**.
- F2 (mobile select hiện đầy đủ + dùng được sau tự ẩn banner): **PASS**.
- Hồi quy TV/close, mặc định tv, shape fill 0.2, 0 pageerror: **PASS**.
- **Đây CHƯA phải green_bug_free**: LAP-10X cho cycle-viewer-tv-camera vẫn chưa đủ vòng — đó không phải việc của QC, và QC không ghi green_bug_free. Giữ ☐ Not done cho cycle.
- Việc còn mở chuyển cho giờ sau: (e) LAP-10X tiếp cho cycle-viewer-tv-camera (không ghi đè vòng cũ); quyết sau có làm camera cận cho capsule hay không (chỉ Premium có).

## Cổng

- Không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production. Không sửa code nguồn / file HTML / file checkpoint cũ. Không bịa dữ liệu: chỗ nào không đo được (alpha pixel WebGL) đều ghi rõ.
