# EP46 — Possession Structure, Passing Network & Circulation Intelligence (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT SAU tin nhắn người dùng "Tiếp" (Hôm nay 12:14), cùng trả lời chứa EP45 (sau G3 của 45.14 là đường phân cách rồi tới thẳng tiêu đề EP46, không có tin nhắn người dùng hay câu chuyển tiếp chen giữa). Trích bằng browser 2026-11-08 18:34–18:41 +07. Không dùng Ctrl+F; mỗi mục đều đọc lại trực tiếp trên màn hình.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP46 — Possession Structure, Passing Network & Circulation Intelligence" — KHỚP với danh mục. Nhãn kèm tiêu đề: "Architecture Extension" và "ADD_ONLY · NO_REGRESSION".
- **TRẠNG THÁI: ĐẦY ĐỦ.** 2 đoạn ngắn đã lấy bù hết 21:06 +07: (1) interface PossessionStructure (46.4) giữa structureType và supportNetworkId chỉ có 3 trường: ballCarrierId?, playerRoles, units; (2) mục 46.6: PassingNetworkNode kết thúc ở positionalValue (không còn trường nào sau đó), PassingNetworkEdge mở đầu bằng edgeId rồi fromPlayerId, toPlayerId, rồi passType nối ngay sau toPlayerId (không có trường nào xen giữa, chỉ một dòng trống). File này hiện không còn [...] nào trong nội dung.
- **Kết thúc EP46:** tại G3 của 46.14. CÓ G1/G2/G3 (trong 46.14). KHÔNG có bảng "Integration status map", KHÔNG có danh sách owner chung sau 46.14 như cuối EP44. KHÔNG có câu kết chuyển sang EP47 — sau G3 là đường phân cách rồi tới thẳng tiêu đề EP47: "EP47 — Spatial Control, Territory Dominance & Zone Ownership", câu mở đầu: "EP46 mô tả mạng lưới kiểm soát bóng. EP47 đi sâu hơn: một đội kiểm soát những khu vực nào trên sân, kiểm soát bằng cách nào, và lợi thế không gian đó được tạo ra hoặc mất đi ra sao?"

---

# EP46 — Possession Structure, Passing Network & Circulation Intelligence

## 46.1. Mục tiêu

"EP45 mô phỏng nhịp độ trận đấu. EP46 giải quyết một vấn đề khác:"
"Khi một đội kiểm soát bóng, 10 cầu thủ còn lại phối hợp tạo thành mạng lưới hỗ trợ, luân chuyển và tiến triển bóng như thế nào?"
"Không thể mô phỏng possession bằng cách chỉ kiểm tra cầu thủ nào đang giữ bóng và tìm đồng đội gần nhất để chuyền."
"Một đội có thể có nhiều cầu thủ ở gần bóng nhưng vẫn không có phương án chuyền tốt. Ngược lại, một cầu thủ ở xa bóng có thể là mắt xích quan trọng vì đang kéo hậu vệ, mở đường chuyền hoặc tạo điều kiện cho người thứ ba nhận bóng."
"EP46 phải mô phỏng được:"
- Cấu trúc hỗ trợ quanh người cầm bóng.
- Mạng lưới chuyền bóng động.
- Quan hệ giữa người chuyền, người nhận và người hỗ trợ tiếp theo.
- Khả năng duy trì quyền kiểm soát.
- Cách luân chuyển bóng để thay đổi cấu trúc phòng ngự.
- Khả năng phá vỡ pressing bằng cấu trúc chuyền.
- Sự thay đổi cấu trúc khi bóng di chuyển qua các khu vực.
- Sự khác biệt giữa kiểm soát bóng thực chất và chuyền bóng vô nghĩa.

## 46.2. Phân biệt ba loại cấu trúc

"Không gộp mọi quan hệ vị trí vào một passing network."
Bảng Cấu trúc | Phạm vi | Trách nhiệm:
- Possession Structure | Toàn đội | Tổ chức đội hình khi kiểm soát bóng
- Support Structure | Quanh người cầm bóng | Tạo các lựa chọn hỗ trợ
- Passing Network | Quan hệ chuyền bóng | Đánh giá đường chuyền và kết nối cầu thủ
"Ba cấu trúc liên kết nhưng không thay thế nhau."
"Ví dụ: một tiền vệ có thể không nằm trong nhóm hỗ trợ gần bóng, nhưng vẫn là mắt xích của passing network vì có khả năng nhận bóng sau một pha chuyền xuyên tuyến."

