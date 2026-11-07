# Audit (DRAFT — chưa QC độc lập) — Tactical events log, viewer v6.5

Ngày đo: 2026-11-05 (giờ VN, sau khi ba hỏi "Tactical events log ko tuân thủ cái gì cả" lúc 11:48).
File đo: `~/workspace/your_files/tactical-lab-matchviewer-real-v6-5-motion.html` (12.204.234 byte).
Chuẩn đối chiếu: file 66 (list event), file 54 (cờ), file 61 (pass class), file 62 (7 test thống kê rác), file 87 (luật phase, PROVISIONAL).
Trạng thái bản này: DRAFT do research chuẩn bị — chưa qua QC độc lập, chưa LAP-10X, không phải green_bug_free, không tự sửa file v6.5.

## Kết luận ngắn

Ba nói đúng: log 50 event trong v6.5 **không tuân thủ file 66 ở hầu hết các trường bắt buộc**, và trượt thêm file 54, 61, 62, 87.
Không phải là "thiếu 1–2 trường": trong 13 trường file 66 yêu cầu cho mỗi dòng log, chỉ có 3 trường có đủ dạng dùng được (đồng hồ trận, tên cầu thủ thật khi render, action), 1 trường có một phần (anim), còn lại **0/50 hoặc chỉ nằm trong text ghi chú không có cấu trúc**.

## Số đo (đếm bằng script trên DATA.events thật trong file)

- Tổng event: **50**, `t_rel` 0.0–58.3s, 15 cầu thủ khác nhau.
- Mọi event đều chỉ có đúng 5 key: `t_rel, player, action, note, anim` — không event nào có thêm key nào.
- Phân bố action: press 18, possession_change 7, pass 6, pass_failed 5, dribble 5, shot 2, foul 1, free_kick 1, block 1, corner 1, goal 1, kickoff 1, take_ball 1.
- `anim`: BLANK 39/50; chỉ 6 pass có `Soccer Pass.fbx`, 5 dribble có `Dribble.fbx`.

### Đối chiếu từng trường file 66 (mỗi dòng log bắt buộc: id, match_clock, phase, team, player, action, pass_class, x, z, expectation, outcome_flag, delta_t2, anim, link_frame)

| Trường file 66 | Có trong 50 event | Nhận xét |
|---|---|---|
| id | 0/50 | Không có id dòng nào. |
| match_clock | 50/50 (suy ra) | Không lưu sẵn; render tính từ `window.start_match_s` (1271.87s) + `t_rel`. Đúng giờ. |
| phase | 0/50 | Không event nào mang phase. `phase_counts` chỉ có tổng frame (attacking_transition 301 / organised_attack 250 / progression 50 trên 601 frame) và `frames[]` có `phase_code` từng frame — nhưng log không nối event với phase của frame đó, và màn hình cũng không hiện phase theo event. |
| team | 0/50 (suy ra được) | Không lưu field team; render suy từ `players[].team` qua mã cầu thủ. |
| player | 50/50 (dạng mã) | Lưu dạng mã (`MU_MC1`…), render mới đổi ra tên thật (`Kobbie Mainoo`). Riêng 1 event kickoff có `player: None` — vi phạm file 66 "tên thật, không mã vai trò chung". |
| action | 50/50 | Có, nhưng `pass_failed` tách riêng khỏi `pass`, và `possession_change` / `take_ball` không nằm trong danh sách action tối thiểu file 66. |
| pass_class (file 61) | 0/11 | 11 event pass/pass_failed, **không đường chuyền nào có class** (transition / escape / build-up / circulation / progression / final-third). Render code cũng không có chuỗi `pass_class` nào. |
| x, z | 0/50 | Không event nào có tọa độ. 6 note chuyền có `lead=(x,y)` là tọa độ điểm rơi dự kiến, không phải x,z của event. |
| expectation | 13/50, chỉ trong text | Chỉ 11 chuyền + 2 sút ghi `expectation=…` trong `note` (dạng text, không phải field). 37/50 — toàn bộ 18 press, 7 possession_change, 5 dribble, foul, corner, goal, kickoff… — không có kỳ vọng nào. |
| outcome_flag (file 54) | 13/50, chỉ trong text | Cùng 13 event trên ghi `outcome=success/failed` trong text. 37/50 không có cờ nào — cờ trần / không cờ, đúng điều file 54 cấm. |
| delta_t2 | 0/50 | Không event nào ghi delta tầng 2 (+xG, +keypass…). |
| anim | 11/50 | 39/50 là BLANK. |
| link_frame | 0/50 | Không event nào link tới frame 2D/3D cùng tick (render có click-to-seek theo `t_rel`, nhưng đó không phải link_frame theo file 66). |
| source | 0/50 | Không event nào ghi nguồn (engine/tracking/ghi tay). Footer file chỉ ghi chung "Timeline-v1 ENGINE_OUTPUT". |

## Các vi phạm theo từng file

**F1 — File 66, quy tắc sinh list event: log đang dump toàn bộ timeline thay vì lọc.**
File 66: list chính chỉ gồm event làm đổi thông số tầng 2 hoặc vượt ngưỡng tầng 1; chuyền circulation / di chuyển không bóng bình thường chỉ ở timeline đầy đủ. Log v6.5 đưa cả 50 event lên list chính, gồm 18 press, 7 possession_change, 5 dribble "dribble-only decision". List chính đúng chuẩn cho cửa sổ 60s này chỉ còn khoảng 3–4 dòng: 2 shot (kèm xG/xGoT/G), 1 goal, và các keypass/line-break/press-escape — mà hiện tại **không dòng nào được gắn class hay flag để nhận diện**.

