# TRẢ LỜI DUY NHẤT ĐOẠN MỚI "NÃO SOCCER (1)" — EP47 ĐẦY ĐỦ + EP48–EP54 + ROADMAP EP55–EP60 (TOÀN VĂN — HOÀN TẤT)

- Nguồn: đoạn mới "Não Soccer (1)" https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7, trả lời ChatGPT duy nhất sau tin nhắn người dùng "tiếp tục không dừng lại". Trích bằng browser 2026-11-08 19:19–19:24 +07 (phần 1: EP47), 19:24–19:31 +07 (phần 2: EP48–EP51), 19:34–19:40 +07 (phần 3: EP52–EP54 + roadmap). Không dùng Ctrl+F.
- **TRẠNG THÁI: HOÀN TẤT.** Toàn bộ trả lời đã trích hết: EP47 đầy đủ (§47.1–47.13) + EP48–EP54 đầy đủ + roadmap EP55–EP60 + câu kết. Không còn phần nào chưa trích.
- **ĐÍNH CHÍNH MÃ BẢNG (theo đúng trang, 19:31):** bảng phân loại EP48 trên trang là **NS01–NS10** (KHÔNG phải NU01–NU10 như yêu cầu trích đã ghi và như catalog đang ghi); EP49 **không có** bảng DL01–DL10 (chỉ có bảng so sánh Step-up/Drop-off ở 49.4 + các bảng DL-F/DL-T); EP50 **không có** bảng TI01–TI09 (chỉ có bảng bốn tầng ở 50.2 + các bảng PB-F/PB-T); EP51 **không có** bảng RE01–RE08 (chỉ có các bảng MF-F/MF-T). Các đính chính này là đầu vào cho re-audit v3 (catalog cần sửa).
- **[...] trong phần 2 (đã lấy bù hết 20:16 +07, 10/10):** 48.5 (đánh giá thời điểm đối thủ dịch chuyển, đường chuyền, tốc độ bóng, khả năng tiếp nhận phía đối diện); 48.6 (đối thủ khai thác cánh xa/khoảng trống phía sau); 48.7 (đúng không gian nhưng sai thời gian); 49.1 (cạnh tranh với Defensive Intelligence hiện có); 49.3 (bọc lót + 2 câu tiếp theo: hậu vệ biên thu hẹp vào trong; hành vi phải xuất phát từ trách nhiệm chiến thuật và mối đe dọa cụ thể); 49.5 (dâng đồng bộ về ý định nhưng không đồng bộ về thực thi); 49.7 (không nhất thiết khi cầu thủ đứng sai sơ đồ; DB18 Defensive Transition Recovery, không teleport hậu vệ về vị trí); 50.5 (pipeline đủ 8 bước tới Execution); 50.6 (cho phép khác biệt do perception, pressure, fatigue, teammate behavior, opponent adaptation); 51.3 (câu vốn dĩ kết thúc tại "đó." — kiểm tra 2 lần, không có phần tiếp theo, [...] cũ là ghi nhầm). File này hiện không còn [...] nào.
- Ghi chú: EP47 đầy đủ trong đoạn mới này khớp với mô tả trong catalog (SZ01–SZ10 + §47.1–47.13) — xác nhận các mục đó thuộc về EP47 đầy đủ ở đoạn mới, không thuộc outline EP47 ở đoạn cũ.

---

# EP47 — Spatial Control, Territory Dominance & Zone Ownership

ADD_ONLY · NO_REGRESSION
Engine Specification

EP46 xây dựng mạng lưới kiểm soát bóng. EP47 mở rộng sang khả năng kiểm soát không gian: một đội có thể chiếm lĩnh, bảo vệ, mở khóa hoặc đánh mất khu vực nào trên sân.

Nguyên tắc cốt lõi: Một khu vực không thuộc về đội nào chỉ vì đội đó có nhiều cầu thủ đứng trong khu vực ấy. Quyền kiểm soát phải được đánh giá bằng khả năng tiếp cận, thời gian phản ứng, hướng cơ thể, áp lực, hỗ trợ, đường di chuyển và khả năng thực hiện hành động có ý nghĩa.

## 47.1. Phạm vi hệ thống

| ID | Module | Trách nhiệm |
|---|---|---|
| SZ01 | Dynamic Zone Model | Phân vùng không gian động |
| SZ02 | Zone Ownership | Ước lượng quyền kiểm soát khu vực |
| SZ03 | Territorial Dominance | Đo mức chiếm lĩnh lãnh thổ |
| SZ04 | Space Denial | Đánh giá khả năng khóa không gian |
| SZ05 | Space Creation | Phân tích cách tạo khoảng trống |
| SZ06 | Spatial Superiority | Ưu thế không gian theo tình huống |
| SZ07 | Zone Progression | Tiến triển bóng qua các vùng |
| SZ08 | Territory Recovery | Tái chiếm khu vực sau chuyển trạng thái |
| SZ09 | Spatial Risk | Rủi ro do cấu trúc đội hình để lại |
| SZ10 | Spatial Evidence | Truy nguyên quyền kiểm soát không gian |

## 47.2. Dynamic Zone Model

Không chia sân thành các ô vuông cố định rồi coi mỗi ô là một không gian độc lập. Phải duy trì hai lớp:

- Reference Zones: các khu vực chiến thuật ổn định để phân tích và thống kê.
- Dynamic Spatial Fields: vùng kiểm soát, áp lực, tiếp cận và khoảng trống thay đổi liên tục.

Reference Zones có thể bao gồm:

- Defensive third, middle third, attacking third.
- Left, left half-space, central, right half-space, right.
- Build-up zones.
- Progression lanes.
- Final-third channels.
- Penalty-box zones.
- Transition corridors.

Dynamic Spatial Fields tính toán ảnh hưởng của cầu thủ và bóng lên không gian xung quanh.

```TypeScript
type SpatialZoneType =
  | "DEFENSIVE_THIRD"
  | "MIDDLE_THIRD"
  | "ATTACKING_THIRD"
  | "LEFT_CHANNEL"
  | "LEFT_HALF_SPACE"
  | "CENTRAL"
  | "RIGHT_HALF_SPACE"
  | "RIGHT_CHANNEL"
  | "PENALTY_AREA"
  | "TRANSITION_CORRIDOR"
  | "CUSTOM";

interface SpatialZone {
  zoneId: string;
  type: SpatialZoneType;
  polygon: Vector2[];
  parentZoneId?: string;
  adjacentZoneIds: string[];
  tacticalPurpose: string[];
  referenceOnly: boolean;
}
```

Dynamic fields phải được tính từ cùng một World State version. Không để module này sử dụng vị trí cầu thủ của tick trước trong khi module khác dùng trạng thái hiện tại mà không có timestamp/version rõ ràng.

## 47.3. Zone Ownership — quyền kiểm soát khu vực

Mỗi zone có thể đồng thời có:

- Đội có lợi thế tiếp cận.
- Đội có khả năng chiếm giữ.
- Đội có khả năng ngăn đối phương hành động.
- Đội có lợi thế triển khai bóng.
- Mức độ tranh chấp chưa phân định.

Do đó, không dùng `ownerTeamId` như một kết luận tuyệt đối.

```TypeScript
interface ZoneControlAssessment {
  zoneId: string;
  evaluatedAtTick: number;
  worldStateVersion: number;

  teamAssessments: {
    teamId: string;

    accessAdvantage: number;
    occupancyAdvantage: number;
    arrivalTimeAdvantage: number;
    actionCapability: number;
    supportAdvantage: number;
    denialCapability: number;

    controlConfidence: number;
  }[];

  status:
    | "TEAM_A_CONTROLLED"
    | "TEAM_B_CONTROLLED"
    | "CONTESTED"
    | "UNCONTROLLED"
    | "TRANSITIONING";

  dominantTeamId?: string;
  evidenceEventIds: string[];
}
```

Một đội có thể kiểm soát không gian dù không có cầu thủ đứng trong đó: ví dụ, một trung vệ giữ vị trí khiến tiền đạo đối phương không thể nhận bóng quay mặt về khung thành.

Ngược lại, một đội có thể có cầu thủ hiện diện trong khu vực nhưng không kiểm soát được vì cầu thủ bị quay lưng, bị khóa đường chuyền hoặc không thể tiếp cận bóng trước đối thủ.

## 47.4. Spatial Influence Field

Mỗi cầu thủ tạo ra ảnh hưởng không gian phụ thuộc vào trạng thái thực tế:

- Vị trí và vận tốc.
- Hướng di chuyển.
- Hướng cơ thể.
- Tốc độ tăng tốc và giảm tốc.
- Khả năng đổi hướng.
- Tầm với tương tác.
- Mức độ quan sát.
- Áp lực đối thủ.
- Nhiệm vụ chiến thuật.
- Khả năng nhận hỗ trợ.

Không dùng một bán kính cố định quanh cầu thủ.

