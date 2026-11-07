# Báo cáo QC ĐỘC LẬP — giờ 3 — Viewer Premium — 2026-11-01 ~01:20–01:35 (+07, Asia/Ho_Chi_Minh)

- Vai trò: QC độc lập, KHÔNG phải builder. Không sửa code nguồn, không build lại, không sửa file HTML.
- Đối tượng: `~/workspace/your_files/tactical-lab-matchviewer-real-v3-3d-premium.html` (11.140.843 byte, build sau giờ 2; hash không đổi trong lúc QC — chỉ đọc).
- Nguồn builder chỉ đọc để đối chiếu: `~/workspace/matchviewer_v3_premium_script.js`.
- Phương pháp của riêng QC: Playwright headless + SwiftShader, `?lite=1`, script đo RIÊNG `~/workspace/qc-hour03-independent.mjs` (bản chạy tại `~/tools/pw/qc-hour03-independent.mjs`) + script phụ broadcast `~/tools/pw/qc-hour03-broadcast.mjs`. Cách đo chồng nhãn: rect thật của `.plabel3d` nằm trong khung `#pitch3d`, cặp chồng = giao > 2 px cả hai chiều — giống định nghĩa của builder nhưng code và thời gian chờ khác (TV chờ 900 ms sau seek; close chờ 2.200 ms cho lerp ổn định). `window.__labelOverlap` chỉ dùng để đối chiếu, không thay cho đo rect.
- Ảnh/bằng chứng: `~/workspace/your_files/qc-hour03-shots/` (thư mục mới, không ghi đè matchviewer-close-shots hay matchviewer-label-shots). Dữ liệu số thô: `qc-report.json` trong cùng thư mục.
- Trạng thái cycle: ☐ Not done — xem Verdict cuối.

## Kết quả từng claim

### 1. Mở mặc định = camera TV medium — PASS
- Đo: `document.getElementById('camera').value` ngay sau load = `tv`. Options: `tv, close, broadcast, tactical, top`.
- Ảnh: `qc-tv-t15.png` (select hiển thị "TV Broadcast · moving").

### 2. TV medium + shape fill alpha 0.2 — PASS (source + visual)
- Source trong bản build: dòng `hullFills` tại HTML có `new THREE.MeshBasicMaterial({color:..., transparent:true, opacity:0.2, ...})` — khớp đúng claim 0.2, khớp file nguồn builder (dòng 181, kèm comment "Hull fill alpha 0.2").
- Visual: `qc-tv-t15.png` — vùng phủ đỏ (MU) và cam (ARS) KHÔNG phải màu plain đặc: vạch cỏ xen kẽ vẫn nhìn xuyên qua vùng phủ, viền hull đậm hơn vùng fill. Đạt luật "không dùng màu plain cho vùng phủ".
- Lưu ý trung thực: opacity là giá trị khai báo trong material; QC không đo alpha pixel-by-pixel từ WebGL (SwiftShader render không cho đọc alpha fill tách khỏi cỏ một cách đáng tin), nên phần visual là kiểm mắt trên ảnh thật, không phải số đo alpha.

