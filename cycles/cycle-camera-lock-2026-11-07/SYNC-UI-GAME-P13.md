# SYNC P13 Camera Lock → viewer-3d canonical

- Cycle: `cycles/cycle-camera-lock-2026-11-07/`
- Ngày: 2026-11-07. Trạng thái: **SYNC XONG, VERIFY §4 PASS 3/3** (xem §4, với 2 caveat đo lường đã ghi rõ).
- Handover: `HANDOVER-UI-GAME.md` (§2 kỹ thuật, §4 verify, §5 lưu ý, §6 mobile).
- Live đối chiếu: https://soccer-sim-viewer.dannytran-onthego.workers.dev — version `9ef521c8`, kiểm lại cuối vòng: `demo-timeline.js` live chứa marker `P13: camera locked` đúng 1 lần, `index.html` live chứa `data-camview` ×3. Trận live không đổi (seed 8, engine L5b+§1, MU 2–2 Arsenal).

## 1. File đã sửa (chỉ 2 file canonical)

| File | md5 trước | md5 sau | Diff |
|---|---|---|---|
| `viewer-3d/demo-timeline.js` | `f8347c83c2e6a52cea78387140efe3ab` | `7bfea28df3f1816a45ca4dd517fd3a55` | 54 dòng diff, **chỉ thêm, không sửa dòng cũ** (47 dòng P13 + 1 dòng guard P14 + comment) |
| `viewer-3d/demo-timeline.html` | `eddb49de3917a018d7cbdc77c1315ad9` | `fbdd53e63fee74d381a1f8607e6081eb` | 5 dòng diff, chỉ thêm (3 nút + label + 1 `<p>` detail) |
| `viewer-3d/app.js` | `e479a47619617852c8a6c43ec3329b08` | `e479a47619617852c8a6c43ec3329b08` | **KHÔNG sửa** (xem §2.5) |

- Backup trước sửa: `cycles/cycle-camera-lock-2026-11-07/demo-timeline.js.pre-p13-bak` (md5 khớp bản gốc) + `demo-timeline.html.pre-p13-bak` (md5 khớp bản gốc).
- `node --check` trên `demo-timeline.js` sau sửa: **PASS**.
- Không đụng: build script (chỉ đọc), engine, file v8.x vòng 24h (v8.5 md5 `5aded884…` không đổi; v8.6 md5 hiện `70c36f80…` — khác `4a0629e3…` trong handover vì **finisher v8.6 (agent khác) đang sửa nó**, không phải vòng này). Không deploy, không push repo.

## 2. Mapping P13: deploy → canonical

Nguồn patch: diff `cloudflare-viewer/build-deploy-seed8.py` vs `build-deploy-seed8.py.pre-p13-bak` (các đoạn P13-controls, P13-animate, P13-buttons, P13-detail + docstring). Build script vẫn nguyên các đoạn P13 (grep `P13` = 15 lần, kiểm lại cuối vòng).

### 2.1 P13-controls (JS, verbatim + A1)

- Deploy: OrbitControls giữ làm holder, `enabled/enableRotate/enableZoom/enablePan/enableDamping = false`; `camView='tv'`, `camTargetX=0`, `CAM_FOV={tv:40, overhead:60, closeup:40}`; `setCamView(v)` (guard CAM_FOV, đổi fov + `updateProjectionMatrix`, toggle class active trên `[data-camview]`, gọi `applyCamView()`); `applyCamView()` guard `if (!timeline || !ballGroup) return;` đọc `ballGroup.position`: TV camera (0,25,45) FOV 40, target.x lerp 0.08 về clamp(ball.x,±35); overhead camera (0,65,0.5) FOV 60, target (0,0,0); close-up camera (clamp(ball.x,±50), 10, clamp(ball.z+14,±42)), target = bóng, FOV 40; wiring `[data-camview]` onclick → `setCamView`.
- Canonical: đặt verbatim tại anchor OrbitControls (dòng 137–140 cũ). Grep sau sync: không còn keydown/wheel/dblclick/autoRotate; `data-camview` ×2 trong JS (2 querySelectorAll, khớp deploy); marker `P13: camera locked` ×1.
- **A1 (adaptation):** thêm `setCamView('tv');` ngay trước `function animate(){`. Deploy không cần vì camera deploy đã FOV 40 tại (0,25,45) từ P9; canonical camera là FOV 30 tại (0,26,40) dòng 135–136, giữ nguyên. Init call đặt sau mọi khai báo nên guard `!timeline || !ballGroup` an toàn.

