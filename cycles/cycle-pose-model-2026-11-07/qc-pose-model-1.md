# QC độc lập — Design draft pose model (vòng 1)

- **Cycle:** `cycles/cycle-pose-model-2026-11-07/`
- **Draft được QC:** `design-pose-model-DRAFT.md` (420 dòng) + `CYCLE.md` + `measure-fbx2gltf/` (6 clip GLB + `anims-only-6clips.glb` + `merge_anims.py`)
- **QC ngày:** 2026-11-07 ~12:00–12:20 +07
- **Vai trò:** verify-only — KHÔNG sửa draft, KHÔNG sửa code, KHÔNG implement
- **Verdict: ❌ FAIL** — 1 finding blocking, 10 non-blocking
- **Không tuyên bố Done / green_bug_free** (đây là QC design, không phải deliverable build)

## Quyết định của ba ghi nhận trong báo cáo này

- **B7 GK dive — ba quyết 2026-11-07 12:01: TẠM BỎ, hoãn hẳn khỏi pose v1** (lý do ba nói: chưa liên quan sâu chiến thuật). Draft §6 B7 vốn đề xuất hoãn — nay đã thành quyết định, không còn là câu hỏi mở. Draft nhất quán với quyết định này (§5 đã hoãn GK dive). Vòng fix chỉ cần cập nhật trạng thái B7 từ "câu hỏi mở" thành "ĐÃ QUYẾT: hoãn hẳn" (xem F-N8). Các điểm BLANK khác giữ nguyên.

## Phương pháp

Đọc code/file thật, tính lại số bằng parser GLB/JSON tự viết (struct + json, không tin lời draft):

- Timeline: `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` (19.279.735 B, 5401 frame, 3131 event) — đếm lại phân bố anim + event actions.
- Exporter: `engine/src/timeline-export.ts`; re-export: `engine/run-sim-export-full-l5c.ts:121`.
- Viewer: `viewer-3d/demo-timeline.js` (setAction, phaseInfo, preload, retargetClip, applyFrame); `viewer-3d/libs/three.module.js` (r160); deploy: `cloudflare-viewer/build-deploy-seed8.py`.
- `viewer-3d/models/player.glb` (4.141.276 B) và 6 GLB convert trong `measure-fbx2gltf/` + `anims-only-6clips.glb` — parse GLB, đếm bytes accessor theo 2 phương pháp (A: dedup = bytes duy nhất; C: không dedup = cộng dồn theo sampler), đọc RIG translation/rotation track.
- QC tự convert `Soccer Tackle (1).fbx` bằng `~/tools/fbx2gltf` ra `/tmp/tackle1.glb` (file tạm, không nằm trong cycle) để kiểm chứng nốt biến thể (1) — draft chỉ convert 1 trong 2 clip Tackle.
- Nguồn ngoài: `modern-football/67-energy-gauge.md`, `analysis/movement-mu-bou.md`.

---

## Đã kiểm chứng ĐÚNG (không finding)

