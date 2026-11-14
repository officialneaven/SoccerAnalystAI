# Vòng 1 — 4 quyết định kiến trúc + interaction conflict resolution (Q&A nguyên văn)

- Hỏi ngày 2026-11-08 ~08:11–08:22 +07. Tài khoản ChatGPT: Tran Anh Tu, gói Free.
- Đoạn chat cũ "Viết giả lập bóng đá 2D" (chatgpt.com/c/6aeee7c5-1050-83ec-8708-c6d07ce35ba5) đã đầy cửa sổ ngữ cảnh, nút Gửi bị khóa ("Đã đạt giới hạn tin nhắn") nên không gửi được trong đoạn cũ. Trình duyệt đã bấm "Trò chuyện mới" theo đề xuất của ChatGPT, mở chat mới "Viết giả lập bóng đá 2D (1)" kèm tóm tắt tự động — https://chatgpt.com/c/6aefcc6b-33ec-83ec-abbf-f916ccc832b8 — rồi dán nguyên văn câu hỏi (không tải file, không dùng JSFiddle). ChatGPT trả lời xong trong 56 giây.
- Trạng thái: đây là giả thuyết PROVISIONAL — chưa kiểm chứng bằng code/số đo thì không đưa vào engine. Ý nào kiểm chứng được sẽ đưa vào bảng mapping, ý chưa kiểm chứng vào mục chờ kiểm chứng.

---

## CÂU HỎI (nguyên văn đã gửi)

Tiếp tục đào sâu. Tao đưa số đo thật của engine hiện tại, mày chốt giúp 2 việc.

ENGINE HIỆN TẠI (TypeScript, vòng lặp 30Hz, decide mỗi 90 tick = 3s, snapshot 1/s; trận MU 4-2-3-1 vs Arsenal 4-2-3-1; A/B 3 seed, 5400s/trận): 12 cổng đạt / 5 trượt.
- Việt vị 14,33/trận vs cổng ≤4,5. Phân loại cờ: RETREAT_SLOW 19 + LINE_DROP 18 (37/43 cờ). Chẩn đoán đo được: cờ nổ ở LÚC KICK, khi receiver đã đứng ngoài vạch ~10m và đang chạy lùi về; kẹp flight/backstop không sửa được vì lỗi ở phía người chuyền — passer vẫn chọn receiver đang ngoài vạch. Hướng sửa đã xếp hàng: passer-side filter (L6).
- Ném biên 59/trận vs cổng [4,12]. Nguyên nhân đo được: cơ chế §3 đẩy trung vệ lên +4,46m khi build-up → mất bóng là hở → phá bóng ra biên nhiều (clearance 37,7→53,7).
- Cứu thua 63,3% vs band [63,8%, 73,8%] — trượt sát biên 0,5pp, nghi hiệu ứng mix (số sút giảm thì sút còn lại chất lượng cao hơn), chưa kết luận là lỗi cơ chế.
- Lead trung bình 6,31m vs cổng ≤6,15m. Sprint-run đúng dự báo (10,64→9,75m) nhưng jog-run TĂNG 4,32→5,11m do reselection (chọn lại target khi flight đổi) — nguyên nhân tăng jog-mean chưa xác lập, cần phân rã theo độ dài đường chuyền.
- Đứng yên 28,8% (thật 7,5%, trước đây 44,4% — đã cải nhưng vẫn xa). NOT_REACHED 10,0/trận đúng biên cổng ≤10.
- Đo từ video thật (SoccerTrack GSR, 10 phút hiệp 1): pressing thật là pre-positioning — presser ĐÃ đứng trong 5m ngay lúc receiver nhận bóng (122/141 episode mở trong 0,5s sau receipt); pressDist share thật 14,8% vs engine 38%; contain spell 105 vs episode 141 (engine không có tư thế contain); 41% episode thật có vận tốc đóng ÂM (jockey/lùi theo carrier, không lao vào).
- Hàng đợi: L8 accel ramp đang implement; L6 offside passer-side filter; L7 pressing gate; L9 Inspire (đồng đội phản ứng theo playstyle của carrier); L10 game-state machine 2 lớp.

CÂU HỎI 1 — 4 quyết định kiến trúc cần chốt trước khi code trong blueprint của mày: với engine và số đo trên, mày chốt từng quyết định thế nào, chọn phương án nào và VÌ SAO (gắn với cổng trượt cụ thể nào)? Quyết định nào nếu chốt sai sẽ phá cổng nào trong A/B trên?

CÂU HỎI 2 — Interaction conflict resolution: khi 2 cầu thủ cùng muốn 1 thứ (2 đồng đội cùng chạy vào 1 lane / 2 người cùng lao tới 1 bóng lỏng / passer và receiver 'tranh' quyền quyết định điểm đến), ai thắng và theo cơ chế nào — deterministic theo luật cứng, hay utility score, hay priority queue? Cho ví dụ cụ thể áp vào 2 ca đo được của tao: (a) receiver ngoài vạch lúc kick — ai phải 'thắng' trong xung đột giữa 'passer muốn chuyền' vs 'receiver phải né việt vị'? (b) 2 đồng đội cùng chạy vào 1 lane — cơ chế nào khiến 1 người nhường mà không đứng chôn chân? Trả lời chi tiết, đừng chung chung.

