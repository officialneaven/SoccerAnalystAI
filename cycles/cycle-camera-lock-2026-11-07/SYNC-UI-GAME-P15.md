# SYNC P15 vào viewer-3d canonical — easing + turn-rate

- **Handover:** `cycles/cycle-camera-lock-2026-11-07/HANDOVER-P15-UI-GAME.md`
- **Ngày:** 2026-11-07 (làm ~09:30–10:40 UTC, tức ~16:30–17:40 +07)
- **Trạng thái:** ☐ Not done — code + verify xong; **P15 easing+turn-rate ĐÃ LIVE** (deploy build `f1f91b6d…`, version `52095551`, verify curl 09/11: 200, 50.314 byte, md5 khớp local `public/`; 8× marker `P15`) **và ĐÃ PUSH** (canonical `viewer-3d/demo-timeline.js` `3c30ee52…` có trong remote HEAD `712772c`, qua commit `65963d8`). Còn mở: ba xem trên máy thật + QC độc lập sau. (Đính chính 09/11: dòng "CHƯA deploy, CHƯA push" cũ là stale.)
- **Quyết định ba 2026-11-07 16:00 "Con quyết đi":** P15 + L8 trước, L6 sau, L7 sau L6 (sau khi ba chê trên máy thật là cầu thủ trượt băng / xoay tức thì).

## 1. Xác thực live (bước 1)

| Mục | Kết quả |
|---|---|
| Live index | `https://soccer-sim-viewer.dannytran-onthego.workers.dev/` → 200 |
| Live `demo-timeline.js` | 200, 50.314 bytes, md5 `f1f91b6d192150b4e00f02265c255121` — khớp handover |
| Marker P15 trên live | 8× `P15` (theo handover §4; coordinator đã curl-xác thực ~16:36) |
| Version ID live | `52095551-8bd6-4083-8427-79a4fe5596f6` |
| Trận live | Không đổi: seed 8, engine L5b+§1, MU 2–2 Arsenal |

## 2. Quyết định P2 (§3) — SYNC CẢ P2-minimal + P15, không giữ easing chỉ ở deploy

**Quyết định: sync P2-lerp tối thiểu + P15 cùng lúc vào canonical.**

Căn cứ (đã kiểm chứng, không đoán):

1. **Không có P2 thì không có chỗ đặt P15.** Easing (Hermite) và turn-rate đều sống trong `applyFrameAt`. Canonical lúc nhận việc CHƯA có `applyFrameAt` — grep `applyFrameAt|poseYOffset|poseLean|setPose|facing_deg|targetRotY|p15Hermite|P15_TURN` trong `viewer-3d/demo-timeline.js` = **0 match**. Turn-rate cũng không sync độc lập được vì canonical không có cơ chế tương đương (applyFrame cũ đặt `rotation.y` trực tiếp, snap tức thì).
2. **P2-lerp là hàm nhỏ, tự chứa** (frame select + lerp tuyến tính players/ball + 3 callers), đúng quy tắc task.
3. **Nhưng P2 string trong build script KHÔNG thuần P2:** nó nhúng nội dung P14 (paused-scrub block tham chiếu `POSE_CLIP`/`poseOffsetS`/`restartOneShot` + gọi `applyFrame(fi, t)`) → sync **P2-minimal**: applyFrameAt core, KHÔNG paused-scrub (canonical không có pose system — sync verbatim sẽ throw ReferenceError, hoặc chỉ chạy nhờ short-circuit may rủi), KHÔNG `updateScore` (canonical HTML không có `#scorelabel`), KHÔNG `buildGoalButtons` (P5, patch riêng, không có `#goals`).
4. **Tổng quát hoá theo frame-rate là BẮT BUỘC, không tuỳ chọn:** canonical mặc định timeline mẫu 10s ở 0.1s (101 frame), KHÔNG phải 1fps; P2 verbatim (giả định 1s: `fi=round(t)`) sẽ phá view mặc định (seek(5) → nội dung t=0.5s; phát chậm 10×). dt đọc từ timeline (`frames[1].t − frames[0].t`); với dt=1 công thức rút gọn ĐÚNG bằng deploy; với dt=0.1 giữ nguyên indexing cũ của canonical (`round(t*10)`) mà vẫn thêm lerp+easing. Tangents Hermite theo u là `(x[i+1]−x[i−1])/2` bất kể dt (dt triệt tiêu: v·dt với v=(x[i+1]−x[i−1])/(2dt)), nên công thức deploy áp nguyên; chỉ `spd`/`dPrev`/`dNext` chia cho dt (m/s).
5. **P11 bob sync kèm** (nhỏ, tự chứa, display-only ≤4.5cm, deploy-proven từ 2026-11-02, cùng nằm trên dòng lerp) — làm P11 thành skip sạch trong build.
6. **Thay đổi hành vi CÓ CHỦ Ý, đã verify:** canonical phát timeline 1fps từ nhanh gấp 10 lần nội dung → đúng tốc độ thật; seek thành chính xác (seek(414) hiện t=414s thay vì t=4140s). Đây chính là "vòng riêng" đã hoãn ở P13 §3.1, nay gộp vào sync P15 theo quyết định handover §5.

