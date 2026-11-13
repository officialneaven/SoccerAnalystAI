# EP09 — Set Pieces & Restart Interaction (TOÀN VĂN)

- Nguồn: đoạn "Não Soccer" https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7, trả lời chứa EP02–EP18, phần EP09 ngay sau EP08 và trước EP10. Trích bằng browser 2026-11-08 14:01–14:02 +07. Không dùng Ctrl+F.
- Ghi chú: không có câu nào bị cắt [...]. Phần tiếp theo trong đoạn được báo là "EP10 — Offside & The Final Third" — khác với tên trong danh mục ("Offside, Advantage, Fouls & Referee Interaction"); tên thật sẽ xác minh khi lấy EP10.

---

EP09 — Set Pieces & Restart Interaction

Phần này cần được đưa vào roadmap ngay, không để set-piece chỉ là một hành động chuyền bóng thông thường. Corner, free kick, throw-in, goal kick và penalty có những luật, đội hình, marking và interaction riêng.

1. Phạm vi

| Set piece | Attacking interactions | Defensive interactions |
|---|---|---|
| Corner | Near/far/central runs, screen, short corner | Zone marking, man marking, hybrid |
| Free kick | Direct shot, delivery, decoy run | Wall, line, goalkeeper positioning |
| Throw-in | Support triangle, quick restart, long throw | Touchline trap, marking, interception |
| Goal kick | Short build-up, direct play | Pressing trigger, block shape |
| Penalty | Run-up, shot selection | GK anticipation, legal movement |

2. Set-piece architecture

SPC01 Restart State Controller
SPC02 Delivery Planner
SPC03 Run & Marking Planner
SPC04 Wall & GK Positioning
SPC05 Throw-in Structure
SPC06 Goal-kick Build-up
SPC07 Penalty Interaction
SPC08 Aerial Contest Resolver
SPC09 Second-ball Logic
SPC10 Restart Timing & Quick Restarts
SPC11 Set-piece Defensive Organiser
SPC12 Set-piece Memory

Các module này phải tuân thủ luật thi đấu và được tích hợp vào world state/resolver hiện tại. Ví dụ, không cho phép một cầu thủ screen bằng hành động vi phạm luật hoặc tạo collision không hợp lệ.

3. Corner interaction example
Corner Restart
Assign Attack and Defence Roles
Select Delivery Routine
Generate Runs and Marking Intents
Evaluate Space and Arrival Timing
Ball Delivery
Aerial Contest
Header / Clearance / GK Action
Second Ball
Open-play Transition
Test matrix

SPC-T01: Corner near-post run.
SPC-T02: Corner far-post run.
SPC-T03: Short corner.
SPC-T04: Screen and block.
SPC-T05: Zone marking.
SPC-T06: Man marking.
SPC-T07: Hybrid marking.
SPC-T08: Free-kick wall behaviour.
SPC-T09: Free-kick delivery and decoy run.
SPC-T10: Throw-in support and trap.
SPC-T11: Goal-kick build-up vs press.
SPC-T12: Penalty run-up and GK dive.
SPC-T13: Second ball after a set piece.
SPC-T14: Quick restart.
SPC-T15: Restart replay and rule validation.
