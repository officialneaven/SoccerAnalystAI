# chains — chain of thought, chain of conditions, chain of actions

Tầng "não" của hệ thống: giải thích CẦU THỦ QUYẾT ĐỊNH NHƯ THẾ
NÀO (thought), CÁI GÌ CHẶN MỘT HÀNH ĐỘNG (conditions), và CÁC
HÀNH ĐỘNG NỐI NHAU THÀNH CHUỖI RA SAO (actions). Ba chain nối
thành một vòng (meta-chain), không phải ba module rời.

Luật kiến trúc (như analysis-modules): mỗi module một việc, giao
tiếp qua contract chung (timeline JSON format demo + event đủ
trường), không đọc trộm state nhau, không tính trùng một thứ
(thought/conditions/actions tái dùng helper của analysis-modules
và flags của action-flags, không tự tính lại). Thư mục này CHỈ
chứa tính toán trên timeline JSON — không sửa `engine/`,
`viewer-3d/`, `analysis-modules/`. Định nghĩa đầy đủ, chuẩn
HOÀN THIỆN, ở [DEFINITIONS.md](DEFINITIONS.md) — README này là
bản đồ, không phải catalog (định nghĩa nào cần ngưỡng thì đọc
DEFINITIONS.md, không đọc tắt ở đây).

## Chạy

```bash
cd chains
node --test test/thought.test.js test/conditions.test.js test/actions.test.js test/phase.test.js test/predictions.test.js test/evaluation.test.js test/pipeline.test.js
node run-chains.js   # mặc định timeline thật SoccerTrack 117093
node run-chains.js ../viewer-3d/timelines/mu-bou-sample-buildup-10s.json
```

## Module (một dòng một module)

| Module | Việc | Vào | Ra |
|---|---|---|---|
| `common.js` (helper) | Snapshot tình huống + quy ước dùng chung: carrier, zone, second-last line, nearest teammate to ball (có id), UNGATED_ACTIONS | Timeline + t + actor | Snapshot (đo + suy ra có ghi rõ), không I/O |
| `chain-of-thought.js` | Tái cấu trúc lý luận của cầu thủ quyết định: PERCEIVE → INTERPRET → EVALUATE → DECIDE | Snapshot (+ event/record tùy chọn, không đổi shape output) | Thought trace, toàn bộ INFERRED; choice_source RECORDED chỉ khi có event/record (WHY vẫn INFERRED) |
| `chain-of-conditions.js` | Catalog gate + evaluator: mỗi action một DAG condition, verdict GO / BLOCKED / UNKNOWN, blocking link kèm số đo | Snapshot + ctx (receiver...) | Per-condition PASS/FAIL/BLANK + verdict + blocking links |
| `chain-of-actions.js` | Nối event thành node rồi thành chain: entry conditions + expectation + outcome + flag (tái dùng flags module) + branch taken/not-taken | Timeline | Chains + nodes + summary |
| `phase-of-play.js` | Phase theo 5 LUẬT PHASE (Danny 2026-10-31): catalog 10 state + PAIR_CATALOG (cặp bất đối xứng cấp trận đấu, Law 2 enforced bằng assert — trùng là lỗi detector) + detection từ dữ liệu từng đội (Law 1, stable possession rule) + restart pair + restart → build-up → switch (Law 3/4) + contest pair / unnamed observation (Law 5) + lens + phase reclassification T1 (DECIDED 2026-10-31: phase phân loại lại pass class, base giữ làm class_file61) + luật chuyển phase cấp độ cặp | Timeline + t + team | Phase + phase_source + pair + transitions + Law 2 validation (mọi frame) |
| `chain-of-predictions.js` | Mỗi option một chuỗi dự đoán: nhánh success + failure, ≤ 2 state/nhánh, INFERRED, không xác suất số | Thought + snapshot | Predictions per option |
| `chain-of-evaluation.js` | Cầu nối bắt buộc giữa predictions và actions: credibility + phase fit → tier → chosen + divergence | Predictions + thought + conditions + phase | Ranked options + chosen + agreement |
| `pipeline.js` | Chạy đúng thứ tự Danny chốt ở MỖI điểm quyết định: definitions → conditions → thought → predictions → evaluation → actions → whole evaluation state → loop; gắn `pass_class` (T1: adjusted class + class_file61) vào mỗi iteration có pass event | Timeline | Iterations + chains + summary (gồm pass_class_changes) |
| `run-chains.js` | Runner pipeline: in PHASE TIMELINE TRƯỚC TIÊN, rồi từng loop theo đúng thứ tự trên | Đường dẫn timeline | `chains-output-<basename>.json` + bản in tóm tắt |

