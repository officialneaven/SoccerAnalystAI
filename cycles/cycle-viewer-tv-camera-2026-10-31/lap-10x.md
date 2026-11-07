# LAP-10X — cycle-viewer-tv-camera-2026-10-31 (Camera TV moving + zoom sâu, Premium)

- **ref**: `CYCLE.md` cùng thư mục — REQ-TV-01 (camera moving theo bóng), REQ-TV-02 (zoom sâu vào sân vận động), REQ-TV-03 (mặc định TV, vẫn chuyển preset được); luật overlay (không màu plain cho vùng phủ, fill alpha 0.2); kết quả giờ 1–5 của cycle 8h (`cycle-8h-improvement-2026-10-31/runs/hour-0{1..5}-ui-*.md`, `qc-independent-hour05-2026-11-01.md`).
- **Bắt đầu**: 2026-10-31 (vòng 1–5 đã ghi trong CYCLE.md, tổng hợp lại dưới đây đúng nội dung đó, không viết lại lịch sử).
- **Người làm**: trụ UI Game (builder); QC độc lập là vai trò riêng, không tự ký.
- **Trạng thái**: ☐ Not done — mới tới vòng 8, chưa đủ 10 vòng, chưa green_bug_free.
- **Quy tắc vòng này trở đi**: mỗi vòng là một file/mục mới, không ghi đè vòng cũ; bản build đang được QC giờ 5 chứng nhận KHÔNG được rebuild vô cớ trong vòng LAP (rebuild sẽ làm QC đó hết hiệu lực cho bản mới).

---

## Vòng 1 (builder tự kiểm, 2026-10-31)
- **Làm**: Mode TV moving, mặc định TV, theo bóng mượt, zoom sâu khi bóng vào 1/3 cuối.
- **Holes**: Chưa có QC độc lập cho bản này; nhãn chồng nhau đã lộ rõ hơn ở góc zoom sâu.
- **Gaps**: Góc v1 chưa phải tracking theo khu vực tình huống, chưa ẩn khán đài.
- **Sửa**: (là chính vòng 1) tvCamPos/tvCamTarget, setPreset tv, nhánh update3D tv.
- **Còn lại**: Nhãn chồng nhau → finding riêng; QC độc lập v1 về sau đã lỗi thời khi có v2/v3.

## Vòng 2–3 (TV v2 + v3, builder tự kiểm)
- **Làm**: Zoom sâu hơn (y14/16, z38/45, FOV30/34), tracking khu vực tình huống (bóng 60% + cầu thủ trong 25m 40%), ẩn khán đài ở TV, canvas 620px desktop / 700px ≥1600 / 420px mobile; v3 nghiêng xuống thêm (lookAt y −4), FOV hẹp hơn, sân lấp tới đáy stage.
- **Holes**: QC độc lập cho v1 không còn bao phủ v2/v3; trời còn ~29% phía trên ở v3.
- **Gaps**: Chưa siết spacing phân tích (làm ở vòng sau, cùng đợt v3).
- **Sửa**: Các thay đổi v2/v3 + spacing siết lại (workspace 12px 16px gap 10px, map canvas 122→140px…).
- **Còn lại**: Scale cầu thủ vs video thật chưa kiểm; shape fill chưa đúng luật overlay.

## Vòng 4 (kiểm scale, builder tự kiểm, 2026-10-31 20:31)
- **Làm**: Đối chiếu scale model/sân/khung thành với video thật.
- **Holes**: Không có — scale thế giới ĐÚNG (player GLB head 1,785m, sân 110×68, khung thành 2,44m, tỉ lệ cầu thủ/khung thành ~0,73).
- **Gaps**: Vấn đề là góc máy, không phải scale: TV v3 FOV34° cho cầu thủ 48m ~39px = 6,2% khung; telephoto FOV20–22° cho ~60px = 9,7% nhưng mất bối cảnh sân.
- **Sửa**: Final TV medium — FOV 25° tấn công / 27° giữa sân, camera y13/15, z36/42 → cầu thủ 48m ~49px = 7,9%, vẫn thấy vạch vòng cấm.
- **Còn lại**: Nhãn chồng nhau ở cụm đông vẫn còn (Šeško/Gabriel, Rice/Zubimendi ở t15).

