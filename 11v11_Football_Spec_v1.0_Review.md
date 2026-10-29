# Sakura Brick 11v11 Football — Đặc tả v1.0 (bản rà soát để duyệt)

> **Trạng thái:** Bản đề xuất sau rà soát — **chưa được phê duyệt, chưa viết code**  
> **Ngày rà soát:** 29/10/2026  
> **Mục tiêu tài liệu:** Chốt định hướng sản phẩm, kiến trúc, mô hình mô phỏng, cách dữ liệu tác động đến cầu thủ, replay, analytics, backtest, kiểm thử và tiêu chí nghiệm thu.  
> **Nguyên tắc:** Kiểm kê và tận dụng repos/CSDL hiện có trước khi quyết định xây mới.

---

## 0. Tóm tắt quyết định

Sakura Brick là một **nền tảng mô phỏng trận bóng đá 11v11 trên trình duyệt**, có 3D viewer, AI điều khiển cả 22 cầu thủ, trình chỉnh chiến thuật, replay, phân tích hành vi chiến thuật và chạy backtest nhiều trận. Khi dữ liệu thực phù hợp và có quyền sử dụng, nền tảng còn hỗ trợ phân tích trận đấu thực.

Không xây đây như một game điều khiển cầu thủ bằng tay. Người dùng là HLV/nhà phân tích: thiết lập đội hình, vai trò, pressing, khối phòng ngự và nguyên tắc tấn công; AI tự vận hành trận đấu; người dùng xem, tua lại, phân tích và kiểm thử biến thể chiến thuật.

### Quyết định đã được người dùng chọn

| Hạng mục | Quyết định | Diễn giải triển khai |
|---|---|---|
| Nền tảng | **Web browser** | Ưu tiên Chrome/Edge desktop; responsive ở mức cần thiết. Chưa mặc định cần backend hoặc tài khoản. |
| Điều khiển trận | **AI điều khiển cả 22 cầu thủ** | Người dùng chỉnh chiến thuật, chọn đội hình/cầu thủ và xem replay; không điều khiển trực tiếp một cầu thủ trong MVP. |
| Thời lượng | **Quick match 3 phút, cấu hình được** | 3 phút là thời gian mô phỏng của trận mặc định; tốc độ phát lại có thể nhanh/chậm, không làm thay đổi logic trận. 90 phút có thể là preset sau này. |
| Ưu tiên kỹ thuật | **Logic đúng và tái lập trước** | Mọi hành vi, metric và kết quả phải có quy tắc, seed, phiên bản và test. |
| Đội mặc định | **Manchester United** | Đội mặc định trong giao diện; roster chính xác được chốt sau kiểm kê CSDL và xác nhận snapshot/ngày dữ liệu. |
| Phạm vi | **Mô phỏng + phân tích trận thực khi dữ liệu đủ** | Không giả định có tracking nếu nguồn chỉ có events hoặc thống kê tổng hợp. |
| Tài nguyên sẵn có | **Có repos và CSDL do người dùng chuẩn bị** | Giai đoạn đầu phải audit tài sản đang có; không áp đặt viết lại toàn bộ. |

### Hòa giải yêu cầu “logic đúng trước” và “đồ họa 3D đẹp, chuyển động mượt trước”

Hai yêu cầu này được hiểu thành **hai đường chất lượng song song, với ưu tiên kiểm chứng logic cao hơn khi có xung đột**:

1. **Đường mô phỏng:** quy tắc bóng đá, hành vi AI, thứ tự cập nhật, seed, event log, replay và metric phải đúng, đo được và tái lập.
2. **Đường trình bày:** từ vertical slice đầu tiên phải có sân 3D đẹp, 22 cầu thủ chuyển động mượt, camera tốt, bóng đồng bộ chân, animation chuyển trạng thái tự nhiên. Không chờ đến cuối dự án mới làm hình ảnh.
3. Renderer không được quyết định kết quả trận đấu. Simulation chạy theo fixed timestep; renderer nội suy trạng thái để hiển thị 60 FPS hoặc cao hơn.
4. Khi đồ họa đẹp hơn làm giảm độ chính xác hoặc tính tái lập, giữ simulation ổn định; tối ưu asset, animation, culling, bóng đổ và rendering thay vì thay đổi logic để “diễn” cho đẹp.

---

## 1. Tầm nhìn sản phẩm và ranh giới

### 1.1 Sakura Brick phải làm được gì?

- Mô phỏng trận 11v11: cầu thủ, thủ môn, bóng, di chuyển, chuyền, nhận, rê, tranh chấp, sút, cản phá, bóng chết và chuyển quyền kiểm soát.
- AI theo đội và theo cá nhân: duy trì cấu trúc, pressing có phối hợp, che đường chuyền, bọc lót, hỗ trợ người cầm bóng, chạy chỗ, chuyển trạng thái.
- Chiến thuật theo pha: hình dạng **có bóng** và **không bóng**; tổ chức build-up, tiến bóng, final third, high press, mid-block, low-block, chuyển trạng thái và phòng ngự chống phản công.
- 3D match viewer: camera truyền hình/chiến thuật, timeline, play/pause, tốc độ phát, tua đến sự kiện, đường chạy và overlay chiến thuật.
- Replay có căn cứ: xem lại những gì đã xảy ra từ log/snapshot; không tự chạy lại AI khi người dùng kéo timeline.
- Tactical analytics: pressing distance/angle, press coordination, cover, line spacing, space exposure, regain time, role compliance, chance quality và những lần cấu trúc bị phá vỡ.
- Backtest: chạy nhiều trận/seed, so sánh chiến thuật trên các điều kiện tương đương, thể hiện độ biến thiên và mức bất định.
- Phân tích trận thực khi nguồn có dữ liệu phù hợp; nguồn, mức độ bao phủ và giới hạn dữ liệu phải được hiển thị.
- Hỗ trợ import dữ liệu cầu thủ từ CSDL hiện có, qua adapter có kiểm tra schema và quyền sử dụng.

### 1.2 Không nằm trong MVP

- Điều khiển trực tiếp một cầu thủ bằng bàn phím/controller.
- Game sự nghiệp hoàn chỉnh kiểu Football Manager: chuyển nhượng, tài chính CLB, đào tạo dài hạn, tuyển trạch toàn cầu, tương tác báo chí, hợp đồng và mô phỏng giải đấu nhiều mùa.
- Tự tuyên bố dự đoán bóng đá ngoài đời có độ chính xác cao khi chưa đánh giá độc lập.
- Dùng machine learning/RL làm bộ điều khiển chính ngay từ đầu.
- Tái tạo dữ liệu tracking của 22 cầu thủ từ bảng thống kê hoặc sự kiện thưa mà không có mô hình ước lượng đã được xác thực.
- Nhúng asset, animation, logo, kit, ảnh hoặc dữ liệu có bản quyền khi chưa rõ quyền sử dụng.

### 1.3 Định vị so với game manager

Football Manager (FM) là benchmark về mô phỏng quản lý bóng đá, database, vai trò cầu thủ và mối quan hệ giữa chiến thuật với diễn biến trận đấu. Sakura Brick không nên cạnh tranh ngay ở toàn bộ chiều rộng quản lý CLB. Lợi thế sản phẩm nên tập trung vào:

- Mô hình hành vi và chiến thuật có thể kiểm tra, giải thích, đo metric và phát lại.
- Công cụ thí nghiệm: sửa một biến chiến thuật, chạy nhiều seed và so sánh có kiểm soát.
- Nối chặt giữa 3D replay, log quyết định, dữ liệu không gian và vi phạm chỉ đạo.
- Hỗ trợ dữ liệu trận thực với provenance và báo rõ phần nào quan sát được/phần nào suy luận.
- Trải nghiệm web dễ mở, dễ chia sẻ, nhưng vẫn giữ mô phỏng nhất quán khi batch run.

Không được tuyên bố Sakura Brick “chính xác hơn FM” cho đến khi có định nghĩa metric, test fixture và benchmark độc lập.

---

## 2. Đối chiếu trực tiếp với các game hiện có

### 2.1 Chuẩn đối chiếu và giới hạn của thông tin công khai

Tính đến ngày 29/10/2026:

- **Football Manager 26 (FM26)** là bản phát hành hoàn chỉnh có thể dùng làm chuẩn đối chiếu cho match engine và mô hình tactics.
- **Football Manager 27 (FM27)** đã công bố ngày phát hành chính thức 10/11/2026; trang chính thức quảng bá giai đoạn preview 29/10–03/11. Nội dung preview/build phát triển không được coi là chất lượng cuối cùng đã được xác nhận. Trong bản đặc tả này, tính năng FM27 chỉ được ghi nhận ở mức **đã công bố**, không dùng làm benchmark kết quả cuối cùng.
- **EA SPORTS FC 26 Manager Career** là đối chiếu hữu ích cho chất lượng chuyển động/visual và công cụ chiến thuật, nhưng định hướng có gameplay tương tác khác với mô phỏng HLV tự động 22 cầu thủ của Sakura Brick.
- Các trò chơi khác như Soccer Manager và We Are Football có thể hữu ích ở một số khía cạnh, nhưng không được đánh đồng với FM về chiều sâu match engine nếu chưa có thử nghiệm cùng tiêu chí.

**Điều không thể khẳng định từ nguồn công khai:** công thức số học chính xác, trọng số nội bộ, thứ tự từng bước, mô hình xác suất hay toàn bộ implementation riêng của FM. Vì vậy, cột “FM” dưới đây chỉ ghi tính năng/cơ chế được công bố hoặc quan sát ở cấp sản phẩm; không bịa ra pseudo-code nội bộ của FM.

