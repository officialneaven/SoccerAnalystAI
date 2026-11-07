# Design draft — Model pose cho cầu thủ (engine + viewer)

- **Trạng thái:** DRAFT v2 — đã fix vòng 1 sau QC FAIL (2026-11-07), chờ re-QC vòng 2. Chưa implement. Design → QC độc lập → implement theo luật vòng.
- **Phiên bản:** v1 (2026-11-07, design gốc) → v2 (2026-11-07, fix vòng 1: F-B1 + F-N1–F-N10 theo `qc-pose-model-1.md`; xem `fixReport-pose-model-1.md`).
- **Cycle:** `cycles/cycle-pose-model-2026-11-07/` (CYCLE.md).
- **Ngày:** 2026-11-07. Lệnh ba: "Bổ sung cả model pose đi" (mở khóa phần pose sau lệnh 2026-11-03: di chuyển nhận bóng trước, pose sau).
- **Vấn đề:** viewer live toàn dùng dáng idle; tư thế không khớp hành động ("chưa giống thật vì không hợp lý").

---

## §0. Khảo sát — những gì tìm thấy (đọc code/file thật, không đoán)

### §0.1 Exporter: `anim` suy ra thế nào, `heading_deg` là gì

Nguồn: `engine/src/timeline-export.ts` (đọc toàn file), `engine/run-sim-export-full-l5c.ts` (§2), frame mẫu `viewer-3d/timelines/mu-ars-full-seed8-l5c.json`.

**Clip map của exporter** (`timeline-export.ts`, `CLIP`):

| Engine action | Clip | Cửa sổ hiển thị |
|---|---|---|
| pass | `Soccer Pass.fbx` | [event.t, event.t + 0.9s) |
| dribble (carry) | `Dribble.fbx` | [event.t, event.t + 0.9s) |
| tackle | `Soccer Tackle.fbx` | [event.t, event.t + 0.9s) |
| shot | BLANK (Penalty Kick bị CẤM cho sút thường) | — |
| mọi action khác | BLANK | — |

**Locomotion** (`loco(speed)` trong exporter): > 4 m/s → `RUN IN PLACE.fbx`; > 0.5 → `WALK IN PLACE.fbx`; còn lại `Idle.fbx`.

**⚠️ Mâu thuẫn ngưỡng đã ghi nhận:** script re-export (`run-sim-export-full-l5c.ts:121`) dùng ngưỡng KHÁC: < 0.5 Idle, 0.5–2.0 WALK, > 2.0 RUN. Timeline đang deploy (`-l5c.json`) dùng ngưỡng re-export (RUN từ 2.0), không phải ngưỡng exporter (RUN từ 4.0). Vòng pose phải chốt MỘT bảng ngưỡng duy nhất (§1.2) — hai định nghĩa cùng tồn tại là lỗi.

**`heading_deg`** (`timeline-export.ts`): `atan2(dz, dx)` theo độ, 0 = +x, tính từ độ dời nội suy giữa frame trước và frame hiện tại; chỉ cập nhật khi speed > 0.05 m/s, còn lại GIỮ heading cũ. **Đây là hướng DI CHUYỂN, không phải hướng thân.** Exporter không có khái niệm hướng thân / hướng đầu. Đây là lỗ hổng gốc của pose hiện tại: cầu thủ chạy lùi, chạy ngang, đứng chờ đều "mặt" theo hướng di chuyển cuối cùng (hoặc hướng 0° mặc định ở frame 0).

**Field có sẵn trong mỗi frame player** (`TimelineFramePlayer`): `id, team, x, z, speed_m_s, heading_deg, anim, energy, state, role`. Trong đó `state` (vd `Standing`, hoặc null) và `role` (vd `Goalkeeper`, `Press`) đã có sẵn từ snapshot sim nhưng **viewer hiện không dùng** (xem §0.2). `energy` là số thật (0–100), dùng cho gauge V3. `phase` có ở cấp frame.

**Phân bố `anim` thật trong timeline deploy** (118.822 player-frame = 22 cầu thủ × 5401 frame):

| anim | số frame | tỉ lệ |
|---|---|---|
| `Idle.fbx` | 51.315 | 43,2% |
| `RUN IN PLACE.fbx` | 44.295 | 37,3% |
| `WALK IN PLACE.fbx` | 21.915 | 18,4% |
| `Soccer Pass.fbx` | 759 | 0,6% |
| `Dribble.fbx` | 469 | 0,4% |
| `Soccer Tackle.fbx` | 69 | 0,1% |

Chỉ 6 anim xuất hiện. Sút, đánh đầu, nhận bóng, GK dive, ném biên — tất cả đều rơi về locomotion hoặc Idle. Shot anim = BLANK theo thiết kế (cấm Penalty Kick).

**Giới hạn sampling:** timeline deploy là 1 fps; viewer nội suy vị trí tuyến tính (P2) nhưng `anim`/`heading` giữ theo frame gần nhất. Một clip hành động dài 1,6s chỉ hiện qua đúng 1 frame nhãn — viewer không thể phát clip đồng bộ từ nhãn frame (§2.4 giải quyết bằng neo theo event).

### §0.2 Viewer: P6, player.glb, rotation, bob

Nguồn: `cloudflare-viewer/build-deploy-seed8.py` (P6), `viewer-3d/demo-timeline.js` (setAction, applyFrame, retargetClip, preload, buildSegments), `viewer-3d/models/player.glb` (đo bằng parser GLB, không đoán).

**P6 (deploy):** thay toàn bộ khối preload FBX bằng map mọi anim cần thiết về `glbIdle` (`sk.idle.anim` trong player.glb). Lý do ghi trong code: mỗi file FBX ~39MB, vượt giới hạn file Cloudflare 25MB. Hệ quả: trên deploy, mọi cầu thủ mọi lúc đều dùng dáng idle — chuyển động + bóng vẫn đúng timeline engine. Đây là nguyên nhân trực tiếp của "toàn dáng idle" ba thấy.

**`player.glb` — phát hiện quan trọng nhất của khảo sát: đã embed sẵn 16 clip, tổng 854.788 byte dữ liệu animation** (đo thật: tổng accessor bytes duy nhất = đúng kích thước bufferView 15). File 4.141.276 byte: geometry mesh 1.872.406 B, 7 ảnh 765.302 B, JSON chunk 644.568 B, animation 854.788 B. 1 skin, 65 joints (`mixamorig5:*`), 72 node.

| Clip embed trong player.glb | Dài | Keys tối đa | Bytes accessor (đứng riêng*) |
|---|---|---|---|
| `sk.jog_forward` | 0,83s | 26 | 26.624 |
| `sk.soccer_idle` | 6,20s | 187 | 186.840 |
| `sk.offensive_idle.anim` | 10,57s | 318 | 262.596 |
| `sk.idle.anim` | 1,97s | 60 | 28.628 |
| `sk.walking.anim` | 1,03s | 32 | 30.700 |
| `pl.t_pose` | 0,03s | 2 | 6.760 |
| `sk.soccer_pass.anim` | 1,60s | 49 | 53.772 |
| `sk.soccer_header.anim` | 2,37s | 72 | 58.620 |
| `sk.throw_in.anim` | 2,77s | 84 | 85.852 |
| `sk.strike_forward_jog.anim` | 1,30s | 40 | 45.748 |
| `sk.jog_backward.anim` | 0,80s | 25 | 59.356 |
| `sk.left_turn.anim` | 1,03s | 32 | 28.220 |
| `sk.right_turn.anim` | 1,03s | 32 | 30.520 |
| `sk.jog_strafe_left.anim` | 0,70s | 22 | 18.840 |
| `sk.jog_strafe_right.anim` | 0,73s | 23 | 18.356 |
| `sk.walking_backward.anim` | 1,23s | 38 | 41.976 |

