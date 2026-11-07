# Timing Metrics — catalog để "mổ" performance

Mục tiêu của ba: từ hàng trăm thông số, đánh giá được cầu thủ đủ tốt chưa,
tròn vai chưa, tại sao chậm, tại sao chuyền về. File này là CATALOG và
MẪU ĐỊNH NGHĨA, không phải dữ liệu thật. Không metric nào ở đây có số
liệu — số liệu chỉ có sau khi sim chạy và fixture test xong ở Gate 0 trở đi.

## Mẫu định nghĩa bắt buộc cho mỗi metric

Mỗi metric khi điền phải có đủ:
- Tên, nhóm, cấp độ (đội / phase / cầu thủ / role).
- START event, STOP event, đơn vị (giây, số lần, %, mét, lần/trận).
- Loại: observed (đo trực tiếp) / derived (công thức có version) /
  inferred (suy luận, ghi confidence).
- Filter: theo zone, phase, đối thủ, tỉ số, thời gian trận (nếu áp dụng).
- Câu hỏi nó trả lời, và kiểm tra tiếp theo khi metric lệch.

Ví dụ mẫu (khung, chưa có số):
- Ball recovery time: START = event kiểm soát cuối của đội vừa mất bóng;
  STOP = event kiểm soát đầu của lần kiểm soát tiếp theo của chính đội đó;
  giữa 2 mốc có thể có lần kiểm soát của đối thủ và/hoặc state In Contest.
  Filter theo zone mất bóng, phase, và số người tham gia counterpress.

## Nhóm 1 — Mất bóng và giành lại (trả lời: mất bao lâu thì giành lại được?)

1. Ball recovery time (đội, theo zone, theo phase)
2. Ball recovery time khi counterpress vs khi retreat về block
3. Thời gian từ mất bóng tới lần press đầu tiên
4. Thời gian từ mất bóng tới khi về đủ shape phòng ngự
5. Số lần counterpress thành công / thất bại, thời gian mỗi lần
6. Thời gian đối thủ giữ bóng sau khi đội mất bóng, trước khi đội giành lại
7. Forced turnovers: số lần, zone, cầu thủ áp sát, cầu thủ hưởng lợi
8. Thời gian từ forced turnover tới cú sút / bàn của đội giành bóng
9. Regain by zone: giành lại ở defensive / middle / final third, mỗi zone
   bao nhiêu lần, bao lâu
10. Regain by phase: high press / mid block / low block, mỗi phase bao lâu

## Nhóm 2 — Tấn công và bàn thắng (trả lời: tấn công bao lâu thì có bàn?)

11. Thời gian từ build-up tới final third entry
12. Thời gian từ final third entry tới cú sút
13. Thời gian từ final third entry tới bàn (khi có bàn)
14. Thời gian một đợt tấn công (từ giành bóng tới mất bóng / sút / bàn)
15. Số đợt tấn công, số đợt tới final third, số đợt tới sút, số đợt tới bàn
16. Thời gian từ sút tới bàn tiếp theo / tới mất bóng (rebound chain)
17. Final third entries theo 5 kênh, mỗi kênh bao nhiêu lần, bao lâu
18. Line breaks: số lần vượt tuyến, tuyến nào, hướng nào (xuyên / vòng /
   vượt trên), nhận bóng trong hay ngoài team shape
19. Receptions behind midfield line, behind defensive line, mỗi loại bao
   nhiêu lần, dẫn tới sút/bàn bao nhiêu lần
20. xG tích lũy theo thời gian, xG mỗi đợt tấn công, xG mỗi final third entry

## Nhóm 3 — Phản công (trả lời: bao lâu thì phản công, từ phản công tới bàn?)

21. Thời gian từ giành bóng tới lần chuyền/carry đầu tiên hướng lên
22. Thời gian từ giành bóng tới final third entry trong phản công
23. Thời gian từ giành bóng tới cú sút trong phản công
24. Thời gian từ giành bóng tới bàn trong phản công
25. Tốc độ phản công: khoảng cách tiến bóng / thời gian, số cầu thủ tham gia
26. Phản công thành công / thất bại, lý do dừng (mất bóng, bị chặn, chậm
   lại thành settled attack)
27. Thời gian đối thủ recovery trong phản công của đội mình, và ngược lại
28. Attacking transition duration: từ giành bóng tới ổn định shape tấn công
29. Defensive transition duration: từ mất bóng tới ổn định shape phòng ngự
30. Counterpress duration: từ mất bóng tới khi counterpress dừng