1. **Exporter chỉ có 3 clip event.** `timeline-export.ts:75-79` — `CLIP = {pass, dribble, tackle}`; cửa sổ `[t, t+0.9)` (dòng 204-206); shot/throw-in/goal-kick/clearance/free-kick/save/corner = BLANK (không có entry CLIP). ✓
2. **Phân bố anim tính lại khớp tuyệt đối.** Trên 118.822 player-frame: Idle 51.315 (43,2%), RUN 44.295 (37,3%), WALK 21.915 (18,4%), Pass 759 (0,6%), Dribble 469 (0,4%), Tackle 69 (0,1%). ✓
3. **`heading_deg` là hướng DI CHUYỂN, không phải hướng thân.** `timeline-export.ts:190-200`: `heading = atan2(dz, dx)` từ độ dời, chỉ cập nhật khi `speed > 0,05`, giữ nguyên khi đứng yên, mặc định `0`. ✓
4. **Mâu thuẫn ngưỡng RUN là thật.** Exporter: RUN khi `speed > 4,0` (`timeline-export.ts:81-83`); re-export: RUN khi `speed > 2,0` (`run-sim-export-full-l5c.ts:121`, lambda `loco` + comment). Timeline đang deploy dùng ngưỡng re-export. ✓
5. **P6 map mọi anim về `glbIdle` vì FBX ~39MB > 25MB.** `build-deploy-seed8.py:12, 150, 170-176` — comment + code map `clipCache[file] = glbIdle`, thông báo "mỗi file ~39MB". ✓
6. **`setAction` cắt cứng, không crossfade.** `demo-timeline.js:326-336`: `p.mixer.stopAllAction()` rồi `clipAction().play()`; grep `crossFade` trong file = 0 kết quả. ✓
7. **`phaseInfo` REACT/FINISH = 10 frame = 10 giây trên timeline 1fps là quirk thật.** `demo-timeline.js:109-120`: `s.startIdx - 10` / `s.endIdx + 10`; comment dòng 56-57 ghi cửa sổ 1s (từ timeline mẫu 10fps). ✓
8. **player.glb: 16 clip, 854.788 byte animation duy nhất.** Đo lại: JSON chunk 644.568 B ✓, 65 joints (toàn `mixamorig5:*`), 72 node, 7 ảnh; tổng duy nhất 854.788 ✓; từng clip duration/keys khớp bảng draft (vd. jog_forward 0,83s/26 keys; offensive_idle 10,57s/318 keys). ✓
9. **Số đo FBX→GLB (phần đúng):** mesh mỗi file convert = 5.659.136 B ✓; anim-only Pass 70.384 / RUN 23.936 / Idle 110.528 / Dribble 71.232 ✓; file gộp `anims-only-6clips.glb` 492.528 B = JSON 83.284 + BIN 409.216 ✓, 6 animation, 306 accessor, 0 channel target lỗi, 73 node — parse sạch bằng parser GLB nghiêm ngặt. ✓
10. **Skeleton overlap 51/52 base-name, chỉ thừa RIG.** Clip convert target 52 node (Pass/Dribble/Tackle/Header); joint player.glb thiếu: `HeadTop_End`, `Hips`, 10 đốt ngón tay `*4`, `LeftToe_End`/`RightToe_End` (14 joint) — khớp mô tả draft. ✓
11. **`retargetClip` khớp bằng `endsWith` là thật; API crossfade/timeScale có sẵn trong three r160.** `crossFadeTo` tại `three.module.js:49476`, `this.timeScale = 1` (AnimationAction) tại dòng 49339. ✓
12. **Toán hybrid đúng:** Dribble 71.232 + Tackle 36.464 = 107.696 ✓; phương án (a) ~35MB đúng (6 × 5,77–5,86MB, mesh lặp 5.659.136 × 6). ✓
13. **File 67 đúng:** drain sprint −0,0015 / jog −0,0005 / walk +0,0006 mỗi tick; `staminaScale = 1,6 − stamina/20`; `fatigueFactor = 0,55 + 0,45 × energy/100`; cảnh báo pressing distance 62% tổng quãng đường MU (`67-energy-gauge.md:74`). OP-4 ba hướng độc lập đúng (`movement-mu-bou.md:217, 235-236`). ✓
14. **Event cho §4:** shot 20, throw-in 55, tackle 69 event có trong timeline — các hàng acceptance đo được; header event = 0 → hàng đánh đầu BLANK đúng như draft đã lường trước. ✓
15. **27 điểm PROVISIONAL đều ghi nguồn/lý do.** `grep -c PROVISIONAL` = 27; mỗi điểm kèm giá trị + lý do (xem lưu ý đếm ở F-N7e). ✓
16. **BLANK B1–B9 là gap thật, không phải quyết định trá hình; danh sách hoãn §5 nhất quán với phạm vi** (slide/dive/hurdle/shield/scanning/wall shuffle/get-up đều hoãn; B7 nay đã có quyết định của ba — xem F-N8). ✓
17. **`merge_anims.py` làm đúng như draft mô tả** (chỉ copy bytes accessor của animation sampler, remap target theo tên, assert node list giống nhau 6 file, bỏ mesh/materials/images/skins); tool `~/tools/fbx2gltf` tồn tại, 12.856.400 B. ✓
18. **Viewer không dùng `fp.state`/`fp.role`** (chỉ `p.role` ở danh sách squad); preload tải đúng các anim có trong timeline qua `FBXLoader.loadAsync('./models/anim/' + file)`, lỗi ghi thật vào `clipErrors` (`demo-timeline.js:545-575`). ✓

