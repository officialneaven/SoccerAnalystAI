# IMPLEMENT — Pose v1 (player poses, design draft v2)

Cycle: `cycles/cycle-pose-model-2026-11-07/` · Design: `design-pose-model-DRAFT.md` v2
(md5 `20300a80…`, 461 dòng) · Re-QC vòng 2: `qc-pose-model-2.md` PASS (2026-11-07 ~12:45,
F-B1 + F-N1–F-N10 đều ĐẠT, 3 nits N1–N3 không chặn).
Quyết của ba 2026-11-07 12:01: implement player poses v1, trừ GK dive (B7 — hoãn hẳn,
không dive dưới bất kỳ hình thức nào, kể cả procedural hay đoạn dive trong `Soccer Tackle (1)`).

Trạng thái: **☑ Xong phần implement + bằng chứng + deploy live** (xem §3/§5/§6).
QC độc lập vẫn chưa làm — người build không tự approve, không tuyên bố `green_bug_free`.
Live đã có P14 từ deploy P13 lúc 14:12 (version 9ef521c8); deploy cuối này (version
0a266e7b) đẩy thêm bản sửa slide (hip không còn chìm dưới sân) — xem §5.

## 1. Thay đổi từng file

### 1.1 Exporter — `engine/src/timeline-export.ts`
Thêm 4 field additive vào `TimelineFramePlayer` (`facing_deg`, `head_deg`, `pose`, `pose_t`),
export `computePoseFrame` (single source of truth, dùng chung với backfill — không nhân đôi luật).
- `loco()` thống nhất theo draft §1.2 (idle <0.5, walk 0.5–2.0, jog ≥2.0 m/s).
- CLIP map mới (§3.3): `throw_in` → `sk.throw_in.anim`, `shot` → `sk.strike_forward_jog.anim`
  (tên embed trong player.glb, không phải tên FBX); `pass_failed` → clip pass (F-N5).
- `facing` theo §1.5 (GK gần bóng <20m → face bóng; pass face lead point 0.5s đầu;
  moving face travel; standing carrier face cầu môn đối phương; standing defender/GK face bóng;
  standing MF/FW giữ facing cũ); flatten priority action > ground/air > set/shuffle > receive >
  loco (§2.2.1); energy<25 demote 1 band (§1.7).
- Slide/standing split: tốc độ tackler ≥5.0 m/s → slide (PROVISIONAL).
- Sprint ≥6.0 m/s (PROVISIONAL); `meta.pose` ghi rõ mọi luật + open items.
- Test: `engine/test/timeline-export.test.ts` **9/9 PASS** (đã sửa 1 assert shot → strike clip,
  1 phép tính float 0.6/1.6 = 0.37 không phải 0.38).

### 1.2 Re-export script — `engine/run-sim-export-full-l5c.ts`
- `ACTION_CLIPS` + tên embed, ranh giới loco `<2.0`, pose passthrough, ghi chú fabrication pose.
- Compact storage (giới hạn 25 MB/file Cloudflare): bỏ `head_deg` (luôn = facing_deg ở v1, B6),
  bỏ `pose_t` khi null. Xem §5.
- **KHÔNG chạy lại sim để re-export** (engine live L5b+§1+§2, timeline live L5b+§1;
  re-export sẽ đổi trận đấu trước khi ba quyết §2).

### 1.3 Backfill — `cycles/cycle-pose-model-2026-11-07/backfill-pose-l5c.ts` (mới)
Thêm 4 field pose vào timeline live hiện có (`viewer-3d/timelines/mu-ars-full-seed8-l5c.json`)
từ frames/events sẵn có, dùng chung `computePoseFrame` với exporter.
- Nhận bóng (heuristic): bóng từ >3m → <1.5m + đồng đội chuyền trong 3s trước + bóng
  Ở LẠI với cầu thủ ở frame sau (<2.5m) — loại bóng bay ngang qua người đứng yên.
- Pass facing rule 5: lead point parse từ note (`lead=(x,y)` trong toạ độ sim, có trên
  759/985 pass event — pass thành công; pass_failed out-of-bounds không có lead, không có receiver).