### 2.2 P13-animate (JS, verbatim)

- `applyCamView();` trước `controls.update();` trong `animate()`; `controls.update()` vẫn giữ, không xóa.

### 2.3 P13-buttons + P13-detail (HTML, re-anchor Q5)

- **A2:** 3 nút + label "Góc xem:" neo **sau nút 2x** (canonical KHÔNG có nút 4x — anchor deploy `<button data-speed="4">4x</button>` không tồn tại; Q5 đã chốt neo sau 2x). `data-camview` ×3 trong HTML (khớp live).
- **A3:** thêm 1 `<p>` mới cuối `#hudDetail` với câu P13-detail verbatim ("Camera khóa 3 góc cố định — Truyền hình (bám theo bóng), Trên cao, Cận cảnh — chọn bằng nút Góc xem; không xoay tự do. Xoay ngang điện thoại để xem đủ sân."). Câu detail deploy không tồn tại trong canonical nên thêm dòng riêng thay vì neo vào câu mẫu.

### 2.4 Guard P14-outcome-guard (KHÔNG phải P13 — fix tiên quyết, đã chứng minh pre-existing)

- Canonical crash khi load timeline L5c: status "Không tải được demo: Cannot read properties of null (reading 'startsWith')" — `buildSegments()` dòng 106 `e.player.startsWith(team+'_')` với `e.player` null; L5c có 6 event player=null (kickoff, t=0 đầu tiên).
- Chứng minh pre-existing bằng thực nghiệm: serve bản backup pre-P13 tại `/tmp/v3pre` port 8895 → probe crash y hệt; diff JS của vòng này không chạm `buildSegments`.
- Fix: thêm đúng 1 dòng guard P14-outcome-guard vào canonical (verbatim deploy, có comment ghi provenance + lý do). Deploy không crash vì build script có patch này (deploy-only). Sau fix: probe-load3 ready=true tại t+30s, t=0.05.
- 2 lỗi clip không chặn, pre-existing (file thiếu trong `models/anim/`): `sk.throw_in.anim` 404, `sk.strike_forward_jog.anim` 404 — trang vẫn ready và chạy bằng clip fallback. Hiện trong ảnh chụp dưới dạng hộp "Lỗi clip" góc trên-trái (đã thấy bằng mắt).

### 2.5 app.js — KHÔNG sync, ghi rõ lý do

- `app.js` (md5 `e479a476…`, không đổi) có cấu trúc camera khác hẳn: 4 mode riêng broadcast/follow/side/close + spin/autoRotate + nút btnCam/btnFollow/btnSide/btnClose; broadcastCam (0,42,72); follow bám bóng dịch camera giữ góc; side trượt dọc sân; close cố định cầu thủ Šeško. `index.html` load `app.js` (không phải demo-timeline). Khóa app.js cần quyết định riêng — không ép P13 vào. Mục mở.

### 2.6 Không còn free-view input nào trong canonical

- Grep `keydown/wheel/dblclick/autoRotate` = 0 trong `demo-timeline.js`. Canonical không có zoom/pan bằng phím tắt hay nút khác — không còn gì để tắt thêm. OrbitControls chỉ còn là holder cho target.

## 3. Phát hiện ngoài phạm vi P13 (ghi lại, KHÔNG sửa trong vòng này)

### 3.1 Canonical seek/playback ×10 sai với timeline 1fps (phát hiện khi verify)

- Canonical `seek()`/`animate()` index frame bằng `Math.round(curT * 10)` — đúng cho timeline mẫu 10fps (101 frame, t bước 0.1) nhưng sai 10× với timeline L5c 1fps (5401 frame, t bước 1): `seek(414)` hiển thị nội dung t=4140s. Deploy không bị vì build script inject `applyFrameAt` (index `round(t)`).
- Hệ quả: canonical phát timeline full-match 1fps nhanh gấp 10 lần (nội dung) và seek sai 10×. Verify vòng này đã bù bằng `__demo.seek(t/10)` (hiển thị đúng frame t, tlabel xác nhận `t = 414.0s / 5400.0s` và `t = 490.0s / 5400.0s`).
- Đây là divergence canonical/deploy có sẵn, không phải do P13. Đề xuất: khi nào đồng bộ `applyFrameAt` (hoặc sửa hệ số ×10) thì làm một vòng riêng, vì đổi tốc độ phát là thay đổi hành vi. Ghi làm mục mở.

