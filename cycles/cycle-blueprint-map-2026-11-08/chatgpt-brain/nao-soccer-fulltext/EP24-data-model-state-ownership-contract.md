# EP24 — Data Model & State Ownership Contract (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời ChatGPT chứa EP19–EP28 (bắt đầu sau tin nhắn người dùng "Tiếp"), phần EP24 ngay sau EP23 và trước EP25. Trích bằng browser 2026-11-08 14:59–15:06 +07. Không dùng Ctrl+F.
- Ghi chú: tiêu đề đầy đủ trên trang là "EP24 — Data Model & State Ownership Contract" — KHỚP với danh mục. Các câu bị khung xem văn bản tự động cắt ngắn (câu mở đầu, khối mã interface WorldStateSnapshot, câu sau khối mã) đã được khôi phục đầy đủ bằng truy vấn theo cụm từ và đối chiếu ảnh chụp màn hình, không còn chỗ nào phải đánh [...]. Sơ đồ Mermaid mục 4 trình bày lại dưới dạng chuỗi nút theo đúng thứ tự và nhãn hiển thị trên trang. (Khung xem của trang đánh dấu trả lời này là khối "ChatGPT đã nói" thứ 5 — cách đếm nội bộ của khung xem, không ảnh hưởng vị trí nội dung: EP19–EP28, sau "Tiếp", sau EP23, trước EP25 đều khớp.)

---

# EP24 — Data Model & State Ownership Contract

Đây là bước khóa lại ranh giới dữ liệu. Nếu không thống nhất, khi số module tăng lên sẽ xuất hiện nhiều bản sao của cùng một trạng thái và các module đưa ra quyết định mâu thuẫn.

## 1. Canonical state ownership

| Data | Owner | Consumers |
|---|---|---|
| Player position | Physics / World State | All |
| Player velocity | Physics / World State | Movement, perception, duel |
| Ball position | Physics / World State | All |
| Ball velocity | Physics / World State | All |
| Possession | Possession State Resolver | Tactical, player, analytics |
| Perception | Perception System | Player Decision |
| Movement target | Movement Intent | Resolver, movement execution |
| Tactical role | Tactical State Controller | Player Decision |
| Instruction state | Instruction Arbitration | Tactical and player intent |
| Space control | Spatial Interaction System | Attack, defence, tactics |
| Duel status | Duel Interaction Resolver | Players, physics, analytics |
| Rule outcome | Rules Engine | Resolver, match state |
| Match event | Event System | Analytics, replay, UI |

## 2. State versus intent versus event

Ba loại dữ liệu này không được dùng thay thế nhau.

| Type | Meaning | Example |
|---|---|---|
| State | Điều đang tồn tại trong world | Player position |
| Intent | Điều cầu thủ muốn thực hiện | Move to half-space |
| Event | Điều đã xảy ra | Player intercepted pass |

Ví dụ sai kiến trúc:
- Tactical module tự ghi vị trí cầu thủ vào World State.
- Perception module tự thay đổi vị trí đối thủ.
- Analytics module tự suy diễn possession rồi ghi ngược vào match state.
- Event handler trực tiếp dịch chuyển cầu thủ.

Ví dụ đúng:
- Tactical module tạo `MovementIntent`.
- Resolver xác nhận intent.
- Physics thực thi.
- World State commit.
- Event phát ra.
- Analytics đọc event và state.

## 3. Versioned world state

Mỗi state change đều gắn với một version tăng dần, giúp phát hiện stale read và xung đột ghi.

```typescript
interface WorldStateSnapshot {
  matchId: string;
  tick: number;
  stateVersion: number;

  matchClock: number;
  matchPhase: string;

  ball: BallState;
  players: PlayerState[];

  possession: PossessionState;
  teamStates: TeamState[];

  activeInteractions: InteractionState[];
  activeRestarts: RestartState[];

  rulesState: RulesState;
  randomState: RandomState;
}
```

Snapshot phải đủ dữ liệu để tái dựng trạng thái và kiểm tra replay. Không cần lưu mọi dữ liệu tạm thời nếu có thể tái tạo chính xác từ event log và deterministic state, nhưng phải chứng minh được điều đó bằng replay test.

## 4. State transition ownership

Sơ đồ Mermaid (luồng dọc, theo thứ tự hiển thị trên trang):
External Input / Match Event → Context Systems → Intent Producers → Interaction Resolver → Physics and Rule Execution → World State Commit → Event Bus → Analytics / Replay / Perception → Next Tick

Không cho phép module chạy vòng lặp ghi ngược vào chính state mà nó vừa đọc trong cùng transaction.
