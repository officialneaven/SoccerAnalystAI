# Vòng 5 — Mean-lead + NOT_REACHED (Q&A nguyên văn)

- Hỏi ngày 2026-11-08 ~08:36–08:40 +07, trong chat "Viết giả lập bóng đá 2D (1)" — https://chatgpt.com/c/6aefcc6b-33ec-83ec-abbf-f916ccc832b8 (tiếp mạch vòng 1–4). Tài khoản: Tran Anh Tu, gói Free. ChatGPT trả lời xong trong 15 giây, không báo đầy ngữ cảnh.
- Đây là vòng cuối trong kế hoạch 5 vòng. Trạng thái: giả thuyết PROVISIONAL — chưa kiểm chứng bằng code/số đo thì không đưa vào engine. (Lưu ý của browser agent: một vài công thức/đoạn code trong trang được trình xuất ký tự rời rạc nên đã viết lại dưới dạng ký hiệu đọc được, giữ nguyên nội dung.)

---

## CÂU HỎI (nguyên văn đã gửi)

Vòng 5: lead (điểm đến của bóng so với receiver) + NOT_REACHED (receiver không tới được điểm đến). Đây là cổng trượt mà chẩn đoán của tao DỪNG ở "chưa xác lập nguyên nhân" — tao cần cơ chế, không cần chỉnh số.

- Mean lead (chuyền thành công) 6,31m vs cổng ≤6,15m. Phân rã: sprint-run lead ĐÚNG dự báo (10,64→9,75m, damping hai pha làm đúng việc); nhưng jog-run lead TĂNG 4,32→5,11m (+0,79m) và share jog tăng 49,9%→58,7% — reselection (chọn lại target khi flight đổi) ăn hết hiệu ứng damping. Dự báo ban đầu chỉ lường reselection +0,13m, thực tế +0,31–0,39m. Nguyên nhân tăng jog-mean CHƯA xác lập: có thể do §2 ép passer chọn target lateral/xa hơn → pass dài hơn → lead dài hơn; hoặc do extra time ở jog phase. Chưa đo breakdown theo độ dài đường chuyền.
- NOT_REACHED (receiver không tới điểm đến của bóng): 0 → 7,3 → 10,0/trận qua các bước §1/§2/§3, đúng biên cổng ≤10. Breakdown theo runSpeed CHƯA đo.
- Bối cảnh: lead damping hai pha của tao là hàm theo flight; nhưng trong trận live, tập flight ĐỔI (target khác, mix khác) nên dự báo tính trên flight cũ không áp được. Receiver displacement median ~5,2m (thật ~2,3m): người nhận engine chạy quá xa.
- Tốc độ: engine hiện 3 nấc rời rạc walk/jog/sprint, tốc độ đạt ngay trong 1 tick, không có ramp tăng tốc (L8 accel ramp đang implement: tăng tốc theo FM acceleration, tách khỏi tốc độ tối đa).

CÂU HỎI:
1. Lead của một đường chuyền nên được tính từ cái gì — vị trí receiver LÚC KICK + vận tốc hiện tại của họ, hay vị trí DỰ ĐOÁN khi bóng tới + khả năng tăng tốc của họ? Jog-run lead tăng trong khi sprint-run lead giảm, theo mày, nói lên điều gì về hàm lead: có phải hàm lead đang "đoán" receiver chạy nhanh hơn thực tế ở pha jog (vì không có ramp tăng tốc, model tưởng receiver đạt tốc độ jog ngay lập tức)?
2. Reselection: khi nào thì "chọn lại target giữa flight" là đúng (bóng đổi hướng vì bị chặn? receiver đổi ý?), và khi nào là lỗi (passer chọn target mới chỉ vì target cũ không còn đẹp)? Có nên CẤM reselection sau một thời điểm nhất định trong flight (commit point), hay reselection phải đi kèm điều kiện (vd: chỉ khi target mới tốt hơn hẳn + còn đủ thời gian bay)?
3. NOT_REACHED: receiver không tới điểm đến — lỗi ở phía nào: (a) lead tính quá xa so với khả năng chạy tới của receiver trong thời gian bóng bay; (b) receiver bắt đầu chạy quá muộn (không dự đoán trước); (c) receiver chọn tốc độ sai (jog trong khi cần sprint)? Với mỗi khả năng, đo bằng chỉ số nào để phân biệt (vd: khoảng cách còn thiếu lúc bóng tới đất, thời điểm receiver bắt đầu chạy so với lúc kick, runSpeed đã chọn)? Và cơ chế sửa cho từng khả năng là gì — KHÔNG phải chỉnh số lead, mà là đổi cơ chế tính/chọn?
4. Pass dài vs pass ngắn: nếu breakdown theo độ dài đường chuyền cho thấy pass dài là nguồn chính của lead tăng + NOT_REACHED, thì cơ chế nào khiến passer CHỌN pass dài — có phải vì không có option ngắn tốt (đồng đội không chạy chỗ mở lane), hay vì utility của pass dài đang được tính quá cao? Trả lời theo hướng cơ chế, không phải "giảm trọng số pass dài".