**Độ lệch so với giả định ở task bước 5 ("chỉ sửa đúng block P15"): build-script restructure là KHÔNG TRÁNH ĐƯỢC và lớn hơn giả định.** Sync applyFrameAt vào canonical làm vỡ anchor của P2 (4 calls), P11, P14-lerp, P15-ease, P15-turnrate, P14-applyFrame, P14-demo (7 blocks); `replace_once` exit PATCH FAIL khi anchor thiếu, build sẽ fail ngay ở P2-seek. Đã làm restructure tối thiểu đúng đắn qua script `edit-build-p15.py` (line-based surgery + assert) và báo rõ ở §5 dưới đây. KHÔNG tự rút scope trong im lặng.

## 3. File đã sửa + md5

| File | Trước | Sau | Ghi chú |
|---|---|---|---|
| `viewer-3d/demo-timeline.js` | `7bfea28d…` (đã sync P12+P13+P14-guard) | **`3c30ee52f075ce231adab1b8225d77b7`** | `node --check` PASS; diff vs backup: 113 dòng thay đổi |
| `viewer-3d/demo-timeline.html` | `fbdd53e6…` | `fbdd53e6…` (không đổi) | P15 không cần nút/hiển thị mới |
| `viewer-3d/app.js` | `e479a476…` (P12) | `e479a476…` (không đổi) | Ngoài phạm vi P15; P13 cũng chưa sync vào app.js (mục mở) |
| `cloudflare-viewer/build-deploy-seed8.py` | `de228644…` | **`af56641220ad4e98f1efc66e721155b4`** | 942 dòng (wc -l), 25× `replace_once_or_skip`, `py_compile` OK |
| Backup canonical | — | `cycles/cycle-camera-lock-2026-11-07/demo-timeline.js.pre-p15-bak` (md5 `7bfea28d…` khớp) | |
| Backup build script | — | `cycles/cycle-camera-lock-2026-11-07/build-deploy-seed8.py.pre-p15-bak` (md5 `de228644…`) | |

Markers trong canonical sau sync: `P15_TURN_DEG_S` ×4, `applyFrameAt` ×7, `p15Hermite` ×3, `getInterpAt` ×1, `targetRotY` ×5; không còn `Math.round(curT * 10)` hay `applyFrame(0)`.

### Mapping P15 deploy ↔ canonical (từng điểm, theo handover §2)

