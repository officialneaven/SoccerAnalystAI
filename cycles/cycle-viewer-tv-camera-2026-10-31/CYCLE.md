# CYCLE cycle-viewer-tv-camera-2026-10-31 — Camera TV moving + zoom sâu vào sân vận động (Premium)

- Trạng thái: ☐ Not done (vòng 1 builder + tự kiểm, chưa LAP-10X, chưa QC độc lập đủ vòng, chưa green_bug_free)
- Lệnh ba 2026-10-31 19:52: "Chưa giống statshubs lắm. 3D cũng. Hơi lỏ. Zoom sâu vào sân vận động đi. Làm moving camera như video trận bóng ấy"
- Phạm vi: chỉ Premium 3D (sân Euro Arena). Ngoài phạm vi: capsule 3D (không có sân vận động, giữ preset cũ), engine, số liệu, token StatsHub đo thật.
- Ghi rõ: token StatsHub đo thật vẫn CHƯA có (các lượt DOM/CSS trước bị chặn). Bản dark hiện tại dùng token mockup v3_8, không tự nhận là hex StatsHub. Camera TV là bước làm giống cảm giác broadcast, không phải chứng minh đã giống StatsHub.

## Phân rã C12
- Ai: Danny xem trên điện thoại + desktop, muốn cảm giác video trận bóng, không phải góc toàn sân xa.
- Cái gì: chế độ camera TV moving, mặc định, theo bóng mượt, zoom sâu khi bóng vào 1/3 cuối, zoom rộng hơn ở giữa sân.
- Dữ liệu: vị trí bóng và cầu thủ từ engine-window (đã có trong DATA), không thêm dữ liệu mới.
- Luật: không sửa engine, không đổi số liệu, không đổi bố cục v3, không đổi theme dark đã chốt; camera TV tắt Orbit khi bật, các preset cũ vẫn dùng được.
- Xong khi: camera mặc định là TV, vị trí camera thay đổi theo bóng (đo được ở 3 thời điểm), góc sâu không bị khán đài/mái che, đủ 50 event / 22 squad, 0 pageerror.
- Không làm: không đổi capsule, không claim giống StatsHub, không thêm hiệu ứng rung lắc.

## Bằng chứng vòng 1 (builder tự kiểm, KHÔNG phải QC độc lập)
- Playwright: camera select mặc định = tv, loaded true, events 50, squad 22, 0 pageerror, chuyển sang broadcast rồi về tv không lỗi.
- Ảnh: t0 (21:11, centre) vs t15 (21:26, bóng x 36.4 m, camera đã pan sang phải, zoom attack y20/z50/FOV38, khung thành ARS + Raya rõ, khán đài phải rõ, không bị mái che) vs t30 (21:41, kickoff centre lại). Camera di chuyển theo bóng, không đứng yên.
- Hạn chế còn nguyên, ghi rõ không giấu: nhãn cầu thủ vẫn chồng nhau khi cụm đông (ví dụ Fernandes/Rice/Zubimendi ở t15, Mazraoui/Tzolis ở t0) — đây là vấn đề cũ từ bản premium trước, không phải do camera TV gây ra, nhưng ở góc zoom sâu nó lộ rõ hơn. Cần finding riêng nếu ba muốn xử nhãn.
- Capsule chưa có TV, preset cũ giữ nguyên.

