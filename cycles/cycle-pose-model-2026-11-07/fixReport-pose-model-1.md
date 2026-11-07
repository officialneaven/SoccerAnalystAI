# Fix report vòng 1 — Design draft pose model (sau QC FAIL vòng 1)

- **Cycle:** `cycles/cycle-pose-model-2026-11-07/`
- **QC:** `qc-pose-model-1.md` — verdict FAIL: 1 blocking (F-B1) + 10 non-blocking (F-N1–F-N10)
- **Fix ngày:** 2026-11-07. **Draft sau fix:** `design-pose-model-DRAFT.md` v2 (461 dòng, v1 là 420 dòng).
- **Phạm vi vòng fix:** chỉ sửa draft + bằng chứng đo/render. KHÔNG sửa báo cáo QC, KHÔNG sửa exporter/viewer/code, KHÔNG implement.
- **Không tuyên bố Done / green_bug_free** — sau fix là re-QC vòng 2 (`qc-pose-model-2.md`).

---

## F-B1 [BLOCKING] — ĐÃ SỬA: map tackle/slide quyết định lại bằng render mắt + đo root-motion

### Bằng chứng mới (vòng fix tạo ra)

| File | Nội dung |
|---|---|
| `measure-fbx2gltf/Soccer Tackle (1).glb` | Convert thêm bằng `~/tools/fbx2gltf -b` (5.847.124 B trên đĩa — khớp đúng kích thước file `/tmp/tackle1.glb` của QC; stdout tool báo +1 byte như F-N7a) |
| `render-tackle/render.html` + `render-tackle/shot-tackle.cjs` | Render three.js r160 + GLTFLoader (libs của viewer) qua Playwright headless, góc nhìn ngang, có vạch tham chiếu hông đứng 1,09m (đỏ) / hông 0,26m (vàng) + HUD hiển thị hipY + góc xoay RIG tại từng frame |
| `render-tackle/analyze-tackle.py` | Parser GLB độc lập: dump track RIG (translation/rotation), đếm node target, đếm bytes animation (dedup) |
| `render-tackle/tackle1-t000.png`, `tackle1-t058.png`, `tackle1-t075.png`, `tackle1-t100.png`, `tackle1-t150.png` | Clip 1 (`Soccer Tackle`, 1,75s) tại t=0 / 0,58 / 0,75 / 1,0 / 1,5s |
| `render-tackle/tackle2-t000.png`, `tackle2-t150.png`, `tackle2-t229.png`, `tackle2-t300.png`, `tackle2-t450.png` | Clip 2 (`Soccer Tackle (1)`, 4,58s) tại t=0 / 1,5 / 2,29 / 3,0 / 4,5s |

### Những gì mắt thấy (con đã mở từng ảnh xem, không chỉ đo số)

**Clip 1 — `Soccer Tackle` (1,75s): LÀ xoạc trượt đất, đủ chuỗi trong 1 clip.**
- t=0: đứng, tư thế tiếp cận chạy (hông 1,09m, xoay 7,6°).
- t=0,58s: nằm ngang hoàn toàn trên đất, hông 0,26m, chân trước duỗi, tay chống — dáng xoạc trượt rõ ràng.
- t=0,75s: vẫn nằm sát đất (hông 0,28m, xoay 105,8° — sâu nhất).
- t=1,0s: chống tay đẩy người dậy (hông 0,34m).
- t=1,5s: khom người đứng dậy (hông 0,85m); cuối clip hông 1,05m.
- Số đo lại khớp QC: RIG Y 1,09→0,26→1,05; xoay tối đa 105,8° tại t=0,75s; Z 0→5,33m.

**Clip 2 — `Soccer Tackle (1)` (4,58s): KHÔNG phải tackle đứng — nhưng cũng KHÔNG phải "nằm đất suốt clip" như QC ghi.**
- t=0: nằm/ngồi sát đất, hông 0,20m, tay chống, chân gập.
- t=1,5s: **bay ngang đầu-trước trên không**, hông 1,32m, chân rời đất, tay vươn trước — dáng dive (như lao đầu đánh đầu / dive).
- t=2,29s: trở lại nằm sát đất (hông 0,20m).
- t=3,0s: khom người đứng dậy (hông 0,84m, chân chạm đất).
- t=4,5s: lại nằm sát đất (hông 0,23m).
- Số đo lại: RIG Y dao động 0,20↔1,32m theo 2 chu kỳ (đỉnh t=1,5s và t=3,83s; đáy t=0 / 2,33 / 4,5s); xoay RIG 45–110° (không đứng thẳng ở bất kỳ điểm nào).

