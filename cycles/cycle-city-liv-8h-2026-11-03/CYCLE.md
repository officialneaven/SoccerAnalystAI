# CYCLE — Mổ xẻ MC vs Liverpool 8 tiếng liên tục

- **Lệnh ba:** 2026-11-03 09:36 +07 — làm việc sâu sát với chat Chiến thuật, mổ xẻ trận MC vs Liverpool; làm trận này TRƯỚC vì đã có video so sánh; đối chiếu từng phase, từng cầu thủ, từng event theo các thông số chúng ta có, bổ sung thêm nếu cần; làm liên tục 8 tiếng không dừng; "hơn 1000 lần 1000 file".
- **Cách hiểu "1000 lần/1000 file" (ghi rõ để không tự lừa):** làm tới cùng không dừng sớm, mỗi vòng mổ 1 đoạn ra từng cầu thủ + từng sự kiện + từng thông số, mỗi đơn vị 1 file — cuối cycle báo tổng số file THẬT, không bịa số 1000 nếu không đạt.
- **Khung giờ:** 09:36 → ~17:36 +07 ngày 2026-11-03. Vòng 1 làm ngay (chat Hệ thống). Vòng 2+ chạy cron mỗi giờ (`soccer-city-liv-8h-hourly`). Hết giờ hoặc hết đoạn → vòng cuối viết CLOSING.md + tắt cron.
- **Nguồn:** video `videos/ref/FULL MATCH ｜ Manchester City v Liverpool ｜ Quarter-Final ｜ Emirates FA Cup 2025-26-05ny1bmo-Kk.mp4` (5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ → chỉ dùng thời gian video, KHÔNG quy phút trận). Dossier vòng 1: `analysis/learning-full-match-city-liv.md` + frames `videos/learning-city-liv/` (map, windows, peaks, goal-window pins).
- **Sự thật nền (không được vi phạm):** 4 bàn đều của City theo thứ tự video: t≈2286 (Haaland, HIGH, không frame-proven), t≈2806 (Haaland, HIGH, không frame-proven), t≈3155 (scorer UNKNOWN — không đoán tên), t≈3586 (Haaland, HIGH, không frame-proven). Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC ≠ Liverpool không ghi bàn. Tỉ số chung cuộc: UNKNOWN. Vị trí giờ nghỉ: UNKNOWN.
- **Luật phase (ba chốt 2026-10-31):** mỗi đội ghi state từ dữ liệu của chính nó (cấm suy phủ định); cặp state luôn khác nhau; restart → BUILD-UP trước rồi mới switch; catalog cả state chưa có tên; cutaway (HLV, CĐV, cận cảnh mặt) và stat trên board quảng cáo KHÔNG phải dữ liệu trận đấu.
- **Phối hợp chat Chiến thuật:** bên đó viết file chiến thuật vào `tactics/` (tactics-vong-NN.md + ghi chú cầu thủ/sự kiện); vòng hệ thống đọc và đối chiếu sang thông số mỗi giờ. Bên chiến thuật lo đọc chiến thuật, bên hệ thống lo mapping thông số — không ai làm thay việc của bên kia.
- **C15:** instruction mirror sync 2026-10-07. Drive `.instruction` chưa đọc lại — cờ mở.

## Ma trận REQ → TASK → deliverable

| REQ | TASK | Deliverable |
|---|---|---|
| Mổ từng phase | Mỗi vòng: cặp state (City, Liverpool) theo luật phase, kèm tiêu chí đo | vong-NN.md |
| Mổ từng cầu thủ | Card từng cầu thủ/role visible: vị trí, di chuyển, hành động, mapping thông số | vong-NN-players.md |
| Mổ từng event | Từng event: chuyền/carry/sút/tranh chấp/restart → class/flag/thông số tương ứng | vong-NN-events.md |
| Đối chiếu thông số hiện có | Bảng mapping: quan sát → file 29–73 / L0–L7 / flag 54 / class 61 / pressing 34 / shape 55 / GK / energy | vong-NN-params.md |
| Bổ sung nếu cần | Thông số/thang đo mới chỉ khi quan sát đòi hỏi, ghi rõ nguồn + cách đo, không bịa | vong-NN-params.md § bổ sung |
| 8h không dừng | Vòng 1 ngay + cron mỗi giờ tới ~17:36; hết đoạn pass 1 → pass 2 (deep dive) | CLOSING.md cuối ngày |

