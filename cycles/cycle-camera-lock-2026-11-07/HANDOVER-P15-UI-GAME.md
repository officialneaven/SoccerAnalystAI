# Handover P15 — viewer easing + turn-rate (deploy-side patch)

- Ngày: 2026-11-07 (~16:00–17:30 +07). Quyết định: "P15 + L8 trước, L6 sau, L7 sau L6" (ba chốt "Con quyết đi" 2026-11-07 16:00, sau khi chê trên máy thật là cầu thủ di chuyển kì cục, trượt băng / xoay tức thì).
- Phạm vi: **chỉ deploy** (`cloudflare-viewer/build-deploy-seed8.py` → `public/demo-timeline.js`). **KHÔNG** đụng engine / timeline / canonical viewer-3d trực tiếp. Timeline, sự kiện, điểm số không đổi.
- Live: https://soccer-sim-viewer.dannytran-onthego.workers.dev — Version ID `52095551-8bd6-4083-8427-79a4fe5596f6`, `demo-timeline.js` md5 `f1f91b6d192150b4e00f02265c255121` (khớp local, đã curl-verify: index 200, js 200, 50.314 bytes, 8× marker `P15`).

## 1. Patch gì (file + marker)

File duy nhất sửa: `~/workspace/SoccerAnalystAI/cloudflare-viewer/build-deploy-seed8.py` (thêm header P15 + 1 sửa trong P14-applyFrame + 1 block P15 mới sau P14-lerp). Trong `public/demo-timeline.js` đã build:

| # | Nội dung | Marker / vị trí |
|---|----------|-----------------|
| P15-helpers | `P15_TURN_DEG_S`, `p15LastT`, `p15Hermite()` — chèn trước `function applyFrameAt(t){` | `const P15_TURN_DEG_S = 360;` |
| P15-maps | Map snapshot kề trước/sau (`mPrev` = frame i0−1, `mNext` = frame i0+2) trong vòng lerp | trong `applyFrameAt` |
| P15-ease | Thay lerp tuyến tính bằng Hermite (xem §2) | `ex = p15Hermite(...)` |
| P15-turnrate | Xoay facing dần về target, chạy mỗi lần `applyFrameAt` (kể cả frac = 0) | block sau lerp, trước comment P14 paused-scrub |
| P15-demo | Diagnostic `__demo.getInterpAt(t)` — render đúng t, trả vị trí nội suy + facing hiển thị; không thêm phần tử visual | trong `window.__demo` |
| P14-applyFrame (sửa 1 dòng) | Facing không set trực tiếp nữa: `p.targetRotY = ...`, snap chỉ ở frame đầu (`p.targetRotY === undefined`) | trong `applyFrame` |

Trạng thái skip khi build (không đổi so với trước P15 — 5 skip, ghi rõ theo yêu cầu):
`SKIP P14-outcome-guard`, `SKIP P13-controls`, `SKIP P13-animate`, `SKIP P13-buttons`, `SKIP P13-detail` — cả 5 đã có trong canonical sau sync P13 (canonical `demo-timeline.js` md5 `7bfea28d…`, khớp báo cáo `SYNC-UI-GAME-P13.md`). **P15 KHÔNG bị skip** — canonical chưa có P15, patch áp dụng đầy đủ (không nhân đôi, không phá patch cũ).

## 2. Công thức easing (Catmull-Rom / Hermite, suy từ snapshot)

Trong khoảng [i0, i0+1], u = frac ∈ (0,1). Vận tốc đầu mút = hiệu trung tâm của vị trí snapshot (không bịa số ngoài snapshot):