| Điểm P15 (deploy) | Canonical sau sync | Ghi chú |
|---|---|---|
| `p15Hermite(x0,x1,m0,m1,u)` | Có, cùng công thức | Catmull-Rom / Hermite, tangents trung tâm snapshot |
| `mPrev`/`mNext` (snapshot kề) | `mPrev`/`mNext` Maps từ `frames[i0−1]` / `frames[i0+2]` | Endpoint thiếu → fallback `dx` |
| Guard teleport 12 m/s | `Math.max(spd, dPrev, dNext) <= 12` → Hermite, else tuyến tính | **LẤY BẢN ĐÃ FIX:** `dPrev = |fp−pp|`, `dNext = |nn−q|` — cả hai đều khoảng 1s kề; KHÔNG lấy bản lỗi `|nn−fp|` (khoảng 2s). Code đã đọc lại trên disk: `dNext = Math.hypot(nn.x − q.x, nn.z − q.z) / dt` |
| Bóng tuyến tính | Bóng lerp tuyến tính trong `applyFrameAt`, KHÔNG qua Hermite | Cố ý: kick không phải tăng tốc mượt |
| `P15_TURN_DEG_S = 360` | Có, ×4, kèm comment **PROVISIONAL** (chưa có nguồn đo) | Xoay 180° mất 0,5s; 90° mất 0,25s |
| `applyFrame` chỉ đặt target | `applyFrame` đặt `p.targetRotY` từ `facing_deg ?? heading_deg`, snap ở frame đầu | |
| Block xoay trong `applyFrameAt` | Có: xoay `rotation.y` về target theo cung ngắn nhất, tối đa `360° × dtSim` | `dtSim` = thời gian sim từ lần gọi trước; nhảy > 0,5s (seek/scrub) → snap (`stepMax = Infinity`) |
| `__demo.getInterpAt` | Sync kèm (×1) | Để QC sau dùng chung probe |
| P11 bob | Sync kèm: `spd > 0.5` → `|sin| × (spd > 2 ? 0.045 : 0.02)` | Display-only ≤4.5cm |
| `applyFrame(fi, t)` — `tExact` | Bỏ qua, có comment | Canonical chưa có pose system (deploy P14 dùng `tExact` cho slide RIG + one-shot) |
| Callers | `seek` / `animate` / init đổi sang `applyFrameAt(curT)` / `applyFrameAt(0)` | |

## 4. Thay đổi build script (§5) + rebuild isolated

- Script sửa: `cycles/cycle-camera-lock-2026-11-07/edit-build-p15.py` (line-based surgery + assert; một lỗi trong lúc chạy: closer của P2-seek/animate/init nằm trên dòng riêng không có dấu phẩy — lần chạy đầu fail assertion, đã sửa script, chạy lại sạch).
- Log đầy đủ OK: P15-helpers/maps/ease/turnrate/demo → skips; P11 → skip; P2-seek/animate → skips; P2-init → new anchor + skip-if-present (thêm lời gọi `buildGoalButtons`); OP10 P2 remainder inserts (58 dòng: `updateScore` def + paused-scrub block + `updateScore(t)` call); OP11 P14-applyFrame new anchor (rotation line → targetRotY block) + marker `setPose(p, fp, poseOffsetS(fp, f.t, t));`; OP12 P14-demo new anchor (cuối `getInterpAt`) + marker `getPose: (pid) => {`; OP13 P14-lerp → 2 calls mới (P14-lerp-fn chèn fn/fpn trước pp/nn; P14-lerp-line đổi `position.set` + thêm `rotation.x`); docstring + section comments cập nhật.
- **Rebuild isolated** trong `/tmp/synctest15` (copy viewer-3d + build script đã sửa + `slide-rig.json` + `anims-only-2clips.glb`): exit 0, không PATCH FAIL. Skip in ra: P2-seek, P2-animate, P14-outcome-guard, P11, P15 ×5, P13 ×4. P2-init, P14-applyFrame/demo, P14-lerp-fn/line, P2-updatescore, P2-pausedscrub đã chạy (không in SKIP) — đúng thiết kế.
- Built `demo-timeline.js` 51.876 bytes, md5 `40853090ff0be31cd0896cd7448f17fd` (vs public/ hiện tại 50.314 bytes, `f1f91b6d…`).
- **Diff vs `public/demo-timeline.js` hiện tại CHỈ ở `applyFrameAt` — đúng 4 hunk:** (1) dòng 583: blank → comment block P2-minimal (12 dòng); (2) dòng 612–615 → 623–628: tính dt + fi/i0/frac chia dt + comment lời gọi applyFrame (canonical-accurate); (3) dòng 626: spd `/ dt` + comment dòng P11 bob; (4) dòng 633–634: dPrev/dNext `/ dt` + comment block Hermite P15 (8 dòng). Mọi thứ khác byte-identical — kể cả thứ tự fn/fpn, turn-rate block, getInterpAt, applyFrame bản P14, updateScore, paused-scrub. **index.html identical.** Với timeline deploy (dt=1), hành vi toán học giống hệt (spd, dPrev, dNext, fi, i0, frac rút gọn đúng bằng deploy).
- **Sau khi /tmp bị wipe giữa vòng** (xem §7), đã rebuild lại isolated từ đầu: md5 ra **byte-identical `40853090…`** — chứng minh cùng skip/apply behavior.