```TypeScript
interface SpatialInfluence {
  playerId: string;
  teamId: string;
  origin: Vector2;
  movementDirection: Vector2;
  bodyOrientation: number;

  effectiveReach: number;
  directionalReach: {
    forward: number;
    lateral: number;
    backward: number;
  };

  influenceType:
    | "ACCESS"
    | "PRESSURE"
    | "COVERAGE"
    | "INTERCEPTION"
    | "OCCUPATION"
    | "DENIAL";

  confidence: number;
  validAtTick: number;
}
```

`effectiveReach` không phải một vùng va chạm vật lý. Đây là ước lượng khả năng tạo ảnh hưởng chiến thuật. Va chạm và tương tác vật lý thuộc về EP31.

## 47.5. Space Denial — khóa không gian

Phòng ngự không chỉ là đuổi theo bóng. Đội phòng ngự còn phải hạn chế những vùng mà đối thủ có thể sử dụng.

Các hình thức:

1. Khóa đường chuyền vào trung lộ.
2. Khóa half-space.
3. Ép đối thủ ra biên.
4. Ngăn đối thủ quay người.
5. Ngăn đường chạy sau lưng hàng thủ.
6. Bảo vệ khu vực cutback.
7. Khóa đường chuyền xuyên tuyến.
8. Duy trì vùng bảo vệ trước vòng cấm.
9. Đóng cửa phương án đổi cánh.
10. Buộc người cầm bóng chọn hành động ít nguy hiểm hơn.

Kết nối trực tiếp D23–D30, DB01–DB20, SP01–SP10 và EP39.

**Space Denial không được phép tạo ra vùng cấm vô hình.** Đối thủ vẫn có thể thực hiện hành động; hệ thống chỉ đánh giá khả năng, rủi ro và chất lượng thực thi.

## 47.6. Space Creation — tạo khoảng trống

Tạo khoảng trống là một hành vi có chủ đích, thường do nhiều cầu thủ phối hợp.

Ví dụ:

- Tiền đạo chạy kéo trung vệ khỏi vị trí.
- Tiền vệ di chuyển vào vùng vừa được mở.
- Cầu thủ cầm bóng trì hoãn để chờ khoảng trống xuất hiện.
- Hậu vệ biên overlap kéo hậu vệ đối phương ra biên.
- Cầu thủ thứ ba chiếm half-space.
- Một cầu thủ chạy giả để mở đường chuyền cho đồng đội.

```TypeScript
interface SpaceCreationEvent {
  eventId: string;

  createdByPlayerIds: string[];
  exploitedByPlayerIds: string[];

  targetZoneId: string;

  mechanism:
    | "DEFENDER_DISPLACEMENT"
    | "DECOY_RUN"
    | "OVERLOAD"
    | "UNDERLOAD"
    | "ROTATION"
    | "WIDTH_EXPANSION"
    | "DEPTH_EXPANSION"
    | "THIRD_MAN"
    | "BALL_CIRCULATION";

  previousControl: ZoneControlAssessment;
  resultingControl?: ZoneControlAssessment;
  createdAtTick: number;
  causalParentIds: string[];
}
```

Không ghi nhận `SpaceCreationEvent` chỉ vì một cầu thủ rời vị trí. Phải có bằng chứng về vùng không gian được mở hoặc khả năng hành động của đồng đội được cải thiện.

## 47.7. Spatial Superiority

Phải phân biệt bốn dạng ưu thế:

| Dạng | Ý nghĩa |
|---|---|
| Numerical Superiority | Ưu thế quân số |
| Positional Superiority | Ưu thế vị trí |
| Dynamic Superiority | Ưu thế về thời gian tiếp cận và vận động |
| Functional Superiority | Ưu thế về khả năng thực hiện hành động |

Ví dụ: hai đội cùng có ba cầu thủ trong một khu vực. Tuy nhiên, một đội có thể chiếm ưu thế vì hai cầu thủ đang hướng mặt về bóng, có đường chuyền thuận lợi và một người đang chạy vào khoảng trống. Đội kia có thể có đủ quân số nhưng bị quay lưng và mất khả năng hỗ trợ.

EP47 đánh giá bối cảnh và cung cấp dữ liệu cho EP48, không tự quyết định cầu thủ nào phải chạy đến đâu.

## 47.8. Zone Progression

Theo dõi sự tiến triển qua các vùng:

BUILD_UP → PROGRESSION → FINAL_THIRD → BOX_ENTRY → CHANCE_CREATION

Mỗi lần chuyển vùng phải ghi nhận:

- Vùng xuất phát.
- Vùng đích.
- Cầu thủ tham gia.
- Cách thức chuyển vùng.
- Thời gian chuyển.
- Đối thủ bị vượt qua hoặc kéo lệch.
- Mức độ duy trì kiểm soát.
- Rủi ro chuyển trạng thái nếu mất bóng.

Không phải mọi đường chuyền lên phía trước đều là tiến triển không gian. Một đường chuyền về phía trước nhưng khiến đội nhận bóng ở vị trí bị khóa có thể không tạo lợi thế thực chất.

## 47.9. Territory Recovery

Sau khi mất bóng, đội cần tái chiếm không gian quan trọng:

- Trung lộ trước vòng cấm.
- Half-space gần bóng.
- Hành lang đối thủ có thể phản công.
- Khu vực trước mặt hàng thủ.
- Khu vực bóng hai.
- Các vùng có nguy cơ bị khai thác sau khi tuyến đầu bị vượt qua.

Liên kết T01–T18, DB01–DB20, C17–C20, EP39 và EP45.

Không được đưa cầu thủ về vị trí formation gốc ngay lập tức. Recovery phải dựa trên vị trí hiện tại, đường di chuyển khả thi, mối đe dọa và thời gian cần để khôi phục cấu trúc.

## 47.10. Spatial Risk

Một đội có thể kiểm soát nhiều khu vực phía trước nhưng để lại khoảng trống nguy hiểm phía sau.

`SpatialRiskAssessment` cần đánh giá:

- Khoảng trống sau hàng thủ.
- Khoảng trống giữa tuyến.
- Khu vực bị bỏ trống do overlap.
- Trung lộ khi tiền vệ rời vị trí.
- Khả năng đối thủ phản công qua các hành lang.
- Khả năng bảo vệ bóng hai.
- Khoảng cách giữa rest defence và người cầm bóng.

Kết quả phải kết nối với C12 Rest Defence, T15 Counterattack Risk Assessment và EP46 Possession Structure.

## 47.11. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| SZ-F01 | Zone ownership theo số người | Đánh giá sai quyền kiểm soát |
| SZ-F02 | Không xét thời gian tiếp cận | Vùng tưởng kiểm soát nhưng không thể tới |
| SZ-F03 | Ảnh hưởng cầu thủ dạng hình tròn cố định | Không phản ánh hướng và cơ thể |
| SZ-F04 | Không xét cover shadow | Bỏ qua khả năng khóa không gian |
| SZ-F05 | Tạo khoảng trống không có nguyên nhân | Chuyển động giả tạo |
| SZ-F06 | Space Denial thành vùng cấm | Đối thủ không còn quyền hành động hợp lệ |
| SZ-F07 | Đếm chuyền tiến lên là progression | Tiến triển giả |
| SZ-F08 | Không đánh giá vùng sau lưng | Phản công thiếu tự nhiên |
| SZ-F09 | Spatial state lỗi thời | Module quyết định từ snapshot không đồng nhất |
| SZ-F10 | EP47 trực tiếp điều khiển movement | Phá ownership và resolver |

## 47.12. Test Matrix

- SZ-T01: Hai đội tranh chấp cùng một zone.
- SZ-T02: Một đội kiểm soát zone mà không chiếm đóng trực tiếp.
- SZ-T03: Tiền đạo kéo trung vệ để mở half-space.
- SZ-T04: Khóa trung lộ và ép đối thủ ra biên.
- SZ-T05: Overlap mở không gian cho cầu thủ cánh.
- SZ-T06: Underlap chiếm vùng sau lưng tiền vệ.
- SZ-T07: Đối thủ đổi cánh và tạo lại ưu thế.
- SZ-T08: Đánh giá khoảng trống sau hàng thủ dâng cao.
- SZ-T09: Territory Recovery sau khi mất bóng.
- SZ-T10: Phân biệt numerical và functional superiority.
- SZ-T11: Không có teleport khi thay đổi spatial structure.
- SZ-T12: Zone ownership thay đổi theo thời gian tiếp cận.
- SZ-T13: Không đánh giá nhầm chuyền về là mất tiến triển.
- SZ-T14: Kiểm tra spatial risk khi overlap đồng thời.
- SZ-T15: Same-seed replay.
- SZ-T16: Kiểm tra traceability của SpaceCreationEvent.

## 47.13. Acceptance Gates

