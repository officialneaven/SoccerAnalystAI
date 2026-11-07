# CYCLE — Pose model cho cầu thủ (engine + viewer)

- **CYCLE-ID:** cycle-pose-model-2026-11-07
- **Lệnh:** ba (Danny) 2026-11-07 "Bổ sung cả model pose đi" — mở khóa phần pose sau lệnh 2026-11-03 (di chuyển nhận bóng trước, pose sau).
- **Vấn đề:** viewer live toàn dùng dáng idle; tư thế không khớp hành động ("chưa giống thật vì không hợp lý").
- **Phạm vi vòng này:** KHẢO SÁT + DESIGN DRAFT. Không implement code. Design → QC độc lập → implement theo luật vòng; ba thấy design trước.
- **Trạng thái:** ☐ Not done — draft xong, chờ QC độc lập.

## Ma trận REQ → TASK

| REQ-ID | Yêu cầu | TASK-ID | Kết quả |
|---|---|---|---|
| R1 | Khảo sát exporter: `anim` suy ra thế nào, `heading_deg` là gì, field tư thế nào có sẵn | T1 | §0.1 design draft + số liệu phân bố anim |
| R2 | Khảo sát viewer: P6 (map về glbIdle), player.glb embed anim gì, rotation/bob | T2 | §0.2 + bảng 16 clip embed (đo thật) |
| R3 | Khảo sát pack ANIMATIONS 24 clip FBX + clip nào timeline dùng | T3 | §0.3 + bảng convert FBX→GLB (đo thật) |
| R4 | Khảo sát phân tích chuyển động MU–Bou + gauge năng lượng file 67 | T4 | §0.4 + taxonomy trạng thái |
| R5 | Design draft pose state + luồng dữ liệu sim → exporter → viewer | T5 | §1, §2 design draft |
| R6 | Phương án hiển thị trên Cloudflare trong giới hạn 25MB, có số đo thật | T6 | §3 design draft (phương án chính + dự phòng) |
| R7 | Acceptance theo từng hành động + ghi rõ KHÔNG làm gì vòng này | T7 | §4, §5 design draft |

## Bằng chứng khảo sát (trong cycle dir)

- `measure-fbx2gltf/` — 6 clip FBX convert sang GLB bằng FBX2glTF 0.9.7 (đo thật) + `anims-only-6clips.glb` (492.528 bytes, merge đo thật) + `merge_anims.py` (script đo, không phải bước build).
- `design-pose-model-DRAFT.md` — design draft (deliverable chính vòng này).

## Ghi chú

- Mirror instruction đọc 2026-11-01 (C15); Drive `.instruction` chưa đọc lại (flag mở chung, xem các cycle trước).
- Không tự approve: draft này cần QC độc lập trước khi implement.