## 5. Verify sau sync — ALL SUITES PASS (29 PASS / 0 FAIL)

Script: `cycles/cycle-camera-lock-2026-11-07/verify-p15-canonical.cjs`, log `verify-p15-canonical.log`. Playwright local, 1 browser tại một thời điểm, `--disable-gpu --disable-dev-shm-usage`, viewport 960×540 cho probe số. Kỳ vọng tính độc lập từ timeline JSON trong Node. 0 pageerror trong run PASS cuối.

### 5.1 Canonical L5c (port 8896, `?timeline=mu-ars-full-seed8-l5c.json&lite=1`) — 11/11 + seek

| Case | Kỳ vọng | Đo được | dHermite | dLinear | Kết quả |
|---|---|---|---|---|---|
| Amad t=193.5 | Hermite (34.086, 22.410) | (34.086, 22.410) | 0.000 m | 1.031 m | PASS |
| Saka t=460.5 | Hermite (−31.914, 26.319) | (−31.914, 26.319) | 0.001 m | 0.998 m | PASS |
| Amad t=194.5 | Hermite (29.567, 22.774) | (29.567, 22.774) | 0.000 m | 0.391 m | PASS |
| Saka t=461.5 | Hermite (−26.563, 24.538) | (−26.563, 24.538) | 0.000 m | 0.206 m | PASS |
| Baleba t=1677.5 | Tuyến tính (guard teleport) (16.810, 15.920) | (16.810, 15.920) | 0.360 m | 0.000 m | PASS |
| Mainoo t=15.5 | Hermite (17.283, 8.232) | (17.283, 8.232) | 0.001 m | 0.080 m | PASS |
| Bóng t=4200.6 | Tuyến tính (−27.408, 0.746) | (−27.408, 0.746) | — | 0.000 m | PASS |
| Yoro t=4200.4 | rotY 188,6° | 188,6° | — | — | PASS |
| Yoro t=4200.5 | rotY 152,6° | 152,6° | — | — | PASS |
| Yoro t=4200.6 | rotY 116,6° | 116,6° | — | — | PASS |
| Yoro t=4200.7 | rotY 90,5° | 90,5° | — | — | PASS |

Turn-rate: 36°/0,1s đúng như handover §4 (trước patch snap tức thì sang 90,51° ngay ở 4200.5). Sai số easing ≤ 0,001 m (dung sai cho phép).

**Seek (P13 §3.1 — mục mở nay ĐÓNG cho `demo-timeline.js`):**

| Check | Kết quả |
|---|---|
| `seek(414)` | `getT()=414`, label `t = 414.0s / 5400.0s` — PASS (trước: nội dung t=4140s) |
| `seek(490)` | `getT()=490`, label `t = 490.0s / 5400.0s` — PASS |

### 5.2 Canonical timeline mẫu mặc định (10s / dt=0.1, không `?timeline=`) — 2/2