## Vòng 5 (shape fill alpha 0.2 + luật overlay, 2026-10-31 21:31)
- **Làm**: Audit material theo luật overlay (trước đó luật chỉ nằm ở lời ba, chưa ghi thành văn bản nên các patch trước không audit opacity).
- **Holes**: Hull trước đây chỉ có line solid; trail đen solid; ring 0,9 gần như plain; marker 2D solid — tất cả đều vi phạm tinh thần "không màu plain cho vùng phủ".
- **Gaps**: Hai hull chồng nhau ở giữa sân trông đậm hơn 0,2 (0,2+0,2) — là dữ liệu thật hai đội xen nhau, không phải fill plain.
- **Sửa**: 3D hull fill mới opacity 0,2, depthWrite false, DoubleSide; hull line giữ 0,9 (line là stroke, không phải vùng phủ); trail 1,0→0,7; ring 0,9/0,85→0,5; 2D shape fill '18' (0,09)→'33' (0,2). Luật overlay ghi vào comment script + CYCLE.
- **Còn lại**: QC độc lập cho bản medium + shape fill chưa chạy (đã chạy ở giờ 3–5 của cycle 8h, xem dưới).

## Cầu nối từ cycle 8h (không phải vòng LAP mới, ghi để khỏi làm lại)
- Giờ 1 (8h): camera cận `close` (theo cầu thủ được chọn, không thì gần bóng nhất; y4,5, z+14,5, FOV28; ẩn khán đài như TV) + sửa nút "Close report" trong modal (re-bind sau khi thay innerHTML).
- Giờ 2 (8h): sân mobile 420→560px; chống chồng nhãn TV/close (đẩy dọc, key-first).
- Giờ 3 (8h): QC độc lập TV/close + shape fill 0,2.
- Giờ 4 (8h): fix F1 broadcast (đẩy dọc tối đa 3→6 nấc + lệch ngang ±1 bề rộng nhãn + mờ 0,35 cuối cùng) và F2 mobile (banner `#glb-status` tự ẩn sau 5000ms + CSS `max-width:calc(100% - 170px)`); build → 11.141.821 byte.
- Giờ 5 (8h): QC độc lập F1/F2 — PASS toàn bộ (broadcast sweep 0 cặp, mobile select dùng được, TV/close hồi quy 0 cặp, mặc định tv, shape fill 0,2, 0 pageerror). Bản build 11.141.821 byte là đối tượng QC này.

---

## Vòng 6 (2026-11-01 04:20–04:25 +07, giờ 6 cycle 8h — builder tự kiểm, KHÔNG phải QC độc lập)
- **Làm**: Đối chiếu lại toàn bộ REQ-TV-01/02/03 + luật overlay + thành quả giờ 1–5 trên đúng bản build đã qua QC giờ 5, bằng script mới và thời gian chờ mới (không copy số QC05). Script: `~/tools/pw/hour06-lap6.mjs` (settle 3200ms sau seek, mobile chờ 8200ms qua mốc tự ẩn). Ảnh + số thô mới, không ghi đè thư mục giờ trước: `~/workspace/your_files/lap06-shots/` (`lap06-tv-t15.png`, `lap06-close-t15.png`, `lap06-mobile-390-close.png`, `lap06-report.json`).
- **Kết quả đo**:
  - Mặc định mở = tv (desktop và mobile đều đo trước mọi thao tác đổi camera).
  - TV t = 0/15/30/45/60: visible 8/8/10/10/11, chồng nhãn 0 cặp ở mọi mốc (hook pairsAfter = 0, faded = 0, nudged = 0; pairsBefore cao nhất t60 = 7, thấp hơn broadcast vì TV chỉ thấy một phần sân).
  - Close t = 0/15/30: visible 6/4/8, chồng nhãn 0 cặp ở mọi mốc (faded = 0). Visible thấp ở close là đúng bản chất cận cảnh (chỉ thấy cụm gần camera), không phải nhãn mất.
  - Mobile 390: sau 8200ms banner `display = none`; select rect x239 w130 right369 trong stage right381; `elementFromPoint` tại tâm trả về chính `#camera`; `pitch3d.clientHeight = 560` không đổi; scrollWidth 390, không tràn ngang; đổi select thật sang close thành công.
  - 0 pageerror desktop + mobile.
  - Ảnh kiểm mắt: TV t15 — Rice/Zubimendi xếp dọc đọc được, cụm Šeško/Saliba/Gabriel xếp dọc đọc được, vạch sân xuyên qua vùng fill; close t15 — Šeško lớn rõ, Saliba/Gabriel + Timber đọc được, bóng thấy rõ.
  - Grep luật overlay trên nguồn `matchviewer_v3_premium_script.js`: opacity chỉ có 0,2 (hull fill), 0,3 (disc), 0,5 (ring), 0,7 (trail line), 0,9 (hull line); 2D shape fill `'33'` = 0,2. Không có vùng phủ nào ở opacity 1,0. Trong bản build, `opacity:0.2` xuất hiện đúng 1 lần (material hull fill).
  - Bản build KHÔNG đổi trong vòng này: 11.141.821 byte, md5 `ef4c60fb401fbb1bc714ebb7bcc29c70` — QC giờ 5 vẫn còn hiệu lực cho đúng bản này.