\* Phương pháp đếm bảng này: KHÔNG dedup (cộng dồn theo sampler) — mỗi clip tính tổng bytes accessor của riêng nó, kể cả accessor thời gian dùng chung giữa các sampler trong cùng clip. Tổng đứng riêng = 983.408 B; tổng duy nhất thật = 854.788 B; chênh lệch 128.620 B, trong đó ~124.292 B (97%) là do accessor thời gian dùng chung giữa các sampler TRONG CÙNG MỘT CLIP bị đếm một lần mỗi sampler, chỉ ~4.328 B là do 91 accessor dùng chung GIỮA CÁC CLIP. Số "đứng riêng" phóng đại chi phí biên khi thêm 1 clip lẻ; số duy nhất là chi phí thật khi đã có sẵn. (Bảng §0.3 dùng phương pháp ngược lại — dedup, xem chú thích ở đó.)

**Phủ được bằng clip embed (0 byte thêm):** idle (3 biến thể), đi bộ (trước/sau), jog (trước/sau), strafe trái/phải, xoay trái/phải, chuyền, đánh đầu, ném biên, sút trong lúc chạy (`strike_forward_jog`). **Thiếu trong embed:** sprint chuyên biệt (jog_forward là nhanh nhất), slide tackle (không có trong embed nhưng CÓ trong pack dưới dạng clip extract — xem §0.3), GK dive/set/shuffle, nhận bóng/khống chế, chip, penalty kick, scissor kick, spin, trip, tay chống hông, nhảy qua xoạc, quét đầu.

**Viewer áp rotation/anim thế nào** (`demo-timeline.js`):
- `applyFrame`: `p.group.position.set(fp.x, 0, fp.z)` — Y ÉP VỀ 0 (không bob ở đây); `p.group.rotation.y = degToRad(90 - fp.heading_deg)` — cả nhóm xoay theo hướng DI CHUYỂN; `setAction(p, fp.anim)` mỗi frame.
- `setAction`: early-return nếu cùng anim; `mixer.stopAllAction()` rồi `play()` — **cắt cứng, không crossfade**; nếu clip lỗi thì fallback glbIdle + hiện `⚠ clip lỗi`.
- `retargetClip(clip, targetRoot)` (dòng 183): phát hiện posScale (nếu giá trị position > 5 → ×0.01, cm→m); khớp bone bằng tên đúng hoặc `endsWith` (vd `Hips` khớp `mixamorig5:Hips`); track không khớp bị bỏ qua, đếm vào `userData.skipped`. Đây là cơ chế retarget đã có — design tái dùng, không viết mới.
- Preload canonical: tải đúng 6 anim xuất hiện trong timeline qua `FBXLoader.loadAsync('./models/anim/' + file)` + `retargetClip`, lỗi ghi thật vào `clipErrors` (không thay thế lặng).
- `buildSegments`: segment ACT = chuỗi frame liên tiếp có `anim` thuộc ACTION_CLIPS (Pass/Dribble/Tackle); `phaseInfo`: REACT = 10 frame trước segment, FINISH = 10 frame sau. **⚠️ Quirk đã ghi nhận:** cửa sổ tính bằng SỐ FRAME, không phải giây — trên timeline deploy 1 fps, REACT/FINISH kéo dài 10 giây thay vì 1 giây. Pose phase (§1.4) phải tính bằng THỜI GIAN từ event, không dùng lại cửa sổ frame-count này.
- P11 run-bob: chỉ trong `applyFrameAt` (lerp), biên độ ≤ 4,5 cm theo tốc độ — bob là hiệu ứng nhóm (group.position.y), không phải xương.

### §0.3 Pack ANIMATIONS: 24 clip FBX, clip nào timeline dùng — slide-tackle CÓ clip (sửa verdict v1)

Nguồn: `refs/ANIMATIONS/ANIMATIONS/` (24 file, mỗi file 39.125.936–40.132.192 B, tổng thư mục ~902 MB), timeline `-l5c.json`, render + đo root-motion ở vòng fix (xem dưới).

Danh sách 24 clip: `Chip`, `Dribble`, `Header (1)`, `Header Soccerball (1)`, `Header Soccerball`, `Header`, `Idle`, `RUN FOWARD`, `RUN IN PLACE`, `Receive Soccerball`, `Scissor Kick`, `Soccer Header`, `Soccer Idle`, `Soccer Pass (1)`, `Soccer Pass`, `Soccer Penalty Kick`, `Soccer Spin`, `Soccer Tackle (1)`, `Soccer Tackle`, `Soccer Trip`, `Stall Soccerball (1)`, `Stall Soccerball`, `WALK FOWARD`, `WALK IN PLACE`.

**Timeline chỉ dùng 6 clip** (xem bảng §0.1). 18 clip còn lại không xuất hiện trong bất kỳ frame nào.

**Slide-tackle CÓ clip — verdict v1 ("cả 2 clip đều standing/lunge, không có trạng thái nằm trượt đất") là SAI, đã sửa ở v2 (F-B1).** Render frame + đo root-motion ở vòng fix (ảnh `render-tackle/tackle1-t*.png` + `tackle2-t*.png`, script đo `render-tackle/analyze-tackle.py`) cho thấy:
- `Soccer Tackle.fbx` (1,75s) **LÀ clip xoạc trượt đất**: tiếp cận đứng (t=0, hông 1,09m) → đổ xuống (hông 0,26m tại t=0,58s, xoay thân tối đa 105,8° tại t=0,75s) → trượt về trước khi đang thấp (Z 3,47→4,52m trong lúc hông 0,26–0,34m) → chống tay dậy (t=1,0s) → đứng lên (hông 1,05m cuối clip). Chuỗi đầy đủ trong 1 clip.
- `Soccer Tackle (1).fbx` (4,58s) **KHÔNG phải tackle đứng** (và cũng không phải "nằm đất suốt clip" như QC vòng 1 ghi — xem đính chính trong `fixReport-pose-model-1.md`): thân nằm/ngồi sát đất ở đầu–cuối mỗi chu kỳ (hông 0,20m) nhưng có 2 chu kỳ lên–xuống (hông lên tới 1,32m): chu kỳ 1 bay ngang đầu-trước trên không (đỉnh t=1,5s — đoạn dive đầu-trước, ứng viên cho vòng dive sau này, KHÔNG dùng ở v1), chu kỳ 2 đứng dậy tới tư thế khom (t=3,0s). Không có pha đứng chồm/xoạc đứng nào trong clip.
- **Xung đột verdict — verdict nào đứng:** verdict 2026-10-31 ("cả 2 clip đều standing/lunge — đã xác minh bằng frame") bị bác bỏ; verdict đứng là verdict v2 này, vì bằng chứng render lần này (10 frame, 2 clip, kèm số root-motion đo lại bằng parser độc lập) cho thấy cả 2 clip đều có trạng thái xuống đất. Lần "xác minh bằng frame" cũ xem nhầm (chỉ nhìn tư thế chân gập ở đầu clip, không xem toàn bộ chuỗi). Mâu thuẫn được ghi rõ ở đây, không giấu.
- **Hệ quả map (xem §1.3):** `Soccer Tackle` → slide tackle (KHÔNG phải tackle đứng); tackle ĐỨNG không có clip nào trong pack → locomotion + procedural (§1.6), ghi là gap mở. Xem chuỗi trượt thật ở §0.4 (G1-A, OP-5) — clip khớp chuỗi này.

**Convert FBX→GLB — đo thật bằng FBX2glTF 0.9.7 (mặc định):** tool tải từ GitHub release về `~/tools/fbx2gltf` (12.856.400 B). 6 clip cần thiết đã convert, file trong `measure-fbx2gltf/`:

| Clip FBX | FBX (byte) | GLB nguyên file (byte) | Trong đó mesh (byte) | Animation thật* (byte) | Dài |
|---|---|---|---|---|---|
| `Soccer Pass.fbx` | 39.373.216 | 5.823.320 | 5.659.136 | 70.384 | 3,42s |
| `RUN IN PLACE.fbx` | 39.125.936 | 5.774.344 | 5.659.136 | 23.936 | 1,38s |
| `Idle.fbx` | 39.504.704 | 5.861.052 | 5.659.136 | 110.528 | 6,50s |
| `Dribble.fbx` | 39.375.840 | 5.824.168 | 5.659.136 | 71.232 | 3,46s |
| `Soccer Tackle.fbx` | 39.388.032 | 5.789.324 | 5.659.136 | 36.464 | 1,75s |
| `Soccer Tackle (1).fbx` | 39.402.288 | 5.847.124 | 5.659.136 | 94.128 | 4,58s |
| `Soccer Header.fbx` | 39.329.504 | 5.849.668 | 5.659.136 | 96.672 | 4,71s |

