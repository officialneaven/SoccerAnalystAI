# Não Soccer — Danh mục EP (ChatGPT làm não phân tích, bổ sung liên tục)

- Đoạn cũ "Não Soccer" (đã đầy ngữ cảnh, đóng): https://chatgpt.com/c/6aefccb8-b260-83ec-96b0-a62cc86194b7 — 22 tin (11 người dùng + 11 ChatGPT, đếm trực quan từng bong bóng tin nhắn 2026-11-08 21:18–21:34; các lần đếm trước ghi thiếu 20 rồi 18 rồi 16 tin). Đầu đoạn ghi "Tiếp tục từ Viết giả lập bóng đá 2D". Tin người dùng gồm 2 lệnh nội dung ("Tiếp tục so với football manager 2026 2027.", "Chạy ngược về để bổ sung tiếp.") + 1 lệnh mở đầu "Go" + 8 lệnh tiếp tục: "Ok", "Ok", "Ok tiếp tục", "Tiếp tục ko dừng lại.", "Tiếp", "Tiếp tục ko dừng lại", "Tiếp" (10:53), "Tiếp" (12:14).
- Đoạn mới "Não Soccer (1)" (đang chạy): https://chatgpt.com/c/6af00827-c178-83ec-90fe-2b44df4bdde7 — mở 2026-11-08 12:2x bằng nút "Trò chuyện mới" kèm tóm tắt tự động, đã gửi đúng câu "tiếp tục không dừng lại". Baseline lúc mở: 2 tin (1 người dùng + 1 ChatGPT: EP47 đầy đủ + EP48–EP54 + lộ trình EP55–EP60). **13/11/2026 09:49: gửi "tiếp tục không dừng lại" lần 2 (theo lệnh Danny "Tiếp tục" 09:48) → ChatGPT trả 1 tin duy nhất chứa EP55 → EP65 + câu mở EP66, hoàn tất 10:02–10:06. Đoạn hiện có 4 tin (2 người dùng + 2 ChatGPT).**
- LƯU Ý NGUỒN: file này là danh mục + khung mục trích từ lần đọc bằng browser (đoạn cũ ~491KB văn bản), KHÔNG phải toàn văn nguyên văn từng EP. Toàn văn đầy đủ vẫn nằm trong 2 đoạn ChatGPT trên. "Ep33" ba nhắc tới chính là EP33 trong danh mục này (Player Action Execution & Animation-Independent Action State — SỬA 2026-11-08 16:34 theo toàn văn trích: danh mục cũ ghi sai là "Full-Match Scenario Orchestration"), không phải số tin nhắn.
- Trạng thái: giả thuyết PROVISIONAL — chưa đối chiếu/đo kiểm chứng thì không đưa vào engine.

## Cấu trúc đoạn cũ (22 tin: 11 người dùng + 11 ChatGPT — đếm trực quan từng bong bóng tin nhắn 2026-11-08 21:18–21:34, khác với đếm 20 tin ở reply map 18:20–19:19, 18 tin ở 12:57 và 16 tin ở lần đếm bằng text view)

- Tin người dùng: (1) "Go" (8:13); (2) "Tiếp tục so với football manager 2026 2027."; (3) "Chạy ngược về để bổ sung tiếp."; (4) "Ok"; (5) "Ok"; (6) "Ok tiếp tục" (9:23); (7) "Tiếp tục ko dừng lại."; (8) "Tiếp"; (9) "Tiếp tục ko dừng lại"; (10) "Tiếp" (10:53); (11) "Tiếp" (12:14).
- Trả lời ChatGPT: (1) Football Interaction Benchmark Matrix v1.0 (§1–15, toàn văn đã lưu `nao-soccer-fulltext/REPLY-01-benchmark-matrix-v1.md`); (2) bổ sung FM26/FM27; (3) Tactical State & Intervention System (§1–10); (4) đoạn ngắn mở đầu Player-Level Interaction Engine; (5) Player-Level Interaction Engine — đặc tả bổ sung cấp cầu thủ (mục 1–13); (6) EP01 — Build-up vs High Press (mục 14–19); (7) EP02–EP18; (8) EP19–EP28; (9) EP29–EP33; (10) EP34–EP44; (11) EP45–EP47 (chỉ dàn ý EP47).
- ĐÍNH CHÍNH 2026-11-08 12:57: bản tóm tắt lần đọc trước ghi "vòng đời hành động L1–L7, Validation Matrix, Reality Matrix (fm3), Command Contract" và "Player-Level 12.1–12.8" là SAI vị trí — đọc toàn văn trả lời (1) không thấy các phần đó (mục 12 thực tế là "Feature Traceability"); vị trí thật của chúng (nếu có) CHƯA XÁC ĐỊNH — có thể ở trả lời (2)/(3) hoặc đoạn gốc. Không dùng các tên đó cho tới khi xác minh lại. Audit v2 đã làm trên khung cũ — đính chính này là đầu vào cho re-audit v3.

