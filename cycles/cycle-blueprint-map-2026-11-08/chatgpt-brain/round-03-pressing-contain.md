# Vòng 3 — Pressing và loose-ball interaction (Q&A nguyên văn)

- Hỏi ngày 2026-11-08 ~08:26–08:31 +07, trong chat "Viết giả lập bóng đá 2D (1)" — https://chatgpt.com/c/6aefcc6b-33ec-83ec-abbf-f916ccc832b8 (tiếp mạch vòng 1–2). Tài khoản: Tran Anh Tu, gói Free. ChatGPT trả lời xong hẳn; không báo đầy ngữ cảnh.
- Trạng thái: giả thuyết PROVISIONAL — chưa kiểm chứng bằng code/số đo thì không đưa vào engine. Các đoạn code TypeScript là pseudo-code/thiết kế kiến trúc; trọng số, ngưỡng (0,8 m/s, band 5–15m, công thức P_press) là tham số tuning khởi tạo, không phải ground truth rút ra từ SoccerTrack (ChatGPT ghi chú rõ).

---

## CÂU HỎI (nguyên văn đã gửi)

Trả lời câu hỏi cuối vòng 2 của mày trước: recvDisp median 2,3m được đo từ thời điểm bóng rời chân passer (kick) đến lúc receiver chạm bóng (reception) — tức độ dời ròng trong cửa sổ bóng bay, KHÔNG phải từ lúc receiver bắt đầu episode. Engine đo cùng định nghĩa đó (median ~5,2m). Vậy theo thiết kế 3 giai đoạn của mày, phần lớn 2,3m này rơi vào giai đoạn nào — anticipation trước kick hay commitment + ball tracking sau kick?

Vòng 3: pressing. Tao đã đo pressing thật từ tracking SoccerTrack (trận đại học/amateur, 10 phút hiệp 1, 22 cầu thủ đủ, 141 episode) và so với engine. Kết quả đảo ngược kỳ vọng cũ của tao:

- Tần suất KHÔNG phải gap: press events 10m/phút thật 16,0 vs engine 17,8 (~bằng); episode/hậu vệ/trận thật 180,9 vs engine 143,3 (thật NHIỀU hơn 26%).
- Gap lớn nhất là CƠ CHẾ: pressDist share (quãng đường hậu vệ di chuyển trong 25m quanh carrier) thật 14,8% vs engine 38% — hậu vệ engine bị hút về bóng, hậu vệ thật giữ vị trí ngoài bán kính phần lớn thời gian.
- Press thật là PRE-POSITIONING: 122/141 episode (87%) mở trong 0,5s sau khi carrier được xác lập — presser ĐÃ đứng trong 5m ngay lúc receiver nhận bóng, áp lực có ngay tại receipt, không xây dựng dần trong 2–3s. Carrier lúc mở episode đang chạy (median 3,36 m/s), chỉ 6/141 đứng yên.
- Contain là tư thế riêng, gần nhiều bằng press: 105 containment spell (goal-side, band 5–15m, ≥1s, không bao giờ vào <5m) vs 141 episode; contain phối hợp cả đội (75% coordinated vs episode chỉ 40%). Engine KHÔNG có tư thế contain — hậu vệ hoặc đang press, hoặc đứng neo.
- Jockey: 41% episode thật có vận tốc đóng ÂM (median 0,16 m/s) — hậu vệ lùi theo carrier thay vì lao vào; chỉ 59,6% episode là "committed" (vận tốc đóng ≥1 m/s hoặc vào <1,5m). Engine: presser sprint khi gần carrier — luôn đóng vào, không có jockey.
- Outcome: ép chuyền 30%, regain 42% (một nửa regain là nhặt bóng lỏng, không có tắc bóng/chặn bóng nào được ghi nhận), beaten 20%. Solo press (60%) → ép chuyền + tự giành; coordinated press → ĐỒNG ĐỘI nhặt bóng. Trigger KHÔNG chọn lọc theo zone (đều 3 thirds), KHÔNG chủ yếu nhắm carrier cô lập (chỉ 17%), cover sau lưng presser chỉ 57%.
- Bóng lỏng thật sự rất nhiều: 39% possession kết thúc bằng bóng lỏng không có event nào — engine thì mọi đổi quyền đều qua event (pass/tackle/shot).