- G1: Có hợp đồng dữ liệu và quyền sở hữu rõ ràng.
- G2: Spatial assessment thay đổi đúng theo hành vi và sự kiện; có trace giải thích.
- G3: Không regression EP01–EP46; kết quả tái lập được bằng cùng seed và cấu hình.

---

# EP48 — Numerical Superiority, Local Overloads & Interaction Advantage

ADD_ONLY · NO_REGRESSION
Engine Specification

## 48.1. Mục tiêu

EP47 đánh giá quyền kiểm soát không gian. EP48 đánh giá khả năng tạo ra lợi thế tương tác giữa các cầu thủ trong từng khu vực.

Một đội có thể có ưu thế quân số 3v2 nhưng vẫn thất bại nếu:

- Cả ba cầu thủ đứng cùng một đường chuyền.
- Người cầm bóng bị áp sát và không có góc chuyền.
- Hai cầu thủ hỗ trợ cùng chiếm một khoảng trống.
- Hậu vệ đối phương kiểm soát được hướng tấn công.
- Cầu thủ thứ ba không thể tiếp cận đúng thời điểm.

Vì vậy, **3v2 không tự động đồng nghĩa với ưu thế thực tế.**

EP48 phải mô phỏng cả số lượng, chất lượng vị trí, khả năng tiếp cận, khả năng hỗ trợ, thời gian hành động và phản ứng của đối thủ.

## 48.2. Phân loại ưu thế

| ID | Loại ưu thế | Ý nghĩa |
|---|---|---|
| NS01 | Numerical Superiority | Nhiều cầu thủ hơn trong khu vực |
| NS02 | Positional Superiority | Vị trí thuận lợi hơn |
| NS03 | Dynamic Superiority | Tiếp cận hoặc hành động sớm hơn |
| NS04 | Functional Superiority | Có nhiều hành động hữu ích hơn |
| NS05 | Directional Superiority | Có lợi thế về hướng triển khai |
| NS06 | Temporal Superiority | Có thể hành động trước khi đối thủ tổ chức |
| NS07 | Support Superiority | Có mạng hỗ trợ tốt hơn |
| NS08 | Transitional Superiority | Có lợi thế trong chuyển trạng thái |
| NS09 | Individual Superiority | Một cầu thủ tạo được lợi thế 1v1 |
| NS10 | Collective Superiority | Nhiều cầu thủ phối hợp tạo lợi thế |

Không gộp các loại này thành một điểm tổng duy nhất.

## 48.3. Local Interaction Cluster

Tạo `InteractionClusterAnalyzer`.

Một cluster là nhóm cầu thủ có quan hệ tương tác chiến thuật với nhau trong một khu vực hoặc một tình huống.

Cluster không nhất thiết phải chứa những cầu thủ đứng gần nhau. Một cầu thủ ở xa vẫn có thể thuộc cluster nếu đang kiểm soát đường chuyền, kéo hậu vệ hoặc tạo đường chạy có ảnh hưởng trực tiếp.

```TypeScript
interface InteractionCluster {
  clusterId: string;

  zoneIds: string[];

  attackingTeamId: string;
  defendingTeamId: string;

  participants: {
    playerId: string;
    teamId: string;

    interactionRole:
      | "BALL_CARRIER"
      | "SUPPORT"
      | "RUNNER"
      | "MARKER"
      | "PRESSER"
      | "COVER"
      | "SCREEN"
      | "INTERCEPTOR"
      | "SECOND_BALL";

    relevance: number;
    availability: number;
  }[];

  interactionEdges: InteractionEdge[];

  numericalBalance: number;
  functionalBalance: number;

  createdTick: number;
  updatedTick: number;

  stateVersion: number;
}
```

`InteractionEdge` thể hiện quan hệ giữa hai cầu thủ, ví dụ:

- Người cầm bóng ↔ người hỗ trợ.
- Người chạy chỗ ↔ người kèm.
- Người áp sát ↔ người che chắn.
- Người chuyền ↔ người nhận.
- Người tranh chấp bóng ↔ người bọc lót.

## 48.4. Overload Detection

Phát hiện các tình huống tập trung ưu thế ở một khu vực.

Các loại overload:

- Wing overload.
- Half-space overload.
- Central overload.
- Box overload.
- Build-up overload.
- Pressing overload.
- Second-ball overload.

Nhưng không được xác định overload bằng một bán kính cố định quanh bóng.

Phải xét:

1. Khu vực có liên quan đến mục tiêu chiến thuật không?
2. Cầu thủ có thể tham gia tương tác trong khoảng thời gian cần thiết không?
3. Có đường chuyền hoặc đường di chuyển khả thi không?
4. Cầu thủ có đang bị nhiệm vụ khác ràng buộc không?
5. Đối thủ có thể chuyển người sang hỗ trợ không?
6. Overload có tạo ra khoảng trống ở khu vực khác không?

```TypeScript
interface OverloadAssessment {
  overloadId: string;

  teamId: string;
  targetZoneId: string;

  participants: string[];
  opponents: string[];

  numericalBalance: number;
  arrivalTimeBalance: number;
  accessBalance: number;
  supportBalance: number;

  opponentReinforcementTime: number;
  overloadDurationEstimate: number;

  alternativeExploitationZones: string[];

  status:
    | "FORMING"
    | "ACTIVE"
    | "EXPLOITABLE"
    | "CONTESTED"
    | "NEUTRALIZED"
    | "EXPIRED";

  causalEventIds: string[];
}
```

## 48.5. Overload-to-Isolate

Đây là tình huống quan trọng:

1. Đội tập trung nhiều cầu thủ ở một cánh.
2. Đối phương điều chuyển quân số để chống lại overload.
3. Khu vực cánh đối diện trở nên ít được bảo vệ.
4. Đội luân chuyển bóng sang cánh đối diện.
5. Cầu thủ tấn công nhận bóng trong tình huống ít áp lực hơn.

Kết nối:

- A23 Intelligent Half-space Runs.
- A27 Defender Bypass Passing.
- A30 Attacking Role Transition.
- C10 Overload Coordination.
- C12 Rest Defence.
- EP37 Passing Intelligence.
- EP45 Tempo.
- EP46 Passing Network.
- EP47 Spatial Control.

Không được tự động đổi cánh ngay khi phát hiện overload. Phải đánh giá thời điểm đối thủ dịch chuyển, đường chuyền, tốc độ bóng và khả năng tiếp nhận của cầu thủ ở phía đối diện.

## 48.6. Defensive Numerical Recovery

Đội phòng ngự phải có khả năng tái cân bằng quân số khi bị overload.

Các hành vi:

- Shift toward ball.
- Recover central protection.
- Handover marking.
- Double team.
- Protect opposite-side space.
- Drop into box.
- Delay attack until reinforcement arrives.

Không phải tất cả cầu thủ đều được phép chạy về phía bóng. Nếu toàn đội dịch chuyển quá mức, đối thủ có thể khai thác cánh xa hoặc khoảng trống phía sau.

Kết nối D23–D30, DB01–DB20, C07 Pressing Coordination, C08 Defensive Compactness và EP39.

## 48.7. Interaction Advantage Window

Ưu thế có thời hạn.

Một tình huống 3v2 có thể tồn tại trong 2 giây rồi biến mất khi hậu vệ thứ ba kịp lùi về.

Tạo `InteractionAdvantageWindow`:

```TypeScript
interface InteractionAdvantageWindow {
  windowId: string;
  clusterId: string;

  createdTick: number;
  predictedExpirationTick?: number;

  advantageType: string[];

  availableActions: string[];

  opponentRecoveryEstimate: number;
  exploitationDeadline?: number;

  status:
    | "OPEN"
    | "NARROWING"
    | "EXPLOITED"
    | "CLOSED"
    | "INVALIDATED";

  causalParentIds: string[];
}
```

Hệ thống cần phân biệt:

- Có ưu thế nhưng chưa khai thác.
- Đã khai thác thành công.
- Ưu thế mất trước khi thực hiện.
- Đối thủ chủ động triệt tiêu ưu thế.
- Cầu thủ nhận diện quá muộn.

Điều này kết nối trực tiếp với EP37 và EP45: một đường chuyền có thể đúng về mặt không gian nhưng sai về mặt thời gian.

## 48.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| NS-F01 | Overload chỉ đếm cầu thủ | Ưu thế giả |
| NS-F02 | Không xét thời gian tiếp cận | Cầu thủ không kịp tham gia |
| NS-F03 | Không xét hướng cơ thể | Lựa chọn hành động sai |
| NS-F04 | Không xét đối thủ tăng viện | Overload kéo dài phi thực tế |
| NS-F05 | Mọi cầu thủ chạy về bóng | Formation magnet |
| NS-F06 | Không bảo vệ cánh xa | Dễ bị đổi cánh khai thác |
| NS-F07 | Không có exploitation deadline | Bỏ lỡ cửa sổ lợi thế |
| NS-F08 | Overload không liên kết passing network | Cầu thủ đứng đông nhưng không phối hợp |
| NS-F09 | Overload bypass resolver | Xung đột hành động |
| NS-F10 | Chỉ xét số lượng, bỏ qua chất lượng | Hành vi chiến thuật sai |