---

## TRẢ LỜI (nguyên văn)

Vòng 5 có một điểm rất quan trọng: lead, receiver displacement và NOT_REACHED không phải ba lỗi độc lập. Chúng có thể cùng xuất phát từ một vấn đề kiến trúc: hệ thống chọn điểm đến của bóng mà chưa kiểm tra đầy đủ khả năng tiếp cận điểm đó của receiver trong thời gian bay thực tế.

### 1. Lead nên tính từ đâu

#### 1.1. Lead không phải một số, mà là kết quả của reachability constraint

Lead = ||P_ball,target − P_receiver,kick||. Trong đó P_receiver(T) = P0 + V0·T + ½·a·T², với a theo FM acceleration; v(t) = min(v0 + a·t, v_max), tức speed(t) = min(initialSpeed + acceleration·t, maxSpeed).

L8 accel ramp không chỉ sửa animation mà sửa cơ chế tính lead: trước L8, hàm lead dùng v_max ngay từ t = 0 nên overestimate quãng đường receiver đi được trong flight ngắn — đây là lỗi hệ thống, không phải lỗi số. Sprint-run lead giảm đúng vì sprint flight dài hơn, ramp chiếm tỉ lệ nhỏ; jog-run lead tăng vì jog flight ngắn hơn, ramp chiếm tỉ lệ lớn — nên jog là nơi sai số ramp lộ rõ nhất, đồng thời jog chiếm tỉ trọng tăng. Lead không nên là đầu vào độc lập quyết định điểm chuyền. Nó nên là kết quả của bài toán tìm điểm đến thỏa mãn reachability.

#### 1.2. Khuyến nghị: tính target từ reachability, không từ lead

Dùng PassFeasibilityChecker với các hàm: predictReceiverPositionAtArrival(receiver, flightTime) (tính vị trí dự đoán khi bóng tới, dùng công thức tăng tốc ở trên), isReachable(receiver, target, flightTime) (kiểm tra target có nằm trong reachable set không), solveTargetPosition(receiver, desiredDirection, flightTime) (tìm điểm đến tối ưu trong reachable set). Quy trình solve: với mỗi receiver, tính T_flight từ pass power/distance; tính vị trí dự đoán; tính reachable set; intersect với vùng an toàn; chọn điểm tối ưu trong reachable set (tối đa progression trong khi vẫn reachable); fallback: nếu không có điểm nào reachable thì không chuyền mà giữ bóng/chọn receiver khác.

#### 1.3. Giả thuyết cần kiểm chứng

Nếu jog-run lead tăng do thiếu accel ramp, thì sau khi implement L8: jog-run lead giảm mạnh hơn sprint-run lead; NOT_REACHED giảm ở nhóm jog nhiều hơn sprint; receiver displacement median giảm từ 5,2m về gần 2,3m thật. Nếu không giảm → nguyên nhân là reselection/pass dài. Chưa kết luận ramp là nguyên nhân, chỉ là giả thuyết mạnh nhất.