### ⚠️ Đính chính bằng chứng của QC vòng 1 (phát hiện của vòng fix — re-QC vòng 2 cần kiểm lại)

QC F-B1 ghi về clip (1): "RIG translation Y = 0,20m HẰNG SỐ trong toàn bộ clip; nhân vật nằm trên mặt đất suốt 4,58s". **Đo lại 2 cách độc lập đều bác bỏ:**
1. Parser GLB (`analyze-tackle.py`): Y min 0,20 / max 1,32 — không hằng số.
2. Render three.js (HUD đọc world Y của RIG tại từng frame): t=1,5s hipY = 1,32m, ảnh cho thấy cả 2 chân rời đất.

Kết luận "không phải standing tackle" của QC vẫn đứng (không có pha đứng chồm nào trong clip); **phần số liệu Y hằng số / nằm suốt clip là sai** và draft v2 không lặp lại nó. Nguyên nhân sai của QC chưa rõ (có thể chỉ đọc keyframe đầu/cuối hoặc đọc nhầm accessor) — ghi rõ để re-QC kiểm lại thay vì tin mù.

### Quyết định map mới (ghi vào draft v2)

| Clip | Map v2 | Lý do |
|---|---|---|
| `Soccer Tackle` (1,75s) | **slide** (xoạc trượt) — extract 36.464 B | Clip là xoạc trượt đất, đủ chuỗi tiếp cận → đổ xuống → trượt → đứng dậy |
| `Soccer Tackle (1)` (4,58s) | **KHÔNG dùng ở v1** | Không phải tackle đứng; đoạn nằm chỉ là 1 phần của vòng lặp 2 chu kỳ có dive trên không — phát cả clip làm `ground` sẽ hiện cầu thủ bay dive lặp lại, sai |
| tackle ĐỨNG | **KHÔNG clip** — locomotion + procedural lean/crouch (§1.6), ghi là gap mở | Cả 24 clip trong pack đã rà: không clip nào là tackle đứng/chồm |

### Xung đột verdict (ghi rõ trong draft §0.3, không giấu)

Verdict 2026-10-31 ("cả 2 clip đều standing/lunge — đã xác minh bằng frame") bị **bác bỏ**; verdict đứng là verdict v2 này, vì bằng chứng render lần này (10 frame, 2 clip, kèm số root-motion đo lại bằng parser độc lập) cho thấy cả 2 clip đều có trạng thái xuống đất. Lần "xác minh bằng frame" cũ xem nhầm (chỉ nhìn tư thế chân gập ở đầu clip, không xem toàn bộ chuỗi).

### Phát hiện thêm (không dùng ở v1, ghi để vòng sau)

Đoạn bay ngang đầu-trước trong clip (1) (t≈1,0–2,0s, đỉnh t=1,5s) là **ứng viên thô cho vòng dive sau này** (GK dive / dive header). KHÔNG dùng ở v1: B7 đã quyết hoãn hẳn GK dive (ba quyết 2026-11-07 12:01), và đoạn dive nằm trong vòng lặp 2 chu kỳ — cần cắt + verify trước khi dùng. Ghi trong draft §0.3/§0.4/§5.

### Các mục draft đã sửa cho F-B1

§0.3 (tiêu đề + verdict + bảng convert + thêm hàng Tackle (1)), §0.4 (bullet slide + bullet GK dive + danh sách clip thiếu), §1.3 (tackle đứng / slide / GK dive), §1.4 (FINISH), §1.6 (Cấm), §2.2.1 (bảng pose), §2.3.8 (quy tắc RIG→nhóm — xem F-N3), §3 (c)/(d), §3.3 (hàng Tackle → slide), §4 (tách hàng tackle đứng / slide), §5 (bỏ slide khỏi danh sách hoãn), phụ lục B.

---

## F-N1 — ĐÃ SỬA: 2 dòng số bảng §0.3 + phương pháp đếm

- Tackle: 45.408 → **36.464 B**; Header: 120.384 → **96.672 B** (đo lại bằng parser, phương pháp dedup — khớp tổng 409.216 B của bảng).
- Chú thích bảng ghi rõ phương pháp: dedup — mỗi accessor chỉ đếm 1 lần dù nhiều sampler dùng chung.
- Hàng `Soccer Tackle (1)` thêm vào bảng: FBX 39.402.288 B, GLB 5.847.124 B, animation 94.128 B, 4,58s — ghi rõ không nằm trong file merge 6 clip, không dùng ở v1.