CÂU HỎI:
1. Nếu trigger KHÔNG phải zone, KHÔNG phải carrier cô lập, KHÔNG phải có cover — vậy trigger pressing thật là gì? "Presser đã đứng sẵn tại receipt" có nghĩa là pressing được QUYẾT ĐỊNH TRƯỚC khi bóng tới (từ vị trí + đọc tình huống), chứ không phải phản ứng sau khi nhận bóng? Mày thiết kế trigger gate như thế nào từ các biến: vị trí presser lúc bóng bay tới, hướng mặt, tốc độ carrier, số hậu vệ quanh bóng?
2. Làm sao phân biệt pressing thật với "đứng gần" trong engine — tức là định nghĩa đo được nào tách được episode press (có ý đồ) khỏi việc 2 cầu thủ tình cờ ở gần nhau? Ngưỡng 5m của file 34 có nên giữ, hay đổi sang ngưỡng định tính (số frame + số người + hướng di chuyển)?
3. Contain nên là một STATE riêng trong state machine của hậu vệ (goal-side, giữ khoảng 5–15m, không lao vào) hay chỉ là "press với vận tốc đóng ≈ 0"? Khi nào một hậu vệ chuyển từ contain sang press, và khi nào từ press lùi về contain (jockey)? Cho điều kiện chuyển state cụ thể.
4. Bóng lỏng: engine tao thiếu hoàn toàn khái niệm "bóng lỏng rồi đội pressing nhặt" (mọi đổi quyền qua event). Mày đề xuất cơ chế nào để bóng có trạng thái "loose" sau chạm lỗi/tranh chấp, và ai được quyền nhặt — có cần tranh chấp 50/50 không, hay người gần nhất + hướng mặt tốt nhất thắng?

---

## TRẢ LỜI (nguyên văn)

# Vòng 3 — Pressing và loose-ball interaction

Trước hết, câu trả lời cho displacement 2,3m:

Phần lớn 2,3m phải được tạo ra trong giai đoạn sau kick: Commitment + Ball Tracking. Anticipation trước kick chỉ nên tạo lợi thế vị trí ban đầu, không được tính vào displacement vì cửa sổ đo của mày bắt đầu đúng tại thời điểm kick.

Cần tách hai thứ thường bị nhập làm một:

- Pre-kick anticipation: receiver đọc passer, hướng thân, áp lực, khoảng trống và chuẩn bị hướng chạy. Nó quyết định receiver bắt đầu cửa sổ đo ở vị trí nào, hướng nào, với vận tốc nào.
- Post-kick displacement: từ kick đến reception, receiver điều chỉnh theo đường bóng, tốc độ, độ cao, sai lệch quỹ đạo và áp lực đối thủ.

Do đó, không thể nói 2,3m rơi vào anticipation trước kick. Theo định nghĩa đo của mày, anticipation đóng góp 0m trực tiếp vào con số này. Nó chỉ ảnh hưởng gián tiếp đến displacement sau kick.

Engine có median 5,2m so với thật 2,3m: không nên đơn giản giảm tốc độ receiver. Phải phân rã 5,2m thành: chạy tiếp theo intent cũ sau kick; chạy theo dự đoán điểm rơi; reselection khi trajectory thay đổi; điều chỉnh cuối để nhận bóng; chạy né áp lực hoặc mở góc nhận. Nếu engine có thể log từng thành phần, ta sẽ biết 2,9m chênh lệch đến từ đâu thay vì giảm movement một cách mù quáng.

## 1. Trigger pressing: pressing được chuẩn bị trước khi bóng tới

Đúng. Số liệu 122/141 episode mở trong 0,5 giây sau khi carrier được xác lập cho thấy một giả thuyết kiến trúc rất mạnh: Pressing thường không bắt đầu bằng quyết định "đối thủ vừa nhận bóng, hãy chạy tới". Nó bắt đầu bằng việc hậu vệ đọc đường chuyền và tổ chức vị trí trước khi bóng đến.

Nhưng cần phân biệt: presser đã ở gần carrier khi nhận bóng; presser đã có ý định press; presser thực sự kích hoạt áp lực. Ba điều này không đồng nghĩa. Một hậu vệ có thể đứng trong 5m vì đang marking, cover hoặc giữ cự ly đội hình. Không thể coi tất cả là pressing.

### 1.1. Tách Press Preparation và Press Activation

Tao đề xuất hai tầng:

- Tầng 1 — Press Preparation (trước khi bóng tới): Hậu vệ đọc pass intent, hướng bóng, vị trí receiver dự kiến, hướng mặt và tốc độ của carrier dự kiến. Từ đó chọn một trong các ý định: Intercept lane; Pre-position to press; Contain; Cover; Hold defensive shape.
- Tầng 2 — Press Activation (sau khi carrier được xác lập): Khi receiver chạm bóng hoặc kiểm soát bóng, hậu vệ đánh giá lại: có thực sự ở trong vùng gây áp lực không? Góc tiếp cận có hợp lệ không? Có thể áp sát mà không phá cấu trúc phòng ngự không? Carrier có đang hướng về phía mình hoặc có nguy cơ tiến bóng không?

Điểm quan trọng: Press Preparation không nhất thiết phải tạo ra một lệnh chạy. Có thể nó chỉ điều chỉnh vị trí 1–3m để hậu vệ đến đúng khoảng cách, đúng góc và đúng thời điểm.

### 1.2. Trigger gate bằng biến đo được

Không nên dùng một điều kiện đơn như distance < 5m. Dùng điểm đánh giá kết hợp:

```typescript
interface PressPreparationContext {
  predictedReceiverPosition: Vec2;
  predictedCarrierVelocity: Vec2;
  presserPosition: Vec2;
  presserVelocity: Vec2;
  presserFacing: Vec2;
  nearestDefenderCount: number;
  nearbyDefenderCount: number;
  passArrivalTime: number;
  ballTrajectoryConfidence: number;
}
```

Các feature:

| Feature | Ý nghĩa |
|---|---|
| arrivalDistance | Khoảng cách dự kiến từ presser tới receiver khi bóng tới |
| approachAngle | Góc thân/hướng mặt của presser so với receiver |
| carrierVelocity | Tốc độ và hướng di chuyển của receiver |
| closingVelocity | Tốc độ thay đổi khoảng cách giữa presser và carrier |
| defenderDensity | Số đồng đội trong vùng quanh carrier |
| laneThreat | Carrier có thể tiến bóng hoặc chuyền xuyên tuyến không |
| passConfidence | Độ tin cậy dự đoán receiver và thời điểm bóng đến |
| shapeCost | Mức độ phá vỡ cấu trúc nếu presser rời vị trí |

Ví dụ công thức khởi tạo để tuning:

P_press = 0.24A + 0.20G + 0.18V + 0.16T + 0.12D + 0.10C

Trong đó: A: khả năng có mặt đúng khoảng cách tại thời điểm reception. G: chất lượng góc tiếp cận. V: cơ hội tác động lên carrier dựa trên vận tốc tương đối. T: threat của carrier. D: mức hỗ trợ từ đồng đội. C: độ tin cậy của dự đoán. ShapeCost là penalty riêng, không nên nhét vào điểm thưởng: P_final = P_press − λ ⋅ ShapeCost.

Các trọng số trên là giả thuyết engineering để bắt đầu A/B, không phải trọng số rút ra từ SoccerTrack.

Quan trọng hơn, defenderDensity không phải điều kiện bắt buộc. Một hậu vệ vẫn có thể solo press khi cơ hội tốt. Một đội có thể press dù không có cover phía sau, nhưng rủi ro bị vượt qua sẽ cao hơn.

### 1.3. Quy tắc quyết định

```typescript
if (passConfidence > PASS_CONFIDENCE_MIN) {
  const prep = evaluatePressPreparation(context);
  if (prep.pressScore >= PREPARE_PRESS_THRESHOLD) {
    assignIntent(presser, "PRE_POSITION_TO_PRESS");
  } else if (prep.containScore >= CONTAIN_THRESHOLD) {
    assignIntent(presser, "PRE_POSITION_TO_CONTAIN");
  }
}

onCarrierEstablished(carrier) {
  for (const defender of eligibleDefenders) {
    const context = buildPressActivationContext(defender, carrier);
    if (canActivatePress(context)) {
      transition(defender, "PRESS");
    }
  }
}
```

Không phải tất cả cầu thủ đều cần chạy về phía receiver. Hệ thống phải phân vai: một người áp sát; một hoặc nhiều người giữ contain; một người bảo vệ đường chuyền nguy hiểm; những người còn lại dịch chuyển theo defensive block. Điều này khớp với quan sát của mày rằng containment có phối hợp 75%, trong khi episode press chỉ 40%.

## 2. Phân biệt pressing thật với đứng gần

Giữ ngưỡng 5m như một điều kiện không gian, nhưng bỏ việc dùng nó làm định nghĩa duy nhất của press episode.

Một cầu thủ ở cách carrier 4m chưa chắc đang pressing. Ngược lại, một cầu thủ cách 6m có thể đang gây áp lực bằng cách chặn hướng thoát hoặc ép carrier về phía biên.

Tao đề xuất định nghĩa pressing bằng ba thành phần: Intent (hậu vệ đã được giao nhiệm vụ gây áp lực); Engagement (hậu vệ thực sự tương tác với carrier bằng vị trí, hướng di chuyển hoặc hành động phòng ngự); Persistence (hành vi tồn tại đủ lâu để không bị tính nhầm do hai cầu thủ tình cờ đi ngang nhau).

### 2.1. Định nghĩa episode đo được

Một PRESS_EPISODE bắt đầu khi có đủ các điều kiện: hậu vệ có intent PRESS; carrier đã được xác lập; có engagement (khoảng cách, closing velocity, góc chặn hoặc tác động lên hướng di chuyển của carrier đạt ngưỡng); điều kiện engagement tồn tại tối thiểu một khoảng thời gian liên tục.

Một bộ ngưỡng khởi tạo để A/B:

| Điều kiện | Ngưỡng đề xuất |
|---|---|
| Khoảng cách gần | ≤5m |
| Khoảng cách mở rộng | ≤8m nếu có hướng chặn rõ |
| Thời gian duy trì | ≥0,3s |
| Closing velocity để xác nhận committed | ≥1m/s |
| Khoảng cách để xác nhận close engagement | ≤1,5m |
| Mất engagement trước khi kết thúc episode | >0,5s |