## 48.9. Test Matrix

- NS-T01: Overload 3v2 ở cánh.
- NS-T02: Overload 4v3 ở trung tuyến.
- NS-T03: Overload-to-isolate và đổi cánh.
- NS-T04: Đối thủ tăng viện và triệt tiêu overload.
- NS-T05: Phòng ngự 2v3 bằng vị trí và hướng ép.
- NS-T06: Một cầu thủ kéo người tạo ưu thế cho đồng đội.
- NS-T07: Overload nhưng không có đường chuyền khả thi.
- NS-T08: Ưu thế xuất hiện rồi mất trước khi được khai thác.
- NS-T09: Overload trong penalty box.
- NS-T10: Tranh chấp bóng hai 3v2.
- NS-T11: Pressing overload.
- NS-T12: Phòng ngự tái cân bằng sau khi bị vượt tuyến.
- NS-T13: Ưu thế quân số nhưng bất lợi về hướng cơ thể.
- NS-T14: Cùng số lượng nhưng khác functional superiority.
- NS-T15: Same-seed replay.
- NS-T16: Không teleport và không duplicate intent.

## 48.10. Acceptance Gates

- G1: Có contract giữa EP46, EP47 và EP48.
- G2: Các cluster được phát hiện dựa trên quan hệ tương tác, không chỉ khoảng cách.
- G3: Không regression EP01–EP47; mọi lợi thế đều có causal evidence và có thể tái lập.

---

# EP49 — Defensive Line Intelligence, Offside Geometry & Space Behind

ADD_ONLY · NO_REGRESSION

## 49.1. Mục tiêu

EP49 tập trung vào một trong những hệ thống phức tạp nhất của bóng đá: hàng phòng ngự di chuyển như một đơn vị nhưng từng hậu vệ vẫn phải xử lý tình huống riêng.

Hệ thống phải giải quyết:

- Hàng thủ dâng lên và lùi xuống.
- Đồng bộ vị trí giữa các hậu vệ.
- Giữ khoảng cách và độ sâu.
- Bảo vệ khoảng trống sau lưng.
- Step-up và drop-off.
- Bẫy việt vị.
- Phản ứng với cầu thủ chạy sau lưng.
- Hậu vệ chủ động phá cấu trúc hàng thủ để áp sát.
- Bọc lót khi một hậu vệ bị kéo khỏi vị trí.
- Phản ứng trước bóng dài, through-ball và second ball.

EP49 mở rộng D26, C08, C12, D30 và SP01–SP10. Không tạo một hệ thống hàng thủ độc lập cạnh tranh với Defensive Intelligence hiện có.

## 49.2. Defensive Line Model

```TypeScript
interface DefensiveLineState {
  teamId: string;
  linePlayers: string[];

  lineDepth: number;
  averageLinePosition: number;

  width: number;
  compactness: number;

  depthVariance: number;
  lateralVariance: number;

  goalkeeperRelationship: number;

  lineState:
    | "HIGH"
    | "MID"
    | "LOW"
    | "STEPPING_UP"
    | "DROPPING"
    | "BROKEN"
    | "RECOVERING";

  lastTransitionTick: number;
  stateVersion: number;
}
```

Không được coi hàng thủ luôn là một đường thẳng. Trong thực tế, vị trí hậu vệ có thể lệch nhau vì:

- Đang kèm người.
- Bị kéo ra khỏi vị trí.
- Chủ động bước lên áp sát.
- Bảo vệ khu vực gần bóng.
- Đối phó với hai cầu thủ chạy chỗ.
- Điều chỉnh theo vị trí bóng và hướng tấn công.

## 49.3. Line Synchronization

Tạo `DefensiveLineCoordinator`.

Nhiệm vụ:

1. Quan sát vị trí và hướng bóng.
2. Xác định vị trí của tuyến trước và tuyến giữa.
3. Đánh giá mối đe dọa sau lưng.
4. Xác định hành động dâng hoặc lùi.
5. Phân bổ người áp sát và người bọc lót.
6. Duy trì kết nối với thủ môn.
7. Phát hiện hàng thủ bị phá vỡ.
8. Tổ chức recovery.

**Điểm quan trọng: đồng bộ hàng thủ không có nghĩa tất cả hậu vệ phải di chuyển cùng hướng cùng tốc độ.**

Ví dụ, khi một trung vệ bước lên áp sát tiền đạo nhận bóng, trung vệ còn lại có thể lùi sâu để bọc lót. Hậu vệ biên có thể thu hẹp vào trong. Hành vi này phải xuất phát từ trách nhiệm chiến thuật và mối đe dọa cụ thể.

## 49.4. Step-up vs Drop-off

| Tình huống | Step-up | Drop-off |
|---|---|---|
| Tiền đạo lùi nhận bóng | Có thể bước lên gây áp lực | Nếu có runner phía sau thì phải cân nhắc |
| Người chuyền có thời gian quan sát | Có thể dâng để thu hẹp không gian | Nếu đối thủ có người chạy sau lưng, ưu tiên bảo vệ chiều sâu |
| Đối thủ chuẩn bị chọc khe | Rủi ro cao nếu dâng không đồng bộ | Lùi để bảo vệ khoảng trống |
| Tiền đạo chạy chỗ sớm | Cần đánh giá việt vị tại thời điểm chuyền | Không tự động lùi theo |
| Hậu vệ bị kéo ra khỏi vị trí | Người khác cân nhắc bọc lót | Có thể giảm độ sâu để bảo vệ trung lộ |

Không dùng một rule đơn giản kiểu `ballFarFromGoal => stepUp`.

## 49.5. Offside Geometry

EP41 sở hữu luật việt vị. EP49 chỉ cung cấp hình học, chuyển động và bằng chứng chiến thuật.

Phải tách biệt:

- `OffsidePositionAssessment`: đánh giá vị trí tại thời điểm đồng đội chơi/chạm bóng.
- `OffsideInvolvementAssessment`: đánh giá tham gia tình huống theo luật.
- `DefensiveLineIntent`: ý định dâng hàng thủ.
- `OffsideTrapExecution`: mức độ đồng bộ của hành động dâng hàng thủ.
- `OffsideRuleDecision`: kết quả của Rules Engine EP41.

Không cho phép DefensiveLineCoordinator tự tuyên bố cầu thủ việt vị.

```TypeScript
interface OffsideTrapContext {
  teamId: string;

  defensiveLinePlayers: string[];

  targetOpponentIds: string[];

  plannedStepUpTick: number;
  actualStepUpTicks: Record<string, number>;

  passerObservationConfidence: number;
  lineSynchronization: number;

  opponentRunPrediction: string[];

  outcome:
    | "SUCCESSFUL_LINE_CONTROL"
    | "RUNNER_ONSIDE"
    | "LINE_BROKEN"
    | "TRAP_NOT_ATTEMPTED"
    | "INDETERMINATE";

  causalEventIds: string[];
}
```

Đặc biệt phải xử lý trường hợp một hậu vệ bị tụt lại phía sau. Hàng thủ có thể dâng đồng bộ về ý định nhưng không đồng bộ về thực thi.

## 49.6. Space Behind

Khoảng trống sau lưng hàng thủ không chỉ là khoảng cách từ hậu vệ đến khung thành.

Cần xét:

- Vị trí và tốc độ cầu thủ chạy chỗ.
- Hướng cơ thể của người chuyền.
- Thời gian cần để chuyền bóng.
- Thời gian bóng bay/lăn đến vùng đích.
- Khả năng quay người và tăng tốc của hậu vệ.
- Vị trí và khả năng can thiệp của thủ môn.
- Khả năng bọc lót của hậu vệ còn lại.

Kết nối trực tiếp EP37, EP40, EP47 và EP48.

## 49.7. Broken Defensive Line

Một hàng thủ bị phá vỡ khi các mối quan hệ bảo vệ không còn đáp ứng yêu cầu chiến thuật, không nhất thiết khi cầu thủ đứng sai sơ đồ.

Các dạng:

- Vertical separation: khoảng cách giữa các tuyến quá lớn.
- Horizontal separation: khoảng cách giữa hậu vệ quá lớn.
- Uncovered channel: hành lang không có người bảo vệ.
- Unprotected runner: cầu thủ chạy chỗ không được theo dõi.
- Failed handover: bàn giao marking không thành công.
- Exposed goalkeeper: thủ môn phải xử lý tình huống với hàng thủ không còn hỗ trợ.
- Lost depth control: hàng thủ không còn kiểm soát được khoảng trống sau lưng.