---

## TRẢ LỜI (nguyên văn)

Tôi sẽ chốt theo hướng engine mô phỏng bóng đá có tính nhân quả, deterministic ở cấp độ quyết định, nhưng không cứng nhắc trong hành vi.

Dữ liệu bạn đưa có một điểm rất quan trọng: hiện tại không phải engine thiếu thêm hành động. Engine đã có nhiều hành động, nhưng một số hành động đang được quyết định sai thời điểm, sai chủ thể hoặc không có cơ chế phân quyền giữa các cầu thủ.

Ví dụ:

Việt vị: lỗi nằm ở quyết định của passer tại thời điểm kick, không phải quỹ đạo bóng.

Ném biên: lỗi nằm ở cấu trúc đội hình trước khi mất bóng, không phải riêng hành vi clearance.

Pressing: engine đang mô hình hóa pressing như hành động đuổi bóng, trong khi dữ liệu thật cho thấy phần lớn là chiếm vị trí trước khi receiver nhận bóng.

Jog-run: vấn đề có thể nằm ở cơ chế tái chọn mục tiêu, không phải khả năng tăng tốc.

Tôi sẽ chốt bốn quyết định kiến trúc trước khi triển khai các layer L6–L10.

### Phần 1 — Chốt 4 quyết định kiến trúc

#### Quyết định 1: Multi-rate simulation — Không dùng một chu kỳ quyết định cho tất cả hành vi

CHỐT: Hybrid multi-rate + event-driven

Vấn đề hiện tại

Thông số hiện tại:

Simulation: 30Hz.
Decide: mỗi 90 tick = 3 giây.
Snapshot: 1 lần/giây.

Ba giây là khoảng thời gian quá dài để mọi quyết định chiến thuật cùng chờ một chu kỳ.

Một tình huống bóng đá có thể diễn ra như sau:

T+0.0s — Passer bắt đầu chuẩn bị chuyền
T+0.2s — Receiver bắt đầu chạy
T+0.5s — Đối phương điều chỉnh vị trí
T+0.8s — Bóng được chuyền
T+1.1s — Receiver thay đổi hướng chạy
T+1.5s — Hậu vệ áp sát
T+2.0s — Receiver chạm bóng

Nếu toàn bộ decision chỉ chạy mỗi 3 giây, các quyết định trung gian có nguy cơ dựa trên trạng thái lỗi thời.

Đặc biệt, việc receiver thay đổi vị trí trong thời gian bóng bay có thể làm các hệ thống khác chọn lại target, dẫn đến tăng jog-run mean như số đo 4,32 → 5,11m.

Kiến trúc tôi chọn

Không tăng tần suất tất cả module một cách vô điều kiện. Chia thành bốn cấp:

Physics / Movement — 30Hz — Vận tốc, gia tốc, vị trí, va chạm
Tactical response — 5–10Hz — Chạy chỗ, marking, pressing, cover
Strategic decision — 0,33Hz — Kế hoạch, cấu trúc, phân bổ vai trò
Event-triggered — Ngay khi sự kiện xảy ra — Kick, reception, turnover, tackle, offside, loose ball

Lưu ý: 0,33Hz tương ứng chu kỳ 3 giây hiện tại. Tôi không đề xuất xóa chu kỳ này; tôi giữ nó cho quyết định cấp chiến lược.

Cơ chế bắt buộc

Mỗi hành động có hai trạng thái:

INTENT: ý định đã được quyết định.
EXECUTION: hành động đang được thực hiện.

Ví dụ:
```ts
interface PlayerIntent {
  type: "RUN" | "PRESS" | "COVER" | "RECEIVE";
  target: Vector2;
  createdAt: number;
  validUntil: number;
  priority: number;
  lockPolicy: "LOCKED" | "RESELECT_ON_EVENT" | "CONTINUOUS";
}
```

Không được mặc định mọi intent đều được tái chọn target mỗi tick hoặc mỗi lần có snapshot.

Đối với sprint-run và jog-run, phải log: Target ban đầu. Target cuối cùng. Số lần reselect. Lý do reselect. Quãng đường thực đi. Quãng đường mục tiêu thay đổi. Thời gian giữ intent.

Liên hệ với các cổng:

Offside ≤4,5 — Decision lỗi thời có thể chọn receiver không hợp lệ
Lead ≤6,15m — Target reselection làm hành vi chạy không ổn định
Đứng yên ≤7,5% — Chu kỳ quyết định quá chậm khiến cầu thủ không phản ứng
Pressing — Không thể pre-position đúng thời điểm reception
Ném biên — Chuyển trạng thái chậm khiến đội hình không kịp tổ chức lại