### 2. Reselection

#### 2.1. Phân biệt hợp lệ vs lỗi

Hợp lệ: sự kiện ngoại sinh làm target cũ không còn khả thi về vật lý — bóng bị chặn/đổi hướng, receiver bị phạm lỗi/chặn, đối thủ cắt lane sau kick. Lỗi: target mới chỉ tốt hơn theo utility nhưng không thay đổi tính khả thi — passer đổi ý vì target mới "đẹp hơn" — đây là lỗi kiến trúc: không có hệ thống bóng đá thật nào cho phép passer đổi target sau khi bóng đã rời chân; điều đang xảy ra là mô hình đang lẫn lộn hai quyết định: chọn receiver trước kick và điều chỉnh điểm đến trong flight.

#### 2.2. Cơ chế commit

Commit point không phải thời gian tuyệt đối mà là điểm không thể quay lại về vật lý: sau khi bóng rời chân, target bị khóa (frozen); trước kick, cho phép reselection tự do; trong flight, chỉ cho phép điều chỉnh nhỏ trong reachable set của receiver hiện tại (không đổi receiver), và chỉ khi bóng bị deflection. Không cho phép reselection sau kick nếu không có deflection.

#### 2.3. Điều kiện reselection nếu vẫn muốn giữ

Chỉ khi (a) target mới tốt hơn hẳn: utility mới > utility cũ × 1,5 (không phải 1,1); (b) còn đủ thời gian bay: T_remaining > T_min để receiver điều chỉnh hướng; (c) target mới vẫn reachable: kiểm tra reachability trước khi đổi. Nếu bất kỳ điều kiện nào không thỏa → giữ target cũ. Implement khóa target bằng PassTargetLockState { UNLOCKED, LOCKED, DEFLECTION_ADJUSTMENT } và PassTargetLock { state, lockedReceiverId, lockedTarget, lockTime, canReselect(newTarget, timeRemaining): boolean }.

#### 2.4. Đo lường

Log reselection events: số lần reselection/trận, thời điểm reselection (t/T_flight), delta utility (mới − cũ), số lần reselection dẫn tới NOT_REACHED. Nếu >50% reselection xảy ra sau 50% flight và delta utility nhỏ (<20%) → reselection đang là lỗi, không phải tính năng.

#### 2.5. Dự báo

Nếu khóa target sau kick, mean lead giảm 0,3–0,5m (đúng khoảng reselection +0,31–0,39m đã đo), NOT_REACHED giảm 2–3/trận.

### 3. NOT_REACHED: ba giả thuyết, ba chỉ số, ba cơ chế sửa

(a) Lead quá xa: chỉ số d_short = khoảng cách còn thiếu lúc bóng tới đất; nếu d_short lớn và ổn định (>2m) → lead tính quá xa. Sửa: reachability-constrained targeting — chỉ chọn điểm đến trong reachable set.
(b) Receiver bắt đầu chạy quá muộn: chỉ số t_start − t_kick (thời điểm receiver bắt đầu chạy so với lúc kick); nếu t_start − t_kick > 0,2s → receiver không dự đoán trước. Sửa: receiver phải nhận được pass intent trước kick (pre-kick signal), bắt đầu chạy cùng lúc kick hoặc trước kick 0,1–0,2s (anticipation).
(c) Receiver chọn tốc độ sai: chỉ số runSpeed đã chọn so với runSpeed cần thiết (tính từ khoảng cách/thời gian bay); nếu receiver chọn jog trong khi cần sprint → lỗi chọn tốc độ. Sửa: runSpeed không phải lựa chọn tự do mà là kết quả của reachability: nếu khoảng cách > jog_reachable_distance thì bắt buộc sprint; nếu vẫn không reachable bằng sprint thì không chuyền.

#### 3.1. Phân loại bằng counterfactual simulation

