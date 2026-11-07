# Kho chiến thuật có cấu trúc (tactical-store)

Kho này lưu chiến thuật ở dạng máy đọc được, để **engine sim sau này đọc thẳng** — không chỉ để đọc chơi. Một tactic = một file JSON trong `tactics/`, theo đúng `schema.md` (13 nhóm, 118 chiều) và `template.json`.

## Thêm một tactic mới

1. Copy `template.json` thành `tactics/<số>-<kênh>-<tên-ngắn>.json`.
2. Điền mọi key: giá trị thật, hoặc chuỗi `BLANK` (nguồn không nói / không đo được), hoặc `PROVISIONAL: <lý do>` (có căn cứ nhưng chưa kiểm chứng). **Không bỏ key, không bịa số.**
3. Chạy checker: `node check-tactic.mjs template.json tactics/<file>.json` — phải exit 0 mới được đưa vào kho.
4. Ghi `M_honesty.reviewer` = người duyệt. Người viết không tự duyệt; mặc định là chưa duyệt.

## Luật trung thực (bắt buộc)

- Dossier văn bản gốc trong `modern-football/` vẫn là nguồn; JSON này là bản có cấu trúc của cùng tactic, không thay thế dossier, không sửa claim của video.
- Claim của video ≠ sự thật đo được. Verdict mặc định là INCONCLUSIVE cho tới khi có kết quả thật + xPts + sức mạnh đối thủ (file 57).
- Mọi mapping engine mặc định `NOT_APPLIED`. Áp vào engine chỉ qua thiết kế + test + QC riêng, không áp trực tiếp từ video.
- Single-source (N=1) không thành luật (file 56 cần N=3).

## Trạng thái

- v1 (2026-11-03): schema + template + 1 ví dụ (`tactics/75-galovic-pep-patterns.json`, chuyển từ dossier file 75, BLANK giữ nguyên).
- Cron video chiến thuật 5/ngày: spec đã có (`modern-football/cron-tactical-videos-spec.md`) nhưng cron chưa tạo — còn chờ ba chọn giờ chạy.
- Cycle: `../cycles/cycle-tactical-store-2026-11-03/CYCLE.md` — ☐ Not done (chờ QC độc lập).