### 3.2 Sự cố môi trường trong lúc verify (không ảnh hưởng code)

- **Service/VM restart** giữa chừng: giết verify run 2 + cả 3 server local (8892/8893/8895). File canonical nguyên vẹn (md5 kiểm lại khớp). Server 8892 đã khởi động lại (PID 1743), 8895 v3pre không khởi lại (đã hết mục đích).
- **RAM thấp + nhiều agent chạy browser cùng lúc:** verify run 1 crash "Target crashed" (free ~157MB, 2 agent khác đang chạy browser); probe-load3 trước đó load OK khi free ~1,6GB.
- **Lỗi predicate readiness:** script verify ban đầu chờ status chứa 'Nhấn Phát', nhưng canonical đặt status 'Lỗi clip: …' khi 2 anim 404 (xem §2.4) dù trang đã ready — đã sửa thành chờ `window.__demo.ready`.
- **CDP `Page.captureScreenshot(fromSurface:false)` treo dưới SwiftShader:** timeout 60s, promise treo làm kẹt luôn các lệnh CDP sau (run 5 kẹt >10 phút sau shot đầu). Đã bỏ CDP, dùng `page.screenshot` thường + timeout 180s + retry 1 lần — 9/10 shot sau đó về attempt 1.
- **Browser chết giữa chừng 1 lần** (run 6, sau shot tv-t490): renderer crash, mobile block không mở được page. Script resumable (bỏ qua shot đã có) nên run 7 chạy tiếp và hoàn tất.
- **Vi phạm `pkill -f` (đã báo parent qua steer):** đã dùng `pkill -f probe-prep13.cjs` + `pkill -f probe-load.cjs` — giết luôn shell của chính lệnh đó (SIGTERM). Kiểm tra thiệt hại: shell hiện tại còn sống; server 8892/8893/8895 khi đó đều còn chạy, trả 200; không mất file; 2 log probe đầy đủ trên disk. Từ đó chỉ kill đúng PID. (Ghi lại ở đây theo yêu cầu steer.)

## 4. Verify §4 — kết quả 3 test trên canonical

Serve: viewer-3d port 8892. URL: `demo-timeline.html?timeline=mu-ars-full-seed8-l5c.json&lite=1`. Script: `verify-p13-canonical.cjs` (runs 1–7, resumable), `lock-test2.cjs`, `lock-control.cjs`; phân tích: `analyze-p13.py`. **0 pageerror** ở mọi run hoàn tất. Vị trí bóng L5c đo từ JSON: t=414 (6:54) ball (-2.62, 0.11, 1.6) gần vòng tròn giữa; t=490 (8:10) ball (55, 0.11, 0) khu vực cầu môn Arsenal. Event xác nhận: t=414 "dribble-only decision, attack=58m (ARS_10_Saka — dribble)"; t=489.4 "through ball to Bruno Fernandes p=0.74 dist=59m lead=(108,34) expectation=0.74 outcome=success (MU_6_Baleba — pass)".

### (a) Test khóa — PASS (chứng minh 3 lớp)

- Lớp 1 — overhead (không lerp, camera/target cố định): cặp before/after drag cùng session, **pixdiff 0/921600 = 0.000%** — kéo chuột không đổi 1 pixel nào.
- Lớp 2 — TV, cặp drag vs cặp control không-drag: drag **18.264%**, control không-drag **19.254%** — cặp không kéo còn khác nhau NHIỀU HƠN cặp có kéo. Kéo đóng góp 0; toàn bộ chênh lệch là lerp creep (target TV vẫn hội tụ từng frame, renderer SwiftShader ~1fps nên giữa 2 ảnh cách nhau vài giây target đã dịch chuyển).
- Lớp 3 — mắt thấy: cặp TV before/after cùng góc nhìn, cùng cao độ, cùng FOV, chỉ dịch ngang vài px (lerp); không có xoay/lật/nghiêng nào — kéo-xoay sẽ đổi hẳn phối cảnh (đường biên, khán đài nghiêng). Nút "Truyền hình" vẫn active sau kéo (state log `tv:true`).
- Lưu ý trung thực: pixdiff cross-session đầu tiên (tv-desktop run 5 vs lock-after run 7) là **46.35%** — con số này đo chênh lệch lịch sử lerp giữa 2 session khác nhau, KHÔNG phải hiệu ứng kéo; đã thay bằng test cùng session + control ở trên. Đừng dùng 46.35% làm bằng chứng khóa.