- Sửa `anim` cho khớp pose: pass_failed → clip pass trong cửa sổ 0.9s (F-N5);
  standing tackle KHÔNG mang clip slide nữa (→ locomotion).
- Chạy: dry-run → verify → `--write`. Kết quả: 5401 frames, 0 invalid pose fields.
  Phân bố pose: idle 49.985 (42,1%), jog 37.210 (31,3%), walk 21.526 (18,1%),
  sprint 3.209 (2,7%), dribble 1.718, pass 1.578, set 1.518, shuffle 1.116,
  receive 695, throw_in 158, tackle 51, slide 36, shot 22.
  Tackle split: 18 slide / 51 standing (ngưỡng 5 m/s). Receive windows: 740 → 695 pose
  (75% số pass — khớp pass completion ~77%).
- Spot-check (sau write): Fernandes t=5 pass facing −38.73° = đúng hướng lead (94,11);
  Zubimendi t=60/61 slide pose_t 0 → 0.57; de Ligt t=480 standing tackle anim=Idle.fbx
  (không còn `Soccer Tackle.fbx`); Raya goal-kick t=376 pose=shuffle.
- File: 19.279.735 → **23.214.475 bytes** (dưới 25 MB). Backup gốc ở
  `cycles/cycle-pose-model-2026-11-07/backups-pose-v1/mu-ars-full-seed8-l5c.json`
  (md5 gốc đã verify trước khi ghi).

### 1.4 Clip extract — `cycles/cycle-pose-model-2026-11-07/build_anims_only_2clips.py` (mới)
Merge đúng 2 clip (Dribble + Soccer Tackle) thành `anims-only-2clips.glb`
(**147.124 bytes**, md5 `fb0b132a095bf5427dbd0a36f3d0f34a`):
2 animations × 53 channels (52 rotation + 1 translation RIG), 73 nodes, 108 accessors,
không mesh, không skin. Durations: Dribble 3.46s, Soccer Tackle 1.75s.
- Cùng phương pháp với `measure-fbx2gltf/merge_anims.py` (chỉ copy raw accessor bytes
  của animation samplers, remap channel target node theo NAME).
- **Bug đã sửa:** bản đầu giữ lại property `skin` trên node nhưng không có mảng `skins`
  → GLTFLoader.loadSkin throw `Cannot read properties of undefined (reading '0')`
  (phát hiện bằng test load trong Node với chính GLTFLoader của viewer).
  Fix: strip cả `mesh` lẫn `skin` khỏi nodes. Verify: load OK trong Node,
  retarget trong viewer: 51 tracks, skipped 2 (đúng 2 track RIG), posScale 0.01
  (vô hại — không có position track nào được giữ lại).
- RIG curve → `slide-rig.json` (43 keys): y 1.095 → 0.264m, tilt rel max 73.8°
  (tuyệt đối 80.6°, khớp đo §4), tilt0 6.7°. Lean áp cho group là **âm**
  (rotation.x = −tilt_rel — đầu trailing, chân dẫn +Z).

### 1.5 Viewer deploy — `cloudflare-viewer/build-deploy-seed8.py` (patch P14, deploy-only)
Canonical `viewer-3d/` KHÔNG sửa. P14 gồm:
- **P14-consts:** `POSE_CLIP` (pass→`sk.soccer_pass.anim`, dribble→`Dribble`,
  slide→`Soccer Tackle`, shot→`sk.strike_forward_jog.anim`,
  throw_in→`sk.throw_in.anim`, header→`sk.soccer_header.anim`),
  `POSE_VN`, `POSE_DUR_S` (pass 1.6, dribble 3.46, slide 1.75, shot 1.3,
  throw_in 2.77, header 2.37 — khớp đúng duration clip embed/FBX),
  `SLIDE_RIG` (inject từ `slide-rig.json`), `rigAt` (nội suy tuyến tính),
  `slideOff`/`poseYOffset` (§2.3.8: `group.position.y = RIG_Y(t) − RIG_Y(0)`,
  0 → −0.83m; X/Z ngang KHÔNG áp), `poseLean` (rotation.x = −tilt_rel),
  `poseOffsetS` (offset event-anchored, exact-t), `clipForPose`
  (locomotion theo tốc độ; set→`sk.soccer_idle.anim`;
  shuffle→`sk.walking_backward.anim`/`sk.jog_backward.anim` theo tốc độ;
  sprint→`sk.jog_forward` + timeScale), `restartOneShot`.