## Ma trận REQ → TASK → implementation → TEST → evidence → gate
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-TV-01 Camera moving như TV | TASK-TV-01 Thêm mode tv: target = bóng (lerp), camera x theo bóng, y/z và FOV đổi theo vùng sân | matchviewer_v3_premium_script.js: tvCamPos/tvCamTarget, setPreset tv, update3D nhánh tv thay controls.update() | TEST-TV-01 Playwright: camera position ở t=0, 15, 30 phải khác nhau và theo bóng | QA report + ảnh | ☐ Not done |
| REQ-TV-02 Zoom sâu vào sân vận động | TASK-TV-02 Camera TV ở y 20-26, z 50-60, FOV 38-46 (so với broadcast cũ 55/95, FOV 50) | Cùng script trên; preset broadcast/tactical/top giữ nguyên | TEST-TV-02 Ảnh ở t=0 và tại goal: sân + cầu thủ rõ, không bị khán đài che | QA ảnh | ☐ Not done |
| REQ-TV-03 Mặc định là TV, vẫn chuyển preset được | TASK-TV-03 state.camera='tv', select thêm option TV selected, các preset khác bật lại Orbit | Script + builder reps cho select #camera | TEST-TV-03 Chuyển sang broadcast rồi về TV, không lỗi | QA report | ☐ Not done |

## Vòng 2-3 (TV v2 + v3, builder tự kiểm, chưa QC độc lập)
- TV v2: zoom sâu hơn (y14/16, z38/45, FOV30/34), tracking theo khu vực tình huống (centroid bóng 60% + cầu thủ trong 25m 40%, camera x = centroid*0.95, trượt dọc mặt sân y thấp không đổi), ẩn khán đài ở mode TV (stadiumGroup.visible=false, hiện lại ở broadcast/tactical/top), canvas mở rộng 620px desktop / 700px >=1600 / 420px mobile.
- TV v3: nghiêng camera xuống thêm (lookAt y -4 thay vì 1), FOV hẹp hơn, sân lấp tới đáy stage, không còn dải tối dưới sân; trời còn khoảng 29% phía trên (chân trời, không phải khán giả) — muốn ít trời hơn nữa thì nghiêng tiếp, bóng sẽ lệch lên trên khung.
- Spacing phân tích siết lại (Premium): workspace 12px 16px gap 10px (cũ 18px 24px gap 14px), engine-row gap 10px, insight 12px gap 10px, map-scroll gap 8px, mapcard padding 9px, map canvas 122px -> 140px (bản đồ quan trọng hơn, to hơn), teamgrid gap 10px, teamhead 11px 13px.
- QA builder: TV v3, loaded true, events 50, squad 22, 0 pageerror, select tv mặc định, chuyển preset không lỗi. Ảnh: matchviewer-tv3-shots/02-tv-t15.png.
- QC độc lập cho TV v1 đã lỗi thời (camera đã đổi 2 lần sau đó); QC cho TV v3 chưa chạy.

## QC độc lập cho TV v1 — ĐÃ VỀ 2026-10-31 20:03, PASS 4/4 (lưu ý: QC này kiểm bản TV v1, trước TV v2/v3)
- File kiểm lúc QC chạy: stage 430px, camera TV theo bóng (chưa phải tracking khu vực tình huống, chưa ẩn khán đài, chưa mở rộng canvas 620px) — các thay đổi v2/v3 sau đó KHÔNG nằm trong QC này.
- 1. Mặc định TV, loaded true, events 50/50, squad 22/22, 0 pageerror.
- 2. Camera di chuyển theo bóng: bóng DATA t0 (11,89, 5,89), t15 (36,35, 0), t30 (5,54, 1,65); độ khác ảnh t0-t15 MAD 38,78 / 71,8%, t15-t30 38,99 / 73,7%; t15 zoom sâu vì |x|>35, khung thành ARS + Raya lớn phía phải. Lưu ý QC: lerp k≈0,04/frame nên sau seek cần ~3,5s mới hội tụ hẳn.
- 3. Góc sâu không bị khán đài/mái che kín sân ở v1 (khán đài chỉ làm nền, mái chỉ ở góc trên).
- 4. Chuyển broadcast rồi về TV không lỗi; ảnh TV-back vs TV t30 MAD 2,37 / 6,6% (cùng thời điểm, camera đã khôi phục).
- Finding riêng (không tính FAIL): nhãn chồng nhau ở cả TV và broadcast — t0 Mazraoui/Tzolis + Lammens bị cắt còn "ens", t15 Fernandes/Rice/Zubimendi + Gabriel, t30/broadcast Havertz/Šeško/Rice/Fernandes + Tzolis/Rashford. Vấn đề cũ, cần ba quyết có mở finding riêng hay không.
- Giới hạn: chỉ desktop 1440, ?lite=1, SwiftShader, chưa kiểm điện thoại thật. Bằng chứng: your_files/qc-tv-camera-20261031-shots/ + report.json.
- Kết luận QC: PASS 4/4 trong phạm vi 4 mục v1, KHÔNG phải green_bug_free toàn cycle.

