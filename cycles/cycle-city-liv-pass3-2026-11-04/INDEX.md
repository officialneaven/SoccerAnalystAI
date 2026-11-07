# INDEX — Cycle pass 3 Man City vs Liverpool (2026-11-04)

- File chốt: `CLOSING-pass3.md` (2026-11-04, sau khi cả 5 hạng mục xong). Cycle vẫn ☐ Not done cho vòng lặp đầy đủ (chưa LAP-10X, chưa audit theo vòng, chưa QC độc lập).
- Kế hoạch: `CYCLE.md` (thứ tự C1 → C2 → C3 → C4 → C5 → CLOSING-pass3.md).
- Nguồn: video 5628s, 640×360, KHÔNG scorebug, KHÔNG đồng hồ — chỉ dùng thời gian video.

## Hạng mục đã xong

| Hạng mục | Thư mục | File | Ghi chú |
|---|---|---|---|
| C1 — L15 bàn 2 + bàn 3, ứng viên class đường đưa bóng cuối | `pass3-C1/` | 4 .md + 60 crop cầu môn 3× = 64 file | Xong 2026-11-04 ~01:32. Đọc lại hg2/hg3 5fps, không tách lại. Kết quả: shot-frame BLANK cả 2 bàn → L15 BLANK toàn bộ (5fps không cứu được). Bàn 3: chấm trắng ở crop f11 (3151.0) KHÔNG phải bóng trong lưới — bóng vẫn sống tới f22 (3153.2) rồi mới cắt ăn mừng f23; đọc "0 cover ở frame bóng bay" của vòng 04 vẫn chưa được xác nhận (không bị bác hoàn toàn). Scorer bàn 3 giữ HIGH-theo-ăn-mừng (#42, không nâng cấp). Đường đưa bóng cuối: ứng viên FINAL-THIRD (into-box / cross-ứng-viên) cả 2 bàn; CROSS vẫn mở. GK dive cả 2 bàn = chưa quan sát. Lỗ hổng cấu trúc: 0.2s giữa frame live cuối và frame ăn mừng đầu nuốt mất cú sút cả 2 bàn. |
| C2 — Ứng viên transition chase W5 3000–3005 | `pass3-C2/` | 4 .md + 49 ảnh (22 frame 2fps + 15 frame 5fps + 10 crop + 2 tile) = 53 file | Xong 2026-11-04 ~01:31. Verdict: KHÔNG PHẢI CHASE — cả 3 điều kiện S1 đều không đạt; khoảng cách cặp tiền cảnh GIÃN RA (đỏ vượt lên trước-phải 3004.5, bỏ xa 3005.0), không thu hẹp. Nhãn đúng: "chạy song song rồi phân kỳ". Dossier W5 đúng một nửa (có đỏ sprint) nhưng sai 2 điểm: bóng ở giữa sân (không phải biên phải) và đỏ không đuổi City. |
| C3 — Gesture W7 + nhãn cửa sổ 5100–5110 | `pass3-C3/` | 4 .md + 50 ảnh (20 frame 2fps + 20 frame 5fps + 8 crop + 2 tile) = 54 file | Xong 2026-11-04 ~01:32. Gesture t≈5110: actor áo XANH NHẠT = City (đỉnh 5110.0, crop xác nhận), số áo/tên/nội dung BLANK; sau gesture không ai press, cụm giữ shape. Bẫy đã loại: tay giang ở 5102.0–5102.5 là của TRỌNG TÀI áo đen, không phải cầu thủ. Vùng bóng rời final-third giữa 5101.0–5101.5 (sớm hơn mốc "từ 5102" của vòng 06); bằng chứng trình bày cho cả hai phương án nhãn (một cặp vs hai lát cắt), lát 2 chưa có tên state chứng minh được — quyết thuộc về ba. |

| C4 — Carrier W4 "2x" + outcome pha 1v1, 2395–2405 | `pass3-C4/` | 4 .md + 73 file work (22 frame 2fps + 35 frame 5fps + 14 crop + 2 sheet) = 77 file | Xong 2026-11-04 ~01:32. Số áo ĐÃ PHÂN XỬ: **22** (7 frame lưng áo đọc chắc độc lập, chữ số thứ hai giống hệt chữ số đầu, không phải dạng hai vòng của "3"; 2 crop đầu bị lệch đã tách lại bản rộng và ghi rõ). Tên carrier vẫn BLANK. Outcome phân loại VẪN BLANK (cú chạm tách bóng không lọt frame, không thấy người nhận/sút/tắc/lỗi), nhưng quan sát được: carrier thoát press không bị lấy bóng (dispossession = 0 tới frame live cuối), presser chới với/tụt lại 2401.2–2401.8, bóng tách khỏi chân và rời frame 2402.2–2402.8 trong khi carrier bước chậm/đứng lại. Presser ≠ KHUSANOV 45 (cấm kết luận từ cutaway). |

| C5 — Mâu thuẫn 3720, sau bàn 4, 3676–3720 | `pass3-C5/` | 4 .md + 160 ảnh (88 frame 2fps + 50 frame 5fps + 18 tile + 4 crop) = 164 file | Xong 2026-11-04 ~01:33. Live hai đoạn rời: 3676–3694.8 final-third/vòng cấm phải, cutaway khán đài ~17s (3695.0–3711.8), live lại 3712.0–3722.0 toàn giữa sân. Tại đúng 3720.0: giữa sân, không cầu môn/vòng cấm, hai đội dàn đều, không pressing sprint — lãnh thổ/shape ủng hộ BUILD-UP hơn PROGRESSION rõ rệt, NHƯNG possession tại 3720 = BLANK (bóng không phân giải chắc) nên chưa đóng hoàn toàn. Switch + lý do chuyển phase VẪN BLANK (thay đổi nằm trong khoảng cắt 3694.8–3712.0). Giả thuyết cần kiểm tra: PROGRESSION thuộc đầu cửa sổ, có thể bị ghi nhầm mốc sang 3720. State City tại 3720: "MIDFIELD SHAPE, KHÔNG PRESSING QUAN SÁT ĐƯỢC" (goal-side + tên block BLANK). |

## Hạng mục còn lại

- Không còn hạng mục nào. CLOSING-pass3.md đã viết (tổng cycle 415 file — đã kiểm chứng 2026-11-04).
