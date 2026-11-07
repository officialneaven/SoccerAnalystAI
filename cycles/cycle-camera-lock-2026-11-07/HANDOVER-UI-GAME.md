# HANDOVER — P13 Camera Lock (deploy-only) → sync vào viewer-3d canonical

- Ngày: 2026-11-07. Lệnh ba (12:02): "3D view ko cho free view nữa. Khoá view là tv broadcast, overhead, close up zoom from tv broadcast".
- **Deploy live: version `9ef521c8-e94e-4c6d-a200-8cabcd0a47ba`** (2026-11-07 ~07:12 +07), https://soccer-sim-viewer.dannytran-onthego.workers.dev — curl-verify: index `200`, `demo-timeline.js` live chứa marker `P13: camera locked` (1 lần), `index.html` live chứa `data-camview` ×3. Bản build `public/demo-timeline.js` md5 `ba127cebdca85b076679d931d33d282c`.
- Trận live không đổi: seed 8, engine L5b+§1, MU 2–2 Arsenal. Deploy chỉ đổi camera, không đổi timeline/engine.

## 1. Hành vi mới

- **Không còn free view.** OrbitControls vẫn tồn tại (giữ làm holder cho target) nhưng mọi input đều tắt: `controls.enabled = false`, `enableRotate = false`, `enableZoom = false`, `enablePan = false`, `enableDamping = false`. Kéo chuột / quẹt màn hình không xoay/zoom/pan được nữa.
- **3 nút view** trong thanh điều khiển, cạnh nút tốc độ (label "Góc xem:"):
  - `📺 Truyền hình` (`data-camview="tv"`, mặc định, class `active` lúc đầu)
  - `🛰 Trên cao` (`data-camview="overhead"`)
  - `🔍 Cận cảnh` (`data-camview="closeup"`)
- Bấm nút đổi view ngay; play/pause, tốc độ, scrub, nút nhảy tới bàn thắng giữ nguyên. Nút view đang chọn có class `active` (CSS `#ctrl button.active` sẵn có).

## 2. Định nghĩa 3 view (code trong `setCamView` / `applyCamView`, chạy mỗi frame trong `animate()` trước `controls.update()`)

| View | Camera | Target | FOV | Follow |
|---|---|---|---|---|
| TV Broadcast (mặc định) | (0, 25, 45) cố định | (camTargetX, 0, 0), camTargetX lerp 0.08/frame về clamp(ball.x, −35, 35) | 40 | pan theo bóng |
| Overhead | (0, 65, 0.5) | (0, 0, 0) | 60 | không |
| Close-up | (clamp(ball.x, −50, 50), 10, clamp(ball.z + 14, −42, 42)) | (ball.x, max(0, ball.y), ball.z) | 40 | bám bóng từng frame |

Chi tiết kỹ thuật cần giữ khi sync:
- `applyCamView()` đọc `ballGroup.position` (vị trí bóng đã nội suy trong `applyFrameAt`); guard `if (!timeline || !ballGroup) return;`.
- **TV pan là lựa chọn deploy-side, ba có thể veto:** camera đứng yên ở (0,25,45), chỉ target.x bám bóng. Đo trước đó: bóng ở x=55 ra ngoài khung desktop khi target=0; với target clamp ±35, bóng ở 55 lệch trục ~12° (nửa góc ngang ~33°) — vẫn trong khung. Nếu ba muốn wide cố định không pan, bỏ đoạn lerp và để target (0,0,0) — nhưng khi đó bóng ở 2 đầu sân sẽ mất khỏi khung.
- **Overhead z=0.5** (không phải 0.0) để tránh suy biến lookAt khi camera thẳng đứng trên target (up vector song song hướng nhìn). **FOV 60** (không phải ~55) để phủ đủ chiều rộng sân 68m: nửa cao 65×tan(30°) = 37,5m.
- **Close-up clamp camera z ±42** để camera khỏi chui vào khán đài khi bóng sát biên dọc; bóng vẫn ở giữa khung vì target = bóng.
- `controls.update()` trong `animate()` vẫn chạy sau `applyCamView()` — nó giữ nguyên vị trí camera đã set (offset suy từ vị trí hiện tại trừ target, delta = 0) và chỉ lookAt target. Đừng xóa dòng này khi sync.

## 3. File thay đổi (deploy)

- `cloudflare-viewer/build-deploy-seed8.py`: +P13 (JS: P13-controls, P13-animate; HTML: P13-buttons, P13-detail; docstring). Backup trước P13: `build-deploy-seed8.py.pre-p13-bak`.
- Không đổi: `viewer-3d/*`, timeline, engine.

## 4. Verify (local serve 8893, Playwright `--disable-gpu`, `?lite=1`, 2026-11-07 — con tự mở 10 ảnh xem)

