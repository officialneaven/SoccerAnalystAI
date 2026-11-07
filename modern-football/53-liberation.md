# Gánh = giải thoát — một position gánh được bao nhiêu vị trí

Ngày: 2026-10-30. Code: `player-database/liberation.ts` +
`liberation-demo.ts` (đã chạy). Nối vào matrix file 49 ở tầng
L4 (micro) và data engine file 51.
Trạng thái: đã qua QC độc lập vòng 1: PASS, không finding
chặn (demo 5/3/2 + marginal +5/+0 khớp, trừ trùng teammate +
duty đúng cả hai chiều, số cấu trúc ghi rõ trạng thái ở cả 3
file, không số liệu Rodri nào không nguồn, capability/risk
dùng nhất quán, không cộng dồn qua tình huống). 3 điểm không
chặn NB1–NB3 (marginal phụ thuộc thứ tự, mapping một số 8,
hàm hiện tại là tầng cấu trúc chưa trọng số) đã sửa, không cần
QC lại. Chưa đủ LAP-10X nên chưa ghi green_bug_free.

## Phân biệt dứt khoát — gánh khác kiêm nhiệm

Ba đặt đúng ranh giới, và ranh giới này phải thành luật đo:

- **Kiêm nhiệm (versatility) = cầu thủ đó ĐÁ ĐƯỢC bao nhiêu
  vị trí.** FM đo bằng proficiency: dm 20, mc 20, amc 14... là
  kiêm nhiệm. Kiêm nhiệm nói về BẢN THÂN cầu thủ.
- **Gánh (liberation) = cầu thủ đó GIẢI THOÁT được cho bao
  nhiêu đồng đội.** Trong một tình huống, vì anh ta lo trọn một
  mảng (một zone, một tuyến pressing, một pha thoát pressing)
  một mình, nên đồng đội khỏi phải làm nhiệm vụ mặc định của
  họ, và đi lấp chỗ khác hoặc xử lý kiểu khác. Gánh đo bằng
  ĐỒNG ĐỘI được giải thoát, không đo bằng vị trí cầu thủ đó tự
  đá. Một cầu thủ chỉ đá được một vị trí vẫn có thể gánh 5
  người; một cầu thủ đá được 5 vị trí vẫn có thể không gánh ai
  nếu anh ta lúc nào cũng cần đồng đội bọc lót.

## Mô hình đo

L(X, tình huống) = danh sách các FreedDuty, mỗi cái gồm:
người được giải thoát, nhiệm vụ mặc định được khỏi làm,
nhiệm vụ mới họ làm thay, và hiệu ứng thuộc một trong hai
loại ba nêu:

- **+capability (tăng khả năng):** người được giải thoát làm
  thêm được thứ tấn công — dâng cao, overload, đứng giữa lines,
  chờ phản công.
- **−risk (giảm nguy cơ):** người được giải thoát khỏi phải làm
  thứ mạo hiểm — khỏi bước lên chặn phản công, khỏi lao ra
  quét, khỏi lùi về bịt lỗ.

Capacity của X trong một tình huống = số freedom, tách thành
capability và risk. Capacity của cả đội = tổng marginal: hai
cầu thủ không thể cùng nhận công giải thoát một nhiệm vụ của
cùng một đồng đội — key trừ trùng là teammate + duty, không
phải duty đơn thuần (hai đồng đội khác nhau được giải thoát
khỏi cùng loại nhiệm vụ là hai freedom khác nhau — lỗi này
demo đầu tiên đã mắc và đã sửa). Lưu ý: marginal phụ thuộc
thứ tự đầu vào — người đứng trước nhận công trước; tổng của
cả đội không đổi theo thứ tự, nhưng attribution cho từng cầu
thủ thì đổi, nên quy ước pivot chính đứng trước và không đọc
marginal như thuộc tính tuyệt đối của cầu thủ.

## Mẫu chuẩn — Rodri và các CDM hoàn hảo nhất

Rodri là mẫu chuẩn vì anh ta gánh bằng CẢ BA cơ chế: một mình
giữ pivot (không cần CB dạt vào hay số 8 lùi về), một mình
thoát pressing (không cần đồng đội tới nhận bóng ngắn), và một
mình đọc phản công (không cần CB bước lên). Các số dưới là
ĐẾM CẤU TRÚC từ logic đội hình — một pivot giữ một mình thì
bao nhiêu nhiệm vụ mặc định đổi chủ — KHÔNG phải số đo từ dữ
liệu trận đấu thật, và file này ghi rõ như vậy ở mọi chỗ:

- **Build-up (đội hình 3-2-5): gánh 5, toàn capability.** 2 CB
  khỏi kéo bóng lên, dạt biên làm option rộng; 2 FB khỏi lùi
  về nhận bóng ngắn, dâng cao làm width/overload; số 8 khỏi
  lùi về hỗ trợ thoát pressing, đứng cao giữa lines. Đây là
  lý do một CDM hoàn hảo biến đội hình từ 4-3-3 thành 3-2-5 mà
  không cần thêm cầu thủ tấn công nào. Lưu ý mapping: số 5
  này đếm đúng một số 8 — số 8 có nhiệm vụ mặc định lùi về
  hỗ trợ; trong sơ đồ có hai số 8 thì phải kiểm tra lại
  mapping trước khi áp số này sang.