- **Holes** (thiếu so với ref):
  - (H6-1) Không có số đo camera position trực tiếp (script không expose camera ra window; REQ-TV-01 trước đây đo bằng ảnh + vị trí bóng). Vòng này chỉ đo lại gián tiếp qua ảnh TV/close + nhãn trong khung, không đo tọa độ camera. → Còn mở, hẹn vòng sau nếu cần (đo qua ảnh diff hoặc expose hook đọc-only).
  - (H6-2) Chưa có LAP vòng 7–10; vòng này mới là vòng 6.
- **Gaps** (lệch so với ref, không chặn):
  - (G6-1) TV t15 visible = 8, trong khi QC05 đo 9 ở cùng mốc với settle 2600ms. Đây là phương sai do lerp camera chưa hội tụ hẳn sau seek (QC v1 đã ghi k≈0,04/frame, cần ~3,5s), không phải nhãn mất hay hồi quy: các mốc khác trùng QC05 (t0 8, t30 10, t45 10, t60 11). Kết luận: số visible TV sau seek không ổn định tới ±1 nhãn — không được dùng visible tuyệt đối làm gate cứng, chỉ dùng chồng nhãn (0 cặp, ổn định ở cả hai lần đo) làm gate.
  - (G6-2) 2D map (không phải 3D Premium): chấm pass dùng `fillStyle=color` plain (điểm r=4, không phải vùng phủ) và chấm shot/goal dùng `'cc'` = 0,8. Theo chữ luật "vùng phủ" thì điểm marker không phải vùng phủ, nên không tính là vi phạm — nhưng ghi lại đây để vòng sau/ba quyết có muốn siết marker 2D về alpha hay giữ nguyên vì cần đọc được trên bản đồ nhỏ. Không tự đổi trong vòng này (đổi sẽ phải rebuild + làm mất hiệu lực QC05).
  - (G6-3) Capsule vẫn chưa có camera cận (chỉ Premium có) — đã ghi từ giờ 5, chưa quyết.
- **Sửa**: KHÔNG sửa code nguồn, KHÔNG rebuild trong vòng này — cố tình giữ nguyên bản build để QC giờ 5 còn hiệu lực; mọi gap trên đều là ghi nhận + hẹn vòng sau, không phải lỗi chặn cần sửa gấp. Sửa duy nhất là tài liệu: file LAP này (vòng 6) + checkpoint giờ 6 của cycle 8h.
- **Còn lại**: Vòng 7–10 (LAP chưa đủ); QC độc lập cho vòng 6 này nếu ba muốn nâng từ builder tự kiểm lên QC (vòng này tự nhận là builder, không tự ký QC); quyết capsule camera cận; quyết marker 2D (G6-2); đo camera position trực tiếp (H6-1).

---

