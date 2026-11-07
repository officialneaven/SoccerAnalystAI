# CYCLE — Kho chiến thuật có cấu trúc, sâu 10x, phục vụ engine sim

- Lệnh ba: 2026-11-03 18:44–18:45 +07. "Chưa thì làm, chuyên sâu hơn ý của bố gấp 10 lần. Cực nặng về chiến thuật, vai trò, vị trí, việc cần làm, phản ứng cần có, tầm nhìn, bố trí, dàn trải, cover đồng đội... 100 thứ như vậy. Nó sẽ phục vụ cho engine sim sau này."
- Trạng thái: bản v1 (schema + ví dụ + checker) đã QC PASS 2026-11-03 ~18:50; ☐ Not done cho vòng lặp LAP-10X đầy đủ (chạy tiếp theo từng tactic intake, không tự nhận đủ 10 vòng ở v1).
- Nguồn luật: luật tư duy cầu thủ (ba chốt 2026-11-03 18:41–18:42: tư duy nhiều bước, phục vụ lối chơi, nhiều layer conditions + chains); kỷ luật file 52/53/54/55/61/62/57 từ dossier cũ; luật phase + lý do chuyển phase (file 87 §7 bên chiến thuật).
- Cờ mở (ghi rõ, không giấu): Drive `.instruction` chưa đọc lại trong cycle này (mirror đọc 2026-11-01); cron video chiến thuật 5/ngày vẫn chờ ba chọn giờ chạy (spec cũ dặn tránh trùng cron vàng 08:00 và niche 07:45).

## Ma trận REQ → TASK → implementation → TEST → evidence → gate

| REQ (lệnh ba) | TASK | Implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| Sâu gấp 10 lần ý ban đầu | Schema 13 nhóm, 118 chiều | `tactical-store/schema.md` | QC độc lập đếm chiều + đối chiếu list của ba | schema.md | QC PASS |
| Chiến thuật, vai trò, vị trí | Nhóm B/C/D/E | schema.md §B–E | như trên | schema.md | QC |
| Việc cần làm, phản ứng cần có | Nhóm F/G | schema.md §F–G | như trên | schema.md | QC |
| Tầm nhìn, bố trí, dàn trải, cover | Nhóm H/D/I | schema.md §H/D/I | như trên | schema.md | QC |
| Phục vụ engine sim sau này | Nhóm L engine mapping + template JSON | `tactical-store/template.json`, `tactics/75-*.json` | checker script | checker log | QC |
| Trung thực (không bịa) | Nhóm M + quy tắc BLANK/PROVISIONAL | schema.md §M, README | checker + QC đối chiếu dossier gốc | checker log | QC |

## Ánh xạ ý của ba → schema (không sót ý nào)

- chiến thuật → nhóm B (lối chơi) + C (phase/shape)
- vai trò → nhóm E (role theo phase, position ≠ role)
- vị trí → nhóm D (vị trí, zone, hành lang)
- việc cần làm → nhóm F (task theo role × phase, có thứ tự + điều kiện + tiêu chí)
- phản ứng cần có → nhóm G (trigger → phản ứng nhiều bước)
- tầm nhìn → nhóm H (scanning, hướng thân, lane ưu tiên)
- bố trí → nhóm D (tuyến, line height)
- dàn trải → nhóm D (width/depth, khi có/không bóng)
- cover đồng đội như nào → nhóm I (ai cover ai, khi nào, khoảng cách, rotation)
- 10x thêm → nhóm A (provenance), J (chuỗi/mẫu), K (conditions layers), L (engine mapping), M (trung thực/kiểm chứng)

## Tiến trình

- [x] Mở cycle + kho `tactical-store/`
- [x] schema.md (13 nhóm, 118 chiều)
- [x] template.json + ví dụ tactics/75-galovic-pep-patterns.json (chuyển từ dossier file 75, BLANK giữ nguyên)
- [x] README + checker script, chạy checker → PASS 133/133 keys, 37 BLANK
- [x] QC độc lập (subagent verify-only) → PASS, 3 finding nhẹ M-1/M-2/M-3 đã sửa + chạy lại checker PASS
- [x] Báo ba (v1 QC PASS; vòng lặp đầy đủ vẫn ☐ Not done)
- Còn chờ ba (không tự quyết): giờ chạy cron video 5/ngày; chọn A/B sửa off-ball (việc khác, không lẫn vào cycle này).