## Danh mục EP01–EP47 (đoạn cũ)

- EP01 — Build-up vs High Press
- EP02 — Positional Attack vs Low Block
- EP03 — Transition & Counterattack
- EP04 — Wing Attack & Defensive Overload
- EP05 — Central Combination & Third-man Interaction
- EP06 — Direct Play & Aerial Contest
- EP07 — Defensive Block & Pressing Trap
- EP08 — Late-game Tactical Adaptation
- EP09 — Set Pieces & Restart Interaction (có chỗ ghi Set Pieces & Restart)
- EP10 — Offside, Advantage, Fouls & Referee Interaction
- EP11 — Goalkeeper as an Integrated Player Agent
- EP12 — Match-wide Multi-agent Coordination & Concurrency
- EP13 — Match Rhythm, Decision Timing & Naturalness
- EP14 — Unified Match Scenario Matrix
- EP15 — Integrated Full-match Stress Test
- EP16 — Feature Integration & Traceability
- EP17 — Acceptance Gates cho toàn bộ engine
- EP18 — Thứ tự triển khai tích hợp
- EP19 — Match Realism Calibration System
- EP20 — Reference Game Benchmark & Behavioural Mapping
- EP21 — Match Data Intelligence & Event Analytics
- EP22 — Player Identity, Attributes & Behavioural Personality
- EP23 — Opponent Behaviour & Tactical Personality
- EP24 — Data Model & State Ownership Contract
- EP25 — Automated Scenario Harness & Simulation Laboratory
- EP26 — Engineering Implementation Contract
- EP27 — Final Engine Acceptance & Release Readiness
- EP28 — Tổng hợp kiến trúc Hybrid 11v11 (kèm tổng kết EP01–EP08)
- EP29 — FULL TECHNICAL SPECIFICATION: SIMULATION TICK 30Hz / Simulation Tick
- EP30 — DETERMINISTIC EVENT SCHEDULER & EVENT LIFECYCLE / Event Scheduler
- EP31 — CONTINUOUS COLLISION, PLAYER CONTACT & BALL CONTACT RESOLUTION / Collision & Contact
- EP32 — BALL PHYSICS, TRAJECTORY & BALL STATE SIMULATION / Ball Physics
- EP33 — PLAYER ACTION EXECUTION & ANIMATION-INDEPENDENT ACTION STATE
- EP34 — Player Locomotion & Biomechanical Movement
- EP35 — Body Orientation, Foot Selection & Contact Geometry
- EP36 — Advanced Dribbling & Ball-Carrying Intelligence
- EP37 — Passing Intelligence & Receiver Synchronization
- EP38 — Shooting, Finishing & Rebound Intelligence
- EP39 — Defensive Engagement, Tackle & Ball Recovery Intelligence
- EP40 — Goalkeeper Decision & Save Execution
- EP41 — Match Officials, Foul, Advantage & Rule Enforcement Integration
- EP42 — Set-piece Execution & Restart Interaction Engine
- EP43 — Full Match Causal Replay, Debugger & Interaction Explorer
- EP44 — Integrated Player-to-Player Communication & Team Coordination
- EP45 — Match Tempo, Possession Rhythm & Natural Flow (khung 45.1–45.14; 45.6 nhận diện 6 kiểu nhịp: Neutralization, Press Recovery Impact, Momentum Surge, Control Decay, Possession Misalignment, Rotation / Unforced Pattern Shift)
- EP46 — Possession Structure, Passing Network & Circulation Intelligence (khung 46.1–46.14; PS01–PS12 + CI01–CI12 + PS-F01–F12 + PS-T01–T20; 8 loại PossessionStructureType; Support Network 9 loại; Passing Network với cạnh có điều kiện). LƯU Ý SỬA V3-A-01/A-02: SP01–SP10 KHÔNG thuộc EP46 — đó là mã Space của Player-Level spec (REPLY-05 §5); WP50–WP54/SP51–SP53 là mã ma (0 hit toàn fulltext).
- EP47 — Spatial Control, Territory Dominance & Zone Ownership (đoạn cũ CHỈ CÓ DÀN Ý, chưa có thân 47.x; toàn văn đầy đủ ở đoạn mới, xem dưới)