- **P14-preload** (thay P6 idle map): đăng ký 16 clip embed từ player.glb vào
  clipCache + load `models/anims-only.glb` (GLTFLoader) → retargetClip từng clip
  (log console `[pose-v1] retarget … tracks 51 skipped 2 posScale 0.01`).
  Lỗi load → rơi về glbIdle cho Dribble/Tackle, không crash (clipErrors ghi lại).
- **P14-setPose** (thay `setAction` hard-cut): crossfade 0.10s in / 0.20s out
  (PROVISIONAL) khi đang phát; SNAP khi paused (mixer.update(0) sẽ đóng băng
  fade ở weight 0); one-shot `LoopOnce + clampWhenFinished` (giữ frame cuối
  tới hết pose window); re-sync clip time khi drift >0.1s (sau seek);
  sprint timeScale = speed/3.0 (v_clip 3.0 m/s PROVISIONAL, B2/B8).
- **P14-applyFrame:** `facing_deg` (hướng thân) thay `heading_deg` (hướng di chuyển);
  group Y + lean từ RIG; `setPose` với offset exact-t.
- **P14-lerp** (sau P11): Y offset + lean ở exact-t trong `applyFrameAt`;
  **paused re-sync** trong `applyFrameAt` (applyFrame return sớm khi frame index
  không đổi → pin clip time one-shot theo exact-t khi scrub paused).
- **P14-segments / outcomeFor / phaseInfo / phaseLabel:** segments theo pose
  (không theo anim); outcome slide/dribble theo pose + note tiếng Anh
  (`outcome=failed/success`) kèm pattern tiếng Việt cũ; **guard null-player**
  trong outcomeFor (`e.player && …` — bug latent: event full_time/second_ball
  có player=null, `.some()` chạm tới sẽ throw; trước đây short-circuit nên thoát);
  phaseInfo TIME-based (REACT 1.0s / FINISH 0.5s — code cũ dùng frame count
  −10/+10 = 10s REACT ở timeline 1fps).
- **P14-rotyxz:** `group.rotation.order = 'YXZ'` (lean trong mặt phẳng facing).
- **P14-demo:** `__demo.getPose(pid)` (pose, pose_t, facing_deg, curAnim, hipY,
  groupY, leanDeg), `getClipCache()`, `followPlayer(pid)`/`unfollowPlayer()`
  (hook screenshot/QC: closeup theo 1 cầu thủ thay vì bóng — mặc định null
  = ball-follow, không đổi với người dùng).
- **P14-follow-cam:** closeup dùng `camFollowPid` khi được set.
- **H-warn:** cập nhật (câu "clip FBX không deploy kèm nên dùng dáng idle" giờ sai).
- **P14 copy asset:** `anims-only-2clips.glb` → `public/models/anims-only.glb`
  trong lúc build.
- Build: `python3 build-deploy-seed8.py` — mọi patch replace_once áp đúng 1 lần;
  `demo-timeline.js` build ra syntax OK (node --check, ESM).