Tôi đặc biệt không muốn sửa jog-run bằng cách giảm tốc độ chạy. Phải phân rã lỗi target reselection trước, vì sửa tốc độ có thể làm sai luôn sprint-run vốn đã đúng dự báo.

#### Quyết định 2: Authority architecture — Ai có quyền quyết định một hành động?

CHỐT: Intent ownership + legality gate + execution arbitration

Đây là quyết định quan trọng nhất đối với lỗi việt vị.

Một cầu thủ không được có quyền tự quyết định tất cả những thứ liên quan đến mình. Nhưng cũng không thể để một bộ điều khiển tập trung quyết định toàn bộ hành vi của 22 cầu thủ.

Tôi chọn kiến trúc phân quyền:

Team Tactical Coordinator — Cấu trúc đội, phân bổ vai trò, chiến thuật
Player Agent — Ý định cá nhân và lựa chọn hành động
Action Owner — Quyền phát lệnh cho hành động của chính mình
Rule / Legality Gate — Cho phép hoặc từ chối hành động theo luật
Interaction Resolver — Giải quyết xung đột giữa các hành động hợp lệ
Physics / Execution — Thực thi hành động đã được chấp thuận

Điểm cần phân biệt: Intent ownership không đồng nghĩa với quyền quyết định kết quả. Passer sở hữu quyết định chuyền bóng. Receiver sở hữu chuyển động nhận bóng. Nhưng cả hai phải tuân thủ luật và ràng buộc tương tác.

Áp dụng vào lỗi việt vị

Bạn đã xác định rất rõ: Cờ nổ ở lúc kick. Receiver đã đứng ngoài vạch khoảng 10m. Receiver đang chạy lùi về. 37/43 cờ thuộc RETREAT_SLOW + LINE_DROP. Kẹp flight/backstop không giải quyết được vì passer vẫn chọn receiver đang ngoài vạch.

Tôi chốt: Passer-side filter là cổng kiểm tra bắt buộc trước khi kick được commit.

Quy trình: Passer sinh candidate pass. Receiver được dự báo vị trí tại thời điểm bóng rời chân. Offside evaluator kiểm tra receiver theo vị trí bóng, vị trí các hậu vệ đối phương và vị trí của receiver. Nếu receiver ở vị trí việt vị và tham gia vào tình huống theo luật, candidate đó bị loại. Passer phải chọn candidate khác hoặc giữ bóng. Nếu không có candidate hợp lệ, passer có thể chuyền về, chuyền ngang, giữ bóng hoặc thực hiện hành động khác. Khi kick được commit, luật việt vị được kiểm tra lại bằng trạng thái chính xác tại thời điểm kick.

Pseudo-code:
```ts
function evaluatePassCandidate(passer: Player, receiver: Player, world: WorldState, kickTime: number): PassDecision {
  const predictedReceiver = predictPosition(receiver, kickTime);
  const offside = evaluateOffsideAtKick({
    receiverPosition: predictedReceiver,
    ballPosition: predictBallPositionAtKick(passer, kickTime),
    opponents: world.opponents
  });
  if (offside.isOffside) {
    return { allowed: false, reason: "OFFSIDE_AT_KICK", alternativeRequired: true };
  }
  return { allowed: true, reason: "LEGAL_PASS" };
}
```

Đây là pseudo-code kiến trúc, chưa phải implementation hoàn chỉnh của luật việt vị. Trong implementation phải xử lý đúng thời điểm kick, bóng, cầu thủ đối phương, vị trí hợp lệ trên sân và điều kiện tham gia tình huống.

Quan trọng: Không được để receiver tự chạy lùi nhằm sửa một đường chuyền mà passer đã quyết định sai. Receiver có thể tự điều chỉnh chạy chỗ để thoát việt vị, nhưng quyền quyết định chuyền hợp lệ vẫn thuộc passer.

Nếu chốt sai thì hỏng gì?

Cho receiver tự chịu trách nhiệm né việt vị — Passer tiếp tục chọn target ngoài vạch
Chỉ kiểm tra lúc nhận bóng — Không ngăn được cờ tại thời điểm kick
Chỉ sửa quỹ đạo bóng — Không sửa được lỗi lựa chọn người nhận
Cho Physics quyết định luật — Trộn logic luật với thực thi vật lý
Cho Tactical Coordinator override mọi luật — Có thể phát lệnh chuyền không hợp lệ

Cổng bị đe dọa trực tiếp: Offside ≤4,5/trận

#### Quyết định 3: Interaction Conflict Resolution — Không dùng một thuật toán duy nhất để giải quyết mọi xung đột

CHỐT: Hard constraints + Utility + Reservation + Deterministic arbitration

Tôi sẽ phân tích chi tiết ở Phần 2, nhưng về kiến trúc phải chốt ngay:

Luật bóng đá và các điều kiện bất khả thi: hard constraint.
Hành động hợp lệ có nhiều lựa chọn: utility score.
Tài nguyên không gian hoặc nhiệm vụ có tính độc quyền: reservation / assignment.
Nhiều hành động tranh chấp cùng lúc: deterministic arbitration.

Không chọn một trong ba kiểu deterministic, utility hay priority queue cho toàn bộ engine.

Lý do: chúng giải quyết ba loại vấn đề khác nhau.

Nếu dùng utility thuần, hai cầu thủ có thể cùng chọn một hành động có utility cao nhất.
Nếu dùng luật cứng thuần, cầu thủ sẽ hành xử máy móc, thiếu khả năng thích nghi.
Nếu dùng priority queue thuần, cầu thủ có priority cao có thể chiếm bóng hoặc chiếm lane liên tục dù vị trí thực tế không còn phù hợp.

Kết quả kiến trúc: Một hệ thống phân quyền theo loại tài nguyên, không phải một hàng đợi chung cho toàn bộ hành động.

Cổng bị đe dọa nếu làm sai: Offside. Lead. Đứng yên. NOT_REACHED. Pressing. Ném biên do xung đột vị trí và trách nhiệm khi chuyển trạng thái.

#### Quyết định 4: Team Intelligence — Hybrid centralized coordination + decentralized agents

CHỐT: Centralized assignment, decentralized execution

Đây là quyết định liên quan trực tiếp đến pressing, Inspire, game-state và ném biên.

Tôi không chọn: 22 agent tự quyết định hoàn toàn, không có phối hợp. Một AI trung tâm điều khiển mọi cầu thủ.

Tôi chọn mô hình kết hợp.

Team Coordinator chịu trách nhiệm: Phân bổ trách nhiệm theo tuyến. Xác định pressing trigger. Xác định rest-defense structure. Phân bổ lane và vùng hoạt động. Phân công cầu thủ áp sát, bọc lót và khóa đường chuyền. Thay đổi cấu trúc khi mất bóng hoặc giành lại bóng.

Player Agent chịu trách nhiệm: Chọn đường chạy cụ thể. Điều chỉnh góc tiếp cận. Quyết định thời điểm tăng tốc. Đánh giá khả năng tranh chấp. Thực thi hành động phù hợp với thuộc tính cá nhân. Đề xuất thay đổi nhiệm vụ nếu điều kiện thay đổi.

Áp dụng vào pressing

Dữ liệu thật của bạn:

Presser trong 5m lúc reception — SoccerTrack: 122/141 episode mở trong 0,5s sau receipt — Engine: Chưa mô hình hóa tốt
PressDist share — Thật: 14,8% — Engine: 38%
Contain spell — Thật: 105 — Engine: Chưa có tư thế contain
Vận tốc đóng âm — Thật: 41% episode — Engine: Cần hỗ trợ jockey / lùi

Đây là bằng chứng cho thấy engine không thể chỉ có trạng thái PRESSING = chạy đến người cầm bóng.

Cần ít nhất bốn intent phòng ngự riêng:
```ts
type DefensiveIntent = "PRE_POSITION" | "CONTAIN" | "PRESS" | "JOCKEY";
```

PRE_POSITION: đến vị trí áp sát trước khi receiver nhận bóng.
CONTAIN: giữ cự ly và khóa hướng thoát.
PRESS: chủ động rút ngắn khoảng cách.
JOCKEY: điều chỉnh vị trí theo carrier, có thể lùi hoặc dịch ngang.

Điểm rất quan trọng: pressing không nhất thiết bắt đầu khi đối phương đã nhận bóng. Team Coordinator dự đoán điểm nhận bóng từ đường chuyền và phân công presser trước. Player Agent thực thi việc chiếm vị trí. Nếu 2 cầu thủ cùng được giao pressing một receiver, hệ thống phải phân vai: Một người primary presser. Một người cover / block passing lane. Không để cả hai lao thẳng vào cùng một điểm.

Áp dụng vào lỗi ném biên

Dữ liệu: Trung vệ bị đẩy lên +4,46m khi build-up. Khi mất bóng, rest defense bị hở. Clearance tăng 37,7 → 53,7. Ném biên tăng lên 59/trận.

Tôi không sửa bằng cách giảm clearance một cách cưỡng ép. Tôi bổ sung RestDefense Constraint vào Team Coordinator.

Ví dụ, khi build-up: Trung vệ có thể dâng lên nếu hệ thống kiểm soát bóng và đối thủ không tạo được nguy cơ phản công. Nhưng nếu cả hai trung vệ cùng dâng, hệ thống phải đánh giá lại rest-defense coverage. Khi mất bóng, cầu thủ gần bóng có thể counterpress, nhưng những cầu thủ khác phải bảo vệ các hành lang phản công. Nếu không có đủ người cover, đội phải giảm mức dâng cao trước khi mất bóng. Tức là phải giải quyết nguyên nhân cấu trúc đội hình, không phải ép giảm số lần bóng đi ra biên.