Đây là ngưỡng engineering để thử nghiệm, chưa phải ground truth. Phải hiệu chỉnh bằng video tracking thật.

Không yêu cầu closing velocity dương để xác nhận một press episode. Vì 41% episode thật có vận tốc đóng âm. Một presser có thể vừa lùi vừa gây áp lực bằng cách giữ khoảng cách và khóa hướng tiến bóng.

### 2.2. Phân loại hành vi trong episode

Đừng gộp tất cả vào PRESSING. Chia thành:

```typescript
type PressBehavior =
  | "PRE_POSITION"
  | "CLOSE_DOWN"
  | "JOCKEY"
  | "BLOCK_LANE"
  | "CONTAIN"
  | "CHALLENGE"
  | "RECOVER";
```

| Hành vi | Điều kiện quan sát |
|---|---|
| PRE_POSITION | Di chuyển tới vị trí có lợi trước khi carrier nhận bóng |
| CLOSE_DOWN | Giảm khoảng cách nhanh, có hướng tiếp cận carrier |
| JOCKEY | Giữ khoảng cách, điều chỉnh hướng và lùi/di chuyển ngang theo carrier |
| BLOCK_LANE | Vị trí thân và quỹ đạo di chuyển ưu tiên khóa hướng chuyền/đột phá |
| CONTAIN | Giữ vị trí goal-side trong khoảng cách kiểm soát, không lao vào |
| CHALLENGE | Tackle, poke, shoulder challenge hoặc hành động tranh chấp |
| RECOVER | Đã bị vượt qua hoặc mất vị trí, đang trở lại cấu trúc |

### 2.3. Episode phải có vòng đời

```typescript
interface PressEpisode {
  id: string;
  presserId: string;
  carrierId: string;
  startedAt: number;
  endedAt?: number;
  startDistance: number;
  minDistance: number;
  maxDistance: number;
  closingVelocitySamples: number[];
  behaviorTimeline: PressBehavior[];
  outcome:
    | "FORCED_PASS"
    | "FORCED_BACKWARD"
    | "LOOSE_BALL"
    | "REGAIN"
    | "BEATEN"
    | "CARRIER_RETAINED"
    | "ABANDONED";
}
```

Kết thúc episode khi: carrier mất quyền kiểm soát và bóng chuyển sang LOOSE; carrier chuyền bóng và presser chuyển nhiệm vụ; presser bị vượt qua, không còn khả năng gây tác động; presser chủ động bỏ press để recover/cover; engagement mất liên tục quá thời gian grace period.

Một lần tackle hụt không nhất thiết kết thúc episode. Một lần carrier chuyền bóng cũng không nhất thiết kết thúc cả hệ thống pressing: nó có thể kết thúc episode của presser hiện tại và mở episode mới ở receiver tiếp theo.

### 2.4. Tách episode và spell

Đây là điểm quan trọng khi so sánh 141 press episode với 105 containment spell. Press episode: một hậu vệ có hành vi engagement với một carrier. Containment spell: một hậu vệ giữ trạng thái contain trong một khoảng thời gian liên tục. Pressing phase: hoạt động gây áp lực của cả nhóm/phía đội trong một pha bóng. Một pressing phase có thể gồm nhiều press episode và containment spell. Không nên so sánh trực tiếp số lượng của ba loại này.

Với dữ liệu thật, nên đo thêm: time_to_first_engagement_after_reception; presser_distance_at_reception; press_episode_duration; press_to_contain_transition_count; contain_to_press_transition_count; pressing_phase_team_participation; pressing_phase_success; carrier_progress_under_pressure.

Đặc biệt, giữ metric pressDist share nhưng đổi cách diễn giải: đây là mức độ hậu vệ di chuyển trong vùng 25m quanh carrier, không phải tỷ lệ pressing thành công. Engine 38% so với thật 14,8% cho thấy xu hướng bị hút vào bóng, chứ không tự nó chứng minh rằng mọi movement trong vùng đó đều sai.

## 3. Contain là state riêng, không phải press có closing velocity bằng 0

Khuyến nghị: State riêng. Contain phải là state riêng trong defensive state machine. Lý do: PRESS và CONTAIN có mục tiêu khác nhau. Press: tạo tác động trực tiếp lên người giữ bóng. Contain: giới hạn lựa chọn và hướng di chuyển của người giữ bóng, giữ khoảng cách an toàn, chờ thời điểm hoặc hỗ trợ. Một hậu vệ đang contain có thể di chuyển rất nhiều. Anh ta có thể lùi, trượt ngang, xoay hướng và điều chỉnh vị trí liên tục. Vì vậy, closingVelocity ≈ 0 chỉ là một đặc điểm có thể xuất hiện trong contain, không phải định nghĩa.

### 3.1. State machine đề xuất