- **Sửa sau bằng chứng đo (2026-11-07, xem §3.1):**
  - `poseYOffset` ĐÃ SỬA (deviation mới so với draft §2.3.8 — xem §2):
    công thức draft `RIG_Y(t) − RIG_Y(0)` giả định group origin ở HÔNG; thực tế
    origin ở CHÂN, và lean đã hạ hông `HIP0·(1−cos(lean))` — công thức draft đếm
    trùng, chôn hông xuống −0.28m. Công thức mới:
    `groupY = RIG_Y(t)·(HIP0/RIG_Y0) − HIP0·cos(lean)`, với `HIP0_M = 0.928m`
    (node Hips GLB Y 92.817 × scale Player 0.01). Đo lại: hipY = **0.268m**
    (target ~0.22m, acceptance ≤0.35m) — xem §3.1.
  - `hipWorldY` ĐÃ SỬA: `getObjectByName('mixamorig5:Hips')` trả null trong
    page live (GLTFLoader/clone bỏ dấu `:` — bone thật tên `mixamorig5Hips`,
    xác nhận bằng `__demo.getPose` → `hipBone=mixamorig5Hips`). Thêm fallback
    tìm theo suffix (cùng luật `retargetClip`) + ghi `hipBone` vào `getPose`
    để chẩn đoán. Đây là fix diagnostic (không đổi visual).
  - `replace_once_or_skip` (mới): P13 đã sync vào canonical `viewer-3d/`
    (07:17 UTC, sau deploy P13 14:12) và P14-outcome-guard đã sync vào canonical
    (07:42 UTC) — 5 patch (P13-controls, P13-animate, P13-buttons, P13-detail,
    P14-outcome-guard) giờ thừa. Helper này skip patch khi marker đã có sẵn
    trong canonical (kiểm marker TRƯỚC anchor — anchor vẫn có thể tồn tại
    trong khi patch đã thừa, áp lại sẽ NHÂN ĐÔI nội dung; đã gặp 1 lần: 6 nút
    camview thay vì 3, đã sửa). Build in ra `SKIP <tên> (already in canonical)`.
  - H-detail1: text camera dùng bản P13 (khớp live); gỡ đoạn P13 riêng
    (P13-detail-dedupe) để text không trùng 2 lần. `index.html` build ra
    **khớp đúng live** (diff = 0) trước deploy cuối.

## 2. Deviation so với draft

| # | Draft | Thực tế | Lý do |
|---|-------|---------|-------|
| B4 | Merge 2 clip vào `player.glb` (default) | File riêng `models/anims-only.glb` (deploy asset, copy từ cycle dir lúc build) | Không được rewrite file model canonical (đất chat UI Game; deploy pipeline chỉ patch). Ghi rõ đây là deviation. |
| B4b | — | Compact storage: bỏ `head_deg` (luôn = facing_deg ở v1) + bỏ `pose_t` khi null | File timeline explicit 4-field = 26.8 MB > giới hạn 25 MB/file Cloudflare. Sau compact: 23.2 MB. Exporter vẫn emit đủ 4 field (contract); compaction là deploy-time transform (backfill + re-export script). Viewer default thiếu → facing_deg / null. |
| P-proc | Procedural hands-on-hips / arms-out / standing-tackle lean-crouch | **KHÔNG làm ở v1** (deferred, ghi là gap mở) | Time-box: tối đa 2 vòng screenshot; không mạo hiểm bone override sai. Pose label vẫn hiện đúng intent (receive/tackle). |
| Phase | phaseInfo REACT/ACT/FINISH theo frame count | Time-based (REACT 1.0s / FINISH 0.5s) | Code cũ −10/+10 frames = 10s REACT ở timeline 1fps (bug, không phải thiết kế). |
| Outcome | outcomeFor theo tên clip FBX | Theo pose + note tiếng Anh | Timeline live dùng note tiếng Anh; tên clip extract là `Soccer Tackle` (không `.fbx`). |
| **RIG→nhóm (§2.3.8)** | `groupY = RIG_Y(t) − RIG_Y(0)` (0 → −0.83m) | `groupY = RIG_Y(t)·(HIP0/RIG_Y0) − HIP0·cos(lean)` (0 → −0.26m ở điểm sâu) | Công thức draft giả định group origin ở HÔNG; thực tế origin ở CHÂN và lean đã hạ hông. Đo thực tế: công thức draft cho hipY = **−0.28m** (chìm dưới sân); công thức mới cho hipY = **0.268m** (target ~0.22m, acceptance ≤0.35m). `HIP0_M = 0.928m` (node Hips GLB). Xem §3.1. |
| **Bone Hips** | `getObjectByName('mixamorig5:Hips')` | Fallback tìm theo suffix (`endsWith('Hips')`) | GLTFLoader/clone bỏ dấu `:` — bone trong page tên `mixamorig5Hips`, không phải `mixamorig5:Hips` (dù GLB skin ghi có dấu `:`). Chỉ ảnh hưởng diagnostic `hipY` (visual không đổi). |

