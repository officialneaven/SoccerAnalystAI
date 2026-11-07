# analysis-modules — bốn module phân tích nhỏ, ghép thành hệ thống lớn

Luật kiến trúc (ba chốt 2026-10-31): **kết hợp logic, đẹp đẽ — một hệ
thống lớn từ nhiều module nhỏ.** Mỗi module dưới đây làm đúng một việc,
giao tiếp qua contract chung (timeline JSON đúng format demo + event đủ
trường), không đọc trộm state nội bộ của nhau, không tính trùng một thứ
ở hai chỗ, và có test riêng chạy độc lập được.

Thư mục này CHỈ chứa tính toán thuần trên timeline JSON. Không sửa
`engine/`, không sửa `viewer-3d/app.js`, `viewer-3d/index.html` hay bất
kỳ file demo nào. UI đọc output của các module này (theo phân công mới:
chat UI Game lo UI, chat này lo engine + số liệu); UI không chạy sim
riêng.

## Chạy

```bash
cd analysis-modules
node --test test/common.test.js test/shape.test.js test/pass.test.js test/pressing.test.js test/flags.test.js
node run-sample.js   # chạy cả 4 module trên timeline mẫu, ghi sample-output.json
```

## Module (một dòng một module)

| Module | Việc | Vào | Ra | Contract / luật |
|---|---|---|---|---|
| `common.js` (helper, không phải module phân tích) | Hình học + quy ước dùng chung: hướng tấn công, zone, box, frame gần nhất, cụm line theo gap, min khoảng cách bóng–đồng đội, lineBroken suy ra | Timeline frame | Số thuần, không I/O | Zone file 61; control reach 3,0 m PROVISIONAL; pressure 3 m file 61/50; progressive 10 m file 50 |
| `shape-from-positions.js` | Shape theo phase từ vị trí: formation lines, width, depth, compactness, rest defence | Frames (x, z, phase, team, ball) | Per (phase, team): formation D-M-A (median), width/depth/compactness (median, mét), rest defence (median, chỉ đội cầm bóng) | File 55 Shape(phase); lines = cụm theo 2 gap lớn nhất; mọi số kèm frames_n (file 62 test 2) |
| `pass-classifier.js` | Đúng MỘT class cho mỗi chuyền | Pass events + frames + ball | Class + subtype + flags + inputs + success; summary: successRate theo class, effectiveShare, sterileShare | File 61: TRANSITION > ESCAPE > FINAL-THIRD > BUILD-UP > PROGRESSION > CIRCULATION; pressEscape là FLAG, không phải class; per90 = BLANK (không có minutes) |
| `pressing-from-trajectory.js` | Episode pressing từ trajectory: approach (thẳng/cong), giảm tốc, containment/committed, solo/coordinated, effective/bypassed/unresolved — CỘNG containment spells (C2 fix, xem dưới) | Frames + ball + pass events | Episodes + spells + summary (effectiveness, bypass rate, solo/coordinated share, kèm mẫu số; spells: count, solo/coordinated, durations — spells KHÔNG gộp vào episode) | File 34: effective chỉ tính cho người giành bóng; bypassed chỉ tính cho presser gần nhất; coordinated = có presser khác trong 5 m lúc episode bắt đầu. Spell (dossier C2/L1/W1): goal-side + 5 m < dist ≤ 15 m + ≥ 10 frame, không bao giờ khép trong 5 m (khép vào là approach, spell candidate bị hủy); spells không có effectiveness (containment là tư thế, không phải thành/bại) |
| `action-flags.js` | Cờ success/failed KÈM kỳ vọng | Events + frames + ball | Mỗi record: action + expectation + outcome + flag + components; không cờ trần | File 54: flag = outcome ≥ expectation; thiếu trường đo thì BLANK, không failed, không đoán |

## Bản đồ module trong hệ thống lớn

```
Dữ liệu vào
  ├─ player DB + club stats (stats thật)
  ├─ tracking thật SoccerTrack (GSR vị trí + BAS event thô)
  └─ video ref (1v1, chuyển động)
        │
        ▼
Engine (chat khác sở hữu — không đụng vào đây)
  sim lõi + ball-physics + pass + gk + team-roles + set-pieces
        │  (nhả event đủ trường: thời gian, phase, đội, cầu thủ,
        │   hành động, x/z, kỳ vọng, kết quả, nguồn)
        ▼
Timeline JSON (đúng format demo: frames 10 fps + events)
        │
        ▼
BỐN MODULE Ở ĐÂY (chạy độc lập, theo bất kỳ thứ tự nào)
  shape-from-positions ─┐
  pass-classifier ───────┼─► JSON output (sample-output.json mẫu)
  pressing-from-trajectory ┤   (mỗi module đọc timeline, không đọc
  action-flags ───────────┘    output của nhau)
        │
        ▼
UI (chat UI Game sở hữu): viewer 3D + demo timeline + gauge V3
  — UI chỉ đọc output engine/số liệu, không chạy sim riêng.
```

