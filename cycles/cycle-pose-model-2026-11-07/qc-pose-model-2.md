# QC độc lập — Design draft pose model v2 (re-QC vòng 2)

- **Cycle:** `cycles/cycle-pose-model-2026-11-07/`
- **Draft được QC:** `design-pose-model-DRAFT.md` v2 (461 dòng) + `qc-pose-model-1.md` (QC vòng 1: F-B1 + F-N1–F-N10) + `fixReport-pose-model-1.md` (139 dòng) + 10 ảnh render trong `render-tackle/` + `measure-fbx2gltf/` (gồm `Soccer Tackle (1).glb` mới convert, 5.847.124 B)
- **QC ngày:** 2026-11-07 ~12:26–12:45 +07
- **Vai trò:** verify-only — KHÔNG sửa draft, KHÔNG sửa báo cáo QC vòng 1, KHÔNG sửa code, KHÔNG implement
- **Verdict: ✅ PASS** — F-B1 + F-N1–F-N10 đều ĐẠT. 3 nits không chặn (N1–N3, xem cuối).
- **Không tuyên bố Done / green_bug_free** (đây là QC design, không phải deliverable build; quyết đi implement là của ba/parent sau QC)

## Phương pháp (tính lại từ nguồn, không tin lời fixer)

- **Mở 10/10 ảnh render tự xem bằng mắt:** `tackle1-t000/t058/t075/t100/t150` + `tackle2-t000/t150/t229/t300/t450` (xem chi tiết từng ảnh ở phần F-B1 dưới đây).
- **Parser GLB độc lập tự viết** (`/tmp/qc2-rig.py`, struct + json — không tái dùng `render-tackle/analyze-tackle.py` của fixer): dump track RIG (translation Y/Z + rotation quaternion → góc), đếm bytes animation (dedup), đếm node target, đếm bytes ảnh player.glb, phân rã chênh lệch 128.620 B. Mọi số dưới đây là số tôi đo lại.
- **Đối chiếu file:** md5 `qc-pose-model-1.md` = `90c53816b49d0dce408c424d1a0460e3`, 19.282 byte — khớp đúng md5 ghi trong task (báo cáo vòng 1 không bị sửa). `timeline-export.ts` mtime 2026-11-02 (không đụng). `CYCLE.md` mtime 2026-11-07 04:56 UTC — trước vòng fix (05:16 UTC trở đi), không đụng.
- **Đếm lại:** enum `pose` = 16 giá trị; bảng §2.2.1 = 16 hàng dữ liệu + 1 hàng tiêu đề.

## F-B1 [BLOCKING] — ✅ ĐẠT: clip 1 LÀ xoạc trượt đất; clip 2 KHÔNG phải tackle đứng; verdict v1 bị bác bỏ đúng; map mới nhất quán

### Mắt thấy (10/10 ảnh đã mở)

**Clip 1 — `Soccer Tackle` (1,75s): xoạc trượt đất, đủ chuỗi trong 1 clip.**
| Ảnh | Mắt thấy | HUD trong ảnh |
|---|---|---|
| tackle1-t000 (t=0) | Đứng, tư thế tiếp cận chạy, chân đang bước | hipY 1,09m, rot 7,6° |
| tackle1-t058 (t=0,58s) | **Nằm ngang hoàn toàn trên đất**, chân trước duỗi thẳng về trước, tay chống đất — dáng xoạc trượt không thể nhầm | hipY 0,26m, rot 90,6° |
| tackle1-t075 (t=0,75s) | Vẫn nằm sát đất, thân ngang, tay chạm đất | hipY 0,28m, rot 105,8° |
| tackle1-t100 (t=1,0s) | Chống 2 tay đẩy người dậy, hông bắt đầu lên | hipY 0,34m, rot 82,8° |
| tackle1-t150 (t=1,5s) | Khom người đứng dậy, 2 chân chạm đất | hipY 0,85m, rot 20,4° |