Khi phát hiện, hệ thống phải tạo Recovery Intent và chuyển nhiệm vụ cho DB18 Defensive Transition Recovery, không teleport hậu vệ về vị trí.

## 49.8. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| DL-F01 | Hàng thủ luôn đứng thẳng | Thiếu hành vi tự nhiên |
| DL-F02 | Dâng hàng thủ đồng thời tuyệt đối | Phi thực tế về timing |
| DL-F03 | Không xét passer orientation | Bẫy việt vị sai thời điểm |
| DL-F04 | Một hậu vệ tụt nhưng không được phát hiện | Bẫy việt vị giả |
| DL-F05 | Hậu vệ bước lên không có cover | Lộ khoảng trống |
| DL-F06 | Không xét runner sau lưng | Bị chọc khe quá dễ |
| DL-F07 | Thủ môn không liên kết hàng thủ | Khoảng trống sau lưng không được bảo vệ |
| DL-F08 | EP49 tự quyết định luật việt vị | Trùng quyền sở hữu EP41 |
| DL-F09 | Không có recovery sau khi line bị phá | Hàng thủ đứng sai cấu trúc kéo dài |
| DL-F10 | Dùng vị trí hiện tại thay cho vị trí tại thời điểm chuyền | Sai đánh giá offside |

## 49.9. Test Matrix

- DL-T01: Hàng thủ dâng cao khi đối thủ build-up.
- DL-T02: Một trung vệ bước lên, người còn lại bọc lót.
- DL-T03: Hậu vệ biên bó vào trong khi cánh xa được bảo vệ.
- DL-T04: Đối thủ chạy sau lưng hàng thủ.
- DL-T05: Hàng thủ dâng đồng bộ tạo tình huống việt vị.
- DL-T06: Một hậu vệ tụt lại làm hỏng bẫy.
- DL-T07: Hàng thủ bị phá bởi third-man run.
- DL-T08: Through-ball vào half-space.
- DL-T09: Thủ môn chủ động bảo vệ khoảng trống sau lưng.
- DL-T10: Hàng thủ chuyển từ HIGH sang LOW.
- DL-T11: Hậu vệ áp sát nhưng phải recovery.
- DL-T12: Bàn giao marking trong khi hàng thủ đang dâng.
- DL-T13: Bóng dài vượt qua hàng thủ.
- DL-T14: Phân biệt ý định bẫy việt vị và quyết định việt vị theo luật.
- DL-T15: Replay chính xác vị trí các cầu thủ tại thời điểm chuyền.
- DL-T16: Same-seed replay.
- DL-T17: Không teleport, không bỏ qua movement commitment.
- DL-T18: Không regression EP01–EP48.

## 49.10. Acceptance Gates

- G1: Defensive line ownership và offside rule ownership tách biệt.
- G2: Hàng thủ có thể dâng, lùi, lệch và recovery theo tương tác thực tế.
- G3: EP41 quyết định luật; EP49 cung cấp bằng chứng hình học; deterministic replay tái tạo được tình huống.

---

# EP50 — Tactical Identity, Player Roles & Behavioral Consistency

## 50.1. Mục tiêu

Một engine có thể mô phỏng chuyền, chạy, pressing và tranh chấp nhưng vẫn chưa giống bóng đá thật nếu tất cả cầu thủ có hành vi gần như giống nhau.

EP50 giải quyết tính nhất quán về danh tính chiến thuật của cầu thủ và đội bóng.

Ví dụ:

- Một tiền vệ tổ chức có xu hướng tìm đường chuyền xuyên tuyến.
- Một tiền vệ phòng ngự ưu tiên bảo vệ trung lộ.
- Một tiền đạo thích chạy sau lưng hậu vệ.
- Một tiền đạo khác thích lùi xuống liên kết.
- Một hậu vệ biên có xu hướng overlap.
- Một hậu vệ biên khác thường giữ vị trí để bảo vệ rest defence.

Những khác biệt này phải xuất hiện trong quyết định, không chỉ ở tên role hoặc chỉ số rating.

## 50.2. Phân biệt bốn tầng

| Tầng | Mô tả |
|---|---|
| Player Attributes | Khả năng kỹ thuật và thể chất |
| Player Personality | Xu hướng hành vi cá nhân |
| Tactical Role | Trách nhiệm trong hệ thống chiến thuật |
| Situational Behavior | Hành vi thực tế theo tình huống |

Một cầu thủ có thể có personality thiên về mạo hiểm nhưng vẫn phải chọn đường chuyền an toàn khi bị áp lực mạnh hoặc đội đang bảo vệ tỷ số.

Personality không được vượt qua điều kiện hợp lệ của hành động.

## 50.3. Player Behavioral Profile

```TypeScript
interface PlayerBehavioralProfile {
  playerId: string;

  attackingPreferences: {
    runFrequency: number;
    directness: number;
    creativeRisk: number;
    combinationPreference: number;
    positionalDiscipline: number;
    boxArrivalPreference: number;
  };

  defensivePreferences: {
    pressingAggression: number;
    markingAggression: number;
    interceptionPreference: number;
    defensiveDiscipline: number;
  };

  possessionPreferences: {
    retainBallPreference: number;
    forwardPassPreference: number;
    switchPreference: number;
    dribblePreference: number;
    tempoPreference: number;
  };

  riskPreferences: {
    decisionRisk: number;
    executionRisk: number;
    positionalRisk: number;
  };

  consistencyProfile: {
    behavioralStability: number;
    adaptationRate: number;
    tacticalFamiliarity: number;
  };

  profileVersion: number;
}
```

Các giá trị là xu hướng có điều kiện, không phải lệnh trực tiếp. Không cho phép personality làm thay đổi vật lý hoặc tự động tạo kết quả thành công.

## 50.4. Role Execution Contract

Mỗi role cần định nghĩa:

- Mục tiêu chiến thuật.
- Khu vực trách nhiệm.
- Hành vi khi đội có bóng.
- Hành vi khi đội mất bóng.
- Hành vi khi chuyển trạng thái.
- Quan hệ với các role khác.
- Điều kiện được phép rời vị trí.
- Điều kiện phải giữ vị trí.
- Điều kiện ưu tiên nhiệm vụ cá nhân hoặc tập thể.
- Hành vi khi chiến thuật thay đổi.

Role không phải một script hành động cứng.

## 50.5. Behavioral Decision Pipeline

Situation → Player Context → Role Responsibility → Personality Preference → Tactical Constraint → Candidate Actions → Intent Arbitration → Execution

Thứ tự này đảm bảo:

1. Cầu thủ hiểu tình huống theo perception của mình.
2. Xác định trách nhiệm role.
3. Personality ảnh hưởng lựa chọn.
4. Tactical instructions giới hạn hoặc định hướng hành động.
5. Candidate Actions được đánh giá.
6. Resolver xử lý xung đột.
7. Physics và execution quyết định kết quả.

## 50.6. Behavioral Drift

Cầu thủ không được thay đổi phong cách thất thường qua từng tick.

Tạo `BehavioralConsistencyMonitor`:

- Theo dõi quyết định trong các tình huống tương tự.
- Đánh giá thay đổi hành vi theo game state.
- Phân biệt adaptation hợp lý và hành vi không nhất quán.
- Phát hiện role confusion.
- Ghi nhận personality override.
- Đối chiếu cùng tình huống qua nhiều seed.

Không yêu cầu cầu thủ luôn lựa chọn giống nhau. Hệ thống phải giữ tính nhất quán trong xu hướng nhưng vẫn cho phép khác biệt do perception, pressure, fatigue, teammate behavior và opponent adaptation.

## 50.7. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| PB-F01 | Mọi cầu thủ dùng cùng decision profile | Thiếu bản sắc |
| PB-F02 | Personality là lệnh cứng | Hành động thiếu bối cảnh |
| PB-F03 | Role chỉ là nhãn | Không tạo hành vi |
| PB-F04 | Role override physics | Hành động phi thực tế |
| PB-F05 | Personality thay đổi liên tục | Behavioral drift |
| PB-F06 | Không xét tactical familiarity | Role thực thi không nhất quán |
| PB-F07 | Role conflict không được xử lý | Nhiều cầu thủ cùng làm một nhiệm vụ |
| PB-F08 | Không xét opponent adaptation | Cầu thủ hành động máy móc |

## 50.8. Test Matrix

- PB-T01: Hai tiền đạo khác personality nhưng cùng role.
- PB-T02: Hai cầu thủ cùng personality nhưng khác role.
- PB-T03: Cầu thủ sáng tạo trước low block.
- PB-T04: Cầu thủ mạo hiểm khi đội đang dẫn bàn.
- PB-T05: Cầu thủ giữ vị trí khi đồng đội overlap.
- PB-T06: Cầu thủ thay đổi hành vi khi bị đối thủ kèm.
- PB-T07: Role transition khi chuyển possession state.
- PB-T08: Kiểm tra personality không vượt qua preconditions.
- PB-T09: Behavioral consistency qua nhiều tình huống tương tự.
- PB-T10: Behavioral adaptation sau tactical intervention.
- PB-T11: Same-seed deterministic replay.
- PB-T12: Không regression EP01–EP49.

