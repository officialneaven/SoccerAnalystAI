# CYCLE cycle-viewer-dark-2026-10-31 — Viewer v3 đổi hẳn sang dark, bỏ light + fix space trắng

- Trạng thái: ☐ Not done (vòng 1 builder + tự kiểm xong, chưa LAP-10X, chưa QC đủ 10 vòng, chưa green_bug_free)
- Instruction đã đọc: mirror local `~/workspace/instruction/` — AGENTS.md 2026-10-16, framework CHU-TRINH-XAY-DUNG.md 2026-10-07, FEAgent skills KY-NANG-DESIGN-TOKENS (BT-TK-05 dark = ghi đè token, không CSS riêng từng component), KY-NANG-ASYNC-STATES (skeleton khớp geometry), FFCLS-LAYOUT-SYSTEM.
- Chưa đối chiếu Drive `.instruction` trong vòng này — nếu Drive mâu thuẫn với mirror thì báo ba, không tự chọn. Đây là gap mở, ghi rõ để không tự nhận đủ hai nguồn.
- Owner triển khai: Minh Triết (builder). Reviewer độc lập: QC subagent riêng (không phải builder tự ký).
- Phạm vi: chỉ UI viewer v3 (3 file). Ngoài phạm vi: engine (không sửa, không chạy lại), số liệu (không đổi), StatsHub hex đo thật (chưa có, không bịa).

## Phân rã C12 (Ai / Cái gì / Dữ liệu / Luật / Xong / Không làm)
- Ai: Danny xem trên điện thoại + desktop, cần thấy sân ngay, không trắng.
- Cái gì: (1) theme tối toàn viewer, bỏ light; (2) event log không kéo dài hàng, maps nằm sát dưới engine.
- Dữ liệu: engine-window MU-ARS seed 42 (premium/capsule) và SoccerTrack 117093 thật (statshub). Không mock, thiếu = BLANK.
- Luật: dark = mapping token (BT-TK-05), không CSS `.dark .card` riêng; skeleton khớp geometry nội dung thật (BT-AS-05); số liệu không đổi; cổng deploy/public vẫn cần ba bấm (không áp dụng ở đây, file local).
- Xong khi: body/panel nền tối, chữ sáng, rail cao bằng panel sân (đo được), maps cách engine 14px, event-list cuộn trong, 50 event premium / 8 event statshub đủ, 22 cầu thủ đủ, 0 pageerror, skeleton 22 chấm.
- Không làm: không đo lại StatsHub DOM/CSS bằng cách cũ đã thất bại; không đổi bố cục mockup; không sửa engine; không claim green_bug_free.

## Ma trận REQ → TASK → implementation → TEST → evidence → gate
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-01 Đổi hẳn sang dark, bỏ light | TASK-01 Bỏ light override, dùng tokens.json | viewer-tokens/tokens.json + viewer_tokens.py; 3 builder dùng DARK_CSS thay light override; light cũ archive tại archive/light-2026-10-31/ | TEST-01 Playwright: body bg, panel bg, text colour | QA report.json + screenshot | ☐ Not done (chờ QC độc lập) |
| REQ-02 Fix space trắng dưới sân | TASK-02 Cap chiều cao rail bằng chiều cao panel sân | separate_event_rail.py RAIL_CSS: rail max-height 572px (1440/1700, đo intrinsic engine 571px), 458px (1100, đo 457px), 220px khi xếp dọc | TEST-02 Playwright: railH, engineH, mapsTop - engineBottom ≈ 14px, event-list scrollHeight > clientHeight | QA report.json + screenshot | ☐ Not done (chờ QC độc lập) |
| REQ-03 Giữ skeleton-first + fallback 2D | TASK-03 Không đụng script premium v2 ngoài CSS status/label tối | matchviewer_v3_premium_script.js giữ nguyên logic; extra_css #glb-status và .plabel3d đổi sang var() tối | TEST-03 Playwright ?no3d=1 fallback, desktop + mobile | QA report.json | ☐ Not done (chờ QC độc lập) |
| REQ-04 Không đổi dữ liệu | TASK-04 Rebuild chỉ đổi theme/layout, không đổi DATA | builders không đổi DATA, chỉ đổi head/CSS | TEST-04 Đếm events/squad/maps như cũ | QA report.json | ☐ Not done (chờ QC độc lập) |

## Bằng chứng vòng 1 (builder tự kiểm, KHÔNG phải QC)
- Playwright builder tự kiểm, file matchviewer-dark-shots/: desktop 1440 bodyBg rgb(12,17,24) panel rgb(18,26,36) text rgb(232,238,244), engineH 572 railH 572 mapsGap 9, listScroll 3566 > client 502, events 50 squad 22 skeleton 22, lightBgPresent false, 0 pageerror.
- 1100px: engineH 458 railH 458 mapsGap 9, events 50 squad 22, 0 pageerror.
- Mobile 390: body dark, engineH 633 railH 220 (xếp dọc, cap 220), events 50 squad 22, 0 pageerror.
- Statshub dark: engineH 572 railH 572 mapsGap 9, events 8 squad 22, dark, 0 pageerror.
- Ảnh: your_files/matchviewer-dark-shots/01-dark-desktop.png (maps Spatial intelligence nằm sát dưới transport, không còn khoảng trắng).
- QC độc lập: ĐÃ VỀ 2026-10-31 18:43, PASS 5/5 cho 5 mục đã giao (không phải green_bug_free toàn cycle):
  1. Dark thật: body rgb(12,17,24), panel/rail rgb(18,26,36), chữ rgb(232,238,244), grep f2f4f1 = 0.
  2. Rail không kéo hàng (1440): engineH 572, railH 572, maps gap 9px, rail ngoài engine.
  3. Event-list cuộn trong: desktop scroll 3566 > client 502, mobile 2289 > 154, events 50/50, squad 22/22, skeleton 22 chấm đã ẩn sau tải.
  4. 0 pageerror desktop/mobile/fallback (?no3d=1, __premiumLoaded fallback, vẫn đủ event/squad).
  5. Dữ liệu không đổi: Manchester City/Haaland/Foden/SIMULATED/PPDA = 0 trong text hiển thị; chuỗi MCI 34 lần chỉ nằm trong blob base64 GLB/JSON, không phải tên bịa.
  Ghi chú QC (không tính FAIL): mobile maps gap 242px là do xếp chồng đúng thiết kế (engine 633 + rail 220 + gap), không phải lỗi kéo hàng; nhãn cầu thủ 3D ở góc broadcast vẫn chồng nhau (ví dụ Mazraoui/Tzolis) là vấn đề cũ từ bản premium trước, ngoài 5 mục QC, cần ba quyết có mở finding riêng hay không.
  Bằng chứng QC: your_files/qc-viewer-dark-20261031-shots/ (01-desktop-1440, 02-mobile-390, 03-fallback-1440 + JSON).
- LAP-10X: vòng 1/10. Các vòng 2-10 và audit theo vòng (audit_N → fixReport_N → audit_N+1) chưa làm — ghi rõ, không tự nhận đủ chuẩn.
- QC độc lập: subagent QC riêng được giao kiểm lại, chưa có kết quả tại thời điểm giao vòng 1.
