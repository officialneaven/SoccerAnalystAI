# Nền tảng v0.7 — full dữ liệu + suy hao + ban bật

Ngày: 2026-10-30. Theo lệnh ba 09:22 (tạm dừng chiến thuật,
ưu tiên engine gần thực tế, khắc nghiệt hơn FIFA) và 09:23
(nạp full dữ liệu, cơ chế suy hao, cơ chế đá bóng ban bật, tất
tần tật làm nền tảng). Tactic vẫn TẠM DỪNG — file này không kết
luận tactic nào tốt hơn.

## 1. Full dữ liệu đã nạp (engine/data/)

- `pl-players.json`: 1,462 cầu thủ PL, mỗi người 52 thuộc tính,
  vị trí tự nhiên + vị trí làm được, CA/PA, tuổi, chiều cao,
  CLB. Dung lượng 1.6 MB. Nguồn: FM84, FM26 build 26.3.2,
  database 26.2.0, in-game 2026-07-03.
- `pl-clubs.json`: 20 CLB PL, reputation + vị trí gần nhất.
- Đội hình đầy đủ: MU 82 cầu thủ, Arsenal 69 cầu thủ — tức đã
  có ghế dự bị trên dữ liệu, dù sim hiện vẫn chỉ dùng XI đá
  chính (thay người chưa cài, xem phần thiếu).
- Giới hạn phải ghi rõ: "full" ở đây là full PL, không phải full
  118,076 cầu thủ trong save (file đó 129 MB, không dùng được
  trực tiếp trong sim trình duyệt). File gốc vẫn nằm ở
  `fm84-exports/all-players.csv` để tái tạo khi cần.
- Attributes trong code mở rộng lên đủ 52 trường (trước 29),
  thiếu thì mặc định 10 để fixture cũ vẫn load được.

## 2. Cơ chế suy hao (attrition) — nền tảng v0.7

Mỗi cầu thủ có energy 100 đầu trận, và effort mỗi tick:
- Sprint: khi người giữ bóng ở thoáng (không đối thủ trong 8 m),
  hoặc hậu vệ pressing ở gần (<10 m). Tốc độ ×1.2, tốn
  0.0015 × (1.6 − stamina/20) mỗi tick.
- Jog: di chuyển tới vị trí, tốn 0.0005 × hệ số stamina.
- Walk: đã ở vị trí, hồi 0.0006 mỗi tick.
- Thủ môn tốn 10% các mức trên.
- Hiệp 1 xong (tick 81000, phút 45): tất cả hồi +12 energy.
  Chấn thương không hồi.

Fatigue factor (khắc nghiệt hơn v0.6):
- factor = 0.55 + 0.45 × energy/100, chấn thương thì nhân thêm
  0.5. Ở energy 100 → 1.00, 50 → 0.78, 25 → 0.66, 0 → 0.55.
- Factor này nhân vào tốc độ di chuyển, và gián tiếp vào sút/
  chuyền/tranh bóng qua energy trong công thức cũ.

Chấn thương:
- Kiểm tra mỗi phút: chỉ cầu thủ energy <25 mới có nguy cơ,
  risk = (25 − energy)/25 × 0.02 × (0.5 + injury_proneness/20).
- Khi chấn thương: event `injury`, cầu thủ không bao giờ sprint
  nữa, tốc độ nhân thêm 0.5 cho tới hết trận.

Đo thực tế (trận seed 100, MU 3-4-2-1 vs Arsenal, v0.7 cuối):
- Energy trung bình hiệp 1: MU 87, Arsenal 91.
- Energy trung bình cuối trận: MU 73, Arsenal 74.
- Thấp nhất cuối trận: Eze 36, Cunha 40, Tzolis 41, Havertz 50.
- Chấn thương: 0 — vì không cầu thủ nào rơi dưới 25 trong trận
  này, nên hệ thống chấn thương có code nhưng chưa từng kích
  hoạt. Đây là bằng chứng drain hiện tại chưa đủ khắc nghiệt
  để ra chấn thương, hoặc ngưỡng 25 quá thấp — cần ba chốt muốn
  chấn thương xuất hiện thường xuyên tới mức nào trước khi con
  tăng drain hoặc hạ ngưỡng.

## 3. Cơ chế ban bật (passing foundation)

Các loại chuyền trong decide(), ghi rõ trong detail của event:
- Short (<15 m): +0.03 xác suất.
- Long (>35 m): −0.05.
- Cross: wing-back → STC/AMC, dùng crossing + heading/jumping
  của người nhận thay cho passing thường.
- Through ball: chuyền dài >25 m, tiến lên >15 m, tới tiền đạo/
  tiền vệ tấn công có off_the_ball ≥14. Xác suất −0.08.
- One-touch: chuyền ngay sau khi nhận bóng mà không di chuyển
  quá 3 m. Xác suất phụ thuộc first_touch. **Hạn chế:** ở chu
  kỳ quyết định 90 tick (3 giây), cầu thủ luôn di chuyển hơn
  3 m trước quyết định tiếp theo, nên one-touch gần như không
  bao giờ kích hoạt trong v0.7 — cần chu kỳ quyết định nhanh hơn
  cho one-touch, hoặc chấp nhận one-touch đang thiếu trong sim.