**Clip 2 — `Soccer Tackle (1)` (4,58s): KHÔNG phải tackle đứng.**
| Ảnh | Mắt thấy | HUD trong ảnh |
|---|---|---|
| tackle2-t000 (t=0) | Nằm/ngồi sát đất, tay chống, chân gập — không đứng | hipY 0,20m, rot 102,5° |
| tackle2-t150 (t=1,5s) | **Bay ngang đầu-trước trên không, cả 2 chân rời đất**, tay vươn trước — dáng dive, không phải nằm đất | hipY 1,32m, rot 51,9° |
| tackle2-t229 (t=2,29s) | Trở lại nằm sát đất | hipY 0,20m, rot 102,2° |
| tackle2-t300 (t=3,0s) | Khom người đứng dậy, 2 chân chạm đất | hipY 0,84m, rot 45,0° |
| tackle2-t450 (t=4,5s) | Lại nằm sát đất | hipY 0,23m, rot 98,8° |

### Số đo lại bằng parser độc lập (khớp draft/fixReport)

- **Clip 1:** RIG bind Y = 1,165m. Y: 1,095 (t=0) → **0,264 (t=0,583)** → 0,278 (t=0,75) → 0,342 (t=1,0) → 0,853 (t=1,5) → **1,049 (key cuối t=1,75)**. Rotation: 7,6° → 91,0° (t=0,583; HUD render 90,6° ở t=0,58 đúng là nội suy giữa 2 keyframe) → **105,8° (t=0,75)** → 82,8° → 20,4°. Z: 0 → 5,33m; đoạn trượt Z 3,474 (t=0,583, Y=0,264) → 4,518 (t=1,0, Y=0,342) — khớp đúng "Z 3,47→4,52m trong lúc hông 0,26–0,34m" trong draft §0.3. Clip dài 1,750s, 43 keyframe.
- **Clip 2:** Y min 0,200 / max **1,318**; đỉnh chính (1,5s, 1,32m) và (3,83s, 1,32m); đáy t=0 / 2,33 / 4,5s (Y 0,200 / 0,200 / 0,226). Rotation min **17,0°** (t=1,167s, Y=1,035m) / max **110,4°** (t=0,167s). Clip dài 4,583s, 111 keyframe. Lưu ý: parser còn thấy 2 đỉnh phụ nhỏ (1,12s và 3,42s, Y=1,07m) nằm trên sườn lên của 2 chu kỳ chính — mô tả "2 chu kỳ" trong draft là đúng, 2 đỉnh phụ là vai trên đường lên, không phải chu kỳ riêng.
- **Quy tắc §2.3.8 kiểm số:** RIG_Y(0) = 1,095m, min Y = 0,264m → 0,264 − 1,095 = **−0,831m ≈ −0,83m** như draft ghi. ✓

### Xung đột verdict

- Verdict 2026-10-31 ("cả 2 clip đều standing/lunge") **bị bác bỏ đúng**: clip 1 nằm ngang hoàn toàn ở t=0,58s; clip 2 không có pha đứng chồm nào. Draft §0.3 ghi rõ xung đột + verdict nào đứng ("verdict đứng là verdict v2 này... Lần 'xác minh bằng frame' cũ xem nhầm (chỉ nhìn tư thế chân gập ở đầu clip, không xem toàn bộ chuỗi)") — ghi rõ, không giấu. ✓
- Map mới nhất quán với ảnh + số: `Soccer Tackle` → slide; tackle ĐỨNG không clip → locomotion + procedural (§1.6), ghi là gap mở; `Soccer Tackle (1)` không dùng ở v1. ✓
- Acceptance §4 cho slide ("hông ≤ 0,35m lúc trượt sâu") đo được trên clip: min hip 0,264m. ✓

## Đính chính bằng chứng QC vòng 1 về clip (1) — ✅ ĐÚNG: đính chính của fixer được xác nhận; kết luận "không phải standing tackle" của QC vẫn đứng

- QC vòng 1 ghi: "RIG translation Y = 0,20m HẰNG SỐ trong toàn bộ clip; nhân vật nằm trên mặt đất suốt 4,58s". **Đo lại độc lập bác bỏ:** Y dao động 0,200–1,318m, 2 đỉnh 1,32m (t=1,5s và t=3,83s). Ảnh tackle2-t150 tự xem: cả 2 chân rời đất, hipY 1,32m — không thể là "nằm suốt clip". Đính chính trong fixReport là đúng.
- Kết luận "không phải standing tackle" của QC **vẫn đứng**: thân không bao giờ ở tư thế đứng chồm planted — thời điểm xoay nhỏ nhất (17,0° ở t=1,167s, hông 1,035m) là khoảnh khắc quá độ đang bay lên về phía đỉnh dive (t=1,5s), không phải pha đứng. (Xem thêm nit N2: fixReport ghi khoảng xoay "45–110°" là sai số — khoảng thật 17,0–110,4°; con số sai này chỉ nằm trong fixReport, không có trong draft, và không làm đổi kết luận.)
- Draft v2 không lặp lại sai số của QC vòng 1 (không còn câu "Y hằng số" / "nằm suốt clip" nào trong draft). ✓