## F-N2 — ĐÃ SỬA: một phương pháp đếm thống nhất cho mỗi bảng

- Bảng player.glb (§0.2): ghi rõ phương pháp KHÔNG dedup (cộng dồn theo sampler); chú thích sửa: chênh lệch 128.620 B gồm ~124.292 B (97%) do accessor thời gian dùng chung giữa các sampler TRONG CÙNG MỘT CLIP bị đếm một lần mỗi sampler, chỉ ~4.328 B do 91 accessor dùng chung GIỮA CÁC CLIP. Hệ quả ghi rõ: cột "đứng riêng" phóng đại chi phí biên khi thêm 1 clip lẻ.
- Bảng convert (§0.3): phương pháp dedup (ngược lại) — ghi rõ trong chú thích bảng.

## F-N3 — ĐÃ SỬA: đáp án B3 ghi vào draft (không còn BLANK)

- §0.3 + §6 B3: track `RIG` = **root-motion** (translation X/Y/Z + rotation toàn thân), là track duy nhất mang position trong clip; player.glb không có bone `RIG` nên `retargetClip` **bỏ cả 2 track RIG**.
- Hệ quả ghi đủ 3 ý QC nêu: (a) locomotion mất root-motion là ĐÚNG/cần thiết (tránh đếm đôi vị trí nhóm — vd. Dribble RIG Z 3,04→14,18m theo QC vòng 1; Tackle Z 0→5,33m đo lại ở vòng fix); (b) slide mất cú đổ người + trượt nếu chỉ retarget — nên draft thêm quy tắc mới **§2.3.8 (RIG→nhóm)**: `group.position.y = RIG_Y(t) − RIG_Y(0)` (clip Tackle: 0 → −0,83m) + lean theo rotation RIG tương đối; phần ngang RIG X/Z KHÔNG áp (vị trí ngang do timeline sim sở hữu); nếu vòng implement không làm được, slide KHÔNG dùng clip (fallback locomotion + procedural lean); (c) heuristic `posScale` (max |position| > 5 → ×0,01) kích hoạt sai trên root-motion mét — ghi chú, hiện vô hại vì track position duy nhất bị bỏ.
- Acceptance §4: hàng slide ghi rõ **kiểm trên clip ĐÃ RETARGET + RIG→nhóm, không kiểm trên FBX gốc**.

## F-N4 — ĐÃ SỬA: bảng pose → clip/procedural + quy tắc ưu tiên flatten

- Thêm mới **§2.2.1**: thứ tự ưu tiên **action > ground/air > set/shuffle > receive > loco** (quyết ở vòng fix — PROVISIONAL, chỉnh bằng test ở vòng implement) + bảng map đầy đủ 17 giá trị `pose` (idle/walk/jog/sprint/pass/dribble/tackle/slide/header/throw_in/shot/receive/set/shuffle/ground/air).
- `ground`/`air`: không clip v1 — `ground` không có trigger độc lập (trạng thái nằm chỉ xuất hiện trong clip slide, đã phủ bởi `slide`; nếu xuất hiện lẻ thì giữ frame pose cuối, ghi là gap); `air` chỉ xuất hiện trong clip header (đã phủ; nếu xuất hiện lẻ thì fallback locomotion).
- `pose` enum ở §1.1/§2.2 thêm `slide`; "Quy tắc vàng" §1.1 trỏ tới §2.2.1.

## F-N5 — ĐÃ SỬA: quyết rõ `pass_failed`

- **Quyết:** map `pass_failed` → clip pass (`sk.soccer_pass.anim`, embed) — cú đá giống pass (chân vung như nhau, chỉ khác kết quả bóng không tới). 226 event (23% số lần chuyền) không còn rơi về locomotion.
- Ghi ở §1.3 (hàng mới), §2.2 (bullet thêm map vào CLIP), §2.2.1 (ghi chú: `pass_failed` không phải giá trị `pose` riêng — `pose` tương ứng là `pass`).

## F-N6 — ĐÃ SỬA: wording acceptance §4

- Hàng Chuyền: "clip không trễ quá 0,1s so với event.t" → **"clip phát từ offset (frameT − event.t), sai số < 0,1s"** (đo được trên timeline 1fps).

## F-N7 — ĐÃ SỬA: các nits số