| Check | Kết quả |
|---|---|
| `getInterpAt(5.0)` MU_GK | (−52, 0) = frame 50 (−52, 0), d = 0.000 m — PASS |
| `seek(5)` | `getT()=5`, label `t = 5.0s / 10.0s` — PASS |

→ Tổng quát hoá dt đã chứng minh: timeline 0.1s không bị phá (đây là trường hợp P2 verbatim sẽ phá).

### 5.3 Isolated rebuild (port 8898, `index.html?lite=1`) — 11/11

Cùng 11 case như §5.1, số đo **giống hệt từng chữ số** (Amad 193.5 (34.086, 22.410) dHermite 0.000; Saka 460.5 (−31.914, 26.319) dHermite 0.001; Baleba tuyến tính dLinear 0.000; bóng (−27.408, 0.746); Yoro 188,6°/152,6°/116,6°/90,5°) — PASS. Build script mới sinh ra đúng code đã sync.

## 6. Ảnh before/after — đã tự mở bằng mắt

Script: `cycles/cycle-camera-lock-2026-11-07/shots-p15.cjs`, log `shots-p15.log`. Before = backup pre-P15 (port 8897, `seek(t/10)` vì chưa có getInterpAt); after = canonical post-P15 (port 8896, `seek(t)`). 0 pageerror trong run cuối. Thư mục: `cycles/cycle-camera-lock-2026-11-07/checks/p15-shots/`.

| File | Kích thước | sha256 (đầu) | getT ghi nhận |
|---|---|---|---|
| `d-tv-1945-before.png` | 830.142 B | `e5f61d81…` | 19.45 (= frame 195, nhãn pre-P15) |
| `d-tv-1945-after.png` | 786.004 B | `1262d45f…` | 194.5 |
| `d-close-42006-before.png` | 682.342 B | `ab722979…` | 420.06 (= frame 4201) |
| `d-close-42006-after.png` | 637.232 B | `39a8f508…` | 4200.6 |
| `m-tv-1945-before.png` | 329.478 B | `2c427192…` | 19.45 (= frame 195) |
| `m-tv-1945-after.png` | 305.677 B | `65f2e54c…` | 194.5 |

**Mắt mình thấy (đã mở cả 6 ảnh):**

- **Desktop TV t=194.5 (cặp trước/sau):** cùng một khung hình — sân xanh có stripe, khán đài, cầu thủ có vòng đỏ + tam giác đỏ + tên, nút Phát/0.5x/1x/2x, 3 nút Góc xem, thanh timeline, squad strip 11 cầu thủ MU. Vị trí cầu thủ gần như giống hệt nhau ở zoom TV rộng — độ lệch easing của Amad (~1 m ở giữa khoảng) không đọc được bằng mắt ở zoom này, ĐÚNG như kỳ vọng (hiệu ứng easing chỉ thấy rõ khi chuyển động, không phải trong ảnh tĩnh). Không vỡ mới: không tràn, không cắt, không mất thành phần. Nhãn chồng nhau có từ trước (Baleba/Eze bên trái, Rice/Mainoo giữa, Calafiori/Amad góc phải dưới) — giống hệt cả hai ảnh, không phải P15.
- **Desktop close-up t=4200.6 (Yoro xoạc):** bóng đúng tâm khung cả hai ảnh, vòng trắng + vòng đỏ + marker cyan octahedron có quầng sáng trên bóng. Yoro + Havertz chồng nhau ngay tại bóng (state engine ở thời điểm xoạc — có từ trước, không phải P15). de Ligt ở góc trên-trái, cùng vị trí cả hai ảnh. Turn-rate (Yoro xoay dần 188,6°→90,5° thay vì snap) không đọc được từ một ảnh tĩnh — chỉ thấy được khi phát chuyển động; ảnh tĩnh chỉ chứng minh tracking + khung hình không vỡ. Nhãn "Yoro"/"Havertz" chồng nhau ở tâm bóng — có từ trước.
- **Mobile 844×390 TV t=194.5:** vùng 3D chỉ ~180px cao (đúng §6 P13), thanh điều khiển + squad strip vẫn đủ, không cắt nút. Không vỡ mới do P15. Ball marker cyan ló ở mép phải (bóng ở rìa phải khung TV do pan-follow) — hành vi có từ P13, không phải P15.
- **Lưu ý artifact ở ảnh before (không phải lỗi sản phẩm):** panel "Lỗi clip" ở ảnh before liệt kê 8 clip 404, ảnh after chỉ 2 clip. Nguyên nhân: `models/anim/*.fbx` là symlink tương đối → `../../../refs/ANIMATIONS/ANIMATIONS/*.fbx` — resolve được trong cây repo (8896 → 200) nhưng gãy khi copy viewer-3d sang /tmp (8897 → 404). Hành vi thật của sản phẩm là 2 file `.anim` thiếu từ trước (`sk.throw_in.anim`, `sk.strike_forward_jog.anim` — pre-existing, đã ghi ở P13). Verify số (§5) không bị ảnh hưởng (clip không liên quan getInterpAt/seek). Không chụp lại before vì kết luận không đổi (xem §7).