### (b) Test close-up 2 thời điểm — PASS desktop, mobile theo §6

- Desktop t=414: marker cyan n=962, centroid **(0.500, 0.343)** — cx đúng 0.500. t=490: n=759, centroid **(0.500, 0.346)** — cx đúng 0.500. (cy ~0.34 vì marker nằm 2,2m trên bóng; bóng ở đúng tâm khung.)
- Mắt thấy desktop: t=414 Saka lớn ở giữa khung, bóng trắng + vòng đỏ ngay dưới chân, marker cyan + quầng sáng phía trên, nhãn "Saka / Dẫn bóng / ACT: đang dẫn bóng". t=490 camera đã theo bóng tới khu cầu môn — lưới khung thành chiếm nửa trái khung, Raya + Fernandes quanh bóng, bóng vẫn đúng tâm khung, marker cyan phía trên. Nút "Cận cảnh" active cả 2.
- Mobile 844×390: tracking đúng (closeup-mobile: bóng + marker thấy được ở giữa dải hiển thị; closeup-t490-mobile: lưới khung thành lọt khung, camera đã tới khu cầu môn) nhưng bóng nằm sát mép dưới dải hiển thị, nửa dưới bị thanh điều khiển che; marker nhỏ, một phần bị hộp disclaimer che (strict-cyan = 0 px vì marker bị hộp semi-transparent làm tối + kích thước nhỏ — đã kiểm chứng bằng crop phóng to: marker cyan có thật, thấy rõ trong crop). Đây là vấn đề layout §6, không phải lỗi tracking P13.

### (c) Test pan-follow TV — PASS (với caveat hội tụ lerp)

- Mắt thấy: TV t=414 vòng tròn giữa ở giữa khung, Saka + bóng ở tâm; TV t=490 camera đã pan sang phải rõ rệt — khung thành Arsenal lọt vào khung phải, vòng tròn giữa dạt sang trái khung, các cầu thủ/hàng thủ Arsenal hiện ra phía phải. **Khung thành Arsenal đã lọt vào khung phải — đúng tiêu chí handover §4(c).**
- Caveat đo lường: marker ở t=490 đo được (0.978, 0.131), n=454 — bóng ở mép phải khung, gần như chạm mép. Nguyên nhân: lerp TV 0.08/frame hội tụ về clamp(ball.x,±35)=35, nhưng renderer SwiftShader ~1fps nên sau 4s chờ chỉ được ~4–8 frame → target mới ~15–20, chưa tới 35. Trên thiết bị thật 60fps, 4s = 240 frame → hội tụ hoàn toàn trong <1s, bóng sẽ nằm gọn trong khung phải. Cơ chế đúng; con số mép khung là artifact headless, không phải lỗi logic.

### Overhead (bổ sung, mắt thấy)

- Desktop: toàn sân từ trên cao, cả 2 khung thành lọt khung, Saka + bóng + marker ở đúng vòng tròn giữa (centroid 0.479, 0.521). Nút "Trên cao" active.
- Mobile: dải sân hiển thị nhưng bóng bị che sau thanh điều khiển (tâm canvas rơi đúng thanh) — §6. Centroid cyan (0.929, 0.464) ở mobile overhead là false positive (không phải marker bóng — bóng đã bị che); không dùng làm bằng chứng vị trí.

## 5. Mục mở §6 — mobile landscape 844×390 (KHÔNG phải lỗi P13, KHÔNG sửa vòng này)

