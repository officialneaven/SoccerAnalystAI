# Luật safe key — mọi key đều có key back

Ngày: 2026-10-30. Luật ba chốt: mọi key trong hệ thống đều
phải có safe key để back khi key chính không hoạt động như
thực tế, áp dụng tới từng chỗ nhỏ nhất.
Code: `engine/src/safe-key.ts` (kernel, không dependency,
dùng chung engine + player-database để khỏi 2 bản drift) +
áp dụng vào sim, suitability, progressive, data-engine,
video-decomp, roles, phase-shapes, pipeline + loader chung
`player-database/teams-load.ts` + 3 demo trực tiếp
(data-engine, matrix, roles) + progressive-demo gián tiếp
qua progressive.ts; build-suitability giữ chuỗi sẵn có.
Test: engine 8/8, player-database 19/19 (14 safe-key mới +
5 data-engine cũ). Demo pipeline/data-engine/matrix/roles
chạy lại, số liệu không đổi.
Trạng thái: QC vòng 2 PASS — B1 + NB1–NB4 đều đạt, không
finding còn lại (QC vòng 2 chỉ kiểm các điểm sửa, không
kiểm lại toàn bộ); chưa green_bug_free (chưa LAP-10X).

## Thang fallback thống nhất

exact → alias (tương đương thật) → dạng chuẩn hoá →
terminal. Terminal tuỳ ngữ cảnh, và chỉ có 3 dạng được
phép: default đã có từ trước (attribute 10, anchor giữa
sân), BLANK (không suy ra số), hoặc lỗi to (tổng cân bằng
fail, kind lạ trả ok:false). Hai thứ CẤM:
- Fallback sang key khác nghĩa: g_fb (số FBref) không bao
  giờ là alias của g (số chính thức) — khác nguồn thì
  không phải safe key, đó là trộn nguồn.
- Đoán khi match mơ hồ: hai cầu thủ cùng tên chuẩn hoá mà
  không phân biệt được bằng club thì trả undefined, không
  lấy first match.

Chuẩn hoá = bỏ dấu, thường hoá, bỏ ký tự lạ thành khoảng
trắng ("Benjamin Šeško" → "benjamin sesko"; "build-up" →
"build up"; "Nott'm Forest" → "nott m forest"). So alias
đội so thêm dạng compact ("nottmforest") vì dấu câu tạo
khoảng trắng khác nhau — chính test đã bắt được lỗi này
(xem cuối file).

Key compile-time (union TS, hằng PAIRS, key nội bộ) không
fail ở runtime nên không cần safe key. Luật này chỉ cho
key từ dữ liệu/file/nhập tay — đó là ranh giới có nguyên
tắc, không phải trốn việc.

## Bảng key — primary → safe → terminal

- K1 cầu thủ: uid → tên chuẩn hoá (+club để phân biệt) →
  common_name → full_name → undefined (mơ hồ → BLANK).
- K2 đội: team exact → tên chuẩn hoá → alias 20 đội PL
  (MU/Man Utd/Manchester United, Nottingham/Nottingham
  Forest/Nott'm Forest/Forest, Man City/Manchester City,
  Tottenham/Spurs...) → undefined.
- K3 vị trí: code chuẩn → alias (ST/CF→STC, CDM→DM,
  CAM→AMC, LB→DL, RB→DR, CB→DC, LM→ML, RM→MR, LW→AML,
  RW→AMR, LWB→WBL, RWB→WBR) → giữ nguyên (list miss như cũ).
- K4 anchor sim: ANCHORS exact → SW→DC (sweeper là hậu vệ
  trung tâm) → [50,34] giữa sân (đã có sẵn).
- K5 kickoff STC: STC → cầu thủ dâng cao nhất (không GK)
  → return khi đội không còn ai. TRƯỚC ĐÂY thiếu STC là
  trận kẹt luôn — đây là hành vi đã sửa, có chủ đích.
- K6 GK đối phương: GK → null → gkFactor 1 (đã có sẵn,
  không đổi).
- K7 fouls Map (sim): tên → tên chuẩn hoá (cùng fixture
  nên không đổi hành vi, chỉ chống lệch key tương lai).
- K8 attribute: key chuẩn → dạng chuẩn hoá → default 10
  (đã có sẵn; không có alias thuộc tính khác nghĩa).
- K9 tactic group: group chuẩn → [] → 0 (caller nội bộ chỉ
  dùng group cố định nên guard này thực tế không cháy).
- K10 metric/perf key (data-engine): key PAIRS → dạng chuẩn
  hoá → finite lọc POOL (NB2: finite chỉ lọc pool, không lọc
  giá trị của chính cầu thủ — percentile(undefined)=0,
  percentile(Infinity)=100, chỉ pool rỗng mới NaN; giá trị
  cầu thủ vô cực/undefined vẫn ra perfPct 100/0 theo hành vi
  cũ file 51, ghi nhận để sửa ở vòng data-engine sau, không
  sửa trong vòng safe-key này).
- K11 field sim→contract: dist/distance, keypass/isKey,
  completed suy từ type (pass=true, pass_failed=false) →
  event thiếu trường bắt buộc thì null (dropped, có đếm).