## 46.3. Possession Structure Model

"Tạo PossessionStructureAnalyzer."
"Các thành phần:"
Bảng ID | Module | Chức năng:
- PS01 | Structure Recognition | Nhận diện cấu trúc hiện tại
- PS02 | Unit Connectivity | Phân tích kết nối giữa các tuyến
- PS03 | Support Network | Xây dựng mạng hỗ trợ
- PS04 | Passing Network | Xây dựng mạng chuyền bóng
- PS05 | Circulation Direction | Phân tích hướng luân chuyển
- PS06 | Progression Network | Phân tích đường tiến triển
- PS07 | Pressure Escape Network | Phân tích đường thoát pressing
- PS08 | Structure Stability | Đánh giá độ ổn định
- PS09 | Structure Transformation | Phân tích thay đổi cấu trúc
- PS10 | Possession Continuity | Đánh giá khả năng duy trì possession
- PS11 | Network Redundancy | Phát hiện sự phụ thuộc vào một phương án
- PS12 | Structural Risk | Đánh giá rủi ro khi mất bóng

## 46.4. Possession Structure State

```typescript
type PossessionStructureType =
  | "BUILD_UP"
  | "CIRCULATION"
  | "PROGRESSION"
  | "FINAL_THIRD"
  | "BOX_ATTACK"
  | "COUNTERATTACK"
  | "SECURE_POSSESSION"
  | "DISORGANIZED";
interface PossessionStructure {
  structureId: string;
  teamId: string;
  possessionSequenceId: string;
  structureType: PossessionStructureType;
  ballCarrierId?: string;
  playerRoles: PossessionPlayerRole[];
  units: PossessionUnit[];
  supportNetworkId: string;
  passingNetworkId: string;
  occupiedZones: OccupiedZone[];
  availableLanes: PassingLane[];
  progressionOptions: ProgressionOption[];
  pressureEscapeOptions: EscapeOption[];
  restDefence: RestDefenceStructure;
  structuralStability: number;
  connectivity: number;
  redundancy: number;
  confidence: number;
  createdTick: number;
  updatedTick: number;
  stateVersion: number;
}
```
(trường structureType đã được xác minh bằng truy vấn toàn trang: "structureType: PossessionStructureType;".)
"structureType không phải một lệnh chiến thuật cố định. Nó mô tả cấu trúc đang diễn ra và có thể thay đổi liên tục khi cầu thủ di chuyển, bóng được chuyền hoặc đối thủ điều chỉnh."

## 46.5. Support Network

"Hệ thống phải phân biệt các kiểu hỗ trợ:"
- Behind Support: hỗ trợ phía sau bóng.
- Lateral Support: hỗ trợ ngang bóng.
- Forward Support: hỗ trợ phía trước.
- Diagonal Support: hỗ trợ chéo.
- Third-man Support: hỗ trợ cho tình huống người thứ ba.
- Escape Support: phương án thoát áp lực.
- Switch Support: phương án đổi hướng tấn công.
- Depth Support: tạo chiều sâu.
- Rest Defence Support: bảo vệ phía sau khi đang tấn công.

```typescript
type SupportRole =
  | "BEHIND"
  | "LATERAL"
  | "FORWARD"
  | "DIAGONAL"
  | "THIRD_MAN"
  | "ESCAPE"
  | "SWITCH"
  | "DEPTH"
  | "REST_DEFENCE";
interface SupportCandidate {
  playerId: string;
  supportRole: SupportRole;
  currentPosition: Vector2;
  predictedPosition: Vector2;
  reachableAt: number;
  passingAvailability: number;
  pressureExposure: number;
  progressionValue: number;
  bodyOrientation: number;
  movementCommitmentId?: string;
  availableUntilTick?: number;
  confidence: number;
}
```
(các giá trị BEHIND và LATERAL đã được xác minh bằng truy vấn toàn trang; các giá trị còn lại đọc trực tiếp trên màn hình.)
"Không đánh giá hỗ trợ bằng khoảng cách Euclidean đơn thuần."
"Một cầu thủ cách người cầm bóng 5m nhưng bị đối thủ khóa hướng chuyền có thể kém hữu dụng hơn một cầu thủ cách 15m có đường chuyền sạch."
"Support Network phải kết hợp:"
1. Khả năng tiếp cận vị trí nhận bóng.
2. Đường chuyền có thể thực hiện.
3. Hướng cơ thể khi nhận.
4. Áp lực tại thời điểm nhận.
5. Khả năng hành động tiếp theo.
6. Tác động lên cấu trúc đội hình.
7. Khả năng duy trì hoặc phát triển possession.