Với mỗi NOT_REACHED, chạy lại simulation với ba thay đổi: (1) lead giảm 20% → nếu receiver tới được → lỗi (a); (2) receiver bắt đầu chạy sớm hơn 0,2s → nếu tới được → lỗi (b); (3) receiver chạy sprint thay vì jog → nếu tới được → lỗi (c). Chỉ thay đổi một biến mỗi lần. Log kết quả phân loại vào NOT_REACHED_CLASSIFICATION: { LEAD_TOO_FAR, LATE_START, WRONG_SPEED, MULTIPLE, UNREACHABLE_EVEN_WITH_SPRINT }.

#### 3.2. Cơ chế sửa chung

Không sửa lead, sửa pipeline: (1) Pre-kick: receiver nhận pass intent, bắt đầu di chuyển anticipation; (2) Kick: tính target từ reachability, khóa target; (3) Flight: receiver chạy với tốc độ cần thiết (không phải tốc độ đã chọn trước); (4) Arrival: nếu receiver không tới được dù đã sprint từ đầu → lỗi ở bước (2), không phải bước (3).

#### 3.3. Dự báo

Nếu (a) là chính → NOT_REACHED giảm 50–70% sau khi implement reachability; nếu (b) là chính → giảm 30–40% sau khi implement pre-kick signal; nếu (c) là chính → giảm 20–30% sau khi implement runSpeed từ reachability. Cần đo breakdown trước khi sửa.

### 4. Pass dài vs pass ngắn

#### 4.1. Không phải trọng số, mà là thiếu option ngắn

Nếu breakdown cho thấy pass dài là nguồn chính, câu hỏi không phải "tại sao passer chọn pass dài" mà "tại sao không có pass ngắn tốt". Hai giả thuyết: (a) Đồng đội không chạy chỗ mở lane: receiver không di chuyển vào khoảng trống, không tạo passing lane an toàn → passer buộc phải chọn pass dài vì đó là option duy nhất có lane mở. Chỉ số: số lượng passing lane mở cho pass ngắn (<15m) tại thời điểm kick; nếu <2 lane mở/trận thì lỗi ở off-ball movement, không phải ở passer. (b) Utility của pass dài được tính quá cao: utility hiện tại có thể đang cộng progression value mà không trừ đủ risk. Công thức đề xuất: PassValue = P(Complete) × V_possession + P(Progress) × V_progression − P(Loss) × C_loss. Trong đó P(Complete) phải tính từ reachability (không phải từ khoảng cách đơn thuần), C_loss phải tính từ vị trí mất bóng (mất bóng ở 1/3 cuối sân nguy hiểm hơn mất bóng ở sân nhà). Nếu P(Complete) của pass dài đang được tính từ khoảng cách mà không tính reachability → pass dài bị overvalue.

#### 4.2. Cơ chế sửa

(a) Nếu thiếu lane ngắn: sửa off-ball movement — receiver phải di chuyển vào khoảng trống trước khi passer cần chuyền (pre-positioning), không phải sau khi passer đã chọn target. (b) Nếu utility quá cao: sửa PassValue — P(Complete) phải là hàm của reachability, không phải hàm của khoảng cách; C_loss phải là hàm của vị trí mất bóng.

#### 4.3. Bảng kiểm chứng

Short (<15m): lead tăng nhỏ, NOT_REACHED thấp — không sửa lead, kiểm tra off-ball. Medium (15–30m): lead tăng vừa, NOT_REACHED trung bình — kiểm tra P(Complete) và reachability. Long (>30m): lead tăng lớn, NOT_REACHED cao — kiểm tra utility và lane availability.

#### 4.4. Dự báo

Nếu pass dài là nguồn chính và nguyên nhân là thiếu lane ngắn → sau khi sửa off-ball, share pass dài giảm 10–15%, NOT_REACHED giảm 3–4/trận; nếu nguyên nhân là utility quá cao → sau khi sửa PassValue, share pass dài giảm 5–10%, NOT_REACHED giảm 2–3/trận.

### 5. Thứ tự ưu tiên sửa (không phải chỉnh số)