Hai lớp game-state

Tôi cũng chốt L10 theo cấu trúc này:

Match State — Score, time, player advantage, fatigue, tactical risk, match objective
Phase State — Build-up, progression, final third, defensive block, transition, set-piece

Hai lớp này không thay thế nhau.

Ví dụ: Match State: đang dẫn 1-0 phút 85. Phase State: vừa mất bóng ở final third. Kết quả chiến thuật phải được tính từ cả hai: đội có thể counterpress nhưng không nhất thiết dâng toàn bộ đội hình như lúc đang bị dẫn bàn.

Cổng bị đe dọa trực tiếp: Ném biên: rest-defense. Pressing: pre-position và role assignment. Đứng yên: nhiệm vụ và hành vi đồng đội. Lead: target và cấu trúc chạy chỗ. NOT_REACHED: phân công hỗ trợ và lựa chọn mục tiêu.

### Phần 2 — Interaction Conflict Resolution

Đây là phần tôi muốn thiết kế chặt nhất.

#### 2.1. Trước tiên, phân loại xung đột

Không phải tất cả xung đột đều là tranh quyền. Tôi chia thành 5 nhóm:

Legal conflict — Chuyền cho người việt vị — Hard constraint
Spatial conflict — Hai người chạy cùng lane — Reservation + utility
Resource conflict — Hai người cùng tranh bóng — Utility + deterministic arbitration
Role conflict — Hai người cùng pressing — Team assignment
Action conflict — Passer muốn chuyền, receiver đổi hướng — Ownership + transaction

Mỗi nhóm có luật xử lý riêng.

#### 2.2. Ca A — Receiver ngoài vạch lúc kick — Hard legality constraint

Tình huống: Hướng tấn công →. Hậu vệ cuối cùng ở X = 50m. Receiver R ở X = 60m, đang chạy lùi. Passer P ở X = 40m. Bóng chưa được chuyền. Passer muốn chuyền cho R. Receiver đang ngoài vạch 10m và chạy lùi. Nếu passer chuyền ngay, việc receiver chạy lùi không xóa được vị trí việt vị tại thời điểm bóng được chơi bởi đồng đội.

Ai thắng? Rule Gate thắng quyền quyết định legality. Passer thắng quyền sở hữu ý định chuyền. Không có chuyện receiver được quyền phủ quyết hành động của passer chỉ vì receiver đang chạy lùi.

Quy trình:
PASSER → Select receiver R → PASS CANDIDATE → OFFSIDE LEGALITY GATE → OFFSIDE: REJECT CANDIDATE / ONSIDE: ALLOW KICK COMMIT

Sau khi candidate bị reject: Passer vẫn giữ quyền sở hữu bóng. Passer có thể chọn người khác. Passer có thể chờ receiver trở lại vị trí hợp lệ. Passer có thể giữ bóng hoặc thực hiện hành động khác.

Có nên cho passer chờ receiver? Có, nhưng phải có giới hạn. Tôi đề xuất thêm một lựa chọn: WAIT_FOR_ONSIDE_WINDOW. Passer đánh giá: Receiver có khả năng trở lại onside trong bao lâu? Có bị pressing không? Khoảng trống chuyền có còn tồn tại không? Đối thủ có thể cắt đường chuyền không? Có phương án khác tốt hơn không? Nếu thời gian chờ làm tăng nguy cơ mất bóng, passer có thể bỏ candidate đó.

Điều kiện quan trọng: Phải tách hai lần kiểm tra: Candidate evaluation: dự báo để lựa chọn. Kick commit validation: kiểm tra luật tại thời điểm thực tế bóng rời chân. Nếu dự báo hợp lệ nhưng đến lúc kick receiver lại ở vị trí việt vị, kick phải bị chặn hoặc quyết định phải được thay thế trước khi thực thi. Không được sửa bằng cách teleport receiver, kéo receiver lùi về vạch hoặc thay đổi flight/backstop. Đó là sửa hậu quả chứ không sửa nguyên nhân.

#### 2.3. Ca B — Hai đồng đội cùng chạy vào một lane — Spatial reservation + dynamic reassignment

Đây là xung đột không thể giải quyết bằng luật cứng kiểu "tiền đạo luôn được ưu tiên" hoặc "cầu thủ gần bóng luôn thắng".

Tình huống: Đội đang triển khai bóng: Winger chạy vào half-space. Central midfielder cũng chạy vào half-space. Cả hai muốn chiếm cùng một lane để nhận bóng. Nếu cả hai đều giữ target: Chồng vị trí. Làm hẹp không gian. Hậu vệ chỉ cần kiểm soát một khu vực. Các lane khác bị bỏ trống. Nếu một người bị ép đứng yên: Tỷ lệ đứng yên tăng. Mất chuyển động hỗ trợ. Dễ tạo ra cảm giác cầu thủ bị đóng băng.