\* Phương pháp đếm: dedup — "Animation thật" = tổng bytes accessor DUY NHẤT của clip đó (mỗi accessor chỉ đếm 1 lần dù nhiều sampler dùng chung; đã trừ accessor thời gian dùng chung giữa các sampler). Tổng 6 clip gốc = 409.216 B (70.384+23.936+110.528+71.232+36.464+96.672). `Soccer Tackle (1)` convert thêm ở vòng fix để kiểm chứng F-B1 (94.128 B) — KHÔNG nằm trong file merge 6 clip, không dùng ở v1. Cột GLB lấy theo kích thước file trên đĩa (stdout của fbx2gltf báo +1 byte so với đĩa — xem F-N7a).

**Kết luận đo:** file FBX 39MB → GLB 5,8MB, nhưng **98% của GLB là mesh nhân vật Mixamo (5.659.136 B), animation chỉ 24–111 KB/clip** (6 clip gốc; Tackle (1) 94.128 B cũng nằm trong khoảng này). File FBX còn tham chiếu texture JPG ngoài (ARMS/EYES/FACE/LEGS/MOUTH/SHIRT/SHOES/SHORTS) theo đường dẫn `skins_*.fbm/` không có trên máy — không embed trong file, không tính vào dung lượng deploy.

**Merge đo thật:** 6 clip gộp vào 1 file animation-only chung 1 skeleton 73 node = `measure-fbx2gltf/anims-only-6clips.glb`, **492.528 byte** (JSON 83.284 B + BIN 409.216 B), verify reload: 6 animation, 306 accessor, 0 channel target lỗi. Script đo: `merge_anims.py` (chỉ là công cụ đo, không phải bước build).

**Tương thích skeleton (đo thật):** clip convert target 52 node tên thường (`Head`, `LeftArm`…) — CHỈ đúng với Pass/Dribble/Tackle/Header; RUN và Idle chỉ target **43 node** (F-N7d, đo lại bằng parser). player.glb có 65 joint tên `mixamorig5:*`. Overlap theo base-name: 51/52 (chỉ thừa node `RIG`). Player joint KHÔNG có trong clip convert: `HeadTop_End`, `Hips`, các đốt ngón tay/chân cuối (`*4`, `LeftToe_End`). `retargetClip` khớp bằng `endsWith` nên tên thường vẫn map được.
**Đáp án B3 (đo thật ở vòng fix — không còn BLANK, xem §6 B3):** track `RIG` là **root-motion** — translation (X/Y/Z toàn thân) + rotation toàn thân, và là track duy nhất mang position trong clip. player.glb KHÔNG có bone `RIG` nên `retargetClip` **bỏ cả 2 track RIG**. Hệ quả: (a) với locomotion, mất root-motion là ĐÚNG/cần thiết — tránh đếm đôi với vị trí nhóm x/z từ timeline (vd. Dribble RIG Z 3,04→14,18m theo QC vòng 1, F-N3; Tackle Z 0→5,33m đo lại ở vòng fix); (b) với slide, cú đổ người + trượt nằm trong track RIG nên clip retarget KHÔNG tự hiện thân xuống đất — viewer phải áp RIG Y + lean lên nhóm theo quy tắc §2.3.8, và **acceptance §4 cho slide/tackle phải kiểm trên clip ĐÃ RETARGET** (kèm RIG→nhóm), không phải FBX gốc; (c) heuristic `posScale` trong `retargetClip` (max |position| > 5 → ×0,01, coi như cm) sẽ kích hoạt SAI trên root-motion mét (Dribble Z 14,18m, Tackle Z 5,33m) — hiện vô hại vì track position duy nhất bị bỏ, nhưng phải ghi chú trước khi ai tái dùng `retargetClip` cho clip có track position map được.

### §0.4 Phân tích chuyển động MU–Bou + gauge năng lượng

Nguồn: `analysis/movement-mu-bou.md` (476 dòng, 55 ảnh bằng chứng), `modern-football/67-energy-gauge.md`, `viewer-3d/energy-gauge-v3/`.

**Ba hướng ĐỘC LẬP trong cùng một khung hình (bằng chứng OP-4, Dalot nhận bóng áp lực sau lưng):** thân side-on che bóng, chân xa khống chế, đầu QUAY quét độc lập với thân. Hướng thân ≠ hướng đầu ≠ hướng di chuyển. Bất kỳ model pose nào gộp 3 hướng này thành 1 (như `heading_deg` hiện tại) đều sai về nguyên tắc.

**Slide / dive / hồi phục là CHUỖI trạng thái, không phải clip đơn:**
- Slide (G1-A, OP-5): sprint → plant (chân trước đạp trụ, hông xoay ngang) → đổ ngang → trượt đất (hông chạm đất trước, chân trước DUỖI THẲNG, chân sau gập, tay chống đất) → nằm → chống tay ngồi dậy (2–3 nhịp) → đứng lên. Trong thời gian nằm/ngồi, đội thiếu người. Clip `Soccer Tackle` (1,75s) khớp chuỗi này (xem §0.3 — render vòng fix): tiếp cận → đổ xuống → trượt đất → chống tay dậy → đứng lên, đủ trong 1 clip.
- GK dive (G2-B): set (chân rộng bằng vai, gối gập, thân hơi chúi, tay dang) → đạp trụ → bay ngang (thân gần như nằm ngang, tay duỗi hết cỡ) → tiếp đất hông/vai → nằm → chống tay dậy. Không clip nào trong 24 clip làm được chuỗi này; mẫu dive CỨU ĐƯỢC vẫn thiếu (chỉ có mẫu bị đánh bại). Phát hiện ở vòng fix (F-B1): `Soccer Tackle (1)` chứa một đoạn bay ngang đầu-trước trên không (t≈1,0–2,0s) — ứng viên thô cho vòng dive sau này, KHÔNG dùng ở v1 (B7 đã quyết hoãn hẳn; đoạn dive nằm trong vòng lặp 2 chu kỳ, cần cắt + verify trước khi dùng).
- GK backpedal thất bại (G3-A): dâng cao → lùi về (mặt hướng bóng, bước ngắn nhanh, tay dang) → không kịp plant để dive. Cần phân biệt: backpedal vs quay lưng chạy vs set.
- Lỡ đà (G2-A): hậu vệ plant sai thời điểm → thân chúi trước, bước hụt → 1–2 nhịp hồi phục (quay hông chậm) mới đuổi lại được. Engine hiện không có trạng thái mất thăng bằng/hồi phục.
- Né xoạc có 2 dạng: lách sang bên (OP-5) và nhảy qua hurdle — hai chân rời đất, gối gập, tiếp đất gập gối (L2-1, L2-2). Clip `Trip` KHÔNG phải hurdle.
- Nhận bóng bổng (OP-1): chân đệm duỗi ra trước–xuống đón bóng trên không (~0,3m), chân trụ gối gập, HAI TAY DANG RỘNG giữ thăng bằng, mắt nhìn bóng; presser GIẢM TỐC + hạ trọng tâm khi tới gần (không lao thẳng vào người nhận).
- Tì đè (OP-2): side-on, hông làm lá chắn, bóng ở chân xa; xoay thoát hip-led — HÔNG XOAY TRƯỚC thân. Clip `Spin` là ỨNG VIÊN, chưa kiểm chứng khung hình.
- Containment (OP-3, L2-8): presser thứ hai chạy CẮT HƯỚNG THOÁT (không chạy thẳng vào bóng), cả hai giảm tốc + hạ trọng tâm vào side-on.