## Nhóm 4 — Press và block (trả lời: press bao lâu, block giữ được bao lâu?)

31. Press duration: từ trigger tới turnover / sút / thoát press
32. Press success rate theo thời gian press (dưới X giây vs trên X giây —
   X chốt ở Gate 0, không đoán ở đây)
33. Pressing distance và approach angle tại mốc bắt đầu / mốc kết thúc
34. Press coordination: số người đúng vai trò, lane blocked, khoảng cách cover
35. Thời gian giữ high block / mid block / low block, mỗi block bao nhiêu lần
36. Thời gian từ khi đối thủ vào final third tới khi đội giành bóng / bị sút
37. Line height theo thời gian, team length theo thời gian, compactness
   theo thời gian (trung bình theo phase và theo third bóng đang ở)
38. Thời gian một cầu thủ rời vị trí để press, và thời gian về lại vị trí
39. Cover time: thời gian cầu thủ giữ cover trước khi chuyển sang duel/mark
40. Pressure on ball: moderate vs heavy, theo khoảng cách, góc, số người

## Nhóm 5 — Cầu thủ và vai trò (trả lời: tròn vai chưa, tại sao chậm/chuyền về?)

41. Role compliance %: thời gian làm đúng nhiệm vụ role / tổng thời gian
   trong điều kiện phù hợp (không phạt cầu thủ rời vị trí để cover đúng)
42. Time in position vs time out of position, theo role và phase
43. Time late to cover: từ khi đồng đội press tới khi cầu thủ vào vị trí cover
44. Time to recover shape sau transition, theo từng cầu thủ
45. Pass back count và lý do (theo decision trace, KHÔNG suy diễn):
   - Không có phương án chuyền lên (không receiver trống, lane bị khóa)
   - Bị áp sát heavy, không đủ thời gian xử lý
   - Instruction yêu cầu giữ bóng / chờ đồng đội lên
   - Vi phạm instruction thật (có phương án lên nhưng vẫn chuyền về)
   Mỗi lý do là một metric riêng, đếm riêng, không gộp thành "chuyền về = sợ".
46. Chậm ở khâu nào: nhận bóng -> quyết định -> thực thi, mỗi khâu bao lâu
47. Duel win rate theo zone, theo phase, theo đối thủ trực tiếp
48. Distance covered, sprints, thời gian ở tốc độ cao, theo phase
49. Fatigue theo thời gian (nếu scope hỗ trợ) và ảnh hưởng tới các metric trên
50. Decision trace hit rate: số quyết định có trace đầy đủ / tổng quyết định

## Nhóm 6 — Đội hình và khoảng trống (liên kết với overlay file 05)

51. Team shape theo thời gian: shape thực tế (không phải sơ đồ giấy) theo
   phase, theo third, theo tỉ số
52. Line gaps: khoảng cách giữa các tuyến theo thời gian
53. Width và depth của đội theo thời gian
54. Space exposure: khoảng trống đối thủ khai thác được, vị trí, thời gian
55. Ball-side overload: số cầu thủ phía bóng so với phía xa, theo thời gian
56. Between-the-lines receptions: số lần, vị trí, dẫn tới gì
57. Half-space usage: số lần tấn công qua half-space trái/phải, hiệu quả
58. Zone 14 entries và kết quả sau đó
59. Overload to isolate: số lần tạo overload một phía để isolate phía còn lại
60. Rest defence: số cầu thủ ở lại phía sau khi tấn công, vị trí, thời gian

## Cách mở rộng lên hàng trăm metric (không cần viết hết ở đây)

Mỗi metric gốc ở trên x filter (zone x phase x role x đối thủ x tỉ số)
đã tạo ra hàng trăm biến thể. Ví dụ: ball recovery time x 3 zone x 6 phase
x 2 đội = 36 metric con. Gate 0 chỉ cần chốt: (a) danh sách metric gốc,
(b) filter nào được dùng, (c) công thức và fixture cho từng metric gốc.
Không được tạo metric con bằng cách nhân filter rồi ghi số liệu chưa đo.

## Quy tắc kết luận performance

- Metric lệch chưa đủ kết luận cầu thủ tệ: phải mở decision trace, xem
  candidate actions, scoring factors, instruction, trigger, và ngữ cảnh
  (pressure, cover, transition risk) tại thời điểm đó.
- Vi phạm chỉ được kết luận khi rule và ngữ cảnh chứng minh, không kết
  luận từ một vị trí khác chỉ đạo.
- Mọi metric inferred phải ghi confidence, không ghi thành observed.