---

## Findings BLOCKING

### F-B1 — [BLOCKING] Khẳng định "cả 2 clip Tackle đều là standing/lunge, không có trạng thái nằm trượt đất" là SAI đối với cả hai clip — đo root-motion cho thấy cơ thể xuống đất

**Vấn đề:** Draft §0.3 khẳng định: *"cả 2 clip Soccer Tackle / Soccer Tackle (1) đều là standing/lunge tackle — chân luôn gập, không có trạng thái nằm trượt đất (đã xác minh bằng frame)"*. Trên cơ sở đó, §1.3 map `Soccer Tackle` → tackle đứng, cấm map vào slide; §5 hoãn chuỗi slide với lý do "cần clip không tồn tại". Cả ba quyết định này đều dựa trên khẳng định trên — và khẳng định đó bị dữ liệu chuyển động của chính clip bác bỏ.

**Bằng chứng (đo lại từ GLB convert, đơn vị mét — RIG là gốc skeleton, bind Y = 1,165m, con là Spine/LeftUpLeg/RightUpLeg, KHÔNG có node Hips):**

- **Soccer Tackle.fbx** (1,75s, `measure-fbx2gltf/Soccer Tackle.glb`):
  - RIG translation Y: 1,09 (t=0) → **0,26 (t=0,58s)** → 0,34 (t=1,00) → 0,85 (t=1,50) → 1,05 (cuối). Hông xuống còn 26cm trên mặt đất.
  - RIG rotation: tối đa **105,8° tại t=0,75s** (7,6° lúc đầu, 17,8° cuối) — cơ thể xoay quá phương ngang, tức là nằm xuống đất.
  - RIG translation Z: 0 → 3,47 (t=0,58) → 4,52 (t=1,00) → 5,33 (cuối) — cơ thể tiếp tục trượt về trước ~2m trong lúc thấp (Y 0,26–0,34), rồi đứng dậy lại vào cuối clip.
  - Chuỗi: tiếp cận → đổ xuống đất → trượt về trước khi đang thấp → đứng dậy. Đây là chữ ký chuyển động của **xoạc trượt (slide tackle)**, không phải standing/lunge.
- **Soccer Tackle (1).fbx** (4,58s — QC tự convert bằng `~/tools/fbx2gltf` ra `/tmp/tackle1.glb`, 5.847.124 B; cùng cấu trúc skeleton 73 node, RIG bind Y = 1,165m):
  - RIG translation Y = **0,20m HẰNG SỐ trong toàn bộ clip** (đầu = min = cuối = 0,20); Z chỉ 0,05–0,23m; RIG rotation tối đa **110,4°**; Spine tối đa 35,9°.
  - Nhân vật nằm trên mặt đất suốt 4,58s — đây là chuyển động nằm đất (có thể là hậu quả sau pha xoạc / nằm sân), dứt khoát không phải standing tackle.