## Vòng 4 — Kiểm scale cầu thủ vs video (2026-10-31 20:31, builder tự kiểm)
- Scale thế giới ĐÚNG, không sai: model player GLB (player-nodraco.glb) head max y 1,785, foot ~0, script KHÔNG scale player; sân sim 110x68, sân vận động scale 0,87 -> ~110x70,4; khung thành cao 2,44m -> tỉ lệ cầu thủ/khung thành ~0,73. Phóng to model sẽ làm cầu thủ cao hơn khung thành, phản thực tế — không làm.
- Vấn đề là góc máy, không phải scale model: TV v3 FOV 34° (góc rộng) -> cầu thủ ở 48m cao 39px = 6,2% khung 620px, khớp góc rộng video thật nhưng nhỏ so với góc trung video. Broadcast thật telephoto (80m, FOV 14°) -> 56px = 9,1%.
- Thử telephoto FOV 20-22°: cầu thủ ~60px = 9,7%, khớp góc trung video, NHƯNG mất bối cảnh sân (không thấy khung thành, không thấy vạch vòng cấm, cầu thủ ở mép bị cắt) — không giữ làm final.
- Final TV medium: FOV 25° tấn công / 27° giữa sân, camera y13/15, z36/42 -> cầu thủ ở 48m ~49px = 7,9% (lớn hơn v3 ~25%), vẫn thấy vạch vòng cấm, trời chỉ còn một góc nhỏ, sân lấp tới đáy. Ảnh: matchviewer-tv5-shots/02-tv-t15.png. QA builder: loaded true, events 50, squad 22, 0 pageerror.
- Nhãn chồng nhau ở cụm đông vẫn còn (Šeško/Gabriel, Rice/Zubimendi ở t15) — finding riêng cũ, không phải do scale.

## Vòng 5 — Team shape fill alpha 0.2 + luật overlay (2026-10-31 21:31)
- Yêu cầu ba: shape khối đội hình có line + fill background alpha 0.2; và hỏi tại sao ba đã bảo tuyệt đối không dùng màu plain cho overlay mà vẫn xảy ra.
- Trả lời thẳng: con search MEMORY.md và memory files, KHÔNG tìm thấy luật này được ghi lại thành văn bản. Luật chỉ nằm ở lời ba nói (hoặc chat/annotation khác), chưa từng được đưa vào CYCLE, tokens hay checklist build. Vì vậy các patch sau (dark, TV, spacing, scale) không hề audit material theo luật đó — con kiểm camera, theme, layout, chứ không kiểm opacity.
- Nguyên nhân code: hull line và trail line từ đầu đã dùng LineBasicMaterial mặc định của Three.js (không có transparent flag = opacity 1.0 mặc định), không phải cố tình chọn plain. Premium copy nguyên code đó từ capsule. 3D hull trước đây CHỈ có line, không có fill — cái ba thấy là plain chính là line solid, trail đen solid, ring 0.9 gần như plain, và marker 2D solid.
- Sửa (Premium + Capsule, cùng script 2D): 3D hull fill mới MeshBasicMaterial transparent opacity 0.2, depthWrite false, side DoubleSide, y 0.14 (Premium) / 0.04 (Capsule), shape từ hull points (x, -z) xoay -PI/2; hull line giữ đậm nhưng transparent 0.9 (line là stroke, không phải vùng phủ); trail 1.0 -> 0.7; ring 0.9/0.85 -> 0.5; disc đã 0.3/0.25 giữ nguyên; 2D team shape fill '18' (0.09) -> '33' (0.2 chính xác), stroke '88' giữ.
- LUẬT OVERLAY từ nay (ghi vào script comment + CYCLE này): không dùng màu plain (opacity 1.0, không transparent) cho bất kỳ vùng phủ nào trên sân; fill alpha 0.2; mỗi lần rebuild phải grep material/fillStyle để kiểm, không chỉ kiểm camera/theme.
- QA builder: Premium TV t15, fill hiện rõ, vạch sân và cầu thủ vẫn thấy xuyên qua fill, events 50, squad 22, 0 pageerror. Ảnh: matchviewer-shape-shots/02-tv-t15.png. Lưu ý: hai hull MU và ARS chồng nhau ở giữa sân nên vùng chồng trông đậm hơn 0.2 (0.2+0.2), đó là dữ liệu thật hai đội xen nhau, không phải fill plain.