**Mệt mỏi phải NHÌN THẤY được:** tư thế nghỉ tay chống hông, ngực phập phồng, đầu quay quan sát, bước chậm tại chỗ (L2-6, phút ~59:58); cuối trận tỉ lệ đi bộ tăng, nước rút giảm, shape giãn (L2-7). Gauge file 67 cho số: `fatigueFactor = 0.55 + 0.45 × energy/100`; drain sprint −0,0015, jog −0,0005, walk +0,0006 mỗi tick; `staminaScale = 1,6 − stamina/20`; GK ×0,1; giữa hiệp +12. Vùng: Tràn đầy 75–100, Bình thường 50–75, Đuối sức 25–50, Kiệt sức 0–25. ⚠️ Cảnh báo file 67: sim hiện gán sprint quá thường xuyên và pressing distance chiếm 62% tổng quãng đường — gauge tụt nhanh hơn thật; pose mệt phải đọc `energy` thật, không đọc effort suy diễn.

**Clip THIẾU (đối chiếu doc + atlas, sau sửa F-B1):** tackle đứng (không clip nào trong pack — xem §1.3); GK dive (đoạn dive thô có trong Tackle (1) nhưng chưa dùng được — xem trên); GK set/shuffle/retreat; nhận bóng hông/sau lưng; containment side-on; tì đè vai-kề-vai; nhảy qua xoạc (hurdle); wall shuffle; tay chống hông nghỉ; đứng dậy sau ngã thành chuỗi độc lập (clip slide có đoạn đứng dậy ngắn trong 1,75s, xem §1.3); sprint chuyên biệt; sút trong chạy / một chạm / volley thường; quét đầu (scanning). Xoạc trượt đất KHÔNG còn trong danh sách thiếu — clip `Soccer Tackle` phục vụ slide ở v1.

---

## §1. Định nghĩa pose state của 1 cầu thủ theo từng tick

### §1.1 Pose state — 8 trường, tính được từ dữ liệu sim hiện có + 1 field mới

Mỗi cầu thủ, mỗi tick (sim) / mỗi frame (timeline) có MỘT pose state:

| Trường | Kiểu | Nguồn | Ý nghĩa |
|---|---|---|---|
| `loco` | enum: `idle \| walk \| jog \| sprint` | speed (§1.2) | trạng thái di chuyển |
| `action` | null \| `{ clip, t0, dur, phase }` | event sim (§1.3) | clip hành động đang chạy + pha REACT/ACT/FINISH (§1.4) |
| `facing_deg` | số, độ, 0 = +x | quy tắc §1.5 (MỚI — exporter tính từ dữ liệu có sẵn) | hướng THÂN |
| `head_deg` | số, độ | v1 = `facing_deg` (§1.5) | hướng ĐẦU (nhìn) |
| `travel_deg` | số, độ | = `heading_deg` hiện có | hướng DI CHUYỂN |
| `ground` | enum: `stand \| air \| ground` | event/state | đứng / trên không (nhảy, dive) / nằm-trượt đất |
| `lean_deg` | số, độ, 0–12 | speed (§1.6, procedural) | nghiêng người về trước theo hướng chạy |
| `fatigue_pose` | enum: `normal \| hands_on_hips` | energy (§1.7) | tư thế mệt (chỉ khi idle) |

**Quy tắc vàng:** 3 hướng (`facing` / `head` / `travel`) luôn lưu riêng. Bất kỳ chỗ nào gộp chúng thành 1 field đều là lỗi thiết kế (bằng chứng OP-4, §0.4). Viewer xoay nhóm bằng `facing_deg` (thay cho `heading_deg` như hiện tại); `travel_deg` chỉ dùng cho lean + chọn clip strafe/backward (§1.2). Khi nhiều điều kiện cùng đúng, `pose` (string, §2.2) lấy theo thứ tự ưu tiên §2.2.1 (action > ground/air > set/shuffle > receive > loco).

### §1.2 Locomotion bands — MỘT bảng duy nhất, thay cả hai định nghĩa cũ

| Band | Điều kiện tốc độ | Clip v1 (xem bảng map §3.3) |
|---|---|---|
| `idle` | speed < 0,5 m/s | `sk.soccer_idle` (embed) |
| `walk` | 0,5 ≤ speed < 2,0 | `sk.walking.anim` (embed) |
| `jog` | 2,0 ≤ speed < 6,0 | `sk.jog_forward` (embed) |
| `sprint` | speed ≥ 6,0 | `sk.jog_forward` ở timeScale (§2.5) — clip sprint riêng KHÔNG tồn tại |

- Ngưỡng 0,5 / 2,0 lấy từ ngưỡng tracking đã dùng ở re-export (chuẩn deploy hiện tại); ngưỡng sprint 6,0 là **PROVISIONAL** (chưa đo từ tracking; tốc độ sprint sim tới ~9,45 m/s — xem §6 B2).
- **Di chuyển lệch hướng (strafe/backward):** khi góc giữa `travel_deg` và `facing_deg` > 45° (PROVISIONAL), dùng clip embed tương ứng thay vì clip tiến: đi ngang → `sk.jog_strafe_left/right.anim`; lùi → `sk.jog_backward.anim` (chạy) / `sk.walking_backward.anim` (đi). Clip embed đã có sẵn các clip này — đây là lý do v1 ưu tiên clip embed cho locomotion. Ngưỡng 45° là PROVISIONAL, chỉnh bằng mắt ở vòng implement.
- **GK di chuyển:** GK không dùng band chung khi bóng ở gần: shuffle ngang → procedural (§1.6); backpedal (lùi, mặt hướng bóng) → `sk.jog_backward.anim` + `facing_deg` = hướng bóng (§1.5). Phân biệt rõ backpedal vs quay lưng chạy (G3-A).

### §1.3 Action clips — cái nào có clip, cái nào không

| Hành động (event sim) | Clip v1 | Ghi chú |
|---|---|---|
| pass | `sk.soccer_pass.anim` (embed, 1,6s) | thay `Soccer Pass.fbx`; A/B visual với bản FBX ở vòng implement (§6 B1) |
| pass_failed | `sk.soccer_pass.anim` (embed, 1,6s) | Cú đá giống pass (chân vung như nhau, chỉ khác kết quả bóng không tới) — 226 event (23% số lần chuyền) không còn rơi về locomotion. Exporter map event `pass_failed` → clip pass (§2.2); `pose` tương ứng là `pass`. |
| dribble (carry) | `Dribble` (extract, 71.232 B, 3,46s) | không có clip embed tương đương; fallback `sk.jog_forward` |
| tackle (standing) | KHÔNG clip — locomotion + procedural chồm người về phía bóng (§1.6: lean + crouch) | KHÔNG có clip tackle đứng nào trong pack 24 FBX (cả 2 clip Tackle đều xuống đất — xem §0.3); ghi là gap mở, không gán nhầm clip slide |
| header | `sk.soccer_header.anim` (embed, 2,37s) | thay `Soccer Header.fbx` |
| throw-in (ném biên) | `sk.throw_in.anim` (embed, 2,77s) | exporter cần thêm map (xem §2.2) — hiện event này có anim BLANK |
| shot (sút thường) | `sk.strike_forward_jog.anim` (embed, 1,30s) | PROVISIONAL — thay BLANK hiện tại; clip là sút trong lúc chạy, sút đứng là BLANK (xem §6 B5) |
| receive (nhận bóng) | KHÔNG clip — dùng locomotion + procedural tay dang (§1.6) | clip `Receive Soccerball` chỉ có nhận trước mặt; nhận hông/sau lưng chưa có clip |
| slide (xoạc trượt) | `Soccer Tackle` (extract, 36.464 B, 1,75s) | Clip LÀ xoạc trượt (F-B1): tiếp cận → đổ xuống → trượt đất → chống tay dậy, đủ chuỗi trong 1 clip. Điều kiện: viewer phải áp RIG Y + lean lên nhóm (§2.3.8) vì retarget bỏ track RIG (xem §0.3 B3); nếu vòng implement không làm được, slide fallback về locomotion + procedural lean và KHÔNG dùng clip (ghi là gap). Acceptance kiểm trên clip ĐÃ RETARGET (§4). Lưu ý: cửa sổ nhãn event [t, t+0,9s) ngắn hơn clip 1,75s — viewer giữ clip chạy tới hết rồi mới blend (§2.3.3), không cắt ở cuối cửa sổ nhãn. |
| GK dive / GK save | KHÔNG clip — hoãn hẳn theo quyết định của ba (§6 B7) | cấm bịa bằng clip có sẵn (kể cả đoạn dive trong `Soccer Tackle (1)` — chưa cắt/verify, không dùng ở v1) |
| GK set / shuffle | procedural (§1.6) | không clip; tư thế set = idle + crouch procedural |