- m0 = (x[i0+1] − x[i0−1]) / 2, m1 = (x[i0+2] − x[i0]) / 2 (m/s, vì snapshot cách nhau 1s); ở biên dùng một phía (m0 = dx hoặc m1 = dx).
- x(u) = (2u³−3u²+1)·x0 + (u³−2u²+u)·m0 + (−2u³+3u²)·x1 + (u³−u²)·m1 — áp riêng cho x và z (hàm `p15Hermite`).
- Hệ quả tự động: tốc độ đều → m0 = m1 = độ dời → **đúng bằng tuyến tính**; tăng tốc → ease-out khỏi điểm dừng; giảm tốc → ease-in tới điểm đến.
- Guard teleport: nếu `max(spd, dPrev, dNext) > 12` m/s thì lerp tuyến tính như cũ (không cầu thủ nào chạy > 12 m/s; nhảy lớn hơn là teleport/reset trong timeline — vd. 60,62 m/s ở t=1677 — spline qua đó vọt hàng mét). `dPrev` = |i0 − (i0−1)|, `dNext` = |(i0+2) − (i0+1)| — **cả hai đều là khoảng 1s kề**.
  - ⚠️ Bug đã bắt + sửa trong lúc verify: bản đầu `dNext` viết nhầm `|nn − fp|` (khoảng 2s) → guard kích hoạt sai ở Amad t=194.5 / Saka t=461.5 (trả tuyến tính). Đã sửa thành `|nn − q|`, rebuild (md5 mới `f1f91b…`), re-verify 6/6 PASS. Backup bản lỗi: `cloudflare-viewer/checks/build-deploy-seed8.py.pre-p15-dnext-fix-bak`.
- **Bóng giữ tuyến tính (cố ý, không phải quên):** vận tốc bóng đổi là do sút/chạm (kick), không phải tăng tốc mượt — bóng bị sút thì giảm tốc dần, Hermite qua cú sút sẽ ease NGƯỢC (chậm đầu, nhanh cuối). Easing bóng chờ vật lý bay bóng, không làm bằng hack hiển thị.

## 3. Hằng số turn-rate

- `P15_TURN_DEG_S = 360` — **PROVISIONAL** (không có nguồn đo): xoay 180° mất 0,5s, cắt 90° mất 0,25s — nằm trong khoảng cầu thủ cần để trụ chân và xoay người. Tune theo video thật nếu thấy chậm/nhanh.
- Cơ chế: `applyFrame` chỉ đặt target (`p.targetRotY` từ `facing_deg`, fallback `heading_deg`); `applyFrameAt` xoay `rotation.y` về target theo cung ngắn nhất, mỗi lần tối đa `360° × dtSim` (dtSim = thời gian sim từ lần gọi trước; nhảy > 0,5s do seek/scrub → snap, không xoay qua frame cũ).

## 4. Kết quả verify (local, Playwright 1 browser, serve 8893/8894)

BEFORE = JS live pre-P15 (md5 `5dff07d9…`, byte-identical với build pre-P15); AFTER = build P15. Probe số bằng `__demo.getInterpAt(t)` (paused), kỳ vọng tính độc lập từ timeline JSON trong Node.

**Easing — 6/6 PASS** (sai số ≤ 0,001 m so với Hermite kỳ vọng):

| Case | t | Kỳ vọng | Kết quả | Lệch khỏi tuyến tính |
|---|---|---|---|---|
| Amad (dừng rồi bứt) | 193.5 | Hermite (34.086, 22.410) | khớp 0,000 m | 1,031 m |
| Saka (dừng rồi bứt) | 460.5 | Hermite (−31.914, 26.319) | khớp 0,001 m | 0,998 m |
| Amad | 194.5 | Hermite (29.567, 22.774) | khớp 0,000 m | 0,391 m |
| Saka | 461.5 | Hermite (−26.563, 24.538) | khớp 0,000 m | 0,206 m |
| Baleba (teleport 60 m/s) | 1677.5 | **Tuyến tính** (16.810, 15.920) | khớp 0,000 m (guard chạy) | — |
| Mainoo dẫn bóng | 15.5 | Hermite (17.283, 8.232) | khớp 0,001 m | 0,080 m |

Bóng t=4200.6: (−27.408, 0.746) = tuyến tính đúng 0,000 m (giữ nguyên theo thiết kế).

**Turn-rate — Yoro xoạc t=4200 (facing −98,56° → −0,51°, tức rotY 188,56° → 90,51°):**