Cơ chế tôi chọn: Lane Reservation. Sân được chia thành các không gian chiến thuật động, không phải chỉ các ô lưới cứng. Một lane có thể được biểu diễn:
```ts
interface SpatialLane {
  id: string;
  centerline: Vector2[];
  width: number;
  depthRange: [number, number];
  owner: string | null;
  reservedUntil: number;
  purpose: "PROGRESSION" | "SUPPORT" | "PENETRATION" | "COVER";
}
```

Hai cầu thủ có thể cùng hoạt động gần nhau, nhưng không được cùng giữ một claim độc quyền nếu vai trò yêu cầu tách biệt.

Bước 1 — Cả hai gửi yêu cầu: Winger: target = Half-space A, purpose = PENETRATION. CM: target = Half-space A, purpose = SUPPORT.

Bước 2 — Utility Evaluator chấm điểm. Ví dụ minh họa: Winger — Tactical role fit 0,95; Run timing 0,90; Player attributes 0,88; Current position 0,82; Opportunity value 0,92; Risk of lane congestion 0,85. CM — Tactical role fit 0,70; Run timing 0,85; Player attributes 0,78; Current position 0,75; Opportunity value 0,72; Risk of lane congestion 0,85. Utility cuối cùng phải được tính theo trọng số và ngữ cảnh, không dùng các con số ví dụ trên làm thông số mặc định. Giả sử Winger đạt utility cao hơn cho lane đó.

Bước 3 — Winger nhận reservation: LANE A, owner = WINGER, purpose = PENETRATION.

Bước 4 — CM không bị dừng. Đây là điểm rất quan trọng. CM nhận kết quả conflict: LANE A = OCCUPIED. Nhưng hệ thống không trả về: ACTION = STOP. Thay vào đó, CM sinh candidate mới: Drop deeper để tạo passing angle. Giữ vị trí sau winger để bảo vệ transition. Chạy sang lane B. Tạo support angle phía sau bóng. Thực hiện delayed run khi lane A được giải phóng. CM chọn candidate có utility cao nhất trong các phương án còn hợp lệ: Candidate A: Half-space A — REJECT: RESERVED. Candidate B: Drop support — UTILITY = 0.82. Candidate C: Lane B — UTILITY = 0.76. Candidate D: Hold cover — UTILITY = 0.68. SELECT: Candidate B. Như vậy, một người chiếm lane, người kia đổi vai trò nhưng vẫn hoạt động.

Bước 5 — Reservation có thời hạn. Không cho cầu thủ chiếm lane vô hạn. Reservation được giải phóng khi: Cầu thủ hoàn thành run. Bóng chuyển sang khu vực khác. Lane không còn phù hợp. Cầu thủ bị đối thủ ép lệch hướng. Tactical Coordinator thay đổi nhiệm vụ. Hết thời gian reservation. Nếu Winger đã chạy vào lane nhưng bóng chuyển sang cánh đối diện, reservation cũ phải được giải phóng hoặc giảm priority.

Có một trường hợp cần ngoại lệ: Hai cầu thủ cùng chạy vào một lane không phải lúc nào cũng sai. Ví dụ: Một người chạy gần bóng để nhận chân. Người còn lại chạy xuyên sau lưng để tạo decoy. Một người kéo trung vệ ra khỏi vị trí. Người kia khai thác khoảng trống. Vì vậy, Reservation không nên cấm hai cầu thủ đi qua cùng không gian. Nó chỉ quản lý quyền sở hữu mục tiêu chiến thuật và vai trò trong không gian. Đây là sự khác biệt rất quan trọng.

#### 2.4. Ca C — Hai cầu thủ cùng lao tới một bóng lỏng

Tôi không dùng quy tắc đơn giản: Nearest player wins. Vì cầu thủ gần nhất có thể: Đang quay lưng. Đang mất thăng bằng. Bị đối thủ chặn đường. Có tốc độ thấp. Không thể chạm bóng trước đối phương.

Cơ chế: Loose Ball Auction. Mỗi cầu thủ liên quan gửi một claim:
```ts
interface LooseBallClaim {
  playerId: string;
  eta: number;
  interceptionProbability: number;
  approachAngle: number;
  bodyOrientation: number;
  controlAbility: number;
  physicalRisk: number;
  tacticalRoleFit: number;
}
```

Utility có thể được tính theo: U_i = w1·P_i(reach) + w2·P_i(control) + w3·T_i + w4·A_i − w5·R_i − w6·C_i. Trong đó: P_i(reach): xác suất đến bóng trước đối thủ. P_i(control): xác suất kiểm soát được bóng. T_i: mức phù hợp chiến thuật. A_i: lợi thế góc tiếp cận. R_i: rủi ro va chạm. C_i: chi phí phá vỡ cấu trúc đội hình.