## F-N1 — ✅ ĐẠT: 2 dòng số + hàng Tackle (1) + chú thích dedup

- Parser độc lập (dedup): Tackle **36.464 B** ✓, Header **96.672 B** ✓, `Soccer Tackle (1)` **94.128 B** ✓. Các dòng còn lại cũng khớp: Pass 70.384, RUN 23.936, Idle 110.528, Dribble 71.232. Tổng 6 clip = 70.384+23.936+110.528+71.232+36.464+96.672 = **409.216 B** ✓ (khớp tổng ghi trong bảng).
- Chú thích bảng §0.3 ghi rõ phương pháp dedup. Hàng Tackle (1) ghi rõ "không nằm trong file merge 6 clip, không dùng ở v1". ✓
- Kích thước file trên đĩa khớp draft: Pass 5.823.320, RUN 5.774.344, Idle 5.861.052, Dribble 5.824.168, Tackle 5.789.324, Tackle (1) 5.847.124, Header 5.849.668 (đo bằng `ls -l`). ✓

## F-N2 — ✅ ĐẠT: phương pháp đếm thống nhất cho mỗi bảng + chú thích chênh lệch đúng số (xem nit N1 về diễn đạt)

- Bảng player.glb (§0.2) ghi phương pháp KHÔNG dedup; bảng convert (§0.3) ghi phương pháp dedup. ✓
- Đo lại phân rã chênh lệch 128.620 B: method C = **983.408** ✓, true-unique = **854.788** ✓, diff = 128.620 ✓; trong-clip = **124.292** (97%) ✓, giữa-clip = **4.328** ✓ — khớp đúng chú thích draft. (Nit N1: 124.292 gồm 104.360 do time-accessor + 19.932 do value-accessor dùng chung trong clip; chú thích gán hết cho time-accessor — xem N1.)

## F-N3 — ✅ ĐẠT: B3 đã trả lời + quy tắc §2.3.8 + acceptance trên clip retarget

- §0.3 + §6 B3: track `RIG` = root-motion, là track duy nhất mang position (kiểm lại: trong `Soccer Tackle.glb`, đúng chỉ node 8 `RIG` có channel translation) ✓; player.glb không có bone `RIG` nên `retargetClip` bỏ cả 2 track ✓; đủ 3 hệ quả QC nêu: (a) locomotion mất root-motion là đúng (Dribble Z 3,04→14,18m theo QC-1; Tackle Z 0→5,33m đo lại ở vòng fix) ✓; (b) slide cần RIG→nhóm + acceptance kiểm trên clip đã retarget ✓; (c) ghi chú `posScale` kích hoạt sai trên root-motion mét ✓.
- §2.3.8: xem mục 4 dưới đây. ✓

## Quy tắc mới §2.3.8 (RIG→nhóm) — ✅ ĐẠT: rõ ràng, có điều kiện fallback, acceptance kiểm trên clip đã retarget

- Công thức rõ: `group.position.y = RIG_Y(t) − RIG_Y(0)` (clip Tackle: 0 → −0,83m — đo lại đúng −0,831m) + lean nhóm theo rotation RIG tương đối so với t=0. ✓
- Phần ngang RIG X/Z KHÔNG áp, lý do ghi rõ (vị trí ngang do timeline sim sở hữu; áp nữa là đếm đôi). ✓
- Điều kiện fallback rõ: nếu vòng implement không làm được, slide KHÔNG dùng clip (fallback locomotion + procedural lean), ghi là gap — lặp lại nhất quán ở §1.3 (hàng slide), §2.3.8, §3 dự phòng. ✓
- Acceptance §4 hàng slide: "kiểm trên clip ĐÃ RETARGET + RIG→nhóm (§2.3.8), không kiểm trên FBX gốc". ✓
- Lưu ý: §2.3.8 là yêu cầu thiết kế, chưa chứng minh bằng code — đúng như fixReport đã ghi ở "Còn mở" (mục 2): vòng implement phải render clip slide đã retarget + RIG→nhóm và acceptance đo trên đó. Đây là việc của vòng implement, không phải điều kiện PASS của design.