- Đã tái hiện đúng như handover: vùng 3D chỉ ~180px cao (header + hộp disclaimer/clip-error + thanh điều khiển + dòng sự kiện + strip Squad chiếm phần còn lại); tâm canvas rơi đúng vị trí thanh điều khiển phủ lên.
- Hậu quả thấy bằng mắt: TV mobile bóng bị che sau thanh (chỉ thấy phần sân trên); close-up mobile bóng nửa dưới bị che, marker ló ra trên mép thanh; overhead mobile bóng bị che hoàn toàn sau thanh.
- Đề xuất cho viewer loop/canonical sau (theo handover): khi xoay ngang mobile, thu gọn panel trên (header/disclaimer/Squad) hoặc cho canvas 3D co theo vùng nhìn thấy được thay vì full-window; hoặc dời tâm canvas lên khỏi vùng bị che. Cần quyết riêng — không tự sửa trong vòng P13.

## 6. Mục mở khác

- **Q3 pan-theo-bóng vs fixed-wide:** vẫn chờ ba quyết. Sync giữ nguyên pan-follow; khi ba quyết thì đổi cả hai bên (deploy + canonical) cùng lúc.
- **app.js:** vẫn free view + 4 mode (broadcast/follow/side/close + spin/autoRotate) — khóa app.js cần quyết định riêng, không ép P13 vào (§2.5).
- **Seek/playback ×10 vs timeline 1fps:** canonical phát timeline L5c nhanh gấp 10 lần nội dung, seek sai 10× (§3.1) — vòng riêng.
- **2 file anim thiếu** (`sk.throw_in.anim`, `sk.strike_forward_jog.anim` 404 trong `models/anim/`) — pre-existing, trang chạy bằng clip fallback; hộp "Lỗi clip" hiện góc trên-trái mọi ảnh.
- **Nhãn 3D cắt mép có sẵn** (không phải P13): "Fernandes"/"Calafiori" ở mép phải TV t=490; "Tzolis" cắt mép trên close-up t=414. Ghi nhận, không sửa vòng này.
- **Lerp TV hội tụ theo frame, không theo thời gian:** dưới renderer chậm (~1fps) cần nhiều giây mới hội tụ; trên thiết bị thật 60fps thì <1s. Nếu muốn hội tụ theo thời gian thực (độc lập fps), đổi lerp sang hệ số theo dt — quyết riêng, không đổi trong vòng P13.

## 7. File ảnh bằng chứng (16 ảnh, `cycles/cycle-camera-lock-2026-11-07/checks/`)

Bộ 10 ảnh §4 (đã tự mở từng ảnh bằng mắt):

- `p13c-tv-desktop.png` — TV t=414 desktop (Saka + bóng tâm khung)
- `p13c-overhead-desktop.png` — Trên cao t=414 desktop (toàn sân, bóng vòng tròn giữa)
- `p13c-closeup-desktop.png` — Cận cảnh t=414 desktop (Saka + bóng đúng tâm)
- `p13c-closeup-t490-desktop.png` — Cận cảnh t=490 desktop (bóng đúng tâm trước khung thành)
- `p13c-tv-t490-desktop.png` — TV t=490 desktop (đã pan phải, khung thành Arsenal khung phải, bóng mép phải)
- `p13c-lock-after-desktop.png` — TV t=414 sau kéo (cross-session, chỉ dùng kèm control)
- `p13c-tv-mobile.png` — TV t=414 mobile (bóng bị che sau thanh điều khiển — §6)
- `p13c-overhead-mobile.png` — Trên cao t=414 mobile (bóng bị che — §6)
- `p13c-closeup-mobile.png` — Cận cảnh t=414 mobile (bóng nửa bị che, marker ló ra — §6)
- `p13c-closeup-t490-mobile.png` — Cận cảnh t=490 mobile (lưới khung thành lọt khung, bóng bị che — §6)

Test khóa bổ sung (cùng session + control):

- `p13c-lock-ov-before.png` / `p13c-lock-ov-after.png` — overhead trước/sau kéo, diff 0.000%
- `p13c-lock-tv-before.png` / `p13c-lock-tv-after.png` — TV trước/sau kéo, diff 18.264%
- `p13c-ctrl-tv-before.png` / `p13c-ctrl-tv-after.png` — TV không kéo (control), diff 19.254%

Số đo: `checks/verify-p13-canonical.json` (state từng bước: tlabel, event, camviews, ready, t). Log: `verify-run*.log`, `lock-test2.log`, `lock-control.log`. Script: `verify-p13-canonical.cjs`, `lock-test2.cjs`, `lock-control.cjs`, `analyze-p13.py`.