## 46.6. Passing Network

"Mỗi cạnh trong mạng lưới là một quan hệ chuyền bóng có điều kiện, không phải một đường nối cố định giữa hai cầu thủ."

```typescript
interface PassingNetworkNode {
  playerId: string;
  roleInPossession: string;
  currentZoneId: string;
  availability: number;
  pressureLevel: number;
  positionalValue: number;
}
interface PassingNetworkEdge {
  edgeId: string;
  fromPlayerId: string;
  toPlayerId: string;

  passType:
    | "SHORT"
    | "MEDIUM"
    | "LONG"
    | "THROUGH"
    | "SWITCH"
    | "WALL_PASS"
    | "CUTBACK";
  laneStatus:
    | "OPEN"
    | "CONTESTED"
    | "BLOCKED"
    | "CONDITIONAL";
  estimatedTravelTime: number;
  receiverArrivalTime: number;
  interceptionRisk: number;
  receptionPressure: number;
  progressionValue: number;
  possessionRetentionValue: number;
  validFromTick: number;
  validUntilTick: number;
  causalContextIds: string[];
}
```
(các trường fromPlayerId, toPlayerId, positionalValue đã được xác minh bằng truy vấn toàn trang.)
"Một cạnh OPEN ở tick hiện tại không được xem là chắc chắn mở ở thời điểm bóng tới nơi. EP37 phải tiếp tục giải quyết tính khả thi tại thời điểm nhận."
"Passing Network là tầng phân tích và đề xuất. EP37 vẫn sở hữu tính toán và giải quyết tương tác chuyền bóng."

## 46.7. Circulation Intelligence

"Tạo BallCirculationPlanner."
"Mục tiêu không phải chuyền nhiều nhất, mà là lựa chọn chuỗi chuyền phù hợp với trạng thái đối thủ và cấu trúc đội mình."
"Các hành vi:"
Bảng ID | Hành vi | Mục đích:
- CI01 | Recycle Possession | Chuyển lại để duy trì quyền kiểm soát
- CI02 | Switch Circulation | Luân chuyển sang cánh đối diện
- CI03 | Vertical Progression | Tiến bóng theo trục dọc
- CI04 | Diagonal Progression | Tiến bóng theo đường chéo
- CI05 | Third-man Combination | Phối hợp người thứ ba
- CI06 | Wall-pass Circulation | Phối hợp nhả bóng
- CI07 | Press Bypass | Vượt qua tuyến pressing
- CI08 | Opponent Displacement | Kéo đối thủ dịch chuyển
- CI09 | Overload-to-Isolate | Tập trung quân số rồi cô lập khu vực khác
- CI10 | Reset and Rebuild | Tái tổ chức khi đường tiến triển bị khóa
- CI11 | Draw-and-Release | Thu hút áp lực rồi giải phóng bóng
- CI12 | Possession Protection | Bảo vệ bóng khi không thể tiến triển

"Chuỗi ví dụ: Draw-and-Release"
1. Trung vệ giữ bóng.
2. Tiền đạo đối phương áp sát.
3. Tiền vệ trụ di chuyển vào góc nhận bóng phù hợp.
4. Trung vệ nhận biết đường chuyền đang bị che.
5. Hậu vệ biên tạo lựa chọn hỗ trợ khác.
6. Trung vệ chuyền cho hậu vệ biên.
7. Tiền vệ trụ di chuyển ra khỏi vùng áp lực.
8. Đội khai thác khoảng trống vừa xuất hiện.
"Đây không phải một chuỗi animation được script sẵn. Mỗi hành động được tạo bởi Player Agent và giải quyết qua Unified Interaction Resolver."

## 46.8. Network Resilience — Chống phụ thuộc một phương án

