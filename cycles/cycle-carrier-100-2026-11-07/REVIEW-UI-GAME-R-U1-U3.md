# REVIEW UI GAME — R-U1 / R-U2 / R-U3 (yêu cầu từ chat Hệ thống, cycle-carrier-100)

- **Ngày:** 2026-11-07 (làm ~12:06–12:35 +07).
- **Nguồn yêu cầu:** `cycles/cycle-carrier-100-2026-11-07/REQUESTS-TO-OTHER-CHATS.md` §2 (ba lệnh 2026-11-07 12:03).
- **Người làm:** chat UI Game (chủ viewer-3d canonical).
- **Trạng thái tổng:** R-U1 **XONG (P12 đã sync)**; R-U2 **review XONG, không sửa code**; R-U3 **review XONG, P13 CHỜ handover — không tự implement**.

| Mục | Kết quả |
|---|---|
| R-U1 sync P12 vào canonical | ✅ XONG — `viewer-3d/demo-timeline.js` đã mang đúng 5 thay đổi P12; block P12 đã gỡ khỏi `build-deploy-seed8.py`; build thử isolated PASS, output khác public/ hiện tại chỉ ở dòng comment |
| R-U1 sync P13 | ⏳ CHỜ — không có handover note .md; patch P13 đã xuất hiện trong build script lúc 05:07 (đang làm dở bên Hệ thống, chưa deploy) — không tự sync |
| R-U2 review pose v1 | ✅ XONG — khớp kiến trúc viewer, có danh sách file/hàm phải sửa; 25MB/file KHÔNG vượt; v8.x KHÔNG conflict (nhưng có nhúng GLB — xem §R-U2.4) |
| R-U3 khóa view | ✅ XONG (review) — canonical đang free view; bộ 3 view P13 chỉ tồn tại trong build script + public/ local, chưa có trên live, chưa có trong canonical |

---

## R-U1 — Sync patch deploy vào canonical

### 1.1 Tìm handover note — KẾT QUẢ: không có file .md nào

- Grep `27856eb5|P12|handover` trong `cycles/` + `viewer-3d/` (lệnh nền của parent + tự kiểm tra lại): chỉ trúng file ảnh nhị phân (`candA-t3800.jpg`, `frame-004.png`, `sheet_*.png`) — false positive, **không phải handover note**.
- Grep `27856eb5` trong `cloudflare-viewer/`: 0 kết quả — version deploy không ghi trên disk.
- **Không có handover note P12/P13 dạng .md trên disk tính tới lúc làm.** Đi đường bằng chứng thứ hai theo đúng lệnh: đối chiếu bản deploy live với canonical.

### 1.2 Bằng chứng từ bản deploy live 27856eb5 — ĐỦ để sync P12

- Fetch live `https://soccer-sim-viewer.dannytran-onthego.workers.dev/demo-timeline.js` bằng curl (read-only, 2026-11-07 ~12:08): file 32.580 byte.
  - P12 patterns: **7 match** (`SphereGeometry(0.35`, `RingGeometry(1.0, 1.25`, `PlaneGeometry(3.2, 3.2`, `ballMarker`, `0x00d5ff`); giá trị cũ 0.16/0.45-0.62/1.8: **0 match**.
  - md5 live `3c06ed7a72f362add9e27aa0ba562cc7` = đúng md5 của `cloudflare-viewer/public/demo-timeline.js` lúc 03:25 (trước khi public/ bị rebuild lúc 05:07) → live = bản build P12, version 27856eb5.
- Nguồn thứ hai khớp tuyệt đối: block P12 trong `cloudflare-viewer/build-deploy-seed8.py` (dòng 222–244, bản trước khi gỡ) + `verify-ball.cjs` (dòng 1: "Ball-visibility check for P12").

**P12 chính xác là gì** (ba feedback 2026-11-07 "Ko thay ball" — bóng 0.16m chỉ ~3px ở camera truyền hình, ~1px trên điện thoại):

| # | Thay đổi | Cũ (canonical) | Mới (deploy/live) |
|---|---|---|---|
| 1 | Bóng to | `SphereGeometry(0.16, 24, 18)` | `SphereGeometry(0.35, 24, 18)` |
| 2 | Bóng cao theo bán kính | `ballMesh.position.y = 0.16` | `ballMesh.position.y = 0.35` |
| 3 | Vòng trắng dưới đất | `RingGeometry(0.45, 0.62, 32)` | `RingGeometry(1.0, 1.25, 32)` |
| 4 | Glow | `PlaneGeometry(1.8, 1.8)` | `PlaneGeometry(3.2, 3.2)` |
| 5 | Marker lơ lửng (mới) | — | octahedron cyan `0.38`, `0x00d5ff`, `y = 2.2`, add vào `ballGroup` |