## Vòng 7 (2026-11-01 05:20–~05:35 +07, giờ 7 cycle 8h — builder tự kiểm, KHÔNG phải QC độc lập)
- **Làm**: Đo các góc mà vòng 6 chưa đo (vòng 6 chỉ đo sau seek đã settle): (1) phát liên tục trên TV, lấy mẫu chồng nhãn mỗi 2s trong lúc camera đang lerp; (2) close bám cụm bóng: tập nhãn visible ở t=0/20/40/60; (3) hồi quy đổi preset broadcast→tactical→top→tv ở t=30; (4) thử đọc trực tiếp camera position qua window (nối H6-1); (5) hồi quy mobile 390. Script mới: `~/tools/pw/hour07-lap7.mjs` (settle 2600ms sau seek, playback 6 mẫu × 2s, mobile chờ 8200ms). Ảnh + số thô mới, không ghi đè thư mục vòng 6: `~/workspace/your_files/lap07-shots/` (`lap07-tv-playback.png`, `lap07-close-t40.png`, `lap07-broadcast-t30.png`, `lap07-mobile-390-close.png`, `lap07-report.json`).
- **Kết quả đo**:
  - Mặc định mở = tv (desktop và mobile, đo trước mọi thao tác đổi camera).
  - Phát liên tục TV: 6 mẫu trong lúc phát đều chồng nhãn 0 cặp (visible 7/7/8/7/9/10, hook pairsAfter = 0, faded = 0; pairsBefore chỉ 0–1, shifted 0–1). Chống chồng nhãn giữ vững cả khi camera đang chuyển động, không chỉ sau settle — đây là bằng chứng mới so với vòng 6.
  - Close bám cụm bóng: tập nhãn đổi rõ theo thời gian — t0 6 nhãn (Amad, Calafiori, Fernandes, Rashford, Zubimendi, Šeško), t20 9 nhãn, t40 chỉ 2 nhãn (Rashford, Zubimendi), t60 8 nhãn; chồng nhãn 0 cặp ở mọi mốc. Ảnh t40 kiểm mắt: khung cận đúng nghĩa — Rashford lớn giữa khung, bóng ngay chân, Zubimendi ở mép trái dưới; visible = 2 là do camera cận chỉ ôm cụm cầm bóng, không phải nhãn mất hay khung trống.
  - Đổi preset ở t=30: broadcast/tactical/top đều visible 22/22, chồng nhãn 0 cặp (hook pairsBefore 11/7/8 → pairsAfter 0, shifted 5); về lại tv visible 11, 0 cặp. Chống chồng nhãn bao phủ cả 3 preset rộng, không chỉ TV/close.
  - Mobile 390: trùng vòng 6 (banner `display = none` sau 8200ms; select x239 w130 right369 trong stage right381; `elementFromPoint` tại tâm trả về chính `#camera`; `pitch3d.clientHeight = 560`; scrollWidth 390, không tràn ngang; đổi select thật sang close thành công).
  - 0 pageerror desktop + mobile.
  - Bản build KHÔNG đổi trong vòng này: 11.141.821 byte, md5 `ef4c60fb401fbb1bc714ebb7bcc29c70` (kiểm trước khi chạy script) — QC giờ 5 vẫn còn hiệu lực cho đúng bản này.
- **Holes** (thiếu so với ref):
  - (H6-1 VẪN MỞ) Camera position trực tiếp vẫn không đo được: probe window chỉ thấy `WebGLBufferRenderer`, `WebGLIndexedBufferRenderer`, `__THREE__`; `__camera`, `__tvCam`, `camera3d`, `threeCamera` đều absent — camera nằm trong closure của script, không expose hook đọc-only. Muốn đo số tọa độ camera thì phải sửa nguồn để expose (đồng nghĩa rebuild + QC giờ 5 hết hiệu lực cho bản mới), nên vòng này KHÔNG làm; REQ-TV-01 tiếp tục được chứng minh gián tiếp qua ảnh + nhãn trong khung + tập nhãn close đổi theo bóng.
  - (H7-1) Chưa có LAP vòng 8–10; vòng này mới là vòng 7.