## Node schema chung (cả 3 chain dùng chung các trường này)

```
Thought node:
  actor, team, t, phase, applicability (decision | outcome-or-restart),
  epistemic: 'INFERRED' (luôn luôn — thought không đo được),
  perceive: [{ item, value, epistemic (MEASURED|DERIVED|BLANK), note }],
  interpret: { situation, basis, epistemic: 'INFERRED', note },
  evaluate: [{ action, expectation, risk, reward,
               viability (viable|risky|blocked|unknown),
               viability_note, epistemic: 'INFERRED' }],
  decide: { choice, choice_source (RECORDED|INFERRED), why,
            rejected: [{ action, reason, epistemic: 'INFERRED' }],
            epistemic: 'INFERRED' }

Condition evaluation:
  { action, mapped_catalog, verdict (GO|BLOCKED|UNKNOWN),
    verdict_scope ("ball/position gates only — ..."),
    reason, conditions: [{ id, name, measures, threshold, source,
    role (required|context), status (PASS|FAIL|BLANK), value, note }],
    blocking: [{ condition, name, measured, threshold, note }] }

Action node:
  { id, action_raw, action, actor, team, t, phase,
    entry_conditions (như trên),
    expectation, outcome ({kind: 'flag-record'|'tracking', ...}),
    flag (success|failed|BLANK), flag_blank_reason,
    link: { type (continues|chain-end), next_id,
            taken_branch (retained-path|opponent-path|null),
            not_taken_branch ({path, description, taken: false}|null) },
    chain_id, thought (thought node của cùng event, do runner gắn) }

Chain:
  { id, nodes: [ids], start_t, end_t,
    end_reason (goal | ball out | foul/whistle (free kick) | timeline-end),
    teams, branch_points: [node ids đổi team],
    blocked_nodes: [{node, blocking}], unknown_nodes: [ids] }
```

## Pipeline 4 chains + vòng lặp (thứ tự Danny chốt) — dạng text

```
DEFINITIONS (DEFINITIONS.md: phase catalog là mục đầu tiên)
   │
   ▼
(1) CONDITIONS — gate DAG tại thời điểm đó:
   GO (mọi required PASS) / BLOCKED (required FAIL + blocking link kèm số)
   / UNKNOWN (required BLANK — không kết luận)
   (context FAIL không block; verdict chỉ bao phủ gate bóng/vị trí)
   ▼
(2) THOUGHT — PERCEIVE (cái gì quan sát được, MEASURED/DERIVED/BLANK)
   │  → INTERPRET (nhãn tình huống, INFERRED, priority:
   │     carrier > defending > goalkeeper > off-ball; ball null → unknown)
   │  → EVALUATE (mỗi option + expectation file 54 + risk/reward + viability)
   │  → DECIDE (chọn + WHY + rejected; WHY luôn INFERRED)
   │  Tình huống được đóng khung bởi PHASE OF PLAY (lens đầu tiên).
   ▼
(3) PREDICTIONS — mỗi option một chuỗi dự đoán (không phải một dự đoán đơn):
   nhánh success + nhánh failure, ≤ 2 state/nhánh, INFERRED,
   không xác suất số. State suy từ snapshot hiện tại, không đọc frame tương lai.
   ▼
(BRIDGE) EVALUATION — cầu nối bắt buộc, không được nhảy qua:
   credibility (viability + gates) + phase fit → tier → chosen.
   Divergence vs recorded action ghi rõ, cầu thủ không bị tuyên bố sai.
   ▼
(4) ACTIONS — node: expectation + outcome + flag (tái dùng flags module)
   │  outcome là flag-record nếu có record, else tracking-derived
   │  (NEXT_CARRIER_RULE: đọc tại next event frame)
   ▼
WHOLE EVALUATION STATE — {chosen, recorded, agreement, actual outcome/flag,
   predicted outcome for chosen, match, next_situation}
   │  KHÔNG phải điểm kết thúc — nó là input của loop sau.
   ▼
LOOP — evaluation state trở thành tình huống mới cho perceive
   của điểm quyết định tiếp theo. Lặp ở MỖI event, không phải một lần/trận.
   Đổi team = branch, không phải break. Dừng ở terminator (goal / out /
   free kick) hoặc hết timeline.
```