Lý do ghi trong patch (giữ nguyên khi sync): marker ở y=2.2 — CAO HƠN ĐẦU cầu thủ (y=1.15 sẽ bị thân carrier che khuất từ góc truyền hình, giống tam giác tên đều nằm trên đầu); theo `ballGroup` nên bay cùng bóng; màu cyan để khỏi lẫn tam giác đỏ/vàng của cầu thủ và áo vàng Arsenal. Visual aid only, không đổi số liệu/timeline.

### 1.3 Đã làm — 2 file sửa

**File 1: `viewer-3d/demo-timeline.js`** (dòng ~217–239 sau sửa; trước sửa là dòng 218–227)

- Áp đúng 5 thay đổi trên + comment lý do P12 (6 dòng, rút gọn từ comment trong patch) + marker với comment `(visual aid)` (patch gốc ghi `(deploy-only visual aid)` — đã cập nhật wording vì nay là canonical, không còn deploy-only).
- md5: `eedf4e9fd4c634e8b7ab47b7bc0833c7` → **`f8347c83c2e6a52cea78387140efe3ab`**.

**File 2: `cloudflare-viewer/build-deploy-seed8.py`** — gỡ block P12 (bắt buộc, không phải tùy chọn)

- `replace_once` thoát lỗi khi số lần xuất hiện ≠ 1. Sau khi sync, chuỗi cũ không còn trong canonical → nếu giữ block P12, build lần sau sẽ `PATCH FAIL P12-ball-size: found 0 occurrences` và dừng. Đã gỡ toàn bộ 5 lệnh `replace_once` P12 (dòng 222–244 cũ), thay bằng comment: "P12 SYNCED into canonical 2026-11-07 (was deploy-only patch; block removed — do NOT re-add)".
- Docstring dòng 18 cập nhật tương ứng.
- md5: `54a1ca8a9f148e79d021a9544951db49` (lúc nhận task) → `a999e713b72f6256e4723e7cb7190e2a` (Engine chat thêm P13 lúc 05:07, xem §R-U3) → **`bbcbe1056763829686d948281b625bdd`** (sau khi gỡ P12).
- `python3 -m py_compile` OK.

**Không sửa:** `viewer-3d/app.js` (xem §1.5), `viewer-3d/demo-timeline.html`, `cloudflare-viewer/public/` (không rebuild public/ thật — xem §1.4), không deploy, không push repo, không sửa engine.

### 1.4 Verify sau sync — PASS

1. **Grep canonical sau sửa:** giá trị mới mỗi cái đúng 1 lần (`SphereGeometry(0.35` ×1, `ballMesh.position.y = 0.35` ×1, `RingGeometry(1.0, 1.25` ×1, `PlaneGeometry(3.2, 3.2)` ×1, `OctahedronGeometry(0.38)` ×1, `0x00d5ff` ×1, `ballMarker` ×3 = khai báo + `position.y` + `add`); giá trị cũ 4/4 = **0**.
2. **Isolated rebuild (không đụng public/ thật):** copy build script sang `/tmp/synctest/cloudflare-viewer/`, symlink `viewer-3d`, chạy `python3 build-deploy-seed8.py` → **exit 0**, build 33.537.612 byte. Mọi `replace_once` còn lại (P1–P11, P13) đều khớp đúng 1 lần — chứng tỏ gỡ P12 không làm hỏng patch nào khác.
3. **So output rebuild với `public/` hiện tại:** `index.html` **byte-identical** (md5 `5506c36d30a47280b9d7793728a5e077` cả hai); `demo-timeline.js` khác **chỉ 2 chỗ comment**: +6 dòng comment lý do P12 trong canonical, và 1 dòng `(visual aid)` vs `(deploy-only visual aid)`. Không khác 1 byte code nào.
4. **File không liên quan không đổi:** `viewer-3d/app.js` md5 `edf82b9b35e41224d6c0ba4026ced9d5` (mtime 31/10), `viewer-3d/demo-timeline.html` md5 `eddb49de3917a018d7cbdc77c1315ad9` (mtime 31/10), `public/` nguyên trạng (md5 `demo-timeline.js` local vẫn `771bddfc…`, `index.html` vẫn `5506c36d…`).