- **Gaps** (lệch so với ref, không chặn):
  - (G7-1) Tốc độ phát trong headless SwiftShader chậm hơn thời gian thực (seek chỉ từ 0 lên ~2,5 sau ~12s phát; sau cú bấm pause, seek đọc 3,4 thay vì 2,5 — thêm ~1 tick). Đây là nhịp frame của môi trường đo headless, không phải bằng chứng sản phẩm phát chậm trên máy thật; không kết luận gì về tốc độ phát thật từ số này. Vòng sau muốn đo tốc độ phát phải đo trên trình duyệt có GPU thật hoặc đo bằng timestamp của frame, không dùng seek headless.
  - (G7-2) Nhãn Zubimendi ở mép trái dưới trong ảnh close t40 bị cắt một phần bởi mép khung (đầu cầu thủ + nhãn sát mép). Là hệ quả của camera cận bám bóng, không phải chồng nhãn; ghi lại để vòng sau/ba quyết có cần nudge nhãn mép khung hay giữ nguyên.
  - G6-2 (marker 2D plain) và G6-3 (capsule chưa có close) vẫn mở, chưa quyết — vòng này không đụng tới.
- **Sửa**: KHÔNG sửa code nguồn, KHÔNG rebuild trong vòng này — cố tình giữ nguyên bản build để QC giờ 5 còn hiệu lực; mọi gap trên đều là ghi nhận + hẹn vòng sau, không phải lỗi chặn cần sửa gấp. Sửa duy nhất là tài liệu: mục vòng 7 này + checkpoint giờ 7 của cycle 8h.
- **Còn lại**: Vòng 8–10 (LAP chưa đủ); QC độc lập cho vòng 6/7 nếu ba muốn nâng từ builder tự kiểm lên QC; quyết capsule camera cận; quyết marker 2D (G6-2); đo camera position trực tiếp (H6-1) chỉ khi chấp nhận rebuild + QC lại.

---

## Vòng 8 (2026-11-01 06:20–~06:30 +07, giờ 8 cycle 8h — builder tự kiểm, KHÔNG phải QC độc lập)
- **Làm**: Đo các góc vòng 6–7 chưa đo: (1) đếm nhãn bị cắt ở mép khung (không chỉ nhìn mắt) ở close + tv, t=0/15/30/45/60; (2) hồi quy viewport 1600 (tier canvas 700px) và 1024; (3) đổi preset nhanh tv→close→tv chỉ cách nhau 400ms; (4) seek cuối timeline (seek max = 60, tức mẫu 60s); (5) mobile landscape 844×390. Script mới: `~/tools/pw/hour08-lap8.mjs` (settle 2600ms sau seek, mobile chờ 8200ms). Ảnh + số thô mới, không ghi đè thư mục vòng trước: `~/workspace/your_files/lap08-shots/` (`lap08-tv-t30.png`, `lap08-mobile-land-close.png`, `lap08-report.json`).
- **Kết quả đo**:
  - Mặc định mở = tv.
  - Chồng nhãn 0 cặp ở MỌI phép đo vòng này: edge close/tv 10 mốc, đổi nhanh, seek cuối tv/close, viewport 1600/1024, mobile landscape close — hook pairsAfter = 0 khắp nơi.
  - Nhãn mép khung (G7-2, nay đo bằng số): 4/10 mốc có đúng 1 nhãn bị cắt — close t0 Timber tràn phải 19px, close t30 Mainoo tràn trái 6px, tv t15 Fernandes tràn trái 32px, tv t30 Timber tràn phải 28px; 6 mốc còn lại 0 nhãn cắt, không mốc nào cắt trên/dưới. G7-2 không còn là nghi vấn một ảnh: là hiện tượng hệ thống ở mép trái/phải, mỗi khung tối đa 1 nhãn, mức cắt lớn nhất 32px.
  - Đổi preset nhanh tv→close→tv (400ms): sau settle về tv visible 11, 0 cặp, không pageerror — spam preset không làm vỡ chống chồng nhãn.
  - Seek cuối: timeline mẫu dài đúng 60s (seek max = 60); tv t60 visible 11, close t60 visible 8, 0 cặp, 0 nhãn cắt — cuối timeline không phải trường hợp biên đặc biệt.
  - Viewport: 1600 pitchH = 700 (đúng tier ≥1600), visible 11, 0 cặp, scrollW 1600 không tràn; 1024 pitchH = 620, visible 9, 0 cặp, scrollW 1024 không tràn.
  - Mobile landscape 844×390: banner `display = none` sau 8200ms; pitchH = 620 (ngưỡng desktop vì rộng 844); scrollW 844 không tràn ngang; select nằm trong stage; đổi sang close thành công, visible 6, 0 cặp.
  - 0 pageerror desktop + mobile.
  - Ảnh kiểm mắt TV t30: cụm Mainoo/Rice/Zubimendi/Saliba/Gabriel/Šeško xếp dọc đọc được, Timber/Rashford/Tzolis/Fernandes tách rõ, vạch sân xuyên qua vùng fill — khớp số đo 0 cặp.
  - Bản build KHÔNG đổi trong vòng này: 11.141.821 byte, md5 `ef4c60fb401fbb1bc714ebb7bcc29c70` — QC giờ 5 vẫn còn hiệu lực cho đúng bản này.
  - TV t15 visible = 9, trùng QC05 (vòng 6 đo 8) — củng cố G6-1: visible TV sau seek dao động ±1, không dùng làm gate cứng.
