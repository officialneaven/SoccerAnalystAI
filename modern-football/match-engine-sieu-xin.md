# Match engine siêu xịn — kế hoạch (ba chốt 2026-10-30 19:04)

> Thứ tự ba chốt: model + stadium 3D TRƯỚC → match engine siêu xịn → video
> trận đấu chỉ là dữ liệu đầu vào, vào SAU. File này là KẾ HOẠCH, chưa
> phải kết quả đo. Mọi con số mục tiêu dưới đây đều phải đo lại bằng test
> khi từng trụ xong, không được ghi là đã đạt khi chưa đo.

## Chuẩn "siêu xịn" là gì

Một engine được gọi là siêu xịn khi xem trận nó chạy, người xem không thấy
cái gì "giả" lộ ra: bóng bay như bóng thật, cầu thủ chạy như người thật,
thủ môn bay người như thủ môn thật, đá phạt cong như đá phạt thật, đội
hình di chuyển theo từng phase như đội thật. Sáu trụ dưới đây, làm theo
đúng thứ tự.

## Hiện trạng sim v0.7 (điểm xuất phát, đo thật)

- Vị trí từng tích tắc có rồi, năng lượng có rồi, nhưng bóng DỊCH CHUYỂN
  TỨC THỜI (từ chân người này sang chân người kia, không có đường bay).
- Đá phạt có sự kiện nhưng CHƯA BAO GIỜ SÚT ĐƯỢC.
- Việt vị 13/trận (thực tế ~2–3), thẻ vàng 8/trận (thực tế ~3–4).
- Chuyền chọn mục tiêu không có chi phí đi ngang → sinh ra zigzag giả
  (file 65), cầu thủ mang bóng bị kéo về giữa → chuyền biên / cắt ngược = 0.
- Không phát hiện phase, không thay người, chấn thương chưa bao giờ xảy
  ra trong mẫu (ngưỡng năng lượng < 25 không tới được).
- Thủ môn chỉ là xác suất cứu thua theo chỉ số, không có bay người.

## Trụ 1 — Vật lý bóng thật (làm trước nhất)

- Đường đạn: bóng bay lên rồi rơi xuống vì trọng trường, không bay thẳng.
- Xoáy làm cong (Magnus): xoáy lấy từ điểm chạm bóng + chỉ số xoáy của
  cầu thủ sút. Repo đá phạt KHÔNG có phần này — tự thiết kế.
- Nảy: chạm đất nảy lên theo hệ số nảy của mặt sân; chạm cột/xà bật ra;
  vào lưới thì lưới hãm bóng lại (học repo đá phạt).
- Prototype `engine/src/ball-physics.ts` làm riêng, có test số, CHƯA nối
  vào sim để khỏi vỡ test cũ. Nối vào sim ở bước 2 (sút + chuyền bổng).

## Trụ 2 — Chuyển động cầu thủ thật

- Tăng tốc / giảm tốc từ từ theo tốc độ + sự nhanh nhẹn (FM: pace,
  acceleration, agility). Tốc độ tối đa = pace × thể lực × phong độ;
  mệt thì chậm lại rõ rệt, hiệp 2 yếu đi.
- Không đi xuyên qua nhau: hai cầu thủ quá gần thì đẩy nhau ra (bán kính
  thân người).
- Di chuyển không bóng liên tục: chạy chỗ, kéo người, bọc lót — không
  đứng yên chờ bóng.
- Lực giữ đội hình (ý nam châm của ba): đề xuất dùng cả hai chiều theo
  vai trò — xa vị trí chuẩn thì lò xo kéo về, gần bóng thì hút mạnh về
  bóng để pressing. Ba chưa chốt chiều lực → đề xuất này chờ ba sửa.

## Trụ 3 — Thủ môn thật

- Chọn vị trí: đứng che góc sút theo vị trí bóng, không đứng chết giữa
  khung thành.
- Phản xạ theo chỉ số (reflexes, anticipation, agility): bóng gần thì
  cứu được nhiều, bóng xa + hiểm thì ít.
- Bay người: có thời gian bay theo khoảng cách, tay vươn theo xương tay
  của mô hình 3D. Repo match-viewer KHÔNG có động tác bay người — phải
  tự làm bằng cách nghiêng/ngã người theo hướng bóng.

## Trụ 4 — Đá phạt và tình huống cố định thật

- Đá phạt: bê cơ chế repo đá phạt (điểm chạm + góc + lực + đường cong
  xem trước) + xoáy Magnus (trụ 1) + hàng rào nhảy lên + thủ môn bay
  người (trụ 3) + ảnh hưởng chỉ số cầu thủ sút (repo gốc không có).
- Phạt góc: chạy chỗ + đánh đầu theo chỉ số heading/jumping.
- Penalty, ném biên: làm sau đá phạt.

## Trụ 5 — Phase và khối đội hình thật

- Phát hiện phase từ dữ liệu (đội nào có bóng, bóng ở 1/3 sân nào, tốc
  độ tấn công) — sim hiện CHƯA có phát hiện phase.
- Mỗi phase có shape riêng (file 55: buildup 3-2-5, established attack
  2-2-6, established defence 4-4-2…) + khối đội hình + khoảng trống đo
  được (file 65).
- Khi phase detection xong, viewer 3D mới có nhãn phase thật (hiện tại
  viewer chỉ có possession + 1/3 sân).

## Trụ 6 — Dữ liệu đầu vào (video) — vào SAU

- Video trận đấu chỉ là input, theo 3 mức đã báo ba: (1) phân rã chiến
  thuật bằng mắt, (2) trích vị trí ở khoảnh khắc chốt, (3) tracking tự
  động cả trận. Mức 1 làm được ngay khi engine xong khung; mức 3 cần
  GPU + soát tay, không bao giờ đạt chuẩn Opta.

## Thứ tự làm

1. Prototype vật lý bóng + test số (đang làm).
2. Nối vật lý bóng vào sim: sút + chuyền bổng bay theo đường đạn + xoáy.
3. Chuyển động cầu thủ: tăng tốc + không xuyên nhau + di chuyển không bóng.
4. Phát hiện phase + shape theo phase.
5. Thủ môn bay người.
6. Đá phạt đầy đủ (cơ chế repo + Magnus + hàng rào + thủ môn).
7. Hiệu chỉnh toàn bộ: đo lại bàn/trận, sút, việt vị, thẻ, tỉ lệ chuyền
   về mức thực tế; vòng nào lệch thì sửa vòng đó, không sửa bằng cảm tính.
8. Video input mức 1 (phân rã chiến thuật) để đối chiếu engine với thực tế.

## Chỉ số kiểm chứng "siêu xịn" (phải đo, không nói suông)

- Bàn/trận: 2.5–3.0. Sút/trận: 22–28. Việt vị: 2–3/trận. Thẻ vàng: 3–4/trận.
- Tỉ lệ chuyền thành công: ~80–85%.
- Tốc độ chạy tối đa của cầu thủ nhanh nhất: ~9–10 m/s.
- Đá phạt 25m có xoáy: bóng cong 2–4m so với đường thẳng.
- Không cầu thủ nào đi xuyên qua nhau; không cầu thủ nào đứng yên quá
  5 giây khi bóng đang sống (trừ thủ môn chờ bóng).
- Khi đạt hết các chỉ số trên bằng test đo thật thì mới gọi là siêu xịn;
  trước đó chỉ gọi là "đang nâng cấp".