### 1.5 Mở — app.js có cùng block bóng cũ (chưa sync)

`viewer-3d/app.js` dòng 275–294 có **đúng block bóng cũ** (`SphereGeometry(0.16, 24, 18)`, `ball.position.y = 0.16`, `RingGeometry(0.45, 0.62, 32)`, `PlaneGeometry(1.8, 1.8)`, không marker). `app.js` là viewer local (`viewer-3d/index.html` load `./app.js`), **không nằm trong pipeline deploy** (deploy chỉ dùng `demo-timeline.html/js`) nên P12-as-deployed không chạm tới nó. Không tự sửa vì ngoài phạm vi patch deploy.
→ **Câu hỏi Q1 cho Ba / chat Hệ thống:** có áp cùng 5 giá trị P12 sang `app.js` không? (Đề xuất của con: có — cùng 1 cảnh, cùng lỗi "không thấy bóng"; 5 dòng, 0 ảnh hưởng deploy.)

### 1.6 Drift hiện tại (ghi nhận, không phải do con gây ra)

- **Live (version 27856eb5) = P12, chưa P13** (645 dòng, md5 `3c06ed7a…`, fetch ~12:08).
- **Local `public/` = P12 + P13** (687 dòng, 34.553 byte, build 05:07, md5 `771bddfc…`) — Engine chat build local lúc 05:07, chưa deploy (hoặc deploy version mới chưa được báo sang chat này).
- Sau sync P12, canonical `demo-timeline.js` = P12, chưa P13 — khớp với live, lệch với local public/ ở đúng phần P13. Đây là trạng thái đúng cho tới khi P13 có handover + deploy.

---

## R-U2 — Review phía viewer của pose v1

### 2.1 Đã đọc

- `cycles/cycle-pose-model-2026-11-07/CYCLE.md` (trạng thái: ☐ Not done — draft xong, chờ QC độc lập).
- `cycles/cycle-pose-model-2026-11-07/design-pose-model-DRAFT.md` (§0–§6 + phụ lục; xem tóm tắt §2.2).
- `cycles/cycle-pose-model-2026-11-07/measure-fbx2gltf/`: 6 file GLB convert (~5,8MB/file) + **`anims-only-6clips.glb` 492.528 byte** (đã tồn tại, verify reload OK: 6 animation, 306 accessor, 0 channel lỗi) + `merge_anims.py`.

### 2.2 Design pose v1 — tóm tắt (để đối chiếu)

- **Kiến trúc (§2.3, §3.3):** hybrid (c) = clip embed (16 clip đã có trong `player.glb`, 0 byte thêm) + extract 2 clip (`Dribble` 71.232 B + `Soccer Tackle` 36.464 B ≈ **~0,2MB**) + procedural (§1.6: lean ≤12°, GK set crouch, hands-on-hips khi idle + energy < 50, tay dang khi nhận bóng bổng).
- **Exporter thêm 4 field** (`facing_deg`, `head_deg`, `pose`, `pose_t`) — cộng thêm, không phá format timeline-v1; `anim` (tên FBX) giữ nguyên để tương thích ngược.
- **Viewer (§2.3):** (1) registry nạp clip embed + file `anims-only.glb`; (2) xoay nhóm bằng `facing_deg` thay `heading_deg`; (3) phát clip neo theo event (offset `frameT − event.t`); (4) crossfade 0,15s loco↔loco / 0,10s vào action / 0,20s ra action (three r160 `crossFadeTo`); (5) sprint = `sk.jog_forward` ở `timeScale = clamp(speed / v_clip, 1, 2,2)`; (6) procedural sau `mixer.update`; (7) phase REACT/FINISH tính bằng giây (1,0s/0,5s), sửa quirk `phaseInfo` 10-frame hiện tại.
- **GK dive: BA ĐÃ QUYẾT 2026-11-07 12:01 — TẠM BỎ khỏi pose v1** (draft §6 B7 đã được trả lời; player pose build đủ theo phạm vi v1). Không implement dive, không bịa bằng clip có sẵn.
- **Không làm v1 (§5):** slide-tackle trượt đất, GK dive, hurdle, shield side-on, scanning, wall shuffle, get-up chain; không đổi sim/movement; không deploy file FBX.

### 2.3 Đối chiếu kiến trúc viewer — KHỚP, có danh sách sửa cụ thể

**File chính: `viewer-3d/demo-timeline.js`** (29.588 byte — viewer timeline, file deploy dùng):