Phase là input ĐẦU TIÊN của mọi mắt xích: runner in PHASE
TIMELINE (dưới dạng CẶP bất đối xứng, Law 2) trước khi in bất kỳ
loop nào, kèm LAW 2 VALIDATION ở mọi frame. Gates không đổi theo
phase (physics/legality không đổi); thought và evaluation bị
phase đóng khung (lens + risk acceptance + phase fit). Mô hình
phase cũ (set_piece cho cả hai đội, mirror lens) đã SUPERSEDED
bởi 5 luật phase 2026-10-31 — xem DEFINITIONS.md mục PHASE OF
PLAY.

## INFERRED vs MEASURED — ranh giới (đọc kỹ, đây là luật trung thực)

- MEASURED: chỉ tọa độ frame, phase label, ball status — đọc verbatim.
- DERIVED: khoảng cách, zone, carrier (body gần bóng nhất), under
  pressure, second-last line — tính từ MEASURED bằng quy tắc đã ghi.
- INFERRED: toàn bộ thought trace, nhãn situation, viability, WHY,
  rejected — tái cấu trúc, không quan sát được. Kể cả khi event
  ghi rõ hành động đã xảy ra (RECORDED), WHY vẫn INFERRED.
- BLANK: thiếu đầu vào thì trống (ball null, không energy, không
  body orientation, không ball height, không xG/xGoT) — không 0,
  không proxy, không đoán (file 62).
- Gate vs flag: gate hỏi "lúc đó có làm được không" (tại event
  frame); flag hỏi "kết quả có đạt expectation không" (cả đoạn).
  Gate GO + flag failed không mâu thuẫn; gate BLOCKED + flag
  success cũng không mâu thuẫn (xem DEFINITIONS.md mục 7).

## Kết quả chạy (đã kiểm chứng)

