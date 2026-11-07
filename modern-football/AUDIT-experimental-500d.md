# Audit bổ sung 500 chiều — Cơ chế vị trí thử nghiệm (EXPERIMENTAL)

Ngày: 2026-10-30. Lệnh của ba: suy luận 500 chiều tư duy để đánh giá bổ sung, audit tiếp.
Đối tượng audit: BẢN NHÁP spec vị trí thử nghiệm (chưa khóa, chưa thành file 66, đang chờ ba sửa).
Bản này là BẢN AUDIT BỔ SUNG, không phải luật. Chưa qua QC độc lập.

## Cách đọc

- Mỗi chiều là một câu hỏi đánh giá riêng biệt. Trạng thái trong nháp:
  - ĐÃ CÓ: nháp đã xử lý.
  - MỘT PHẦN: có khung hoặc có ở nơi khác trong hệ nhưng chưa vào cơ chế thử nghiệm.
  - THIẾU: chưa có gì.
  - SAI: nháp xử lý sai, cần sửa (xem kết luận).
- Đếm: 500 chiều, 12 họ. Con số 500 được cấu thành từ các họ dưới đây, không đếm trùng:
  F1 52 thuộc tính + F2 32 trait (16 mapping + 16 hành vi sim) + F3 8 chân/thể hình
  + F4 20 trạng thái/phong độ + F5 75 sàn vị trí (15 vị trí × 5 sàn) + F6 75 fit theo phase (15 × 5)
  + F7 40 chiến thuật + F8 50 đồng đội/chemistry + F9 44 đối đầu (11 vị trí đối thủ × 4 matchup)
  + F10 22 bối cảnh trận + F11 50 dữ liệu/đo lường/sim + F12 32 quản trị/quyết định = 500.

## Kết luận audit (đọc trước bảng)

1. **Lỗi nặng nhất: EXP vượt điểm vị trí tự nhiên.** Bruno Fernandes ML 88.2 > AMC tự nhiên 80.0;
   Zirkzee MC 88.5 > STC tự nhiên 65.5. Công thức nói cầu thủ đá vị trí chưa từng đá giỏi hơn
   vị trí ruột, chỉ nhờ cộng trait +8. Cần luật chặn hoặc đo EXP tương đối với điểm tự nhiên.
2. **Không có sàn (floor).** ROLE_ATTRIBUTES là trung bình có trọng số: điểm mạnh bù được điểm yếu
   chí mạng. Bruno tackling 8 / marking 3 / positioning 7 không hiện trong điểm ML; Zirkzee
   tackling 6 / marking 6 / positioning 6 không hiện trong điểm MC. Vị trí thử nghiệm cần sàn
   theo từng vị trí, không chỉ trung bình.
3. **Chỉ số là hàm của bối cảnh, không phải hằng số.** Số advanced không có tag chiến thuật; cầu thủ
   chỉ đạt chỉ số đó với dạng chiến thuật đó. EXP tĩnh từ thuộc tính + trait tối đa chỉ là vòng
   sàng lọc; verdict thật phải tính theo ngữ cảnh (cầu thủ × vị trí × phase × chiến thuật × đồng
   đội × đối thủ × bối cảnh trận).
4. **Chemistry và matchup = 0.** Grep toàn hệ không có chemistry/partnership/matchup. Liberation
   (file 53) đo giải thoát, không đo ăn ý. Cần định nghĩa mới cả hai trước khi verdict có nghĩa.
5. **Phần trait của EXP không test được.** Sim không có field traits, không có hành vi trait. Test sim
   hiện tại chỉ kiểm chứng phần thuộc tính. Muốn test trait thật phải thêm hành vi trait vào sim
   (hạng mục riêng, chưa có trong nháp).
6. **Tập validation hồi cứu bị bỏ qua.** Cầu thủ natural X + accomplished Y là bằng chứng lịch sử đổi
   vị trí thành công. Trước khi tốn 600 trận sim (30 cặp × 20 seed), calib công thức trên tập này:
   EXP có dự đoán được accomplished positions không? Nháp chưa làm bước này.
7. **Đo cho vị trí biên đang hỏng trong sim.** widePass/cutback = 0, carrier bị kéo về giữa — test sim
   cho ML/WBL/AML/AMR không đo được đúng chỉ số đích. Sửa sim trước hoặc ghi rõ giới hạn đo.
8. **Multiple testing.** 30 cặp ứng viên, verdict theo trung bình mù sẽ có false positive. Test cần
   khoảng tin cậy, ngưỡng delta rõ ràng, và hiệu chỉnh khi test nhiều cặp.
9. **Ưu tiên test theo nhu cầu đội, không theo EXP cao nhất.** Ghép với file 64 (damage theo đội): test
   vị trí đội đang thiếu trước. EXP 95 của một cầu thủ ở vị trí đội đã mạnh là ít giá trị hơn
   EXP 82 ở vị trí đội đang thủng.
10. **Fit phải theo từng phase.** Một nhãn vị trí duy nhất là sai với luật file 55: vị trí/role ghi theo
    từng phase. Cầu thủ có thể hợp vị trí đó ở buildup nhưng vỡ ở establishedDefence.

## Bảng 500 chiều