| Thành phần design cần | Hiện trạng trong code (file:dòng) | Kết luận |
|---|---|---|
| Loader animation | `FBXLoader` import dòng 6; `fbxLoader` dòng 282; preload dòng ~556–562: tải đúng 6 anim trong timeline qua `loadAsync('./models/anim/' + file)` + `retargetClip`, lỗi ghi thật vào `clipErrors` | Có sẵn — pose v1 thêm nhánh nạp `anims-only.glb` (GLTFLoader đã có trong `libs/loaders/`) vào cùng chỗ này |
| Retarget | `retargetClip` dòng 183: khớp bone bằng tên đúng hoặc `endsWith`, `posScale` cm→m khi position > 5, track không khớp bỏ qua + đếm `skipped` | Tái dùng được, không viết mới — draft đã ghi đúng |
| Registry clip | `clipCache = {}` dòng 285; `glbIdle` dòng 299, gán dòng 480: `player.animations.find(c => c.name === 'sk.idle.anim')` | Có sẵn — pose v1 thêm map `anim` → clip theo bảng §3.3 vào đây |
| Phát clip | `setAction(p, animFile)` dòng 326–335: early-return nếu cùng anim; **`p.mixer.stopAllAction()` dòng 331 — cắt cứng, KHÔNG crossfade**; fallback `glbIdle` + `⚠ clip lỗi` | **Phải sửa:** thay bằng `crossFadeTo` (0,10s/0,20s/0,15s) + neo offset theo event |
| Xoay nhóm | `applyFrame` dòng ~357–359: `p.group.position.set(fp.x, 0, fp.z)` (Y ép 0); `p.group.rotation.y = THREE.MathUtils.degToRad(90 - fp.heading_deg)` dòng 358 | **Phải sửa:** xoay bằng `facing_deg` (field mới); `heading_deg` giữ làm `travel_deg` |
| timeScale | **grep `timeScale` trong `viewer-3d/`: 0** — chưa dùng ở đâu | Phải thêm cho sprint (§2.3.5); `v_clip` vẫn BLANK (B2/B8) |
| crossFade | **grep `crossFade` trong `viewer-3d/`: 0** | Phải thêm (three r160 có sẵn API) |
| Phase | `buildSegments` + `phaseLabel` (REACT/ACT/FINISH) — cửa sổ tính bằng SỐ FRAME (10 frame) | **Phải sửa:** đổi sang giây (REACT 1,0s / FINISH 0,5s) như draft §2.3.7 |
| Mixer update | dòng ~414: `players[id].mixer.update(playing ? dt * speed : 0)` | Procedural layer (§1.6) chèn sau dòng này |
| P6 deploy | `build-deploy-seed8.py` P6: map mọi anim về `glbIdle` (FBX ~39MB/file không deploy) | **Phải đổi khi implement pose v1:** P6 phải cho deploy `anims-only.glb` (~0,2MB) thay vì map hết về idle — nếu không, deploy vẫn toàn dáng idle dù canonical đã có pose |

**File thứ hai: `viewer-3d/app.js`** (19.024 byte — viewer `index.html`, dropdown chọn clip cho cả 22 cầu thủ):

- `ANIM_CLIPS` 24 FBX dòng 148; `retargetClip` + `clipCache` tương tự; `stopAllAction` dòng 198, 213 — cũng cắt cứng, không crossfade/timeScale.
- Pose v1 implement trên `demo-timeline.js` (file deploy) là đủ cho live; `app.js` là viewer local thứ hai — nếu muốn pose đồng nhất ở cả hai, cần sửa thêm `app.js` (cùng danh sách trên). Ghi là câu hỏi Q2.

### 2.4 Giới hạn Cloudflare 25MB — KHÔNG vượt (số đo thật)

Giới hạn là **25MB / 1 file** (không phải tổng). Số đo thật trên disk:

| File (deploy `public/`) | Byte | % của 25.000.000 |
|---|---|---|
| `timelines/mu-ars-full-seed8-l5c.json` (lớn nhất) | 19.279.735 | 77% — còn dư ~5,7MB |
| `models/stadium.glb` | 7.346.372 | 29% |
| `models/player.glb` | 4.141.276 | 17% |
| Tổng deploy `public/` | 33.534.839 | (tổng không bị giới hạn — bản này đã deploy live) |