Các state: HOLD_SHAPE, PRE_POSITION, PRESS, CONTAIN, CHALLENGE, RECOVER. Các chuyển đổi chính: Pass predicted → PRE_POSITION; Carrier established + activation gate → PRESS; Carrier established + contain gate → CONTAIN; Threat enters control area → PRESS; Press trigger satisfied → PRESS; Close-down aborted / jockey required → CONTAIN; Challenge opportunity → CHALLENGE; Duel failed, engagement maintained → CONTAIN; Carrier retains ball, distance restored → CONTAIN; Defender beaten / bypassed → RECOVER; Defensive position restored → HOLD_SHAPE; Threat removed / Possession lost / phase ended → HOLD_SHAPE.

### 3.2. Định nghĩa điều kiện contain

Contain candidate khi: carrier được xác lập và có khả năng tiến bóng; defender ở phía khung thành so với carrier (goal-side); khoảng cách nằm trong band kiểm soát, ví dụ 5–15m; defender không có cơ hội press an toàn hoặc quyết định không lao vào; defender có thể duy trì hướng thân để bảo vệ đường tiến bóng nguy hiểm.

```typescript
function canContain(ctx: DefensiveContext): boolean {
  return (
    ctx.carrierThreat > THREAT_MIN &&
    ctx.isGoalSide &&
    ctx.distanceToCarrier >= 5 &&
    ctx.distanceToCarrier <= 15 &&
    ctx.pressRisk > SAFE_PRESS_RISK
  );
}
```

Lưu ý: 5–15m là band quan sát trong dữ liệu của mày, không phải khoảng cách cố định cho mọi vị trí. Nếu carrier đang quay lưng, ở sát biên hoặc bị đồng đội khóa hướng, band tối ưu có thể khác. Phải giữ các biến khoảng cách và góc trong log để tune.

### 3.3. Chuyển từ CONTAIN sang PRESS

Chỉ chuyển khi có cơ hội áp sát thực sự, không phải chỉ vì carrier gần hơn. Các trigger:

| Trigger | Điều kiện |
|---|---|
| Heavy touch | Bóng rời khỏi vùng kiểm soát của carrier đủ xa để hậu vệ có thể tới trước |
| Bad body orientation | Carrier quay lưng hoặc không thể tiến bóng trực tiếp |
| Slow/stop | Carrier giảm tốc hoặc gần như đứng yên trong khi hậu vệ có góc tiếp cận tốt |
| Ball exposed | Bóng ở vị trí có thể chạm trước carrier |
| Support locked | Đồng đội đã khóa các đường thoát chính, giảm rủi ro khi lao vào |
| Sideline trap | Carrier bị ép gần biên và hướng thoát bị giới hạn |

Ví dụ gate:

```typescript
const pressOpportunity =
  heavyTouch ||
  exposedBall ||
  (carrierFacingAway && approachAngleGood) ||
  (carrierSpeed < 0.8 && approachAngleGood) ||
  (sidelineTrap && escapeLanesBlocked);

if (
  pressOpportunity &&
  expectedArrivalTime < MAX_SAFE_ARRIVAL_TIME &&
  shapeRisk < MAX_SHAPE_RISK
) {
  transition(defender, "PRESS");
}
```

0.8m/s, MAX_SAFE_ARRIVAL_TIME và các ngưỡng tương tự phải là tham số tuning, không phải luật cố định của bóng đá.

### 3.4. Chuyển từ PRESS về CONTAIN — jockey

Đây là phần engine của mày đang thiếu. Khi presser tiến gần carrier, hệ thống không được mặc định chuyển sang sprint và tiếp tục đóng khoảng cách. Cần một vùng quyết định: nếu hậu vệ có thể đoạt bóng hoặc chạm bóng trước: CHALLENGE; nếu chưa thể đoạt bóng, nhưng có thể duy trì góc phòng ngự: JOCKEY/CONTAIN; nếu carrier đã vượt qua: RECOVER.

Điều kiện về contain:

```typescript
const shouldJockey =
  ctx.distanceToCarrier < 4.5 &&
  !ctx.safeChallengeAvailable &&
  ctx.carrierCanChangeDirection &&
  ctx.defenderCanMaintainGoalSide;
```

Hành vi jockey: giảm tốc hoặc chuyển từ sprint sang controlled movement; giữ khoảng cách tương đối thay vì tiếp tục lao thẳng; điều chỉnh vị trí ngang theo hướng carrier; giữ thân giữa carrier và đường tiến bóng nguy hiểm; chỉ tăng tốc khi carrier đẩy bóng xa, đổi hướng bất lợi hoặc xuất hiện cơ hội challenge.

Không phải cứ vận tốc đóng âm là jockey. Cần có intent=JOCKEY và các điều kiện tương tác tương ứng.

### 3.5. Phối hợp contain toàn đội

Tao đề xuất mỗi pressing phase có một DefensivePressureGroup:

```typescript
interface DefensivePressureGroup {
  carrierId: string;
  primaryPresserId?: string;
  containmentDefenders: string[];
  coverDefenders: string[];
  laneBlockers: string[];
  lastUpdatedAt: number;
}
```

Một nhóm không cần đủ cover phía sau mới được tạo. Vai trò phụ thuộc tình huống. Có thể: primary presser áp sát; hai contain defenders giữ hai hướng thoát; một lane blocker khóa đường chuyền vào trung lộ; các hậu vệ còn lại giữ block. Điều này cho phép engine tái hiện cả solo press lẫn coordinated press mà không ép tất cả cầu thủ cùng chạy về phía bóng.

## 4. Loose ball: bóng có thể mất quyền kiểm soát mà chưa thuộc về đội nào

Đây là một thiếu sót cấp kiến trúc, không chỉ là thiếu một event. Nếu engine của mày quy định mọi đổi quyền phải đi qua PASS, TACKLE, SHOT, thì engine đang mô phỏng quyền sở hữu bóng, chứ chưa mô phỏng đầy đủ trạng thái vật lý và tranh chấp bóng. Trong bóng đá, cần tách: ai đang kiểm soát bóng? Bóng đang ở trạng thái vật lý nào? Ai đang có khả năng tiếp cận bóng trước? Ai sẽ kiểm soát bóng sau tình huống tranh chấp?

### 4.1. Ball possession phải tách khỏi ball state

Đề xuất:

```typescript
type BallControlState =
  | "CONTROLLED"
  | "RELEASING"
  | "CONTESTED"
  | "LOOSE"
  | "DEAD";

type BallInteraction =
  | "PASS"
  | "SHOT"
  | "TOUCH"
  | "DEFLECTION"
  | "TACKLE"
  | "BLOCK"
  | "INTERCEPTION"
  | "MISCONTROL"
  | "CLEARANCE"
  | "HEADER"
  | "DUEL";
```

```typescript
interface BallRuntimeState {
  controlState: BallControlState;
  controlledBy?: string;
  lastTouchBy?: string;
  lastTouchTeam?: string;
  position: Vec2;
  velocity: Vec2;
  acceleration: Vec2;
  height: number;
  verticalVelocity: number;
  lastInteraction?: BallInteraction;
  looseSince?: number;
  contestedBy: string[];
  predictedLandingPosition?: Vec2;
  predictedLandingTime?: number;
}
```

lastTouchBy không được đồng nghĩa với controlledBy. Ví dụ: trung vệ chặn cú sút: lastTouchBy = defender, bóng vẫn LOOSE. Tiền đạo chạm bóng nhưng bóng bật ra: lastTouchBy = attacker, bóng vẫn LOOSE. Thủ môn đẩy bóng: lastTouchBy = goalkeeper, bóng vẫn LOOSE. Cầu thủ khống chế thành công: mới chuyển sang CONTROLLED.

### 4.2. Những tình huống tạo loose ball

| Tình huống | Kết quả |
|---|---|
| Tackle chạm bóng nhưng không giữ được | LOOSE |
| Interception chỉ làm bóng đổi hướng | LOOSE |
| Shot bị block | LOOSE |
| Goalkeeper parry | LOOSE |
| First touch lỗi | LOOSE |
| Header tranh chấp không rõ người thắng | LOOSE |
| Clearance bị chạm hoặc cản | LOOSE |
| 50/50 challenge | LOOSE |
| Pass bị deflection | LOOSE |
| Carrier va chạm và bóng bật khỏi chân | LOOSE |

Không phải mọi tình huống trên đều tạo bóng loose. Nếu một cầu thủ chạm bóng và kiểm soát được ngay thì chuyển thẳng sang CONTROLLED. Quyết định phụ thuộc chất lượng touch và trạng thái vật lý sau touch.

### 4.3. Ai được quyền nhặt bóng?

Không dùng luật người gần nhất thắng. Người gần nhất có thể: quay lưng với bóng; đang chạy sai hướng; bị đối phương chắn đường; đang tăng tốc theo hướng khác; không thể đổi hướng kịp. Cũng không nên dùng hướng mặt làm tiêu chí duy nhất. Tốc độ, quán tính, đường tiếp cận và áp lực đối thủ đều quan trọng. Tao đề xuất Loose Ball Contest Resolver: mỗi cầu thủ có một điểm khả năng tiếp cận bóng, sau đó giải quyết tranh chấp bằng thời gian đến bóng và khả năng kiểm soát.

### 4.4. Tính thời gian đến bóng

Với mỗi cầu thủ trong vùng ứng viên:

```typescript
interface LooseBallCandidate {
  playerId: string;
  distance: number;
  approachAngle: number;
  facingAlignment: number;
  currentSpeed: number;
  requiredAcceleration: number;
  interceptionTime: number;
  controlQuality: number;
  opponentPressure: number;
  pathObstruction: number;
}
```