### 3. Camera cận (preset `close`, không phải mặc định) — PASS CÓ ĐIỀU KIỆN
- Preset tồn tại, không phải mặc định (claim 1 đã chứng minh mặc định = tv); chuyển `tv → close → tv` bình thường, ảnh `qc-close-t15.png` → `qc-tv-back.png`.
- Mục tiêu: chưa chọn cầu thủ nào (`selected: null` trong lần đo) → camera theo cầu thủ gần bóng nhất theo định nghĩa UI của builder; tại close t15 cụm Šeško/Saliba/Gabriel ở giữa khung, bóng trắng ngay chân Šeško — phù hợp hành vi "theo gần bóng nhất", nhưng QC không xác minh được độc lập gi nào là "gần bóng nhất" (hàm `closeTargetGi` không expose ra window; chỉ thấy kết quả hình ảnh).
- Chiều cao cầu thủ (đo thật của QC, không copy số giờ 1): từ crop phóng đại `qc-close-t15-crop2.png` (crop gốc x400–720, y280–580), Šeško đầu ≈ y377, chân ≈ y520 → cao ≈ 143 px; chiều cao sân đo được `#pitch3d` = 620 px → **143/620 ≈ 23%**. Sai số ước lượng mắt ±10 px (≈ ±1,6 điểm %). Kết luận: đạt mục tiêu ~25% trong sai số tư thế (cầu thủ đang chạy/khom, không đứng thẳng) — khớp hướng kết quả giờ 1 (22–23%) nhưng đây là số đo mới của QC.
- Chuyển tv↔close bình thường: đã chuyển nhiều lần trong cùng session (TV sweep → close sweep → tv → broadcast → tv), không lỗi, 0 pageerror.
- Khán đài — ĐIỀU KIỆN / SAI LỆCH SO VỚI CÁCH DIỄN ĐẠT TRONG TASK:
  - Đo thực tế: close ẩn khán đài (ảnh close chỉ có nền trời); **TV cũng ẩn khán đài** (ảnh TV chỉ có nền trời); khán đài chỉ hiện lại ở **broadcast** (ảnh `qc-broadcast-stands.png` thấy rõ khán đài + crowd), tức tactical/top theo cùng nhánh code.
  - Căn cứ code: `setPreset('tv')` và `setPreset('close')` đều đặt `stadiumGroup.visible=false`; chỉ nhánh broadcast/tactical/top mới đặt `visible=true`.
  - Vì vậy sub-claim "khán đài hiện lại ở TV" như task viết là **KHÔNG ĐÚNG với hành vi thật**. QC đánh giá: hành vi thật hợp lý và khớp checkpoint giờ 1 ("ẩn ở close như TV, hiện lại ở broadcast/tactical/top"); lỗi nằm ở cách diễn đạt claim, không phải ở code. Đề nghị sửa claim thành "hiện lại ở broadcast/tactical/top" thay vì đổi code cho TV hiện khán đài (đổi đó sẽ là quyết định thiết kế, cần ba chốt, không phải việc QC tự sửa).

### 4. Chống chồng nhãn — PASS cho TV + close (phạm vi giờ 2); có finding mới ở broadcast
- TV sweep t = 0, 5, …, 60, đo rect độc lập của QC: **tổng 0 cặp chồng, mọi t đều 0** (visible 8, 9, 8, 7, 1, 0, 6, 9, 9, 10, 11, 11, 11). Trước sửa builder báo baseline 26 cặp; QC không đo lại baseline (không có bản build trước sửa để chạy lại) nên chỉ xác nhận "sau sửa = 0", không tự xác nhận con số "26 → 0" bằng hai lần đo của mình.
- Đối chiếu hook (chỉ tham khảo): `pairsAfter = 0` ở mọi t TV và close; `pairsBefore` khớp baseline builder ở hầu hết các t (6, 1, 0, 3, 0, 0, [1], 4, 0, 1, 3, 1, 7) — **lệch duy nhất tại TV t30: hookBefore của QC = 1 trong khi baseline builder ghi 0**. Đây là dao động thời điểm (camera TV đang lerp giữa lúc hook ghi và lúc QC đọc rect; sau chống chồng vẫn = 0, đo rect của QC tại t30 cũng = 0) nên không ảnh hưởng kết luận, nhưng ghi lại để khỏi ai nói "khớp 100%".
- Close t = 0/15/30/60: **0 cặp chồng ở cả 4 t** (visible 7, 4, 8, 8; hookBefore 6, 1, 1, 4 → hookAfter 0). Ảnh `qc-close-t15.png`: nhãn Šeško/Saliba/Gabriel xếp dọc, đọc được từng tên.
- Hiện tượng đã biết, QC tái xác nhận: TV t25 có 0 nhãn trong khung (camera không hướng vào cụm cầu thủ) — không phải lỗi chồng nhãn, không phải nhãn mất.
- FINDING MỚI F1 (ngoài phạm vi TV/close, mức trung bình-thấp): ở preset **broadcast, t60 vẫn còn 3 cặp chồng sau chống chồng** — đo phụ bằng cùng phương pháp rect: visible 22, overlaps 3 (Šeško/Saliba 28×15 px, Šeško/Gabriel 32×15 px, Saliba/Gabriel 34×15 px), hook tự báo `pairsAfter=3, shifted=4, faded=2`. Tức thuật toán (đẩy tối đa 3 nấc + mờ) chưa đủ khi 22 nhãn cùng hiện ở góc nhìn rộng. Broadcast t15 thì 0 cặp (hookBefore 7 → 0). Kết luận "0 cặp chồng" của giờ 2 chỉ đúng cho TV + close, chưa bao quát broadcast. Đề nghị builder xử lý ở giờ sau (hoặc ghi rõ phạm vi claim là TV + close), không chặn verdict TV/close.