Pose v1 thêm: **~0,2MB** (2 clip extract Dribble 71.232 + Tackle 36.464 + JSON overhead; file đo thật 6 clip là 492.528 B). Nếu nhét vào `player.glb`: 4.141.276 → ~4,6MB. Nếu file riêng `anims-only.glb`: 1 file mới ~0,2MB. **Cả hai phương án đều xa dưới 25MB/file.** File lớn nhất vẫn là timeline (19,3MB) — pose không chạm tới nó. Kết luận: dung lượng không phải rủi ro của pose v1.

### 2.5 Conflict với vòng 24h (v8.x) — KHÔNG conflict, nhưng có 1 phát hiện phải đính chính

Đã kiểm tra cả 7 file `tactical-lab-matchviewer-real-v8-*.html` (`v8-1`, `v8-2`, `v8-3`, `v8-4`, `v8-5`, `v8-6`, `v8-rebuild`):

- **V8.x CÓ nhúng model 3D thật** (đính chính dự đoán "KHÔNG" trong task): mỗi file nhúng 2 GLB dạng base64, parse lúc chạy bằng `GLTFLoader().parseAsync` (2 lần/file, giống hệt nhau ở mọi bản):
  - Payload 0: **2.784.524 byte — stadium** (node `stands.N`, `Pitch`, `Goal.Frame.West`, banner; 0 animation, 6 ảnh).
  - Payload 1: **4.141.276 byte — đúng `player.glb` canonical** (byte-size khớp tuyệt đối; 16 animation embed `sk.jog_forward`, `sk.soccer_idle`, `sk.soccer_pass.anim`, `sk.soccer_header.anim`, `sk.throw_in.anim`, `sk.strike_forward_jog.anim`…; 65 joint `mixamorig5:*`).
- **V8.x đã phát clip embed:** code `pickAnim` trong file map event → clip (`Soccer Pass.fbx` → `sk.soccer_pass.anim`; `Dribble.fbx` → `sk.jog_forward` fallback; speed > 4 → jog; > 0,5 → walk; còn lại idle). V8.x có `crossFade` (3 lần) + `timeScale` (30 lần) — nhưng đó là code của stage v8.x, không phải của canonical.
- **Kết luận conflict: KHÔNG có conflict.** V8.x là HTML standalone đọc `engine-window-v3.json` (cửa sổ 60s), không đọc timeline full-match, không load `anims-only.glb`, không dùng exporter field mới. Pose v1 implement trên canonical `demo-timeline.js` không phá v8.x, và v8.x không phá pose v1. Hai hệ độc lập.
- **Lưu ý bảo trì (không phải conflict):** bản nhúng `player.glb` trong v8.x sẽ lỗi thời nếu pose v1 nhét track extract vào `player.glb` (quyết B4) — v8.x sau đó vẫn chạy (pickAnim chỉ dùng clip embed cũ) nhưng không có clip mới. Muốn v8.x có pose mới phải rebuild lại file (nhúng lại GLB + sửa `pickAnim`) — việc của vòng v8.x sau, không phải vòng pose v1.
- (Ghi chú kiểm chứng: số lượng "pose" ~285 và "glb" ~172 khi grep thô trong v8.x phần lớn là nhiễu — chuỗi con trong base64 + từ `transpose`/`compose` trong source three.js vendored — không phải 285 chỗ dùng pose. Chỉ 2 dòng `parseAsync` là load model thật.)

---

## R-U3 — Khóa view thay free view

### 3.1 Trạng thái hiện tại trong canonical — ĐANG FREE VIEW

**`viewer-3d/demo-timeline.js` (file deploy dùng), dòng 135–140:**

```js
const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 26, 40);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI * 0.49;
controls.update();
```

- Free view đầy đủ: xoay + zoom + pan bằng chuột/cảm ứng, không giới hạn gì ngoài `maxPolarAngle`.
- **Không có preset view nào**: grep `close-up|closeup|overhead|broadcast` trong canonical chỉ trúng import OrbitControls + dòng camera trên.
- Patch P9 (deploy-only) đổi FOV 30→40 và vị trí (0,26,40)→(0,25,45) — vẫn free view, chỉ đổi góc mặc định.

**`viewer-3d/app.js` (viewer local) — CÓ 4 mode, nhưng KHÔNG phải bộ 3 P13:**