## EP47–EP54 (đoạn mới "Não Soccer (1)", trả lời "tiếp tục không dừng lại")

- EP47 — Spatial Control, Territory Dominance & Zone Ownership (đầy đủ 47.1–47.13). Nguyên tắc cốt lõi: quyền kiểm soát khu vực không tính bằng số cầu thủ đứng trong đó, mà bằng khả năng tiếp cận, thời gian phản ứng, hướng cơ thể, áp lực, hỗ trợ, đường di chuyển và khả năng thực hiện hành động có ý nghĩa. Bảng SZ01–SZ10: Dynamic Zone Model, Zone Ownership, Territorial Dominance, Space Denial, Space Creation, Spatial Superiority, Zone Progression, Territory Recovery, Spatial Risk, Spatial Evidence.
- EP48 — Numerical Superiority, Local Overloads & Interaction Advantage (NS01–NS10 + 48.1–48.10). LƯU Ý: tên EP48 ở cuối đoạn cũ được báo trước khác — "Offensive and Defensive Numerical Superiority" — đoạn mới viết lại thành tên trên.
- EP49 — Defensive Line Intelligence, Offside Geometry & Space Behind (49.1–49.10; KHÔNG có bảng DL01–DL10 — chỉ có bảng so sánh Step-up/Drop-off ở 49.4 + bảng DL-F/DL-T). Hàng thủ đánh giá qua vị trí + hành vi tập thể, xử lý 2 lớp: tốc độ và chứa.
- EP50 — Tactical Identity, Player Roles & Behavioral Consistency (50.1–50.9; KHÔNG có bảng TI01–TI09 — chỉ có bảng 4 lớp ở 50.2 + bảng PB-F/PB-T).
- EP51 — Match Rhythm Events, Natural Interruptions & Restart Flow (51.1–51.8; KHÔNG có bảng RE01–RE08 — chỉ có bảng MF-F/MF-T).
- EP52 — Substitution Intelligence, Squad Rotation & In-match Personnel Adaptation (52.1–52.7; mã là SUB-F01–F09/SUB-T01–T12, KHÔNG có SB01–SB07).
- EP53 — Player Fatigue, Load Accumulation & Physical Performance Degradation (53.1–53.8; 8 chiều tải là FL01–FL08, KHÔNG phải FT01–FT08). Nguyên tắc: thể lực không phải một con số mà là quá trình tích lũy trạng thái.
- EP54 — Integrated Interaction Dependency Graph & Cross-System Conflict Resolution (54.1–54.8; nhóm xung đột là XC01–XC12 + bảng XC-F/XC-T, KHÔNG có IG01–IG08; nhãn duy nhất 'Critical Integration Layer').

## Lộ trình EP55–EP60 (bảng trong đoạn mới — ĐÃ ĐƯỢC THAY BẰNG NỘI DUNG THẬT NGÀY 13/11, xem mục EP55–EP65 dưới)

- EP55 — Match Event Causality & Statistical Truth (tiếp theo; "lớp quan trọng để bảo đảm mọi thống kê như pass, interception, tackle, duel, possession, chance và turnover đều phản ánh đúng sự kiện thực tế trong engine, thay vì được tạo ra từ cách diễn giải thiếu nhất quán của từng module")
- EP56 — Player Awareness, Scanning & Attention Budget
- EP57 — Adaptive Opponent Interaction
- EP58 — Team Tactical Memory & Learning
- EP59 — Match Realism Calibration Lab
- EP60 — Full Match Behavioral Acceptance