Ví dụ: CM-A — ETA 0,65s, góc tiếp cận chính diện, Utility 0,84. CM-B — ETA 0,50s, góc tiếp cận chéo từ phía sau, Utility 0,73. CM-B gần bóng hơn nhưng CM-A có góc tiếp cận và khả năng kiểm soát tốt hơn. CM-A được phân công PRIMARY_CLAIM. CM-B không được tiếp tục chạy vào cùng điểm. CM-B chuyển thành: SECONDARY_SUPPORT, hoặc COVER_NEXT_ACTION. Nếu CM-A không còn khả năng tiếp cận bóng, quyền claim được chuyển cho CM-B.

Tie-break deterministic: Nếu hai utility bằng nhau trong sai số cho phép: ETA thấp hơn. Xác suất kiểm soát bóng cao hơn. Góc tiếp cận tốt hơn. Tactical role fit cao hơn. Player ID ổn định làm tie-break cuối. Điều này bảo đảm cùng một seed và cùng trạng thái đầu vào sẽ cho kết quả nhất quán.

#### 2.5. Ca D — Pressing và contain cùng tranh quyền điều khiển

Đây là tình huống liên quan trực tiếp đến dữ liệu SoccerTrack.

Ví dụ: CM-A có nhiệm vụ áp sát receiver. CM-B cũng muốn áp sát receiver. CB-C đang phải bảo vệ chiều sâu. Nếu cả ba đều lao vào bóng, engine sẽ tạo pressing intensity rất cao nhưng lại bỏ trống phía sau.

Tôi chốt role assignment:

Primary presser — CM-A — PRE_POSITION → PRESS
Secondary presser — CM-B — CONTAIN / block lane
Cover defender — CB-C — COVER_DEPTH
Ball-side support — FB-D — CLOSE_PASSING_OPTION

Cần có cơ chế chuyển giao vai trò. Ví dụ CM-A bị vượt qua: CM-B có thể trở thành primary presser. CM-A chuyển thành recovery run. CB-C không lao lên theo bóng nếu điều đó làm mất chiều sâu phòng ngự. Như vậy, pressing không chỉ là việc nhiều cầu thủ chạy về phía bóng.

### Phần 3 — Conflict Resolver: Kiến trúc cuối cùng

Tôi chốt cấu trúc như sau:

1. Intent Generation — 22 Player Agents + Team Coordinator
2. Hard Constraint Gate — Football rules · Physical constraints · Legal actions
3. Conflict Classification — Spatial · Resource · Role · Action · Timing
4A. Utility Evaluator — Chọn phương án tốt nhất
4B. Reservation Manager — Phân bổ tài nguyên
5. Deterministic Arbitration — Tie-break · Ownership · Claim transfer
6. Action Commit — Approved intents · Atomic state transition
7. Outcome Evaluation — Metrics · Replay · Regression · Tactical feedback

Quy tắc quan trọng: Không được giải quyết xung đột bằng cách cho một cầu thủ đứng yên. Khi một intent bị từ chối, hệ thống phải thực hiện: REJECTED INTENT → GENERATE ALTERNATIVES → EVALUATE ALTERNATIVES → SELECT VALID ALTERNATIVE → EXECUTE. Chỉ khi không còn hành động hợp lệ nào có utility đủ tốt thì cầu thủ mới có thể giữ vị trí hoặc giảm hoạt động. Đây là một cách xử lý quan trọng để không làm tỷ lệ đứng yên tăng trở lại.

### Phần 4 — Ánh xạ bốn quyết định vào 5 cổng đang trượt

Offside — Nguyên nhân đo được: Passer chọn receiver ngoài vạch lúc kick — Quyết định kiến trúc liên quan: #1, #2, #3 — Hướng sửa: L6 passer-side filter
Throw-in — Nguyên nhân đo được: CB dâng +4,46m, rest defense hở, clearance tăng — Quyết định kiến trúc liên quan: #4 — Hướng sửa: Rest-defense constraints
Save % — Nguyên nhân đo được: 63,3%, thấp hơn band 0,5pp — Quyết định kiến trúc liên quan: Chưa đủ bằng chứng để quy cho một kiến trúc — Hướng sửa: Phân rã shot quality
Lead — Nguyên nhân đo được: Jog-run mean tăng do reselection nghi ngờ — Quyết định kiến trúc liên quan: #1, #3 — Hướng sửa: Intent persistence và phân tích target reselection
Standing — Nguyên nhân đo được: 28,8% so với 7,5% — Quyết định kiến trúc liên quan: #1, #3, #4 — Hướng sửa: Alternative intent khi bị conflict
Pressing — Nguyên nhân đo được: PressDist share 38% so với 14,8% thật — Quyết định kiến trúc liên quan: #1, #4 — Hướng sửa: Pre-position, contain, jockey
NOT_REACHED — Nguyên nhân đo được: 10,0/trận đúng biên — Quyết định kiến trúc liên quan: #1, #3, #4 — Hướng sửa: Giữ ổn định, theo dõi regression