## 3. Bằng chứng

### 3.1 Render clip slide ĐÃ RETARGET + RIG→nhóm (acceptance §4 hàng slide)
- Phương pháp: viewer thật (build deploy, serve local 8893) + `__demo.getPose`
  đo hipY thế giới của bone Hips sau render (không phải số trong clip).
- **Phát hiện (đo lần đầu, công thức draft): hipY = −0.282m** — hông CHÌM DƯỚI SÂN.
  Nguyên nhân: công thức draft `RIG_Y(t) − RIG_Y(0)` giả định group origin ở hông;
  thực tế origin ở chân và lean đã hạ hông. Đã sửa công thức (xem §1.5/§2).
- **Đo lại sau sửa (t=4200.6, Yoro, giữa sân — shot chính): hipY = 0.268m**,
  groupY = −0.259m, leanDeg = −57.1, pose=slide, curAnim=`Soccer Tackle`,
  facing=−0.51. **Acceptance §4: hip ≤0.35m lúc trượt sâu — ĐẠT** (target ~0.22m).
  Đo lại ở mobile: hipY = 0.268m (giống desktop).
- Shot cũ t=390.6 (công thức draft): hipY = −0.282m, groupY = −0.809m — giữ lại
  làm bằng chứng lỗi trước sửa (file `slide-closeup-desktop.png` / `-mobile.png`).
- Mắt thấy (ảnh `slide-closeup2-desktop.png`, t=4200.6): Yoro nằm ngang sát mặt
  sân, một chân vươn tới bóng, bóng ngay ở chân ("Bóng đang ở chân cầu thủ ACT."),
  nhãn "Yoro / Xoạc bóng / ACT: đang xoạc", Havertz (đối thủ bị xoạc) ngay cạnh.
  Không chìm, không bay. Giữa sân, không lưới khung thành che. **Tốt.**

### 3.2 Screenshot từng action (desktop 1280×720 + mobile 844×390)
Phương pháp Playwright đã chứng minh: `?lite=1`, goto domcontentloaded,
waitForFunction ready (`Nhấn Phát`), `setPlaying(false)`, click `[data-camview]`,
`followPlayer(pid)` (closeup), `__demo.seek(t)`, chờ 700ms, `page.screenshot`
(timeout 600000ms). Serve `public/` local cổng 8893. Tổng 21 ảnh trong
`shots-pose-v1/` (9 chuẩn × 2 viewport + slide-closeup2 × 2 + standing-tackle
desktop re-shoot ghi đè). Log đo: `shots-pose-v1-final.log`,
`results-final.json`, `results-mobile.json`, `results-remaining.json`
(phần log run đầu ở `/tmp` đã mất khi VM restart — số liệu chính trong log cuối).