Timeline thật SoccerTrack 117093 (CROSS→HEADER→PASS→DRIVE→PASS→
DRIVE→SHOT→OUT, 15,4 s): **1 chain, 8 node, branch tại n1 + n2,
end ball out. Gates GO 5, BLOCKED 0, UNKNOWN 3. Flags success 2,
failed 0, BLANK 6. Evaluation: agree 1, diverge 4, no-choice 3.**
Cross t=1.0 và shot t=13.28 UNKNOWN vì ball null tại frame đó;
header GK GO và rơi cho đối thủ (tracking lost → LEFT_36 tại
next event frame); 2 pass đều GO + success (dù đều under
pressure — under pressure không đồng nghĩa sẽ hỏng). Phase
(dạng CẶP, Luật 2): t=1.0 (null, null) — ball null; t=2.88 (LEFT
defensive_transition, RIGHT build_up); t=6.24–7.32 (LEFT
final_third, RIGHT defensive_transition); t=10.12 (LEFT
final_third, RIGHT defensive_organization) — window hết; t=11.96
(LEFT final_third, RIGHT defensive_transition) — defensive side
re-entered transition (loss giữa hai event sample); t=13.28 (null,
null) — ball null; t=14.28 (LEFT restart_defending, RIGHT
restart_taking) — OUT bởi LEFT_27 → RIGHT lấy restart (mô hình cũ
ghi "set_piece cả hai đội" đã SUPERSEDED). Law 2 validation: 155
frame, 0 violation, 33 blank frame (= 33 frame ball-null), 0
unnamed observation. Phân bố cặp: (final_third,
defensive_transition) 66 frame, (final_third,
defensive_organization) 17, (defensive_transition,
attacking_transition) 14 (counter pair thật), (defensive_transition,
build_up) 11, (defensive_organization, build_up) 2,
(restart_defending, restart_taking) 12. Contest pair KHÔNG xuất
hiện trong đoạn thật (đo trực tiếp: 0 frame sau header có bóng xa
mọi cầu thủ trên 3.0 m) — contest vẫn PROVISIONAL, chỉ có test
tổng hợp. Restart → build-up → switch cũng CHƯA quan sát được
trên đoạn thật (OUT 14.28 là event cuối) — chỉ có test tổng hợp.
Diverge 4 = header (header unranked vì aerial unknown), drive ×2
(tie-break order chọn pass), pass 10.12 (evaluation chọn cross
tier 1, cầu thủ chuyền) — ghi rõ là model và cầu thủ bất đồng,
không tuyên bố cầu thủ sai.
File output: `chains-output-soccertrack-117093-real-cross-header-shot.json`.

Timeline mẫu (SAMPLE_ONLY, 10 s): **1 chain, 6 node, end
timeline-end. Gates GO 1, BLOCKED 5, UNKNOWN 0. Flags success 1,
failed 5, BLANK 0. Evaluation: agree 1, diverge 5. Law 2
validation: 101 frame, 0 violation.** 5 BLOCKED phản ánh đúng
flaw đã biết của mẫu (bóng trôi khỏi chân: has_ball 3.73 / 8.67 /
11.54 m; tackle 24.52 m tại event frame) — không phải lỗi chain.
Pass cuối mẫu gate BLOCKED nhưng flag success vì timestamp mẫu
đánh dấu lúc NHẬN (artifact quy ước mẫu, xem DEFINITIONS.md).
Phase mẫu nay ổn định hơn nhờ stable possession rule (MU
possession t=0/2.5/5, BOU t=7/9, MU t=10) nhưng vẫn chỉ mang tính
demo — mẫu scripted không dùng để kết luận phase thật.

## Cái gì còn thiếu / bị chặn (đọc DEFINITIONS.md mục 6 — CHƯA XONG)

Ngắn gọn: energy gate (U1), body orientation (U2), ball height
(U3), shot quality xG/xGoT (U4), keypass (U5), transition class từ
timeline (U6), GK identification trên timeline thật (U7), formation
từ shape module chưa tin cậy (U8 — cấm vẽ 1-1-9/1-8-1 lên UI),
liberation / off-ball run / duel modules (U9), cross/header/press
flag (U10–U12), timestamp mẫu (U13), fatigue trong thought (U14),
offside mirror caveat trên dữ liệu thật (U15), contest evidence
sensitivity — possession flicker cũ ĐÃ FIX (U16), tie-break theo
thứ tự trong cùng tier (U17), transitions chỉ sample tại event
time (U18), set-piece execution không có phase riêng — nay đọc là
post-restart build-up (U19), option coverage chưa đầy đủ (U20),
chuỗi restart → build-up → switch chưa quan sát được trên dữ
liệu thật (U21), cặp contest chưa quan sát được trên dữ liệu thật
(U22), stoppage không có event ghi nhãn là vô hình (U23), contest
neo vào defensive event (U24), frame-label fallback dùng
vocabulary cũ (U25). Mọi verdict đều mang `verdict_scope` ghi rõ
những gì KHÔNG nằm trong scope.