## 50.9. Acceptance Gates

- G1: Có schema cho personality, role và situational behavior.
- G2: Khác biệt hành vi có thể truy nguyên về profile và bối cảnh.
- G3: Không tạo ra cầu thủ hành động giống hệt nhau hoặc thay đổi phong cách vô cớ.

---

# EP51 — Match Rhythm Events, Natural Interruptions & Restart Flow

## 51.1. Mục tiêu

Một trận bóng đá không chỉ gồm các pha bóng liên tục. Có các khoảng dừng, va chạm, bóng ra ngoài, cầu thủ chấn thương, trọng tài xử lý tình huống, thay người, phản ứng sau bàn thắng và thời gian chuẩn bị restart.

EP42 đã mô phỏng kỹ thuật set-piece và restart. EP51 bổ sung **vòng đời thời gian và tương tác giữa các pha bóng**, không thay thế EP42 hoặc EP41.

Các loại sự kiện:

- Bóng ra ngoài.
- Phạm lỗi và trọng tài dừng trận.
- Advantage được áp dụng.
- Bóng chết.
- Chuẩn bị đá phạt.
- Chuẩn bị ném biên.
- Chuẩn bị phát bóng.
- Chuẩn bị kickoff.
- Cầu thủ cần hỗ trợ sau va chạm.
- Thay người.
- Bàn thắng và phản ứng sau bàn.
- Kết thúc hiệp.
- Bắt đầu hiệp mới.
- Thời gian bù giờ.

## 51.2. Match Flow State

```TypeScript
type MatchFlowState =
  | "LIVE_PLAY"
  | "POTENTIAL_STOPPAGE"
  | "OFFICIAL_STOPPAGE"
  | "RESTART_PREPARATION"
  | "RESTART_EXECUTION"
  | "GOAL_CELEBRATION"
  | "INJURY_ASSESSMENT"
  | "SUBSTITUTION"
  | "HALF_TIME"
  | "FULL_TIME";

interface MatchFlowContext {
  currentState: MatchFlowState;

  previousState?: MatchFlowState;

  stoppageReason?: string;

  restartType?: string;

  stoppedAtTick?: number;
  expectedRestartTick?: number;

  affectedPlayerIds: string[];

  refereeDecisionId?: string;

  activeSequenceId: string;

  stateVersion: number;
}
```

## 51.3. Natural Stoppage

Không được tự động dừng trận chỉ vì có collision hoặc cầu thủ ngã.

Phải phân biệt:

- Collision nhưng tiếp tục chơi.
- Cầu thủ ngã nhưng vẫn đứng dậy.
- Foul nhưng trọng tài cho advantage.
- Foul và trọng tài dừng trận.
- Chấn thương cần đánh giá.
- Bóng ra ngoài.
- Trận đấu kết thúc theo luật.

EP41 quyết định luật và quyết định của trọng tài. EP51 quản lý vòng đời match flow sau quyết định đó.

## 51.4. Restart Preparation

Khi trận đấu dừng, các cầu thủ phải chuyển từ trạng thái live play sang trạng thái chuẩn bị restart.

Ví dụ đá phạt:

1. Trọng tài xác nhận vị trí.
2. Đội được hưởng đá phạt xác định phương án.
3. Đội phòng ngự tổ chức hàng rào hoặc marking.
4. Cầu thủ di chuyển về vị trí hợp lệ.
5. Thủ môn điều chỉnh vị trí.
6. Các cầu thủ chạy chỗ chuẩn bị.
7. Trọng tài cho phép thực hiện.
8. EP42 xử lý delivery và tương tác.

Không để toàn bộ cầu thủ trở về formation gốc ngay khi bóng chết.

## 51.5. Match Time vs Simulation Time

Phải tách:

- Simulation Tick.
- Match Clock.
- Stoppage Duration.
- Added Time.
- Restart Preparation Time.

Không lấy số tick trực tiếp làm thời gian thi đấu hiển thị nếu có các trạng thái dừng trận.

Các sự kiện quan trọng phải có timestamp:

- Foul time.
- Ball out time.
- Referee whistle time.
- Restart ready time.
- Restart execution time.

## 51.6. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| MF-F01 | Collision nào cũng dừng trận | Trận đấu gián đoạn quá mức |
| MF-F02 | Không xử lý advantage | Mất tính liên tục |
| MF-F03 | Restart tức thời | Không có thời gian tổ chức |
| MF-F04 | Cầu thủ teleport về formation | Mất continuity |
| MF-F05 | Match clock không phân biệt bóng sống/bóng chết | Sai thời gian |
| MF-F06 | Goal celebration không chuyển trạng thái | Bóng tiếp tục được chơi |
| MF-F07 | Trọng tài không kết nối EP41 | Hai nguồn quyết định |
| MF-F08 | Không giữ nguyên causal history | Replay không đầy đủ |

## 51.7. Test Matrix

- MF-T01: Bóng ra biên và ném biên.
- MF-T02: Bóng ra biên ngang và goal kick.
- MF-T03: Foul và free kick.
- MF-T04: Advantage rồi dừng trận.
- MF-T05: Foul nhưng tiếp tục chơi.
- MF-T06: Va chạm nhưng không phạm lỗi.
- MF-T07: Chấn thương và đánh giá.
- MF-T08: Goal celebration và kickoff.
- MF-T09: Kết thúc hiệp.
- MF-T10: Restart preparation bị trì hoãn.
- MF-T11: Thay người trong lúc bóng chết.
- MF-T12: Match clock và stoppage time.
- MF-T13: Replay toàn bộ vòng đời stoppage.
- MF-T14: Same-seed replay.

## 51.8. Acceptance Gates

- G1: EP41 là nguồn quyết định luật; EP51 là nguồn quản lý match flow.
- G2: Restart có thời gian chuẩn bị và tổ chức hợp lý.
- G3: Không regression EP01–EP50; match clock, events và replay nhất quán.

---

# EP52 — Substitution Intelligence, Squad Rotation & In-match Personnel Adaptation

## 52.1. Mục tiêu

Thay người không chỉ là đổi Player ID trên sân. Một cầu thủ mới vào sân phải được tích hợp vào cấu trúc chiến thuật, vị trí, role, nhiệm vụ và trạng thái thể chất.

EP52 phải mô phỏng:

- Quyết định thay người.
- Lý do thay người.
- Chọn người vào sân.
- Vị trí và role mới.
- Thời điểm cầu thủ rời sân.
- Tích hợp cầu thủ dự bị.
- Điều chỉnh cấu trúc đội bóng.
- Thay đổi chiến thuật sau thay người.
- Ảnh hưởng đến cohesion và tactical familiarity.

Không triển khai một hệ thống quản lý đội bóng ngoài phạm vi match simulation. EP52 chỉ xử lý nhân sự trong trận.

## 52.2. Substitution Decision Context

Nguồn đánh giá:

- Fatigue và repeated sprint capacity.
- Performance trong trận.
- Tactical role suitability.
- Injury/physical condition.
- Yellow card hoặc foul exposure.
- Opponent matchup.
- Game state.
- Tactical changes.
- Remaining substitutions.
- Position coverage.
- Cohesion impact.

```TypeScript
interface SubstitutionProposal {
  proposalId: string;

  teamId: string;

  outgoingPlayerId: string;
  incomingPlayerId: string;

  intendedRole: string;
  intendedPosition: Vector2;

  reasonCodes: string[];

  tacticalImpact: string[];
  physicalImpact: string[];

  cohesionImpact: number;
  familiarityImpact: number;

  confidence: number;
  createdTick: number;
  expiresAtTick?: number;

  status:
    | "PROPOSED"
    | "APPROVED"
    | "REJECTED"
    | "EXECUTING"
    | "COMPLETED"
    | "CANCELLED";
}
```

## 52.3. Substitution Integration

Khi thay người:

1. Xác định cầu thủ ra sân.
2. Xác định vị trí và role cầu thủ vào sân.
3. Kiểm tra role compatibility.
4. Xác định nhiệm vụ chiến thuật đang có hiệu lực.
5. Chuyển giao marking và trách nhiệm.
6. Cập nhật các passing/support network.
7. Cập nhật defensive responsibility.
8. Cập nhật team cohesion và tactical familiarity.
9. Kiểm tra các instruction xung đột.
10. Kết thúc substitution transaction.

Không được xóa mọi intent của đội chỉ vì một cầu thủ được thay.

Các intent liên quan trực tiếp đến cầu thủ rời sân phải bị hủy hoặc chuyển giao có kiểm soát. Intent của các cầu thủ khác tiếp tục tồn tại nếu vẫn hợp lệ.