| Shot | Desktop (pose / clip / hipY) | Mobile | Mắt thấy |
|---|---|---|---|
| Slide closeup2 t=4200.6 Yoro | slide / `Soccer Tackle` / **0.268** | slide / `Soccer Tackle` / 0.268 | Yoro xoạc sát đất, bóng ở chân, nhãn đúng. **Tốt.** (Shot chính; shot t=390 goalmouth bị lưới che + nhãn chồng — giữ làm phụ.) |
| Standing-tackle t=480.2 de Ligt | tackle / `sk.idle.anim` / 0.901 (log mobile; desktop re-shoot ghi 08:00:20, log mất theo VM restart) | tackle / `sk.idle.anim` / 0.901 | de Ligt lao vào Havertz ở vạch vôi, bóng ở chân. Nhãn chồng (Havertz + Lammens) + lưới khung thành che — **yếu về framing** (pose đúng theo timeline frame 480 = tackle; clip idle vì đứng yên lunge, không phải jog). Shot t=480.5 cũ cho pose=jog (sai frame — cửa sổ tackle chỉ [480,481)) — đã bỏ. |
| Pass t=5.2 Fernandes | pass / `sk.soccer_pass.anim` / 0.929, facing −38.73° | pass / `sk.soccer_pass.anim` / 0.929 | Fernandes giữa khung, chân vươn chuyền, facing đúng hướng lead (đường đứt đỏ về phía Rashford), nhãn "Chuyền bóng / ACT: đang chuyền". **Tốt.** (Bóng đã bay xa 36.8m — nội suy snapshot, không phải lỗi.) |
| Shot t=498.8 Šeško | shot / `sk.strike_forward_jog.anim` / 0.842, facing 180° | shot / `sk.strike_forward_jog.anim` / 0.842 | Šeško vung chân sút, mặt về khung thành, nhãn "Sút bóng / ACT: đang sút", tỉ số MU 1–0 (bàn 8:18). **Tốt.** |
| Dribble t=16.0 Mainoo | dribble / `Dribble` / 0.928, facing −12.27° | dribble / `Dribble` / 0.928 | Mainoo dẫn bóng, bóng ngay ở chân, Zubimendi áp sát bên cạnh, nhãn "Dẫn bóng / ACT: đang dẫn bóng". **Tốt.** |
| Sprint t=602 Baleba | sprint / `sk.jog_forward` / 0.89 | sprint / `sk.jog_forward` / 0.89 | Baleba chạy nhanh (tư thế chạy, tay vung), nhãn "Chạy nhanh". **Tốt** (timeScale = speed/3.0 chỉ thấy khi chuyển động, không đo được từ ảnh tĩnh — verify bằng code). |
| Stand t=0 (kickoff, TV) | idle / `sk.idle.anim` / 0.866 (mobile) | idle / `sk.idle.anim` / 0.866 | Đội hình kickoff đủ 2 đội, tất cả "Đứng yên". Nhãn chồng ở vòng tròn giữa sân (Šeško/Fernandes/Havertz) — **vấn đề có sẵn** (không phải pose). **Tốt.** |
| GK set t=623 Lammens | set / `sk.soccer_idle.anim` / 0.866 | set / `sk.soccer_idle.anim` / 0.866 | Lammens tư thế sẵn sàng (hơi khom, tay mở) trước khung thành MU, nhãn "Thủ môn sẵn sàng". **Tốt.** |
| GK shuffle t=376 Raya | shuffle / `sk.jog_backward.anim` / 0.875, facing −120.3° | shuffle / `sk.jog_backward.anim` / 0.875 | Raya ở cột dọc Arsenal, nhãn "Thủ môn di chuyển". **Yếu** — lưới khung thành che một phần (camera closeup ở sau khung thành). Mapping đúng theo log (pose=shuffle, clip jog_backward); visual không rõ dáng shuffle. |
- Slide TV t=60.6 (Zubimendi): `slide-tv-desktop.png` — ngữ cảnh, phase ACT
  (xem §3.4).
- Mobile 844×390: tất cả render đúng, không lỗi, nhãn pose hiện đúng — nhưng
  layout mobile landscape bị chật (sân chỉ ~120px cao, control bar + squad bar
  chiếm ~60% chiều cao) — **vấn đề có sẵn của viewer** (không phải pose);
  pose không đánh giá chi tiết được ở cỡ này, desktop là bằng chứng chính.
- Phase verify (`check-phase-pose-v1.js`, `__demo.getPhase`): t=60.6 Zubimendi
  `ACT Soccer Tackle outcome=FAILED`; t=390.6 Yoro `ACT Soccer Tackle
  outcome=SUCCESS`; t=4200.6 Yoro `ACT Soccer Tackle outcome=SUCCESS`;
  t=5.2 Fernandes `ACT sk.soccer_pass.anim outcome=SUCCESS`; t=480.2 de Ligt
  `NONE` (tackle 1 frame, không có phase segment — đúng như thiết kế).
  Label "REACT" con đọc ở ảnh TV run 1 là **đọc nhầm** — phase thực tế là ACT.
- `hipY` các pose khác (đo bằng bone thật): đứng yên 0.928m (T-pose),
  pass 0.929m, shot 0.842m (hông hạ khi sút), dribble 0.928m, sprint 0.89m,
  GK set 0.866m, GK shuffle 0.875m, standing tackle 0.901m — tất cả hợp lý,
  không pose nào chìm/bay ngoài slide (đã sửa).

