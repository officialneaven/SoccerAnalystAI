# Trả lời ChatGPT (1) — Football Interaction Benchmark Matrix v1.0 for Hybrid 11v11 (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, sau tin người dùng "Go" (2026-11-08 8:13). Trích bằng browser 2026-11-08 12:49–12:57 +07.
- Ghi chú: các chỗ [...] là câu bị chính giao diện trang cắt ngắn trong khung xem, không phải lược bỏ chủ ý. Nội dung dưới đây giữ nguyên tiêu đề, số mục, bảng và thuật ngữ như trên trang.
- ĐÍNH CHÍNH: trả lời này KHÔNG chứa "vòng đời hành động L1–L7", "Validation Matrix", "Reality Matrix fm3", "Command Contract", hay "Player-Level Interaction Engine 12.1–12.8" — tìm kiếm các cụm đó trong đoạn không có kết quả; mục 12 thực tế là "Feature Traceability". Bản tóm tắt lần đọc trước đã gán nhầm các phần đó vào đây (xem `nao-soccer-EP-catalog.md`).

---

Bắt đầu xây dựng Football Interaction Benchmark Matrix v1.0 cho Hybrid 11v11.

Tôi sẽ triển khai theo nguyên tắc đã chốt: không chọn lọc để loại bỏ, không thay thế module cũ, không giới hạn lực cơ chế. FIFA 21, PES 2021, eFootball và FC 26 là bốn nguồn tham chiếu bổ sung cho nhau. Mỗi cơ chế được tích hợp vào kiến trúc chung, có quan hệ phụ thuộc, quyền quyết định, đầu ra và test riêng.

Mục tiêu không phải tạo một danh sách tính năng dài. Mục tiêu là biến mọi cơ chế thành hành vi có thể chạy, quan sát, đo lường và replay.

# Football Interaction Benchmark Matrix v1.0

HYBRID 11v11
Unified Football Interaction Engine
4 — Game reference systems
22 — Autonomous player agents
5 — Interaction domains
1 — Shared world state
Design principle: Additive integration · Shared arbitration · Deterministic replay · Regression-safe

## 1. Phân rã toàn bộ miền tương tác

Năm miền chính không độc lập. Chúng phải kết nối thành một vòng lặp liên tục.

01 — ATTACK — Tổ chức tấn công, tạo cơ hội, phối hợp và kết thúc
02 — DEFENCE — Phòng ngự cá nhân, phòng ngự khu vực, pressing và tranh chấp
03 — TRANSITION — Chuyển trạng thái ngay khi mất hoặc giành lại bóng
04 — BALL INTERACTION — Mọi tương tác vật lý và kỹ thuật giữa cầu thủ với bóng
05 — TEAM COORDINATION — Phối hợp 11 người, cấu trúc đội hình và điều chỉnh chiến thuật

Tất cả miền tác động qua lại trong cùng một trận đấu.

## 2. Attack Interaction Matrix

Các cột: ID | Cơ chế phải hỗ trợ | Nguồn tham chiếu | Hành vi cần mô phỏng
A01 | Positioning Personality | FIFA 21 | Chọn vị trí theo nhận thức và đặc điểm cầu thủ
A02 | Player ID | PES 2021 | Khác biệt trong quyết định và cách thực hiện
A03 | Creative Runs | FIFA 21 | Chạy chỗ tạo lựa chọn chuyền
A04 | Directed Runs | FIFA 21 | Chạy theo hướng được định hướng
A05 | Curved Runs | FC 26 / FIFA | Chạy vòng cung tránh hậu vệ
A06 | Overlap | FIFA / FC | Hậu vệ biên chạy vượt người giữ bóng
A07 | Underlap | FIFA / FC | Chạy vào hành lang trong
A08 | Third-man Runs | Mở rộng | Người thứ ba khai thác chuỗi phối hợp
A09 | Pass & Go | FIFA 21 | Chuyền xong tiếp tục di chuyển
A10 | Give-and-go | Mở rộng | Phối hợp bật nhả hai hoặc nhiều người
A11 | Through-ball | Các game | Chọc khe theo không gian và thời điểm
A12 | Switch of Play | Mở rộng | Đổi hướng tấn công
A13 | Positional Rotation | Mở rộng | Hoán đổi vị trí có điều kiện
A14 | Width & Depth | Các game | Duy trì chiều rộng và chiều sâu
A15 | Pocket-space Occupation | Mở rộng | Chiếm khoảng trống giữa các tuyến
A16 | Overload Creation | eFootball | Tạo ưu thế quân số tại khu vực bóng
A17 | Cutback | Mở rộng | Trả bóng từ biên vào khu vực nguy hiểm
A18 | Crossing | Các game | Chọn vùng và điểm rơi tạt bóng
A19 | Box Occupation | Mở rộng | Phân bổ người trong vòng cấm
A20 | Shot Selection | Các game | Chọn sút, chuyền hoặc tiếp tục dẫn bóng
A21 | Rebound Reaction | Mở rộng | Phản ứng với bóng bật ra
A22 | Second-ball Attack | Mở rộng | Tổ chức chiếm bóng hai