"Một lỗi phổ biến là đội bóng chỉ có một đường chuyền hợp lệ. Nếu cầu thủ đó bị kèm, toàn bộ possession bị đình trệ."
"Tạo PossessionNetworkResilienceAnalyzer."
"Đánh giá:"
- Số phương án chuyền khả thi.
- Số cầu thủ có thể trở thành điểm nhận bóng.
- Khả năng thay thế phương án bị khóa.
- Khả năng đổi hướng.
- Khả năng thoát áp lực bằng dẫn bóng.
- Mức phụ thuộc vào một cầu thủ.
- Khả năng giữ cấu trúc khi một cầu thủ rời vị trí.

```typescript
interface NetworkResilience {
  teamId: string;
  possessionSequenceId: string;
  viableReceiverCount: number;
  viableExitRoutes: number;
  alternativeProgressionRoutes: number;
  alternativeEscapeRoutes: number;
  singlePointOfFailurePlayers: string[];
  networkFragmentation: number;
  structuralRecoveryPotential: number;
  confidence: number;
}
```

"Không được coi nhiều đường chuyền là tốt nếu tất cả đều là chuyền ngang hoặc chuyền về trong khi đội cần tiến triển."

## 46.9. Possession Structure Transformation

"Cấu trúc phải biến đổi theo vị trí bóng và hành vi của cả hai đội."
"Ví dụ:"
4-3-3 Build-up → 3-2-5 Progression → 2-3-5 Final-third
"Đây là ví dụ cấu trúc chức năng, không phải yêu cầu mọi cầu thủ phải đứng đúng vị trí sơ đồ."
"Quá trình chuyển đổi phải kết nối:"
- C23 Dual Formation Controller.
- C24 Role Assignment by Possession State.
- A30 Attacking Role Transition.
- T11 Formation Transition.
- T12 Role Transition.
- T17 Tactical Instruction Persistence.
- M01–M14 Movement.
- OB01–OB20 Attacking Off-ball.
- D23–D30 Defensive Intelligence.
- EP45 Tempo Controller.
"Không có cầu thủ nào được chuyển vị trí tức thời để hoàn thành sơ đồ. Sự thay đổi phải đi qua đường chạy, thời gian di chuyển, cam kết chuyển động và tương tác với đối thủ."

## 46.10. Possession Quality

"Không đồng nhất possession percentage với chất lượng kiểm soát bóng."
"Tạo PossessionQualityAssessment."

```typescript
interface PossessionQuality {
  sequenceId: string;
  retentionQuality: number;
  progressionQuality: number;
  spatialControl: number;
  supportQuality: number;
  opponentDisplacement: number;
  pressureResistance: number;
  chanceCreationPotential: number;
  turnoverExposure: number;
  restDefenceStability: number;
  classification:
    | "CONTROLLED_PROGRESSIVE"
    | "CONTROLLED_CIRCULATION"
    | "PRESSURE_ESCAPE"
    | "STERILE_POSSESSION"
    | "FRAGILE_POSSESSION"
    | "DISORGANIZED_POSSESSION";
  evidenceEventIds: string[];
}
```

"Các trường số là chỉ số phân tích chuẩn hóa. Không được cộng chúng thành một điểm tổng duy nhất rồi dùng điểm đó trực tiếp để quyết định kết quả trận đấu."
"Ví dụ:"
- CONTROLLED_CIRCULATION: giữ bóng tốt, nhưng chưa tìm được cơ hội tiến triển.
- STERILE_POSSESSION: chuyền nhiều, nhưng không tạo thay đổi không gian hoặc đe dọa.
- FRAGILE_POSSESSION: có bóng nhưng mạng hỗ trợ yếu và dễ mất bóng.
- CONTROLLED_PROGRESSIVE: duy trì kiểm soát và liên tục tạo ra lợi thế không gian.

## 46.11. Causal Ownership

Bảng Thành phần | Owner | Không được làm:
- Possession Structure | EP46 | Không trực tiếp điều khiển vị trí cầu thủ
- Support Network | EP46 | Không tự di chuyển cầu thủ
- Passing Network | EP46 | Không tự thực hiện chuyền
- Circulation Planner | EP46 | Không bỏ qua EP37
- Receiver prediction | EP37 | Không sửa cấu trúc chiến thuật
- Movement execution | EP34 | Không tự chọn chiến thuật toàn đội
- Tempo coordination | EP45 | Không ép toàn đội tăng tốc
- Tactical structure | C23/C24 | Không teleport cầu thủ
- Ball trajectory | EP32 | Không quyết định mục tiêu chiến thuật
- Interaction arbitration | Unified Resolver | Không phụ thuộc thứ tự xử lý agent