### 3.3 Hạ tầng chụp (vấn đề gặp + cách xử lý)
- **First render SwiftShader ~143s:** evaluate đầu tiên sau ready treo ~143s
  (main thread block trong lần render đầu — biên dịch shader). Không phải lỗi code.
  Các thao tác sau đó nhanh (shader đã cache).
- **Orphan Chromium:** kill node script giữa chừng để lại Chromium mồ côi
  (comm hiển thị `chrome-headless`/`MainThread`, cắt 15 ký tự — `ps` kiểm tra
  bằng comm đầy đủ sẽ miss). Đã dọn 42 + 20 process. Bài học: không kill script
  chụp giữa chừng; để nó chạy tới `browser.close()`. Ngoài ra VM đang chạy
  song song các agent khác (QC v8.6, test engine, re-verify P13) — load cao,
  làm chậm page load (goto tới 134s khi 2 Chromium cùng chạy).
- **Server local:** `python3 -m http.server 8893` phải chạy bằng `setsid nohup`
  (không thì chết khi exec kết thúc). Single-threaded — phục vụ tuần tự, đủ dùng.
  **Server chết 1 lần** giữa run desktop → mobile (log dừng 07:11 UTC, curl
  refused) — nguyên nhân không rõ (trùng lúc P13 deploy 14:12 +07); đã khởi
  động lại, verify 200.
- **Browser chết liên tục (run #2/#3/#4):** "Target page, context or browser
  has been closed" / "Target crashed" — Chromium chết sau vài shot khi RAM
  cạn (8GB VM, chỉ còn 170–660MB free khi 2 Chromium + wrangler dev + framework
  cùng chạy; sibling `qc-fixups.mjs 1440` chạy song song). Cách xử lý: run
  resilient (1 browser/shot + retry 3 lần/shot) — shot nào chết chỉ mất shot
  đó, không mất cả batch. Sau VM restart (xem dưới), RAM thoáng hơn, run cuối
  4/4 thành công.
- **VM restart ~08:00 UTC:** uptime reset về 1 phút, `/tmp` bị wipe (mất log
  run #1/#2/#3 — số liệu chính đã ghi lại trong log cuối ở workspace, không
  mất bằng chứng ảnh), http.server chết, run #4 chết giữa chừng (ngay sau khi
  standing-tackle desktop re-shoot ghi xong 08:00:20). Bài học: log run ghi
  vào `~/workspace/...` (không ghi `/tmp`) để sống qua restart.
- **P13 sync làm gãy build:** canonical `viewer-3d/demo-timeline.js` được sync
  P13 (07:17 UTC) và P14-outcome-guard (07:42 UTC) — 5 patch deploy-only trong
  build script thành thừa, build fail (`PATCH FAIL ... found 0 occurrences`)
  và `public/` bị xóa dở (build script `rmtree` trước rồi mới patch). Đã sửa
  bằng `replace_once_or_skip` (skip khi marker đã có trong canonical) — xem §1.5.
  Lưu ý: lần đầu sửa sai thứ tự kiểm (anchor trước marker) → nhân đôi 3 nút
  camview trong index.html (6 thay vì 3); đã sửa thành kiểm marker trước.