- `broadcastCam()` dòng 115–116: `(0, 42, 72)`, FOV 50; `setMode` dòng 300–308: nút `btnCam`/`btnFollow`/`btnSide`/`btnClose` → modes `broadcast` / `follow` / `side` / `close`; `animate` dòng 327–339: `follow` bám bóng, `side` trượt dọc sân, `close` cận cảnh Šeško cố định `(14, 2.4, 5)` nhìn `(10, 1, 0)`.
- Khác P13 ở 3 điểm: (1) không có overhead; (2) broadcast (0,42,72) FOV 50 khác tv P13 (0,25,45) FOV 40; (3) **không khóa** — OrbitControls vẫn bật, người xem xoay/zoom tự do ở mọi mode (`setMode` chỉ đặt lại vị trí, không tắt input).

### 3.2 P13 — ĐÃ CÓ PATCH TRONG BUILD SCRIPT (05:07), chưa handover note, chưa deploy, chưa sync

Phát hiện trong lúc làm: `cloudflare-viewer/build-deploy-seed8.py` bị sửa lúc **05:07** (đang lúc task này chạy) — thêm P13, md5 `a999e713…` (trước đó `54a1ca8a…` = `.pre-p13-bak`). `public/` local đã build lại lúc 05:07 **có P13** (687 dòng, 34.553 byte) nhưng **live 27856eb5 vẫn là bản P12** (645 dòng) — P13 chưa deploy.

**Nội dung P13 (đọc từ build script, dòng ~246–302 + ~323–331 + docstring dòng 19):**

| Phần | Nội dung chính xác |
|---|---|
| Khóa input | `controls.enabled = false; enableRotate = false; enableZoom = false; enablePan = false; enableDamping = false;` — OrbitControls chỉ còn làm target holder |
| `tv` (Truyền hình) | `(0, 25, 45)`, FOV 40; camera đứng yên, **target pan theo bóng**: `camTargetX += (clamp(b.x, -35, 35) - camTargetX) * 0.08` — lý do ghi trong code: bóng ở x=55 sẽ ra khỏi khung desktop nếu target cố định ở 0 |
| `overhead` (Trên cao) | `(0, 65, 0.5)`, FOV 60, toàn sân, không follow; z=0.5 để tránh lookAt suy biến khi nhìn thẳng đứng; FOV 60 phủ 68m bề rộng (half-height 65·tan30° = 37,5m) |
| `closeup` (Cận cảnh) | vị trí `(clamp(b.x, -50, 50), 10, clamp(b.z + 14, -42, 42))`, nhìn thẳng vào bóng mỗi frame |
| Chuyển view | `setCamView(v)` + `CAM_FOV = { tv: 40, overhead: 60, closeup: 40 }` + nút `[data-camview]` (📺 Truyền hình / 🛰 Trên cao / 🔍 Cận cảnh, mặc định tv active); `applyCamView()` gọi mỗi frame trong `animate` |
| HTML | Thêm 3 nút góc xem cạnh nút tốc độ + sửa câu mô tả camera thành "Camera khóa 3 góc cố định — … — chọn bằng nút Góc xem; không xoay tự do." |

### 3.3 Danh sách thay đổi P13 phải làm khi sync (để sẵn, chưa làm)

**JS — `viewer-3d/demo-timeline.js` (anchor khớp, đã kiểm chứng):**

1. `P13-controls`: anchor 4 dòng `const controls = new OrbitControls…` → `controls.update();` (count = 1 trong canonical) — chèn block khóa input + `setCamView`/`applyCamView`/`CAM_FOV`/`camView`/`camTargetX` + wiring `[data-camview]`.
2. `P13-animate`: anchor `for (const id in players) players[id].mixer.update(playing ? dt * speed : 0);\n  controls.update();` — chèn `applyCamView();` trước `controls.update();`.

**HTML — `viewer-3d/demo-timeline.html` (anchor KHÔNG khớp verbatim, phải re-anchor — phát hiện quan trọng):**

3. `P13-buttons`: script anchor là `<button data-speed="4">4x</button>` — chuỗi này **chỉ tồn tại trong `public/index.html`** (do patch H-4x chèn); canonical dòng 68–70 chỉ có `0.5x/1x/2x`. Khi sync phải neo lại (vd: sau nút `2x`).
4. `P13-detail`: script anchor là câu "Camera mặc định góc truyền hình toàn sân — …" — cũng **chỉ tồn tại trong `public/index.html`** (do patch H-detail1 thay); canonical dòng 58 vẫn là câu mẫu "Pha bóng mẫu: CB → DM → …". Khi sync phải neo lại vào câu mẫu hoặc đợi H-detail1 sync trước.
5. Sau khi sync: gỡ block P13 khỏi build script (lý do như P12 §1.3 — `replace_once` sẽ fail nếu giữ) + verify rebuild isolated như §1.4.