### §1.4 Phase trong một action: REACT → ACT → FINISH (tính bằng THỜI GIAN)

- **REACT** (1,0s trước event, PROVISIONAL): locomotion + `facing` quay về bóng/mục tiêu. Đây là "tiếp cận" của viewer hiện tại — nhưng tính từ `event.t − 1,0s`, không phải 10 frame (§0.2 quirk).
- **ACT** (từ event.t đến hết clip): phát clip hành động, neo theo event (§2.4).
- **FINISH** (0,5s sau khi clip hết, PROVISIONAL): blend về locomotion. Đối với slide: chuỗi đứng dậy đã nằm TRONG clip `Soccer Tackle` (hông trở lại 1,05m cuối clip) nên FINISH không kéo dài. Dive/GK-dive đã hoãn hẳn (B7 — xem §6), không có chuỗi hồi phục nào để kéo dài FINISH ở v1.
- Ngoài 3 phase: locomotion thuần (không action).

### §1.5 Facing rules v1 (exporter tính, không bịa field sim mới)

`facing_deg` được exporter tính từ dữ liệu snapshot/event đã có (vị trí, bóng, role, event):

1. Đang di chuyển (speed > 0,5) và KHÔNG phải GK set/shuffle/backpedal → `facing = travel_deg`.
2. GK ở gần bóng (set/shuffle/backpedal) → `facing = hướng tới bóng`.
3. Carrier đứng yên (speed ≤ 0,5, đang giữ bóng) → `facing = hướng tới khung thành đối phương` (tấn công) — PROVISIONAL.
4. Non-carrier đứng yên → hậu vệ/GK: `facing = hướng tới bóng`; tiền vệ/tiền đạo: giữ `facing` cuối cùng (không quay lung tung).
5. Lúc chuyền (event pass): `facing` tại thời điểm chuyền = hướng tới người nhận (từ vị trí receiver lúc event) — PROVISIONAL, cần check bằng video.

`head_deg` v1 = `facing_deg`. Đây là **giới hạn đã biết và ghi rõ**: OP-4 và L2-4 chứng minh đầu quay độc lập với thân (quét, quan sát hàng rào). V1 chấp nhận sai số này; head độc lập là việc vòng sau (cần model gaze + clip scanning — chưa có).

### §1.6 Procedural layer (code, không cần asset) — chỉ những gì không xung đột clip

Procedural áp dụng ở mức NHÓM (không đụng xương đang chạy clip) hoặc ở xương clip đang để tĩnh:

| Hiệu ứng | Cách làm | Khi nào |
|---|---|---|
| `lean_deg` | nghiêng cả nhóm về trước quanh trục ngang, theo `travel_deg`; độ nghiêng ∝ speed, chặn trên 12° (PROVISIONAL) | đang chạy (speed > 2) |
| GK set crouch | xoay nhóm hơi chúi + hạ thấp nhóm 0,05m (PROVISIONAL) | GK idle gần bóng |
| GK shuffle | bước ngang = locomotion `walk` + `facing` = hướng bóng (§1.5 quy tắc 2) | GK di chuyển ngang gần vạch vôi |
| `hands_on_hips` | xoay xương vai/khuỷu về tư thế chống hông — CHỈ khi clip active là idle (xương tay rảnh) | idle + energy < 50 (§1.7) |
| Tay dang khi nhận bóng bổng | xoay xương vai dang ngang — CHỈ trong cửa sổ receive khi bóng trên không | receiver, ball.y > 1m (PROVISIONAL) |

Cấm: procedural đầu quay quét giả (không có model gaze — quay đầu giả là bịa); procedural dive (hoãn hẳn theo B7, §5). Procedural slide (lean/crouch khi chồm) chỉ dùng cho tackle ĐỨNG (không clip); slide thật dùng clip `Soccer Tackle` + RIG→nhóm (§2.3.8), không bịa bằng procedural.

### §1.7 Fatigue nhìn thấy được

- `energy` đã có trong frame. Vùng theo file 67: < 50 (Đuối sức/Kiệt sức) → idle chuyển sang `hands_on_hips` (§1.6); < 25 → thêm bước chậm (ép band locomotion xuống một bậc khi idle/walk, PROVISIONAL).
- Không đọc effort suy diễn (cảnh báo file 67: sim gán sprint quá nhiều) — chỉ đọc `energy` thật trong frame.

---

## §2. Luồng dữ liệu: sim → exporter → timeline → viewer

### §2.1 Sim — KHÔNG đổi logic quyết định

Pose là góc NHÌN chỉ-đọc trên state sim, không phải cơ chế mới. Sim không thêm field quyết định nào; mọi thứ pose cần đã có: vị trí, tốc độ, `state`, `role`, `energy`, event (pass/dribble/tackle/shot/save/throw-in…), vị trí bóng. Ngoại lệ duy nhất: `facing` không tồn tại trong sim — nó được TÍNH Ở EXPORTER (§2.2), không đưa vào sim.

### §2.2 Exporter — thêm 4 field (cộng thêm, không phá format timeline-v1)

`TimelineFramePlayer` thêm (làm tròn như field hiện có — độ 2 chữ số thập phân, `pose_t` 2 chữ số):

| Field mới | Kiểu | Cách tính |
|---|---|---|
| `facing_deg` | number | quy tắc §1.5, từ snapshot + event + vị trí bóng/khung thành |
| `head_deg` | number | v1 = `facing_deg` |
| `pose` | string | enum §1.1 (`idle/walk/jog/sprint/pass/dribble/tackle/slide/header/throw_in/shot/receive/set/shuffle/ground/air`) — suy từ `loco` + event clip window + role/GK, flatten theo thứ tự ưu tiên §2.2.1 |
| `pose_t` | number \| null | tiến độ 0..1 trong clip action hiện tại = `(frameT − eventT) / clipDur`; null khi locomotion thuần |

Thay đổi nhỏ kèm theo (trong phạm vi vòng này):
- Thêm map throw-in vào `CLIP` (`throw_in` → clip embed, §1.3), map shot → `sk.strike_forward_jog.anim` (PROVISIONAL, §6 B5), và map `pass_failed` → clip pass (§1.3, F-N5).
- Chốt MỘT bảng locomotion bands (§1.2) cho cả exporter và script re-export — xóa mâu thuẫn ngưỡng §0.1.
- `anim` (tên file FBX) GIỮ NGUYÊN để tương thích ngược — viewer map `anim` → clip qua bảng §3.3; `pose` là field mới có thẩm quyền cho phase/acceptance.

### §2.2.1 Flatten `pose` — thứ tự ưu tiên + bảng map pose → clip/procedural (F-N4)

Khi nhiều điều kiện cùng đúng, `pose` lấy theo thứ tự ưu tiên (quyết ở vòng fix — PROVISIONAL, chỉnh bằng test ở vòng implement):

1. **action** (pass/dribble/tackle/slide/header/throw_in/shot) — clip hành động thắng mọi trạng thái khác.
2. **ground / air** — trạng thái nằm/trên không thắng locomotion và GK-state.
3. **set / shuffle** (GK) — thắng locomotion thường và receive.
4. **receive** — thắng locomotion thường.
5. **loco** (idle/walk/jog/sprint) — mặc định.