## 7. Sự cố môi trường trong vòng (ghi trung thực)

1. **Renderer crash / timeout khi verify (3 lần crash + 1 timeout 180s)** ở `waitForFunction` chờ `__demo.ready` trên trang mới, trong khi trang backup cùng phiên diag-load lại READY trong ~9s. Chẩn đoán: RAM — free dao động 131–1.590 MB do nhiều agent chạy browser cùng lúc (VM 2 CPU / 7,7 GB). Đã chạy A/B diag (`diag-load.cjs`, cùng một browser, lần lượt backup 8897 rồi mới 8896): **cả hai đều READY OK** (backup `hasInterp: undefined`, mới `hasInterp: function`) → code mới không phải nguyên nhân crash; sau đó verify full chạy PASS khi RAM thoáng (free ~1.590 MB lúc bắt đầu). Bài học: đừng kết luận code hỏng chỉ vì crash headless — chạy A/B control trước.
2. **/tmp bị wipe giữa vòng:** cả 3 server 8896/8897/8898 chết (ERR_CONNECTION_REFUSED), `/tmp/v3pre15` + `/tmp/synctest15` mất. Đã dựng lại từ backup trong `~/workspace` (an toàn): `/tmp/v3pre15` md5 `7bfea28d…` khớp, rebuild isolated ra **byte-identical md5 `40853090…`**. Server khởi lại bằng đúng PID mới (8896 PID 2031, 8897 PID 2211, 8898 PID 2086), đã kill sạch bằng đúng PID khi xong (ports 8896/8897/8898 đều down sau kill; chromium mồ côi dọn hết, 0 process còn lại).
3. **Vi phạm `pkill -f` của chính con (1 lần):** lệnh `pkill -f "chrome-headless-shell.*26018"` tự giết luôn shell đang chạy lệnh (pattern xuất hiện trong chính command line) — đúng mẫu cấm trong AGENTS.md. Không mất file. Sau đó chỉ dùng `kill <PID>` (đã kill đúng PID các process mồ côi 24629…, 25464…, 26194/26241, 4828, 5430…, 12065…).
4. **Click + screenshot timeout dưới SwiftShader:** `page.click` timeout 30s (main thread ~1fps), `page.screenshot` timeout 30s. Sửa: click dispatch bằng JS trong trang (`querySelector(...).click()`), screenshot timeout 120s + retry ×3, mỗi shot một browser mới (crash một shot không giết cả loạt). Sau sửa: 6/6 shot OK, 0 pageerror. Ngoài ra đã sửa 1 lỗi nhỏ trong shots script: view close-up là `closeup`, không phải `close`.
5. **Lỗi cấu trúc /tmp ở lần dựng lại đầu:** `mkdir -p /tmp/v3pre15` trước rồi `cp -r viewer-3d` → tạo `/tmp/v3pre15/viewer-3d/` lồng nhau (8897 404 demo-timeline.html). Sửa bằng `rm -rf` rồi `cp -r` khi đích chưa tồn tại (cp đổi tên thư mục thành đích). Không ảnh hưởng kết quả cuối (đã verify 200 + md5 sau sửa).

