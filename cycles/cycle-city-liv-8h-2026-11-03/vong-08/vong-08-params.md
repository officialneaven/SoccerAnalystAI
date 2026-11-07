# Vòng 08 — Bảng mapping quan sát → thông số (đoạn 3000–3005 + 5395–5405, W5 + W8)

## Bảng mapping

| Quan sát (vòng 08) | Mapping → hệ thông số hiện có | Ghi chú |
|---|---|---|
| Đoạn A: hai đội quanh vòng tròn giữa sân 6 frame, bóng không phân giải chắc, carrier UNKNOWN (a_f0001–a_f0006) | Phase-of-play: cặp state CHƯA PHÂN LOẠI ĐƯỢC — không ép cặp giả; class file 61: BLANK; L0–L7: không có event sút/bàn/restart nào để tính | Cùng nguyên tắc với vòng 06 đoạn B (bóng không phân giải chắc + cầu môn ngoài frame → không ép cặp) |
| Đoạn A: tư thế giống chase ở a_f0005–a_f0006 (người sau đuổi người trước, 2 frame cùng hướng) nhưng bóng + carrier không phân giải chắc | Pressing 34: KHÔNG ghi thành episode — chỉ ghi flag ứng viên "chase-like posture"; episode 5m: BLANK; khoảng cách mét: BLANK | Xem § bổ sung S1: tiêu chí episode chase cần đủ 3 điều kiện, đoạn này chỉ đủ 1 (tư thế) |
| Đoạn A: vị trí giữa sân thay vì biên phải như dossier § W5; carrier City không xác định được | KHÔNG mapping sang dossier W5 như sự thật đã xác nhận; ghi độ lệch + chuyển pool kiểm chứng pass 2 | Mâu thuẫn/độ lệch chi tiết thứ ba trong cycle sau vụ giơ tay W7 (vòng 06) và số áo W4 (vòng 07): pattern là dossier có thể lệch actor/vị trí ở các chi tiết nhỏ |
| Đoạn B: Liverpool ở 1/3 sân City suốt 11 frame, không bóng vào vòng cấm chắc chắn, không sút (b_f0001–b_f0011) | Phase-of-play: FINAL-THIRD PROBING — khớp dossier L12 (probing = giữ bóng/chờ ở final-third, chưa xuyên line; penetration = bóng vào vòng cấm/cầu môn) | Ca xác nhận độc lập cho L12 ở cuối trận, sau vòng 06 đoạn A (PROBING vs COMPACT BLOCK) |
| Đoạn B: City cụm goal-side gần vòng cấm/arc suốt 11 frame, 0 lần rời block (b_f0001–b_f0011) | Phase-of-play: DEEP COMPACT BLOCK — khớp dossier L14 (đa số visible ở 1/3 sân nhà + goal-side + gần vòng cấm mình); sâu hơn COMPACT BLOCK ở vòng 06 đoạn A | Ca xác nhận độc lập thứ hai cho L14; phân biệt DEEP vs COMPACT bằng độ sâu (sát vòng cấm) chứ không chỉ bằng số cầu thủ |
| Đoạn B: nhiều cầu thủ dáng thẳng, không tư thế sprint rõ trong frame rộng (b_f0001–b_f0011) | Energy/fatigue-visible: BLANK — dáng thẳng trong frame tĩnh không bằng tốc độ đo được; walking share / hands-on-hips: KHÔNG ĐO ĐƯỢC ở 360p + 1fps | Xác nhận lại giới hạn dossier § W8: muốn học fatigue-visible phải có clip liên tục (xem S2) |
| Đoạn B: hình áo xanh lá gần cầu môn phải-trên (b_f0001–b_f0011) | GK: CHƯA XÁC NHẬN — không mapping sang vị trí GK, set/dive hay save probability; mọi chỉ số GK từ đoạn B = BLANK | Cùng mức với vòng 06/07 ("nghi GK nhưng không xác nhận được") |
| Cả hai đoạn: 0 sút, 0 bàn, 0 restart, 0 cutaway | L0–L7: không có event sút/bàn nào để tính; L15 (≤1 presser ở frame sút) không kiểm chứng được trong vòng này; shot classification (dossier L17): 17/17 frame là góc rộng live, không có cutaway để loại | Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC; tỉ số chung cuộc: UNKNOWN |
| Cả hai đoạn: chữ trên board quảng cáo (betway, Emirates, ALDAR, Mandarin Oriental Abu Dhabi) | KHÔNG mapping sang dữ liệu trận đấu (dossier L18: board ad ≠ dữ liệu) | Loại ra khỏi mọi bảng số liệu |