## Kết quả chạy trên timeline mẫu (đã kiểm chứng)

Timeline mẫu: `viewer-3d/timelines/mu-bou-sample-buildup-10s.json`
(101 frames, 10 s, SAMPLE_ONLY — không phải dữ liệu thật).
File output đầy đủ: `sample-output.json`.

- **Shape:** MU 4-3-3 ở cả 3 phase (build_up/progression/final_third);
  BOU 4-3-3 ở build_up, 4-5-1 ở progression/final_third. Width MU
  45,5–49,2 m; depth tăng dần 43,3 → 51,9 → 55,8 m khi lên bóng.
  Rest defence chỉ đo cho đội cầm bóng từng frame; phase nào bóng
  lệch làm carrier đổi đội thì note ghi rõ số frame carrier từng đội
  (ví dụ progression: MU 9 / BOU 11).
- **Chuyền (4 đường):** CB1 build-up (failed, bóng gần đồng đội nhất
  3,73 m > 3,0 m), DM build-up (failed, 8,64 m), CM1 progression
  (failed, 11,54 m), LW final-third/general (success, bóng tới chân
  ST 0,00 m). effectiveShare 0,25; sterileShare 0. Không có escape,
  circulation hay transition nào — transition không bao giờ xuất hiện
  với dữ liệu timeline vì không có thông tin giành bóng.
- **Pressing: 0 episode.** Đây là kết quả ĐÚNG, không phải bug (đã
  kiểm chứng độc lập: 0/101 frame có hậu vệ nào trong 5 m của người
  cầm bóng). Mẫu scripted đặt cầu thủ quá thưa; pha tackle của BOU_DM
  ở 9,0 diễn ra khi tackler cách bóng tới 9,42 m. Timeline thật
  (SoccerTrack) mới có pressing đo được.
- **Containment spells (C2 fix): 2 spells trên timeline mẫu**
  (BOU_ST 2,0–4,4 s; MU_CM1 5,9–8,4 s; đều solo) — detector chạy
  được, nhưng mẫu là scripted nên 2 spell này chỉ chứng minh hình học
  đúng luật (goal-side + band + sustained + không khép), không chứng
  minh containment có chủ đích thật. Trên timeline thật 117093:
  **10 spells** (9 coordinated, 1 solo; median 1,6 s; tổng 16,4 s),
  trong đó 5 hậu vệ RIGHT cùng giữ spell lúc 4,2–6,9 s — đúng dạng
  block giữ shape kiểu W1. Episode trên timeline thật KHÔNG đổi sau
  fix: vẫn 33 episode (5 effective, 0 bypassed, 28 unresolved).
- **Cờ (11 records):** 2 success, 8 failed, 1 BLANK. Đáng chú ý:
  chuyền CM1 phá được line (line_broken_component success) nhưng cờ
  chính line_break_pass vẫn BLANK vì keypass không đo được từ timeline
  — đúng luật file 54 (không đo được thì BLANK, không failed).
  Tackle BOU_DM failed: trong 1 s sau tackle, carrier lần lượt là
  MU_LW → BOU_CM2 → MU_ST, không bao giờ là tackler.

## Cái gì còn thiếu / bị chặn (ghi rõ, không giấu)

- **Ball-dependent analysis bị chặn khi ball = null.** Timeline thật
  từ SoccerTrack không có tọa độ bóng từng frame: shape vẫn chạy
  (trừ rest defence), còn pass success, pressing episodes và hầu hết
  cờ action sẽ ra BLANK. Đây là giới hạn của dữ liệu, không phải lỗi
  module — module không bao giờ bịa đường bóng.
- **Transition class không bao giờ xuất hiện** với dữ liệu timeline
  (cần thông tin giành bóng + cửa sổ 5 s; format không có).
- **Keypass không đo được** từ timeline (cần biết hành động tiếp theo
  của người nhận là sút) → cờ line_break_pass luôn BLANK phần keypass.
- **Shot quality (xGoT ≥ xG) không đo được** (không có xG/xGoT trong
  timeline) → cờ sút luôn BLANK.
- **lineBroken là suy ra hình học (PROVISIONAL)**, không phải tag
  lineBroken của sim — file 54 không định nghĩa hình học cho nó.
- **Ngưỡng PROVISIONAL** (ghi rõ trong code): control reach 3,0 m,
  episode pressing radius 5 m, curve ratio 1,15, decel ratio 0,7,
  wide origin 22 m, box 16,5 × 40,32 m (chuẩn Luật bóng đá),
  spell band 5–15 m (outer = file 34 sim radius dưới), spell tối thiểu
  10 frame (~1 s), goalmouth loại trừ 6 m (proxy GK vì format demo
  không có role).
- **Chưa có:** module sút, module tranh chấp tay đôi, module chạy chỗ
  không bóng từ trajectory, module liberation — các module này cần
  định nghĩa kỳ vọng riêng trước khi xây (theo mẫu file 54/61).