- First-touch control: sau khi chuyền thành công theo xác suất,
  người nhận phải khống chế bóng: control = 0.92 +
  (first_touch + technique)/40 × 0.08 − áp lực × 0.15, kẹp
  0.60–0.99. Thất bại thì bóng lỏng, đối thủ gần nhất lấy bóng,
  ghi là pass_failed "first touch lost".

Đo thực tế (trận seed 100, v0.7 cuối, chỉ chuyền thành công):
normal 445, short 283, through 55, long 67, cross 26, one-touch
~0 (theo hạn chế trên). Tức through ball và cross đã có thật,
one-touch thì chưa.

## 4. Di chuyển không bóng (đã cài trong v0.7)

- Tiền đạo/tiền vệ tấn công của đội giữ bóng chạy chỗ: anchor
  dịch về phía khung thành đối phương thêm off_the_ball/20 ×
  8 m.
- Hậu vệ không pressing thì kèm người: di chuyển tới tiền đạo
  đối phương gần nhất, cách khung thành nhà mình 2–5 m tùy
  marking (marking cao thì kèm sát hơn).
- Pressing: bán kính theo pressIntensity, đã có từ v0.6, giữ
  nguyên.

## 5. Kết quả trận mẫu và những gì vẫn chưa thực tế

Trận seed 100, MU 3-4-2-1 vs Arsenal, v0.7 cuối: MU 2–4 Arsenal,
sút 23/24, xG 2.85/3.00, chuyền thành công MU 379, Arsenal 496,
chính xác 79%/84%, phạm lỗi 34, phạt góc 2, penalty 2, việt vị
13, thẻ vàng 8.

Những gì đã tốt lên so với v0.6:
- Phân bổ chuyền cân bằng hơn, wing-back và trung vệ tham gia
  thật (trận seed 100 v0.6 đã thấy Dorgu 36, Mazraoui 25).
- Hiệp 2 có dấu hiệu mệt: MU hiệp 1 ghi 1 bàn, hiệp 2 ghi 1 bàn
  nhưng Arsenal hiệp 2 ghi 3 bàn — đội mệt hơn (MU energy cuối
  trận thấp hơn ở v0.7 bản đầu) thua hiệp 2.
- Phạm lỗi/việt vị/thẻ đã giảm so với bản v0.7 đầu (41 foul →
  34, 45 việt vị → 13, 13 thẻ → 8) nhờ sửa xác suất và ngưỡng.

Những gì vẫn chưa thực tế, phải nói rõ:
- Tỉ số và sút vẫn cao: sút 23–24/đội so với mục tiêu 11–14,
  xG ~3.0 so với mục tiêu 1.3–1.6, bàn 2–4 so với mục tiêu
  1.2–1.6/đội. Nguyên nhân chính: Arsenal kiểm soát bóng quá
  nhiều (496 chuyền so với MU 379) vì thuộc tính cao hơn, và
  sút roll + xác suất sút chưa calibrate lại sau khi thêm các
  sự kiện mới.
- Việt vị 13/trận và thẻ vàng 8/trận vẫn cao hơn thật (~2–3 và
  ~3–4). Phạm lỗi 34/trận cũng cao.
- Suy hao kỹ năng khi mệt còn yếu: energyFactor ở energy 73 là
  0.88, nên passProb chỉ giảm ~0.01 so với lúc sung sức — mệt
  chủ yếu làm chậm chân, chưa làm hỏng chuyền/sút rõ rệt như
  ngoài đời. Cần nhân trực tiếp energyFactor vào passing/
  finishing/decisions ở vòng calibrate tiếp theo.
- Chưa có: thay người (dù đã có dữ liệu ghế dự bị), bóng lỏng
  vật lý thật (bóng hiện vẫn dính vào người giữ bóng, chỉ đổi
  chủ khi chuyền hỏng), thủ môn phát bóng / chơi chân, đá phạt
  trực tiếp thành bàn (free_kick hiện chỉ là event, không sút),
  và one-touch thật (xem mục 3).

## 6. Việc tiếp theo cho nền tảng (chưa làm)

1. Calibrate lại v0.7 cho sút/bàn về band, trước khi dùng bất
   kỳ kết quả nào để kết luận.
2. Tăng coupling mệt → kỹ năng (pass/finishing/decisions nhân
   trực tiếp energyFactor) và chốt mức độ chấn thương ba muốn
   (hiện 0/trận ở trận mẫu).
3. Thay người từ dữ liệu ghế dự bị đã nạp, gắn với chấn thương
   và thể lực.
4. Bóng lỏng: khi chuyền hỏng / first-touch hỏng, bóng ở lại
   vị trí đó một khoảng thời gian thay vì đổi chủ ngay lập tức.
5. Nhóm 4 (đo lường: zone, phase, line break, PPDA, xG thật) và
   nhóm 5 (sân nhà, tỉ số, phong độ) vẫn chưa làm, theo lệnh tạm
   dừng chiến thuật thì cũng chưa ưu tiên.