**Hệ quả:**
1. Map §1.3 "tackle (standing) → Soccer Tackle extract" sẽ render sai: cầu thủ đổ xuống đất + trượt trong một pha tackle đứng.
2. Lệnh cấm "cấm map Soccer Tackle vào slide" bị đảo ngược: `Soccer Tackle.fbx` có vẻ CHÍNH LÀ clip slide tackle (hoặc ít nhất là tackle xuống đất).
3. Tiền đề §5 "chuỗi slide cần clip không tồn tại" là sai — clip có khả năng phục vụ slide có thể đã tồn tại; biến thể (1) có thể phục vụ pha "nằm" của chuỗi slide hoặc trạng thái cầu thủ ngã.
4. Việc "xác minh bằng frame" của draft không khớp với dữ liệu root-motion — cần kiểm chứng lại bằng mắt.

**Cần sửa (vòng fix):** Render frame của cả 2 clip Tackle (xem bằng mắt, không chỉ đo số), quyết định lại map tackle/slide cho từng clip; xác định clip nào (nếu có) phục vụ tackle ĐỨNG — nếu không có clip nào trong pack, ghi rõ standing tackle = locomotion + procedural (hoặc clip khác), không gán nhầm. Cập nhật §0.3, §1.3, §5 cho khớp với thực tế clip.

---

## Findings NON-BLOCKING

### F-N1 — Bảng §0.3: 2 dòng Tackle / Header sai số (dùng phương pháp đếm khác 4 dòng còn lại)

- **Vấn đề:** Bảng ghi Tackle 45.408 B, Header 120.384 B. Đo lại (phương pháp dedup = bytes accessor duy nhất, khớp với file gộp): Tackle **36.464 B**, Header **96.672 B**. 45.408 / 120.384 là tổng KHÔNG dedup (đếm accessor thời gian dùng chung một lần mỗi sampler). Tổng các dòng trong bảng = 441.872 ≠ tổng ghi trong bảng "Tổng 6 clip = 409.216 B" (409.216 mới là số đúng: 70.384+23.936+110.528+71.232+36.464+96.672).
- **Mức độ:** Non-blocking — §1.3/§3.3 đã dùng đúng số 36.464, không quyết định thiết kế nào dựa trên 2 dòng sai. Nhưng bảng khảo sát tự mâu thuẫn với tổng của chính nó.
- **Cần sửa:** Sửa 2 dòng thành 36.464 / 96.672 và ghi rõ phương pháp đếm trong chú thích bảng.

### F-N2 — Hai bảng dùng 2 phương pháp đếm khác nhau; chú thích "91 accessor dùng chung" giải thích sai nguyên nhân chênh lệch

- **Vấn đề:** Bảng clip convert dùng bytes dedup (duy nhất); bảng player.glb dùng bytes không dedup (tổng đứng riêng 983.408 = đúng theo phương pháp C — đã kiểm chứng từng clip). Chú thích bảng player.glb nói chênh lệch 983.408 − 854.788 = 128.620 là do "91 accessor dùng chung giữa các clip" — nhưng 91 accessor dùng chung chỉ chiếm ~4.328 B của chênh lệch; **124.292 B (97%) là do accessor thời gian dùng chung GIỮA CÁC SAMPLER TRONG CÙNG MỘT CLIP bị đếm một lần mỗi sampler** (phương pháp C). Số "91 accessor" tự nó đúng (đếm lại khớp), chỉ có lời giải thích là sai.
- **Cần sửa:** Ghi một phương pháp đếm thống nhất cho mỗi bảng; sửa chú thích: chênh lệch chủ yếu do time-accessor dùng chung trong clip, chỉ một phần nhỏ do accessor dùng chung giữa các clip. (Hệ quả thực tế: cột "đứng riêng" phóng đại chi phí biên khi thêm 1 clip lẻ.)

### F-N3 — B3 đã có đáp án một phần từ đo đạc (draft chưa ghi): track RIG bị retargetClip BỎ — root motion mất khi retarget