## Danh sách đoạn (pass 1)

| Vòng | Đoạn video | Nội dung |
|---|---|---|
| 1 (làm ngay) | 3576–3720 | Bàn 3586 (carry biên trái → sút → bàn) + kickoff → Liverpool BUILD-UP 3720 |
| 2 | 2270–2320 | Bàn 1 t≈2286 (Haaland ăn mừng) |
| 3 | 2790–2830 | Bàn 2 t≈2806 (Haaland ăn mừng) |
| 4 | 3140–3180 | Bàn 3 t≈3155 (scorer UNKNOWN, dreadlocks) |
| 5 | 300–310 | W1: City BUILD-UP vs Liverpool MID-BLOCK CONTAINMENT |
| 6 | 900–905 + 5100–5110 | W2 + W7: final-third PROBING vs COMPACT BLOCK (2 đầu sân) |
| 7 | 1500–1510 + 2395–2405 | W3 progression + W4 back-pressure carry #11 |
| 8 | 3000–3005 + 5395–5405 | W5 transition chase + W8 deep block cuối trận |

## Pass 2 (nếu hết pass 1 trước 17:36 — vẫn chạy tới hết giờ)

- P2-1: So sánh 3 bàn Haaland (điểm chung: ≤1 presser trực tiếp? rest defence đâu?).
- P2-2: Liverpool BUILD-UP sau khi thủng lưới (3720 + các lần khác nếu tìm được).
- P2-3: Rest defence của City qua cả 4 bàn + các chance (peak 1380, 2180, 4030).
- P2-4: Catalog pressing trigger (khi nào Liverpool/City chuyển từ containment sang press?).
- P2-5: Set-piece routine + GK dive/save — dossier ghi CHƯA QUAN SÁT: kiểm chứng lại bằng clip liên tục, vẫn không thấy thì giữ "chưa quan sát", không ghi "không tồn tại".

## Template vòng (bắt buộc, theo vòng 1)

- Xem frame thật (tách 1fps bằng ffmpeg nếu đoạn chưa có frame sẵn; frame cutaway loại ra).
- vong-NN.md: đoạn, cặp state từng lát cắt, diễn biến theo giây video, kết luận.
- vong-NN-players.md: 1 card / cầu thủ hoặc role visible (số áo không đọc được → ghi role + "số áo không đọc được", KHÔNG đoán tên).
- vong-NN-events.md: 1 dòng / event với class/flag/thông số.
- vong-NN-params.md: bảng mapping + § bổ sung (nếu có).
- Cập nhật INDEX.md ở root cycle (vòng nào xong, bao nhiêu file).

## Tiến trình

- [x] Vòng 1 (goal window 3576–3720) — chat Hệ thống làm ngay
- [x] Vòng 2 (2270–2320, bàn 1 t≈2286) — cron ~10:38
- [x] Vòng 3 (2790–2830, bàn 2 t≈2806) — cron ~11:38
- [x] Vòng 4 (3140–3180, bàn 3 t≈3155) — cron ~12:38
- [x] Vòng 5 (300–310, W1) — cron ~13:38
- [x] Vòng 6 (900–905 + 5100–5110, W2 + W7) — cron ~14:38
- [x] Vòng 7 (1500–1510 + 2395–2405, W3 + W4) — cron ~15:38
- [x] Vòng 8 (3000–3005 + 5395–5405, W5 + W8) — cron ~16:38 (pass 1 hoàn tất)
- [x] Pass 2 P2-1 (so sánh 3 bàn Haaland) — cron ~16:39, file tactics-pass2-P2-1.md
- [ ] Pass 2 P2-2 → P2-5 — CHƯA LÀM, chuyển vòng chốt / quyết của ba
- [x] CLOSING.md — cron chốt ~17:38, sau mốc 17:36, không làm vòng mới (tắt cron `soccer-city-liv-8h-hourly` thuộc về người quản lý)