Không dừng ở việc có 22 tính năng. Chúng phải tạo được các chuỗi phối hợp như:
A03 → A06 → A15 → A10 → A11 → A18 → A19 → A20
Ví dụ: tiền đạo kéo trung vệ, hậu vệ biên overlap, tiền vệ chiếm pocket space, đội bật nhả rồi chọc […]

## 3. Defence Interaction Matrix

Các cột: ID | Cơ chế | Nguồn tham chiếu | Hành vi cần mô phỏng
D01 | Defensive Awareness | FIFA / FC | Đọc vị trí bóng, người và không gian
D02 | Match-up | eFootball | Đối mặt, giữ khoảng cách, che hướng
D03 | Jockey | FIFA / FC | Di chuyển phòng ngự có kiểm soát
D04 | Pressure | eFootball | Áp sát người cầm bóng
D05 | Contain | Mở rộng | Giữ đối phương trong vùng kiểm soát
D06 | Pressing Trigger | Mở rộng | Kích hoạt pressing khi có tín hiệu
D07 | Pressing Trap | Mở rộng | Dồn đối phương vào vùng đã định
D08 | Marking | Các game | Theo người hoặc theo khu vực
D09 | Handover Marking | Mở rộng | Chuyển giao trách nhiệm kèm người
D10 | Cover Shadow | Mở rộng | Che tuyến chuyền bằng vị trí cơ thể
D11 | Defensive Cover | Các game | Bọc lót cho người áp sát
D12 | Defensive Shift | Mở rộng | Dịch chuyển toàn bộ khối phòng ngự
D13 | Interception | Các game | Đọc và cắt đường chuyền
D14 | Standing Tackle | Các game | Tắc bóng đứng
D15 | Sliding Tackle | Các game | Tắc bóng trượt
D16 | Shoulder Challenge | eFootball | Tranh chấp vai
D17 | Shielding Against Attack | Mở rộng | Chống bị vượt qua và bảo vệ khu vực
D18 | Aerial Defence | Các game | Tranh chấp bóng bổng
D19 | Backline Control | Mở rộng | Điều chỉnh hàng thủ đồng bộ
D20 | Offside Trap | Mở rộng | Dâng hàng thủ có tổ chức
D21 | Box Protection | Mở rộng | Bảo vệ khu vực trước khung thành
D22 | Clearance & Second Ball | Mở rộng | Phá bóng và tổ chức bóng hai

## 4. Transition Interaction Matrix

Các cột: ID | Cơ chế | Khi nào kích hoạt | Kết quả cần có
T01 | Loss Reaction | Mất bóng | Chuyển ngay sang phòng ngự
T02 | Counterpress | Mất bóng gần vùng đối phương | Áp sát nhanh và khóa phương án thoát
T03 | Recovery Runs | Mất bóng | Cầu thủ lùi về vị trí phòng ngự
T04 | Defensive Reorganization | Mất quyền kiểm soát | Khôi phục cấu trúc đội hình
T05 | Regain Reaction | Giành lại bóng | Chuyển sang tấn công
T06 | Counterattack | Đoạt bóng có không gian phía trước | Khai thác khoảng trống nhanh
T07 | Secure Possession | Đoạt bóng nhưng bị áp sát | Ưu tiên giữ bóng
T08 | Transition Support | Chuyển trạng thái | Đồng đội mở góc hỗ trợ
T09 | Transition Exploitation | Đối thủ chưa kịp tổ chức | Tìm khoảng trống giữa các tuyến
T10 | Transition Recovery | Phản công bị chặn | Chuyển lại sang kiểm soát

## 5. Ball Interaction Matrix