| Ảnh | Kết quả |
|---|---|
| `p13-tv-desktop.png` (1280×720, t=6:54) | TV đúng góc (0,25,45); Saka cầm bóng giữa vòng tròn, bóng + vòng + marker cyan thấy rõ; 3 nút Góc xem hiện trong thanh điều khiển |
| `p13-lock-after-desktop.png` (sau khi kéo chuột trên sân) | **TEST KHÓA PASS** — góc camera y hệt ảnh trước kéo (khán đài, vạch sân, vị trí cầu thủ trùng khớp; chỉ animation idle nhích nhẹ). Kéo chuột không xoay được view |
| `p13-overhead-desktop.png` (t=6:54) | Toàn sân trong khung, 2 khung thành 2 đầu đều thấy, bóng ở vòng tròn giữa |
| `p13-closeup-desktop.png` (t=6:54) | **TEST CLOSE-UP PASS (1/2)** — bóng ở chính giữa khung, Saka + bóng + vòng trắng lớn rõ |
| `p13-closeup-t490-desktop.png` (t=8:10, bóng ở khu vực cầu môn Arsenal) | **TEST CLOSE-UP PASS (2/2)** — bóng vẫn ở giữa khung dù bóng đã di chuyển tới lead=(108,34); camera bám tới tận cầu môn (lưới + Fernandes + Raya trong khung) |
| `p13-tv-t490-desktop.png` (t=8:10) | **PAN-FOLLOW PASS** — camera đã pan sang phải: khung thành Arsenal lọt vào khung phải (ở t=6:54 không thấy); vạch đường chuyền đứt đoạn kéo dài sang phải |
| `p13-tv-mobile.png` (844×390) | TV mobile đúng góc; Saka + bóng thấy được ở mép phải |
| `p13-overhead-mobile.png` (844×390) | Toàn sân thấy được; nút "Trên cao" ở trạng thái active |
| `p13-closeup-mobile.png` (844×390, t=6:54) | Camera bám đúng (marker cyan ở giữa khung theo chiều ngang); bóng nhỏ, khó nhận rõ — xem §6 |
| `p13-closeup-t490-mobile.png` (844×390, t=8:10) | Camera đã bám bóng tới khu cầu môn (lưới + khán đài trong khung, đúng vị trí như bản desktop); bóng không nhận rõ trong viewport hẹp — xem §6 |

Ảnh ở `cloudflare-viewer/checks/p13-{tv,overhead,closeup}-{desktop,mobile}.png` (t=414), `p13-closeup-t490-{desktop,mobile}.png` (t=490), `p13-tv-t490-desktop.png`, `p13-lock-after-desktop.png`.

## 5. Lưu ý cho chat UI Game khi sync vào canonical

- Áp nguyên logic `setCamView`/`applyCamView` + 3 nút + tắt controls input; đừng mang theo số liệu deploy-side khác (P13 không đổi gì khác).
- Nếu canonical có sẵn zoom/pan bằng phím tắt hoặc nút khác, tắt hết cho nhất quán với lệnh ba.
- Sau sync, kiểm chứng lại bằng chính 3 test trên (6 ảnh + test khóa + test close-up).
- Q3 pan-vs-fixed-wide: sync nguyên trạng pan-follow, chờ ba quyết rồi đổi cả hai bên cùng lúc (xem §2).

## 6. Quan sát mobile landscape (KHÔNG phải lỗi P13 — layout có sẵn, ghi để viewer loop xử lý)

Ở 844×390, vùng 3D chỉ còn ~180px cao (header + thanh điều khiển + dòng sự kiện + nút nhảy bàn + strip Squad chiếm phần còn lại), và **tâm canvas rơi đúng vào vị trí thanh điều khiển phủ lên** — nên ở close-up mobile, bóng (đúng tâm canvas) nằm sát/ngay sau thanh điều khiển, chỉ marker cyan (cao 2.2m trên bóng) ló ra trên mép thanh. TV mobile vẫn thấy được bóng vì bóng không ở đúng tâm canvas. Đây là vấn đề layout/overlay có sẵn của trang, không phải lỗi tracking của P13 (tracking đã chứng minh đúng: cảnh di chuyển theo bóng tới cầu môn ở t=8:10, marker ở giữa khung). Đề xuất cho viewer loop (không làm trong P13): khi xoay ngang mobile, thu gọn panel trên hoặc cho canvas 3D co theo vùng nhìn thấy được thay vì full-window.

## 7. Trạng thái

- ☐ Not done (deliverable visual — cần ba xem trên máy thật mới chốt; chưa có `green_bug_free`).
- Mở: Q3 pan-vs-fixed-wide (chờ ba); layout mobile landscape §6 (cho viewer loop).
