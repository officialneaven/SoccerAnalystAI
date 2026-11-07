# VÒNG ĐO–SỬA–ĐO LIÊN TỤC — sakura-engine (chốt 2026-11-04)

- Quyết của ba (2026-11-04 tối, chọn qua widget): "học tăng cường liên tục" = **vòng đo–sửa–đo bằng cơ chế**, KHÔNG phải train neural/RL. Train RL thật cần GPU/cloud là quyết đầu tư riêng, chưa bấm.
- Nhịp chạy: theo lệnh "Tiếp" của ba (không tự đặt cron chạy lặp — cron lặp cần ba chọn lịch riêng).
- Một vòng lặp = 5 bước, không rút ngắn: (1) đo thật → (2) đối chiếu gap → (3) thiết kế cơ chế (sửa thiết kế, không sửa lén) + QC độc lập → (4) triển khai đo A/B trên seed cố định → (5) đo lại 10 seed → GIỮ hoặc REVERT.
- Luật vòng lặp (kế thừa luật nhà): một lần một cơ chế; đo 10 seed; ngưỡng calibration giữ nguyên; cấm chỉnh đơn lẻ (GK base, tỉ lệ sút, catch việt vị...); thiếu = BLANK, bịa chỉ trong mô phỏng có nhãn; vòng nào không qua ngưỡng thì không vào engine (revert là kết quả hợp lệ, không phải thất bại cần giấu).

## Bảng reward (thước đo của vòng lặp — số thật đo được, không số trang trí)

| Nhóm | Chỉ số | Chuẩn thật / mục tiêu | Trạng thái hiện tại |
|---|---|---|---|
| Gap đứng yên | Cầu thủ đứng yên (stand) | Thật 7,5% (video) | Engine 45,0% — GAP LỚN NHẤT |
| Gap nhận bóng | Người nhận đứng yên trong lúc bóng bay | Thật 17,1% | Engine 59,4% |
| Gap nhận bóng | recvDisp median | Thật 2,3m | Engine 0m |
| Intensity | Tổng quãng đường / cầu thủ | Thật ~10.500m | Engine ~8.610m (−18%) |
| Intensity | Tốc độ đỉnh | Thật ~10–10,3 m/s | Engine 8,62 m/s |
| Intensity | Pressing | Thật: ít + chặt | Engine 17,8 lần/phút, lỏng |
| Intensity | H2 pressing fade | Thật: rõ | Engine −1,7% (quá yếu) |
| Calibration | Bàn / đội | 1,25–1,5 | 10 seed: 1,2 (2,4/trận) — GIỮ |
| Calibration | Sút / đội | 11–14 | 12,8 — GIỮ |
| Calibration | Chuyền % | 80–85% | 77,2% — DƯỚI |
| Calibration | Save rate (locked) | ~70–72% | 68,8% — GIỮ |
| Calibration | Việt vị / trận | 2–3 | 3,9 — CAO |
| Calibration | Vàng / trận | 3–4 | 2,9 — GIỮ |

## Nhật ký vòng lặp (gộp các cycle cũ thành một lịch sử duy nhất)

| Vòng | Ngày | Nội dung | Kết quả |
|---|---|---|---|
| L0 | 2026-11-01 | Real-speed: D1/D2/D4/D3/C1/C2 | GIỮ — calibration đóng (bàn/sút/save), intensity lòi gap |
| L1 | 2026-11-02 | Video-compare 10 vòng | GIỮ R8 — gap đứng yên xác lập, không đóng |
| L2 | 2026-11-03 | Off-ball design M1–M4 | QC PASS (thiết kế) |
| L3 | 2026-11-03 | Off-ball implement + đo A/B | REVERT — phá 4 chỉ số (toGK chết, lead ra ngoài sân, chuyền −13pp, việt vị ×18) |
| M1–M4 | 2026-11-03/04 | Mổ xẻ City–Liverpool pass 1/2/3/4 | Đo thật, không sửa engine — nạp bằng chứng cho vòng lặp |
| L4 | 2026-11-04/05 | Off-ball sửa theo A — Attack chặn line (con chọn theo ủy quyền ba) | REVERT — triển khai trượt cổng 1+2 (việt vị 39/41/34, throw-in 73/60/49, chuyền −7–11pp); chẩn đoán xong (DIAG-L4) rồi revert sạch, suite 101/101 |
| L4B (đo) | 2026-11-05 | Đo 3 phép đo mới sau L4 (phân rã gate Attack, shouldClear, NOT_REACHED) | Đo xong (DIAG-L4B): gate thiếu ở bước chân đầu tiên; clearance nổ do passProb shaky + hậu vệ sân nhà tăng; NOT_REACHED do lead chiếu sprint nhưng thi hành jog — chờ ba quyết bước sửa |
| L5 | 2026-11-06 | Tầng vận tốc — sửa gốc chung "lập kế hoạch cho sprinter, thi hành như jogger" (AMEND-B) | REVERT — A/B trượt 6 cổng (việt vị 29/19/17, throw-in 16/22/20, recvStatic 77,8% tệ hơn PRE, sút 33,7); chẩn đoán xong (DIAG-L5) rồi revert sạch, suite 101/101 |
| DIAG-L5 (đo) | 2026-11-06 | Chẩn đoán sau A/B L5 (phân rã offsides, recvStatic, NOT_REACHED) | DONE (DIAG-L5): lỗi đơn vị quy tắc (b) — helper trả m/tick dùng như m/s → lead ngắn 30 lần; tường kẹp target không giữ được người (cần cơ chế giữ người, vòng sau) |
| L6 (xếp hàng) | — | Fixture scenario làm test chấp nhận | Kèm L5 |

## Nguồn tiếp nhận (đã kết hợp vào vòng lặp)

- GRF/League-Soccer → tầng movement (L5). open-football → atlas state checklist. openfootmanager → card roll (đã áp).
- UI (StatsHub/Veo/dashy/heatmap) → event contract phải đủ field nuôi UI; UI do chat UI Game làm, Engine chỉ lo số.

## Hàng chờ FC 27 + lineage (ba lệnh 2026-11-06 21:13–21:14)
- LẤY HẾT cơ chế về áp dụng vào engine, không chỉ 3–4 cái. Nguồn: `~/workspace/your_files/fc27-engine-comparison/FC27-VS-SAKURA-MECHANISMS.md` + file lineage FIFA 17 / PES 2021 / eFootball (chưa xong bên UI Game).
- Thứ tự: xong L5c đã, rồi L6 việt vị deterministic + chạy chỗ né việt vị → L7 pressing gate → L8 ramp tăng tốc → L9 game-state machine → phần còn lại của danh mục §2 (through-ball gate, joint-calibrate sút/save, 1v1 off-balance, GK distribution, set piece phase, mệt mỏi nhìn thấy được, tactical foul, role familiarity, signature ability, vật lý bóng theo action). Chi tiết: `cycles/FC27-MECHANISMS-QUEUE.md`.
- Mỗi cơ chế một vòng (nháp → re-QC → triển khai → A/B), không phá cổng.
- Lineage xong 2026-11-06 21:26 (858 dòng, 191.950 byte, đã kiểm chứng): 16 phiên bản, 14 chân lý S-01–S-14 làm checklist regression, 25 cơ chế mất (đáng lấy lại: Inspire L-15, context-sensitive kick accuracy L-17). Thứ tự xếp lại: L9 = Inspire (tiền thân luật ba 03/11, không hãng nào lấy lại được), L10 = game-state machine. Chi tiết: cycles/FC27-MECHANISMS-QUEUE.md.