## 46.12. Failure Modes

Bảng ID | Lỗi | Hậu quả:
- PS-F01 | Chọn người gần bóng nhất | Mạng hỗ trợ thiếu chất lượng
- PS-F02 | Đường chuyền chỉ dựa vị trí hiện tại | Không xét thời điểm bóng tới
- PS-F03 | Không xét hướng cơ thể | Nhận bóng phi thực tế
- PS-F04 | Mạng chuyền tĩnh | Không phản ánh đối thủ
- PS-F05 | Mọi cầu thủ cùng chạy về bóng | Formation magnet
- PS-F06 | Không có phương án dự phòng | Possession dễ bị khóa
- PS-F07 | Đội hình không kéo giãn đối thủ | Luân chuyển bóng vô nghĩa
- PS-F08 | Đánh giá possession bằng tỷ lệ giữ bóng | Không phân biệt kiểm soát thực chất
- PS-F09 | Không xét rest defence | Mất bóng là vỡ đội hình
- PS-F10 | Network Planner bypass EP37 | Hai hệ chuyền bóng xung đột
- PS-F11 | Không cập nhật cạnh theo sự kiện | Dùng đường chuyền đã bị khóa
- PS-F12 | Không xét đối thủ | Mạng hỗ trợ hoạt động như trong sân tập

## 46.13. Test Matrix

- PS-T01: Build-up trước high press.
- PS-T02: Tạo tam giác hỗ trợ quanh người cầm bóng.
- PS-T03: Đổi hướng khi cánh bóng bị khóa.
- PS-T04: Third-man combination.
- PS-T05: Draw-and-release.
- PS-T06: Recycle possession khi không có phương án tiến triển.
- PS-T07: Overload-to-isolate.
- PS-T08: Đối thủ khóa cầu thủ nhận bóng chủ lực.
- PS-T09: Mạng hỗ trợ thay thế khi một cầu thủ rời vị trí.
- PS-T10: Mất bóng khi rest defence chưa ổn định.
- PS-T11: Phân biệt controlled circulation và sterile possession.
- PS-T12: Thay đổi cấu trúc theo vị trí bóng.
- PS-T13: Mạng chuyền cập nhật sau pressing trigger.
- PS-T14: Kiểm tra cạnh chuyền bị chặn trước khi bóng đến.
- PS-T15: Kiểm tra đồng bộ Support Network với EP37.
- PS-T16: Kiểm tra đồng bộ tempo với EP45.
- PS-T17: Same-seed deterministic replay.
- PS-T18: Không teleport, không duplicate movement intent.
- PS-T19: Không phụ thuộc thứ tự cập nhật 22 Player Agents.
- PS-T20: Kiểm tra toàn bộ traceability từ cấu trúc đến hành động thực tế.

## 46.14. Acceptance Gates

G1 — Specification:
- Xác định rõ quyền sở hữu từng network.
- Có contract giữa EP37, EP45, EP46.
- Mọi hành vi luân chuyển có điều kiện kích hoạt, điều kiện hủy và causal parent.
G2 — Staging:
- Mạng chuyền và mạng hỗ trợ thay đổi theo thế trận.
- Không có đường chuyền được đánh giá khả thi chỉ bằng khoảng cách.
- Có thể truy ngược nguyên nhân từng quyết định luân chuyển.
- Các test EP46 không gây regression EP01–EP45.
G3 — Release:
- Possession behavior khác nhau giữa các phong cách đội bóng.
- Không có chuyền bóng vô nghĩa chỉ để tăng tỷ lệ giữ bóng.
- Không có đội hình magnet hoặc teleport.
- Deterministic replay tái tạo đúng chuỗi quyết định và sự kiện.

---

## Kết thúc EP46

EP46 kết thúc tại G3 của 46.14. KHÔNG có bảng "Integration status map", KHÔNG có danh sách owner chung sau 46.14 như cuối EP44. KHÔNG có câu kết chuyển sang EP47 — sau G3 là đường phân cách rồi tới thẳng tiêu đề EP47: "EP47 — Spatial Control, Territory Dominance & Zone Ownership", câu mở đầu: "EP46 mô tả mạng lưới kiểm soát bóng. EP47 đi sâu hơn: một đội kiểm soát những khu vực nào trên sân, kiểm soát bằng cách nào, và lợi thế không gian đó được tạo ra hoặc mất đi ra sao?"