## F-N4 — ✅ ĐẠT: thứ tự ưu tiên + bảng map phủ đủ mọi giá trị pose

- §2.2.1 mới: thứ tự **action > ground/air > set/shuffle > receive > loco** (ghi PROVISIONAL, chỉnh bằng test ở vòng implement). ✓
- Bảng map: 16 hàng dữ liệu phủ đủ 16 giá trị enum (`idle/walk/jog/sprint/pass/dribble/tackle/slide/header/throw_in/shot/receive/set/shuffle/ground/air`) — đếm lại trực tiếp: enum 16 giá trị, bảng 16 hàng + 1 hàng tiêu đề. `ground`/`air` ghi rõ không clip v1 + fallback (ground lẻ → giữ frame pose cuối; air lẻ → locomotion). ✓
- Nit N3: fixReport ghi "17 giá trị" — đếm nhầm hàng tiêu đề thành giá trị. Con số 17 không xuất hiện trong draft; bảng trong draft phủ đủ, không thiếu giá trị nào. (Xem N3.)

## F-N5 — ✅ ĐẠT: `pass_failed` → clip pass

- §1.3 hàng mới + §2.2 bullet + §2.2.1 ghi chú: map `pass_failed` → `sk.soccer_pass.anim`, `pose` tương ứng là `pass` (không phải giá trị pose riêng); 226 event (23% số lần chuyền) không còn rơi về locomotion. Con số 226/23% là số của QC vòng 1 (đã kiểm chứng từ timeline), draft dùng lại đúng. ✓

## F-N6 — ✅ ĐẠT: wording acceptance sửa đúng

- §4 hàng Chuyền nay ghi: "clip phát từ offset (frameT − event.t), sai số < 0,1s". ✓

## F-N7 — ✅ ĐẠT: 5 nits đều sửa đúng (đo lại)

- (a) GLB −1 byte: 7 kích thước trong bảng §0.3 khớp đúng số trên đĩa (liệt kê ở F-N1). ✓
- (b) FBX min: 39.125.936 — đo lại `ls` trên 24 file: min 39.125.936, 24 file. ✓
- (c) Ảnh player.glb: 765.302 B — đo lại bằng parser (tổng bufferView images) = **765.302**. ✓
- (d) 52 node: ghi rõ điều kiện — đo lại: Pass/Dribble/Tackle/Header 52 target node; RUN 43, Idle 43. ✓
- (e) "27 PROVISIONAL": draft không nêu con số 27 ở đâu — đúng như fixReport ghi. Đếm lại ở v2: `grep -c PROVISIONAL` = 28 (tăng 1 so với v1 do §2.2.1 mới ghi PROVISIONAL — hợp lý, không phải lỗi). ✓

## F-N8 — ✅ ĐẠT: B7 → ĐÃ QUYẾT hoãn hẳn

- §6 B7: "ĐÃ QUYẾT: hoãn hẳn — ba quyết 2026-11-07 12:01 TẠM BỎ khỏi pose v1 (chưa liên quan sâu chiến thuật). Không còn là câu hỏi mở." §5, §1.3, §1.6 nhất quán: không làm dive dưới bất kỳ hình thức nào (kể cả procedural hay đoạn dive trong `Soccer Tackle (1)`). "Quyết cần ba/parent" chỉ còn B1. ✓

## F-N9 — ✅ ĐẠT: FINISH = 0,5s blend, không kéo dài

- §1.4: FINISH (0,5s sau khi clip hết, PROVISIONAL): blend về locomotion; chuỗi đứng dậy đã nằm TRONG clip `Soccer Tackle` (hông trở lại 1,05m cuối clip — đo lại key cuối Y=1,049m ✓) nên FINISH không kéo dài; không còn chuỗi hồi phục nào để viện tới ở v1. ✓

## F-N10 — ✅ ĐẠT: ~0,13MB

- §3.3 hàng tổng: 107.696 B (+ JSON overhead ~30KB ≈ 138KB ≈ 0,13MB); 107.696 = 71.232 + 36.464 ✓; sửa ở §3 đề xuất chính và phụ lục E (~0,13MB). ✓

