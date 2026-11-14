# EP02 — Positional Attack vs Low Block (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT thứ bảy (chứa EP02–EP18), phần EP02 từ tiêu đề "EP02 — Positional Attack vs Low Block" đến hết phần "Metrics phải thu thập", ngay trước tiêu đề "EP03 — Transition & Counterattack". Trích bằng browser 2026-11-08 13:24–13:28 +07.
- Ghi chú: các câu dài/khối mã bị khung xem dạng cây cắt ngắn đã được đọc đủ qua ảnh chụp màn hình khi cuộn từng phần (và bật "xuống dòng" trong khối mã LaneConflictContext chỉ để xem), nên toàn văn không còn chỗ nào đánh dấu [...]. Mục 2 có kèm một thẻ ảnh web (AYSO Expo 2018...) do ChatGPT chèn, không phải văn bản của EP02, nên không đưa vào. Sơ đồ Mermaid ở mục 5 chỉ ghi lại nhãn các nút theo thứ tự luồng.

---

# EP02 — Positional Attack vs Low Block

Scenario tiếp theo
22 cầu thủ
Open play

Mục tiêu: Kiểm tra khả năng tạo lợi thế trước hàng thủ thấp đã tổ chức. Đội tấn công không được chỉ đứng đúng formation rồi chuyền ngang; họ phải biết kéo giãn, chiếm pocket, tạo overload, luân chuyển vị trí, khai thác blindside, đưa bóng vào khu vực nguy hiểm và tổ chức chống phản công.

## 1. Scenario configuration

| Thành phần | Team A — Tấn công | Team B — Phòng ngự |
|---|---|---|
| Formation cơ sở | 4-3-3 | 4-4-2 |
| In possession | 2-3-5 linh hoạt | — |
| Out of possession | — | 4-4-1-1 khi cần |
| Defensive block | — | Low block |
| Width | Rộng | Hẹp trung lộ |
| Pressing | Selective | Press khi bóng vào trigger zone |
| Defensive line | — | Sâu, giữ compactness |
| Risk | Balanced → High ở final third | Low |
| Primary objective | Tạo và khai thác khoảng trống | Bảo vệ trung lộ, box và cutback lane |

2-3-5 ở đây là hình dạng không gian mục tiêu, không phải lệnh teleport cầu thủ vào năm vị trí cố định. Từng người phải di chuyển đến đó theo đường chạy, vai trò, trạng thái bóng và điều kiện không gian.

## 2. Không gian tương tác cần kiểm soát

Chia mặt sân thành 5 lane ngang và 3 chiều sâu:

- Lane ngang: Left Wide, Left Half-space, Central, Right Half-space, Right Wide.
- Chiều sâu: Build-up, Middle Third, Final Third.
- Mỗi zone có occupancy, pressure, accessibility, control, threat và ownership prediction.

Một zone không được coi là trống chỉ vì không có cầu thủ. Phải phân biệt:

1. Empty and accessible.
2. Empty but covered by passing shadow.
3. Occupied by attacker but controlled by defender.
4. Occupied by attacker with exploitable separation.
5. Temporarily open due to defender displacement.
6. Open now but likely to close before ball arrival.

## 3. 22-player interaction matrix

| Team A | Vai trò tương tác chính |
|---|---|
| GK | Giữ góc chuyền an toàn, hỗ trợ reset |
| LCB | Giữ rest defence, chuyền đổi hướng |
| RCB | Tạo góc chuyền, giữ cân bằng |
| LB | Overlap hoặc giữ chiều rộng tùy vị trí LW |
| RB | Invert vào tuyến giữa hoặc overlap |
| CDM | Điều tiết, đổi hướng, bảo vệ chống phản công |
| LCM | Third-man, pocket occupation, late arrival |
| RCM | Half-space creator, rotation với RW/RB |
| LW | Giữ chiều rộng, kéo giãn RB/RM đối phương |
| RW | Giữ width hoặc bó vào half-space |
| ST | Pin CB, check-to-ball, blindside run, double movement |