### 3.4 Hành vi broadcast pan-theo-bóng — GHI RÕ, KHÔNG QUYẾT THAY BA

- Pan-theo-bóng (target trượt theo `b.x`, làm mượt 0.08, kẹp ±35) là **lựa chọn deploy-side của bên Hệ thống**, chưa phải quyết của ba. Phương án thay thế đã nêu trong yêu cầu: **fixed-wide** (target cố định 0, thấy toàn sân, bóng có thể ra khỏi khung ở hai đầu).
- Con **không quyết thay ba** — ghi đây là câu hỏi Q3 cho ba: giữ pan-theo-bóng (bóng luôn trong khung, camera "quét" theo trận) hay veto về fixed-wide (góc truyền hình tĩnh như TV thật, chấp nhận bóng ra khỏi khung ở biên)?
- Lưu ý kỹ thuật cho quyết này: pan 0.08/frame ở 60fps ≈ time-constant ~0,2s — mượt nhưng có độ trễ đuổi bóng; fixed-wide thì 0 chuyển động camera. Cả hai đều không đổi số liệu.

---

## Danh sách file đã sửa (R-U1) + md5 trước/sau

| File | md5 trước | md5 sau | Ghi chú |
|---|---|---|---|
| `viewer-3d/demo-timeline.js` | `eedf4e9fd4c634e8b7ab47b7bc0833c7` | `f8347c83c2e6a52cea78387140efe3ab` | +5 thay đổi P12 + comment lý do |
| `cloudflare-viewer/build-deploy-seed8.py` | `a999e713b72f6256e4723e7cb7190e2a` (đã gồm P13 lúc 05:07; trước đó `54a1ca8a…`) | `bbcbe1056763829686d948281b625bdd` | Gỡ block P12, giữ nguyên block P13 |
| `viewer-3d/app.js` | `edf82b9b35e41224d6c0ba4026ced9d5` | không đổi | Xem Q1 |
| `viewer-3d/demo-timeline.html` | `eddb49de3917a018d7cbdc77c1315ad9` | không đổi | — |
| `cloudflare-viewer/public/*` | không đổi | không đổi | Không rebuild public/ thật; chỉ build thử ở `/tmp/synctest/` |
| Live deploy | version 27856eb5 (P12, chưa P13) | không deploy lại | — |

---

## Câu hỏi cần quyết

- **Q1 (Ba / chat Hệ thống):** Áp 5 giá trị P12 sang `viewer-3d/app.js` (dòng 275–294, cùng block bóng cũ) không? Đề xuất: có.
- **Q2 (chat Hệ thống / cycle pose):** Pose v1 implement viewer-side do chat UI Game làm trên `demo-timeline.js` (file deploy) — có cần đồng bộ sang `app.js` không? Và P6 (deploy `anims-only.glb` thay vì map-về-idle) do bên nào sửa trong `build-deploy-seed8.py`?
- **Q3 (Ba):** Broadcast pan-theo-bóng (P13, target trượt theo bóng, mượt 0.08, kẹp ±35) hay veto về fixed-wide (target cố định 0)? Con không quyết thay ba.
- **Q4 (chat Hệ thống):** Handover note P13 khi nào gửi? Và kế hoạch deploy P13 (local `public/` đã build có P13 lúc 05:07, live vẫn 27856eb5 P12-only) — deploy version mới rồi mới sync, hay sync trước rồi deploy sau?
- **Q5 (chat Hệ thống):** P13 sync vào canonical: HTML phải re-anchor (nút `4x` và câu detail chỉ tồn tại ở public/ do H-4x/H-detail1) — bên Hệ thống có định sync H-4x/H-detail1 vào canonical trước không, hay để UI Game tự neo lại khi sync P13?

## Conflict ghi nhận

1. **Concurrent edit:** `build-deploy-seed8.py` bị sửa lúc 05:07 (thêm P13) trong lúc task này đang chạy. Con chỉ sửa đúng block P12 (exact-text edit — nếu text đã đổi thì edit fail an toàn) và đã verify lại md5 sau sửa. Không ghi đè phần P13.
2. **Live vs local drift:** live 27856eb5 (P12) vs local `public/` (P12+P13) — xem §1.6. Không phải do con gây ra.
3. **Vòng 24h v8.x:** không conflict với R-U1/R-U2/R-U3 (xem §2.5). V8.6 đang làm nốt (finisher chạy), v8.7 đã duyệt (Blazo B1–B7) — các file v8.x không chạm tới `viewer-3d/` hay `cloudflare-viewer/`.