- **Vấn đề:** Draft đặt B3 là BLANK ("clip convert có drive Hips/root-motion không (track RIG là gì)"). Đo được: RIG mang track translation DUY NHẤT trong clip + rotation toàn thân; player.glb không có bone `RIG` nên `retargetClip` (khớp `endsWith`) sẽ **bỏ cả 2 track RIG**. Hệ quả: (a) với locomotion, mất root motion là ĐÚNG/cần thiết (tránh đếm đôi với vị trí nhóm x/z từ timeline — vd. Dribble RIG Z đi 3,04→14,18m); (b) với Tackle, cú chồm + đổ người bị mất, clip retarget chỉ còn xoay chân/thân tại chỗ — **acceptance §4 cho tackle phải kiểm trên clip ĐÃ RETARGET, không phải FBX gốc**. Ngoài ra heuristic `posScale` (max |position| > 5 → ×0,01, coi như cm) sẽ kích hoạt sai trên root motion mét (Dribble Z 14,18m, Tackle Z 5,33m) — hiện vô hại vì track position duy nhất bị bỏ, nhưng phải ghi chú trước khi ai tái dùng `retargetClip` cho clip có track position map được.
- **Cần sửa:** Ghi đáp án B3 vào §0.3/B3: RIG = root-motion (translation + rotation toàn thân), bị bỏ khi retarget; ghi rõ acceptance tackle kiểm trên clip retarget.

### F-N4 — Thứ tự ưu tiên khi flatten `pose` (string) chưa quy định; bảng map §3.3 không phủ các giá trị pose receive/set/shuffle/ground/air

- **Vấn đề:** §1.1 giữ `loco` + `action` + `ground` riêng; §2.2 gộp thành một string `pose` (`idle/walk/jog/sprint/pass/dribble/tackle/header/throw_in/shot/receive/set/shuffle/ground/air`) mà không nói khi nhiều điều kiện cùng đúng thì cái nào thắng (vd. đang sprint mà có action pass; đang ở trạng thái ground mà có action). §2.3.1 bảo viewer "Map tên theo bảng §3.3" nhưng §3.3 map `anim` (tên file FBX), không map `pose` — các giá trị receive/set/shuffle/ground/air không có hàng map nào (chỉ suy ra được mờ nhạt từ §1.6).
- **Cần sửa:** Thêm bảng pose → clip/procedural tường minh + quy tắc ưu tiên (vd. action > ground > loco, hoặc theo quyết định của vòng fix).

### F-N5 — 226 event `pass_failed` render thành locomotion — design không nhắc tới

- **Vấn đề:** Exporter không có entry `pass_failed` trong CLIP → `anim = BLANK`; 226 event `pass_failed` (23% số lần chuyền) sẽ hiển thị locomotion thay vì động tác sút bóng — bóng rời chân mà không có cú đá. Design §1.3 chỉ liệt kê pass/dribble/tackle/header/throw-in/shot/receive.
- **Cần sửa:** Ghi rõ trong §1.3: chấp nhận locomotion fallback cho `pass_failed`, hoặc map `pass_failed` → clip pass trong cửa sổ đá.

### F-N6 — Acceptance §4 "clip không trễ quá 0,1s so với event.t" không đo được trên timeline 1fps

- **Vấn đề:** Lưới frame là 1s; offset (frameT − event.t) theo cấu trúc có thể tới ~1s. Tiêu chí như viết là không đo được.
- **Cần sửa:** Viết lại: "clip phát từ offset (frameT − event.t), sai số < 0,1s".

### F-N7 — Các sai số nhỏ (nits)