| Team B | Vai trò tương tác chính |
|---|---|
| GK | Điều chỉnh vị trí theo bóng, kiểm soát vùng trước khung thành |
| LB | Theo dõi RW/RB, handover khi overlap |
| LCB | Giữ central box, quản lý ST |
| RCB | Cover CB còn lại, bảo vệ far-post |
| RB | Quản lý LW và overlap |
| LM | Hỗ trợ fullback, thu hẹp half-space |
| LCM | Bảo vệ central pocket, chặn đường chuyền |
| RCM | Bảo vệ central pocket, theo dõi late runner |
| RM | Hỗ trợ fullback, thu hẹp half-space |
| ST1 | Giữ vị trí counter outlet, chặn hướng chuyền |
| ST2 | Hỗ trợ pressing trigger, giữ khả năng chuyển trạng thái |

Không khóa cứng LB đối phương vào RW hoặc CB vào ST. Marking phải có thể handover theo zone, runner, bóng và cover availability.

## 4. Timeline tương tác

### Phase A — Establish attacking shape (T+0–4s)

Team A:

- CB tách rộng theo vị trí bóng.
- CDM cung cấp central outlet nhưng không đứng trùng đường chuyền của CB.
- Fullback và winger phối hợp chọn width: một người giữ rộng, người còn lại có thể bó vào.
- LCM/RCM thay đổi độ cao để không cùng chiếm một pocket.
- ST giữ hai CB, tạo chiều sâu.

Team B:

- Hai ST định hướng đường chuyền ra biên hoặc vào trung lộ theo tactic.
- Hai CM giữ khoảng cách ngang và dọc.
- LM/RM thu hẹp half-space khi bóng ở trung tâm.
- Back four giữ chiều sâu và khoảng cách.
- GK điều chỉnh theo nguy cơ chuyền xuyên tuyến.

Module kết nối: C01, C02, C03, C08, C09, C17, OB01, OB13, DB01, DB05, DB11, SP01–SP10.

### Phase B — Create defensive displacement (T+4–8s)

Không phải chỉ chuyền bóng sang cánh. Mục tiêu là buộc đối thủ phải đưa ra lựa chọn:

- RW giữ rộng, kéo LB/RM.
- RCM di chuyển vào half-space, tạo câu hỏi cho LCM/RM.
- RB overlap hoặc invert tùy người đang chiếm lane.
- ST check-to-ball ngắn rồi có thể quay lại chạy sau lưng CB.
- LCM chạy vào pocket mà RCM vừa rời khỏi.
- Bên đối diện giữ width để ngăn toàn bộ hàng thủ co lại.

Team B phải lựa chọn:

- Follow runner.
- Handover marking.
- Hold zone.
- Step out.
- Shift block.
- Double team.

Đây là điểm kiểm tra Role Conflict Resolution, Marking Handover, Space Ownership Prediction và Dynamic Repositioning.

### Phase C — Overload and rotation (T+8–12s)

Ví dụ bên phải Team A:

1. RW giữ biên.
2. RCM nhận bóng ở half-space.
3. RB chạy overlap.
4. ST kéo CB gần bóng bằng blindside movement.
5. LCM chạy third-man vào pocket.
6. CDM giữ phía sau để bảo vệ counter.

Resolver không được cho RB, RW, RCM cùng chạy vào một lane nếu không có mục đích phối hợp rõ ràng. LaneConflictContext cần được bổ sung:

```typescript
interface LaneConflictContext {
  laneId: string;
  zoneId: string;
  participants: string[];
  intendedActions: string[];
  tacticalPurpose: string[];
  priorityByPlayer: Record<string, number>;
  conflictType:
    | "DUPLICATE_OCCUPATION"
    | "RUN_PATH_CROSSING"
    | "PASSING_LANE_BLOCK"
    | "BOX_TARGET_COLLISION"
    | "NONE";
  resolution:
    | "KEEP_BOTH"
    | "DELAY_ONE"
    | "REROUTE"
    | "HOLD"
    | "ABORT_ONE";
}
```

Quan trọng: Hai cầu thủ ở cùng lane không mặc nhiên là lỗi. Overload có chủ đích được giữ lại nếu có lợi ích rõ ràng; chỉ xử lý xung đột khi họ cản đường, triệt tiêu khoảng trống hoặc làm mất phương án chuyền.

### Phase D — Chance creation (T+12–16s)

Các nhánh hợp lệ:

- Pass to feet → layoff → third-man run.
- Through-ball vào half-space.
- Overlap → cross.
- Underlap → cutback.
- Switch of play → nhận bóng phía yếu.
- ST kéo CB → late box arrival.
- RW nhận bóng, body feint → tạo góc sút hoặc chuyền.
- Short combination → cutback zone.
- Bị khóa đường chuyền → reset và tái tạo cấu trúc.