## 52.4. Player State Continuity

Cầu thủ vào sân phải có:

- Physical readiness của chính họ.
- Tactical familiarity.
- Role familiarity.
- Match awareness.
- Perception state mới.
- Vị trí vào sân hợp lệ.
- Movement transition từ vị trí vào sân đến vị trí thực tế.

Không copy trạng thái thể lực của cầu thủ bị thay.

## 52.5. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| SUB-F01 | Thay người nhưng không đổi role | Cầu thủ hoạt động sai nhiệm vụ |
| SUB-F02 | Không chuyển giao marking | Bỏ quên cầu thủ đối phương |
| SUB-F03 | Reset toàn bộ team instructions | Mất tính liên tục |
| SUB-F04 | Cầu thủ vào sân teleport | Sai vật lý |
| SUB-F05 | Copy fatigue cầu thủ cũ | Sai thể lực |
| SUB-F06 | Không xét role familiarity | Thực thi chiến thuật phi thực tế |
| SUB-F07 | Hai cầu thủ cùng giữ một responsibility | Duplicate assignment |
| SUB-F08 | Không cập nhật support network | Mạng hỗ trợ lỗi thời |
| SUB-F09 | Không xét substitution rules | Thay người không hợp lệ |

## 52.6. Test Matrix

- SUB-T01: Thay tiền vệ bằng tiền vệ cùng role.
- SUB-T02: Thay tiền vệ bằng tiền vệ có role khác.
- SUB-T03: Thay hậu vệ khi đội đang bị pressing.
- SUB-T04: Thay tiền đạo để tăng sức tấn công.
- SUB-T05: Thay cầu thủ có thẻ vàng.
- SUB-T06: Thay cầu thủ mệt cuối trận.
- SUB-T07: Chuyển giao marking.
- SUB-T08: Cập nhật passing/support network.
- SUB-T09: Giữ nguyên các instruction còn hợp lệ.
- SUB-T10: Thay người khi đang chuẩn bị restart.
- SUB-T11: Kiểm tra điều kiện hợp lệ của luật thay người.
- SUB-T12: Same-seed replay.

## 52.7. Acceptance Gates

- G1: Substitution transaction có schema và owner rõ ràng.
- G2: Không mất tactical responsibilities hoặc duplicate assignments.
- G3: Không regression EP01–EP51; cầu thủ mới được tích hợp qua chuyển động và trạng thái thực tế.

---

# EP53 — Player Fatigue, Load Accumulation & Physical Performance Degradation

## 53.1. Mục tiêu

EP53 mở rộng fatigue từ một con số stamina đơn giản thành mô hình tải thể chất có lịch sử.

Một cầu thủ có thể:

- Vẫn chạy được nhưng không tăng tốc như đầu trận.
- Có tốc độ tối đa cao nhưng khả năng lặp lại sprint giảm.
- Vẫn kiểm soát bóng nhưng first touch kém ổn định khi mệt.
- Phản ứng chậm hơn sau nhiều pha tranh chấp.
- Cần thời gian hồi phục dài hơn sau các pha tăng tốc liên tiếp.
- Duy trì được cường độ nếu di chuyển tiết kiệm.

Không được làm tất cả chỉ số giảm theo cùng một tỷ lệ khi fatigue tăng.

## 53.2. Physical Load Dimensions

| ID | Dimension | Ý nghĩa |
|---|---|---|
| FL01 | Aerobic Load | Tải vận động kéo dài |
| FL02 | Sprint Load | Tải tăng tốc tối đa |
| FL03 | Acceleration Load | Tải tăng/giảm tốc |
| FL04 | Change-of-direction Load | Tải đổi hướng |
| FL05 | Collision Load | Tải va chạm |
| FL06 | Jump/Aerial Load | Tải bật nhảy |
| FL07 | Technical Load | Tải xử lý bóng |
| FL08 | Recovery Debt | Mức thiếu hụt hồi phục |

## 53.3. Fatigue State

```TypeScript
interface PlayerPhysicalLoad {
  playerId: string;

  aerobicLoad: number;
  sprintLoad: number;
  accelerationLoad: number;
  directionChangeLoad: number;
  collisionLoad: number;
  aerialLoad: number;
  technicalLoad: number;

  acuteLoad: number;
  accumulatedLoad: number;
  recoveryDebt: number;

  fatigueState:
    | "FRESH"
    | "ACTIVE_LOAD"
    | "FATIGUED"
    | "HEAVILY_FATIGUED"
    | "RECOVERING"
    | "UNAVAILABLE";

  lastHighIntensityTick?: number;
  lastRecoveryTick?: number;

  version: number;
}
```

## 53.4. Fatigue không được tác động đồng đều

| Năng lực | Ảnh hưởng có thể xảy ra |
|---|---|
| Acceleration | Giảm khả năng tăng tốc |
| Top speed | Có thể duy trì lâu hơn acceleration |
| Deceleration | Khó giảm tốc chính xác |
| Turning | Khó đổi hướng nhanh |
| Balance | Khả năng giữ thăng bằng giảm |
| Repeated sprint | Thời gian hồi phục tăng |
| First touch | Độ ổn định có thể giảm |
| Passing execution | Độ chính xác và lực chuyền biến đổi |
| Shooting | Khả năng chuẩn bị và thực thi suy giảm |
| Defensive reaction | Khả năng tái áp sát giảm |
| Decision making | Có thể chậm hoặc giảm chất lượng trong một số tình huống |

Không được tự động áp dụng tất cả các ảnh hưởng trên cùng lúc. Mỗi thay đổi phải có căn cứ về tải, trạng thái thể chất và loại hành động.

## 53.5. Load Accumulation

Mỗi hành động có thể tạo tải:

- Sprint.
- Accelerate.
- Brake.
- Turn sharply.
- Jump.
- Tackle.
- Shoulder challenge.
- Repeated movement.
- High-intensity pressing.

Tải phải được ghi nhận sau khi hành động thực sự xảy ra, không chỉ vì một intent được đề xuất.

Kết nối EP31 Collision, EP34 Locomotion, EP39 Defensive Engagement, EP40 Goalkeeper và EP42 Set Pieces.

## 53.6. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| FL-F01 | Fatigue chỉ là một thanh stamina | Không phản ánh tải khác nhau |
| FL-F02 | Mọi chỉ số giảm đồng đều | Hành vi không thực tế |
| FL-F03 | Intent sprint cũng tạo tải dù chưa chạy | Tải sai |
| FL-F04 | Không xét recovery | Cường độ không biến đổi |
| FL-F05 | Không phân biệt acute và accumulated load | Sai lịch sử vận động |
| FL-F06 | Cầu thủ mệt vẫn lặp sprint liên tục | Hành vi không nhất quán |
| FL-F07 | Fatigue thay đổi tức thời không có nguyên nhân | State flicker |
| FL-F08 | Fatigue bypass physics | Sai ownership |

## 53.7. Test Matrix

- FL-T01: Sprint liên tục nhiều lần.
- FL-T02: Sprint xen kẽ jogging.
- FL-T03: Pressing cường độ cao.
- FL-T04: Nhiều pha đổi hướng.
- FL-T05: Va chạm và tranh chấp liên tục.
- FL-T06: Hồi phục khi đội giữ bóng.
- FL-T07: Hồi phục khi đội đang phòng ngự.
- FL-T08: So sánh hai cầu thủ có physical profile khác nhau.
- FL-T09: Fatigue tác động first touch.
- FL-T10: Fatigue tác động recovery run.
- FL-T11: Fatigue tác động repeated sprint.
- FL-T12: Kiểm tra tải chỉ được ghi nhận sau execution.
- FL-T13: Same-seed replay.

## 53.8. Acceptance Gates

- G1: Có mô hình tải và recovery theo hành động.
- G2: Fatigue tác động đúng năng lực liên quan, không giảm đồng loạt mọi chỉ số.
- G3: Không regression EP01–EP52; mọi biến đổi physical state có causal evidence.

---

# EP54 — Integrated Interaction Dependency Graph & Cross-System Conflict Resolution

Critical Integration Layer

EP01–EP53 ngày càng mở rộng hệ thống. Rủi ro lớn nhất tiếp theo không còn chỉ là thiếu tính năng. Đó là các module riêng lẻ hoạt động đúng nhưng khi kết hợp lại tạo ra hành vi sai.

Ví dụ:

- EP45 yêu cầu tăng tempo.
- EP46 đề xuất chuyền xuyên tuyến.
- EP47 phát hiện không gian phía trước.
- EP48 phát hiện overload.
- EP49 yêu cầu bảo vệ khoảng trống sau lưng.
- EP53 phát hiện người cầm bóng đang mệt.

Nếu các module tự đưa ra lệnh độc lập, cầu thủ có thể nhận nhiều yêu cầu mâu thuẫn cùng lúc.

EP54 là lớp tích hợp để xử lý vấn đề này.