Lưu ý: NOT_REACHED hiện vừa đúng biên cổng, không nên coi đó là một thành công dư dả. Bất kỳ thay đổi nào về reservation hoặc target selection đều phải theo dõi chỉ số này.

### Phần 5 — Tôi muốn bổ sung một cơ chế QA rất quan trọng — Conflict Replay & Ownership Trace

Mỗi xung đột phải có thể truy ngược: Ai gửi intent? Intent được gửi lúc nào? Ai là owner? Ai bị từ chối? Lý do từ chối? Utility của từng candidate? Reservation nào đang tồn tại? Ai thắng arbitration? Người thua được giao phương án nào? Hành động thực tế có đúng với quyết định không? Kết quả sau 1–3 giây?

Ví dụ log:
```json
{
  "event": "SPATIAL_CONFLICT",
  "time": 182.4,
  "resource": "HALF_SPACE_LEFT",
  "claims": [
    { "player": "WINGER_11", "intent": "PENETRATION_RUN", "utility": 0.91 },
    { "player": "CM_08", "intent": "SUPPORT_RUN", "utility": 0.76 }
  ],
  "winner": "WINGER_11",
  "loser": "CM_08",
  "resolution": "REASSIGN_TO_DROP_SUPPORT",
  "alternative_utility": 0.84
}
```

Đây là dữ liệu cần có để phân biệt: AI chọn sai. Resolver phân quyền sai. Movement không thực thi đúng intent. Physics gây ra kết quả khác với dự kiến. Hệ thống tactical coordination giao nhiệm vụ sai. Nếu không có trace này, mỗi lần sửa engine sẽ rất dễ sửa nhầm layer.

### Phần 6 — Kế hoạch triển khai theo thứ tự

Tôi không đề xuất triển khai đồng loạt cả L6–L10. Cần bảo toàn baseline A/B hiện tại.

1 — L6 Passer-side offside filter — Ngăn lựa chọn receiver việt vị — Cổng cần bảo vệ: Offside
2 — L8 Acceleration ramp — Cải thiện chuyển động — Cổng cần bảo vệ: Lead, standing
3 — Intent persistence + reselection trace — Kiểm soát target switching — Cổng cần bảo vệ: Lead, NOT_REACHED
4 — L7 Pressing gate — Pre-position, contain, jockey — Cổng cần bảo vệ: Pressing
5 — Rest-defense constraints — Không phá cấu trúc khi build-up — Cổng cần bảo vệ: Throw-in
6 — L9 Inspire — Phản ứng theo playstyle của carrier — Cổng cần bảo vệ: Team coordination
7 — L10 Two-layer game-state — Match state + phase state — Cổng cần bảo vệ: Các cổng tổng thể
8 — Full conflict resolver — Giải quyết xung đột đồng bộ — Cổng cần bảo vệ: Regression toàn bộ

Thứ tự này không có nghĩa là các module khác không được phát triển song song. Nó là thứ tự tích hợp và kiểm chứng để tránh không biết nguyên nhân khi A/B bị xấu đi.

Một lưu ý quan trọng về A/B: 3 seed và 5.400 giây mỗi trận là baseline hữu ích để phát hiện lỗi lớn, nhưng chưa đủ để kết luận các thay đổi nhỏ như save percentage tăng 0,5 điểm phần trăm là cải thiện có ý nghĩa. Các thay đổi cần chạy paired seeds, cùng initial conditions, rồi mở rộng số seed khi kết quả gần ngưỡng.

### Kết luận — 4 quyết định đã chốt

ADR-01 — Simulation Scheduling — CHỐT: Multi-rate + event-driven. Giữ 30Hz, giữ strategic 3 giây, bổ sung tactical và event response.
ADR-02 — Action Authority — CHỐT: Player sở hữu intent; Rule Gate có quyền từ chối hành động bất hợp lệ; Resolver xử lý xung đột; Execution không tự quyết định chiến thuật.
ADR-03 — Conflict Resolution — CHỐT: Hard constraints + utility scoring + reservation + deterministic arbitration. Không dùng một thuật toán chung.
ADR-04 — Team Intelligence — CHỐT: Centralized assignment + decentralized execution. Kết hợp Match State và Phase State.

Quan điểm cuối cùng của tôi: đừng xây engine theo kiểu mỗi cầu thủ có một danh sách hành động rồi chọn một hành động. Hãy xây engine theo kiểu 22 cầu thủ cùng đưa ra ý định, nhưng mọi ý định phải được kiểm tra luật, phân bổ không gian, giải quyết xung đột và thực thi trong một World State thống nhất.

Đó là kiến trúc có khả năng giải quyết các lỗi bạn đã đo được mà không phải hy sinh những cơ chế tương tác đang hoạt động tốt.

(Hết toàn văn câu trả lời.)
