# Timeline v1 — một file, cả 2D lẫn 3D đọc

File mẫu: `mu-bou-sample-buildup-10s.json` (101 frame, 10 Hz, 10 giây, 22 cầu thủ + bóng).

## Luật đồng bộ (đã chốt trước đó)
- Một nguồn sự thật duy nhất: cùng timeline, cùng tick, cùng tọa độ, cùng phase.
- 2D top-down và 3D góc camera chỉ là hai cách vẽ cùng một frame, không chạy hai bản sim riêng.
- Chuyển góc không nhảy thời gian.

## Tọa độ (khớp viewer-3d hiện tại)
- Đơn vị mét, đúng hệ sim của viewer: `x` = chiều dài sân (-55..55, sân 110m), `z` = chiều rộng (-34.5..34.5, sân 68.95m), `y = 0` là mặt sân.
- 2D map: vẽ thẳng `x` ngang, `z` dọc, không cần đổi hệ.
- 3D: đặt cầu thủ ở `(x, 0, z)`, bóng ở `(x, y, z)` như `app.js` đang làm.

## Cấu trúc file
- `meta`: version, sân, tick_hz, thời lượng, chú thích nguồn.
- `players`: danh sách 22 id + đội.
- `events`: từng hành động có `t`, `player`, `action`, `anim` (tên file FBX).
- `frames[]`: mỗi frame có `t`, `phase` (theo file 55: build_up / progression / final_third...), `ball {x,y,z}`, `players[] {id, team, x, z, speed_m_s, heading_deg, anim}`.

## Map hành động → clip (đã có sẵn trong viewer)
- Chạy nhanh: `RUN IN PLACE.fbx`, đi bộ: `WALK IN PLACE.fbx`, đứng: `Idle.fbx`
- Chuyền: `Soccer Pass.fbx`, dẫn bóng: `Dribble.fbx`, xoạc: `Soccer Tackle.fbx`, đánh đầu: `Header.fbx`, sút: `Soccer Penalty Kick.fbx`, chip: `Chip.fbx`
- Quy tắc chọn anim trong file mẫu: event đang diễn ra (trong 1 giây) thắng, còn lại chọn theo tốc độ. Viewer chỉ cần đổi clip theo `anim` của từng cầu thủ ở từng frame, thay vì một dropdown chung cho cả 22 người như hiện tại.

## Đây là file mẫu, không phải dữ liệu thật
- Pha bóng trong file mẫu là logic bịa để thử hệ thống, đã ghi rõ `SAMPLE_ONLY_NOT_REAL_DATA` trong `meta`.
- Không đưa file này vào CSDL thật, không dùng làm số liệu thật.
- Khi có dữ liệu tracking thật hoặc output từ engine, chỉ cần thay `frames` + `events` bằng dữ liệu đó, giữ nguyên schema — 2D và 3D không phải sửa lại.

## Đã kiểm chứng
- 101 frame, tick tăng dần, 22 cầu thủ/frame.
- Không cầu thủ nào ra ngoài sân.
- Mọi tên `anim` dùng trong file đều có file FBX thật trong `models/anim/`.
- Chưa nối loader vào viewer: viewer hiện tại vẫn đặt đội hình tĩnh + dropdown chung cho cả đội. Bước tiếp theo là viết loader đọc file này rồi cập nhật vị trí + anim từng cầu thủ theo `t`.