## § bổ sung — thông số / quy trình mới chỉ khi quan sát đòi hỏi

### S1 — Tiêu chí "transition chase episode" (nguồn: A-E3 vòng này + dossier L3/L10)

- Nội dung: một chuỗi frame chỉ được ghi là TRANSITION CHASE episode khi đủ cả 3 điều kiện: (a) carrier xác định được (đội + vị trí tương đối, bóng phân giải chắc gần chân carrier); (b) chaser ở phía sau carrier, cùng hướng di chuyển, qua ≥2 frame liên tiếp; (c) chaser đang ở ngoài cự ly tranh chấp nhưng đang thu hẹp khoảng cách (hoặc ít nhất không bị bỏ xa) — nếu không đo được mét ở 360p thì ghi "khoảng cách mét BLANK, episode ở mức định tính".
- Cách đo: đếm frame cận/rộng còn thấy bóng + cả hai người (như tiêu chí cận live ở vòng 07 S3); tư thế giống chase ở 1–2 frame mà bóng không phân giải chắc chỉ ghi là "chase-like posture (ứng viên)", không ghi thành episode.
- Áp dụng cho vòng này: đoạn A chỉ đủ (b) ở mức tư thế trong 2 frame, thiếu (a) và (c) đo chắc → không phải episode. Dossier L3 (chase là tiền trạng thái trước episode 5m) và L10 (chase at sprint from behind là locomotion state cần có) vẫn giữ nguyên, nhưng vòng này chưa cung cấp được ca đo chắc cho cả hai — cần clip liên tục quanh t=3000–3005 ở pass 2.
- Áp dụng cho engine: module pressing không được tạo episode chase từ tư thế đơn lẻ không có bóng; nếu engine sinh chase từ vị trí tương đối mà không kiểm tra bóng thì sẽ sinh episode rác giống lỗi cutaway (L17).

### S2 — Giới hạn fatigue-visible ở frame tĩnh (xác nhận lại dossier § W8, nguồn: B-E4 vòng này)

- Nội dung: không suy tốc độ, walking share hay hands-on-hips từ dáng thẳng trong frame tĩnh 1fps. Dáng thẳng là quan sát tư thế, không phải đo tốc độ; cầu thủ đứng thẳng vẫn có thể đang di chuyển chậm, và cầu thủ nghiêng người vẫn có thể đang đứng yên sau một pha chạy.
- Cách đo đúng (cho pass 2 hoặc trận sau): clip liên tục + đo displacement từng cầu thủ qua nhiều frame (hoặc tracking nếu có), rồi mới tính walking share / sprint share; frame rời 1fps chỉ dùng để ghi tư thế, không dùng để tính tốc độ.
- Hệ quả: mọi chỉ số energy từ vòng 08 = BLANK; không ghi "cuối trận đã mệt" hay "cuối trận không mệt" từ đoạn B.

### S3 — Lưu ý cho pass 2 P2-1 (so sánh 3 bàn Haaland — nguồn: vòng 04)

- Nội dung: pass 2 P2-1 trong CYCLE.md ghi "so sánh 3 bàn Haaland", nhưng từ vòng 04, bàn 3 đã tách khỏi nhóm Haaland (scorer số 42 HIGH-theo-ăn-mừng, dạng SEMENYO, chưa frame-proven). P2-1 vì vậy phải so sánh 3 bàn Haaland thật (t≈2286, t≈2806, t≈3586) và xử lý bàn 3 (t≈3155) như một ca riêng, không gộp vào nhóm Haaland.
- Cách đo: P2-1 kiểm chứng lại cho mỗi bàn: số presser trực tiếp ở frame sút/bóng bay, số cover goal-side trong frame, vị trí GK (set/dive/chưa quan sát) — theo bảng đã có ở vòng 01–04; bàn nào thiếu frame sút (bàn 2) thì ghi THIẾU, không bù bằng bàn khác.

### S4 — Không bổ sung thông số mới nào khác trong vòng này

- Các quan sát còn lại của vòng 08 đều đã có mapping (PROBING, DEEP COMPACT BLOCK, chase-like posture, partial shape, board ad, GK chưa xác nhận). Không cần thang đo mới ngoài S1–S3.
