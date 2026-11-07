# Vòng 06 — Bảng mapping quan sát → thông số (đoạn 900–905 + 5100–5110, W2 + W7)

## Bảng mapping

| Quan sát (vòng 06) | Mapping → hệ thông số hiện có | Ghi chú |
|---|---|---|
| Đoạn A: đỏ cầm bóng ở 1/3 sân phía cầu môn trên-trái, bóng ngang/vào trong tới mép arc, không xuyên line, không vào vòng cấm, không sút (a_f0001–a_f0006) | Phase-of-play: FINAL-THIRD PROBING — tiêu chí L12 (dossier): probing = giữ bóng ở final-third, chưa xuyên line, chưa vào vòng cấm; khác PENETRATION (bóng đi thẳng vào vòng cấm/cầu môn, vòng 01) | Ca xác nhận độc lập thứ hai cho L12 sau vòng 01 (đối chứng probing vs penetration) |
| Đoạn A: xanh nhạt luôn goal-side, nén gần vòng cấm/arc, 0 lần rời block press trong 6 frame | Phase-of-play: COMPACT BLOCK — tiêu chí L14 (dossier): đa số visible ở gần vòng cấm mình + goal-side + nén hẹp; pressing 34: press-out count = 0 (ca âm tính bổ sung cho catalog trigger, pass 2 P2-4) | Khớp dossier § W2 cả hai phía độc lập |
| Đoạn A: cầu thủ nằm sân gần arc (a_f0004), nguyên nhân UNKNOWN | Không mapping sang phạm lỗi/chấn thương/diving — thiếu dữ liệu; ghi UNKNOWN theo luật trung thực (tương tự peak 1030 trong dossier: 1 frame không đủ kết luận) | Không dùng làm dữ liệu foul/injury cho engine |
| Đoạn A: hình áo xanh lá nhỏ gần đường cầu môn (a_f0001–a_f0003) | GK: CHƯA XÁC NHẬN — không mapping sang vị trí GK, tư thế set/dive hay save probability; mọi chỉ số GK từ đoạn A = BLANK | Khác vòng 01–04 (GK có frame set/dive ở các mức khác nhau); đây là mức thứ năm: "nghi GK nhưng không xác nhận được" |
| Đoạn B: 11 frame chỉ thấy giữa sân (vòng tròn giữa sân), không cầu môn nào, bóng không phân giải chắc | Phase-of-play: CHƯA PHÂN LOẠI ĐƯỢC — không ép mapping sang PROBING/BLOCK/BUILD-UP/CONTAINMENT; shape 55: chỉ ghi "partial shape, midfield spread" (theo L8: shape từ broadcast không dùng làm formation khi thiếu vị trí) | Ca giới hạn phương pháp: 1fps/360p không đủ đọc phase khi camera ở giữa sân |
| Đoạn B: cầu thủ xanh nhạt giơ tay ngang (b_f0010–b_f0011 ≈5109–5110), không cụm ăn mừng, không bóng trong lưới | Atlas/behavior: COMMUNICATION GESTURE (ứng viên, dossier L11) — hành vi cho tầng brain, không cần clip mocap; outcome = UNKNOWN; KHÔNG mapping sang ăn mừng bàn thắng | Mâu thuẫn actor với dossier § W7 (ghi Liverpool giang tay) — xem § bổ sung S2 |
| Cả hai đoạn: 0 sút, 0 bàn, 0 restart | L0–L7: không có event sút/bàn nào để tính; L15 (≤1 presser ở frame sút) không kiểm chứng được trong vòng này; energy: không đo được (360p + frame rời, như W8 trong dossier) | Bàn Liverpool: KHÔNG QUAN SÁT ĐƯỢC; tỉ số chung cuộc: UNKNOWN |
| Cả hai đoạn: chữ trên board quảng cáo (betway, C.P. COMPANY, etisalat, GO FOR MORE) | KHÔNG mapping sang dữ liệu trận đấu (dossier L18: board ad ≠ dữ liệu) | Loại ra khỏi mọi bảng số liệu |

## § bổ sung — thông số / quy trình mới chỉ khi quan sát đòi hỏi

### S1 — Quy tắc "kiểm chứng cửa sổ" cho pass 1 (quy trình, nguồn: lệch W7 vòng này)

- Nội dung: khi frame 1fps của một cửa sổ pass 1 không khớp nhãn dossier (ở đây: W7 ghi final-third/block nhưng 11 frame chỉ thấy giữa sân), vòng đó PHẢI ghi "nhãn chưa xác nhận trong cửa sổ này" và chuyển cửa sổ sang pool kiểm chứng lại bằng clip liên tục (pass 2), thay vì hoặc ép nhãn theo dossier hoặc kết luận dossier sai.
- Cách đo: đối chiếu 3 điểm — (a) có cầu môn nào lọt frame không, (b) bóng có phân giải chắc không, (c) actor của cử chỉ đặc biệt là áo màu nào. Thiếu (a)+(b) thì phase = CHƯA PHÂN LOẠI ĐƯỢC.
- Áp dụng ngay: cửa sổ 5100–5110 vào pool kiểm chứng lại của pass 2 (cùng với P2-2 kickoff và P2-4 trigger).

### S2 — Actor của communication gesture phải ghi theo màu áo frame, không theo dossier (nguồn: b_f0010–b_f0011 vs dossier § W7)

- Nội dung: cử chỉ giơ tay ở ~5109–5110 trong frame vòng này thuộc về cầu thủ ÁO XANH NHẠT, trong khi dossier § W7 ghi cầu thủ Liverpool (áo đỏ) giang tay ở t=5110. Hai khả năng còn mở: lệch mẫu 1 giây (frame dossier khác giây với frame vòng này) hoặc hai cử chỉ khác nhau trong cùng tình huống.
- Cách đo: phía chiến thuật đối chiếu lại frame gốc của họ cho t=5110 (độ phân giải, giây chính xác, màu áo actor); cho tới khi đối chiếu xong, gesture này ghi actor = "áo xanh nhạt (frame vòng 06)", không gộp với gesture "Liverpool" của dossier.
- Không bịa: không ghi đây là appeal xin penalty hay tín hiệu đồng đội — nội dung = UNKNOWN.

### S3 — Không bổ sung thông số mới nào khác trong vòng này

- Các quan sát còn lại của vòng 06 đều đã có mapping (L12 probing, L14 block, L8 partial shape, L11 gesture, L18 board ad, pressing 34 count = 0). Không cần thang đo mới; vòng này chỉ bổ sung quy trình S1 và quy tắc actor S2.