## 54.1. Dependency Graph

Tạo đồ thị phụ thuộc giữa các module.

Mỗi cạnh phải có:

- Module nguồn.
- Module đích.
- Loại dữ liệu trao đổi.
- Hướng phụ thuộc.
- Version contract.
- Điều kiện kích hoạt.
- Quyền sở hữu dữ liệu.

```TypeScript
interface ModuleDependency {
  dependencyId: string;

  sourceModule: string;
  targetModule: string;

  dataContract: string;
  contractVersion: string;

  dependencyType:
    | "READS"
    | "EMITS_EVENT"
    | "PROPOSES_INTENT"
    | "VALIDATES"
    | "RESOLVES"
    | "OBSERVES";

  owner: string;

  required: boolean;
  compatibilityVersion: string;
}
```

## 54.2. Cross-System Conflict

Các nhóm xung đột:

| ID | Xung đột | Ví dụ |
|---|---|---|
| XC01 | Movement Conflict | Hai module yêu cầu hai mục tiêu di chuyển khác nhau |
| XC02 | Tactical Conflict | Một module yêu cầu dâng, module khác yêu cầu giữ |
| XC03 | Ball Action Conflict | Chuyền và dẫn bóng cùng lúc |
| XC04 | Role Conflict | Hai cầu thủ nhận cùng trách nhiệm |
| XC05 | Spatial Conflict | Hai cầu thủ cùng chiếm một vùng |
| XC06 | Timing Conflict | Intent hết hiệu lực trước khi thực thi |
| XC07 | Possession Conflict | Nhiều module cùng giả định một người đang giữ bóng |
| XC08 | Physical Conflict | Hành động vượt quá khả năng thể chất |
| XC09 | Rule Conflict | Hành động vi phạm luật |
| XC10 | Information Conflict | Module đọc các version state khác nhau |
| XC11 | Recovery Conflict | Recovery yêu cầu trái ngược với nhiệm vụ chiến thuật |
| XC12 | Priority Conflict | Intent khẩn cấp bị intent cơ bản che khuất |

## 54.3. Conflict Resolution Contract

Không tạo một resolver mới thay thế Unified Interaction Resolver.

EP54 bổ sung bước kiểm tra tính nhất quán trước khi intent được đưa vào resolver hiện hữu.

```TypeScript
interface CrossSystemConflict {
  conflictId: string;

  affectedEntityIds: string[];

  conflictingIntentIds: string[];
  conflictingModuleIds: string[];

  conflictType: string;

  detectedAtTick: number;

  severity:
    | "INFO"
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

  resolution:
    | "KEEP_BOTH"
    | "PRIORITIZE"
    | "SUSPEND_LOWER"
    | "REGENERATE"
    | "CANCEL_INVALID"
    | "DEFER"
    | "UNRESOLVED";

  resolutionReason: string;

  causalParentIds: string[];
}
```

Quy tắc:

1. Luật và physical validity không thể bị override.
2. Emergency action được ưu tiên trong phạm vi hợp lệ.
3. Intent phải còn preconditions hợp lệ.
4. Tactical instructions có thể tạm ngưng intent thấp hơn.
5. Intent tương thích được giữ đồng thời.
6. Không hủy intent chỉ vì hai module có tên hành động khác nhau.
7. Mọi cancellation hoặc suspension phải có lý do và trace.
8. Không giải quyết xung đột bằng cách sửa trực tiếp World State.

## 54.4. State Version Consistency

Mọi module phải biết mình đang đọc version nào.

Không cho phép:

- Passing Network dùng trạng thái cầu thủ tick 100.
- Movement Planner dùng tick 101.
- Resolver dùng tick 102.
- Nhưng kết quả vẫn được ghi nhận như một quyết định đồng thời.

Phải có snapshot/version provenance và quy tắc revalidation trước commit.

## 54.5. Regression Contract

Mỗi EP mới phải có:

- Feature ID.
- Module owner.
- Input contract.
- Output contract.
- Dependencies.
- Test IDs.
- Failure modes.
- Evidence.
- Regression scenarios.
- Version compatibility.

Không được đánh dấu feature hoàn tất chỉ vì module code đã tồn tại.

## 54.6. Failure Modes

| ID | Lỗi | Hậu quả |
|---|---|---|
| XC-F01 | Module tự điều khiển World State | Mất shared ownership |
| XC-F02 | Không version snapshot | Quyết định từ dữ liệu không đồng nhất |
| XC-F03 | Resolver nhận intent trùng | Hành động lặp |
| XC-F04 | Priority không rõ | Hành vi không ổn định |
| XC-F05 | Hủy intent không trace | Không thể debug |
| XC-F06 | Conflict resolver tự tạo hành động | Phá pipeline |
| XC-F07 | Module phụ thuộc vòng không kiểm soát | Deadlock logic |
| XC-F08 | Không có regression replay | Lỗi cũ tái xuất hiện |

## 54.7. Test Matrix

- XC-T01: Hai module yêu cầu movement trái ngược.
- XC-T02: Emergency recovery interrupt tactical run.
- XC-T03: Hai cầu thủ cùng nhận một responsibility.
- XC-T04: Passing Intent hết hiệu lực trước khi bóng được release.
- XC-T05: Tactical instruction thay đổi trong lúc player đang commitment.
- XC-T06: World State version không đồng nhất.
- XC-T07: Intent hợp lệ nhưng module đề xuất đã stale.
- XC-T08: Cùng lúc có counterattack và defensive recovery.
- XC-T09: Intent tương thích được giữ đồng thời.
- XC-T10: Deterministic conflict resolution.
- XC-T11: Regression toàn bộ EP01–EP53.
- XC-T12: Causal replay của mọi conflict.

## 54.8. Acceptance Gates

- G1: Dependency Graph và contract được xác định.
- G2: Cross-system conflict có thể phát hiện, giải quyết và truy nguyên.
- G3: Không module nào bypass shared state, unified resolver hoặc physics.

---

# Tiếp tục mở rộng — EP55 đến EP60

| EP | Hệ thống | Vấn đề cần giải quyết |
|---|---|---|
| EP55 | Match Event Causality & Statistical Truth | Phân biệt sự kiện thực tế, diễn giải và thống kê |
| EP56 | Player Awareness, Scanning & Attention Budget | Giới hạn khả năng nhận thức và chú ý của cầu thủ |
| EP57 | Adaptive Opponent Interaction | Đối thủ học và điều chỉnh dựa trên hành vi quan sát được |
| EP58 | Team Tactical Memory & Learning | Đội ghi nhớ, duy trì và thay đổi cách ứng phó |
| EP59 | Match Realism Calibration Lab | Hiệu chỉnh bằng kịch bản, trace và phân phối hành vi |
| EP60 | Full Match Behavioral Acceptance | Đánh giá toàn trận bằng bằng chứng, không chỉ chỉ số tổng |

**Tiếp theo: EP55 — Match Event Causality & Statistical Truth.** Đây là lớp quan trọng để bảo đảm mọi thống kê như pass, interception, tackle, duel, possession, chance và turnover đều phản ánh đúng sự kiện thực tế trong engine, thay vì được tạo ra từ cách diễn giải thiếu nhất quán của từng module.

---

## Ghi chú cuối trả lời

- Đã trích tới hết trả lời: hết EP52 (52.1–52.7), hết EP53 (53.1–53.8), hết EP54 (54.1–54.8), hết roadmap "Tiếp tục mở rộng — EP55 đến EP60" (bảng EP55–EP60) và câu kết của trả lời. Sau câu kết, trên trang chỉ còn các nút hành động của tin nhắn và dòng "ChatGPT có thể mắc lỗi. Hãy kiểm tra thông tin quan trọng.", không còn nội dung nào khác của trả lời.
- Kết hợp 3 lượt: EP47 (lượt 1) + EP48–EP51 (lượt 2) + EP52–EP54 và roadmap EP55–EP60 (lượt 3) = toàn bộ trả lời duy nhất này đã được trích hết. Không còn phần nào chưa trích.
- **Nhãn trên trang (phần 3):** tiêu đề EP52 và EP53 KHÔNG có nhãn ADD_ONLY · NO_REGRESSION / Engine Specification đi kèm trong khung xem; EP54 chỉ có nhãn "Critical Integration Layer"; phần roadmap không có nhãn đi kèm.
- **[...] trong phần 3: KHÔNG CÓ.** Các câu vốn bị danh sách tự động của trình duyệt cắt ngắn (52.1, 53.4, 53.5, phần mở đầu EP54, câu kết roadmap) và các dòng cuối/đầu của bốn khối mã (52.2 SubstitutionProposal, 53.3 PlayerPhysicalLoad, 54.1 ModuleDependency, 54.3 CrossSystemConflict) đều đã được đọc lại đầy đủ bằng ảnh chụp màn hình từng đoạn, nên không cần đánh dấu [...].