Mỗi phương án phải tính đến:

- Ball travel time.
- Receiver movement.
- Defender reaction time.
- Lane closure probability.
- First-touch options.
- Post-reception pressure.
- Teammate support after reception.
- Counterattack exposure if possession is lost.

### Phase E — Defensive response and outcome (T+16s trở đi)

Team B phải phản ứng theo sự kiện thực tế, không theo một kịch bản được viết trước:

- Nếu winger bị vượt qua: fullback cover, CB bảo vệ box.
- Nếu overlap xuất hiện: wide midfielder có thể track hoặc handover.
- Nếu bóng vào cutback zone: CM và CB phải bảo vệ các lane khác nhau.
- Nếu ST rời vị trí: CB phải quyết định follow hay giữ line.
- Nếu bóng bị phá ra: hai ST và tuyến giữa tìm counter outlet.
- Nếu mất bóng ở half-space: counterpress chỉ khi rest defence và khoảng cách hỗ trợ cho phép.

Kết quả không bắt buộc phải là bàn thắng. Một pha reset tốt hoặc tạo được cú sút chất lượng thấp hơn nhưng giữ cấu trúc có thể là quyết định đúng.

## 5. EP02 — Interaction Dependency Graph

Đây là chuỗi nhân quả bắt buộc. Không được xử lý các hành vi như những animation hoặc action độc lập.

Sơ đồ Mermaid (các nút theo thứ tự luồng): CommittedWorldState → PerceptionUpdate → Space&LaneEvaluation → AttackingIntentGeneration và DefensiveIntentGeneration → IntentArbitration → Movement&BallExecution → DefensiveReactionEvents → Re-evaluateSpaceandMarking → Advantage created? — Yes → ChanceCreation → Shot/Cross/Cutback/ThroughBall → OutcomeResolution → WorldCommitandReplayTrace; — No → RepositionorReset (quay lại đánh giá không gian/marking).

### Các dependency quan trọng

| Dependency | Kích hoạt bởi | Bắt buộc cập nhật |
|---|---|---|
| DEP02-01 | Winger nhận bóng | Defender distance, body orientation, support angle |
| DEP02-02 | Winger giữ width | Wide defender và wide midfielder phải đánh giá marking/handover |
| DEP02-03 | Overlap bắt đầu | Lane occupancy, runner path, defender assignment |
| DEP02-04 | ST check-to-ball | CB follow/hold, space phía sau CB |
| DEP02-05 | Third-man run | Pass lane, receiver arrival time, defender tracking |
| DEP02-06 | Switch of play | Far-side perception, block shifting, receiving pressure |
| DEP02-07 | Cutback zone được tiếp cận | Box occupation, cutback lane, defensive coverage |
| DEP02-08 | Mất bóng | Counterpress, rest defence, opponent counter outlet |
| DEP02-09 | Defender bị kéo khỏi zone | Space ownership và marking handover |
| DEP02-10 | Một runner bị chặn | Intent invalidation, alternative path, role preservation |

Mọi dependency phải chứa requiredStateVersion. Nếu world state đã thay đổi làm dependency lỗi thời, phải tính lại hoặc đánh dấu INVALIDATED; không được thực thi một quyết định dựa trên dữ liệu cũ.

## 6. EP02 — Failure Mode Matrix