### 2.2 Bảng so sánh trực tiếp

| Chiều so sánh | Football Manager 26 | FM27 — thông tin đã công bố trước phát hành | Sakura Brick v1.0 đề xuất |
|---|---|---|---|
| Mục tiêu chính | Quản lý CLB dài hạn, database, chiến thuật và match simulation | Tiếp tục hệ sinh thái FM, cập nhật Data Hub, Tactical Effectiveness, match presentation và UI | Mô phỏng trận 11v11 + giải thích chiến thuật + backtest định lượng |
| Độ rộng database | Rất rộng, có dữ liệu cầu thủ/nhân sự/đội/giải đấu; dữ liệu được cập nhật qua các patch | Tiếp tục mở rộng thông tin database và chỉ số | Tận dụng CSDL sẵn có sau audit; chưa cố xây database toàn cầu ngay |
| Dữ liệu cầu thủ tác động thế nào | Thuộc tính và độ phù hợp vị trí/vai trò ảnh hưởng việc lựa chọn cầu thủ và hành vi match engine; công thức chi tiết là proprietary | Có Tactical Effectiveness kết hợp Player Ability, Next Match Information, Player Buy-In và Tactical Understanding theo công bố chính thức | Mapping rõ thuộc tính vào **nhận thức → chọn hành động → thực thi → kết quả**, có bảng trọng số/phiên bản và test |
| Hình dạng chiến thuật | Có formation riêng khi có bóng/không bóng; role được thể hiện qua Visualiser; nhiều chỉ đạo theo khu vực/pha | Công bố Tactical Tweaks và Tactical Effectiveness; cần đánh giá build phát hành mới khi có | Bắt buộc có shape có bóng/không bóng, phase model và role/instruction tạo ra hành vi cụ thể |
| Pressing | FM26 công bố cải tiến pressing shape, cover, marking và hành vi phòng ngự | FM27 công bố thêm Tactical Tweaks; cần kiểm chứng sau phát hành | Mô hình hóa người áp sát, hướng áp sát, người che lane, người bọc lót, line shift, trigger và điều kiện bỏ pressing |
| Chuyền bóng | FM26 công bố hệ thống đánh giá rủi ro chuyền mới, chuyền xuyên tuyến và nhiều kiểu xử lý bóng hơn | FM27 công bố thêm dữ liệu chuyền ngắn/vừa/dài và tỷ lệ thành công; chưa có kết luận về hiệu quả cuối cùng | Quyết định chuyền được tách khỏi thực thi: chọn mục tiêu/độ rủi ro, rồi tính độ chính xác theo kỹ năng, áp lực, hướng thân người, khoảng cách và ngữ cảnh |
| Rê bóng và chạy chỗ | FM26 công bố cải tiến thay đổi tốc độ rê, đấu tay đôi, chạy half-space/cutback và animation | Công bố tiếp tục cải thiện chuyển động và animation; phải kiểm chứng khi chơi bản phát hành | Mô hình hành vi quyết định hướng/tốc độ chạy; animation là lớp hiển thị, không tự quyết định đường đi thực |
| Phòng ngự/thủ môn | FM26 công bố cải tiến interception, marking, cover, doubling, stepping up và goalkeeper logic | FM27 công bố nâng cấp match presentation và sẽ tiếp tục công bố match AI | Có scenario test riêng cho line, cover shadow, interception, 1v1, cross, save, rebound và transition sau mất bóng |
| Đồ họa/chuyển động | FM26 dùng Unity, cải thiện chuyển động và chi tiết match presentation; review độc lập ghi nhận mặt trận gameplay có tiến bộ nhưng UI có vấn đề | FM27 công bố nâng cấp player models, hair physics, crowd/stadium và animation; build trước phát hành có thể thay đổi | Web 3D với interpolation, animation blending, hướng thân người, ball synchronization, camera và ngân sách hiệu năng xác định |
| Giải thích vì sao cầu thủ làm vậy | FM có roles, reports, visualiser và data hub; không công bố toàn bộ trace nội bộ từng quyết định | FM27 đưa thêm dữ liệu và Tactical Effectiveness; mức giải thích từng quyết định chưa xác định từ tài liệu công khai | Yêu cầu riêng: decision trace có candidate actions, scoring factors, instruction, trigger, chosen action, outcome và confidence |
| Replay/tái lập | Có các chế độ xem trận và playback; không đủ thông tin công khai để khẳng định engine đảm bảo deterministic replay theo cùng tiêu chuẩn với Sakura | Công bố playback/speed preferences ở một số nội dung preview, nhưng build còn thay đổi | Replay đọc event log/snapshot; không chạy lại AI khi tua; seed + version + config lưu trong manifest |
| Batch backtest | FM có mô phỏng trận trong career, nhưng không định vị chính như phòng thí nghiệm tactics có seed và kiểm định độc lập | Chưa được coi là benchmark cho đến khi kiểm tra sản phẩm phát hành | Là tính năng lõi: nhiều seed, paired scenarios, confidence/variance, held-out validation và báo cáo tái lập |
| Phân tích trận thực | Data Hub phục vụ phân tích dữ liệu trong thế giới FM; không có nghĩa có thể nhập tùy ý tracking bên ngoài | FM27 công bố thêm Data Hub/match metrics | Import nguồn bên ngoài; tách observed data, derived metric và model inference; không bịa tracking thiếu |
| Mức độ giải thích/kiểm thử | Người dùng chủ yếu thao tác trong hệ sinh thái game; logic lõi không mở | Chưa có public source code/mô hình số học đầy đủ | Mô hình có thể kiểm tra, fixture test và versioning là yêu cầu bắt buộc |

### 2.3 Dữ liệu và thuật toán: FM mô tả điều gì, Sakura cần làm gì khác?

#### Cách FM liên kết data với hành vi (những điểm có căn cứ công khai)