- **Chuyển đổi phòng ngự: gánh 3, toàn risk.** 2 CB khỏi bước
  lên chặn phản công, giữ line bọc lót; thủ môn khỏi lao ra
  quét sau lưng. Đây là phần "giảm nguy cơ" mà bảng stats cá
  nhân của CDM không bao giờ hiện ra: bàn thua KHÔNG xảy ra
  vì CB không phải bước lên.
- **Phòng ngự có tổ chức: gánh 2, toàn capability.** Số 8 khỏi
  lùi về bịt trung lộ, đi pressing cao/bẫy biên; tiền đạo cánh
  khỏi lùi về hỗ trợ biên, đứng cao chờ phản công.

Tổng ba tình huống không cộng dồn thành một số duy nhất — gánh
là theo tình huống, vì cùng một cầu thủ có thể gánh 5 lúc
build-up nhưng chỉ gánh 2 lúc phòng ngự có tổ chức. Báo cáo
gánh mà không ghi tình huống là báo cáo sai.

## Các position khác gánh bao nhiêu — phác thảo cấu trúc

Cùng phương pháp đếm cấu trúc (chưa phải số đo), các position
khác gánh ít hơn CDM pivot vì ít nhiệm vụ trung tâm hơn:

- **Thủ môn chơi chân (sweeper-keeper): gánh 2–3.** 2 CB khỏi
  lùi sâu nhận bóng, dạt rộng; DM khỏi lùi về làm option đầu
  tiên. Hiệu ứng chủ yếu là capability lúc build-up.
- **Trung vệ chơi bóng: gánh 2.** DM khỏi lùi về kéo bóng;
  FB khỏi lùi về nhận bóng ngắn. Capability.
- **Hậu vệ biên bó trong (inverted FB): gánh 2.** Tiền đạo
  cánh khỏi bó trong, đứng rộng giữ width; tiền vệ trung tâm
  khỏi dạt biên lấp khoảng trống. Capability.
- **Tiền vệ box-to-box: gánh 2.** Tiền đạo khỏi lùi về làm
  bóng; tiền vệ trụ khỏi dâng cao lấp box muộn. Hỗn hợp
  capability + risk.
- **Tiền đạo pressing: gánh 2–3.** Tuyến tiền vệ khỏi lùi về
  vì pressing bắt đầu từ tiền đạo; CB đối phương bị ép chuyền
  dài. Chủ yếu là risk (giảm áp lực lên tuyến dưới).
- **Tiền vệ kiến thiết (số 10): gánh 2, chủ yếu capability.**
  Tiền đạo khỏi lùi về làm bóng; FB khỏi tạt nhiều vì bóng
  được đưa vào trung lộ.

CDM pivot là position gánh nhiều nhất vì nó nằm ở giao điểm
của cả ba pha: build-up, chuyển đổi, phòng ngự có tổ chức.
Đó cũng là lý do CDM hoàn hảo nhất trông "bình thường" trên
bảng stats cá nhân: một nửa giá trị của anh ta nằm ở stats
của đồng đội được giải thoát, không nằm ở stats của chính anh
ta. Engine đánh giá cầu thủ mà chỉ cộng stats cá nhân sẽ
định giá thấp đúng loại cầu thủ này — vì vậy liberation phải
vào tầng L4 micro và cộng vào giá trị cầu thủ ở L5/L6 dưới
dạng "giá trị giải thoát", tách riêng khỏi stats cá nhân để
không double-count.

## Đo thật như thế nào — spec cho sim và tracking

Đo thật cần, theo từng tình huống, ba thứ:

1. **Zone coverage một mình:** cầu thủ X có mặt trong zone
   (bán kính ~10m quanh điểm nóng) và xử lý tình huống (duel,
   interception, nhận bóng thoát pressing) mà không cần đồng
   đội thứ hai vào cùng zone trong 3 giây tiếp theo.
2. **Duty shift của đồng đội:** đồng đội Y trong 10 giây sau
   đó làm nhiệm vụ khác nhiệm vụ mặc định của Y (ví dụ FB từ
   "đứng thấp" thành "dâng cao qua line giữa sân"), và Y không
   phải quay về nhiệm vụ cũ vì X thất bại.
3. **Giá trị của nhiệm vụ mới:** capability = xG của chuỗi
   tấn công mà Y tham gia sau khi được giải thoát; risk = xGA
   của pha phản công đã không xảy ra vì Y giữ vị trí (đo bằng
   counterfactual của sim: chạy lại tình huống không có X giữ
   pivot và so xGA — chỉ sim làm được, dữ liệu thật không có
   counterfactual).

FM tổng hợp KHÔNG đo được gánh: interceptions, defensive
actions, progressive, pass accuracy cao chỉ GỢI Ý khả năng
gánh, không chứng minh — một CDM có số đẹp vẫn có thể cần CB
bước lên bọc lót thường xuyên. Proxy chỉ dùng để sàng lọc
ứng viên, không dùng để kết luận capacity.

## Gap mở

1. Đo thật trong sim: cần zone coverage + duty shift + giá trị
   nhiệm vụ mới — sim hiện có vị trí từng tick và event, chưa
   có ba lớp đo này.
2. Liberation theo từng trận và từng đối thủ: gánh của cùng
   một cầu thủ thay đổi theo pressing của đối phương — chưa có
   dữ liệu per-match.
3. Cộng giá trị giải thoát vào L5/L6 mà không double-count:
   cần quy tắc phân bổ (giá trị của Y chỉ tính cho X khi Y
   không tự tạo ra nó một mình) — chưa định nghĩa xong.