### 5. Mobile 390 px — PASS
- Đo: `#pitch3d.clientHeight = 560` (đúng claim giờ 1), `documentElement.scrollWidth = 390`, `body.scrollWidth = 390` — không tràn ngang.
- Ảnh `qc-mobile-390.png`: topbar / phase / transport / event log xếp dọc bình thường, layout không vỡ.
- FINDING MỚI F2 (mức thấp, cosmetic): trên mobile, ô chọn camera ở góc phải-trên của sân bị cắt chữ (chỉ thấy đuôi "ing") — có thể do select absolute top-right bị `overflow:hidden` của khung sân cắt ở 390 px. Không ảnh hưởng claim chiều cao sân, nhưng nên sửa ở giờ sau nếu ba soi mobile.

### 6. Hồi quy nút "Close report" trong modal cầu thủ — PASS
- Luồng đo mới của QC: bấm squad Šeško (tm 0, player 10) → modal mở (`open=true`, `aria-hidden=false`, title "Benjamin Šeško") → bấm nút `[data-close]` "Close report" → modal đóng (`open=false`, `aria-hidden=true`). Không cần Escape hay bấm backdrop.

### 7. 0 pageerror desktop + mobile — PASS
- `pageerrors: []` trên cả hai page (desktop 1440×900 toàn bộ sweep + chuyển camera + modal; mobile 390×844). Console error khác không thuộc phạm vi claim này nên không báo.

## Ảnh chính
- `~/workspace/your_files/qc-hour03-shots/qc-close-t15.png` — cận t15, cụm Šeško/Saliba/Gabriel, nhãn xếp dọc đọc được.
- `~/workspace/your_files/qc-hour03-shots/qc-close-t15-crop2.png` — crop phóng đại dùng đo chiều cao Šeško ≈ 143 px / 620 px ≈ 23%.
- `~/workspace/your_files/qc-hour03-shots/qc-tv-t15.png` — TV medium, hull fill mờ thấy vạch cỏ xuyên qua.
- `~/workspace/your_files/qc-hour03-shots/qc-broadcast-stands.png` — broadcast, khán đài hiện lại (và là nơi F1 lộ ra).
- `~/workspace/your_files/qc-hour03-shots/qc-mobile-390.png` — mobile 390, sân 560, kèm F2 (select bị cắt chữ).
- `~/workspace/your_files/qc-hour03-shots/qc-report.json` — số thô toàn bộ sweep.

## Verdict tổng: PASS CÓ ĐIỀU KIỆN
- Tất cả 7 claim trong phạm vi TV + close + mobile đều PASS, trừ một sub-claim diễn đạt sai (khán đài "hiện lại ở TV" — thực tế hiện lại ở broadcast/tactical/top, còn TV vẫn ẩn như thiết kế) và hai finding mới F1 (broadcast t60 còn 3 cặp chồng) + F2 (select mobile bị cắt chữ).
- **Đây CHƯA phải green_bug_free**: LAP-10X cho cycle-viewer-tv-camera mới ở vòng 1–2 (chưa đủ 10 vòng), F1 chưa có fix, và claim "26 → 0" chưa được QC đo lại phía baseline (không có bản trước sửa). Giữ ☐ Not done cho cycle.
- Việc còn mở chuyển cho giờ sau: (a) sửa/xác nhận F1 broadcast hoặc thu hẹp claim về TV + close; (b) sửa F2 select mobile; (c) sửa diễn đạt claim khán đài thành broadcast/tactical/top (không đổi code nếu ba không chốt khác); (d) LAP-10X vòng tiếp theo, không ghi đè vòng cũ.
- Cổng: không thanh toán, không đăng công khai, không gửi tin ra ngoài, không xóa vĩnh viễn, không deploy production. Không bịa dữ liệu: chỗ nào không đo được (alpha pixel WebGL, gi gần bóng nhất nội bộ, baseline trước sửa) đều ghi rõ là không đo được, không ghi PASS cho phần đó.