| `pose` | Viewer hiển thị | Nguồn |
|---|---|---|
| `idle` | `sk.soccer_idle` | embed |
| `walk` | `sk.walking.anim` | embed |
| `jog` | `sk.jog_forward` | embed |
| `sprint` | `sk.jog_forward` + timeScale | embed |
| `pass` | `sk.soccer_pass.anim` | embed |
| `dribble` | `Dribble` | extract (a') |
| `tackle` | locomotion + procedural lean/crouch (§1.6) | procedural — không clip |
| `slide` | `Soccer Tackle` + RIG→nhóm (§2.3.8) | extract (a') |
| `header` | `sk.soccer_header.anim` | embed |
| `throw_in` | `sk.throw_in.anim` | embed |
| `shot` | `sk.strike_forward_jog.anim` | embed |
| `receive` | locomotion + procedural tay dang (§1.6) | procedural |
| `set` | idle + crouch procedural (§1.6) | procedural |
| `shuffle` | walk + facing = hướng bóng (§1.6) | procedural |
| `ground` | KHÔNG clip v1 — xem ghi chú dưới | — |
| `air` | KHÔNG clip v1 — xem ghi chú dưới | — |

Ghi chú: `pass_failed` không phải giá trị `pose` riêng — exporter map event `pass_failed` → clip pass và `pose` tương ứng là `pass` (§1.3, F-N5). `ground`: không có trigger độc lập ở v1 — trạng thái nằm chỉ xuất hiện trong clip slide (đã phủ bởi `slide`); nếu `ground` xuất hiện mà không có action slide kèm, fallback = giữ frame pose cuối, ghi là gap. `air`: nhảy chỉ xuất hiện trong clip header (đã phủ); nếu `air` xuất hiện độc lập, fallback = locomotion.

### §2.3 Viewer — registry clip + phát theo event + crossfade

1. **Registry:** lúc tải, viewer nạp (a) 16 clip embed từ `player.glb` (đã có), (b) file `anims-only.glb` (extract, §3) nếu phương án chính được chọn. Map tên theo bảng §3.3. Clip nào thiếu → fallback `sk.idle.anim` + ghi lỗi thật (như cơ chế `clipErrors` hiện có), không thay thế lặng.
2. **Xoay nhóm:** `group.rotation.y` dùng `facing_deg` thay cho `heading_deg`. `heading_deg` vẫn đọc làm `travel_deg` (lean + chọn strafe/backward).
3. **Phát clip theo event (neo thời gian):** khi frame có `pose` là action, viewer tìm event tương ứng (khớp `player` + `action` + `t` gần nhất trong `timeline.events`), phát clip từ offset `(frameT − event.t)` thay vì từ 0. Locomotion loop bình thường. Hết clip → blend về locomotion.
4. **Crossfade (PROVISIONAL, chỉnh bằng mắt):** locomotion↔locomotion 0,15s; vào action 0,10s; ra khỏi action 0,20s. Thay `stopAllAction()` cắt cứng hiện tại bằng `mixer.clipAction().crossFadeTo()` (API có sẵn trong three r160).
5. **Sprint:** `action.timeScale = clamp(speed / v_clip, 1, 2,2)` (PROVISIONAL; `v_clip` = tốc độ mặt đất tự nhiên của clip jog — BLANK, đo ở vòng implement, §6 B2).
6. **Procedural layer** (§1.6) áp sau mixer update mỗi frame; chỉ khi không xung đột xương.
7. **Phase REACT/FINISH tính bằng thời gian** từ event (1,0s / 0,5s, §1.4) — sửa quirk frame-count của `phaseInfo` (§0.2) trong cùng vòng implement (đổi 10-frame thành giây; đây là sửa viewer, không đổi format timeline).
8. **Root-motion cho clip ground (slide):** track `RIG` bị `retargetClip` bỏ (không có bone `RIG` trong player.glb — xem §0.3 B3), nên viewer áp riêng phần dọc + xoay của RIG lên nhóm khi phát clip slide: `group.position.y = RIG_Y(t) − RIG_Y(0)` (hạ nhóm đúng độ sâu hông xuống đất; clip `Soccer Tackle`: 0 → −0,83m) và lean nhóm theo rotation RIG tương đối so với t=0. Phần ngang (RIG X/Z — trượt 5,33m về trước) KHÔNG áp lên nhóm: vị trí ngang do timeline sim sở hữu (áp nữa là đếm đôi, cùng lý do mất root-motion ở locomotion là đúng). Nếu vòng implement không làm được bước này, slide KHÔNG dùng clip (fallback locomotion + procedural lean) — clip retarget không có RIG sẽ chỉ hiện nhân vật đứng xoay chân tại chỗ, sai hoàn toàn.

### §2.4 Đồng bộ chân–bóng

Giữ nguyên check >1,5m hiện có (`updateBallSync`): pose không được giấu lệch bóng-chân. Clip pass/header phải căn sao cho chân/tay chạm bóng tại `pose_t` ≈ thời điểm contact của event (event.t). Acceptance đo điều này (§4).

### §2.5 Rủi ro luồng dữ liệu

- Timeline 1 fps: `pose` đổi tối đa 1 lần/giây; clip ngắn (1,3–1,75s) có thể chỉ hiện 1–2 frame nhãn — neo theo event (§2.3.3) là bắt buộc, không phải tối ưu.
- `facing` suy từ exporter là ƯỚC LƯỢNG (không có ground truth thân trong sim) — QC phải đối chiếu video thật, không chỉ check code.

---

## §3. Hiển thị trên Cloudflare trong giới hạn 25MB — phương án + số đo thật

Giới hạn: **25MB / 1 file** (Cloudflare). Deploy hiện tại ~33,5MB tổng; file lớn nhất: timeline 19,3MB, stadium.glb 7,3MB, player.glb 4,1MB. Mọi phương án dưới đây đo trên số thật ở §0.2–§0.3.

### Phương án (a): Convert clip FBX cần thiết sang GLB nguyên file — LOẠI (đo thật)

- Số đo: mỗi clip convert nguyên file = **5,77–5,86 MB** (6 clip đo thật). 6 clip = ~35 MB.
- Ưu: không cần tách track, giữ nguyên mesh Mixamo.
- Nhược: 98% dung lượng là mesh (5.659.136 B) lặp lại 6 lần; mỗi clip một file 5,8MB — vừa tốn băng thông, vừa trùng mesh với player.glb; thêm clip mới = +5,8MB/clip.
- Kết luận: đo xong thì loại. Con số 39MB FBX làm người ta tưởng animation nặng — thật ra animation chỉ 24–120 KB/clip; nặng là mesh.

### Phương án (a'): Tách track animation-only, gộp vào 1 file chung skeleton — PHƯƠNG ÁN CHÍNH (đo thật)

- Số đo: 6 clip animation thật = **409.216 B**; file gộp đo thật `anims-only-6clips.glb` = **492.528 B** (JSON 83.284 B + BIN 409.216 B). Mỗi clip thêm sau này ~24–120 KB.
- Cách làm (vòng implement): lấy animation từ GLB đã convert (FBX2glTF 0.9.7) → tách track → gộp vào 1 file `anims-only.glb` chung 1 skeleton (đã chứng minh bằng `merge_anims.py` trong cycle này — file đo được reload OK, 0 channel target lỗi) HOẶC nhét thẳng track vào `player.glb` (cùng skeleton, +~0,5MB → player.glb ~4,6MB). Quyết chọn 1 trong 2 ở vòng implement (tiêu chí: file nào cache tốt hơn; mặc định: nhét vào `player.glb` để chỉ tải 1 file model).
- Ưu: rẻ nhất trong các phương án có mocap thật (0,5MB cho 6 clip); giữ chuyển động mocap thật; skeleton tương thích (overlap base-name 51/52, `retargetClip` có sẵn khớp bằng `endsWith`).
- Nhược/rủi ro: (i) Hips/root-motion ĐÃ RÕ ở v2 (B3 — track `RIG` là root-motion, bị retarget bỏ; slide cần quy tắc RIG→nhóm §2.3.8); (ii) cần bước tách track ở build (thêm công cụ đo vào pipeline, không thêm vào runtime); (iii) JSON chunk 83 KB hơi phình do 306 bufferView riêng — tối ưu được bằng cách gộp bufferView (ghi chú, không bắt buộc v1).
- Tổng dung lượng deploy sau phương án: player.glb ~4,6MB (hoặc +0,5MB file riêng) — vẫn xa dưới 25MB/file.

### Phương án (b): Pose procedural hoàn toàn bằng code — DỰ PHÒNG (0 byte asset)

- Số đo: 0 byte asset; code ước tính vài trăm dòng (chưa viết — không đo được, ghi rõ).
- Ưu: 0 dung lượng; làm được lean/crouch/hands-on-hips/shuffle (§1.6); không phụ thuộc asset.
- Nhược: KHÔNG làm được chuyển động phức tạp (vung chân chuyền, đánh đầu, xoạc, dive) bằng xoay xương thô — trông robot, đúng kiểu "chưa giống thật" ba phàn nàn. Chỉ đủ cho tư thế tĩnh + nghiêng người.
- Kết luận: dự phòng khi (a') trục trặc (vd: track Hips không dùng được + không sửa được). Khi đó v1 = clip embed (d) + procedural (b), hoãn clip extract.

### Phương án (c): Hybrid — embed + extract + procedural (thực chất là phương án chính + dự phòng)

- Đây chính là kiến trúc v1: clip embed (§3.3) + clip extract (a') + procedural (§1.6). Liệt kê riêng để rõ: không có phương án nào một mình phủ hết — embed thiếu tackle đứng + dribble, extract v1 thiếu dive, procedural chỉ phủ tư thế tĩnh.

### Phương án (d): Chỉ dùng 16 clip embed sẵn trong player.glb — 0 byte thêm, NHƯNG KHÔNG ĐỦ

- Số đo: 0 byte thêm (854.788 B đã nằm trong player.glb 4,1MB).
- Ưu: 0 công việc asset, 0 rủi ro retarget, đã có sẵn jog/strafe/backward/turn/pass/header/throw-in/strike.
- Nhược: thiếu tackle đứng, dribble, idle "soccer" dài (soccer_idle 6,2s thì có — đủ), và toàn bộ chuỗi dive/receive (slide đã có clip extract — xem §0.3). Dribble bằng jog thường sẽ không có động tác chân chạm bóng; tackle đứng không có gì để map.
- Kết luận: (d) là NỀN của v1, không phải toàn bộ v1. Nếu chỉ làm (d), tackle đứng/dribble vẫn idle — ba vẫn sẽ thấy sai ở đúng 2 hành động tranh chấp nhiều nhất.

### §3.3 Bảng map cuối cùng (timeline `anim` → clip viewer v1)

| Timeline `anim` | Viewer clip v1 | Nguồn | Bytes thêm |
|---|---|---|---|
| `Idle.fbx` | `sk.soccer_idle` | embed | 0 |
| `WALK IN PLACE.fbx` | `sk.walking.anim` | embed | 0 |
| `RUN IN PLACE.fbx` (jog band) | `sk.jog_forward` | embed | 0 |
| `RUN IN PLACE.fbx` (sprint band) | `sk.jog_forward` + timeScale | embed | 0 |
| `Soccer Pass.fbx` | `sk.soccer_pass.anim` | embed | 0 |
| `Dribble.fbx` | `Dribble` | extract (a') | 71.232 |
| `Soccer Tackle.fbx` | `Soccer Tackle` (slide) | extract (a') | 36.464 |
| `Soccer Header.fbx` | `sk.soccer_header.anim` | embed | 0 |
| throw-in (mới) | `sk.throw_in.anim` | embed | 0 |
| shot (mới) | `sk.strike_forward_jog.anim` | embed | 0 |
| **Tổng thêm** | | | **107.696 B (+ JSON overhead ~30KB ≈ 138KB ≈ 0,13MB) — chỉ extract 2 clip cần** |

Lưu ý: phương án chính (a') đo cho 6 clip là 492.528 B; nhưng v1 chỉ CẦN extract 2 clip (Dribble + Tackle) vì 4 clip còn lại đã có bản embed tương đương — tổng thêm thật của v1 ≈ **~0,13MB** (107.696 B + overhead JSON ~30KB ≈ 138KB). 4 clip FBX còn lại (Pass/RUN/Idle/Header) chỉ extract nếu visual A/B (§6 B1) cho thấy bản embed thua bản FBX. Ghi rõ để không tốn công extract thừa.

### Đề xuất

- **Chính: (c) hybrid — embed (d) + extract 2 clip (a') + procedural (§1.6).** Lý do: rẻ nhất có mocap thật (~0,13MB thêm), 0 rủi ro dung lượng (xa dưới 25MB/file), tái dùng `retargetClip` + clip embed đã có, procedural phủ đúng phần không có clip (lean/crouch/hands-on-hips).
- **Dự phòng: (d) + (b)** — nếu extract gặp vấn đề không sửa được (vd: RIG→nhóm không làm được), v1 dùng embed + procedural, dribble/tackle fallback về jog/idle và ghi rõ là gap mở (không bịa clip).

---

## §4. Acceptance — screenshot theo từng hành động, tiêu chí "đúng" là gì

Chạy trên timeline deploy (seed 8, L5b+§1 — pose không đổi số liệu trận đấu). Mỗi hành động chụp desktop 1280×720 + mobile landscape 844×390, tại thời điểm event (dùng nút nhảy tới bàn thắng / scrub tới event). Người kiểm (QC độc lập) tự mở ảnh, không chấm bằng số suite.

| Hành động | Thời điểm chụp (vd) | Tiêu chí ĐÚNG |
|---|---|---|
| Chạy (jog) | cầu thủ chạy không bóng, speed 2–6 | thân nghiêng về trước theo hướng chạy; chân luân phiên (không trượt — bàn chân chạm đất không trượt ngang > 0,1m trong lúc plant, PROVISIONAL); không teleport |
| Sprint | speed ≥ 6 | timeScale thấy rõ nhanh hơn jog; sải chân dài hơn jog (so bằng mắt với clip jog) |
| Đi bộ | speed 0,5–2 | bước chậm, thân thẳng, tay vung nhẹ |
| Đứng (idle) | speed < 0,5, energy > 50 | dáng soccer_idle, mặt hướng theo `facing` (§1.5), không đứng đơ hướng 0° |
| Mệt (idle, energy < 50) | cuối trận, energy < 50 | tay chống hông, thấy rõ khác idle thường |
| Chuyền | event pass ±0,2s | chân vung chạm bóng: chân–bóng ≤ 0,5m tại frame contact (chuẩn motion method); thân hướng về người nhận; clip phát từ offset (frameT − event.t), sai số < 0,1s |
| Dẫn bóng | event dribble | chân chạm bóng nhịp nhàng, bóng sát chân, không chạy xuyên qua bóng |
| Tackle đứng | event tackle (không phải slide) | chân chồm về phía bóng, thân hạ thấp (procedural lean/crouch); KHÔNG nằm đất — không có clip tackle đứng trong pack |
| Xoạc trượt (slide) | event tackle (slide) | thân đổ xuống đất: hông ≤ 0,35m lúc trượt sâu, thân nằm ngang, chân trước duỗi; kiểm trên clip ĐÃ RETARGET + RIG→nhóm (§2.3.8), không kiểm trên FBX gốc |
| Đánh đầu | event header (nếu có trong timeline) | thân bật lên, đầu chạm bóng tại `pose_t` contact; BLANK nếu timeline không có event header |
| Ném biên | event throw-in | 2 tay đưa bóng qua đầu (clip throw_in), chân đứng sau vạch |
| Sút | event shot | chân vung về phía khung thành; bóng rời chân tại contact (PROVISIONAL — clip strike_forward_jog là sút trong lúc chạy) |
| GK đứng (set) | GK idle gần bóng | gối gập, tay dang, mặt hướng bóng |
| GK shuffle | GK di chuyển ngang | bước ngang, mặt hướng bóng, không quay lưng |
| Chuyển tiếp | bất kỳ lúc đổi anim | không cắt cứng (crossfade thấy mượt ở 1x), không kẹt ở T-pose quá 1 frame |

**Tiêu chí chung (mọi hành động):** không T-pose trừ frame tải đầu; không teleport (vị trí liên tục giữa 2 frame kề); không trượt chân (chân plant không trượt ngang); bóng–chân ≤ 0,5m lúc contact; `facing` đúng quy tắc §1.5 (check bằng mắt: carrier mặt về hướng tấn công, hậu vệ mặt về bóng).

**Cách đo foot–ball:** dùng frame timeline (x/z cầu thủ + bóng) tại event.t ±0,1s — đo từ dữ liệu, không đo bằng mắt trên ảnh.

---

## §5. KHÔNG làm trong vòng này (ghi rõ để không lan scope)

- Không train ML animation (không GPU; motion method đã chốt: mocap + vật lý + blend).
- Không thêm clip mới ngoài pack 24 FBX hiện có + 16 clip embed trong player.glb (không mua/tải clip mới).
- Không đổi movement model / sim decision (pose chỉ đọc state; `facing` tính ở exporter, không đưa vào sim).
- Không deploy file FBX (chỉ file anims-only GLB đã tách track, hoặc nhét vào player.glb).
- Không phá format timeline-v1 (chỉ thêm field, §2.2).
- Không làm chuỗi GK dive (đã quyết hoãn hẳn — B7), hurdle, shield side-on, scanning, wall shuffle, get-up chain độc lập — các chuỗi này cần clip không tồn tại hoặc model gaze; hoãn sang vòng sau, ghi là gap mở (không bịa bằng clip sai). Slide-tackle KHÔNG còn trong danh sách này: clip `Soccer Tackle` phục vụ slide ở v1 (xem §1.3); chuỗi get-up đầy đủ sau ngã (ngoài đoạn đứng dậy ngắn trong clip slide 1,75s) vẫn hoãn. Clip `Soccer Tackle (1)` không dùng ở v1 (đoạn dive đầu-trước trong clip là ứng viên vòng sau, không phải clip dive sạch — xem §0.3).
- Không sửa số liệu trận đấu (pose không đổi goals/shots/pass — acceptance chỉ kiểm tra hình ảnh + đồng bộ).
- Không đổi camera / sân / HUD (thuộc chat UI Game).

---

## §6. Hằng số PROVISIONAL + BLANK (chưa đo được thì ghi BLANK, không bịa số)

### Hằng số PROVISIONAL (ghi nguồn, chỉnh ở vòng implement bằng mắt + đo)

| Hằng số | Giá trị | Nguồn |
|---|---|---|
| Ngưỡng sprint | 6,0 m/s | PROVISIONAL — chưa đo từ tracking; tốc độ sprint sim tới ~9,45 m/s |
| Góc strafe/backward | 45° (travel vs facing) | PROVISIONAL — chỉnh bằng mắt |
| Crossfade vào/ra action | 0,10s / 0,20s; locomotion 0,15s | PROVISIONAL — API three r160 có sẵn, thời gian chỉnh bằng mắt |
| REACT / FINISH | 1,0s / 0,5s | PROVISIONAL — từ cửa sổ 1s của phaseInfo hiện tại (10 frame @10fps) |
| Lean chặn trên | 12° | PROVISIONAL — "chạy chúi trước" (movement doc, ước lượng mắt, không đo góc) |
| Trượt chân cho phép | 0,1m lúc plant | PROVISIONAL — ngưỡng kiểm tra, chưa đo từ tracking |
| timeScale sprint cap | 2,2 | PROVISIONAL — tránh clip vỡ hình khi tăng tốc quá đà |
| GK set hạ thấp nhóm | 0,05m | PROVISIONAL |
| Facing carrier đứng yên → hướng khung thành | quy tắc §1.5.3 | PROVISIONAL — cần check video |

### BLANK — cần đo/quyết trước hoặc trong vòng implement

| ID | Nội dung | Ai quyết / đo thế nào |
|---|---|---|
| B1 | Bản embed vs bản FBX cho Pass/Header/RUN/Idle — cái nào nhìn đúng hơn | Visual A/B ở vòng implement, ba là mắt cuối; mặc định dùng embed (0 byte) |
| B2 | `v_clip` (tốc độ mặt đất tự nhiên của `sk.jog_forward`) + ngưỡng sprint thật | Đo từ clip (quãng đường/cycle) + tracking GSR; chưa đo |
| B3 — ĐÃ TRẢ LỜI (v2) | Track `RIG` = root-motion (translation + rotation toàn thân), bị `retargetClip` bỏ vì player.glb không có bone `RIG` | Xem §0.3 + §2.3.8: locomotion mất root-motion là đúng (tránh đếm đôi vị trí nhóm); slide cần RIG Y + lean áp lên nhóm; acceptance slide kiểm trên clip đã retarget. Heuristic `posScale` có thể kích hoạt sai trên root-motion mét — ghi chú, không sửa code ở vòng này. |
| B4 | Nhét track extract vào `player.glb` hay file `anims-only.glb` riêng | Vòng implement quyết theo cache/tải (mặc định: vào player.glb) |
| B5 | Sút đứng vs sút trong lúc chạy — `strike_forward_jog` có đủ không | Visual check; nếu không đủ thì shot đứng giữ BLANK (như hiện tại) thay vì bịa |
| B6 | Head/gaze độc lập (scanning) | Hoãn — cần model gaze trong sim + clip; chưa có thiết kế |
| B7 — ĐÃ QUYẾT: hoãn hẳn | GK dive: ba quyết 2026-11-07 12:01 TẠM BỎ khỏi pose v1 (chưa liên quan sâu chiến thuật). Không còn là câu hỏi mở. | §5 đã hoãn GK dive; vòng implement không làm dive dưới bất kỳ hình thức nào (kể cả procedural hay đoạn dive trong `Soccer Tackle (1)`). |
| B8 | Tốc độ chạy thực của clip embed (để timeScale không sai) | Đo ở vòng implement (như B2) |
| B9 | `pose_t` có cần cho locomotion không (hiện null) | Vòng implement quyết — mặc định null |

### Quyết cần ba/parent (ngoài QC)

- B7 đã quyết (hoãn hẳn GK dive — ba quyết 2026-11-07 12:01), không còn trong danh sách hỏi.
- B1: nếu ba muốn xem A/B embed-vs-FBX trước khi implement thì nói con (tốn 1 vòng chụp so sánh).

---

## Phụ lục — Bảng số đo tổng hợp (đo thật trong khảo sát này)

**A. FBX pack:** 24 file, 39.125.936–40.132.192 B/file, tổng ~902 MB. Timeline dùng 6/24 clip.

**B. Convert FBX→GLB (FBX2glTF 0.9.7, mặc định):** GLB nguyên file 5.774.344–5.861.052 B/clip; mesh 5.659.136 B (98%); animation thật 23.936–110.528 B/clip; tổng 6 clip 409.216 B. Tackle (1) convert thêm ở vòng fix: GLB 5.847.124 B, animation 94.128 B.

**C. Merge animation-only:** `anims-only-6clips.glb` = 492.528 B (JSON 83.284 + BIN 409.216), 6 animation, 306 accessor, 73 node, verify reload OK.

**D. player.glb embed:** 16 clip, dữ liệu animation duy nhất 854.788 B; file 4.141.276 B; 65 joint; skeleton `mixamorig5:*`.

**E. Deploy hiện tại:** ~33,5MB tổng; giới hạn 25MB/file; file lớn nhất timeline 19,3MB. Thêm v1 ≈ 0,13MB (2 clip extract: 107.696 B + overhead JSON ~30KB) — xa dưới giới hạn.

**F. Timeline deploy:** 118.822 player-frame; Idle 43,2% / RUN 37,3% / WALK 18,4% / Pass 0,6% / Dribble 0,4% / Tackle 0,1%.