Đây là miền phải được tách riêng khỏi quyết định chiến thuật. Cầu thủ có thể chọn đúng hành động như […]

Các cột: ID | Cơ chế | Đầu vào chính
B01 | Ball Reception | Quỹ đạo bóng, hướng cơ thể, áp lực
B02 | First Touch | Kỹ thuật, chân thuận, tốc độ bóng
B03 | Ball Trapping | Vị trí tiếp xúc, trạng thái cơ thể
B04 | Close Control | Kỹ thuật, tốc độ di chuyển
B05 | Agile Dribbling | Agility, Balance, không gian
B06 | Dynamic Dribbling | Tốc độ, hướng, áp lực
B07 | Ball Carrying | Hướng di chuyển, khoảng trống
B08 | Shielding | Sức mạnh, vị trí đối thủ
B09 | Skill Moves | Kỹ thuật, trạng thái, thời điểm
B10 | Passing Execution | Lực, hướng, độ chính xác
B11 | Through-ball Execution | Quỹ đạo, độ mạnh, điểm rơi
B12 | Crossing Execution | Góc, lực, mục tiêu
B13 | Shooting Execution | Tư thế, chân, khoảng cách
B14 | Volley | Độ cao và thời điểm bóng
B15 | Header | Điểm rơi, bật nhảy, tranh chấp
B16 | Aerial Duel | Sức mạnh, timing, vị trí
B17 | Collision | Khối lượng, tốc độ, hướng va chạm
B18 | Balance Recovery | Lực va chạm, Balance
B19 | Deflection | Hướng và lực tiếp xúc
B20 | Rebound | Vận tốc bóng sau va chạm
B21 | Goalkeeper Handling | Quỹ đạo, phản xạ, kỹ thuật
B22 | Goalkeeper Parry | Hướng đẩy bóng, áp lực
B23 | Goalkeeper Distribution | Lựa chọn và thực thi phát bóng
B24 | Loose-ball Control | Vị trí, phản ứng, đối thủ

## 6. Team Coordination Matrix

Các cột: ID | Cơ chế | Phạm vi
C01 | Formation Structure | Toàn đội
C02 | Team Shape | Toàn đội
C03 | Positional Responsibility | Từng vị trí
C04 | Team Playstyle | Toàn đội
C05 | Unit Coordination | Hàng thủ, tiền vệ, tiền đạo
C06 | Passing Support Network | Cụm cầu thủ quanh bóng
C07 | Pressing Coordination | Nhóm pressing
C08 | Defensive Compactness | Khối phòng ngự
C09 | Width & Depth Control | Toàn đội
C10 | Overload Coordination | Khu vực bóng
C11 | Rotation Coordination | Các vị trí liên quan
C12 | Rest Defence | Cấu trúc chống phản công
C13 | Support Distance | Khoảng cách hỗ trợ
C14 | Role Conflict Resolution | Các cầu thủ có trách nhiệm chồng lấn
C15 | Tactical Instruction | Chỉ đạo chiến thuật
C16 | Opponent Adaptation | Phản ứng với đối thủ
C17 | Game-state Adaptation | Điều chỉnh theo tỷ số và thời gian
C18 | Fatigue Adaptation | Điều chỉnh theo thể lực
C19 | Risk Management | Quản lý rủi ro
C20 | Collective Decision | Quyết định cấp đội

## 7. Kết nối năm miền thành một hệ thống

Các bảng trên là Feature Catalog. Phần quan trọng hơn là cơ chế kết nối. Nếu mỗi feature tự hoạt độn […]

### 7.1. Luồng xử lý thống nhất

Sơ đồ Mermaid: WorldState — 22 players + ball + pitch + match → Perception — Player-specific observations → MatchIntelligence — Gameplan + opponent model → TeamIntelligence — Formation + roles + coordination → PlayerAgent — Personality + attributes + intent → DecisionEngine — Evaluate candidate actions → InteractionArbitration — Resolve conflicts and priorities → ExecutionLayer — Movement + ball + physical interaction → Physics/Rules — Collision + ball trajectory + offside → OutcomeEvaluator — Success + failure + consequences → Analytics + EventLog + Replay → CommittedWorldState