| Mã | Họ | Chiều đánh giá | Trạng thái trong nháp | Ghi chú |
|---|---|---|---|---|
| C001 | F1 thuộc tính nền | Thuộc tính crossing: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C002 | F1 thuộc tính nền | Thuộc tính dribbling: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C003 | F1 thuộc tính nền | Thuộc tính finishing: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C004 | F1 thuộc tính nền | Thuộc tính heading: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C005 | F1 thuộc tính nền | Thuộc tính long_shots: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C006 | F1 thuộc tính nền | Thuộc tính marking: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C007 | F1 thuộc tính nền | Thuộc tính off_the_ball: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C008 | F1 thuộc tính nền | Thuộc tính passing: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C009 | F1 thuộc tính nền | Thuộc tính penalty_taking: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C010 | F1 thuộc tính nền | Thuộc tính tackling: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C011 | F1 thuộc tính nền | Thuộc tính vision: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C012 | F1 thuộc tính nền | Thuộc tính handling: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C013 | F1 thuộc tính nền | Thuộc tính aerial_reach: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C014 | F1 thuộc tính nền | Thuộc tính command_of_area: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C015 | F1 thuộc tính nền | Thuộc tính communication: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C016 | F1 thuộc tính nền | Thuộc tính kicking: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C017 | F1 thuộc tính nền | Thuộc tính throwing: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C018 | F1 thuộc tính nền | Thuộc tính anticipation: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C019 | F1 thuộc tính nền | Thuộc tính decisions: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C020 | F1 thuộc tính nền | Thuộc tính one_on_ones: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C021 | F1 thuộc tính nền | Thuộc tính positioning: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C022 | F1 thuộc tính nền | Thuộc tính reflexes: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C023 | F1 thuộc tính nền | Thuộc tính first_touch: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C024 | F1 thuộc tính nền | Thuộc tính technique: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C025 | F1 thuộc tính nền | Thuộc tính flair: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C026 | F1 thuộc tính nền | Thuộc tính corners: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C027 | F1 thuộc tính nền | Thuộc tính teamwork: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C028 | F1 thuộc tính nền | Thuộc tính work_rate: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C029 | F1 thuộc tính nền | Thuộc tính long_throws: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C030 | F1 thuộc tính nền | Thuộc tính eccentricity: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C031 | F1 thuộc tính nền | Thuộc tính rushing_out: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C032 | F1 thuộc tính nền | Thuộc tính punching: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C033 | F1 thuộc tính nền | Thuộc tính acceleration: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C034 | F1 thuộc tính nền | Thuộc tính free_kick_taking: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C035 | F1 thuộc tính nền | Thuộc tính strength: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C036 | F1 thuộc tính nền | Thuộc tính stamina: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C037 | F1 thuộc tính nền | Thuộc tính pace: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C038 | F1 thuộc tính nền | Thuộc tính jumping_reach: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C039 | F1 thuộc tính nền | Thuộc tính leadership: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C040 | F1 thuộc tính nền | Thuộc tính dirtiness: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C041 | F1 thuộc tính nền | Thuộc tính balance: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C042 | F1 thuộc tính nền | Thuộc tính bravery: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C043 | F1 thuộc tính nền | Thuộc tính consistency: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C044 | F1 thuộc tính nền | Thuộc tính aggression: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C045 | F1 thuộc tính nền | Thuộc tính agility: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C046 | F1 thuộc tính nền | Thuộc tính important_matches: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C047 | F1 thuộc tính nền | Thuộc tính injury_proneness: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C048 | F1 thuộc tính nền | Thuộc tính versatility: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C049 | F1 thuộc tính nền | Thuộc tính natural_fitness: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C050 | F1 thuộc tính nền | Thuộc tính determination: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C051 | F1 thuộc tính nền | Thuộc tính composure: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C052 | F1 thuộc tính nền | Thuộc tính concentration: nhu cầu ở vị trí đích vs giá trị cầu thủ, có sàn không? | MỘT PHẦN | Nháp chỉ dùng thuộc tính chính trong ROLE_ATTRIBUTES, không xét hết 52 và không đặt sàn. |
| C053 | F2 trait | Trait runs_with_ball_often: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C054 | F2 trait | Trait runs_with_ball_often: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C055 | F2 trait | Trait gets_forward_whenever_possible: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C056 | F2 trait | Trait gets_forward_whenever_possible: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C057 | F2 trait | Trait tries_killer_balls_often: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C058 | F2 trait | Trait tries_killer_balls_often: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C059 | F2 trait | Trait knocks_ball_past_opponent: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C060 | F2 trait | Trait knocks_ball_past_opponent: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C061 | F2 trait | Trait comes_deep_to_get_ball: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C062 | F2 trait | Trait comes_deep_to_get_ball: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C063 | F2 trait | Trait tries_long_range_passes: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C064 | F2 trait | Trait tries_long_range_passes: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C065 | F2 trait | Trait dives_into_tackles: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C066 | F2 trait | Trait dives_into_tackles: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C067 | F2 trait | Trait runs_with_ball_through_centre: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C068 | F2 trait | Trait runs_with_ball_through_centre: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C069 | F2 trait | Trait dictates_tempo: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C070 | F2 trait | Trait dictates_tempo: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C071 | F2 trait | Trait shoots_from_distance: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C072 | F2 trait | Trait shoots_from_distance: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C073 | F2 trait | Trait moves_into_channels: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C074 | F2 trait | Trait moves_into_channels: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C075 | F2 trait | Trait runs_with_ball_down_left: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C076 | F2 trait | Trait runs_with_ball_down_left: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C077 | F2 trait | Trait avoids_using_weaker_foot: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C078 | F2 trait | Trait avoids_using_weaker_foot: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C079 | F2 trait | Trait runs_with_ball_down_right: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C080 | F2 trait | Trait runs_with_ball_down_right: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C081 | F2 trait | Trait likes_to_try_to_beat_offside_trap: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C082 | F2 trait | Trait likes_to_try_to_beat_offside_trap: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C083 | F2 trait | Trait crosses_early: bảng ủng hộ/mâu thuẫn theo vị trí đích | ĐÃ CÓ | Nháp §4 đã có bảng trait → vị trí. |
| C084 | F2 trait | Trait crosses_early: hành vi tương ứng trong sim để test được phần trait của EXP | THIẾU | Sim không có field traits, không mô hình hành vi trait — phần trait của EXP không kiểm chứng được. |
| C085 | F3 chân & thể hình | Chân trái (1–20): giá trị và vai trò ở vị trí đích | THIẾU | Nháp chưa dùng feet. |
| C086 | F3 chân & thể hình | Chân phải (1–20): giá trị và vai trò ở vị trí đích | THIẾU | Nháp chưa dùng feet. |
| C087 | F3 chân & thể hình | Chân thuận × biên trái: đá biên trái bằng chân nào thì hợp | THIẾU | Chỉ trait down_left/down_right chạm tới, chưa có luật chân thuận. |
| C088 | F3 chân & thể hình | Chân thuận × biên phải: đá biên phải bằng chân nào thì hợp | THIẾU | Như trên, cho biên phải. |
| C089 | F3 chân & thể hình | Chiều cao: nhu cầu theo vị trí đích (đặc biệt DC/STC/GK) | THIẾU | Chiều cao có trong DB nhưng không vào điểm. |
| C090 | F3 chân & thể hình | Chiều cao × không chiến: thắng không chiến kỳ vọng ở vị trí đích | THIẾU | heading/jumping có trong thuộc tính nhưng không gắn với chiều cao. |
| C091 | F3 chân & thể hình | Tránh chân yếu (avoids_using_weaker_foot): cờ cảnh báo biên + AMC | ĐÃ CÓ | Nháp §3 đã ghi 0 điểm + cờ cảnh báo. |
| C092 | F3 chân & thể hình | Hai chân cân bằng: cầu thủ hai chân đều có đảo được biên không | THIẾU | Chưa có luật hai chân. |
| C093 | F4 trạng thái & phong độ | Form grade hiện tại (S/A/B/C/D) | MỘT PHẦN | Khung form có, nhưng công thức điểm rơi phong độ vẫn chờ ba. |
| C094 | F4 trạng thái & phong độ | Điểm rơi phong độ: đang lên, đỉnh hay đang xuống | THIẾU | Công thức peak chưa có. |
| C095 | F4 trạng thái & phong độ | Độ dốc phong độ (trajectory slope) | MỘT PHẦN | L7 có slope nhưng chỉ 1 điểm mùa nên không tính được cho cầu thủ. |
| C096 | F4 trạng thái & phong độ | Condition (thể trạng) | THIẾU | Atomic có sharpness nhưng EXP không dùng. |
| C097 | F4 trạng thái & phong độ | Match sharpness (độ sắc bén thi đấu) | THIẾU | Như trên. |
| C098 | F4 trạng thái & phong độ | Đường cong mệt hiệp 1 vs hiệp 2 | THIẾU | Sim đo distH1/distH2 nhưng EXP không dùng. |
| C099 | F4 trạng thái & phong độ | Nguy cơ chấn thương (injury proneness, hidden) | THIẾU | Không có trong export 52 thuộc tính → BLANK. |
| C100 | F4 trạng thái & phong độ | Trạng thái chấn thương hiện tại | THIẾU | Không có trong dữ liệu. |
| C101 | F4 trạng thái & phong độ | Morale / tinh thần | THIẾU | Không có trong dữ liệu. |
| C102 | F4 trạng thái & phong độ | Consistency (ổn định, hidden) | THIẾU | Không có trong export → BLANK. |
| C103 | F4 trạng thái & phong độ | Important matches (đá trận lớn, hidden) | THIẾU | Không có trong export → BLANK. |
| C104 | F4 trạng thái & phong độ | Tuổi và đường cong tuổi | MỘT PHẦN | Nháp ghi CA/tuổi tham chiếu nhưng không vào điểm. |
| C105 | F4 trạng thái & phong độ | CA hiện tại | MỘT PHẦN | Như trên. |
| C106 | F4 trạng thái & phong độ | PA và khoảng CA–PA (dư địa phát triển) | THIẾU | Không vào điểm theo thiết kế, nhưng ảnh hưởng chọn test. |
| C107 | F4 trạng thái & phong độ | Số phút đã đá mùa này | THIẾU | Exposure của cầu thủ, chưa gắn vào EXP. |
| C108 | F4 trạng thái & phong độ | Exposure ở vai trò tương tự | THIẾU | Không có số phút theo vị trí trong export. |
| C109 | F4 trạng thái & phong độ | Lịch sử versatility (số vị trí đã đá) | MỘT PHẦN | natural + accomplished có trong DB nhưng chưa dùng làm bằng chứng thích nghi. |
| C110 | F4 trạng thái & phong độ | Personality (tính cách FM) | THIẾU | Có trong DB nhưng chưa dùng. |
| C111 | F4 trạng thái & phong độ | Leadership (đội trưởng / tổ chức) | THIẾU | Thuộc tính leadership có nhưng không gắn vị trí đích. |
| C112 | F4 trạng thái & phong độ | Teamwork × vị trí đích | MỘT PHẦN | Teamwork nằm trong một số ROLE_ATTRIBUTES nhưng không phải mọi vị trí. |
| C113 | F5 sàn vị trí | Vị trí GK — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C114 | F5 sàn vị trí | Vị trí GK — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C115 | F5 sàn vị trí | Vị trí GK — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C116 | F5 sàn vị trí | Vị trí GK — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C117 | F5 sàn vị trí | Vị trí GK — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C118 | F5 sàn vị trí | Vị trí SW — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C119 | F5 sàn vị trí | Vị trí SW — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C120 | F5 sàn vị trí | Vị trí SW — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C121 | F5 sàn vị trí | Vị trí SW — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C122 | F5 sàn vị trí | Vị trí SW — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C123 | F5 sàn vị trí | Vị trí DL — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C124 | F5 sàn vị trí | Vị trí DL — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C125 | F5 sàn vị trí | Vị trí DL — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C126 | F5 sàn vị trí | Vị trí DL — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C127 | F5 sàn vị trí | Vị trí DL — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C128 | F5 sàn vị trí | Vị trí DC — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C129 | F5 sàn vị trí | Vị trí DC — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C130 | F5 sàn vị trí | Vị trí DC — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C131 | F5 sàn vị trí | Vị trí DC — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C132 | F5 sàn vị trí | Vị trí DC — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C133 | F5 sàn vị trí | Vị trí DR — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C134 | F5 sàn vị trí | Vị trí DR — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C135 | F5 sàn vị trí | Vị trí DR — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C136 | F5 sàn vị trí | Vị trí DR — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C137 | F5 sàn vị trí | Vị trí DR — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C138 | F5 sàn vị trí | Vị trí DM — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C139 | F5 sàn vị trí | Vị trí DM — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C140 | F5 sàn vị trí | Vị trí DM — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C141 | F5 sàn vị trí | Vị trí DM — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C142 | F5 sàn vị trí | Vị trí DM — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C143 | F5 sàn vị trí | Vị trí ML — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C144 | F5 sàn vị trí | Vị trí ML — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C145 | F5 sàn vị trí | Vị trí ML — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C146 | F5 sàn vị trí | Vị trí ML — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C147 | F5 sàn vị trí | Vị trí ML — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C148 | F5 sàn vị trí | Vị trí MC — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C149 | F5 sàn vị trí | Vị trí MC — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C150 | F5 sàn vị trí | Vị trí MC — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C151 | F5 sàn vị trí | Vị trí MC — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C152 | F5 sàn vị trí | Vị trí MC — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C153 | F5 sàn vị trí | Vị trí MR — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C154 | F5 sàn vị trí | Vị trí MR — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C155 | F5 sàn vị trí | Vị trí MR — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C156 | F5 sàn vị trí | Vị trí MR — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C157 | F5 sàn vị trí | Vị trí MR — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C158 | F5 sàn vị trí | Vị trí AML — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C159 | F5 sàn vị trí | Vị trí AML — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C160 | F5 sàn vị trí | Vị trí AML — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C161 | F5 sàn vị trí | Vị trí AML — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C162 | F5 sàn vị trí | Vị trí AML — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C163 | F5 sàn vị trí | Vị trí AMC — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C164 | F5 sàn vị trí | Vị trí AMC — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C165 | F5 sàn vị trí | Vị trí AMC — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C166 | F5 sàn vị trí | Vị trí AMC — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C167 | F5 sàn vị trí | Vị trí AMC — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C168 | F5 sàn vị trí | Vị trí AMR — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C169 | F5 sàn vị trí | Vị trí AMR — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C170 | F5 sàn vị trí | Vị trí AMR — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C171 | F5 sàn vị trí | Vị trí AMR — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C172 | F5 sàn vị trí | Vị trí AMR — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C173 | F5 sàn vị trí | Vị trí STC — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C174 | F5 sàn vị trí | Vị trí STC — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C175 | F5 sàn vị trí | Vị trí STC — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C176 | F5 sàn vị trí | Vị trí STC — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C177 | F5 sàn vị trí | Vị trí STC — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C178 | F5 sàn vị trí | Vị trí WBL — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C179 | F5 sàn vị trí | Vị trí WBL — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C180 | F5 sàn vị trí | Vị trí WBL — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C181 | F5 sàn vị trí | Vị trí WBL — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C182 | F5 sàn vị trí | Vị trí WBL — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C183 | F5 sàn vị trí | Vị trí WBR — sàn thể chất tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C184 | F5 sàn vị trí | Vị trí WBR — sàn kỹ thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C185 | F5 sàn vị trí | Vị trí WBR — sàn chiến thuật tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C186 | F5 sàn vị trí | Vị trí WBR — sàn phòng ngự tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C187 | F5 sàn vị trí | Vị trí WBR — sàn tấn công tối thiểu để không thành lỗ hổng | THIẾU | Nháp dùng trung bình có trọng số, không đặt sàn: cầu thủ có thể bù điểm yếu chí mạng bằng điểm mạnh khác. |
| C188 | F6 fit theo phase | Vị trí GK ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C189 | F6 fit theo phase | Vị trí GK ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C190 | F6 fit theo phase | Vị trí GK ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C191 | F6 fit theo phase | Vị trí GK ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C192 | F6 fit theo phase | Vị trí GK ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C193 | F6 fit theo phase | Vị trí SW ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C194 | F6 fit theo phase | Vị trí SW ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C195 | F6 fit theo phase | Vị trí SW ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C196 | F6 fit theo phase | Vị trí SW ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C197 | F6 fit theo phase | Vị trí SW ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C198 | F6 fit theo phase | Vị trí DL ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C199 | F6 fit theo phase | Vị trí DL ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C200 | F6 fit theo phase | Vị trí DL ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C201 | F6 fit theo phase | Vị trí DL ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C202 | F6 fit theo phase | Vị trí DL ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C203 | F6 fit theo phase | Vị trí DC ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C204 | F6 fit theo phase | Vị trí DC ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C205 | F6 fit theo phase | Vị trí DC ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C206 | F6 fit theo phase | Vị trí DC ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C207 | F6 fit theo phase | Vị trí DC ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C208 | F6 fit theo phase | Vị trí DR ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C209 | F6 fit theo phase | Vị trí DR ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C210 | F6 fit theo phase | Vị trí DR ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C211 | F6 fit theo phase | Vị trí DR ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C212 | F6 fit theo phase | Vị trí DR ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C213 | F6 fit theo phase | Vị trí DM ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C214 | F6 fit theo phase | Vị trí DM ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C215 | F6 fit theo phase | Vị trí DM ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C216 | F6 fit theo phase | Vị trí DM ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C217 | F6 fit theo phase | Vị trí DM ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C218 | F6 fit theo phase | Vị trí ML ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C219 | F6 fit theo phase | Vị trí ML ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C220 | F6 fit theo phase | Vị trí ML ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C221 | F6 fit theo phase | Vị trí ML ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C222 | F6 fit theo phase | Vị trí ML ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C223 | F6 fit theo phase | Vị trí MC ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C224 | F6 fit theo phase | Vị trí MC ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C225 | F6 fit theo phase | Vị trí MC ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C226 | F6 fit theo phase | Vị trí MC ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C227 | F6 fit theo phase | Vị trí MC ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C228 | F6 fit theo phase | Vị trí MR ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C229 | F6 fit theo phase | Vị trí MR ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C230 | F6 fit theo phase | Vị trí MR ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C231 | F6 fit theo phase | Vị trí MR ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C232 | F6 fit theo phase | Vị trí MR ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C233 | F6 fit theo phase | Vị trí AML ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C234 | F6 fit theo phase | Vị trí AML ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C235 | F6 fit theo phase | Vị trí AML ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C236 | F6 fit theo phase | Vị trí AML ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C237 | F6 fit theo phase | Vị trí AML ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C238 | F6 fit theo phase | Vị trí AMC ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C239 | F6 fit theo phase | Vị trí AMC ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C240 | F6 fit theo phase | Vị trí AMC ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C241 | F6 fit theo phase | Vị trí AMC ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C242 | F6 fit theo phase | Vị trí AMC ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C243 | F6 fit theo phase | Vị trí AMR ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C244 | F6 fit theo phase | Vị trí AMR ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C245 | F6 fit theo phase | Vị trí AMR ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C246 | F6 fit theo phase | Vị trí AMR ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C247 | F6 fit theo phase | Vị trí AMR ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C248 | F6 fit theo phase | Vị trí STC ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C249 | F6 fit theo phase | Vị trí STC ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C250 | F6 fit theo phase | Vị trí STC ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C251 | F6 fit theo phase | Vị trí STC ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C252 | F6 fit theo phase | Vị trí STC ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C253 | F6 fit theo phase | Vị trí WBL ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C254 | F6 fit theo phase | Vị trí WBL ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C255 | F6 fit theo phase | Vị trí WBL ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C256 | F6 fit theo phase | Vị trí WBL ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C257 | F6 fit theo phase | Vị trí WBL ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C258 | F6 fit theo phase | Vị trí WBR ở phase buildup: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C259 | F6 fit theo phase | Vị trí WBR ở phase progression: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C260 | F6 fit theo phase | Vị trí WBR ở phase establishedAttack: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C261 | F6 fit theo phase | Vị trí WBR ở phase defensiveTransition: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C262 | F6 fit theo phase | Vị trí WBR ở phase establishedDefence: có giữ shape và làm đúng nhiệm vụ phase không | THIẾU | Nháp gắn một nhãn vị trí duy nhất, trong khi file 55 nói vị trí/role phải ghi theo từng phase. |
| C263 | F7 chiến thuật | Đội hình danh nghĩa 4-2-3-1 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C264 | F7 chiến thuật | Đội hình danh nghĩa 3-4-2-1 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C265 | F7 chiến thuật | Đội hình danh nghĩa 4-4-2 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C266 | F7 chiến thuật | Đội hình danh nghĩa 4-3-3 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C267 | F7 chiến thuật | Đội hình danh nghĩa 3-5-2 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C268 | F7 chiến thuật | Đội hình danh nghĩa 5-3-2 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C269 | F7 chiến thuật | Đội hình danh nghĩa 3-2-5 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C270 | F7 chiến thuật | Đội hình danh nghĩa 2-2-6 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C271 | F7 chiến thuật | Đội hình danh nghĩa 3-1-3-3 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C272 | F7 chiến thuật | Đội hình danh nghĩa 4-2-4 | MỘT PHẦN | Fixture sim có formation nhưng EXP không xét dạng đội hình. |
| C273 | F7 chiến thuật | Shape theo phase buildup | MỘT PHẦN | File 55 có shape nhưng EXP không dùng. |
| C274 | F7 chiến thuật | Shape theo phase progression | MỘT PHẦN | File 55 có shape nhưng EXP không dùng. |
| C275 | F7 chiến thuật | Shape theo phase establishedAttack | MỘT PHẦN | File 55 có shape nhưng EXP không dùng. |
| C276 | F7 chiến thuật | Shape theo phase defensiveTransition | MỘT PHẦN | File 55 có shape nhưng EXP không dùng. |
| C277 | F7 chiến thuật | Shape theo phase establishedDefence | MỘT PHẦN | File 55 có shape nhưng EXP không dùng. |
| C278 | F7 chiến thuật | Instruction lineHeight (dâng cao hay lùi sâu) | MỘT PHẦN | Sim có TeamInstructions nhưng EXP không xét. |
| C279 | F7 chiến thuật | Instruction pressIntensity | MỘT PHẦN | Như trên. |
| C280 | F7 chiến thuật | Instruction tempo | MỘT PHẦN | Như trên. |
| C281 | F7 chiến thuật | Instruction width | MỘT PHẦN | Như trên. |
| C282 | F7 chiến thuật | Lối chơi kiểm soát bóng | THIẾU | Chưa có phân loại lối chơi đội. |
| C283 | F7 chiến thuật | Lối chơi phản công | THIẾU | Như trên. |
| C284 | F7 chiến thuật | Lối chơi bóng dài / trực diện | THIẾU | Như trên. |
| C285 | F7 chiến thuật | Role family GK | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C286 | F7 chiến thuật | Role family DC | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C287 | F7 chiến thuật | Role family DM | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C288 | F7 chiến thuật | Role family MC | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C289 | F7 chiến thuật | Role family AM | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C290 | F7 chiến thuật | Role family ST | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C291 | F7 chiến thuật | Role family WB | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C292 | F7 chiến thuật | Role family wide | MỘT PHẦN | File 52 có role nhưng EXP chỉ xét position, chưa xét role trong vị trí đích. |
| C293 | F7 chiến thuật | Duty defend | THIẾU | File 52 ghi rõ duty chưa mô hình. |
| C294 | F7 chiến thuật | Duty support | THIẾU | Như trên. |
| C295 | F7 chiến thuật | Duty attack | THIẾU | Như trên. |
| C296 | F7 chiến thuật | Pressing shape solo (một người pressing) | MỘT PHẦN | File 34 đo được nhưng EXP không dùng. |
| C297 | F7 chiến thuật | Pressing shape coordinated (pressing phối hợp) | MỘT PHẦN | Như trên. |
| C298 | F7 chiến thuật | Build-up ngắn từ sân nhà | THIẾU | Chưa đo theo dạng build-up. |
| C299 | F7 chiến thuật | Build-up dài / phát bóng dài | THIẾU | Như trên. |
| C300 | F7 chiến thuật | Set-piece: người đá phạt góc | THIẾU | Chưa có shape/nhiệm vụ cố định. |
| C301 | F7 chiến thuật | Set-piece: người đá phạt trực tiếp | THIẾU | Như trên. |
| C302 | F7 chiến thuật | Set-piece: hiện diện trong vòng cấm | THIẾU | Như trên. |
| C303 | F8 đồng đội & chemistry | Chemistry với người giữ vị trí đích cũ: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C304 | F8 đồng đội & chemistry | Chemistry với người giữ vị trí đích cũ: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C305 | F8 đồng đội & chemistry | Chemistry với người giữ vị trí đích cũ: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C306 | F8 đồng đội & chemistry | Chemistry với người giữ vị trí đích cũ: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C307 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh trái: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C308 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh trái: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C309 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh trái: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C310 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh trái: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C311 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh phải: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C312 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh phải: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C313 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh phải: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C314 | F8 đồng đội & chemistry | Chemistry với đồng đội đá cạnh phải: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C315 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến trên: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C316 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến trên: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C317 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến trên: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C318 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến trên: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C319 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến dưới: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C320 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến dưới: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C321 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến dưới: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C322 | F8 đồng đội & chemistry | Chemistry với đồng đội tuyến dưới: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C323 | F8 đồng đội & chemistry | Chemistry với pivot / mỏ neo: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C324 | F8 đồng đội & chemistry | Chemistry với pivot / mỏ neo: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C325 | F8 đồng đội & chemistry | Chemistry với pivot / mỏ neo: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C326 | F8 đồng đội & chemistry | Chemistry với pivot / mỏ neo: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C327 | F8 đồng đội & chemistry | Chemistry với thủ môn: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C328 | F8 đồng đội & chemistry | Chemistry với thủ môn: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C329 | F8 đồng đội & chemistry | Chemistry với thủ môn: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C330 | F8 đồng đội & chemistry | Chemistry với thủ môn: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C331 | F8 đồng đội & chemistry | Chemistry với đội trưởng: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C332 | F8 đồng đội & chemistry | Chemistry với đội trưởng: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C333 | F8 đồng đội & chemistry | Chemistry với đội trưởng: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C334 | F8 đồng đội & chemistry | Chemistry với đội trưởng: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C335 | F8 đồng đội & chemistry | Chemistry với người đá cặp thường xuyên: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C336 | F8 đồng đội & chemistry | Chemistry với người đá cặp thường xuyên: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C337 | F8 đồng đội & chemistry | Chemistry với người đá cặp thường xuyên: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C338 | F8 đồng đội & chemistry | Chemistry với người đá cặp thường xuyên: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C339 | F8 đồng đội & chemistry | Chemistry với người dự bị thay vị trí đó: bọc lót (cover) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C340 | F8 đồng đội & chemistry | Chemistry với người dự bị thay vị trí đó: bổ sung (complement) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C341 | F8 đồng đội & chemistry | Chemistry với người dự bị thay vị trí đó: hoán đổi (swap) | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C342 | F8 đồng đội & chemistry | Chemistry với người dự bị thay vị trí đó: giao tiếp / tổ chức | THIẾU | Không có số đo chemistry nào trong hệ; liberation (file 53) đo giải thoát, không đo ăn ý. |
| C343 | F8 đồng đội & chemistry | Liberation: cầu thủ giải thoát cho bao nhiêu đồng đội ở vị trí mới | MỘT PHẦN | File 53 có khung nhưng chỉ tầng structural, chưa đo bằng event. |
| C344 | F8 đồng đội & chemistry | Familiarity: số mùa đá cùng nhau với đồng đội xung quanh | THIẾU | Season history theo CLB có thể suy ra một phần, chưa xây. |
| C345 | F8 đồng đội & chemistry | Ngôn ngữ / quốc tịch chung với tuyến xung quanh | THIẾU | Nations có trong DB nhưng chưa dùng. |
| C346 | F8 đồng đội & chemistry | Leadership: tổ chức hàng thủ / tuyến giữa ở vị trí mới | THIẾU | Leadership chưa gắn vị trí đích. |
| C347 | F8 đồng đội & chemistry | Delta của người bị hoán đổi (slot-holder) | ĐÃ CÓ | Nháp §7 đã ghi verdict áp cho vụ hoán đổi, phải báo cả delta người bị đổi. |
| C348 | F8 đồng đội & chemistry | Vỡ cân bằng đội khi đổi vị trí | THIẾU | Chưa có số đo cân bằng đội hình sau hoán đổi. |
| C349 | F8 đồng đội & chemistry | Phương án dự bị nếu thử nghiệm thất bại giữa trận | THIẾU | Sim chưa có thay người nên không test được. |
| C350 | F8 đồng đội & chemistry | Cặp đôi cùng biên (vd LB + LW) | THIẾU | Chưa có số đo cặp biên. |
| C351 | F8 đồng đội & chemistry | Cặp đôi trung lộ (vd 2 DC, cặp pivot) | THIẾU | Chưa có số đo cặp trung lộ. |
| C352 | F8 đồng đội & chemistry | Đội trưởng / người chỉ huy có đổi không | THIẾU | Chưa xét. |
| C353 | F9 đối đầu | Matchup với GK đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C354 | F9 đối đầu | Matchup với GK đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C355 | F9 đối đầu | Matchup với GK đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C356 | F9 đối đầu | Matchup với GK đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C357 | F9 đối đầu | Matchup với LB đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C358 | F9 đối đầu | Matchup với LB đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C359 | F9 đối đầu | Matchup với LB đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C360 | F9 đối đầu | Matchup với LB đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C361 | F9 đối đầu | Matchup với CB trái đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C362 | F9 đối đầu | Matchup với CB trái đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C363 | F9 đối đầu | Matchup với CB trái đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C364 | F9 đối đầu | Matchup với CB trái đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C365 | F9 đối đầu | Matchup với CB phải đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C366 | F9 đối đầu | Matchup với CB phải đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C367 | F9 đối đầu | Matchup với CB phải đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C368 | F9 đối đầu | Matchup với CB phải đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C369 | F9 đối đầu | Matchup với RB đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C370 | F9 đối đầu | Matchup với RB đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C371 | F9 đối đầu | Matchup với RB đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C372 | F9 đối đầu | Matchup với RB đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C373 | F9 đối đầu | Matchup với DM đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C374 | F9 đối đầu | Matchup với DM đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C375 | F9 đối đầu | Matchup với DM đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C376 | F9 đối đầu | Matchup với DM đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C377 | F9 đối đầu | Matchup với CM trái đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C378 | F9 đối đầu | Matchup với CM trái đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C379 | F9 đối đầu | Matchup với CM trái đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C380 | F9 đối đầu | Matchup với CM trái đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C381 | F9 đối đầu | Matchup với CM phải đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C382 | F9 đối đầu | Matchup với CM phải đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C383 | F9 đối đầu | Matchup với CM phải đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C384 | F9 đối đầu | Matchup với CM phải đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C385 | F9 đối đầu | Matchup với LW đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C386 | F9 đối đầu | Matchup với LW đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C387 | F9 đối đầu | Matchup với LW đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C388 | F9 đối đầu | Matchup với LW đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C389 | F9 đối đầu | Matchup với AM đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C390 | F9 đối đầu | Matchup với AM đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C391 | F9 đối đầu | Matchup với AM đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C392 | F9 đối đầu | Matchup với AM đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C393 | F9 đối đầu | Matchup với ST đối thủ: pace đấu pace | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C394 | F9 đối đầu | Matchup với ST đối thủ: strength đấu strength | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C395 | F9 đối đầu | Matchup với ST đối thủ: aerial đấu aerial | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C396 | F9 đối đầu | Matchup với ST đối thủ: technique / thoát pressing đấu pressing | THIẾU | Không có metric matchup nào; sim test chỉ đo gián tiếp qua kết quả trận. |
| C397 | F10 bối cảnh trận | Score state: đang dẫn | MỘT PHẦN | Atomic có hệ số score state nhưng EXP không dùng. |
| C398 | F10 bối cảnh trận | Score state: đang hòa | MỘT PHẦN | Như trên. |
| C399 | F10 bối cảnh trận | Score state: đang thua | MỘT PHẦN | Như trên. |
| C400 | F10 bối cảnh trận | Phút 0–15 | THIẾU | Chưa đo fit theo khối phút. |
| C401 | F10 bối cảnh trận | Phút 15–30 | THIẾU | Như trên. |
| C402 | F10 bối cảnh trận | Phút 30–45 | THIẾU | Như trên. |
| C403 | F10 bối cảnh trận | Phút 45–60 | THIẾU | Như trên. |
| C404 | F10 bối cảnh trận | Phút 60–75 | THIẾU | Như trên. |
| C405 | F10 bối cảnh trận | Phút 75–90 | THIẾU | Như trên. |
| C406 | F10 bối cảnh trận | Sân nhà / sân khách | THIẾU | Group 5 chưa đụng tới. |
| C407 | F10 bối cảnh trận | Thời tiết | THIẾU | Group 5 chưa đụng tới. |
| C408 | F10 bối cảnh trận | Mặt sân | THIẾU | Group 5 chưa đụng tới. |
| C409 | F10 bối cảnh trận | Tầm quan trọng trận đấu | THIẾU | Chưa có. |
| C410 | F10 bối cảnh trận | Trạng thái mệt tích lũy (fixture congestion) | THIẾU | Chưa có. |
| C411 | F10 bối cảnh trận | Phong độ đối thủ | THIẾU | Chưa gắn vào matchup. |
| C412 | F10 bối cảnh trận | Phong độ đội nhà | THIẾU | Chưa gắn vào test. |
| C413 | F10 bối cảnh trận | Chấn thương trong đội hình | THIẾU | Chưa xét. |
| C414 | F10 bối cảnh trận | Treo giò trong đội hình | THIẾU | Chưa xét. |
| C415 | F10 bối cảnh trận | Hiệp phụ / đá luân lưu (nếu có) | THIẾU | Ngoài phạm vi sim 90 phút. |
| C416 | F10 bối cảnh trận | Derby / kình địch | THIẾU | Chưa có. |
| C417 | F10 bối cảnh trận | Áp lực chuỗi trận (streak) | THIẾU | Chưa có. |
| C418 | F10 bối cảnh trận | Lịch thi đấu dày đặc | THIẾU | Trùng ý congestion? Giữ: mật độ trận theo tuần, khác mệt tích lũy của cá nhân. |
| C419 | F11 dữ liệu & đo lường | Tag nguồn (source) | ĐÃ CÓ | Luật file 42: mọi base kèm nguồn. |
| C420 | F11 dữ liệu & đo lường | Tag mô hình (model) | ĐÃ CÓ | Luật file 42: xG phải ghi rõ mô hình. |
| C421 | F11 dữ liệu & đo lường | Tag mùa giải (season) | ĐÃ CÓ | Luật file 42 + luật season-attribution. |
| C422 | F11 dữ liệu & đo lường | Tag ngày lấy (date) | ĐÃ CÓ | Luật file 42. |
| C423 | F11 dữ liệu & đo lường | Tag chiến thuật (formation/role/instructions) | THIẾU | Ba chỉ ra: chỉ số chỉ đạt được với dạng chiến thuật đó; tag này chưa tồn tại. |
| C424 | F11 dữ liệu & đo lường | Cỡ mẫu n | MỘT PHẦN | File 45 có exposure nhưng EXP không dùng. |
| C425 | F11 dữ liệu & đo lường | Exposure theo phase | MỘT PHẦN | File 45 có nhưng EXP không dùng. |
| C426 | F11 dữ liệu & đo lường | Nhãn TESTED / UNTESTED | MỘT PHẦN | File 45 có nhưng EXP không dùng. |
| C427 | F11 dữ liệu & đo lường | Thiếu = BLANK, không phải 0 | ĐÃ CÓ | Luật chung của hệ. |
| C428 | F11 dữ liệu & đo lường | Độ phủ trait (399/1462 có trait thật) | ĐÃ CÓ | Đã xác minh từ dữ liệu. |
| C429 | F11 dữ liệu & đo lường | Số phút theo từng vị trí trong lịch sử | THIẾU | Export không có số phút theo vị trí. |
| C430 | F11 dữ liệu & đo lường | Accomplished positions làm tập validation hồi cứu | THIẾU | Phát hiện audit: cầu thủ natural X + accomplished Y là bằng chứng đổi vị trí thành công, nháp chưa dùng để calib. |
| C431 | F11 dữ liệu & đo lường | Sim gap: không mô hình traits | THIẾU | PlayerInput không có traits. |
| C432 | F11 dữ liệu & đo lường | Sim gap: không có phase detection | THIẾU | grep phase trong sim = 0. |
| C433 | F11 dữ liệu & đo lường | Sim gap: carrier bị kéo về giữa trước khi chuyền | THIẾU | File 39: wide/cutback = 0. |
| C434 | F11 dữ liệu & đo lường | Sim gap: luật chọn người nhận không phạt đổi biên (zigzag artifact) | THIẾU | File 65 đã cảnh báo. |
| C435 | F11 dữ liệu & đo lường | Sim gap: việt vị quá nhiều (~13/trận vs thật ~2–3) | THIẾU | V0.7 sample. |
| C436 | F11 dữ liệu & đo lường | Sim gap: không có thay người | THIẾU | Test 90 phút không đo được phương án dự bị. |
| C437 | F11 dữ liệu & đo lường | Sim gap: widePass / cutbackPass = 0 | THIẾU | Không đo được chỉ số đích cho vị trí biên. |
| C438 | F11 dữ liệu & đo lường | Sim gap: ShotEvent không có xGoT | THIẾU | File 58: không có post-shot model. |
| C439 | F11 dữ liệu & đo lường | Sim gap: sprint / press distance đếm quá cao | THIẾU | File 31 caveat. |
| C440 | F11 dữ liệu & đo lường | Sim gap: không có mô hình thời tiết / mặt sân | THIẾU | Group 5. |
| C441 | F11 dữ liệu & đo lường | Sim gap: slot cố định, không đổi shape theo phase | THIẾU | File 55 chưa vào sim. |
| C442 | F11 dữ liệu & đo lường | Sim gap: không có mô hình set-piece đầy đủ | THIẾU | Phạt góc/sút phạt chưa gắn vị trí. |
| C443 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích GK (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C444 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích SW (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C445 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích DL (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C446 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích DC (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C447 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích DR (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C448 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích DM (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C449 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích ML (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C450 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích MC (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C451 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích MR (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C452 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích AML (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C453 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích AMC (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C454 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích AMR (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C455 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích STC (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C456 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích WBL (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C457 | F11 dữ liệu & đo lường | Bộ chỉ số đo cho vị trí đích WBR (lấy từ ROLE_ATTRIBUTES + metrics) | MỘT PHẦN | ROLE_ATTRIBUTES có nhưng chỉ số wide/cutback cho vị trí biên đang hỏng trong sim. |
| C458 | F11 dữ liệu & đo lường | Luật average ở tầng raw rồi mới tính advanced | ĐÃ CÓ | File 44. |
| C459 | F11 dữ liệu & đo lường | Không trộn nguồn / phạm vi / mô hình | ĐÃ CÓ | File 43/44. |
| C460 | F11 dữ liệu & đo lường | Không average ngược từ advanced | ĐÃ CÓ | File 44. |
| C461 | F11 dữ liệu & đo lường | Seed power: 20 seed có đủ tách delta thật khỏi nhiễu không | MỘT PHẦN | Nháp đề xuất 20 seed theo tiền lệ v0.6 nhưng chưa tính power. |
| C462 | F11 dữ liệu & đo lường | Khoảng tin cậy cho delta (không chỉ trung bình) | THIẾU | Nháp chưa yêu cầu CI. |
| C463 | F11 dữ liệu & đo lường | Nhãn FM-game vs bóng đá thật | ĐÃ CÓ | Luật chung: số FM không trình bày như số thật. |
| C464 | F11 dữ liệu & đo lường | Tag engine version | ĐÃ CÓ | Nháp §7 đã yêu cầu kèm engine version. |
| C465 | F11 dữ liệu & đo lường | Tag tactic version | MỘT PHẦN | MatchConfig có tacticVersion nhưng EXP chưa dùng. |
| C466 | F11 dữ liệu & đo lường | Tag dataset version | MỘT PHẦN | MatchConfig có datasetVersion nhưng EXP chưa dùng. |
| C467 | F11 dữ liệu & đo lường | Độ tin cậy trait (scout opinion, có thể lỗi thời) | THIẾU | Trait FM là đánh giá, không phải đo lường. |
| C468 | F11 dữ liệu & đo lường | Thuộc tính là game rating, không phải đo lường thật | MỘT PHẦN | Đã ghi trong nhiều file nhưng EXP đối xử như số đo. |
| C469 | F12 quản trị & quyết định | Nhãn EXPERIMENTAL gắn vĩnh viễn tới khi qua test | ĐÃ CÓ | Nháp §7. |
| C470 | F12 quản trị & quyết định | Nhãn VALIDATED trong bảng riêng | ĐÃ CÓ | Nháp §7. |
| C471 | F12 quản trị & quyết định | Nhãn RE-TEST khi đổi version | ĐÃ CÓ | Nháp §7. |
| C472 | F12 quản trị & quyết định | Không trộn điểm thử nghiệm vào suitability tự nhiên | ĐÃ CÓ | Nháp §7. |
| C473 | F12 quản trị & quyết định | Không ghi đè proficiency FM | ĐÃ CÓ | Nháp §7. |
| C474 | F12 quản trị & quyết định | Ưu tiên test theo nhu cầu đội (file 64 damage) | THIẾU | Phát hiện audit: nên test vị trí đội đang thiếu trước, không phải EXP cao nhất. |
| C475 | F12 quản trị & quyết định | Chi phí suất test (20 seed × 90 phút × số cặp) | THIẾU | 30 cặp × 20 seed là 600 trận sim — chưa tính chi phí. |
| C476 | F12 quản trị & quyết định | Ký thăng hạng (ba hoặc QC độc lập) | ĐÃ CÓ | Nháp §7. |
| C477 | F12 quản trị & quyết định | Trigger RE-TEST: đổi engine version | ĐÃ CÓ | Nháp §7. |
| C478 | F12 quản trị & quyết định | Trigger RE-TEST: đổi tactic version | MỘT PHẦN | Nháp ghi engine version; tactic version chưa nêu rõ. |
| C479 | F12 quản trị & quyết định | Trigger RE-TEST: đổi dataset | MỘT PHẦN | Như trên. |
| C480 | F12 quản trị & quyết định | Luật verdict (ngưỡng delta nào thì đạt) | THIẾU | Nháp chưa đặt ngưỡng delta cho test. |
| C481 | F12 quản trị & quyết định | Chỉ số tổng hợp: sức mạnh cá nhân | MỘT PHẦN | Có CA/attributes/suitability nhưng chưa thành index cho EXP. |
| C482 | F12 quản trị & quyết định | Chỉ số tổng hợp: chemistry | THIẾU | Chưa có. |
| C483 | F12 quản trị & quyết định | Chỉ số tổng hợp: tactic fit | THIẾU | Chưa có. |
| C484 | F12 quản trị & quyết định | Chỉ số tổng hợp: matchup | THIẾU | Chưa có. |
| C485 | F12 quản trị & quyết định | Chỉ số tổng hợp: phase fit | THIẾU | Chưa có. |
| C486 | F12 quản trị & quyết định | Chỉ số tổng hợp: fatigue-adjusted | THIẾU | Atomic có fatigue nhưng chưa vào EXP. |
| C487 | F12 quản trị & quyết định | Chỉ số tổng hợp: form-adjusted | THIẾU | Form peak chưa có. |
| C488 | F12 quản trị & quyết định | Chỉ số tổng hợp: risk-adjusted EXP | THIẾU | Cờ rủi ro báo riêng, chưa trừ vào điểm. |
| C489 | F12 quản trị & quyết định | Chỉ số tổng hợp: team-need-weighted priority | THIẾU | Chưa có. |
| C490 | F12 quản trị & quyết định | Luật verdict cuối (tổng hợp các index thành quyết định) | THIẾU | Chưa có. |
| C491 | F12 quản trị & quyết định | Safe-key fallback cho mọi key mới | MỘT PHẦN | Luật file 59 áp dụng chung nhưng các key mới của EXP chưa liệt kê. |
| C492 | F12 quản trị & quyết định | Audit trail: ai, khi nào, version nào đã test | THIẾU | Nháp yêu cầu nhãn nhưng chưa yêu cầu trail đầy đủ. |
| C493 | F12 quản trị & quyết định | Rollback: thu hồi VALIDATED khi phát hiện sai | THIẾU | Chưa có. |
| C494 | F12 quản trị & quyết định | Review cadence: bao lâu rà lại danh sách thử nghiệm | THIẾU | Chưa có. |
| C495 | F12 quản trị & quyết định | Expiry của VALIDATED theo mùa giải | THIẾU | Chưa có. |
| C496 | F12 quản trị & quyết định | Báo cáo cho ba trước khi khóa | ĐÃ CÓ | Quy trình hiện tại: trình ba duyệt trước khi khóa. |
| C497 | F12 quản trị & quyết định | Đường khiếu nại / sửa khi ba phản biện | MỘT PHẦN | Đang diễn ra trong chat này nhưng chưa thành luật. |
| C498 | F12 quản trị & quyết định | Yêu cầu QC độc lập cho file khóa | ĐÃ CÓ | Luật QC của hệ. |
| C499 | F12 quản trị & quyết định | Multiple testing: 30 cặp → hiệu chỉnh false positive | THIẾU | Phát hiện audit: test nhiều cặp mà verdict theo trung bình mù sẽ có false positive. |
| C500 | F12 quản trị & quyết định | Đối chiếu với tập accomplished (validation hồi cứu) | THIẾU | Phát hiện audit, xem F11. |

## Trạng thái tổng hợp
- ĐÃ CÓ: 38 chiều.
- MỘT PHẦN: 118 chiều.
- THIẾU: 344 chiều.
- SAI: 0 chiều.

Hết. Bản audit này chờ ba sửa nháp xong rồi mới khóa cùng file 66 (nếu ba duyệt).
