# CYCLE L5c — Chẩn đoán vì sao L5b chưa giống trận thật, rồi sửa tiếp (2026-11-06)

## Lệnh
- Ba chọn 2026-11-06 ~20:35: "Giữ L5b, sửa tiếp vòng sau" + "Xem thử lí do chưa được như trận đấu thật."
- Quyết định này GIỮ L5b làm nền (không revert) — ngoại lệ do ba quyết, khác luật vòng mặc định (vòng trượt thì revert). Mọi vòng sau vẫn qua đủ cổng (soạn → QC độc lập → triển khai → A/B); trượt cổng thì dừng và hỏi ba, không tự tích tiếp.
- Chương trình 24h vẫn chạy (tới ~17:01 07/11).

## Trạng thái L5b đang giữ (A/B 3 seed, đã kiểm chứng)
- ĐÚNG: mean lead 6,27m, recvStatic 24,6% (PRE 60,9%, thật 17,1%), recvDisp median 3,8m (thật 2,3m), NOT_REACHED 0, pass% 0,793, save 0,698, through-ball 131,7/trận.
- CHƯA GIỐNG TRẬN THẬT: goals 4,33 (PRE 2,4, cổng 2,4±0,5), shots 34 (25,6±3), offsides 15/16/17 (một chữ số), throw-in 48/56/34 ([4,12]), stand 44,4% (≤40,0%, thật 7,5%).

## Hai bước của vòng này
1. **Chẩn đoán DIAG-L5b (đang chạy):** đo trên bản sao scratch, engine live (L5b) không đụng. Phân rã từng cổng trượt theo cơ chế — goals từ đâu (through-ball? sút dễ?), throw-in/clearance vì sao vọt khi lead dài ra, offsides còn lại do cơ chế nào, stand 44,4% là ai đứng.
2. **Sửa tiếp (AMEND-D):** chỉ sau khi có chẩn đoán — thiết kế sửa theo cơ chế đã đo, QC độc lập, triển khai trên nền L5b, A/B lại.

## Ma trận REQ → TASK (mở)
| REQ | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| R1 biết vì sao goals ×1,8 | chẩn đoán DIAG-L5b Q1 | scratch | tái tạo digit-for-digit | DIAG-L5b.md | đo xong |
| R2 biết vì sao throw-in ×3–4 | chẩn đoán DIAG-L5b Q2 | scratch | tái tạo digit-for-digit | DIAG-L5b.md | đo xong |
| R3 biết vì sao offsides 15–17 | chẩn đoán DIAG-L5b Q3 | scratch | tái tạo digit-for-digit | DIAG-L5b.md | đo xong |
| R4 biết vì sao stand 44,4% | chẩn đoán DIAG-L5b Q4 | scratch | tái tạo digit-for-digit | DIAG-L5b.md | đo xong |
| R5 sửa theo cơ chế đã đo | soạn AMEND-D | (sau chẩn đoán) | §7 + diagnostic | draft + qc | re-QC PASS |

## Trạng thái
- [x] Chẩn đoán DIAG-L5b — XONG 2026-11-06 tối: `DIAG-L5b.md` + `diag-l5b-raw.json` (189 MB) + `diag-l5b.log` + 2 follow-up log. Tái tạo PASS từng chữ số. 3 cơ chế gốc: (1) long-lead overshoot (~2× thật) → goals/shots/throw-in/stand-không-bóng; (2) wall holes (cổng phát run không biên an toàn + flight miễn trừ backstop) → offsides 48 cờ; (3) static-target back line + GK → sàn stand. Engine live không đụng (md5 khớp L5b).
- [ ] Soạn AMEND-D (sau chẩn đoán — chờ ba "Tiếp" trong chương trình 24h)
- [ ] Re-QC
- [ ] Triển khai trên nền L5b
- [ ] A/B 3 seed → deploy nếu qua