P0 — Reachability-constrained targeting: thay lead-based targeting bằng reachability check. Tác động: giảm cả lead và NOT_REACHED cùng lúc.
P1 — Khóa target sau kick (commit point): ngăn reselection sau kick trừ khi deflection. Tác động: giảm mean lead 0,3–0,5m, giảm NOT_REACHED 2–3/trận.
P2 — Pre-kick signal + anticipation: receiver bắt đầu chạy trước kick 0,1–0,2s. Tác động: giảm NOT_REACHED do late start.
P3 — L8 accel ramp: implement acceleration theo FM, tách khỏi tốc độ tối đa. Tác động: sửa cơ chế tính lead, giảm jog-run lead.
P4 — Counterfactual classification cho NOT_REACHED: đo breakdown theo runSpeed và theo nguyên nhân. Tác động: xác lập nguyên nhân trước khi sửa tiếp.
P5 — Off-ball movement + PassValue: sửa lane ngắn và utility. Tác động: giảm share pass dài nếu đó là nguồn chính.
Lưu ý: P0 và P1 phải làm trước P3, vì nếu lead vẫn được tính từ v_max ngay từ t = 0 thì accel ramp không sửa được gì — ramp chỉ có ý nghĩa khi lead đã được tính từ reachability.

### 6. Những điều cần xác lập trước vòng 6 (đo, không đoán)

1. Breakdown lead theo độ dài đường chuyền: short/medium/long × walk/jog/sprint.
2. Breakdown NOT_REACHED theo runSpeed: walk/jog/sprint × d_short.
3. Thời điểm receiver bắt đầu chạy so với lúc kick: t_start − t_kick.
4. Số lượng passing lane mở cho pass ngắn tại thời điểm kick.
5. Reselection log: thời điểm, delta utility, kết quả.
6. Counterfactual classification: mỗi NOT_REACHED thuộc loại nào.
7. Định nghĩa lead hiện tại: lead 6,31m được đo từ receiver tại thời điểm kick tới điểm đến cuối cùng của bóng, hay từ receiver tại thời điểm dự đoán bóng tới?

Kết luận vòng 5: Tao chưa kết luận jog-run tăng lead là do acceleration ramp, cũng chưa kết luận pass dài là nguyên nhân chính của NOT_REACHED. Nhưng có thể xác định hướng sửa: chuyển từ lead-based targeting sang reachability-constrained pass targeting, khóa pass target sau kick, và phân loại NOT_REACHED bằng counterfactual simulation. Đó là sửa cơ chế, không phải chữa triệu chứng bằng cách giảm số mét lead.

(Hết toàn văn câu trả lời.)

---

## Ghi chú của con sau vòng 5 — trả lời câu hỏi 7 của ChatGPT (đã đối chiếu code)

- Định nghĩa lead 6,31m: đo từ **vị trí receiver LÚC KICK tới điểm đến cuối cùng của bóng (flight target = lead point)**, chỉ tính trên các lần nhận thành công. Bằng chứng: `cycles/cycle-l5c-diag-2026-11-06/measure-l5c-lead.ts` dòng 4 ("leadDist = dist(receiver at kick, flight target = lead point)") và dòng 69 (`leadDist: Math.hypot(fl.targetX - tp.x, fl.targetY - tp.y)` với tp là receiver tại kick). KHÔNG phải từ vị trí dự đoán khi bóng tới.
- Lưu ý thứ tự: vòng 5 nói P0 (reachability) + P1 (khóa target) phải làm TRƯỚC P3 (L8 accel ramp) — đây là lần thứ hai ChatGPT đề xuất đổi thứ tự so với hàng đợi hiện tại (vòng 1 đề xuất L6 trước L8; hiện L8 đang implement dở). Chưa đổi gì — để ba quyết.
- Vòng 5 kết thúc chương trình 5 vòng đã lên kế hoạch. 7 mục "cần xác lập trước vòng 6" là việc ĐO của mình (breakdown lead/NOT_REACHED, t_start−t_kick, lane ngắn, reselection log, counterfactual classification, định nghĩa lead — mục 7 đã trả lời ở trên), không phải câu hỏi để gửi tiếp cho ChatGPT ngay. Có mở vòng 6 sau khi đo xong hay không — để ba quyết.