Nguyên tắc phân quyền (Thành phần | Quyền hạn | Không được làm):
World State | Cung cấp trạng thái đã commit | Tự quyết định hành vi
Perception | Cung cấp thông tin cho agent | Thay đổi World State
Match Intelligence | Đặt chiến lược cấp trận | Điều khiển trực tiếp từng cầu thủ
Team Intelligence | Định hướng phối hợp và trách nhiệm | Ghi đè hành động vật lý
Player Agent | Tạo ý định và lựa chọn hành động | Tự sửa vị trí cuối cùng
Interaction Resolver | Phân xử xung đột | Tự tạo ý định chiến thuật
Execution Layer | Thực thi hành động được duyệt | Tự thay đổi mục tiêu chiến thuật
Physics / Rules | Tính toán kết quả vật lý và luật | Tự quyết định chiến thuật
Outcome Evaluator | Đánh giá kết quả | Can thiệp ngược vào tick đã commit

### 7.2. Ví dụ kết nối thực tế: Overlap attack

Một tình huống overlap phải được giải quyết như sau:
- Winger phát hiện hậu vệ đối phương đang tiến lên áp sát; fullback nhận biết hành lang biên có khoảng […]
- Player Personality: Fullback có xu hướng overlap, nhưng quyết định còn phụ thuộc thể lực, kỹ năng và vai trò.
- Team Coordination: Tiền vệ trụ đánh giá khoảng trống phía sau fullback và điều chỉnh vị trí rest defence.
- Opponent Intelligence: Hậu vệ đối phương lựa chọn theo người, chuyển giao marking hoặc giữ vị trí.
- Decision & Arbitration: Hệ thống kiểm tra overlap có xung đột với đường chạy của winger hoặc nhiệm vụ của tiền vệ hay không.
- Execution: Fullback bắt đầu chạy; winger có thể giữ biên, cắt vào trong hoặc nhả bóng.
- Interaction Resolution: Nếu có tranh chấp, va chạm, đường chuyền hoặc tackle thì tất cả được phân giải trên cùng trạng thái […]
- Outcome: Đánh giá tạo được ưu thế quân số không, mở được đường chuyền không, có bị phản công không.
Một tình huống này phải tác động đồng thời đến 22 agent, không chỉ 2 cầu thủ trực tiếp tham gia.

## 8. Decision System: không để các feature đánh nhau

Đây là phần cần có để giữ lại toàn bộ tính năng mà không tạo ra hành vi mâu thuẫn.
Mỗi hành động phải có một cấu trúc thống nhất (Field | Ý nghĩa):
action_id | Định danh hành động
actor_id | Cầu thủ thực hiện
intent | Mục tiêu hành động
target | Người, vùng hoặc vị trí mục tiêu
source_features | Các feature tham gia tạo quyết định
preconditions | Điều kiện thực hiện
priority | Mức ưu tiên
risk | Rủi ro chiến thuật
execution_constraints | Giới hạn kỹ năng, thể lực, vật lý
duration | Thời gian hành động
interrupt_conditions | Điều kiện hủy hoặc thay đổi
expected_outcome | Kết quả dự kiến

Ví dụ một cầu thủ đang chạy overlap có thể đồng thời nhận yêu cầu: Tiếp tục overlap. / Lùi về giữ vị trí. / Hỗ trợ pressing. / Chạy vào khoảng trống trong.
Engine không xóa ba yêu cầu còn lại. Nó đánh giá mức ưu tiên theo trạng thái trận đấu, nhiệm vụ vị t […]

## 9. Multi-rate simulation: giữ nguyên nhịp cũ, bổ sung phản ứng nhanh

Với engine hiện tại, vòng lặp vật lý là 30Hz, snapshot 1 lần/giây và quyết định chiến thuật theo chu […]
Không nên bỏ chu kỳ 3 giây. Nhưng cũng không thể để toàn bộ hành vi cầu thủ chờ 3 giây mới được quyế […]
Đề xuất phân tầng (Tầng | Nhịp đề xuất | Công việc):
Physics | 30Hz | Vị trí, vận tốc, va chạm, bóng
Immediate reaction | Event-driven / mỗi tick khi cần | Bóng đổi quyền kiểm soát, va chạm, tackle, interception
Tactical micro-decision | 4–10Hz | Chạy chỗ, hỗ trợ, pressing, hướng xử lý
Tactical coordination | 1–2Hz | Đồng bộ tuyến, cover, marking, support
Strategic decision | 1 lần/3 giây | Điều chỉnh chiến thuật, risk, pressing intensity
Snapshot / analytics | 1Hz | Lưu trạng thái, thống kê và quan sát
Match review | Sau sự kiện / theo đoạn trận | Đánh giá chuỗi tương tác và hiệu quả
Đây là mục tiêu kiến trúc cần benchmark, không phải yêu cầu tăng tất cả tần số cho mọi agent. Có thể […]