## 8. Mục mở (không sửa trong vòng P15)

1. **`app.js` chưa sync P13** (cấu trúc 4 mode broadcast/follow/side/close khác hẳn bộ 3 P13) — cần quyết riêng; P15 cũng chưa áp vào app.js.
2. **Q3 cho ba:** broadcast pan-theo-bóng giữ hay veto về fixed-wide (sync P13/P15 giữ nguyên pan-follow).
3. **Bóng vẫn tuyến tính** (chờ vật lý bay bóng — Hermite qua cú sút sẽ ease NGƯỢC nên cố ý chưa áp).
4. **`P15_TURN_DEG_S = 360` PROVISIONAL** — chưa có nguồn đo; tune theo video thật nếu cần.
5. **Label crowding** (Havertz/Yoro chồng nhau ở close-up, Amad/Calafiori ở rìa TV, Baleba/Eze, Rice/Mainoo) — lỗi cũ, có từ trước P15.
6. **Seek/playback ×10 (P13 §3.1) đã ĐÓNG cho `demo-timeline.js`** nhờ P2-minimal (§5.1) — còn mở cho `app.js` (cơ chế seek riêng).
7. **2 anim thiếu pre-existing** (`sk.throw_in.anim`, `sk.strike_forward_jog.anim` 404 trong `models/anim/`) — trang chạy bằng clip fallback; thuộc pose (P6/Hệ thống), không phải P15.
8. **Ảnh before có panel lỗi clip 8 dòng** do symlink tương đối gãy khi copy sang /tmp (§6) — đã giải thích, không chụp lại; nếu cần cặp ảnh sạch thì fix bằng cách copy file FBX thật vào /tmp thay vì symlink rồi chụp lại 3 ảnh before.

## 9. Cam kết phạm vi

- KHÔNG deploy, KHÔNG push repo, KHÔNG sửa engine/timeline, KHÔNG sửa file v8.x (`~/workspace/your_files/tactical-lab-matchviewer-real-v8-*.html`).
- KHÔNG tuyên bố Done / `green_bug_free`: cần ba xem trên máy thật (Find N5) + QC độc lập sau.
- Public live: version `52095551…`, demo-timeline.js `f1f91b6d…` — bản deploy này ĐÃ chứa P15 (8× marker, verify curl 09/11 md5 khớp local `public/`). Canonical `viewer-3d/demo-timeline.js` (`3c30ee52…`) đã commit + push (remote HEAD `712772c`), nhưng là file khác byte với bản deploy live — canonical chưa được deploy nguyên file lên live; nếu cần live chạy đúng canonical thì deploy riêng. (Đính chính 09/11.)

## 10. File bằng chứng

- Báo cáo này: `cycles/cycle-camera-lock-2026-11-07/SYNC-UI-GAME-P15.md`
- Handover: `cycles/cycle-camera-lock-2026-11-07/HANDOVER-P15-UI-GAME.md`
- Verify: `cycles/cycle-camera-lock-2026-11-07/verify-p15-canonical.cjs` + `verify-p15-canonical.log` (29 PASS / 0 FAIL)
- Shots: `cycles/cycle-camera-lock-2026-11-07/shots-p15.cjs` + `shots-p15.log` (6/6 OK, 0 pageerror)
- Diag A/B: `cycles/cycle-camera-lock-2026-11-07/diag-load.cjs`, `diag-load2.cjs`
- Build edit: `cycles/cycle-camera-lock-2026-11-07/edit-build-p15.py`
- Backups: `demo-timeline.js.pre-p15-bak`, `build-deploy-seed8.py.pre-p15-bak`
- Ảnh: `cycles/cycle-camera-lock-2026-11-07/checks/p15-shots/` (6 file, §6)