- **Holes** (thiếu so với ref):
  - (H6-1 VẪN MỞ) Camera position trực tiếp vẫn chưa đo (lý do như vòng 7: cần expose hook + rebuild, làm mất hiệu lực QC05); REQ-TV-01 vẫn chứng minh gián tiếp.
  - (H8-1) Chưa có LAP vòng 9–10; vòng này mới là vòng 8.
- **Gaps** (lệch so với ref, không chặn):
  - (G7-2 NAY ĐÃ ĐỊNH LƯỢNG) Nhãn mép khung: 4/10 mốc, 1 nhãn/mốc, cắt tối đa 32px (Fernandes, tv t15, mép trái). Chưa sửa trong vòng này (sửa = rebuild = mất hiệu lực QC05); để vòng sau/ba quyết: nudge nhãn vào trong mép khung hay giữ nguyên vì cầu thủ ở biên sân thì nhãn chạm mép là hệ quả tự nhiên của camera bám bóng.
  - G6-2 (marker 2D plain) và G6-3 (capsule chưa có close) vẫn mở, chưa quyết — vòng này không đụng tới.
- **Sửa**: KHÔNG sửa code nguồn, KHÔNG rebuild trong vòng này — cố tình giữ nguyên bản build để QC giờ 5 còn hiệu lực. Sửa duy nhất là tài liệu: mục vòng 8 này + checkpoint giờ 8 của cycle 8h.
- **Còn lại**: Vòng 9–10 (LAP chưa đủ); QC độc lập cho vòng 6/7/8 nếu ba muốn nâng từ builder tự kiểm lên QC; quyết nudge nhãn mép khung (G7-2 đã định lượng); quyết capsule camera cận; quyết marker 2D (G6-2); đo camera position trực tiếp (H6-1) chỉ khi chấp nhận rebuild + QC lại.

## Chốt (tạm, sau vòng 8)
- ☐ Not done - 0 hole chặn mở trong vòng 8 (H6-1/H8-1 là hole về bằng chứng/vòng, không phải lỗi sản phẩm)
- ☐ Not done - gaps mở: G6-1 (phương sai visible TV ±1 sau seek), G6-2 (marker 2D plain, chờ quyết), G6-3 (capsule chưa có close), G7-1 (tốc độ phát headless không đo được tốc độ thật), G7-2 (nhãn mép khung: 4/10 mốc, 1 nhãn/mốc, cắt tối đa 32px — đã định lượng, chờ quyết nudge hay giữ)
- **Kết luận**: chưa đạt LAP-10X (mới 8/10 vòng) — tiếp vòng 9–10, và chốt 8h lúc 07:15 chỉ ghi checkpoint chốt (không làm thêm việc cải thiện mới sau 07:15), không ghi green_bug_free.