| t | rotY hiển thị | Kỳ vọng |
|---|---|---|
| 4200.4 | 188,6° | target 188,56° (snap baseline) |
| 4200.5 | 152,6° | 188,56 − 36° |
| 4200.6 | 116,6° | −36° tiếp |
| 4200.7 | 90,5° | target 90,51° (hoàn tất) |

Trước patch: snap tức thì sang 90,51° ngay ở 4200.5. Sau patch: xoay dần 36°/0,1s, xong sau ~0,27s.

**Ảnh (đã tự mở xem 6 ảnh):** `cloudflare-viewer/checks/p15-{before,after}-{tv-194,closeup-4200}-{desktop,mobile}.png` (+ `p15-after-closeup-4200-mobile.png`).
Nhận xét bằng mắt:
- Desktop TV t=194.5 trước/sau: render bình thường, không vỡ; lệch vị trí Amad 0,39 m ở góc TV chỉ ~4 px nên mắt thường không phân biệt được — bằng chứng là số đo, ảnh chỉ chứng minh không regression. (Khung hình TV trước/sau lệch nhau một chút do pan-follow P13 hội tụ khác nhau theo thời gian load trang — không phải P15.)
- Desktop closeup t=4200.6: Yoro xoạc + bóng + Havertz + de Ligt cùng vị trí; thân Yoro sau patch xoay lệch ~26° so với trước (đúng turn-rate: 116,6° vs snap 90,5°) — nhìn được bằng mắt.
- Mobile 844×390 TV trước/sau: layout/HUD/squad đầy đủ, không vỡ mới; lỗi cũ vẫn còn y hệt cả hai bên — vùng 3D chỉ ~180 px cao, thanh điều khiển che nhãn cầu thủ (mục mở từ P13, không thuộc P15).
- Script verify: `verify-p15.cjs` (chạy chính), `verify-p15-recheck.cjs` (6 case + turn-rate sau fix), `verify-p15-retake.cjs` (chụp lại 2 ảnh AFTER tv-194 bằng build đã fix), `verify-p15-followup.cjs` (đã thay bằng recheck — không dùng nữa).

## 5. Nhờ UI Game sync vào viewer-3d canonical

Nhờ sync P15 vào canonical theo mẫu P13 (`SYNC-UI-GAME-P13.md`): 2 phần trong `demo-timeline.js` — (a) easing: `p15Hermite` + `mPrev`/`mNext` + thay dòng `position.set` trong `applyFrameAt` (canonical CHƯA có `applyFrameAt` — đây là hàm deploy-only của P2; cần quyết: sync cả P2-lerp + P15, hay giữ easing chỉ ở deploy); (b) turn-rate: `P15_TURN_DEG_S` + `p.targetRotY` trong `applyFrame` + block xoay trong `applyFrameAt` (phần này sync được độc lập nếu canonical đã có cơ chế tương đương). `__demo.getInterpAt` nên sync kèm để QC sau dùng chung. Sau sync, build script cần `replace_once_or_skip` cho P15 như đã làm với P13 (marker: `P15_TURN_DEG_S = 360`).

## 6. Không làm / còn mở

- KHÔNG sửa engine/timeline/canonical; KHÔNG sửa §3 hay L5c; KHÔNG tuyên bố Done/green_bug_free (cần ba xem trên máy thật + QC độc lập sau).
- Hai mục mở từ sync P13 (ghi nhận, KHÔNG sửa — ngoài phạm vi P15): (1) `app.js` không sync P13 do cấu trúc 4 mode khác hẳn; (2) seek/playback ×10 sai với timeline 1fps.
- Mục mở P15: bóng vẫn tuyến tính (chờ vật lý bay bóng); `P15_TURN_DEG_S = 360` là PROVISIONAL, tune theo video thật nếu cần; label crowding (Havertz/Yoro chồng nhau ở closeup, Amad/Calafiori ở rìa TV) là lỗi cũ, không phải P15.
- Máy verify: 2 CPU / 7,7 GB RAM — chỉ 1 browser Playwright tại một thời điểm; CDP screenshot thỉnh thoảng timeout 60s rồi fallback sang screenshot thường (~76s/ảnh). Serve local đã kill (8893/8894 down) sau khi xong.