---

## Phản hồi từ chat Hệ thống (2026-11-07 12:16) — đã đọc + kiểm chứng

Bên Hệ thống đã đọc hết báo cáo này và kiểm chứng trên disk: canonical demo-timeline.js đúng 5 giá trị mới P12 (mỗi cái 1 lần, giá trị cũ 0), build script đã gỡ block P12 (chỉ còn 2 dòng comment SYNCED), P13 còn nguyên (10 lần nhắc), py_compile OK, live vẫn 645 dòng P12-only (setCamView 0) còn public/ local 687 dòng có P13 (setCamView 2) — drift như báo cáo nói, chưa deploy.

- **Q1 — Áp P12 sang app.js: CÓ.** Cùng 1 cảnh, cùng lỗi "không thấy bóng", 5 dòng, không ảnh hưởng deploy. Bên UI Game làm trên app.js (file của bên đó). → Đang làm (spawn agent 2026-11-07 12:16).
- **Q2 — Pose v1 viewer-side:** implement CHƯA bắt đầu (QC design vừa FAIL 1 chặn F-B1 về clip Tackle — bên Hệ thống đang fix, rồi re-QC, xong mới implement). Chia việc: exporter + patch phía viewer trong bản deploy là bên Hệ thống làm (qua build-deploy-seed8.py, như P12/P13), bên UI Game sync vào canonical như đã làm với P12. P6 (deploy anims-only.glb thay vì map-về-idle) nằm trong build-deploy-seed8.py nên là việc của bên Hệ thống, sửa lúc implement pose v1. Đồng bộ sang app.js là tùy chọn — app.js là viewer local, không nằm pipeline deploy; pose trên demo-timeline.js là đủ cho live. Bên UI Game tự quyết có sync app.js hay không (chưa quyết — quyết khi implement pose v1 tới).
- **Q4 — Handover P13 + kế hoạch deploy:** agent P13 bên Hệ thống đang chạy (verify 6 ảnh + test khóa + test close-up, xong deploy live ngay theo lệnh ba "làm sớm deploy"). Kế hoạch: **deploy live trước, rồi gửi handover note** (HANDOVER-UI-GAME.md trong cycles/cycle-camera-lock-2026-11-07/) — cùng thứ tự như P12. Handover tới ngay khi agent xong + deploy xong. Bên UI Game đừng tự sync P13 trước khi có handover. → Đang chờ handover.
- **Q5 — Re-anchor HTML khi sync P13:** bên UI Game tự neo lại khi sync (nút góc xem neo sau nút 2x; câu detail neo vào câu mẫu trong canonical hoặc thêm dòng ghi chú khóa view riêng). Bên Hệ thống KHÔNG sync H-4x/H-detail1 vào canonical trước — đó là text riêng của bản deploy.
- Ghi nhận: concurrent edit lúc 05:07 không gây conflict (P13 còn nguyên vẹn sau sửa của bên UI Game); đính chính v8.x nhúng model thật + pickAnim đã phát clip — bên Hệ thống ghi nhận, không ảnh hưởng pose v1.

## Q1 — Áp P12 sang app.js: XONG (2026-11-07 12:17)

- File: `viewer-3d/app.js`, md5 `edf82b9b…` → `e479a47619617852c8a6c43ec3329b08`. Giá trị cũ đã ghi trước khi sửa (block bóng dòng ~273–294): bóng `SphereGeometry(0.16)`, y 0.16, vòng `RingGeometry(0.45, 0.62)`, glow `PlaneGeometry(1.8, 1.8)`, không marker. Map 1–1 với P12 trong demo-timeline.js (dòng 223–238), chỉ khác tên biến bóng (`ball` thay vì `ballMesh`).
- 5 giá trị sau: bóng 0.35, y 0.35, vòng 1.0–1.25, glow 3.2×3.2, marker mới `OctahedronGeometry(0.38)`, `0x00d5ff`, y=2.2, add vào `ballGroup` + comment lý do sync P12.
- Verify (parent kiểm chứng): `node --check` PASS; 5 giá trị mới mỗi cái đúng 1 lần; giá trị cũ trong block bóng 0 lần; demo-timeline.js md5 `f8347c83…` không đổi; build-deploy-seed8.py md5 `bbcbe105…` không đổi. `grep "app.js"` trong cả 2 build script đều 0 match — app.js không nằm pipeline deploy, đúng giả định Q1. Không deploy, không push, không sửa engine/demo-timeline.js/build script.