- **Player attributes không chỉ để xếp hạng.** Sports Interactive mô tả các cải tiến Match AI là quyết định của cầu thủ dựa trên attributes. Điều này cho thấy dữ liệu đầu vào tham gia vào lựa chọn/hành vi trong trận, không chỉ là con số trên hồ sơ. Nguồn: [Sports Interactive — Match AI and Animation](https://www.footballmanager.com/features/match-ai-and-animation).
- **Role suitability phụ thuộc ngữ cảnh.** Tài liệu FM26 nêu rằng độ phù hợp role không bóng phụ thuộc vào positional familiarity và các key attributes của role đó. Vì vậy, cùng một cầu thủ có thể không phù hợp như nhau với hai vai trò dù vị trí danh nghĩa giống nhau. Nguồn: [FM26 Tactical Evolution](https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution).
- **Tactics tác động lên vị trí/hành vi theo phase.** FM26 tách formation có bóng và không bóng, role và instructions, đồng thời cung cấp Visualiser để xem shape thay đổi theo zone bóng. Match engine được mô tả là có cập nhật pass-risk assessment, dribbling, chạy half-space/cutback, pressing shapes, cover, marking và goalkeeper logic. Đây là các ví dụ cụ thể về việc tactic + role + attributes gặp nhau trong hành vi. Nguồn: [FM26 Tactical Evolution](https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution).
- **FM27 đã công bố một lớp tactical effectiveness rộng hơn**, gồm Player Ability, Next Match Information, Player Buy-In và Tactical Understanding. Tuy nhiên, đây là tính năng được công bố cho bản sắp phát hành; chưa nên dùng làm chuẩn hiệu quả cuối cùng trước khi thử nghiệm phiên bản phát hành. Nguồn: [FM27 Tactical Effectiveness](https://www.footballmanager.com/fm27/features/fm27-training-and-tactical-effectiveness).
- **Dữ liệu cầu thủ thay đổi qua các phiên bản.** FM26 update 26.2 công bố thay đổi Current Ability, Potential Ability và attributes của hàng nghìn cầu thủ/nhân sự. Khi phân tích kết quả, phải đóng băng dataset/version; không được so sánh hai trận dùng snapshot khác nhau rồi quy toàn bộ chênh lệch cho tactic. Nguồn: [FM26 Update 26.2](https://www.footballmanager.com/news/fm26-update-262-now-live).

Các tài liệu công khai trên **không tiết lộ công thức số học đầy đủ, trọng số, ngưỡng và thứ tự cập nhật nội bộ của FM**. Vì thế, việc mô tả chính xác những công thức đó như sự thật sẽ là suy đoán. Sakura cần coi đó là bài học thiết kế, không cố sao chép một thuật toán proprietary chưa biết.

#### Ví dụ so sánh theo tình huống

| Tình huống | FM — cơ chế/capability được mô tả công khai | Yêu cầu tương ứng của Sakura Brick |
|---|---|---|
| Trung vệ nhận bóng dưới áp lực | FM26 nói pass-risk assessment đã được viết lại và chuyền có thể đa dạng hơn để vượt đối thủ | Đánh giá các target chuyền bằng lợi ích tiến bóng, khoảng trống, nguy cơ intercept và áp lực; sau đó tính riêng độ chính xác thực thi theo passing/technique/context |
| Tiền đạo cánh 1v1 | FM26 công bố cải tiến dribbling, thay đổi tốc độ và cách vượt hậu vệ | Tách quyết định giữ bóng/đối đầu/chuyền/sút khỏi giải quyết duel; cầu thủ có thể chọn đúng nhưng thực thi thất bại |
| Tiền vệ chạy vào half-space | FM26 mô tả chạy half-space và cutback thông minh hơn | Run target phụ thuộc phase, ball zone, role, teammate occupancy, cover risk và timing; phải test các tình huống có đối thủ đóng lane |
| Đội pressing cao | FM26 công bố cải tiến pressing shapes, marking, cover và các hành vi phòng ngự liên quan | Phối hợp 1st presser + cover shadow + người khóa receiver + line shift; đo pressing success và khoảng trống bị bỏ lại |
| Cầu thủ đặt sai role | FM26 role suitability tham chiếu positional familiarity và key attributes; FM27 đã công bố Tactical Effectiveness có thêm yếu tố hiểu chiến thuật/Buy-In | Tính `roleFit` minh bạch từ dữ liệu đã map; trong MVP chưa có huấn luyện/Buy-In dài hạn thì không giả lập như đã có. Nếu thêm về sau, phải có state và cơ chế thay đổi theo thời gian |
| So sánh tactic A và B | FM cung cấp simulation trong hệ thống career, nhưng công thức lõi không mở để người dùng kiểm toán toàn bộ | Chạy paired seeds và giữ nguyên roster, opponent, engine version; xuất kết quả thô, độ bất định, trace và các failure cases |

#### Ma trận “nguồn dữ liệu → cơ chế” bắt buộc của Sakura

| Nhóm dữ liệu | Vai trò trong cơ chế | Đầu ra cần nhìn thấy |
|---|---|---|
| Attributes kỹ thuật/tư duy/thể chất/thủ môn | Chất lượng perception/decision/execution/movement/duel/save | Decision trace và outcome; không chỉ có điểm tổng |
| Vị trí sở trường/role familiarity (nếu có) | Phạt/giảm độ phù hợp trong role hoặc zone chưa quen theo quy tắc được công bố | Role-fit breakdown và những hành vi bị ảnh hưởng |
| Tactic và instruction | Định nghĩa vùng ưu tiên, mục tiêu, triggers, risk appetite và nhiệm vụ | Expected shape/action và các event đổi phase |
| Teammates/opponents/ball state | Tạo ngữ cảnh chiến thuật, cover, pass lane, pressure, space và transition risk | Các candidate action và yếu tố ngữ cảnh đã được dùng |
| Fatigue/availability (chỉ khi mô hình có) | Tác động speed, repeat efforts, decision/execution theo cách được hiệu chỉnh | Time series và tác động; không tự suy ra chấn thương từ fatigue |
| Random seed | Biến thiên hợp lý có thể tái lập | Cùng seed/config/version cho trace giống nhau theo tiêu chuẩn hỗ trợ |
| Dataset/mapping version | Xác định ý nghĩa thuộc tính và phép chuyển đổi | Manifest thể hiện chính xác snapshot/mapping tạo ra kết quả |

Điểm khác biệt quan trọng: **Sakura không cần tiết lộ mọi chi tiết cho người dùng cuối, nhưng model phải có trace nội bộ, version và test để đội phát triển kiểm toán được.** Các hệ số không được xem là “đúng” chỉ vì trận nhìn có vẻ hợp lý; phải qua scenario tests và calibration.

### 2.4 Điều Sakura Brick nên học từ FM

1. **Vai trò phải có hành vi thực**, không chỉ là nhãn UI. Một Inside Wing-Back, Ball-Playing Defender hay Pressing Forward phải phản ứng khác trong từng pha và từng vùng sân.
2. **Chiến thuật thay đổi theo trạng thái**. Không thể dùng một formation cố định và giả định cầu thủ tự hiểu toàn bộ chiến thuật. Shape khi cầm bóng, mất bóng, pressing, block ổn định và transition phải được mô hình hóa.
3. **Thuộc tính tác động qua nhiều tầng**. Một cầu thủ có Passing tốt không nên tự động luôn chuyền đúng; họ có thể chọn đường chuyền tốt hơn nhưng vẫn thực thi lỗi do áp lực, hướng thân người hoặc kỹ thuật.
4. **Tactics Visualiser trước trận** giúp người dùng hiểu ý đồ đội hình. Sakura nên cho preview shape theo vị trí bóng và phase trước khi chạy trận.
5. **Phân tích sau trận phải nối với quyết định chiến thuật**. Thống kê không chỉ để làm dashboard đẹp; người dùng cần truy từ metric đến sự kiện, replay và chỉ đạo liên quan.
6. **Animation là bằng chứng hình ảnh của hành vi, không thay thế hành vi**. Chuyển động trông đẹp nhưng sai cấu trúc không được coi là realism.

### 2.5 Cơ hội khác biệt của Sakura Brick

FM là hệ thống thương mại đóng, có nhiều năm phát triển và độ rộng database lớn. Không hợp lý khi cố vượt FM ngay trong số lượng giải đấu, đời sống CLB, huấn luyện dài hạn và hàng trăm nghìn hồ sơ. Sakura nên tập trung vào **tính minh bạch của mô hình và chất lượng thí nghiệm**:

- Click một lần pressing failure → xem vị trí và thời điểm → xem instruction/trigger → xem cầu thủ nào bỏ cover → hiểu lý do được mô hình ghi nhận và mức độ chắc chắn.
- So sánh 2 biến thể tactics trên cùng seeds và cùng tình huống đối thủ.
- Cho biết hành vi nào là output trực tiếp từ simulation, metric nào được tính từ output, và lý giải nào chỉ là inference.
- Giữ 3D viewer và analytics cùng đọc một nguồn trạng thái/log canonical.

---

## 3. Mô hình dữ liệu và cách dữ liệu ảnh hưởng đến hành vi cầu thủ

### 3.1 Nguyên tắc không được phá vỡ

- Dữ liệu cầu thủ không phải “rating tổng” dùng trực tiếp để tung đồng xu thắng/thua. Mỗi thuộc tính phải có tác động có thể giải thích lên một hoặc nhiều khâu.
- Giữ riêng **raw source data**, dữ liệu chuẩn hóa và tham số mô phỏng. Không ghi đè dữ liệu nguồn bằng giá trị đã scale.
- Không tự suy đoán thuộc tính thiếu. Dùng trạng thái `unknown`/`not_available`, mapping có confidence hoặc yêu cầu quy tắc fallback được duyệt.
- Không để thiếu một thuộc tính làm crash trận; nhưng cũng không được âm thầm xem thiếu dữ liệu là trung bình hoặc tốt.
- Mọi mapping data-to-simulation phải có `mappingVersion`, nguồn, ngày tạo và kết quả kiểm định.
- Mọi con số “điểm phù hợp vai trò” là ước tính của Sakura, không phải rating FM gốc trừ khi nguồn cho phép dùng và định nghĩa trùng khớp.

### 3.2 Pipeline dữ liệu

1. **Inventory:** tìm các repos, file database, schema, metadata, giấy phép, nguồn, ngày cập nhật, ID, định dạng và ví dụ thực.
2. **Rights & provenance review:** xác định nguồn dữ liệu, điều khoản sử dụng, quyền sửa đổi, quyền phân phối và giới hạn sử dụng thương mại.
3. **Raw snapshot:** lưu bản nguồn bất biến (hoặc chỉ lưu hash/ID nếu điều khoản không cho phép sao chép).
4. **Adapter:** mỗi định dạng/nhà cung cấp có adapter riêng, không viết logic import phụ thuộc trực tiếp vào định dạng nguồn.
5. **Normalize:** chuẩn hóa ID, vị trí, chân thuận, đơn vị, thang điểm, trạng thái thiếu và ngôn ngữ.
6. **Validate:** schema, range, duplicate, quan hệ đội/cầu thủ, ngày dữ liệu, trường bắt buộc.
7. **Map:** chuyển dữ liệu nguồn sang mô hình năng lực của simulation bằng mapping có version.
8. **Report:** xuất lỗi, cảnh báo, trường bị bỏ, trường được map, mức độ bao phủ và quyền sử dụng.
9. **Freeze:** tạo immutable dataset version để replay/backtest có thể tái lập.

**Lưu ý FM/Sortitoutsi:** không mặc định file `.fmf` là JSON hay có thể nạp trực tiếp. Cần xác nhận định dạng cụ thể, cách truy cập hợp lệ và quyền sử dụng trước khi xây adapter. Nếu điều khoản không rõ, giữ nguồn ở ngoài bản phân phối và dùng dữ liệu tổng hợp/synthetic trong test.

### 3.3 Phân tầng thuộc tính

Mô hình chuẩn ban đầu nên giữ các nhóm sau; danh sách cuối cùng phải khớp CSDL thực tế và được kiểm tra theo nguồn.

- **Kỹ thuật:** passing, first touch, technique, dribbling, crossing, finishing, tackling, heading, marking/ball control nếu nguồn có.
- **Tư duy/nhận thức:** anticipation, decisions, vision, concentration, composure, positioning, teamwork, work rate, off-the-ball, flair, aggression/bravery nếu nguồn có.
- **Thể chất:** acceleration, pace, agility, balance, stamina, strength, jumping/reach nếu có.
- **Thủ môn:** positioning, reflexes, handling, one-on-ones, aerial command, distribution và các thuộc tính mà nguồn cho phép.
- **Bối cảnh trận:** fatigue, injury/availability, match state, pressure, confidence/form nếu scope hỗ trợ; không tự tạo những trường này như sự kiện thực nếu không có nguồn.
- **Xu hướng/trait:** chân thuận, ưu tiên xử lý/chạy chỗ hoặc đặc tính chơi bóng nếu có dữ liệu đáng tin cậy. Không suy ra trait chỉ từ một vài trận.
- **Độ phù hợp vai trò:** là output dẫn xuất từ thuộc tính + vai trò + instruction + vị trí + pha bóng; không nhất thiết là thuộc tính gốc.

### 3.4 Bảng “thuộc tính → hành vi → kết quả”

| Khâu | Dữ liệu có thể ảnh hưởng | Ứng dụng trong simulation | Không nên làm |
|---|---|---|---|
| Nhận thức/perception | anticipation, vision, positioning, off-the-ball, awareness nếu có | Phát hiện receiver, khoảng trống, đối thủ đang áp sát và nguy cơ chuyền | Cho cầu thủ biết chính xác toàn bộ trạng thái sân dù nhận thức phải có giới hạn |
| Chọn hành động | decisions, teamwork, flair, composure, role/instruction, score/time/context | Chọn giữ bóng, chuyền, rê, sút, pressing, lùi, bọc lót | Chọn hành động chỉ bằng một thuộc tính hoặc một công thức không kiểm định |
| Chọn mục tiêu chuyền | vision, decisions, passing context, receiver movement, risk policy, press pressure | Xếp hạng target chuyền, độ khó, lợi ích tiến bóng, rủi ro mất bóng | Dùng điểm Passing cao để buộc mọi đường chuyền thành công |
| Thực thi chuyền | passing, technique, weaker-foot context, body orientation, distance, ball speed, pressure | Tính sai số hướng/tốc độ, khả năng bị chặn, thời gian bóng đến | Bỏ qua vị trí và trạng thái cơ thể khi tung kết quả xác suất |
| Chạy chỗ/di chuyển | acceleration, pace, agility, balance, stamina, off-the-ball, anticipation, instruction | Chuyển ý định thành vận tốc/đường chạy, kiểm tra fatigue và collision | Teleport cầu thủ đến waypoint hoặc để animation tự kéo vị trí mô phỏng |
| Rê bóng/đối đầu | dribbling, agility, balance, pace, strength, technique, decisions, pressure | Chọn hướng/tốc độ rê, đánh giá duel, xác suất giữ bóng/qua người | Biến rê bóng thành kiểm tra “dribbling > tackling thì thắng” đơn giản |
| Phòng ngự | positioning, anticipation, marking, tackling, strength, pace, concentration, aggression | Giữ shape, áp sát, cover shadow, tackle/interception, nguy cơ phạm lỗi | Cả đội cùng chạy theo bóng; chỉ dùng tackling để giải quyết mọi pha phòng thủ |
| Dứt điểm | finishing, technique, composure, decisions, preferred foot, angle, distance, pressure, body state | Chọn sút/chuyền thêm và chất lượng thực thi theo ngữ cảnh | Cho finishing cao đồng nghĩa bàn thắng chắc chắn |
| Thủ môn | keeper attributes, starting position, anticipation, reaction, angle, shot velocity, screen/deflection | Chọn vị trí, phản xạ, bắt/đẩy bóng, rebound và phân phối | Chỉ tung xác suất save độc lập với hướng sút và vị trí thủ môn |
| Mức độ tuân thủ vai trò | role assignment, tactics, ball zone, phase, state/context | Đo có thực hiện nhiệm vụ phù hợp trong điều kiện phù hợp không | Phạt cầu thủ vì rời vị trí khi đó là quyết định hỗ trợ hoặc cover đúng |

Mỗi bảng mapping triển khai sau này cần thêm: `sourceAttribute`, `normalizedRange`, `curveOrWeight`, `contextModifiers`, `missingDataPolicy`, `mappingVersion`, `tests` và `calibrationEvidence`.

### 3.5 Tính ngẫu nhiên hợp lý

Kết quả bóng đá cần bất định, nhưng bất định phải kiểm soát được.

- Dùng seeded random number generator tập trung; tuyệt đối không gọi `Math.random()` rải rác trong logic.
- Một seed cố định cùng `engineVersion`, `datasetVersion`, `tacticVersion` và `config` phải cho cùng chuỗi logical events trong môi trường đã cam kết hỗ trợ.
- Phải có nhiều nguồn biến thiên: chất lượng quyết định, chất lượng thực thi, tình huống, áp lực, hướng cơ thể, tình trạng cầu thủ, vị trí đối thủ. Không dùng random để che lỗi AI.
- Không tạo “kịch bản thắng/thua” ẩn theo đội, cầu thủ hoặc phút thi đấu.
- Nếu cần random số cho animation (ví dụ biến thiên nhỏ trong crowd), random presentation phải tách khỏi random simulation và không ảnh hưởng kết quả.

---

## 4. Kiến trúc sản phẩm

### 4.1 Ranh giới kiến trúc

Kiến trúc đích theo miền chức năng; **cấu trúc repo cuối cùng sẽ phụ thuộc audit repos hiện có**.

- **Web app shell:** navigation, state UI, tactics editor, analytics panels.
- **Simulation core:** state trận đấu, clock, AI, rules, movement/ball resolution, seeded RNG, event emission.
- **Simulation worker:** chạy tick và batch simulation tách khỏi render/UI thread khi khả thi.
- **3D renderer:** pitch, player models, skeletal animation, camera, lighting, crowd nếu ngân sách hiệu năng cho phép.
- **Replay service:** đọc event log/snapshots, timeline index, seek, speed control, camera bookmarks.
- **Tactics domain:** formation, role, team instructions, pressing/cover, transition rules.
- **Data pipeline:** adapters, normalization, rights/provenance, validation, versioning.
- **Analytics core:** công thức metric, spatial queries, role compliance, confidence/limitations.
- **Backtest runner:** cùng simulation core với viewer, batch seeds, report.
- **Persistence:** IndexedDB hoặc lớp lưu trữ phù hợp; export/import manifest và reports.
- **Shared schemas:** versioned contracts cho state, player, tactic, match manifest, events và metrics.

### 4.2 Quy tắc phụ thuộc

1. `simulation-core` không được import Three.js, DOM, React hay UI state.
2. `renderer` không ra quyết định AI, không thay đổi state authoritative và không tự sửa kết quả chuyền/sút.
3. `analytics-core` đọc canonical state/event log; không viết lại logic hành vi thành một phiên bản khác.
4. `backtest-runner` gọi chính simulation core mà viewer sử dụng. Không được tạo match engine thứ hai chỉ cho benchmark.
5. `replay` không cần chạy AI; chỉ phục hồi event log/snapshot và nội suy rendering.
6. `real-match pipeline` không bao giờ tự điền dữ liệu thiếu bằng giá trị mô phỏng rồi gắn nhãn “real”.
7. `optimizer` chỉ được thay đổi các tham số được khai báo trong `TacticalConfig` hoặc parameter space đã duyệt.
8. Các module giao tiếp qua schema có version. Thay đổi không tương thích phải có migration hoặc version tăng.

### 4.3 Công nghệ dự kiến — chưa khóa trước audit repos

| Lớp | Hướng đề xuất | Điều kiện quyết định cuối |
|---|---|---|
| Ngôn ngữ lõi | TypeScript cho logic/dữ liệu; xem xét WebAssembly chỉ khi profile chứng minh cần | Repo hiện có, chất lượng test, hiệu năng và khả năng tái sử dụng |
| UI | React + TypeScript nếu repos hiện tại không có lựa chọn tốt hơn | Kiểm tra repo, component system và tổ chức state |
| 3D | Three.js là ứng viên ban đầu; Babylon.js/engine có sẵn trong repos phải được đánh giá công bằng | Chất lượng model/animation, camera, profiling, licensing, khả năng kiểm soát frame loop |
| Simulation | Pure module chạy trong Web Worker khi phù hợp | Khả năng deterministic, batch throughput, debug và replay |
| State UI | Zustand hoặc cơ chế state sẵn có; không đưa mỗi tọa độ 60 FPS vào React store | Không làm render UI gây rerender 22 cầu thủ liên tục |
| Validation | Zod hoặc JSON Schema, ưu tiên công cụ đã có trong repo | Dễ chia sẻ schema và versioning |
| Test | Unit/integration/scenario/replay tests; Vitest/Playwright nếu phù hợp | Tái dùng test stack hiện tại khi chất lượng đủ |
| Persistence | IndexedDB/local export trước; backend/cloud là quyết định riêng | Offline/online, dung lượng và nhu cầu cộng tác |
| Package/build | Tận dụng hệ sinh thái hiện có; không chuyển build tool nếu không có lợi ích rõ | Kết quả audit repos |

**Không được thực hiện refactor toàn bộ chỉ để ép repo theo sơ đồ mới.** Trước tiên đánh giá code, license, test, mức độ hoàn thiện, dependency, tốc độ build, hiệu năng và chi phí tích hợp. Chỉ xây mới module khi có lý do đo được.

### 4.4 Browser lifecycle và hiệu năng

- Logic trận không phụ thuộc `requestAnimationFrame` hoặc FPS của máy.
- Browser tab bị ẩn, máy bị chậm hoặc frame dropped không được làm thay đổi chuỗi quyết định theo kiểu tùy tiện. Cần quy định rõ pause/throttle khi tab hidden; mặc định an toàn là pause simulation hoặc chạy theo clock có kiểm soát, không âm thầm bỏ tick.
- Worker message phải có sequence/tick index; renderer biết snapshot cũ/mới và nội suy theo thời gian.
- Mọi batch task cần cancel/pause, tiến độ, kết quả lỗi và khả năng tiếp tục nếu có lưu checkpoint.
- Tránh gửi toàn bộ object phức tạp mỗi frame; dùng snapshot tối thiểu, typed arrays hoặc shared data layout khi profile chứng minh lợi ích.
- Không dùng một global store React để phát tọa độ mọi cầu thủ 60 lần/giây.

---

## 5. Simulation Core — mô hình trận đấu

### 5.1 Không gian và thời gian

- Sân mặc định nội bộ: **110 m × 68 m**, có thể cấu hình theo scenario. Đây là giá trị cấu hình khởi đầu cho mô phỏng, không được gọi là sân tiêu chuẩn duy nhất.
- Tọa độ: một hệ quy chiếu duy nhất, quy định rõ trục dọc/ngang, hướng tấn công, gốc tọa độ, đơn vị mét và phép đổi sang tọa độ renderer.
- Bóng có `x`, `y`, `z`, vận tốc và spin chỉ khi mô hình vật lý được định nghĩa/kiểm thử; renderer không tự chế vị trí bóng khác với canonical state.
- Goal width/height, penalty area, goal area, penalty spot và kích thước các vùng được cấu hình trong `PitchConfig`; **không hard-code cổng 14 m** hay kích thước tùy ý không phù hợp.
- Fixed timestep ban đầu: **1/30 giây** (30 simulation ticks/giây). Rendering độc lập ở 60 FPS hoặc cao hơn với interpolation. Có thể đổi sau benchmark và test ổn định.
- Quick match mặc định: **180 giây mô phỏng**. Playback 1× có thể kéo dài 3 phút thời gian người xem; fast-forward hoặc batch không đổi kết quả mô phỏng.
- Clock phải định nghĩa stoppage, pause, restart, half-time có hay không. Do MVP 3 phút, hiệp nghỉ và quản lý thời lượng thi đấu chuẩn không được tự ý thêm vào; cấu hình match rules cần ghi rõ.

### 5.2 Thứ tự xử lý mỗi tick

Thứ tự là canonical, có test và không thay đổi ngẫu nhiên theo thứ tự mảng cầu thủ:

1. Đọc state đầu tick và cập nhật game clock.
2. Xác định phase/state (build-up, settled attack, out of possession, transition, set piece).
3. Cập nhật perception/threats theo vùng nhìn và thông tin cầu thủ được phép sử dụng.
4. Tạo candidate actions/intents cho từng cầu thủ.
5. Giải quyết phối hợp toàn đội: presser, cover player, marking, support, run lane, rest defence.
6. Chọn intent theo policy, tactical instructions, player attributes và game context.
7. Chuyển intent thành target velocity/acceleration, cập nhật di chuyển và fatigue nếu được mô hình.
8. Resolve tranh chấp/va chạm theo thứ tự ổn định, không để người có index nhỏ luôn thắng.
9. Resolve ball action: pass, reception, dribble, tackle, interception, shot, save, rebound, out-of-play.
10. Kiểm tra invariant: cầu thủ/sân/bóng hợp lệ, possession transition hợp lệ, không có event trùng.
11. Ghi authoritative events và decision trace theo trace level.
12. Tạo snapshot ở tick/event phù hợp để replay/seek.

Cần có quy định riêng cho simultaneity: ví dụ một cú tắc bóng và đường chuyền xảy ra trong cùng tick sẽ được xử lý theo thứ tự canonical, không theo thứ tự render hay danh sách player.

### 5.3 Các lớp AI

**A. State machine (MVP):** các trạng thái như hold position, support, press, mark/cover, duel, receive, pass, carry/dribble, shoot, recover, transition. State machine ngăn hành động nhảy loạn nhưng không thay thế utility scoring.

**B. Utility/action scoring:** tạo điểm cho các hành động hợp lệ dựa trên mục tiêu, risk, space, teammate positions, opponents, role, instruction, skills và context.

**C. Team coordination:** phân vai theo thời điểm: ai áp sát, ai che đường chuyền, ai cover, ai giữ rest defence, ai chạy hỗ trợ. Tránh 11 cầu thủ độc lập cùng đuổi bóng.

**D. Movement controller:** chuyển intent sang vận tốc/acceleration/turn rate, collision avoidance và hướng thân người; cấm teleport giữa các vị trí.

**E. Action resolver:** giải quyết độ chính xác và kết quả chuyền/nhận/rê/tackle/sút/cản phá từ kỹ năng và tình huống. Mô hình chọn hành động tách khỏi mô hình thực thi.

**F. Opponent policy:** cùng engine, nhưng tactics/personnel riêng. Mẫu MVP có thể gồm high press, mid-block, low-block và một vài profile đối thủ, không cần AI manager dài hạn.

Không dùng reinforcement learning làm lõi MVP. Trước hết cần hành vi giải thích được, test được, deterministic và có calibration. ML có thể bổ sung sau nếu có dữ liệu, baseline và cách kiểm chứng rõ.

### 5.4 Đội hình, vai trò và phase model

Không được hiểu formation chỉ là 11 tọa độ đứng yên. Mỗi chiến thuật phải xác định tối thiểu:

- Base formation khi có bóng.
- Shape khi không bóng.
- Vị trí/role theo zone và phase.
- Build-up/ball progression/final-third priorities.
- Defensive line height, block height, width, compactness.
- Press intensity, pressing trigger, approach direction, maximum committed pressers.
- Cover/marking/cover shadows, rest defence và nguyên tắc bảo vệ trung lộ.
- Quy tắc phản pressing hay retreat sau khi mất bóng.
- Điều kiện chạy chỗ, support angle, overlap/underlap, half-space occupancy và target lane.
- Set-piece instructions nếu set pieces được nằm trong MVP cuối cùng.

Mỗi Role phải dịch thành các policy/constraints cụ thể. Ví dụ:

- **Pressing Forward:** áp sát theo trigger, chọn góc ép bóng ra biên hoặc chặn đường chuyền vào trung lộ; không tự động chạy thẳng vào cầu thủ cầm bóng.
- **Defensive Midfielder:** ưu tiên bảo vệ vùng trước CB, che lane và giữ rest defence; chỉ rời zone khi có trigger rõ.
- **Inverted Wing-Back:** dịch vào trong theo vị trí bóng/phase, duy trì balance bên cánh và phối hợp với DM/CM; không đứng trong trung lộ suốt cả trận.
- **Winger:** cung cấp width hoặc bó vào trong tùy role/instruction, chân thuận, đối thủ và vùng bóng.
- **Ball-Playing Defender:** được phép đánh giá chuyền xuyên tuyến nhưng chịu rủi ro mất bóng; không phải lúc nào cũng chuyền dài.

Tên vai trò/label có thể thay đổi theo bộ dữ liệu, nhưng semantics phải ổn định và có test.

### 5.5 Quy tắc chống hành vi phi lý

- Có giới hạn acceleration, speed, turn rate và thời gian phản ứng; chuyển động không thể vượt vật lý đã quy định.
- Không cho cầu thủ nhận thông tin toàn sân tuyệt đối nếu policy mô phỏng nhận thức có hạn.
- Không cho cả đội chase-ball; mỗi vai trò phải giữ trách nhiệm zone/cover.
- Hysteresis/debounce cho quyết định để giảm đổi hướng/chọn hành động liên tục khi điểm utility gần bằng nhau.
- Có deadlock timeout, fallback strategy và trace cho trạng thái bị kẹt.
- Các pha bóng phải giữ conservation/transition rules ở mức hợp lý: chuyền đi đâu, ai có quyền kiểm soát, ball out/goal/kick-off ra sao.
- Không dùng animation để che một cú tackle không hợp lệ hoặc sửa vị trí canonical state.

---

## 6. 3D Viewer và chuyển động

### 6.1 Tiêu chí trải nghiệm

- Sân 3D có tỷ lệ đúng, cỏ/line marking/goal hợp lý; ánh sáng, bóng đổ và crowd tăng dần theo performance budget.
- 22 cầu thủ và bóng luôn nhìn được, không bị crop bởi camera UI; góc nhìn chiến thuật giúp đọc shape.
- Camera tối thiểu: broadcast, tactical overhead và follow/highlight; camera không làm thay đổi gameplay.
- Cầu thủ có skeleton/rig và animation blend cho đi bộ, chạy, tăng tốc, giảm tốc, quay người, nhận/chuyền bóng, rê, sút, tackle, nhảy/đánh đầu, thủ môn save và celebration nếu phạm vi có.
- Ball-to-foot synchronization: thời điểm chân chạm bóng phải khớp event và hướng/velocity bóng; không để bóng trượt dưới chân hoặc bật trước impact.
- Tư thế thân người, gaze/orientation, trọng tâm và chuyển động tiếp diễn là quan trọng không kém số lượng animation.
- Replay có thể hiển thị vector pressing, lane, player trail, zone coverage và event marker; overlay bật/tắt được.
- UI không được che vùng bóng/pha quan trọng; user có thể hide panels và chỉnh camera.

### 6.2 Simulation vs rendering

- Simulation state có vị trí/velocity authoritative.
- Renderer nội suy giữa hai snapshot để bù 30 Hz simulation lên 60+ FPS.
- Animation được chọn từ velocity, orientation, ball action và event state; animation không ghi ngược vào authoritative position.
- Rendering có thể giảm chất lượng shadow/crowd/particle theo GPU, nhưng logic/event sequence không đổi.
- Nếu máy không đủ hiệu năng, giảm render quality chứ không thay đổi timestep ngầm.
- Khi seek replay, renderer khởi tạo lại từ snapshot trước đó rồi phát recorded events/states; không tái chạy AI để đoán lại tình huống.

### 6.3 Ngân sách hiệu năng ban đầu

- Mục tiêu: 60 FPS tại 1080p trên cấu hình desktop/browser benchmark được chốt ở giai đoạn audit; mục tiêu là performance, không đảm bảo mọi GPU.
- Đo `p50`, `p95`, `p99` frame time, simulation tick time, worker backlog, draw calls, memory và time-to-first-match.
- 60 FPS tương ứng khoảng 16.7 ms/frame. Không dùng FPS trung bình đơn lẻ để kết luận “mượt”.
- Tách profiler renderer và simulation để biết bottleneck là AI, collision, animation, GPU, shader hay React/UI.
- Asset (model, texture, animation) cần định dạng, dung lượng, LOD/quality tiers và license rõ.

---

## 7. Replay, manifest và tính tái lập

### 7.1 MatchManifest tối thiểu

Mỗi trận simulation phải lưu tối thiểu:

- `matchId`, `matchType`, `createdAt`.
- `engineVersion`, `rulesVersion`, `analyticsVersion` nếu report metric gắn với match.
- `datasetId`, `datasetVersion`, `mappingVersion`.
- `homeTeamId`, `awayTeamId`, roster versions.
- `homeTacticId/version`, `awayTacticId/version`.
- `randomSeed`, `fixedTimeStepMs`, `matchDurationSeconds`.
- `pitchConfigVersion`, `scenarioId`, `opponentPolicyVersion`.
- Browser/runtime/environment khi cần tái lập/debug.
- `traceLevel`, snapshot index, event-log version và content hash nếu dùng.

Trận thực cần `sourceDatasetId`, `sourceMatchId`, provider/source, ingestion version, timestamp conventions, coverage/missingness report, quyền sử dụng và không bắt buộc có random seed/timestep simulation.

### 7.2 Quy tắc replay

- Replay authoritative là playback từ log/snapshot đã lưu, không chạy lại AI khi tua.
- Seek phải tìm snapshot gần nhất trước tick đích và áp các event/state updates còn lại đúng một lần.
- Play/pause/speed đổi cách hiển thị, không đổi event log.
- Cần phân biệt **replay playback** và **deterministic re-simulation**. Hai chức năng này không đồng nghĩa.
- Re-simulation cùng config/seed để kiểm chứng phải tạo logical trace như cam kết; replay playback phải đúng bản ghi kể cả khi engine phiên bản mới thay đổi.
- Nếu cross-browser bitwise determinism không khả thi, tiêu chuẩn ban đầu cần tuyên bố rõ mức determinism đạt được. Khuyến nghị: same-version logical-event determinism ở các browser được hỗ trợ, test Chrome/Edge, và playback chính xác từ recorded log trên mọi browser.

---

## 8. Analytics, tactical violations và dữ liệu trận thực

### 8.1 Phân loại dữ liệu/khẳng định

Mỗi giá trị hiển thị thuộc một nhóm:

- **Observed:** trường có trực tiếp từ nguồn (ví dụ event timestamp/coordinate nếu nguồn cung cấp).
- **Derived:** công thức áp dụng lên observed/simulation state (ví dụ khoảng cách giữa presser và receiver).
- **Model inference:** giải thích hoặc vị trí được suy ra bằng model, có confidence và tên model.
- **Unavailable/insufficient data:** không có đủ đầu vào để tính metric đáng tin.

Không trộn 4 loại này và không cho inference có vẻ như dữ liệu quan sát.

### 8.2 Metric ban đầu cần định nghĩa chính xác

Mỗi metric phải có công thức, đơn vị, input, missing-data handling, test fixture, tolerance, version và giới hạn.

- **Pressing distance:** khoảng cách giữa presser và ball carrier/receiver tại mốc thời gian quy định; cần định nghĩa mốc bắt đầu/kết thúc.
- **Approach angle:** góc áp sát theo vector đã định nghĩa (hướng chạy vs hướng chuyền/đường thoát); cần convention khi vector gần 0.
- **Pressing coordination:** số người tham gia đúng vai trò, mức độ lane blocked và khoảng cách cover; không chỉ đếm số người gần bóng.
- **Regain time:** thời gian từ lúc đối phương có quyền kiểm soát theo định nghĩa đến lúc đội lấy lại possession; cần định nghĩa rõ loose-ball states.
- **Line compactness/spacing:** khoảng cách giữa tuyến và độ rộng/độ sâu theo shape, phase và vị trí bóng.
- **Space exposure:** định nghĩa vùng không được bảo vệ và mức nguy hiểm; không có một công thức duy nhất tự động là “khoảng trống thật”.
- **Role compliance:** phần thời gian/hành động phù hợp chỉ đạo khi điều kiện trigger đã xảy ra; phải cho phép ngoại lệ hợp lý.
- **Chance quality/xG:** chỉ gọi xG nếu mô hình có công thức, huấn luyện/calibration và kiểm định; trước đó dùng “shot quality estimate” và mô tả giới hạn.
- **PPDA-like metric:** cần định nghĩa vùng, loại hành động được đếm và mẫu số; không so sánh trực tiếp với PPDA của nhà cung cấp nếu định nghĩa khác.
- **Match outcomes:** goals, shots, possession, pass completion, chances và turnovers; cần kiểm tra phân phối qua nhiều seed, không chỉ một trận.

### 8.3 Tactical violation record

Mỗi vi phạm chỉ đạo cần lưu:

- timestamp/tick và replay link.
- cầu thủ/vai trò/đội và instruction đang áp dụng.
- phase, vị trí bóng, vị trí cầu thủ và trigger conditions.
- expected action / expected zone.
- actual action / actual zone.
- deviation và mức độ nghiêm trọng theo quy tắc.
- context: pressure, teammate cover, transition risk.
- observed outcome (nếu có), và giải thích nguyên nhân do model suy ra kèm confidence.

Không suy diễn “cầu thủ lười” hoặc “AI ngu” từ một vị trí khác chỉ đạo. Có thể cầu thủ bỏ zone để cover, press, intercept hoặc theo một mối đe dọa lớn hơn. Vi phạm chỉ được kết luận khi rule và ngữ cảnh chứng minh.

### 8.4 Phân tích trận thực

| Loại nguồn | Có thể phân tích | Không nên tuyên bố |
|---|---|---|
| Kết quả/thống kê tổng hợp | Score, possession/shots nếu nguồn cung cấp, so sánh thống kê | Pressing angle chính xác, cấu trúc mọi cầu thủ theo từng frame |
| Event data | Passes/shots/recoveries/timestamp và tọa độ nếu có | Continuous trajectories của cả 22 nếu dataset không có |
| Tracking data | Movement, distances, spacing, pressing nếu đủ coverage/sync | Chính xác tuyệt đối nếu tracking lỗi, tọa độ không đồng bộ hoặc thiếu cầu thủ |
| Video | Xem/đánh dấu sự kiện; CV chỉ khi có pipeline được xây và đánh giá | Xem video là tự động có tọa độ chuẩn của 22 cầu thủ |

Mọi trận thực phải xuất coverage report: có/không có player coordinates, ball coordinates, timestamps, event labels, team/player IDs, synchronization, unknown intervals và data rights. Metric không đủ đầu vào phải hiện `not_available`, `not_supported` hoặc `insufficient_data`.

---

## 9. Backtesting và tối ưu chiến thuật

### 9.1 Quy trình chuẩn

1. Chọn baseline tactic, team/roster snapshot, đối thủ/scenario và engine/data versions.
2. Kiểm tra invariant và smoke test trước khi batch.
3. Tạo variants chỉ từ parameter space đã duyệt.
4. So sánh cùng seed khi phù hợp (paired seeds) để giảm nhiễu ngẫu nhiên.
5. Chạy đủ repetitions theo kế hoạch; báo sample count, mean, spread/variance và confidence intervals hoặc phương pháp bất định đã định nghĩa.
6. Phân tích failure cases, không chỉ trung bình thắng/thua.
7. Chọn best candidate trên tuning seeds.
8. Kiểm tra trên held-out seeds/opponents/scenarios trước khi chấp nhận kết luận.
9. Chạy ablation để kiểm tra biến nào thực sự tạo tác động.
10. Lưu report có thể đọc lại mà không chạy lại toàn bộ match.

Không chạy hàng nghìn trận trước khi deterministic correctness, replay correctness và metric fixtures pass.

### 9.2 Objective “balanced overall performance”

Khởi đầu có thể dùng một objective tổng hợp nhưng **không được giấu các thành phần phía sau một điểm số duy nhất**. Ví dụ khung đề xuất:

`J(θ) = w1·E[goal_difference] + w2·E[xG_difference] + w3·P(regain) − w4·E[dangerous_transitions_conceded] − w5·E[fatigue_cost]`

Đây là công thức khung, chưa chốt trọng số. Trước khi tối ưu, cần:

- chuẩn hóa thang đo và thống nhất metric definitions;
- xác định weights và lý do chọn;
- xuất từng thành phần, trade-offs và sensitivity;
- tránh metric chưa calibrate như xG làm mục tiêu chuẩn;
- không để optimizer khai thác bug mô phỏng (reward hacking);
- kiểm tra trên nhiều loại đối thủ và held-out scenarios.

### 9.3 Thuật toán tối ưu theo giai đoạn

- **Giai đoạn đầu:** manual variants + grid/random search trên số lượng parameter nhỏ.
- **Sau khi model ổn định:** Bayesian optimization hoặc evolutionary search nếu có bằng chứng tiết kiệm compute.
- **RL:** chỉ xem xét khi simulator ổn định, có benchmark, reward không dễ exploit, training data đủ và có baseline giải thích được.

---

## 10. UI/UX và trang chức năng

### 10.1 Match Viewer

- Pitch 3D, 22 player entities + bóng, score/time, phase, possession.
- Camera presets; play/pause, seek, speed, timeline event markers.
- Player trails, pass lanes, press vectors, cover zones, line compactness overlay bật/tắt.
- Click cầu thủ mở panel role/instruction, trạng thái, fatigue nếu có và event gần nhất.
- Sự kiện có thể mở Decision Trace từ timeline.

### 10.2 Tactics Lab

- Chọn đội, formation có bóng/không bóng, role assignment.
- Team instructions: build-up, progression, width, tempo/risk, press, defensive line, cover, transition.
- Preview shape theo ball zone/phase trước khi chạy.
- Role suitability là score của Sakura có giải thích; không được ngụy trang thành rating chính thức từ database.
- Validation cảnh báo tactic conflict (ví dụ nhiều người cùng chiếm zone hoặc tuyến sau thiếu cover) nhưng không âm thầm sửa tactic.

### 10.3 Player & Space Analytics

- Heatmap và position traces theo nguồn dữ liệu.
- Pressing distance/angle, lane coverage, line gaps, space exposure.
- Role compliance vs tactical effectiveness vs outcome riêng biệt.
- Metric drill-down đến event/replay.
- Hiển thị source, formula version, sample coverage và confidence.

### 10.4 Backtest Lab

- Baseline vs variants; bảng metric và distribution theo seed.
- Filter theo đối thủ, tactic, squad, scenario, engine/data/mapping versions.
- Sample count, variance/uncertainty, failure tags, held-out validation status.
- Khả năng lưu cấu hình, export manifest/report, tái mở report.

### 10.5 Data Import & Dataset Registry

- Import/validate, preview schema, duplicate/missing report.
- Dataset version, source, license/rights status, hash, mapping version.
- Không cho dùng vào batch/backtest nếu dataset invalid hoặc rights status chưa được phép theo policy dự án.
- Người dùng có thể chọn snapshot đội mặc định và nhìn thấy ngày dữ liệu/phiên bản.

### 10.6 Hướng thẩm mỹ

- Premium dark-tech, tương phản rõ, pitch là tâm điểm.
- UI panel nhỏ gọn, không che pha bóng; có chế độ hide panels.
- Responsive layout; animation UI không cản simulation.
- Dùng spacing/token có hệ thống; tránh các chi tiết trang trí làm tăng tải hoặc giảm khả năng đọc chiến thuật.
- Hình ảnh 3D đẹp phải đến từ tỷ lệ, chuyển động, ánh sáng, bóng, camera và animation có đồng bộ, không chỉ từ shader/hiệu ứng.

---

## 11. Kiểm thử và acceptance criteria

### M0 — Kiểm kê và đóng đặc tả

- Có repo inventory: URL/path, license, runtime, framework, module, test, status, dependency, reuse value.
- Có data inventory: format, schema, row count, source/version/date, rights status, field coverage, duplicate/missingness.
- Có sơ đồ module hiện tại và module đích; mỗi phần được phân loại reuse/adapt/replace/new với lý do.
- Mọi field canonical có type, unit, range, missing policy, provenance và version.
- Có decision log cho mọi thay đổi kiến trúc chính.
- Không bắt đầu code feature trước khi các blocker của M0 được giải quyết hoặc được chấp thuận có điều kiện.

### M1 — 3D vertical slice

- Hiển thị sân, 22 cầu thủ, hai thủ môn đúng đội và bóng từ canonical state.
- Chuyển động 3D mượt ở benchmark target; renderer nội suy giữa snapshots.
- Điểm tiếp xúc chân-bóng, hướng chuyền và thời điểm action ăn khớp simulation event trong tolerance định nghĩa.
- Không teleport; acceleration/turning trong giới hạn.
- Camera broadcast/tactical có thể chuyển đổi mà không đổi match state.
- Renderer drop quality không ảnh hưởng event sequence.

### M2 — Match engine correctness

- Có unit/integration/scenario tests cho pass, receive, dribble, tackle, interception, shot, save, rebound, turnover và goal.
- 22 cầu thủ hợp lệ, 2 goalkeeper, ball state hợp lệ, possession transition hợp lệ.
- High press/mid-block/low-block có hành vi khác nhau quan sát được trong fixture.
- Pressing tests chứng minh có press + cover + shape; không để cả đội chase ball.
- Mọi chuyển động có speed/acceleration/turn limits; không có vị trí ngoài sân trừ tình huống được luật cho phép.
- Seed cố định trên cùng phiên bản tạo logical trace giống nhau ở môi trường được hỗ trợ.
- Major decisions có trace: action candidates/score factors/chosen action/outcome theo trace level.

### M3 — Replay/determinism

- Replay được phát từ recorded log/snapshot.
- Seek nhiều lần không duplicate hoặc mất event.
- Pause/speed/seek không đổi event sequence.
- Cùng manifest/seed cho output tái lập theo tiêu chuẩn được duyệt.
- Mismatch test nêu rõ engine/data/tactic version và tick đầu tiên lệch.
- Playback của bản ghi cũ vẫn đọc được hoặc có migration được kiểm thử.

### M4 — Analytics correctness

- Mỗi metric có formula, unit, fixture, tolerance, version và missing-data policy.
- Fixture tổng hợp biết trước kết quả và kiểm tra đúng trong tolerance.
- Role compliance, tactical effectiveness và match result được tính/hiển thị riêng.
- Tactical violation có timestamp, instruction, trigger, actual/expected action, replay link và evidence/confidence.
- Không hiển thị tracking metric như số đo chính xác khi chỉ có event data.
- Metric chưa calibrate không được đặt tên hoặc dùng như metric chuẩn của ngành.

### M5 — Backtesting quality

- Một baseline và các variants có version.
- Có paired seed protocol khi phù hợp.
- Report bao gồm sample count, mean, spread/uncertainty, metric components và failure cases.
- Tuning seeds tách khỏi held-out validation seeds/scenarios.
- Report có thể mở lại từ kết quả đã lưu mà không re-run batch.
- Không tuyên bố tactic tốt hơn dựa trên một trận hoặc một metric chưa xác thực.

### M6 — Phân tích trận thực

- Mỗi nguồn có provenance, rights, timestamp conventions và coverage report.
- Missing fields giữ trạng thái unavailable; không tự lấp bằng simulation.
- Derived/inferred outputs có label và model/method version.
- Có báo cáo lỗi/giới hạn của pipeline; không claim prediction value khi chưa validate độc lập.

### M7 — Hiệu năng và chất lượng browser

- Target 60 FPS ở 1080p trên reference machine/browser đã ghi vào benchmark report.
- Simulation chạy đúng fixed tick target mà không phụ thuộc render FPS.
- Báo cáo p50/p95/p99 frame time, tick time, worker queue, memory và draw calls.
- Batch run có thể hủy/tạm dừng theo thiết kế và không treo UI.
- Tab background behavior được định nghĩa/test.
- Memory không tăng vô hạn khi chạy trận, replay seek và batch.

---

## 12. Rủi ro và cách giảm thiểu

| Rủi ro | Hậu quả | Phòng ngừa |
|---|---|---|
| Repos hiện có bị bỏ qua, viết lại mọi thứ | Lãng phí thời gian, mất tính năng/test đã có | M0 inventory, reuse/adapt/replace matrix; chỉ thay thế khi có bằng chứng |
| Quyền dữ liệu/asset không rõ | Không thể phân phối hoặc có rủi ro pháp lý | Rights/provenance review trước import production; synthetic data cho test |
| Attribute mapping quá đơn giản | Cầu thủ chơi như rating tổng thay vì hành vi bóng đá | Mapping nhiều tầng, decision vs execution, scenario tests và calibration |
| AI đuổi bóng | Shape vỡ, pressing giả | Team coordination, cover roles, transition fixtures |
| AI exploit lỗi simulation | Backtest tìm tactic “tốt” nhưng không thực tế | Invariant, adversarial tests, ablation, held-out validation |
| Render quyết định gameplay | Khác FPS dẫn đến kết quả khác | Simulation fixed timestep, renderer chỉ nội suy |
| Replay chạy lại AI | Tua sai hoặc thay đổi sau update | Event log + snapshots canonical |
| Metric có vẻ khoa học nhưng sai | Quyết định chiến thuật sai | Công thức, fixture, version, uncertainty và audit |
| Dữ liệu trận thực thiếu tracking | Dẫn tới metric giả chính xác | Coverage flags, unavailable states, phân loại observed/derived/inferred |
| 3D mượt nhưng logic sai | Demo đẹp, thiếu giá trị phân tích | Vertical slice có acceptance song song simulation/visual |
| 3D quá nặng trên browser | FPS thấp và input lag | Profiling, quality tiers, LOD, instancing, asset budgets và worker |
| Phạm vi phình thành “FM clone” | MVP kéo dài, khó nghiệm thu | Không đưa career/transfer/finances vào MVP |

---

## 13. Kế hoạch triển khai theo cổng nghiệm thu

### Gate 0 — Audit repos/CSDL và chốt thiết kế

Không code tính năng mới. Thu thập repo URLs/paths, database, ví dụ file, license, schema, test status và benchmark hiện có. Tạo matrix reuse/adapt/replace/new và đóng các open decisions còn lại.

### Gate 1 — Vertical slice 3D + deterministic toy match

Một scenario tối giản nhưng end-to-end: 22 cầu thủ, bóng, di chuyển/chuyền/sút cơ bản, camera, timeline và replay. Có seed, event log, test tái lập. Dùng synthetic roster để tránh phụ thuộc dữ liệu thật khi logic chưa ổn.

### Gate 2 — Core 11v11 behaviours

Bổ sung decision/action resolution, press/cover, phases, role semantics và scenario tests. Tạo baseline Manchester United vs một đối thủ test có version.

### Gate 3 — Tactics Lab + trace replay

Chỉnh role/instructions, preview shape, chọn event từ timeline để mở decision trace; analytics căn bản đi theo match state canonical.

### Gate 4 — Analytics & real-data adapters

Thêm metrics đã có fixtures; tích hợp dữ liệu thực theo nguồn đã audit. Chỉ mở metric yêu cầu tracking khi data coverage đủ.

### Gate 5 — Batch backtest

Batch nhiều seeds, paired comparison, report variance/uncertainty, held-out validation và export manifest.

### Gate 6 — Polish/optimization

Tối ưu model/animation, lighting, camera, LOD, rendering, batch throughput và memory theo profiler. Visual polish nâng cấp mà không thay đổi logic authoritative.

**Không cần đợi Gate 6 mới có hình ảnh đẹp:** Gate 1 đã phải chứng minh hình ảnh 3D và chuyển động mượt ở quy mô nhỏ; các gate sau mở rộng hành vi và chi tiết hình ảnh một cách có đo lường.

---

## 14. Mẫu checklist kiểm kê repos và CSDL hiện có

### Repo inventory

| Trường | Giá trị cần ghi |
|---|---|
| Repo/path + branch/commit | URL hoặc đường dẫn, commit hash/branch chính |
| License/rights | License code, nguồn, hạn chế phân phối |
| Runtime/framework | Node/Python/other, React/Vue/Three/Babylon/other |
| Domain | Simulation, renderer, data ingestion, analytics, UI, assets, tools |
| Build/test | Cách chạy, test có sẵn, coverage nếu có |
| Chất lượng | TODO/bug, code churn, dependency rủi ro, tài liệu |
| Hiệu năng | FPS, tick throughput, batch throughput, memory nếu có |
| Quyết định | Reuse / Adapt / Replace / New + lý do và chi phí |

### Database inventory

| Trường | Giá trị cần ghi |
|---|---|
| Nguồn + ngày snapshot | Provider, season/version, date, changelog |
| Format + schema | SQL/JSON/CSV/SQLite/other; version và ví dụ |
| Quy mô | Số player/team/competition/season và quan hệ |
| Attribute scale | Ví dụ 1–20, 1–100, text enums; không giả định scale |
| Missing/duplicates | Tỷ lệ thiếu, duplicate keys, unresolved IDs |
| Identity | Player/team ID stability, alias/renamed clubs |
| Provenance & rights | Nguồn gốc, license, redistributable/commercial status |
| Mapping | Attribute-to-canonical mapping, unmapped fields, confidence |
| Snapshot freeze | Hash/immutable ID để tái lập replay/backtests |

---

## 15. Các quyết định còn cần duyệt — danh sách cuối cùng

### 15.1 Đã chốt theo yêu cầu của người dùng

- [x] Web browser là nền tảng chính.
- [x] AI điều khiển cả 22 cầu thủ.
- [x] Người dùng chỉnh tactics và xem replay, không trực tiếp điều khiển cầu thủ trong MVP.
- [x] Thời lượng mặc định 3 phút, cấu hình được.
- [x] Ưu tiên logic đúng và khả năng tái lập.
- [x] Đồ họa 3D đẹp và chuyển động mượt phải hiện diện từ vertical slice đầu tiên.
- [x] Manchester United là đội mặc định.
- [x] Phạm vi hỗ trợ mô phỏng và phân tích trận thực khi dữ liệu/rights phù hợp.
- [x] Repos/CSDL hiện có phải được kiểm kê trước khi quyết định xây mới.

### 15.2 Đề xuất mặc định cần duyệt

1. **Kiến trúc simulation/render:** simulation core độc lập, fixed timestep 30 Hz ban đầu; renderer 60+ FPS với interpolation. Đây là giá trị khởi đầu để benchmark, không phải giới hạn cố định.
2. **Web 3D:** Three.js là ứng viên ban đầu nhưng chỉ được chốt sau audit repos/asset/animation. Không chuyển công nghệ đang dùng nếu không có lợi ích được đo.
3. **Backend:** chưa bắt buộc cho MVP; ưu tiên client-first + local persistence/export, nhưng để abstraction cho backend/cloud sau này. Cần duyệt nếu yêu cầu đồng bộ nhiều người dùng xuất hiện.
4. **Core AI:** state machine + utility scoring + team coordination; chưa dùng RL làm lõi MVP.
5. **Replay:** authoritative playback từ event log/snapshot, không rerun AI khi tua.
6. **Data policy:** immutable source snapshot, adapter riêng, provenance, rights status và mapping version; thiếu thuộc tính không tự động gán giá trị trung bình.
7. **Data thật:** metric tracking chỉ chạy khi nguồn có đủ tracking; event data không được ngụy trang thành tracking.
8. **Backtest:** paired seeds, nhiều repetitions, uncertainty, held-out validation và ablation; không kết luận từ một trận.
9. **Định nghĩa quick match:** mặc định 180 giây simulation; playback speed chỉ đổi cách xem. Không giả định hiệp nghỉ/extra time/penalties nếu chưa được cấu hình.
10. **Mục tiêu performance:** 60 FPS ở 1080p trên máy/browser benchmark đã xác nhận; đo p95/p99 frame time và tick time, không chỉ FPS trung bình.

### 15.3 Blockers chỉ có thể chốt sau khi kiểm tra tài nguyên sẵn có

- Repo nào đã có simulation/3D/physics/animation/replay/analytics và có thể tái sử dụng.
- Dữ liệu cầu thủ hiện có là nguồn nào, snapshot nào, thang điểm/format ra sao, rights status thế nào.
- Đội Manchester United phải dùng roster snapshot nào. Không tự trộn cầu thủ giữa các mùa.
- Browser/OS/GPU mục tiêu để benchmark 3D và batch.
- Mức độ determinism cần cam kết: same-browser logical trace hay cross-browser trace giống hoàn toàn; playback log thì phải ổn định ở mọi browser được hỗ trợ.
- MVP có bao gồm set pieces, offside, fouls/cards, injuries và luật bóng chết đầy đủ hay bắt đầu bằng subset được ghi rõ.

### 15.4 Điều kiện để coi đặc tả đã được duyệt

Chỉ cần xác nhận rằng quyết định sản phẩm ở mục 15.1 là đúng và các đề xuất ở mục 15.2 được chấp nhận hoặc được chỉnh sửa. Các mục 15.3 sẽ được giải quyết qua audit repos/CSDL trước khi chốt thiết kế implementation; không cần viết code trước khi hoàn thành audit.

---

## 16. Nguồn tham khảo cho phần đối chiếu

Nguồn dưới đây dùng để xác nhận những gì nhà phát triển/nhà phát hành công bố, không phải để suy đoán công thức nội bộ.

1. **Football Manager 26 — Features** (Sports Interactive): https://www.footballmanager.com/fm26/features
2. **FM26: In Possession, Out of Possession — Tactical Evolution** (Sports Interactive): https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution
3. **FM26 Update 26.2** — cập nhật player Current Ability, Potential Ability và attributes (Sports Interactive): https://www.footballmanager.com/news/fm26-update-262-now-live
4. **FM27 launches from 10 November** (Sports Interactive, 29/09/2026): https://www.footballmanager.com/news/football-manager-27-launches-10-november
5. **FM27: Tactical Tweaks and Match Engine Upgrades** (Sports Interactive): https://www.footballmanager.com/fm27/features/fm27-tactical-tweaks-and-match-engine-upgrades
6. **FM27: Training and Tactical Effectiveness** (Sports Interactive): https://www.footballmanager.com/fm27/features/fm27-training-and-tactical-effectiveness
7. **FM27: 2D Match Engine, In-Game Editor and deeper world upgrades** (Sports Interactive): https://www.footballmanager.com/fm27/features/fm27-2d-match-engine-game-editor-and-deeper-world-upgrades
8. **Football Manager 26 Review** (GameSpot, 05/11/2025): https://www.gamespot.com/reviews/football-manager-26-review-back-to-the-drawing-board/1900-6418437/
9. **Football Manager 26 Review** (PC Gamer): https://www.pcgamer.com/games/sports/football-manager-26-review/
10. **EA SPORTS FC 26 — Career Mode Deep Dive** (EA): https://www.ea.com/nb/games/ea-sports-fc/fc-26/news/pitch-notes-fc26-career-mode-deep-dive
11. **FM match AI and animation — historical design explanation** (Sports Interactive, FM23 article): https://www.footballmanager.com/features/match-ai-and-animation

---

## Kết luận đề xuất

Phê duyệt Sakura Brick v1.0 với một nguyên tắc kiến trúc cứng: **một simulation core authoritative, một renderer 3D độc lập, một event log canonical và một analytics pipeline có phiên bản**. Làm 3D đẹp ngay trong vertical slice, nhưng không để rendering, animation hoặc FPS ảnh hưởng kết quả trận đấu. Trước khi triển khai tính năng mới, audit repos/CSDL hiện có và dùng kết quả đó để chốt stack, dữ liệu, roster Manchester United và phạm vi luật trận.

**Trạng thái cuối tài liệu: chờ người dùng duyệt; chưa viết code.**