## 10. Interaction Quality — bộ đo chất lượng

Mỗi tương tác cần được đánh giá bằng nhiều chiều, không gom thành một điểm chung khiến lỗi bị che kh […]
(Metric | Đo điều gì?)
context_validity | Hành động có phù hợp tình huống?
tactical_value | Có tạo lợi thế chiến thuật?
execution_quality | Kỹ năng thực thi có tương xứng?
spatial_effect | Có thay đổi không gian có lợi?
team_synchronization | Đồng đội có phối hợp đúng lúc?
opponent_response_quality | Đối thủ có phản ứng hợp lý?
causal_continuity | Hành động tiếp theo có liên kết với trước đó?
physical_validity | Có tuân thủ vật lý và luật?
decision_latency | Có phản ứng đủ nhanh?
repeatability | Replay có tái hiện đúng kết quả?
Không dùng một điểm tổng hợp để che giấu việc cầu thủ chạy đúng nhưng chuyền sai, hoặc quyết định tố […]

## 11. Benchmark Test Suite — tình huống bắt buộc

Các feature chỉ được xem là tích hợp khi vượt qua những tình huống thực tế sau.
(Test ID | Tình huống | Hành vi cần quan sát | Failure condition)
AT01 | Build-up vs high press | Tạo góc chuyền, hỗ trợ và thoát pressing | Cầu thủ đứng chờ hoặc chuyền vô lý
AT02 | Overlap / Underlap | Hai đường chạy có chức năng khác nhau | Cùng chạy một hướng gây chồng lấn
AT03 | Third-man combination | Cầu thủ thứ ba tham gia đúng thời điểm | Chạy không liên quan chuỗi phối hợp
AT04 | Positional rotation | Hoán đổi có bù trừ trách nhiệm | Để hở vị trí không kiểm soát
AT05 | Through-ball | Người chạy, người chuyền và hậu vệ tương tác đồng thời | Bóng xuyên qua tình huống không hợp lý
AT06 | Low block | Tạo khoảng trống và thay đổi hướng tấn công | 22 cầu thủ tụ thành một cụm
DT01 | Pressing trap | Nhiều cầu thủ phối hợp dồn đối phương | Chỉ một cầu thủ đuổi bóng
DT02 | Defensive cover | Có người bọc lót khi đồng đội áp sát | Hậu vệ bỏ vùng nguy hiểm
DT03 | Marking handover | Chuyển giao người kèm hợp lý | Hai người cùng bỏ mục tiêu
DT04 | Offside trap | Hàng thủ dâng có tổ chức | Từng hậu vệ tự dâng độc lập
DT05 | Aerial defence | Tranh chấp điểm rơi và bóng hai | Cầu thủ không phản ứng với quỹ đạo
TT01 | Counterpress | Phản ứng ngay sau khi mất bóng | Đội tiếp tục hành vi tấn công cũ
TT02 | Counterattack | Tăng tốc khai thác khoảng trống | Đội tự động chuyền ngang dù có cơ hội
TT03 | Failed counter | Chuyển lại sang tổ chức phòng ngự | Cầu thủ tiếp tục chạy theo phản công đã hỏng
BI01 | First touch under pressure | Chạm bóng có hướng và mức độ kiểm soát hợp lý | Nhận bóng như thể không có đối thủ
BI02 | Dribbling 1v1 | Chọn vượt người, bảo vệ hoặc chuyền | Dribble bất chấp hướng và áp lực
BI03 | Physical duel | Va chạm ảnh hưởng cân bằng và kiểm soát bóng | Hai cầu thủ xuyên qua nhau
BI04 | Cross & aerial duel | Chọn điểm rơi, người tranh chấp, bóng hai | Bóng và cầu thủ không liên kết
TC01 | Formation integrity | Giữ cự ly và cấu trúc khi bóng di chuyển | Đội hình biến dạng không có lý do
TC02 | Tactical adaptation | Phản ứng với cách chơi đối thủ | Không có khác biệt giữa các chiến thuật
TC03 | Fatigue impact | Hành vi thay đổi theo thể lực | Thể lực không ảnh hưởng hành vi
TC04 | Game-state adaptation | Điều chỉnh theo tỷ số và thời gian | Dẫn bàn nhưng vẫn hành động như đang bị dẫn

