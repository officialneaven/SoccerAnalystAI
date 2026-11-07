# CYCLE L8 — Ramp tăng tốc tách khỏi tốc độ tối đa (FC27 #4, lineage S-12)

- Lệnh: ba chốt "Con quyết đi" 2026-11-07 16:00 — thứ tự "P15 + L8 trước, L6 sau, L7 sau L6". P15 đã deploy live version 52095551 (patch hiển thị, không đổi engine).
- Giai đoạn 1 (vòng này): **ĐO BASELINE + VIẾT DRAFT. Chưa implement, chưa QC, không chạy A/B.** Trạng thái: ☐ Not done.
- Engine lúc đo: L5b+§1+§2+§3 — sim `cd3b734a…`, offball `20d90a4b…`, pass `0850f8c7…`, throwin `3bf96fbb…` (khớp lệnh task; không đổi trong lúc đo). Suite L5c: 139/141 (chỉ 2 d3-gk đỏ đã biết).

## File trong cycle dir

| File | Vai trò |
|---|---|
| `BASELINE-L8.md` | Báo cáo đo baseline: phương pháp, số engine sạch (v2/v2b), số thật GSR, bảng gap, suy luận thiết kế, lỗi phương pháp đã bắt |
| `DRAFT-L8.md` | **Draft thiết kế** (file chính): đính chính lineage §0, chuỗi định nghĩa, thiết kế ramp (§4), hằng số PROVISIONAL (§5), coupling lead (§6), ma trận REQ→TASK→impl→TEST→evidence→gate (§8), cổng cứng (§9), § KHÔNG-ĐỔI (§10), kế hoạch test (§11), rủi ro (§12), câu hỏi mở/BLANK (§13) |
| `measure-l8-baseline-v2.ts` / `.json` (+ `.log`) | Đo engine per-tick từ displacement, loại snap — SỐ CHÍNH |
| `measure-l8-baseline-v2b.ts` / `.json` (+ `.log`) | Bổ sung: decel-to-walk, tỉ lệ accel, turn theo band, snap theo vị trí — SỐ CHÍNH |
| `measure-l8-baseline.ts` / `.json` (+ `.log`) | v1 đo từ vx/vy — NHIỄM SNAP, giữ để đối chiếu, KHÔNG DÙNG |
| `measure-l8-real-gsr.py` / `.json` (+ `.log`, `measure-l8-real-gsr-v2b.log`) | Đo thật từ SoccerTrack GSR (match 117093 H1, phút 1–11) — SỐ CHÍNH (thật) |
| `measure-l8-seed8-timeline.py` / `-v2.py` / `.json` | Cross-check timeline seed 8 live (1 s) — chỉ tham chiếu (nhiễm teleport, không đo được ramp) |
| `diag-teleport.ts` / `.log`, `diag-snap-split.ts` / `.log` | Chẩn đoán snap: backstop (a) / restart placement (b) / pass-tick receiver (other, Q-OPEN-1) |

## Số headline (chi tiết trong BASELINE-L8.md)

- Engine: t_to_jog p50 = t_to_sprint p50 = **0,067 s**; 65,7% episode tới jog trong ≤ 0,1 s; decel tới đi bộ từ jog p50 1,87 s; turn 0,5 s p90 265 °/s; peakClean median 8,34 m/s.
- Thật (GSR amateur): t_to_jog p50 1,2 s; t_to_sprint p50 3,0 s; decel tới đi bộ từ jog p50 0,64 s; turn 0,5 s p90 75 °/s; peak median 9,15 m/s.
- Phát hiện lớn nhất: `peakSpeedInstant` (Stage K) bị nhiễm snap backstop (median 40–43 m/s) — phải sửa cách đo (DRAFT REQ-L8-07); lineage ghi sai "Sakura đã có ramp" (DRAFT §0 — cần sửa ở nguồn).

## Việc tiếp theo (parent điều phối — KHÔNG làm trong vòng này)

1. Spawn QC độc lập review DRAFT-L8 (re-QC draft, không phải implementer tự approve).
2. Sau QC pass: implement theo ma trận §8 → suite → A/B 3 seed (cổng §9) → 10 seed nếu pass → ba quyết export/deploy.
3. Chuyển đính chính lineage (§0 DRAFT) sang chat UI Game.