## EP55–EP65 (đoạn mới "Não Soccer (1)", trả lời "tiếp tục không dừng lại" gửi 09:49 AM 13/11/2026 theo lệnh Danny "Tiếp tục" 09:48)

- Trả lời ChatGPT thứ 2 của đoạn mới: MỘT tin duy nhất chứa EP55 → EP65 liên tiếp, hoàn tất (không còn nút Stop, nhãn "Latest response", ô nhập trống). Đuôi toàn bộ tin: "EP66 tiếp theo: Match Engine Data Architecture & Canonical Schema Registry — chuẩn hóa toàn bộ entity, state, event, intent, contract, version và migration để tránh việc hệ thống ngày càng mở rộng nhưng dữ liệu bị trùng, lệch cấu trúc hoặc hình thành nhiều nguồn sự thật cạnh tranh."
- EP55 — Match Event Causality & Statistical Truth (đầy đủ §55.1–§55.12; toàn văn: `nao-soccer-fulltext/EP55-match-event-causality-statistical-truth.md`). Nguyên tắc cốt lõi: phân biệt Ground Truth (điều thực sự xảy ra) / Event Interpretation (diễn giải) / Statistical Attribution (gán thống kê); mọi thống kê phải truy nguyên được tới bằng chứng vật lý; chạm bóng ≠ kiểm soát bóng (Possession Truth: contact/touch/control/controlled/contested/loose/transfer). EV-F01–F12, EV-T01–T20, gates G1–G3. ĐÃ LẤY BÙ HẾT 13/11 10:48 — toàn văn giờ đầy đủ, không còn chỗ cắt.
- EP56 — Player Awareness, Scanning & Attention Budget — ADD_ONLY · NO_REGRESSION, Perception Intelligence (§56.1–§56.10: 56.1 Mục tiêu; 56.2 Phân biệt Ground Truth và Player Knowledge; 56.3 Attention Budget; 56.4 Scanning Behaviour; 56.5 Perception Memory; 56.6 Attention Switching; 56.7 Awareness Quality; 56.8 Failure Modes; 56.9 Test Matrix; 56.10 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP56-player-awareness-scanning-attention-budget.md` (trích 10:15–10:17 13/11, cả 2 khối code đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: World State biết sự thật; Player Agent chỉ biết những gì perception của chính cầu thủ đó có thể cung cấp; scanning SC01–SC10 phải gắn mục tiêu quyết định; PA-F01–F10, PA-T01–T16.
- EP57 — Adaptive Opponent Interaction & Tactical Counter-Adaptation (§57.1–§57.10: 57.1 Mục tiêu; 57.2 Adaptation Pipeline; 57.3 Opponent Behaviour Pattern; 57.4 Tactical Adaptation Proposal; 57.5 Counter-Adaptation; 57.6 Adaptation Confidence & Delay; 57.7 Adaptation Effectiveness; 57.8 Failure Modes; 57.9 Test Matrix; 57.10 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP57-adaptive-opponent-interaction-tactical-counter-adaptation.md` (trích 10:18–10:19 13/11, cả 2 khối code + sơ đồ pipeline đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: thích nghi hai chiều từ bằng chứng quan sát được (không đọc hidden tactics), có delay từng chặng + chi phí, chống tactical oscillation; OA-F01–F10, OA-T01–T15. (Tên trong lộ trình cũ chỉ là "Adaptive Opponent Interaction".)
- EP58 — Team Tactical Memory & Collective Learning (§58.1–§58.10: 58.1 Mục tiêu; 58.2 Memory Layers; 58.3 Tactical Memory Record; 58.4 Memory Formation; 58.5 Memory Retrieval; 58.6 Memory Sharing; 58.7 Memory Decay & Invalidation; 58.8 Failure Modes; 58.9 Test Matrix; 58.10 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP58-team-tactical-memory-collective-learning.md` (trích 10:19–10:20 13/11, khối code TacticalMemoryRecord đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: phân biệt Player/Unit/Team/Match/Opponent Memory (TM01–TM08); memory chỉ thành hình khi có sự kiện + bối cảnh + kết quả + liên hệ hành vi–kết quả; memory chỉ gợi ý, quyết định vẫn qua perception/candidate/resolver; có decay và invalidation; TM-F01–F08, TM-T01–T11. (Tên trong lộ trình cũ: "Team Tactical Memory & Learning".)
- EP59 — Match Realism Calibration Lab & Causal Benchmarking (§59.1–§59.10: 59.1 Mục tiêu; 59.2 Calibration Dimensions; 59.3 Reference Scenario Library; 59.4 Calibration Method; 59.5 Multi-seed Testing; 59.6 Distribution-based Acceptance; 59.7 Quality Gates; 59.8 Failure Modes; 59.9 Test Matrix; 59.10 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP59-match-realism-calibration-lab-causal-benchmarking.md` (trích 10:21–10:22 13/11, không có khối code, không chỗ cắt). Nguyên tắc cốt lõi: nhiều tính năng ≠ engine tốt; 12 chiều realism CR01–CR12; 18 scenario benchmark CR-S01–S18; sửa lỗi theo root-cause qua causal graph, cấm chỉnh weight che lỗi; chấp nhận theo phân phối (mean/median/P10/P90/P95/variance/outlier/context), không điểm tổng bù trừ; CR-F01–F08, CR-T01–T15. (Tên trong lộ trình cũ: "Match Realism Calibration Lab".)
- EP60 — Full Match Behavioral Acceptance & Simulation Release Contract (§60.1–§60.9: 60.1 Mục tiêu; 60.2 Full Match Acceptance Dimensions; 60.3 Full Match Scenario; 60.4 Full Match Trace; 60.5 Release Decision; 60.6 Definition of Done; 60.7 Failure Modes; 60.8 Final Acceptance Matrix; 60.9 Release Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP60-full-match-behavioral-acceptance-simulation-release-contract.md` (trích 10:23–10:24 13/11, khối code FullMatchAcceptanceManifest đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: lớp chấp nhận toàn engine EP01–EP59 đồng bộ trong một trận hoàn chỉnh (kickoff → full-time, cùng engine + cùng World State, cấm ghép mini-game); 15 chiều FM01–FM15; release decision ACCEPTED/REJECTED/PENDING (cấm tự chuyển PENDING thành ACCEPTED); Definition of Done 12 mục (cấm dùng green_bug_free khi chưa có bằng chứng); Final Acceptance Matrix gom EP01–EP60 thành 10 nhóm; FM-F01–F10. (Tên trong lộ trình cũ: "Full Match Behavioral Acceptance".)
- EP61 — Simulation Performance, Computational Budget & Real-time Scheduling (§61.1–§61.8: 61.1 Mục tiêu; 61.2 Performance Budget; 61.3 Computational Workload; 61.4 Priority Scheduling; 61.5 Spatial Query Optimization; 61.6 Performance Failure Modes; 61.7 Test Matrix; 61.8 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP61-simulation-performance-computational-budget-real-time-scheduling.md` (trích 10:24–10:25 13/11, không có khối code, không chỗ cắt). Nguyên tắc cốt lõi: tối ưu hiệu năng không giảm độ trung thực (cấm âm thầm giảm cầu thủ/tần suất/collision/decision); 30Hz, tick budget 33.333ms, strategic cadence 90 ticks, snapshot 1Hz; workload PC01–PC12; priority P0–P5 (cấm bỏ qua cầu thủ xa bóng nhưng quan trọng — last defender, GK, runner sau lưng phải đánh thức theo dependency graph); PC-F01–F10, PC-T01–T12. (Ngoài lộ trình EP55–EP60 cũ.)
- EP62 — Simulation Determinism, Randomness Governance & Reproducibility (§62.1–§62.8: 62.1 Mục tiêu; 62.2 Randomness Ownership; 62.3 Deterministic Execution; 62.4 Determinism Levels; 62.5 Replay Compatibility; 62.6 Failure Modes; 62.7 Test Matrix; 62.8 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP62-simulation-determinism-randomness-governance-reproducibility.md` (trích 10:26 13/11, khối code RandomStreamDescriptor đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: randomness ≠ không tái lập; cấm global random stream (tách stream theo module/entity, thêm random ở GK không được đổi kết quả phía sau); 5 mức determinism DL1–DL5 (cấm tuyên bố DL4/DL5 khi chưa test thật); replay manifest đầy đủ + migration khi schema đổi; DE-F01–F08, DE-T01–T10.
- EP63 — Match Data Pipeline, Telemetry & Performance Observability (§63.1–§63.8: 63.1 Mục tiêu; 63.2 Telemetry Layers; 63.3 Observability Data Contract; 63.4 Observability Modes; 63.5 Data Retention; 63.6 Failure Modes; 63.7 Test Matrix; 63.8 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP63-match-data-pipeline-telemetry-performance-observability.md` (trích 10:27–10:28 13/11, khối code SimulationTelemetryRecord đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: quan sát xuyên suốt trận (tick nào, module nào, vì sao intent khác bị từ chối, perception gì, state đổi ra sao); 10 lớp telemetry OB01–OB10; dùng version reference/delta/snapshot, cấm ghi lặp toàn bộ World State; 9 chế độ quan sát (EP43 giữ giao diện/logic replay-debugger, EP63 chỉ cung cấp telemetry — cấm tạo debugger thứ hai); OB-F01–F08, OB-T01–T11.
- EP64 — Visual Match Representation, Motion Continuity & Animation Synchronization (§64.1–§64.8: 64.1 Mục tiêu; 64.2 Tách Simulation và Presentation; 64.3 Motion Continuity; 64.4 Animation Selection Contract; 64.5 Visual Interpolation; 64.6 Failure Modes; 64.7 Test Matrix; 64.8 Acceptance Gates). ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP64-visual-match-representation-motion-continuity-animation-synchronization.md` (trích 10:28–10:29 13/11, khối code AnimationPresentationRequest đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: hình ảnh không được trở thành nguồn sự thật thay cho simulation; tách 8 lớp (Simulation → Movement EP34 → Orientation EP35 → Ball EP32 → Action EP33 → Animation Mapping/Interpolation EP64 → Render); transition liên tục phải tôn trọng velocity/acceleration/orientation/balance/contact/commitment/preparation/recovery; interpolation không đổi authoritative state, không teleport, không xuyên bóng; replay 4 chế độ (simulation-accurate / render-smoothed / frame-by-frame / causal overlay); AN-F01–F08, AN-T01–T13.
- EP65 — Integrated Tactical Football Benchmark & Reference-Game Behaviour Mapping (§65.1–§65.4: 65.1 Benchmark Dimensions; 65.2 Reference Mapping Contract; 65.3 Không so sánh bằng cảm giác; 65.4 Acceptance), sau đó là mục "Tiến trình kiến trúc tiếp theo" (EP55–EP65) và câu EP66 tiếp theo nêu ở trên. ĐÃ LƯU TOÀN VĂN: `nao-soccer-fulltext/EP65-integrated-tactical-football-benchmark-reference-game-behaviour-mapping.md` (trích 10:30 13/11, khối code ReferenceBehaviourBenchmark đầy đủ, không chỗ cắt). Nguyên tắc cốt lõi: benchmark hành vi engine với các dòng game FIFA 21 / PES 2021 / eFootball / FC / Football Manager — mục tiêu KHÔNG phải clone cơ chế nội bộ không quan sát được, mà xác định hành vi cần đạt + cơ chế hiện tại + bằng chứng; 10 benchmark dimensions; so sánh pressing phải kiểm tra 9 yếu tố (trigger, hướng ép, cự ly, đồng bộ tuyến, cover shadow, người không pressing, phản ứng người cầm bóng, khả năng thoát, trạng thái sau pressing) — cấm so sánh bằng cảm giác; cấm tuyên bố engine tốt hơn/giống game thương mại khi chưa có dữ liệu so sánh.
- EP66 (tiếp theo, chỉ có câu mở đầu ở cuối tin): Match Engine Data Architecture & Canonical Schema Registry. ĐÃ TRÍCH XONG TOÀN BỘ TIN TRẢ LỜI EP55 → EP65 (11 EP, trích 10:03–10:30 13/11/2026).