- K12 shot onTarget: sim không ghi → null = BLANK, KHÔNG
  suy từ "saved/missed" (sim gộp hai trường hợp này thành
  một đường đổi quyền kiểm soát).
- K13 video content: exact → chuẩn hoá → THIEU (nhập tay
  khác case/khoảng trắng không rơi thành THIEU oan).
- K14 video phase: exact → compact ("build-up"="buildup")
  → khác compact mới tính là khác phase.
- K15 role: code → tên đầy đủ FM → alias → undefined.
  Regista không có def trong ROLES nên resolve ra undefined
  (không bịa def).
- K16 phase shape: phase chuẩn → compact → undefined
  (caller quyết BLANK, không bịa line).
- K17 team stat (pipeline + loader chung): key chính → alias
  CÙNG SCOPE (g←goals, xg←expected_goals,
  xgot←expected_goals_on_target, npxg←non_penalty_expected_goals,
  xpts←expected_points...) → thiếu hẳn thì NaN → assert tổng
  fail TO (không giấu mất dữ liệu). NB1: "gls" đã bỏ khỏi
  bảng vì là tên cột FBref (khác nguồn như g_fb).
- K18 engine kind: team/player/event → kind lạ → ok:false +
  error. TRƯỚC ĐÂY kind lạ rơi lặng vào nhánh event — đã
  sửa, vì gõ sai kind mà tính toán sai không báo là lỗi
  nguy hiểm nhất của fallback.
- K19 source name (loadbalancer): display-only, không gate
  logic nào → miễn, ghi rõ lý do (không có failure mode).
- K20 event type lạ (analytics): skip (đã có sẵn) → miễn gate.
- K21 percentile rỗng: NaN = BLANK (đã có sẵn).
- K22 field record cầu thủ: không quan sát được biến thể
  tên field nào trong export hiện tại → truy cập trực tiếp
  + guard ?. / ?? đã có; pickField sẵn cho tương lai.

## Những chỗ đã đổi hành vi (khai rõ, không giấu)

1. runEngine kind lạ: từ silent-event thành lỗi to.
2. Kickoff thiếu STC: từ kẹt trận thành giao cho cầu thủ
   dâng cao nhất.
3. positionSuitability vị trí lạ: từ crash (reduce của
   undefined) thành NaN = BLANK.
4. groupScore group lạ: từ crash thành 0.
5. Sim constructor: copy input + resolve position (fixture
   gốc dùng chung không bị sửa). Fixture chuẩn thì output
   không đổi — đã kiểm chứng bằng test + demo chạy lại.

## Kiểm chứng

- Engine 8/8 (thêm test safe key: ST→STC resolve, kickoff
  không STC vẫn có carrier).
- Safe-key 14 test + data-engine 5 test = 19/19.
- Pipeline: tổng vẫn 222/222/2182/2182, prior 0.1017.
- Data-engine demo: Arsenal index 90.0, Chelsea finish
  5.72, MU luck −5.28 — khớp file 51.
- Matrix demo: Bruno delta −41.7/−1.5/+34.3/−2.7/−52.6 —
  khớp file 49.
- Roles demo: Baleba/Mainoo/Ugarte tìm thấy đủ.
- Lỗi test bắt được trong lúc làm: alias "Nott'm Forest"
  chuẩn hoá thành "nott m forest" trong khi key alias viết
  "nottm forest" — đã sửa resolveTeamKey so dạng compact.
  Đây đúng là loại lỗi mà luật safe key sinh ra để chống.

## QC vòng 1 — FAIL (B1) và cách sửa

- B1 (chặn): decisive.ts và challenge.ts đọc trực tiếp
  teams-2026-27.json lúc import, truy cập không guard, ngoài
  mọi lớp safe key — key thiếu sẽ in NaN lặng. ĐÃ SỬA: lập
  loader chung `player-database/teams-load.ts` (fillSafeKeys
  + assert cân bằng G=GA, Sh=ShFaced, throw khi lệch);
  pipeline, decisive, challenge đều dùng loader này.
  Pipeline giữ thêm assert tuyệt đối 222/2182 của snapshot.
  B1 không làm sai số nào hiện tại (mọi row đủ key) — chặn
  ở mức bảo đảm của luật, không phải mức số liệu.
- NB1: bỏ "gls" khỏi TEAM_STAT_ALIASES (lý do như K17).
- NB2: thu hẹp câu K10 như trên (không sửa hành vi file 51
  trong vòng này).
- NB3: thêm alias "Man U" → MU (miss về độ phủ, không phải
  gán nhầm).
- NB4: sửa cách ghi "4 demo" thành pipeline + 3 demo trực
  tiếp + progressive-demo gián tiếp (xem đầu file).

## Gap còn lại

- Cross tags vẫn chưa exercise (fixture không có WBL/WBR)
  — gap từ file 58, không phải của luật này.
- onTarget sim vẫn BLANK: muốn có thì sim phải tách
  "saved/missed" thành saved riêng/missed riêng (việc sim
  tương lai, không làm trong vòng này).
- Field record cầu thủ chưa có bảng alias vì chưa quan sát
  được biến thể — khi có nguồn export khác tên field thì
  bổ sung bảng, không tự bịa trước.