## Không thay đổi ngoài ý muốn — ✅ ĐẠT

- `qc-pose-model-1.md`: md5 `90c53816b49d0dce408c424d1a0460e3`, 19.282 byte — không sửa. ✓
- Draft v2 (461 dòng, header ghi v2 + ngày fix): các mục sửa khớp danh sách fixReport (F-B1: §0.3, §0.4, §1.3, §1.4, §1.6, §2.2.1, §2.3.8, §3, §3.3, §4, §5, phụ lục B; F-N1–F-N10 đúng vị trí đã ghi). Không thấy nội dung ngoài phạm vi QC vòng 1 (không thêm cơ chế, không đổi scope v1, không sửa số liệu trận đấu). ✓
- Exporter/viewer/code: `engine/src/timeline-export.ts` mtime 2026-11-02 (không đụng). `viewer-3d/demo-timeline.js` không chứa từ khóa pose nào (`facing_deg`/`pose_t`/`RIG_Y`/`crossFadeTo` = 0 kết quả) và không chứa marker P13 — vòng fix không sửa viewer. `CYCLE.md` mtime trước vòng fix. ✓
- Quan sát ngoài phạm vi (không phải finding, báo để parent biết): `viewer-3d/demo-timeline.js` có mtime 05:10:13 UTC (12:10:13 +07) — trước các file của vòng fix (05:16–05:24 UTC) và trùng cửa sổ làm việc của agent khóa camera P13 (backup build script 05:04, sửa build script 05:10:21). File không chứa nội dung pose hay P13. QC không xác định được ai đã chạm file (khả năng cao là chat UI Game — chủ sở hữu viewer-3d — hoặc tác vụ khác); không liên quan tới vòng fix pose.

## Nits vòng 2 (không chặn — không cần vòng fix mới, sửa khi chạm lại)

- **N1 (draft §0.2, chú thích bảng player.glb):** diễn đạt "124.292 B do accessor thời gian dùng chung" chưa chính xác hoàn toàn. Đo lại phân rã: trong-clip 124.292 = **104.360 do time-accessor** + **19.932 do value-accessor dùng chung trong clip** (rõ nhất ở `sk.jog_backward.anim`: 390 sampler, within-clip 29.032). Các con số 124.292 / 4.328 / 97% đều đúng; chỉ cần sửa diễn đạt thành "chủ yếu do time-accessor, phần còn lại do value-accessor dùng chung trong clip" khi nào chạm lại footnote này.
- **N2 (fixReport dòng 39, không có trong draft):** "xoay RIG 45–110°" sai khoảng — đo lại khoảng thật là **17,0–110,4°** (min 17,0° ở t=1,167s, hông 1,035m; max 110,4° ở t=0,167s). Kết luận đi kèm ("không đứng thẳng ở bất kỳ điểm nào", hiểu là không có pha tackle đứng planted) vẫn đúng — thời điểm 17° là quá độ đang bay lên về đỉnh dive, không phải tư thế đứng. Sửa 1 dòng trong fixReport khi chạm lại; không ảnh hưởng map hay verdict.
- **N3 (fixReport, không có trong draft):** "bảng map đầy đủ 17 giá trị pose" — đếm nhầm hàng tiêu đề: thực tế 16 giá trị enum + bảng 16 hàng dữ liệu, phủ đủ. Draft không nêu con số 17. Sửa 1 từ trong fixReport khi chạm lại.

## Kết luận

Draft v2 sửa đúng và đủ 11 findings của QC vòng 1 (1 blocking + 10 non-blocking), có bằng chứng render + số đo lại được bằng parser độc lập. Khẳng định nền tảng sai ở v1 (cả 2 clip Tackle đều standing/lunge) đã được sửa đúng chiều: clip 1 là slide, clip 2 không phải tackle đứng, verdict 2026-10-31 bị bác bỏ có ghi rõ. Đính chính bằng chứng QC vòng 1 về clip (1) (Y hằng số 0,20m) được xác nhận là đúng — QC vòng 1 sai số liệu đó, nhưng kết luận "không phải standing tackle" vẫn đứng.

**Verdict: ✅ PASS — draft v2 đủ điều kiện đi implement** (theo luật vòng: design → QC độc lập → implement; việc tuyên bố Done/green_bug_free là của ba sau khi implement + nghiệm thu).