## Kiểm sân vs ảnh thật Viettel - FC Seoul (ba gửi 2026-10-31 21:50, TV360, AFC Champions League Two, 0-4 phút 35:35)
- Kết luận: SÂN ĐÚNG TỈ LỆ theo mét. Vạch sân trong code Premium: ngoài 110x68, vòng cấm 16,5m sâu x 40,32m rộng (x -55..-38,5, z -20,15..20,15), vòng cấm địa nhỏ 5,5m x 18,32m (z -9,16..9,16), giữa sân, vòng tròn giữa 9,15m, khung thành 7,32m rộng (cột z ±3,66) x 2,44m cao. Tất cả khớp Luật FIFA.
- Cầu thủ trong ảnh thật cũng nhỏ như của mình: đo từ ảnh 744x412 — cầu thủ gần ~42px = 10,3% khung, cầu thủ xa ~25px = 6,1% khung. Của mình TV medium ở 48m: 49px = 7,9% khung 620px, cùng khoảng 6-10% như video thật, không phải lỗi scale.
- Những thứ KHÔNG đúng tỉ lệ, ghi rõ không giấu: (1) bóng radius 0,22m, gấp đôi bóng thật 0,11m — cố tình để nhìn thấy, nếu đúng tỉ lệ thì ở 48m bóng chỉ ~3px; (2) sọc sân 11m/vạch (sọc cắt cỏ thật ~5-6m, chỉ là pattern); (3) sân vận động dưới lớp sân sim rộng 110x70,4 so với sim 110x68, lệch 2,4m bề rộng; (4) góc máy khác ảnh thật: ảnh thật camera cao/xa/telephoto, thấy toàn bộ bề rộng sân + bảng quảng cáo + khán đài, còn TV medium của mình camera thấp/gần, chỉ thấy khu vực tình huống — kích thước sân giống nhau nhưng hình dạng trong khung khác nhau. Muốn giống ảnh thật thì phải về góc broadcast rộng, và cầu thủ sẽ nhỏ lại như cầu thủ xa trong ảnh thật.

## Ba chốt tạm thời 2026-10-31 23:09: DỪNG Ở ĐÂY
- Bản hiện hành được ba chấp nhận tạm thời: Premium TV medium (FOV 25/27°, camera y13/15 z36/42, situation tracking, ẩn khán đài ở TV, canvas 620px) + shape fill alpha 0.2 (3D + 2D) + spacing phân tích siết lại + sân đúng tỉ lệ đã kiểm (110x68, vòng cấm, khung thành).
- Dừng, không làm tiếp cho tới khi ba nói tiếp: camera cận cầu thủ, tăng chiều cao sân mobile, finding nhãn chồng nhau, QC độc lập cho bản medium/shape. Các mục này vẫn mở, không tự chạy thêm.
- CYCLE vẫn ☐ Not done, chưa LAP-10X, chưa green_bug_free.