### Yêu cầu cho từng test
Mỗi test phải có đủ: scenario_id; initial_world_state; team_instructions; player_attributes; trigger_conditions; expected_behavior; expected_interactions; expected_events; metrics; failure_conditions; replay_seed; evidence.
Không chấm Pass chỉ vì có event xảy ra. Phải kiểm tra hành vi, tính nhân quả và kết quả.

## 12. Feature Traceability — chống mất tính năng

Đây là bảng quản lý trung tâm. Mỗi feature có một ID cố định xuyên suốt tài liệu, source code, test […]
(Trạng thái | Ý nghĩa)
DISCOVERED | Đã xác định cơ chế
SPECIFIED | Đã đặc tả
MAPPED | Đã xác định module và quan hệ
IMPLEMENTED | Đã triển khai
TESTED | Đã chạy test
VERIFIED | Đã xác nhận bằng evidence
REGRESSION_PASS | Không gây lỗi tính năng cũ

Ví dụ:
YAML
feature:
  id: A06
  name: Overlap
  reference:
    - FIFA_21
    - PES_2021
    - EFOOTBALL
    - FC_26
  dependencies:
    - A01
    - A03
Đây là ví dụ cấu trúc quản lý; chưa phải trạng thái triển khai thực tế.

## 13. G1 / G2 / G3 — điều kiện nghiệm thu

(Gate | Điều kiện)
G1 — Specification | Feature inventory đầy đủ, dependencies rõ, không có module sở hữu mơ hồ, test case được định nghĩa
G2 — Staging | Feature chạy được, interaction hợp lệ, test đạt, replay được, regression không lỗi
G3 — Production | Đạt hiệu năng, độ ổn định, tính nhất quán, evidence đầy đủ và không còn lỗi nghiêm trọng

Các điều kiện cấm:
- Không xóa feature ID để làm đẹp tỷ lệ hoàn thành.
- Không chuyển […] thành […] khi chưa có evidence.
- Không dùng một test thành công để chứng minh cả một feature group.
- Không bỏ qua regression vì feature mới chạy được.
- Không đánh dấu green_bug_free khi còn lỗi blocker hoặc chưa kiểm tra đủ phạm vi.

## 14. Thứ tự triển khai đề xuất

Không chia thành bốn bản engine riêng biệt. Tất cả cùng nằm trong một kiến trúc, triển khai theo dep […]
- Foundation & State Integrity: World State, player state, ball state, event system, deterministic replay, simulation scheduling.
- Individual Intelligence: Player ID, personality, perception, spatial awareness, decision engine, action planning.
- Movement & Ball Interaction: Creative runs, receiving, first touch, dribbling, passing, shooting, collision và duels.
- Collective Attack & Defence: Team shape, overload, support, pressing, marking, cover, rotation, rest defence.
- Transition & Match Intelligence: Counterpress, counterattack, tactical adaptation, game-state và fatigue adaptation.
- Analytics & Backtesting: Interaction Quality, scenario suite, batch simulation, statistical validation, replay comparison.
Thứ tự này không có nghĩa là các feature ở giai đoạn sau không được đặc tả từ đầu. Toàn bộ Feature C […]

## 15. Tiêu chuẩn hoàn thành cuối cùng

## HYBRID 11v11 — Integration Contract

Design baseline (đều đã đánh dấu xong):
Giữ bốn nguồn tham chiếu. / Tách năm miền tương tác. / Xác định các nhóm feature. / Thiết kế luồng kết nối chung. / Xác định quyền hạn từng module. / Định nghĩa multi-rate simulation. / Định nghĩa Interaction Quality. / Xây dựng benchmark scenarios. / Xây dựng traceability và G1/G2/G3.
Chưa xác nhận: Code implementation, test results, hiệu năng thực tế và chất lượng mô phỏng. Những mục […]
Quy tắc quan trọng nhất từ đây trở đi: Không có feature nào bị loại bỏ chỉ vì chưa biết cách tích hợp. Khi xuất hiện xung đột, phải bổ sung […]
Đây là nền tảng để mở rộng đặc tả kỹ thuật và cập nhật Match Simulator HTML mà không làm mất những c […]