| ID | Failure mode | Dấu hiệu quan sát | Nguyên nhân cần truy vết |
|---|---|---|---|
| EP02-F01 | Formation Magnet | Cầu thủ liên tục quay về vị trí xuất phát | Role target lấn át contextual movement |
| EP02-F02 | Static Width | Đội hình giữ width bất kể bóng và đối thủ | Width controller không nhận displacement context |
| EP02-F03 | Duplicate Occupation | Nhiều người chiếm cùng một pocket vô ích | Thiếu lane conflict resolution |
| EP02-F04 | Empty Pocket Blindness | Không nhận ra pocket vừa mở | Space ownership không cập nhật |
| EP02-F05 | Marking Follow Trap | Defender bị kéo khỏi zone nguy hiểm | Follow không xét cover và defensive line |
| EP02-F06 | No Marking Handover | Hai defender cùng theo hoặc bỏ runner | Assignment/handover arbitration lỗi |
| EP02-F07 | Fake Overload | Có nhiều cầu thủ gần bóng nhưng không có góc chuyền | Support network chỉ đo khoảng cách |
| EP02-F08 | Predictable Crossing | Cầu thủ tạt dù box không có target tốt | Crossing decision không xét box occupancy |
| EP02-F09 | Cutback Blindness | Không bảo vệ vùng trả ngược | Cutback lane protection thiếu trigger |
| EP02-F10 | Static Box Occupation | ST và midfield cùng đứng một hàng | Box role không xét arrival timing |
| EP02-F11 | Late Arrival Collision | Hai người đến cùng một điểm | Arrival conflict không được giải quyết |
| EP02-F12 | Forced Progression | Cầu thủ cố chuyền xuyên tuyến dù không có cửa | Tactical risk override quá mạnh |
| EP02-F13 | Endless Circulation | Chuyền ngang vô hạn không thay đổi cấu trúc | Không có trigger tái tạo lợi thế |
| EP02-F14 | False Space | Chuyền vào vùng trống nhưng receiver bị khóa | Accessibility và travel-time không được tính |
| EP02-F15 | Rest Defence Collapse | Mất bóng là đối thủ phản công trực diện | Attacking movement không giữ rest defence |
| EP02-F16 | Tactical Over-command | Quá nhiều instruction kéo cầu thủ về các mục tiêu khác nhau | Instruction arbitration lỗi |
| EP02-F17 | Instant Defensive Shift | Cả khối phòng ngự dịch chuyển tức thời | Movement continuity bị bỏ qua |
| EP02-F18 | No Advantage Memory | Đội tấn công lặp lại cách triển khai vừa thất bại | Tactical memory không ghi nhận kết quả |

Các lỗi này là giả thuyết cần kiểm tra, không phải kết luận engine hiện tại đã mắc chúng.

## 7. EP02 — Test Matrix

| Test | Tình huống | Điều kiện quan sát chính |
|---|---|---|
| EP02-T01 | RW giữ width, RB overlap | Handover và lane separation |
| EP02-T02 | RW bó vào, RB giữ biên | Width transfer không gây mất cấu trúc |
| EP02-T03 | ST check-to-ball | CB follow/hold và khai thác space phía sau |
| EP02-T04 | LCM third-man run | Pass timing và arrival timing |
| EP02-T05 | RCM chiếm half-space | CM đối thủ phản ứng đúng zone |
| EP02-T06 | Switch từ trái sang phải | Far-side block shift |
| EP02-T07 | Overload 3v2 ở cánh | Lợi thế số người phải tạo ra phương án thực |
| EP02-T08 | Cutback attack | Box target và cutback lane |
| EP02-T09 | Cross khi box ít người | Quyết định không tạt hoặc chọn phương án hợp lý |
| EP02-T10 | Bóng bật ra ngoài box | Second-ball positioning |
| EP02-T11 | Bị khóa trung lộ | Reset và đổi hướng có mục đích |
| EP02-T12 | Mất bóng khi overlap | Rest defence và counterpress |
| EP02-T13 | Defender handover runner | Không double-mark vô ích |
| EP02-T14 | Hai attacker cùng chạy vào box | Lane conflict và arrival separation |
| EP02-T15 | Same seed replay | Causal repeatability |

### Metrics phải thu thập

Không dùng riêng số bàn thắng hoặc tỷ lệ chuyền thành công để đánh giá EP02.

- space_creation_rate: tần suất tạo được vùng có thể khai thác.
- space_exploitation_rate: tỷ lệ vùng đã mở được khai thác đúng thời điểm.
- defensive_displacement_effect: mức độ làm thay đổi cấu trúc phòng ngự.
- lane_separation_quality: mức phân tách giữa các đường chạy.
- overload_conversion: tỷ lệ overload tạo được phương án chuyền/đột phá thực tế.
- box_occupation_quality: chất lượng phân bố người trong box theo loại tình huống.
- cutback_lane_availability: khả năng tiếp cận và bảo vệ đường trả ngược.
- marking_handover_quality: chất lượng chuyển giao marking.
- rest_defence_integrity: mức bảo toàn cấu trúc chống phản công.
- decision_context_validity: quyết định có dựa trên context hợp lệ không.
- causal_continuity: chuỗi sự kiện có nối được với nhau không.

Không đặt ngưỡng tùy tiện trước khi chạy baseline. Báo cáo phân phối, median, percentile, lỗi nghiêm trọng và từng replay; không để kết quả tốt che lấp một lỗi nghiêm trọng.