- **Standing-tackle sai frame (run #1):** t=480.5 làm tròn thành frame 481 =
  pose 'jog' (cửa sổ tackle chỉ [480,481)). Re-shoot t=480.2 → pose 'tackle'.
  Bài học: shot cho pose cửa sổ ngắn phải chọn t sao cho `round(t)` rơi đúng
  frame pose (không chọn .5).

## 4. Việc còn mở
- **B1:** embed-vs-FBX visual A/B (pass dùng `sk.soccer_pass.anim` embed; chưa so
  mắt với clip FBX gốc) — chờ mắt ba.
- **B2/B8:** sprint threshold — v_clip 3.0 m/s PROVISIONAL (từ cadence 0.83s/cycle;
  không đo được từ dữ liệu vì `sk.jog_forward` in-place); sprint ≥6.0 m/s PROVISIONAL.
- **B5:** standing shot — chưa có dữ liệu (shot luôn chạy tới, chưa thấy shot đứng yên).
- **Gap mở (ghi rõ, không giấu):** standing tackle không có clip (locomotion +
  procedural lean/crouch deferred); receive arms-out + hands-on-hips procedural
  deferred; GK dive hoãn hẳn (B7); `header` pose không bao giờ fire ở v1
  (sim không có header event).
- **Đã đóng trong vòng này:** phase label (verify `getPhase` — slide ACT, không
  phải REACT; standing tackle 1 frame → phase NONE là đúng); outcome slide
  (t=390/t=4200 Yoro `ACT Soccer Tackle outcome=SUCCESS`, t=60 Zubimendi
  `outcome=FAILED` — đúng); hipY slide (0.268m, acceptance ĐẠT sau sửa
  công thức); standing-tackle sai frame (re-shoot t=480.2 → pose tackle).
- **Framing yếu (không chặn deploy, ghi để vòng sau cải thiện):** standing-tackle
  t=480.2 ở vạch vôi (lưới + nhãn chồng); GK shuffle t=376 bị lưới che một phần.
  Ứng viên shot sạch hơn: standing-tackle t=990 Shaw (−34,18, chỉ 2 người trong
  5m); GK shuffle cần góc camera khác (closeup hiện tại ở sau khung thành).

## 5. Deploy
- Lệnh: `cd ~/workspace/SoccerAnalystAI/cloudflare-viewer && (set -a; source ~/workspace/nhatrangtour/.env 2>/dev/null; set +a; ~/workspace/nhatrangtour/node_modules/.bin/wrangler deploy)`
- **Lịch sử live:** live đã có P14 từ deploy P13 lúc ~14:12 +07 (version
  9ef521c8) — vì build script chung, lúc P13 rebuild thì patch P14 + timeline
  đã backfill pose + `models/anims-only.glb` đều đã có mặt. Kiểm chứng lúc đó:
  index 200, demo-timeline.js live có P13 ×3 và pose ×57, timeline live có
  facing_deg/pose (md5 khớp local `82f10080…`), anims-only.glb live 200
  (147.124 bytes). Nhưng bản đó mang công thức slide cũ (hip chìm −0.28m).
- **Deploy cuối (vòng này):** sau khi screenshot đạt + sửa công thức slide.
  Wrangler upload đúng **1 file** (`/demo-timeline.js` — file duy nhất đổi;
  `index.html` build ra khớp đúng live, diff = 0). **Version mới:
  `0a266e7b-20a8-487a-8d44-4fbd26eaffe4`** (Workers `soccer-sim-viewer`,
  https://soccer-sim-viewer.dannytran-onthego.workers.dev).
- Verify live sau deploy (curl): index 200; demo-timeline.js live md5
  `5dff07d9…` **khớp đúng local** (`public/demo-timeline.js`), chứa `HIP0_M`
  + `hipBone` (4 lần); anims-only.glb 200 (147.124 bytes); timeline 200.
  Diff live→local trước deploy chỉ gồm: sửa poseYOffset + diagnostic hipBone
  + comment P14-outcome-guard (từ canonical) + `setCamView('tv')` (từ canonical
  P13, benign — set đúng view TV P9 đã set).
- Build cuối: `public/demo-timeline.js` md5 `5dff07d9f49cc80dd444c9eddca8051f`
  (node --check OK); `public/index.html` md5 `34bae9f919a3511aa1d3dff3ed8e667d`.

## 6. Checklist cổng (tự đánh giá trung thực)
- [x] Exporter + test xanh (9/9)
- [x] Backfill + verify số liệu + spot-check
- [x] anims-only.glb build + load test + retarget log (51 tracks, skipped 2)
- [x] P14 build thành công, JS syntax OK
- [x] Render slide retarget + RIG→nhóm, hipY ≤0.35m — **ĐẠT: hipY = 0.268m**
  (sau sửa công thức; đo lần đầu −0.282m đã sửa, không giấu)
- [x] Screenshot từng action desktop + mobile, đã mở mắt xem (21 ảnh, xem §3.2)
- [x] Phase verify bằng `getPhase` (slide ACT; standing tackle NONE là đúng)
- [x] Deploy live + curl verify (version `0a266e7b`, md5 live khớp local)
- [ ] QC độc lập (chưa làm — người build không tự approve)