Tính interceptionTime dựa trên: vận tốc hiện tại; khả năng tăng tốc; hướng di chuyển; khoảng cách và hướng tới điểm tiếp xúc; chướng ngại hoặc cầu thủ chắn đường. Không nên dùng công thức distance / maxSpeed, vì nó bỏ qua quán tính và thời gian tăng tốc. Với bóng đang bay, mỗi cầu thủ phải tính thời gian tiếp cận điểm bóng có thể chơi được, chứ không phải chỉ điểm bóng rơi. Một cầu thủ có thể đánh đầu trước khi bóng chạm đất.

### 4.5. Phân thắng thua bằng khả năng kiểm soát

Tao đề xuất quy trình hai tầng:

- Tầng A — Ai đến được bóng? arrivalScore = f(interceptionTime, approachAngle, accelerationCapability, pathObstruction).
- Tầng B — Ai kiểm soát được bóng? controlScore = f(arrivalScore, firstTouchAbility, bodyOrientation, ballSpeed, ballHeight, opponentPressure, balance).

Có thể có các kết quả: một cầu thủ đến sớm và kiểm soát tốt: CONTROLLED; hai cầu thủ đến gần như đồng thời: CONTESTED; một cầu thủ chạm được bóng nhưng không khống chế: LOOSE; bóng bật ra khỏi vùng tranh chấp: tiếp tục LOOSE; không ai có khả năng tới bóng trong thời gian hợp lý: bóng tiếp tục lăn hoặc bay tự do.

Đặc biệt, khi hai đội có khả năng tiếp cận gần tương đương, không được tự động trao bóng cho cầu thủ có score cao hơn một chút. Phải mở một pha tranh chấp 50/50.

### 4.6. 50/50 contest

```typescript
interface LooseBallContest {
  ballId: string;
  candidateA: string;
  candidateB: string;
  estimatedArrivalA: number;
  estimatedArrivalB: number;
  contactPoint: Vec2;
  contestType:
    | "GROUND_DUEL"
    | "AERIAL_DUEL"
    | "SLIDING_DUEL"
    | "BOUNCE_RACE";
  balanceA: number;
  balanceB: number;
  outcome?:
    | "A_CONTROLS"
    | "B_CONTROLS"
    | "DEFLECTION"
    | "BOTH_MISS"
    | "BALL_REMAINS_LOOSE";
}
```

Kết quả không chỉ có thắng hoặc thua: A thắng và giữ được bóng; B thắng và giữ được bóng; A chạm trước nhưng bóng bật ra; B chạm trước nhưng bóng bật ra; cả hai cùng chạm, bóng bật sang vị trí khác; cả hai đều không chạm được bóng. Điều này tạo ra những tình huống bóng hai, bóng bật ra và tranh chấp tiếp theo.

### 4.7. Đội pressing nhặt bóng như thế nào?

Đây là điểm kết nối pressing với loose ball. Khi bóng chuyển sang LOOSE, không nên gọi ngay CHANGE_POSSESSION. Thay vào đó: kết thúc hoặc cập nhật press episode hiện tại; phát BALL_BECAME_LOOSE; xác định vùng bóng có thể tiếp cận; mỗi đội đánh giá cầu thủ có thể tranh chấp; cầu thủ gần và có lợi thế tiếp cận nhận intent ATTACK_LOOSE_BALL; các cầu thủ khác nhận intent hỗ trợ hoặc bảo vệ vị trí; resolver quyết định ai chạm và ai kiểm soát.

```typescript
onBallBecameLoose(ball) {
  const candidates = findReachablePlayers(ball);
  const teamA = rankCandidates(candidates, "TEAM_A");
  const teamB = rankCandidates(candidates, "TEAM_B");
  assignLooseBallIntents(teamA, teamB);
  if (isContested(teamA[0], teamB[0])) {
    createLooseBallContest(teamA[0], teamB[0]);
  }
}
```

Một tình huống quan trọng: nếu hậu vệ A pressing, ép carrier đối phương chuyền vội, bóng bị chặn và đồng đội B nhặt được, kết quả phải ghi nhận: A: FORCED_PASS hoặc FORCED_LOOSE_BALL; B: LOOSE_BALL_RECOVERY; đội: PRESSING_PHASE_SUCCESS. Không ghi nhận A tackle thành công nếu A không thực hiện hoặc không thắng tackle. Điều này phản ánh đúng quan sát của mày: gần một nửa số regain đến từ nhặt bóng lỏng, không phải tackle/interception trực tiếp.

## 5. Kết nối toàn bộ thành một chuỗi tương tác

Đây là kiến trúc tao muốn engine hướng tới: Opponent prepares pass → Defenders read pass trajectory → Press Preparation (predicted receiver and threat) → Pre-position to press / Pre-position to contain / Hold defensive shape → Carrier established → Activation opportunity → PRESS / CONTAIN / JOCKEY → Challenge outcome → Carrier action (pass/dribble) → CONTROLLED hoặc LOOSE BALL → Loose Ball Contest Resolver → CONTROLLED / DEAD / RECOVER; các nhánh: press opportunity → press; control space → contain; no threat → hold shape; safe close-down → press; no safe close-down → contain; heavy touch / exposed ball → press; ball won cleanly → CONTROLLED; deflection / failed touch → LOOSE; beaten → RECOVER; carrier retains → contain; clean control → CONTROLLED; deflection / no control → LOOSE; dead ball → DEAD.