## 2026-11-04 — v4 StatsHub-dark update (palette from browser pixel samples)
- Applied the browser-verified StatsHub-dark palette to v4 (pixel samples, NOT measured CSS hex: bg #161718, card #1f2123, chart #151719, input #1f1f21, selected tab #323335, accent #00e68a, red #dc2626, amber #f59e0b). Source disclaimer is in the v4 CSS header and in v4-statshub-dark-shots/BUILD-NOTE.md.
- Added: white-pill primary Play (999px), pill unselected/selected states, squad rows fixed from 104px to measured 46px (mockup .player grid rule), distance combo chart (green >= mean / red < mean, amber dashed mean), trend chart with amber mean-energy dashed line, matrix table (5 metrics x 5 milestones, sticky left column, 21:41 column uses pre-reset frame 29.1 so max speed is 4.8 not the 59 m/s reset slide).
- QA rerun desktop 1440 + mobile 390: 50 events, 22 squad rows, 0 pageerror, seek 30s -> 21:41 / 1:0. Premium v3 md5 unchanged (ef4c60fb401fbb1bc714ebb7bcc29c70), phone variant unchanged.
- Open: independent QC for v4 not run; 2D map canvases still draw on a light pitch (chrome dark, artwork not dark-translated); StatsHub hex remain pixel samples, not CSS measurements. Status: ☐ Not done, no green_bug_free.

## 2026-11-04 — v5 Chips + Commentary (rev2) — builder tự kiểm PASS, chưa QC độc lập
- File mới: `~/workspace/your_files/tactical-lab-matchviewer-real-v5-chips.html`
  (11.165.686 byte, md5 435a8734d38f04b419eb673c3bb0c610). v4 đã QC giữ nguyên
  md5 673cad19bfa203406f9ed59760758d19. Engine không sửa, không chạy lại.
- Chip: view Trận đấu/Thông số; event theo nhóm commentary (Tất cả 50, Áp sát 18,
  Chuyền 11, Giao bóng & đổi quyền 8, Dẫn bóng 5, Phạm lỗi & cố định 3, Sút & bàn 3,
  Tranh chấp bóng 2); map 3 nhóm + All 7; lens 10 nhóm × 5 + All; squad team
  All 22/MU 11/ARS 11 + line All 22/GK 2/Defence 8/Midfield 6/Attack 6 (AND).
- Commentary: dòng chính câu BLV tiếng Việt, không chứa p=/dist=/expectation=/anim:;
  toàn bộ note gốc + anim dời vào detail khi bấm dòng (vừa seek vừa mở detail).
  possession_change không gán người thắng bóng (ngữ nghĩa player không rõ hướng).
- QA builder (`~/tools/pw/qc-v5-rev2.mjs`, desktop 1440 + mobile 390): loaded true,
  0 pageerror, lọc Chuyền 11 / Áp sát 18 / Tất cả 50, map Shots 1 / All 7,
  squad Defence 8 / GK 2 / MU 11 / All 22, lens Possession 1 / All 10,
  seek 30 → 21:41 và 1:0. Giới hạn: QA dùng JS dispatch click (pointer click treo
  trong SwiftShader headless, pattern cũ). Bằng chứng: `~/workspace/your_files/v5-chips-shots/`
  (BUILD-NOTE.md, report.json, v5-desktop.png, v5-mobile.png).
- Trạng thái: ☐ Not done — QC độc lập cho v5 chưa chạy, không green_bug_free.
  Rev1 chip action thô đã bị rev2 thay bằng chip nhóm commentary theo hướng mới của ba.

## 2026-11-04 — v6 Repos + Veo timeline + GH heatmap + Noto Sans — builder QA PASS, chưa QC độc lập
- File mới: `~/workspace/your_files/tactical-lab-matchviewer-real-v6-repos.html`
  (12.190.569 byte, md5 c521e5fa1dd7d7ca940341fc41e6f56d). v4 giữ nguyên
  md5 673cad19bfa203406f9ed59760758d19; v5 rev2 giữ nguyên md5
  435a8734d38f04b419eb673c3bb0c610. Engine không sửa, không chạy lại.
- Vòng lặp kết hợp trong MỘT bản (không mỗi nguồn một bản): StatsHub-dark (v4),
  chips (v5), commentary BLV (v5 rev2), repos (v6), Veo timeline + GH heatmap (v6),
  stats-hiện-sẵn (v6, đảo cổng view của v5 rev2 theo chốt "STATS THÌ PHẢI SHOW
  STATS"), Noto Sans (v6), đánh giá 3 repo ba gửi (v6).
- Repos vendored offline: Chart.js 4.5.1 MIT (charts), Tabulator 6.4.0 MIT (squad),
  noUiSlider 15.8.1 MIT (seek trong thanh Veo), Micromodal 0.4.10 ISC (2 modal).
  Vẫn tự vẽ: chip bars, commentary list, map cards, lens groups, header, matrix.
  3 repo ba gửi: Dashy MIT — chỉ pattern (Vue app, không vendor được); google-research/football
  Apache-2.0 ARCHIVED — môi trường RL, không phải UI, không ép; open-football Apache-2.0 —
  engine Rust + UI server, không phải component, không lấy dữ liệu (trộn thật + tự sinh).
- Veo timeline: categories thật bên trái (Tất cả 50, Áp sát 18, Chuyền 11, ...),
  50 marker + 1 marker bàn, tag @short theo event cuối ≤ t, rail Highlights 5 event
  thật (goal/shot/corner/free_kick); KHÔNG mục Half start (không có event đó trong
  cửa sổ); KHÔNG dùng số mẫu ảnh Veo (1/12/26/18).
- GH heatmap: lưới 12×8 ô sân, đơn vị player-frame, 61 mẫu × 11 = 671, thang dark
  GitHub 5 mức + legend Less–More; MU mặc định max cell 61, ô trống 56/96;
  free-space mask đỏ đổi sang mint; pixel đỏ còn lại 5–7 là stroke dot MU, không
  phải blob.
- Noto Sans: Google trả font biến thiên (400/700 tải về giống hệt nhau, fvar
  wght 100–900) nên nhúng 1 file variable/subset (latin/latin-ext/vietnamese,
  218.236 byte → file tăng +292.139 byte); 0 link CDN font; QA đo computed
  font-family Noto Sans mọi vị trí + fonts.check 400/600/700 true + tabular-nums.
- Hai vùng: commentary sạch số kỹ thuật (số vào detail khi bấm dòng); stats hiện
  đầy đủ ngay khi mở (viewMatch false, không có #viewChips, 7 mapcard, 2 Chart.js).
- QA builder (`~/tools/pw/qc-v6-repos.mjs` + probe analyst modal): desktop 1440 +
  mobile 390, loaded true, 0 pageerror, lọc Veo 18/50, squad Tabulator 8/2/11/22,
  modal mở/đóng đúng, seek 30 → 21:41 và 1:0. Giới hạn: QA dùng JS dispatch click
  (pointer click treo trong SwiftShader); sliderExists false là lỗi selector QA
  (element chính nó là .noUi-target); trend now-line throttle 1/giây; fullPage
  shot bỏ vì timeout trên trang dài. Bằng chứng: `~/workspace/your_files/v6-repos-shots/`
  (BUILD-NOTE.md, report.json, v6-desktop.png, v6-desktop-stats.png, v6-mobile.png).
- Trạng thái: ☐ Not done — QC độc lập cho v5/v6 chưa chạy, không green_bug_free.
  Vòng lặp tiếp tục theo lệnh ba; ảnh Veo/GitHub được tiếp nhận qua mô tả nhiệm
  vụ (subagent không xem trực tiếp file ảnh) — ghi rõ trong BUILD-NOTE, không
  nhận ngược lại.