| Nit | Sửa | Kiểm chứng vòng fix |
|---|---|---|
| (a) GLB +1 byte | Cả 6 kích thước GLB trong bảng §0.3 trừ 1: Pass 5.823.320, RUN 5.774.344, Idle 5.861.052, Dribble 5.824.168, Tackle 5.789.324, Header 5.849.668 | `ls` trên đĩa |
| (b) FBX min | 39.105.024 → **39.125.936** (§0.3 + phụ lục A) | `ls -l` + sort trên 24 file |
| (c) Ảnh player.glb | 770.302 → **765.302 B** (§0.2) | Parse GLB: tổng bufferView images = 765.302 |
| (d) 52 node | Ghi rõ điều kiện: 52 node chỉ đúng Pass/Dribble/Tackle/Header; **RUN và Idle chỉ target 43 node** (§0.3) | Parser: RUN 43, Idle 43 target nodes |
| (e) "27 PROVISIONAL" | **Không có gì để sửa trong draft** — draft không hề nêu con số 27 ở đâu (grep "27" = 0 kết quả trong text); 27 là số lần xuất hiện của chuỗi PROVISIONAL (grep = 27, trong đó 2 là tiêu đề mục) theo cách đếm của QC. Ghi rõ ở đây để re-QC không tìm một câu không tồn tại. | `grep -c PROVISIONAL` = 27 |

## F-N8 — ĐÃ SỬA: B7 → ĐÃ QUYẾT

- §6 B7: **ĐÃ QUYẾT: hoãn hẳn** (ba quyết 2026-11-07 12:01 — TẠM BỎ GK dive khỏi pose v1, chưa liên quan sâu chiến thuật). Bỏ khỏi danh sách câu hỏi mở ("Quyết cần ba/parent" chỉ còn B1). §5 đã hoãn GK dive nên nhất quán; §1.3/§5 ghi rõ vòng implement không làm dive dưới bất kỳ hình thức nào (kể cả procedural hay đoạn dive trong `Soccer Tackle (1)`).

## F-N9 — ĐÃ SỬA: FINISH không kéo dài

- §1.4: FINISH = 0,5s blend về locomotion. Chuỗi đứng dậy đã nằm TRONG clip `Soccer Tackle` (hông trở lại 1,05m cuối clip) nên FINISH không kéo dài; không còn chuỗi hồi phục nào để viện tới ở v1 (dive đã hoãn hẳn theo B7).

## F-N10 — ĐÃ SỬA: "~0,2MB" → số tính được

- Tổng thêm v1 = **107.696 B + overhead JSON ~30KB ≈ 138KB ≈ 0,13MB**. Sửa ở: §3.3 (hàng tổng + ghi chú), §3 đề xuất chính (~0,13MB thêm), phụ lục E. §3.3 ghi rõ 107.696 B là 2 clip extract (Dribble 71.232 + Tackle 36.464).

---

## Còn mở (cho re-QC vòng 2 / vòng implement — không phải việc vòng fix)

1. **Re-QC vòng 2** (`qc-pose-model-2.md`) — kiểm lại F-B1 bằng frame render + verify các số đã sửa; đặc biệt kiểm **đính chính bằng chứng QC clip (1)** ở trên (Y hằng số 0,20 là sai — re-QC tự đo lại).
2. Quy tắc **RIG→nhóm (§2.3.8)** là yêu cầu thiết kế, chưa chứng minh bằng code — vòng implement phải render clip slide ĐÃ RETARGET + RIG→nhóm và acceptance §4 đo trên đó; nếu không làm được thì slide fallback về procedural (gap đã ghi).
3. Thứ tự ưu tiên flatten (§2.2.1) là PROVISIONAL — chỉnh bằng test ở vòng implement.
4. Đoạn dive trong `Soccer Tackle (1)` (t≈1,0–2,0s) là ứng viên vòng sau — chỉ dùng sau khi B7 được ba mở lại (nếu có), và sau khi cắt + verify thành clip dive sạch.
5. `Soccer Tackle (1).glb` (5.847.124 B) hiện chỉ là bằng chứng khảo sát trong `measure-fbx2gltf/` — không gộp vào file merge 6 clip, không dùng ở v1.

## File thay đổi ở vòng fix

- Sửa: `design-pose-model-DRAFT.md` (420 → 461 dòng, header ghi v2 + ngày fix).
- Thêm: `fixReport-pose-model-1.md` (file này); `measure-fbx2gltf/Soccer Tackle (1).glb`; `render-tackle/analyze-tackle.py`, `render-tackle/render.html`, `render-tackle/shot-tackle.cjs`, `render-tackle/tackle1-t*.png` (5 ảnh), `render-tackle/tackle2-t*.png` (5 ảnh).
- Không đụng: `qc-pose-model-1.md`, exporter/viewer/code, `CYCLE.md`.
