# Fix báo cáo QC — commit bước 7 (0ec19fd) + vòng chẩn đoán sút giảm

- QC: `scratch-qc-p1-step7-fix.md`, 2026-11-11, verdict **PASS, 0 Chặn** (suite re-run độc lập 189 test / 188 pass / 1 fail goal-kick; 9 probe re-run; rebuild cây step-7 byte-identical).
- Người sửa: parent (Minh Triết), 2026-11-12, theo đúng findings QC. Không sửa code engine, không đổi số đo.

## C-01 — Nguồn gốc sàn goal-kick >12 bị ghi sai (ảnh hưởng quyết định hiệu chuẩn (a))

- Sai: "sàn >12 hiệu chuẩn từ đo 26 trên engine còn defect F3" (3 chỗ: `DIAG-SHOT-DROP.md` §0 + §4, `IMPLEMENT-P1.md` §bước 7 + §A/B).
- Đúng (QC kiểm chứng `engine/test/restarts.test.ts:46-53`): số 26 đo ngày 2026-11-07 trên 4 seed × 1800 s ở engine **L5b+§1+§2** — engine **trước P1**, dùng TRUE positions, **chưa có perception.ts, chưa có `estimatedPosition`, nên không thể có defect F3**. Cây step-7 (có defect) đo trên cùng cửa sổ là **27**, không phải 26.
- Đã sửa cả 3 chỗ thành: "sàn >12 hiệu chuẩn từ đo 26 trên engine L5b+§1+§2 (true positions, trước P1 — không có perception, không có defect F3); cây step-7 (có defect) đo 27; engine fix đo 7".
- Hệ quả: kết luận "sàn không còn giá trị với engine đã fix" **vẫn đứng** (bằng chứng cơ chế 23 → 1 + phân phối đo 7/9,5 không phụ thuộc câu này). Với quyết (a), ba cần biết đúng: sàn này **chưa bao giờ là sàn của kỷ nguyên perception** — nó hiệu chuẩn từ hành vi pre-perception. Nói đúng còn làm lý do hiệu chuẩn lại mạnh hơn.

## C-02 — Heading stale trong IMPLEMENT-P1.md

- Mục bước 7 mang heading "…STOP ở cổng cứng (chưa commit)" trong khi bước 7 đã commit `0ec19fd`.
- Đã sửa thành "## Bước 7 — P1-USE, đã commit 0ec19fd (trước fix: STOP ở cổng cứng; 1 fail goal-kick chấp nhận tạm thời)". Nội dung lịch sử STOP trong mục giữ nguyên.

## R-01 — F4: event-proxy v2, chưa phải đọc trực tiếp restriction state

- Test hiện tại suy openness từ delivery events (đúng điều kiện engine, pass, doc minh bạch). Gap dư (injury trong lúc dropped_ball restart đang mở) đã ghi trong `FIX-STEP7.md`.
- Đã sửa heading `FIX-STEP7.md`: "test injury kiểm tra restriction state" → "test injury suy openness qua delivery events = event-proxy v2". Không implement state check ở vòng này (QC: giữ proxy + gap đã ghi, hoặc implement ở vòng sau).
- Lưu ý không sửa được: message commit `0ec19fd` ghi "F4: injury test checks restriction state instead of 300-tick window" — diễn đạt này nói quá; commit message không sửa được, ghi nhận tại đây làm giới hạn đã biết.

## R-02 — Sửa câu chữ cơ chế shotDistance (DIAG-SHOT-DROP.md)

- Sai: "shotDistance trên event trả về −1 (field không có trên event emit)".
- Đúng: giá trị CÓ emit dưới key `distance` (`sim.ts:4089,4107`, `distance: f.shotDistance`); probe 3 đọc nhầm key `shotDistance` nên ra −1. Kết luận (không dùng meanDist của probe 3) không đổi.

## R-03 — "9/10 seed giảm" nói chưa chặt

- Per-seed GK: cả 10 seed đều giảm (14→7, 9→8, 13→2, 11→5, 14→13, 11→6, 10→6, 9→5, 17→14, 12→5); seed 7 chỉ giảm 1 (14→13) nên "gần như phẳng" là hợp lý, nhưng "9/10" đếm thiếu 1.
- Đã sửa 3 chỗ (`DIAG-SHOT-DROP.md` ×2, `IMPLEMENT-P1.md` ×1) thành "10/10 seed giảm (seed 7 gần như phẳng 14→13)". Mean 12,0 → 7,1 không đổi.

## Verify sau sửa

- `grep -c 'engine còn defect F3|9/10 seed giảm|field không có trên event emit|chưa commit'` trên 3 doc = 0 (sau khi sửa cả điểm R-03 thứ 3 ở `IMPLEMENT-P1.md:136` mà lần grep đầu bỏ sót).
- Commit vòng chẩn đoán (cùng commit này): `DIAG-SHOT-DROP.md` + probes + `FIX-STEP7.md` + `IMPLEMENT-P1.md` + `scratch-qc-p1-step7-fix.md` + file này + sửa nhãn meta exporter (`engine/run-sim-export-full-l5c.ts` — deploy `d57d3f8d`, live MU 3–1 ARS seed 8).
- NOT green_bug_free, NOT Done. A/B hoãn sau vòng orbit. Quyết hiệu chuẩn sàn goal-kick (a) chờ ba.