Đừng triển khai pressing, contain và loose ball thành ba hệ thống độc lập. Chúng phải chia sẻ cùng một hệ thống: event bus; player intent lifecycle; ball runtime state; player movement/acceleration; tactical context; episode and outcome recorder.

## 6. Bộ benchmark vòng 3 cần thêm

Các số liệu mày đang có đã đủ để xác định hướng sửa, nhưng chưa đủ để kết luận module nào đã sửa đúng. Tao muốn thêm các metric sau vào A/B:

| Metric | Engine hiện tại | Mục tiêu đánh giá |
|---|---|---|
| Press distance share | 38% | Tiến gần 14,8% thật |
| Press events / 10m | 17,8 | So với 16,0 thật |
| Episodes / defender / match | 143,3 | So với 180,9 thật |
| Episode bắt đầu trong 0,5s sau receipt | Chưa rõ | So với 87% thật |
| Containment spells | 0 | So với 105 spell / 10 phút |
| Coordinated containment | Không có | So với 75% thật |
| Press episodes có closing velocity âm | Chưa có jockey | So với 41% thật |
| Committed episodes | Chưa phân loại | So với 59,6% thật |
| Loose-ball possession endings | 0 | So với 39% thật |
| Loose-ball recovery | Chưa có | Phân theo solo/coordinated |

Có một lưu ý quan trọng: dữ liệu thật của mày là 10 phút hiệp 1 trong một trận đại học/amateur. Không nên biến những tỷ lệ đó thành hằng số toàn cầu cho mọi trình độ, mọi đội hình, mọi trạng thái trận đấu.

Các metric bổ sung để tránh tối ưu sai: press_distance_at_reception; press_arrival_time_error; press_episode_false_positive_rate; contain_duration; contain_distance_to_carrier; jockey_direction_alignment; press_to_contain_transition_latency; loose_ball_duration; loose_ball_touch_count; loose_ball_recovery_team; loose_ball_recovery_method; loose_ball_contest_win_rate; pressing_phase_regain_rate; pressing_phase_forced_pass_rate; pressing_phase_beaten_rate. Đặc biệt phải đo false positive: số lần engine ghi nhận press episode nhưng thực chất hậu vệ chỉ đứng gần carrier hoặc đang giữ marking. Nếu chỉ cố tăng episode count, engine có thể đạt 180 episode/trận nhưng vẫn không giống bóng đá thật.

## 7. Thứ tự triển khai tao đề xuất

Không nên bắt đầu bằng việc chỉnh khoảng cách pressing. Sửa theo dependency:

| Ưu tiên | Module | Kết quả cần đạt |
|---|---|---|
| P0 | Ball Control State | Phân biệt controlled, loose, contested, dead |
| P1 | Loose Ball Resolver | Tranh chấp và nhặt bóng hai |
| P2 | Press Preparation | Đọc pass trước khi receiver nhận bóng |
| P3 | Press Activation Gate | Phân biệt pre-position với press thực sự |
| P4 | Containment State | Giữ khoảng cách, goal-side, phối hợp đội hình |
| P5 | Jockey Controller | Lùi/ngang theo carrier, không tự động sprint vào |
| P6 | Pressing Phase Coordinator | Phân vai presser, contain, lane blocker, cover |
| P7 | Episode Recorder | Ghi episode, spell, outcome và chuyển state |
| P8 | Benchmark Replay | So sánh engine với cùng metric từ tracking thật |

Tao muốn giữ nguyên các tính năng hiện tại. Đây là việc bổ sung lớp tương tác và phân biệt state rõ hơn, không phải thay thế hệ thống press hiện có bằng một hệ thống đơn giản hơn.

## Kết luận kiến trúc vòng 3

- Pressing có Preparation trước receipt và Activation sau receipt.
- Press episode không đồng nghĩa với khoảng cách dưới 5m.
- Contain là một state riêng có movement controller riêng.
- Jockey là một hành vi có chủ đích, không phải hậu quả ngẫu nhiên của closing velocity âm.
- Loose ball là trạng thái vật lý độc lập với quyền sở hữu bóng.
- Regain có thể xảy ra nhờ đồng đội nhặt bóng hai, không nhất thiết presser trực tiếp đoạt bóng.

Bước tiếp theo hợp lý là hợp nhất các quyết định vòng 2 và vòng 3 thành một bản Interaction Engine Technical Specification, trong đó có schema TypeScript, state transition contracts, event contracts, metric definitions và test cases cho từng module.

(Hết toàn văn câu trả lời.)
