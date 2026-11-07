# Yêu cầu bên engine gửi các chat khác — để bổ sung cho đủ (ba lệnh 2026-11-07 12:03)

Ghi ngày: 2026-11-07. Bên engine (chat Hệ thống) cần các chat dưới đây bổ sung. Phần nào cần ba quyết thì ghi rõ, không nhờ chat khác quyết thay ba.

## 1. Chat Chiến thuật (7705ec46-f638-49da-aee0-74a379ea87ab)

Ba đã lệnh ở chat đó lúc 12:02: "Bổ sung hết các file .md 100 đầu thông tin của bên engine yêu cầu". Dưới đây là danh sách cụ thể bên engine cần (theo bản spec carrier 747 dòng đã về + danh sách carrier-100 đang viết):

- **R-T1 — file .md cho 100 đầu mục carrier:** mỗi đầu mục cần trigger, nhiệm vụ của vai trò, conditions (đúng format ba chốt 2026-11-05: Vai trò / Nhiệm vụ ☐ / Conditions / Trạng thái). Ưu tiên các mục bên engine đánh PROVISIONAL trong `CARRIER-100.md` (bản nháp sắp xong; danh sách mục PROVISIONAL sẽ gửi tiếp sau khi nháp xong).
- **R-T2 — số liệu §7 BLANK trong spec carrier** (`modern-football/off-ball-movement-around-carrier-spec.md` §7): mọi cự ly (m), tốc độ (m/s), ngưỡng trigger chính xác, số người tối thiểu cho từng cơ chế (trừ D5 = 3 CB đã chốt). Với mỗi số: nếu dossier/transcript có bằng chứng thì đưa số + nguồn; nếu không có thì ghi rõ "không có bằng chứng — cần đo" + cần đo từ trận/clip nào (không bịa số).
- **R-T3 — cơ chế bằng chứng mỏng (§3 spec):** T4/T5/T6 (0 ca dương trong City–Liverpool), CA-1, LB-3, LB-4, LB-5, file 117 — cần dossier/transcript bổ sung, hoặc xác nhận rõ "không có bằng chứng" để engine ghi là hành vi giả định khi sinh ra chúng.
- **R-T4 — dossier còn lại trong queue 111:** ưu tiên các dossier về chuyển động không bóng quanh carrier (third-man, overload, switch-play, decoy, rest defence) trong intake tiếp theo.
- **KHÔNG nhờ chiến thuật:** 5 câu hỏi §8 trong spec (clip liên tục tìm trigger? T5/T6 dạng giả định? ngưỡng 5m file 34? thứ tự ưu tiên §5.4? cửa sổ transition 5s hay 10s?) — đó là câu hỏi chuyển ba, sẽ đưa ba quyết cùng bản 100 đầu mục.

## 2. Chat UI Game (1feb763c-9328-4077-af58-ecb59946ed05) — chủ viewer-3d canonical

- **R-U1 — sync patch deploy vào canonical:** P12 (bóng to + vòng + marker cyan, đã deploy 2026-11-07 version 27856eb5) và P13 (khóa 3 view TV Broadcast / Overhead / Close-up, đang làm) — handover note từng patch sẽ gửi kèm để sync vào `viewer-3d` (không để bản deploy và canonical lệch nhau).
- **R-U2 — review phía viewer của pose v1:** embedded 16 clip trong player.glb + file anims-only GLB (extract Dribble/Tackle ~0,2MB) + crossfade + sprint bằng timeScale — xác nhận có khớp kiến trúc viewer (app.js/demo-timeline.js) và giới hạn Cloudflare 25MB không; báo conflict (nếu có) với các version trong vòng 24h của chat UI Game.
- **R-U3 — khóa view thay free view:** xác nhận bộ 3 view (TV Broadcast / Overhead / Close-up) trong canonical; riêng hành vi broadcast pan-theo-bóng là lựa chọn deploy-side, ba có thể veto về fixed-wide.

## 3. Chat UI/UX học (029b473c-f471-4fa1-9659-9493b522a128)

- Hiện không có yêu cầu cụ thể. Bộ chuẩn UI/UX thống nhất còn 5 xung đột Chặn chờ ba/Architect chốt — khi nào chốt xong, bên engine sẽ áp các rule liên quan viewer (nút view, marker, label) theo bộ chuẩn đó.

## 4. Chat chính (Main)

- Không có yêu cầu mới. Các quyết đang chờ ba trực tiếp ở chat này: L5c §2 (a/b/c), 5 câu hỏi §8 spec carrier, GK dive đã quyết hoãn (12:01).