- (a) Kích thước file GLB trong bảng §0.3 đều **+1 byte** so với đĩa (vd. 5.823.321 vs 5.823.320; cả 6 file). Nguyên nhân đã rõ: draft lấy con số từ stdout của fbx2gltf ("Wrote N bytes") — kiểm chứng: convert Tackle (1) tool báo 5.847.125, file thực 5.847.124. Không ảnh hưởng gì.
- (b) Kích thước FBX nhỏ nhất: draft ghi 39.105.024, đo lại min = **39.125.936** (max 40.132.192 ✓, 24 file ✓, tổng 945.308.544 B = 901,5 MiB ≈ 902 MiB ✓ theo đơn vị MiB).
- (c) Ảnh player.glb: draft ghi 770.302 B, đo lại **765.302 B** (lệch đúng 5.000); tổng thành phần chỉ khớp với 765.302 (cộng IBM 4.160 + header/chunk 28 + padding ≈ đúng kích thước file 4.141.276).
- (d) "Clip convert target 52 node" chỉ đúng với 4/6 clip (Pass/Dribble/Tackle/Header); **RUN và Idle chỉ target 43 node**. Cần ghi rõ điều kiện.
- (e) "27 điểm PROVISIONAL" là số lần xuất hiện của chuỗi (grep = 27), trong đó 2 là tiêu đề mục (§6 và §6.3); số hằng số riêng biệt ít hơn. Nội dung thì đúng: mỗi hằng số đều kèm nguồn/lý do.

### F-N8 — B7: cập nhật trạng thái theo quyết định của ba (không phải lỗi của draft)

- Ba quyết 2026-11-07 12:01: **GK dive TẠM BỎ, hoãn hẳn khỏi pose v1** (chưa liên quan sâu chiến thuật). Draft §6 B7 vẫn để dạng câu hỏi mở ("Ba quyết — procedural hay hoãn hẳn"); §5 đã hoãn GK dive nên draft nhất quán với quyết định. Vòng fix: ghi B7 → **ĐÃ QUYẾT: hoãn hẳn**, bỏ khỏi danh sách câu hỏi mở.

### F-N9 — §1.4 FINISH "kéo dài theo chuỗi hồi phục (§5 — hoãn)" tự mâu thuẫn

- Chuỗi hồi phục mà FINISH viện tới đã bị hoãn ở §5, nên ở v1 FINISH cho tackle chỉ là blend 0,5s. Cần sửa câu cho rõ: v1 FINISH = 0,5s blend về locomotion, không kéo dài.

### F-N10 — §3.3 "~0,2MB" cho phương án hybrid là làm tròn thô

- Tính đúng: 107.696 + JSON overhead ~30KB ≈ 138KB ≈ **0,13MB**; "~0,2MB" là làm tròn lên bảo thủ, chấp nhận được nhưng nên ghi số tính được (~0,14MB) cho chính xác.

---

## Việc vòng fix phải làm (theo thứ tự)

1. **Render frame cả 2 clip Tackle, quyết định lại map tackle/slide** (F-B1) — việc chặn duy nhất; xác định clip nào phục vụ tackle đứng (nếu không có, ghi rõ phương án thay thế).
2. Sửa 2 dòng số trong bảng §0.3 + ghi phương pháp đếm (F-N1, F-N2).
3. Ghi đáp án B3 (track RIG bị bỏ khi retarget) + acceptance tackle kiểm trên clip retarget (F-N3).
4. Thêm bảng pose → clip/procedural + quy tắc ưu tiên flatten (F-N4).
5. Quyết định rõ `pass_failed` (F-N5) và sửa wording acceptance §4 (F-N6, F-N9).
6. Cập nhật B7 thành ĐÃ QUYẾT theo lệnh ba 2026-11-07 12:01 (F-N8) + sửa các nits F-N7, F-N10.
7. Sau fix: **re-QC vòng 2** (`qc-pose-model-2.md`) — kiểm lại F-B1 bằng frame render + verify các số đã sửa.

## Kết luận

Design có khảo sát chắc tay (phần lớn số liệu kiểm chứng lại khớp tuyệt đối, PROVISIONAL nào cũng ghi nguồn, BLANK là gap thật), nhưng **một khẳng định khảo sát nền tảng bị sai ngược**: cả hai clip Tackle đều xuống đất, trong khi design xây dựng map tackle đứng + lệnh cấm slide + hoãn chuỗi slide trên khẳng định ngược lại đó. Không thể đi implement khi map clip cho tackle còn sai chiều. **Verdict: FAIL — sửa F-B1 rồi re-QC.**