**F2 — File 61: 0/11 chuyền có class.**
Không đo được effectiveShare / sterileShare / successRate theo class. Cũng chưa áp dụng quyết T1 ngày 2026-10-31 (class phase-adjusted + class_file61 giữ lại để audit) — log không có cả hai.

**F3 — File 54: cờ chỉ tồn tại dưới dạng text trong note, và thiếu ở 37/50.**
Ví dụ event 17 (sút phạt 9m): `expectation=0.06 outcome=failed` nằm trong note; event 22 (goal, header từ phạt góc): note chỉ có "header from corner", không có xG/xGoT, không có cờ — bàn thắng là event quan trọng nhất mà lại không có kỳ vọng để đối chiếu. File 54: event không có expectation + outcome thì cờ là BLANK.

**F4 — File 66, press: thiếu 1/3 sân.**
File 66 yêu cầu press ghi người pressing + người bị pressing + 1/3 sân. 18 press chỉ ghi người bị pressing trong note ("on Riccardo Calafiori"), không có vùng sân nào.

**F5 — File 62, 7 test: nhiều số trong note không có nguồn / mô hình / mẫu số.**
`p=0.96`, `control=0.87 ready=0.99`, `attack=84m`, `expectation=0.06/0.15` (xG? của mô hình nào?), `saveProb=0.44`, `pOnTarget=0.44/0.68` — không ghi mô hình, nguồn, ngày chốt (test 6), không gắn phase/vùng/áp lực (test 1), không có kỳ vọng đối chiếu ở 37 event (test 3).

**F6 — File 62, test 5: double-count.**
Cùng một pha bóng sinh nhiều event đếm riêng: t=18.4 có 4 event (shot + block + corner + possession_change); t=30.0 có 7 event cùng tick (shot + goal + kickoff + take_ball + possession_change + 2 press). Bàn thắng được đếm 2 lần: shot ở 30.0 ghi `outcome=success` và goal là event riêng, không có liên kết nào nói đây là cùng một pha.

**F7 — File 87 (PROVISIONAL): phase chỉ có một phía.**
`PHASE_DESC` trong file ghi rõ "Phase từ snapshot engine (phía có bóng)". File 87 luật 1: timeline và event log phải ghi phase state riêng cho từng đội trong cùng một tick; chỉ ghi phase của đội có bóng là chưa đủ để đối chiếu với trận thật. Lưu ý: file 87 vẫn là PROVISIONAL, ☐ Not done — đây là gap cần ghi nhận, không dùng để khóa engine.

**F8 — Nhóm chip "BÌNH LUẬN · NHÓM" không phải là phân loại chiến thuật.**
`EV_GROUPS` trong render chỉ gom theo action (`pass/pass_failed → "Chuyền"`, `press → "Áp sát"`…), không phải nhóm theo phase, class hay tầng 2. Đếm chip (Tất cả 50, Áp sát 18…) là số liệt kê theo file 62, không đổi được quyết định.

## Cái đúng (ghi công bằng)

- Đồng hồ trận suy từ `window.start_match_s` là nhất quán; bàn thắng ở đúng t_rel 30.0 → 21:41 như QC v6.5 đã đo.
- Render đổi mã cầu thủ ra tên thật, và `commentFor()` chỉ diễn giải lại note chứ không bịa thêm nội dung mới.
- Footer ghi rõ nguồn ENGINE_OUTPUT, seed 42, cửa sổ 60s — không giả làm tracking thật.

## Hướng sửa (đề xuất, chưa làm — cần ba duyệt ở chat UI Game)

1. Đổi schema event theo đúng file 66 (thêm id, phase từng đội, team, pass_class, x/z, expectation/outcome_flag dạng field, delta_t2, link_frame, source); event nào thiếu thì ghi BLANK, không suy từ proxy (file 62 test 7).
2. Tách list chính (3–4 dòng theo 6 quy tắc file 66) khỏi timeline đầy đủ 50 event.
3. Gắn class file 61 cho 11 chuyền (kèm class_file61 để audit theo quyết T1), gắn flag pressEscape, gắn phase cho từng event từ `frames[].phase_code`.
4. Gộp các event trùng tick/thuộc cùng một pha (F6) thành một dòng có cờ thành phần (file 54: giữ cả cờ thành phần khi action có 2 phần).
5. Ghi rõ mô hình cho mọi số xác suất trong note (xG model nào, p nào), hoặc chuyển thành BLANK.

## Ghi chú về repo Denoise

Ba dặn tham khảo repos Denoise có state progress đẹp; assistant đã hỏi ba gửi link vì chưa xác định được repo. Research lần này search web "GitHub Denoise state progress" (2026-11-05) cũng không tìm được repo nào nhận diện được là "Denoise" mà ba nói — kết quả toàn là thư viện progress chung (Deno JSR, Go, React). **Không tự chọn một repo lạ làm tham chiếu của ba.** Vẫn chờ ba gửi link; khi có link thì đối chiếu riêng.
