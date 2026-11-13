# DESIGN — Line-hold mechanism on the 4-2-3-1 fixture (T1 + T1b)

- **Cycle:** `cycle-line-hold-2026-11-13`
- **Tasks:** T1 (REQ-LH-01) + T1b (REQ-LH-04) + rework REQ-LH-05/06/07
  (fix round 1, audit vòng 1, 13/11 2026) + fix round 2 (audit vòng 2:
  F-02 phần còn lại + 11 findings mới N-01..N-11, 13/11 2026)
  + fix round 3 (audit vòng 3: 11 findings mới R3-01..R3-11, 13/11 2026)
- **Ref (fixed before round 1):** `SHAPE-LINES-4-2-1-3.md` §1–§2 (tactics chat, READ-ONLY)
  + `CYCLE-README.md` task matrix + instruction mirror 2026-10-16
  (`INSTRUCTION-CHECK.md`)
- **Fixture:** MU 4-2-3-1 vs Arsenal 4-2-3-1 — `engine/fixtures-mu-vs-arsenal.json`
- **Status:** ☐ Not done (design only — no code, no branch, no suite run, no QC yet)
- **Designer:** DESIGNER subagent, 13/11 2026

## 0. Phân rã yêu cầu (C12, 6 nhóm)

| Nhóm | Nội dung |
|------|----------|
| Ai | Implementer (T2, cycle này) + measurer (T3) đọc design này để build; QC độc lập kiểm chứng; Danny chốt các câu hỏi §8 |
| Cái gì | Một cơ chế line-hold duy nhất: đội hình là mạng lưới 21 line; mỗi line có trạng thái theo phase; mạng lưới biến dạng liên tục trong phase mà không đứt |
| Dữ liệu | Graph §1 (21 line, đã kiểm tam giác bằng máy); biến dạng theo phase §3; state machine §4; chuyển động liên tục §5 (T1b); vị trí thật từ snapshot 1 Hz + trace 5 Hz |
| Luật | Luật tam giác (mọi line ∈ ≥1 tam giác); luật phase file 55 (Shape(phase)); luật phase bất đối xứng (mỗi đội tự nhận diện phase từ dữ liệu mình — không suy ra từ đội kia); BLANK — mọi mét/ngưỡng chưa đo từ tracking thật đều để trống |
| Tiêu chí bao trùm (LH-07) | **FOOTBALL SIMULATOR THẬT SỰ là tiêu chí duy nhất chi phối mọi lựa chọn trong design này.** Awareness (LH-05) + prediction (LH-06) không phải tính năng trừu tượng — chúng là thứ thực tế đòi hỏi ở cầu thủ thật, nên engine muốn giống thật thì bắt buộc phải có. Mọi thiết kế (§2A, §3–§6) và mọi đo đạc (§5.7, §6.4) chỉ phục vụ một câu hỏi: trận sim có đá như trận thật không — từng cầu thủ có hành xử như cầu thủ thật không (awareness + prediction theo phase + line)? Không phải stats đẹp, không phải mô hình hay. Thước đo cuối cùng là đối chiếu với video/trận thật, theo từng cầu thủ. Mọi cách diễn đạt nào trong design còn đọc được như "qua cổng số" đều phải hiểu theo nghĩa này — và §5.7/§6.4 đã viết lại cho đúng nghĩa đó (fix round 1). Chỗ nào design đơn giản hóa khác với cầu thủ thật (elegant-but-unreal) thì ghi rõ là giới hạn ở §2A.6, không giấu. |
| Xong | Design này + LAP-10X 10 vòng + fix round 1 (audit vòng 1, 15 findings)
  + fix round 2 (audit vòng 2: F-02 phần còn lại + N-01..N-11)
  + fix round 3 (audit vòng 3: 11 minor R3-01..R3-11)
  + QC độc lập PASS (0 Chặn) |
| Không làm | Không code engine, không branch, không sửa spec tactics, không viewer/UI, không set piece, không đổi phaseAt, không đụng P1 perception / orbit / restart |

## 1. Line graph 4-2-3-1 — 21 line (T1, REQ-LH-01)

### 1.1 Slot → cầu thủ → engine position → anchor

Slot là vai trò trong mạng lưới, không phải mã position của engine. Mapping
cho fixture này (home = MU; away = Arsenal, mirror qua `anchorFor` — mirror
cả x lẫn y, `sim.ts:222`):

| Slot | MU | Arsenal | Engine pos | Anchor (home frame) |
|------|----|---------|------------|---------------------|
| GK | Lammens | Raya | GK | [5, 34] |
| LB | Shaw | Calafiori | DL | [25, 10] |
| LCB | de Ligt | Saliba | DC | [24, 26] |
| RCB | Yoro | Gabriel | DC | [24, 42] |
| RB | Mazraoui | Timber | DR | [25, 58] |
| LDM | Baleba | Zubimendi | DM | [38, 34] |
| RDM | Mainoo | Rice | MC | [52, 34] |
| LW | Rashford | Tzolis | AML | [65, 12] |
| CAM | Bruno | Eze | AMC | [65, 34] |
| RW | Amad | Saka | AMR | [65, 56] |
| ST | Šeško | Havertz | STC | [80, 34] |

**Điểm khác biệt lớn nhất so với spec 4-2-1-3 (ghi rõ, không giấu):**
cặp pivot của fixture này KHÔNG phải hai DM chia trái/phải — nó là một cặp
**so le theo chiều sâu**: DM [38, 34] (sâu) + MC [52, 34] (cao), cả hai đều
đứng giữa (y = 34). Hệ quả:

- Line LDM—RDM là line **dọc** (chiều sâu), không phải line ngang. Tam giác
  LDM—RDM—CAM vẫn đúng về topo, nhưng hình học của nó là tam giác dẹt theo
  trục x ở trạng thái nghỉ — nó chỉ "mở" thành tam giác thật khi hai pivot
  tách nhau theo chiều ngang ở từng phase (§3).
- Việc tách trái/phải của pivot (DM → kênh TG, MC → kênh PG ở phòng ngự có
  tổ chức; DM lùi về G, MC giữ PG ở build-up) là một **biến dạng theo
  phase do design này quy định** (§3), không có sẵn trong anchor. Khoảng tách
  ngang là BLANK (§7).
- Người lùi xuống giữa hai trung vệ ở build-up mặc định là **DM (Baleba /
  Zubimendi)** — anchor sâu hơn ([38,34] so với MC [52,34]). Role chỉ ủng
  hộ trong đúng phase build-up: `roleInPossession` (`team-roles.ts:43-71`)
  cho DM → `BuildUp` CHỈ ở `build_up`; ở `progression` DM → `Progress`,
  ở `organised_attack` DM/MC → `Progress`, ở `attacking_transition` mọi
  outfield → `Attack`. Lựa chọn DM-lùi đứng trên anchor sâu, KHÔNG đứng
  trên tiền đề "DM có BuildUp ở mọi phase tấn công" (tiền đề đó sai ở 3/4
  phase tấn công — sửa fix round 1, F-09). Mirror MC-lùi là biến thể, xem
  Q-01 §8.

### 1.2 Danh sách 21 line (chuyển nguyên topology từ spec 21 line, đổi nhãn slot)

Ba tuyến + GK + pivot + biên + hub — đúng cấu trúc spec §1.1, chỉ đổi tên
slot cho 4-2-3-1 (LW/RW từ tiền đạo thành tiền vệ cánh; LDM/RDM map như §1.1):

| # | Line | Nhóm | # | Line | Nhóm | # | Line | Nhóm |
|---|------|------|---|------|------|---|------|------|
| 1 | GK—LCB | GK | 8 | RCB—RDM | DEF—PIV | 15 | LDM—LW | PIV—W |
| 2 | GK—RCB | GK | 9 | RB—RDM | DEF—PIV | 16 | RDM—RW | PIV—W |
| 3 | LB—LCB | DEF | 10 | LDM—RDM | PIV | 17 | CAM—LW | HUB |
| 4 | LCB—RCB | DEF | 11 | LDM—CAM | PIV—HUB | 18 | CAM—ST | HUB |
| 5 | RCB—RB | DEF | 12 | RDM—CAM | PIV—HUB | 19 | CAM—RW | HUB |
| 6 | LB—LDM | DEF—PIV | 13 | LB—LW | FLANK | 20 | LW—ST | ATT |
| 7 | LCB—LDM | DEF—PIV | 14 | RB—RW | FLANK | 21 | ST—RW | ATT |

Bậc (degree) mỗi slot: CAM 5, LDM 5, RDM 5, LCB 4, RCB 4, LW 4, RW 4,
LB 3, RB 3, ST 3, GK 2. CAM vẫn là hub lớn nhất (5 line), GK ít nhất
(2 line) — đúng bản chất spec §1.1: GK chỉ neo vào 2 trung vệ, pivot + số 10
mới là người giữ mạng lưới.

### 1.3 Triangle check — liệt kê toàn bộ (bằng chứng, không khẳng định suông)

Luật: line A—B hợp lệ ⟺ A và B có ≥1 neighbour chung C (tam giác A—B—C).
Kiểm bằng máy (Python, liệt kê neighbour chung từng line — script chạy
13/11, kết quả dưới đây khớp từng dòng output):

| Line | Tam giác (qua neighbour chung) | Line | Tam giác |
|------|-------------------------------|------|----------|
| GK—LCB | GK—LCB—RCB | LDM—RDM | LDM—RDM—CAM |
| GK—RCB | GK—RCB—LCB | LDM—CAM | LDM—CAM—RDM, LDM—CAM—LW |
| LB—LCB | LB—LCB—LDM | RDM—CAM | RDM—CAM—LDM, RDM—CAM—RW |
| LCB—RCB | LCB—RCB—GK | LB—LW | LB—LW—LDM |
| RCB—RB | RCB—RB—RDM | RB—RW | RB—RW—RDM |
| LB—LDM | LB—LDM—LCB, LB—LDM—LW | LDM—LW | LDM—LW—LB, LDM—LW—CAM |
| LCB—LDM | LCB—LDM—LB | RDM—RW | RDM—RW—RB, RDM—RW—CAM |
| RCB—RDM | RCB—RDM—RB | CAM—LW | CAM—LW—LDM, CAM—LW—ST |
| RB—RDM | RB—RDM—RCB, RB—RDM—RW | CAM—ST | CAM—ST—LW, CAM—ST—RW |
| | | CAM—RW | CAM—RW—RDM, CAM—RW—ST |
| | | LW—ST | LW—ST—CAM |
| | | ST—RW | ST—RW—CAM |

**Kết quả kiểm topo: 21/21 line nằm trong ≥1 tam giác. 0 line không có
tam giác (topo).**

**Kiểm hình học (thêm fix round 1, F-02) — topo là chưa đủ.** Một tam giác
chỉ là phương án chuyền an toàn thật khi nó có diện tích > 0 ở anchor nghỉ
của phase đó (ba điểm không thẳng hàng). Tính theo anchor fixture thật
(`fixtures-mu-vs-arsenal.json`, home frame):

| Tam giác | Diện tích (m²) | Tam giác | Diện tích (m²) |
|----------|---------------|----------|---------------|
| GK—LCB—RCB | 152 | LDM—LW—LB | 467 |
| LB—LCB—LDM | 116 | RDM—RW—RB | 453 |
| RCB—RDM—RB | 228 | RDM—CAM—RW | 143 |
| CAM—LW—ST | 165 | CAM—ST—RW | 165 |
| **LDM—RDM—CAM** | **0 — SUY BIẾN** | LDM—CAM—LW | 297 |

Bảng này liệt kê đúng **10 tam giác duy nhất** (sửa fix round 2, N-08:
bản cũ liệt kê tam giác LB—LCB—LDM hai lần dưới hai thứ tự viết khác
nhau — `LB—LCB—LDM` và `LCB—LDM—LB` là cùng một tập 3 điểm, diện tích
116 m²; hàng trùng đã xóa, không đổi số nào).

Mọi tam giác khác có diện tích > 0 (nhỏ nhất 116 m²). **DEFECT THẬT (ghi
rõ, không giấu): line LDM—RDM chỉ có đúng MỘT tam giác (LDM—RDM—CAM),
và tam giác đó SUY BIẾN ở trạng thái nghỉ — LDM [38,34], RDM [52,34],
CAM [65,34] thẳng hàng trên y=34, diện tích
`|(52−38)(34−34) − (65−38)(34−34)| / 2 = 0`.** Ở trạng thái nghỉ, line
pivot KHÔNG có tam giác chuyền thật nào — đúng lỗi mà luật tam giác sinh
ra để ngăn. §1.1 đã ghi tam giác này "chỉ 'mở' khi hai pivot tách nhau
theo chiều ngang" — nay chốt thành luật:

- **Luật tam giác (hình học):** line A—B hợp lệ ⟺ tồn tại neighbour chung
  C sao cho tam giác A—B—C có diện tích > 0 ở vị trí hiện tại (hoặc ở
  anchor nghỉ của phase, khi kiểm tĩnh). Tam giác suy biến (diện tích 0)
  KHÔNG đếm. **Luật này được đánh giá ĐỘNG trong lúc chạy, không chỉ
  kiểm tĩnh ở anchor (thêm fix round 2, N-01/F-02):** tại mỗi chu kỳ
  `lineHoldTick`, diện tích từng tam giác được tính lại từ vị trí
  PERCEIVED trực tiếp của 3 đỉnh (`triangleArea`, §6.1) và đưa vào
  `lineState()` — một line ở độ dài nghỉ mà tam giác duy nhất của nó suy
  biến tại vị trí trực tiếp sẽ bị tính là NGẮT-đứt, không phải GIỮ (xem
  §4.1 + §4.4 bước 3). Ngưỡng "suy biến" trong lúc chạy là BLANK B-17
  (diện tích tối thiểu tính là mở), không phải đúng 0 — vị trí trực tiếp
  hầu như không bao giờ thẳng hàng tuyệt đối.
- **Khi tam giác pivot mở:** ở organised defence, pivot tách ngang theo
  quy định §3.4 (DM→TG, MC→PG, khoảng tách BLANK B-04) — LDM/RDM/CAM hết
  thẳng hàng, tam giác LDM—RDM—CAM mở thành tam giác thật. Ở build-up,
  pivot lùi + pivot duy nhất so le theo chiều sâu và tách ngang theo bóng
  (§3.1, §5.1) cũng mở nó. Ở các phase còn lại (progression, final third,
  transitions), tam giác pivot mở khi hai pivot tách ngang theo bóng /
  theo trigger của phase — nếu trace cho thấy hai pivot giữ y=34 suốt một
  phase thì line LDM—RDM ở phase đó được ghi là **không có tam giác thật**
  (defect còn mở, đếm vào metric §5.7-P4), không được báo "0 defect".
- **Kết luận sửa lại:** graph giữ nguyên 21 line (không thêm line để vá —
  thêm line là việc của tactics chat / Danny, không phải của design này),
  nhưng **§1.3 cũ kết luận "Không có defect" là SAI và bị rút lại**: có
  đúng 1 defect hình học (LDM—RDM ở trạng thái nghỉ), được quản lý bằng
  luật mở-tam-giác trên + B-04/Q-03. Kiểm tam giác trong code (§6.4 mục 2)
  phải kiểm cả topo lẫn diện tích > 0, không chỉ topo.

Hai line "cứu" của spec (§1.1: LDM—LW, RDM—RW) vẫn là line cứu ở 4-2-3-1:
không có chúng, LB—LW và RB—RW đều mất tam giác (LB chỉ nối LCB/LDM/LW,
LW chỉ nối ST/CAM/LB — không neighbour chung). Ở 4-2-3-1 hai line này còn
quan trọng hơn: LW/RW là tiền vệ phải lùi về phòng ngự, nên LDM—LW /
RDM—RW là đường nối duy nhất giữ cánh gắn với khối giữa khi cánh lùi.

### 1.4 Line theo phase (spec §1.2, thích ứng 4-2-3-1) — KHÁC BIỆT QUAN TRỌNG

| Line phase | Phase | Tam giác khi bật (neighbour chung trong graph thường trực) | Trạng thái ở 4-2-3-1 |
|------------|-------|----------------------------------------------------------|----------------------|
| GK—LDM | Build-up | GK—LDM—LCB | **KÍCH HOẠT** khi pivot lùi (như spec) |
| LDM—RCB | Build-up | LDM—RCB—LCB, LDM—RCB—RDM | **KÍCH HOẠT** khi pivot lùi (chuỗi back 3 LCB—LDM—RCB) |
| LW—LDM | Phòng ngự | LW—LDM—LB, LW—LDM—CAM | **ĐÃ LÀ line thường trực (#15)** — không kích hoạt nữa, chỉ đổi trạng thái: ngắn lại thành GIỮ chịu tải (xem §3.4) |
| RW—RDM | Phòng ngự | RW—RDM—RB, RW—RDM—CAM | **ĐÃ LÀ line thường trực (#16)** — như trên |

Đây là delta thật giữa hai shape: ở 4-2-1-3, LW/RW là tiền đạo nên
LW—LDM / RW—RDM chỉ xuất hiện khi cánh lùi về phòng ngự; ở 4-2-3-1,
LW/RW đã là tiền vệ nên hai line đó thường trực. Hệ quả cho implementer:
**chỉ còn 2 line phase-activated (build-up), không phải 4.** Không được
implement 4 line kích hoạt theo spec cũ — đó là bug chờ sẵn. Mirror
build-up (RDM lùi thay LDM → GK—RDM + RDM—LCB): chỉ dùng khi Q-01 chốt
MC-lùi; mặc định không bật. Hai line mirror có hàng riêng trong ma trận
§3.8 (F-13) nhưng KHÔNG đếm vào "2 line phase-activated" mặc định — tổng
cộng hệ có 2 + 2 mirror-conditional. **Tam giác của 2 line mirror (thêm
fix round 3, R3-05 — để §6.1 `lineState()` có thứ tự `triAreas` cho chúng,
đối xứng gương của 2 line phase qua trục giữa sân):** GK—RDM: [GK—RDM—RCB];
RDM—LCB: [RDM—LCB—RCB, RDM—LCB—LDM]. (Kiểm bằng neighbour chung: GK chỉ
nối LCB/RCB, RDM nối RCB/RB/LDM/CAM/RW → GK—RDM chỉ chung RCB; LCB nối
GK/LB/RCB/LDM → RDM—LCB chung RCB và LDM — đúng ảnh gương của
LDM—RCB—LCB / LDM—RCB—RDM.)

**KHÔNG thêm** (theo spec §1.2, giữ nguyên): GK—LB / GK—RB, LCB—RDM chéo
xa ngoài build-up, ST—LDM/RDM thường trực (ST lùi làm tường là link tình
huống, không phải line đứng).

## 2. Nguyên tắc nền (kế thừa spec §2 + luật phase)

- **Đội hình là MỘT mạng lưới.** Mỗi cầu thủ giữ các line của mình (khoảng
  cách + góc tới từng link). Mạng lưới dịch chuyển + biến dạng theo phase
  nhưng KHÔNG đứt: line nào căng quá hoặc chùng quá là shape lỏng.
- **Awareness về phase** = biết phase hiện tại + line nào của mình đang ở
  trạng thái nào (§4) + di chuyển có mục đích thay vì đứng yên vô tri.
  Đây là **cơ chế lõi, định nghĩa theo từng cầu thủ ở §2A (REQ-LH-05)** —
  §2 chỉ nêu nguyên tắc, §2A mới là model thực thi và đo lường. §2A có
  HAI tầng (REQ-LH-06): awareness (biết lúc này) + prediction (đoán trước
  rồi đón trước). Cả hai tầng đều phục vụ một tiêu chí duy nhất (REQ-LH-07):
  từng cầu thủ hành xử như cầu thủ thật. Đối chiếu thực tế: video thật
  đứng yên 7.5%, receiver static 17.1%, recvDisp median 2.3 m; engine
  nhánh P1 đứng 27–46% — các số này là **mốc tham chiếu từ video thật**
  (§5.7-P), KHÔNG phải cổng số để tuning cho qua (§6.4).
- **Kênh:** T = trái, TG = trái-giữa, G = giữa, PG = phải-giữa, P = phải.
  **Line:** GK / DEF / MID / CAM / ATT. Vị trí ghi theo kênh + line,
  KHÔNG ghi mét cụ thể — mọi mét là BLANK (§7). Biên mét của 5 kênh là
  BLANK B-22 (§7.1): 4 mốc y trên trục rộng 68 m (home frame, `PITCH_WIDTH`,
  `sim.ts:166`) — cho tới khi B-22 đo xong, "nằm ở kênh TG" chỉ là kiểm
  định tính theo nhãn §3, chưa phải kiểm bằng mét (sửa fix round 3, R3-06).
- **Phase là cặp bất đối xứng:** mỗi đội nhận diện phase từ dữ liệu chính
  mình (possession + ball position + regain recency của mình). Không bao giờ
  suy ra phase đội mình từ phase đội kia; hai đội không bao giờ cùng một
  phase state.
- **Quyết định dùng PERCEIVED, đo đạc dùng TRUE:** một cầu thủ giữ line
  theo vị trí **đồng đội mà nó cảm nhận được** (`perceivedMate` — P1
  substrate, `sim.ts:605`), không bao giờ theo tọa độ thật. Đo lường /
  audit line-state dùng tọa độ thật từ snapshot. Cầu thủ không được "nhìn
  trộm" state nội bộ của đồng đội hay đối thủ.
- **BLANK không phải là đứt:** line có đầu mút BLANK (track chưa tin cậy)
  thì trạng thái tính từ role prior (adjusted anchor) và gắn cờ blank —
  nó ở GIỮ-theo-prior, KHÔNG được kết luận CĂNG hay NGẮT. Unknown là
  nửa-mở, không phải đứt (cùng logic FIX-STEP7 F2: unknown → cap, không
  → 0 hay 1). Line đó cũng không đóng góp lực kéo cho cả hai đầu mút
  trong chu kỳ đó (§4.4 bước 6, §6.2 — thêm fix round 3, R3-03).

## 2A. Per-player model — HAI tầng: awareness + prediction (REQ-LH-05 + LH-06, chi phối bởi LH-07)

> Đây là **cơ chế lõi của design này** (fix round 1, F-01). Mọi section
> khác (§3 biến dạng, §4 state machine, §5 chuyển động, §6 contract) chỉ
> là cách tầng này được tính + đo + build. Không có bảng/model nào ở đây
> thì design chỉ là mô tả đội hình, không phải cơ chế. Tiêu chí chi phối
> (LH-07): từng cầu thủ phải hành xử như cầu thủ thật — awareness +
> prediction theo phase + line là thứ thực tế đòi hỏi, không phải tính
> năng trừu tượng.

### 2A.0 Vòng lặp per-player (mỗi cầu thủ, độc lập)

```
MỖI LẦN microDecide CỦA CẦU THỦ p (stagger tick % 6 === playerIndex % 6):
  L1 AWARENESS:
    1. p nhận biết phase hiện tại của đội mình (phaseAt của đội mình —
       KHÔNG suy từ đội kia, §2) + teamRole của mình (refreshTeamRoles).
    2. p nhận biết trạng thái các line CỦA MÌNH (mỗi line có p là đầu mút):
       độ dài + trạng thái từng line, tính từ vị trí PERCEIVED của đầu kia
       (perceivedMate — xem §4.4 về perceiver).
    3. p quyết định: GIỮ / CĂNG / CHÙNG / DI CHUYỂN theo vai trò phase
       của mình (§2A.1) → intent kind + intentTarget (§6.2).
  L2 PREDICTION (chạy trên cùng lượt microDecide, sau L1):
    4. p dự đoán: phase TIẾP THEO + điểm đến của bóng + nước đi tiếp theo
       của đồng đội/đối thủ — từ mental map P1 (§2A.3).
    5. p quyết định đón trước: di chuyển TRƯỚC khi sự kiện xảy ra (đón
       bóng / đón phase / đón đường chạy) — KHÔNG chờ phase đổi rồi mới
       phản ứng (§2A.2).
    6. Nếu dự đoán sai: p đã di chuyển sai hướng → line vỡ / tam giác mất
       / chạy chỗ sai (§2A.4) — sai lầm này được ghi vào trace, không giấu.
  KHỐI ĐỘI HÌNH = TỔNG của 11 vòng lặp này (§2A.5). Không có "bộ điều khiển
  đội" nào dời cả khối cùng lúc — khối dịch chuyển vì từng cầu thủ dịch
  chuyển theo phase + line của mình.
```

### 2A.1 Tầng 1 — AWARENESS (REQ-LH-05, nền bắt buộc)

**Định nghĩa:** cầu thủ biết (a) phase hiện tại của đội mình, (b) vai trò
của mình trong mạng lưới ở phase đó (teamRole + vị trí kênh/line, §3),
(c) trạng thái từng line của mình (GIỮ/CĂNG/CHÙNG/KÍCH HOẠT/NGẮT, §4).
Không biết một trong ba = thiếu awareness.

| Slot | Nhận biết (perceives) | Quyết định (decides) | Thể hiện trong chuyển động |
|------|----------------------|---------------------|--------------------------|
| GK | Phase + GK—LCB/RCB (2 line duy nhất); bóng ở third nào | Neo: trượt ngang theo bóng, dâng lên khi block dâng (SK-1) | GK tách khỏi DEF khi progression/final third (line CĂNG); ở lại khi build-up (GIỮ) |
| LB / RB | Phase + 3 line của mình (CB, pivot, cánh); bóng đổi cánh? | FB dâng theo cánh khi có bóng; bó vào khi mất bóng; bắt kịp cánh khi cánh lùi | LB—LW co/giãn theo nhịp FB–cánh; FB dâng trước khi back 3 ổn định = tái lập sai thứ tự (§5.1d) |
| LCB / RCB | Phase + 4 line (GK, CB kia, pivot); CB kia bị kèm? | Giữ chuỗi back; tách rộng đón bóng ở build-up; dâng theo block ở progression | LCB—RCB mở khi pivot lùi; GK—CB căng khi CB dâng mà GK ở lại |
| LDM (DM sâu) | Phase + 5 line (nhiều nhất cùng CAM/RDM); bóng ở flank nào; CB nào bị kèm | Lùi thành back 3 ở build-up; tách TG ở organised defence; neo rest defence | LDM—RDM là line dọc dài nhất build-up; pivot không tách ngang ở phòng ngự → MID 4 giả (Q-03) |
| RDM (MC cao) | Phase + 5 line; pivot lùi là ai; bóng ở đâu | Pivot duy nhất ở build-up; so le cao/thấp ở progression; tách PG ở phòng ngự | RDM—CAM / RDM—RW nối MID–ATT–cánh; RDM không dạt rộng ở att. transition → mất phương án switch |
| LW / RW | Phase + 4 line (FB, pivot, CAM, ST); mình là MID hay ATT ở phase này | Giữ cao ghim ở build-up; lùi về MID ở phòng ngự; bung biên ở att. transition | LW không lùi → MID 4 chỉ có 3 người; cánh pressing mà pivot không lên → LDM—LW đứt trước (§5.5e) |
| CAM | Phase + 5 line (hub lớn nhất); mình là số 10 hay tiền đạo thứ hai | Nối MID–ATT (lùi nối ở progression); pressing đầu ở def. transition; chuyền đầu tiên ở att. transition | CAM không lùi nối → LDM/RDM—CAM chùng tới NGẮT; CAM pressing mà pivot không lên → cầu nối đứt (§5.5e) |
| ST | Phase + 3 line (CAM, LW, RW); mình có tam giác không | Ghim hàng thủ; lùi làm tường (link tình huống, không phải line đứng); chạy thẳng ở att. transition | ST chạy quá xa mà CAM không theo → CAM—ST NGẮT-đứt, ST đơn độc (§5.6e) |

**Awareness đo bằng gì (§5.7-P1):** với từng cầu thủ, từng phase, chỉ
bằng **độ lệch giữa chuyển động thực của cầu thủ và chuyển động kỳ vọng
theo vai trò phase + line của họ** (bảng trên): vector kỳ vọng (hướng +
độ lớn, BLANK B-14 cho tới khi đo từ tracking thật) so với vector thực.
**P1(a) cũ — ĐÃ BỎ (sửa fix round 2, N-02):** bản cũ ghi P1(a) là "phase
mà cầu thủ 'tin'" rồi tự nhận nó "luôn đúng theo định nghĩa" — đó là
một mục đo rỗng (vacuous): phase lấy từ `phaseAt` của đội mình theo định
nghĩa nên không có gì để chấm, và toàn bộ P1 dồn lên mục (b) mà mục (b)
lại không có luật phân loại. Từ nay P1 **chỉ có một mục đo duy nhất**
(phân loại chuyển động dưới đây); "biết phase hiện tại" vẫn là một phần
của ĐỊNH NGHĨA awareness (mục (a) trong định nghĩa ba điểm trên) nhưng
không phải một mục đo có điểm — nó là tiền đề do `phaseAt` cung cấp, và
awareness được chấm bằng **hành động đúng với phase đó**, không phải
bằng "đoán đúng phase".

**Luật phân loại P1 (thêm fix round 2, N-02 — hai measurer khác nhau phải
phân loại cùng một lần di chuyển giống nhau):** với mỗi lần đánh giá
(**một lượt microDecide của cầu thủ — 6 tick, từ lượt stagger này tới lượt
stagger tiếp theo của chính cầu thủ đó**; sửa fix round 3, R3-08: bản cũ
để T3 tự chốt giữa "một lượt microDecide" và "một đoạn phase", nên D_MIN
đổi cả bậc độ lớn theo cửa sổ và hai measurer có thể phân loại khác nhau
dù B-18 đã đo xong — nay cửa sổ chốt trong design, T3 không tự chọn),
gọi **v_exp** = vector chuyển động kỳ vọng (B-14), **v_act** = vector
chuyển động thực trong cùng cửa sổ, **θ** = góc giữa v_act và v_exp,
**r** = |v_act| / |v_exp| (tỉ lệ độ lớn). Phân loại theo thứ tự kiểm tra
sau — chỉ một nhãn cho mỗi lần đánh giá:
1. **không di chuyển:** |v_act| < D_MIN (ngưỡng độ dịch chuyển tối thiểu
   trong cửa sổ đánh giá — BLANK B-18).
2. **sai hướng:** |v_act| ≥ D_MIN và θ > θ_OK (ngưỡng góc — BLANK B-18).
3. **chậm:** |v_act| ≥ D_MIN và θ ≤ θ_OK và r < r_OK (ngưỡng tỉ lệ độ lớn
   — BLANK B-18).
4. **đúng hướng:** |v_act| ≥ D_MIN và θ ≤ θ_OK và r ≥ r_OK.
Ba ngưỡng θ_OK / r_OK / D_MIN đều là BLANK (B-18) — không đặt số ở v1,
nhưng luật phân loại (thứ tự kiểm tra + công thức θ/r) đã chốt nên hai
người đo cùng một trace sẽ cho cùng một nhãn khi B-14 VÀ B-18 được đo
xong — cửa sổ đánh giá nay cũng đã chốt (một lượt microDecide, 6 tick)
nên claim này đứng: không còn bậc tự do nào để hai measurer phân loại
khác nhau ngoài v_exp (B-14: vector kỳ vọng — hướng + độ lớn) và chính
ba ngưỡng B-18. (Sửa fix round 4, R4-06: bản cũ chỉ ghi "khi B-18 được
đo xong" và "ngoài chính ba ngưỡng B-18" — sai, vì phân loại P1 cần cả
v_exp (B-14) lẫn ba ngưỡng: hai measurer đã có B-18 nhưng dùng v_exp
đoán khác nhau vẫn phân loại cùng một lần di chuyển khác nhau.)

**"Thứ hạng độ lớn" (định nghĩa, thêm fix round 2, N-02):** ở v1, khi
B-14 chưa đo được số tuyệt đối, báo cáo P1 nêu **thứ hạng của |v_act|
trong tập 11 cầu thủ CÙNG ĐỘI, CÙNG PHASE** (11 slot §1.1, xếp hạng 1
= dịch chuyển lớn nhất trong phase đó). Không xếp hạng chéo đội (hai
đội có phase khác nhau, §2), không xếp hạng chéo phase, không xếp hạng
theo vai trò riêng lẻ — một tập xếp hạng duy nhất: 11 cầu thủ của đội
mình trong cùng một phase. **Không có metric awareness nào ở cấp đội**
— mọi số đều per-player rồi mới tổng hợp để đọc (tổng hợp là chẩn đoán,
không phải tiêu chí — §5.7).

### 2A.2 Tầng 2 — PREDICTION (REQ-LH-06, tầng trên awareness)

**Định nghĩa:** cầu thủ giỏi hơn awareness thì **đoán trước** rồi di
chuyển TRƯỚC khi sự kiện xảy ra — ba loại đoán, theo thứ tự khó dần:

| # | Đoán cái gì | Quyết định đón trước | Thể hiện trong chuyển động |
|---|------------|---------------------|--------------------------|
| P-a | **Phase tiếp theo** — phase sắp đổi (vd sắp mất bóng → sắp phải counter-press; sắp đoạt bóng → sắp bung) | Dịch chuyển về vị trí của phase TIẾP THEO trước khi phase đổi (vd pivot lùi dần về vị trí phòng ngự khi thấy đợt tấn công sắp hỏng; FB hạ thấp dần khi thấy bóng sắp mất) | Cầu thủ đã ở gần vị trí phase mới tại tick phase đổi (độ trễ tái lập ≈ 0); ngược lại, cầu thủ phản ứng sau phase đổi thì phải chạy bù — trace thấy một cú "giật" sau đổi phase |
| P-b | **Điểm đến của bóng** — bóng sẽ tới đâu (đường chuyền sắp tới, bóng bật ra, bóng dài qua đầu) | Di chuyển tới điểm đến TRƯỚC khi bóng tới (đón bóng — meeting the ball) thay vì chờ bóng tới rồi mới chạy | Receiver đã di chuyển về phía lead point trước kick (P1-REC anticipation); GK/CB đã dịch về phía bóng sẽ rơi trước khi bóng tới |
| P-c | **Nước đi tiếp theo của đồng đội / đối thủ** — đồng đội sắp chạy chỗ đâu, đối thủ sắp xuyên tuyến / đổi cánh đâu | Di chuyển để đón đường chạy đó (đón run — meeting the run): pivot dạt rộng TRƯỚC khi CAM chuyền switch; FB bó vào TRƯỚC khi đối thủ đổi cánh | Line nối với người sắp chạy đã CĂNG theo hướng chạy trước khi người đó chạy; block nghiêng (shear) trước khi bóng đổi cánh |

**Prediction theo vai trò (mỗi vai trò đoán mạnh nhất ở loại nào):**

| Slot | Đoán mạnh nhất | Ví dụ đón trước |
|------|---------------|-----------------|
| GK | P-b (điểm rơi bóng dài / sút xa) | Dâng ra cắt góc trước khi sút (depth theo danger, DESIGN-P1 §4b) |
| LCB / RCB | P-a (sắp mất bóng → sắp phải lùi) + P-c (đối thủ sắp xuyên tuyến) | Lùi về vị trí rest defence TRƯỚC khi mất bóng — rest defence phải đã ở đúng chỗ trước khi mất bóng (§5.3c) |
| LB / RB | P-c (cánh đối phương sắp đổi cánh / chồng biên) | Bó vào / dâng lên trước khi bóng đổi cánh |
| LDM / RDM | P-a (phase sắp đổi) + P-b (điểm đến của bóng recycle) | Pivot dạt rộng làm phương án switch TRƯỚC khi CAM cần chuyền (§5.6); pivot lùi về back 3 khi thấy CB sắp bị kèm |
| LW / RW | P-b (bóng sẽ tới chân mình / khoảng trống sau lưng FB) | Chạy chỗ đón bóng trước khi chuyền được thực hiện (receiver anticipation, P1-REC) |
| CAM | P-a + P-b + P-c (hub — đoán cả ba) | Chuyền đầu tiên lên trước ngay khi đoạt bóng (TR-2); lùi nối TRƯỚC khi pivot bị kèm |
| ST | P-b (bóng sẽ tới đâu trong vòng cấm) + P-c (CB đối phương sắp dâng) | Chạy thẳng lên TRƯỚC khi CAM chuyền (att. transition, §5.6b) |

**Prediction đo bằng gì (§5.7-P2):** với từng cầu thủ: (a) **độ sớm**
(lead time) — cầu thủ bắt đầu di chuyển đón trước sớm hơn sự kiện bao
nhiêu tick (sự kiện = đổi phase / kick / bắt đầu run của người khác);
(b) **tỉ lệ đoán đúng** (hit rate) — trong các lần cầu thủ di chuyển đón
trước, bao nhiêu lần sự kiện đoán trước thực sự xảy ra đúng như đoán
(đúng phase / đúng điểm đến trong BLANK mét / đúng hướng run), bao nhiêu
lần đoán sai; (c) **độ chính xác điểm đến** — khoảng cách giữa vị trí cầu
thủ đón và vị trí sự kiện thực tế xảy ra. Chân trời đoán (horizon) và
ngưỡng "đúng" đều là BLANK (B-15/B-16) cho tới khi đo từ tracking thật —
không đặt số ở v1. Đo per-player, per-role, per-phase; không gộp thành
một số đội.

### 2A.3 Nền P1 Perception — kế thừa, không xây lại (REQ-LH-06)

Tầng prediction xây TRÊN P1 step 6 (mental map + anticipation store),
không xây cơ chế cảm nhận/đoán mới từ đầu. Bảng phân biệt **reuse** vs
**mới**:

| Thành phần P1 (đã có trong engine) | Dùng cho tầng prediction ở đây | Trạng thái |
|---|---|---|
| Mental map: `PlayerPerception` — ball/mates/opps tracks + `estimatedPosition` (dự đoán vị trí từ vận tốc đã quan sát) — `perception.ts`, `PerceivedTrack` | Nền của mọi đoán P-a/P-b/P-c: cầu thủ đoán từ vị trí ƯỚC LƯỢNG của người khác, không phải tọa độ thật | REUSE — không đổi |
| Scan intervals theo position (DM/MC/AMC 1.7 s, DC 2.0 s, FB 2.25 s, winger 2.6 s, ST 2.85 s, GK 1.0–2.5 s) — `perception.ts: scanIntervalSeconds` | Tần suất cập nhật mental map — cầu thủ đoán từ map cũ bao lâu thì map stale (độ sớm của prediction bị giới hạn bởi scan interval) | REUSE — không đổi |
| `halfLifeSeconds` + `isBlank` + BLANK fallback về role prior (adjusted anchor) — `perception.ts` | Khi track BLANK, cầu thủ đoán từ prior (anchor), không đoán từ tọa độ thật; prediction trên track BLANK phải gắn cờ blank | REUSE — không đổi |
| Anticipation store: Sim-level `this.anticipation: { players, side } \| null` (`sim.ts:1776`), `anticipationContext` (`:1781`), `updateAnticipation` (`:824`), `buildAnticipationStore` (`:871`), `scorePassTargets` (`:3121`) | Nền của P-b (đón bóng): store = tập receiver mà carrier dự kiến chuyền tới — receiver trong store đã di chuyển đón trước kick (cap 1.5 m cumulative, `m2EntryX/Y`) | REUSE + MỞ RỘNG (xem dưới) |
| `anticipationHoldTicks` counter (`sim.ts:1797`) | Đếm thời gian receiver chờ (HOLD) sau khi cap anticipation hết — diagnostic cho P-b | REUSE |
| `perceivedMate(c, m, tick)` (`sim.ts:605`) | Nền của L1: vị trí đồng đội mà cầu thủ cảm nhận được | REUSE — không đổi |
| **MỚI — `LinePrediction` (line-hold, §6.1):** dự đoán phase tiếp theo + điểm đến bóng + run tiếp theo, tính từ line-state hiện tại + mental map | Mở rộng store P1 (chỉ biết "carrier sẽ chuyền cho ai") thành dự đoán 3 loại P-a/P-b/P-c cho MỌI cầu thủ (không chỉ receiver) | **MỚI (T2 build)** — dùng `anticipation` + `scorePassTargets` làm input, không thay chúng |
| **MỚI — prediction trace:** ghi (cầu thủ, loại đoán, tick đoán, tick sự kiện, đúng/sai, độ sớm) vào `lineHold` result field (§6.1) | Đo §5.7-P2 — P1 không ghi prediction trace này | **MỚI (T2 build)** |

**Ranh giới cứng:** line-hold KHÔNG sửa perception substrate (scan,
half-life, BLANK, `perceivedMate`) và KHÔNG sửa anticipation store
(`updateAnticipation`, `buildAnticipationStore`, cap 1.5 m) — xem §6.3.
Nó chỉ ĐỌC store + mental map và ghi thêm prediction trace của riêng nó.
Nếu prediction cần tín hiệu mà P1 không có (vd xác suất đổi phase), đó
là BLANK/gap mở, không phải lý do sửa P1 trong cycle này.

### 2A.4 Failure modes — thiếu awareness / đoán sai thì sao

**Thiếu awareness (tầng 1) — cầu thủ không biết lúc này:**

| Vai trò thiếu | Dấu hiệu trong trace (per-player) | Hệ quả cho khối |
|---|---|---|
| Pivot không tách ngang ở organised defence | LDM/RDM giữ y≈34 suốt phase; tam giác LDM—RDM—CAM diện tích ≈ 0 (§1.3) | MID 4 giả — chỉ 3 người thật, half-space TG/PG hở (Q-03) |
| Cánh không lùi về MID ở phòng ngự | LW/RW giữ y cao khi đội mất bóng; LDM—LW / RDM—RW dài bất thường | MID 4 đứt thành 2 cặp; biên hở sau lưng cánh |
| CAM không lùi nối ở progression | LDM/RDM—CAM chùng tới N trong khi đội vẫn có bóng | MID–ATT đứt; CAM đơn độc giữa hai tuyến |
| FB không bắt kịp cánh | LB—LW / RB—RW CĂNG kéo dài, FB ở lại sau | Cánh đơn độc ở biên; không có tam giác biên |
| GK không dâng theo block | GK—LCB/RCB CĂNG kéo dài ở progression/final third | Khoảng trống sau lưng CB không ai cover; sweeper-keeper không xảy ra |
| ST/CAM không theo nhau | CAM—ST NGẮT-đứt; ST đơn độc giữa 2 CB đối phương | Không có tam giác tấn công = không có phương án chuyền an toàn |

**Đoán sai (tầng 2) — cầu thủ đoán trước nhưng sai, và cái giá phải trả:**

| Loại đoán sai | Cầu thủ di chuyển sai thế nào | Cái giá (ghi vào trace) |
|---|---|---|
| P-a sai: đoán phase đổi nhưng phase KHÔNG đổi (vd pivot lùi về phòng ngự trong khi đội vẫn giữ bóng tấn công) | Cầu thủ rời vị trí phase hiện tại về vị trí phase đoán trước | Line của cầu thủ đó CĂNG/NGẮT-đứt trong khi các line khác vẫn GIỮ — khối méo một phía; tam giác chứa cầu thủ đó mất (ghi line nào + tick nào) |
| P-a sai ngược: KHÔNG đoán phase đổi (phản ứng sau) | Cầu thủ đứng yên tới khi phase đổi rồi mới chạy bù | Cú "giật" sau đổi phase: độ trễ tái lập dài; line cầu nối CĂNG đột ngột (§5.5/§5.6) |
| P-b sai: đón sai điểm đến của bóng | Receiver chạy về điểm đón sai; bóng tới điểm khác | Receiver không nhận được bóng (NOT_REACHED); line receiver–carrier NGẮT-đứt; đội mất bóng ở vị trí receiver đã bỏ |
| P-c sai: đón sai đường chạy (vd pivot dạt rộng đón switch nhưng CAM chuyền ngược lại) | Cầu thủ dạt về hướng sai, bỏ vị trí thật | Half-space / lane mà cầu thủ bỏ lại hở; đối thủ khai thác đúng khoảng đó (ghi lane nào) |
| P-c sai: đoán đối thủ đổi cánh nhưng đối thủ KHÔNG đổi | FB bó vào / dâng lên sai phía | Biên thật hở; line biên phía thật CĂNG tới NGẮT-đứt |

**Nguyên tắc ghi:** mọi lần đoán sai đều ghi đủ 4 trường vào trace —
(cầu thủ, loại đoán, vị trí đón sai, hệ quả line/tam giác nào vỡ) — để
T3 chỉ ra được **ai** đoán sai và **đắt thế nào**, không gộp thành "tỉ
lệ đoán sai của đội". Đoán sai không phải lỗi cấm — cầu thủ thật cũng
đoán sai; lỗi là đoán sai mà trace không thấy, hoặc design giấu đoán sai
dưới số aggregate.

### 2A.5 Khối di chuyển ra sao — tổng của 11 quyết định

- Không có lệnh "cả khối dịch lên 10 m". Khối dịch lên vì: ST + CAM +
  LW/RW (tầng 1: vai trò ATT ở phase mới) di chuyển lên trước, pivot
  (tầng 2: đoán phase sắp đổi) đã dịch lên theo, FB (tầng 1: bắt kịp
  cánh) dâng sau, CB (tầng 1: chờ bóng an toàn) dâng cuối, GK (tầng 2:
  đoán bóng sẽ ở cao) dâng ít nhất. Thứ tự này (§5.2b) LÀ thứ tự các
  cầu thủ quyết định, không phải thứ tự một bộ điều khiển ra lệnh.
- Khối vỡ cũng vậy: khối vỡ thành 2 mảnh (§5.1e) vì FB + RDM + CAM
  (quyết định dâng) đi trước trong khi back 3 + pivot lùi (quyết định ở
  lại) không đi — hai nhóm quyết định ngược nhau, line cầu nối LB—LCB /
  LDM—RDM là nơi hai quyết định đó va nhau và đứt.
- Vì vậy đo khối (§5.7) luôn bắt đầu từ đo từng cầu thủ (§5.7-P1/P2)
  rồi mới đọc ra hình khối — không đo khối trước rồi suy ra cầu thủ.

### 2A.6 Giới hạn so với cầu thủ thật — ghi rõ, không giấu (LH-07)

| Đơn giản hóa trong design này | Khác cầu thủ thật ở đâu | Ghi chú |
|---|---|---|
| Phase lấy từ `phaseAt` (luật cứng: possession + vị trí bóng + regain 150 tick) | Cầu thủ thật nhận diện phase từ cả trăm tín hiệu (ngôn ngữ cơ thể, tiếng hô, thói quen đối thủ) — không chỉ 3 tín hiệu | `phaseAt` không đổi ở v1 (§6.3); prediction P-a là lớp bù cho sự thô này, nhưng P-a cũng chỉ đoán từ 3 tín hiệu đó + mental map |
| Line-state v1 tính theo độ dài tương đối so với đầu phase (§6.1) | Cầu thủ thật biết "khoảng cách đúng" tuyệt đối theo kinh nghiệm, không so với đầu phase | Đã ghi caveat ở §6.1 (ghi cả độ dài tuyệt đối vào trace để fit L0 sau) |
| Độ dài line = trung bình 2 chiều perceived (§4.4) | Cầu thủ thật chỉ biết line từ phía mình — không có "trung bình 2 chiều" | Đây là lựa chọn đo lường của design (để implementer tính được), không phải khẳng định về nhận thức thật — ghi rõ để khỏi đọc thành "cầu thủ biết cả hai chiều" |
| Prediction P-a/P-b/P-c đoán từ mental map + line-state (tín hiệu có trong engine) | Cầu thủ thật đoán từ cả tín hiệu ngoài engine (huấn luyện viên chỉ đạo, thói quen cá nhân của đối thủ cụ thể) | Các tín hiệu ngoài engine là BLANK vĩnh viễn trong scope này — prediction trong sim chỉ tốt tới mức tín hiệu trong engine cho phép |
| Mọi cầu thủ cùng một luật awareness/prediction (không có khác biệt cá nhân) | Cầu thủ thật khác nhau về anticipation, vision, decisions (FM attributes: anticipation, decisions, off the ball…) | Khác biệt cá nhân là việc v2+ (dùng attributes trong fixture làm input) — v1 cố tình đồng nhất để đo được cơ chế trước, đo người sau |

## 3. Biến dạng theo phase — thích ứng từ spec §2 sang 4-2-3-1

Mỗi phase: vị trí từng slot theo kênh + line, trạng thái từng line.
Trạng thái viết tắt: **G** = GIỮ, **C** = CĂNG, **H** = CHÙNG (ngắn lại),
**K** = KÍCH HOẠT, **N** = NGẮT. Định nghĩa trạng thái xem §4; chuyển động
LIÊN TỤC trong phase xem §5 (T1b).

### 3.1 Build-up — có bóng, 1/3 sân nhà → shape 3-3-1-3

- Vị trí: DEF: LCB (TG), LDM lùi xuống (G, giữa 2 trung vệ), RCB (PG);
  MID: LB (T, dâng lên), RDM (PG, pivot duy nhất), RB (P, dâng lên);
  CAM (G); ATT: LW (T), ST (G), RW (P) — giữ cao ghim hàng thủ đối phương.
  (Mirror: RDM lùi thay LDM thì đổi vai trò 2 pivot — chỉ khi Q-01 chốt.)
- Line: **K:** GK—LDM + LDM—RCB (chuỗi back 3 LCB—LDM—RCB);
  **C:** LB—LW, RB—RW (FB dâng lên, cánh giữ cao — kênh biên dài ra),
  LB—LCB, RB—RCB (FB tách khỏi DEF), LCB—RCB (back 3 mở rộng khi LDM
  lùi xuống giữa — khoảng trực tiếp LCB—RCB dài ra dù chuỗi qua LDM vẫn
  ngắn), LDM—RDM (line dọc dài nhất khối giữa — pivot duy nhất RDM bị
  kéo theo bóng trong khi pivot lùi neo ở back 3), LDM—CAM, LDM—LW
  (LDM sâu, CAM/cánh cao);
  **G:** GK—LCB, GK—RCB, LCB—LDM, RDM—CAM,
  CAM—LW/ST/RW, LW—ST, ST—RW, RDM—RW.
  (Sửa vòng LAP-10X R1: LDM—RDM và LCB—RCB trước đây ghi G là sai —
  §5.1 nói rõ LDM—RDM căng đầu tiên trong khối giữa khi bóng sang biên
  xa, và LCB—RCB dài ra khi LDM lùi xuống giữa.)
- Người sau bóng: GK + 3 DEF + RDM = 5; đối thủ để lại 2 tiền đạo → đúng
  luật plus-one RD-1: luôn hơn đối phương 1 người.
- Khác 4-2-1-3: RDM ở đây là MC (Mainoo/Rice) — pivot duy nhất cao hơn
  hẳn, không phải pivot ngang hàng; line LDM—RDM ở phase này là line dọc
  dài nhất trong khối giữa (xem §5.1: nó căng đầu tiên khi bóng luân
  chuyển sang biên xa).

### 3.2 Progression — có bóng, giữa sân → shape 2-4-1-3

- Vị trí: DEF: LCB (TG), RCB (PG); MID: LB (T), LDM (TG), RDM (PG),
  RB (P); CAM (G, giữa các tuyến); ATT: LW (T), ST (G), RW (P). Cả mạng
  lưới dịch lên ~1/3 sân; LDM/RDM so le (một cao một thấp) thay vì ngang
  nhau — **đây là phase mà cặp pivot so le theo chiều sâu của fixture
  này khớp tự nhiên nhất**: DM thấp + MC cao, không cần ép tách ngang.
- Line: **C:** GK—LCB, GK—RCB (GK ở lại, 2 CB dâng lên — sweeper-keeper
  SK-1), LCB—LDM, RCB—RDM (khoảng DEF—MID dài ra);
  **H:** LB—LW, RB—RW (FB bắt kịp cánh), LDM—CAM, RDM—CAM (MID—ATT nén
  lại khi CAM lùi nối — sửa vòng LAP-10X R1: trước đây ghi G, mâu thuẫn
  §5.2(b)(3));
  **G:** LDM—RDM, CAM—LW/ST/RW, chuỗi back 4 ngang,
  LDM—LW, RDM—RW.
- Khoảng trống lớn nhất nằm giữa GK và DEF (GK cao dần — vẽ GK tách khỏi
  DEF, line GK—CB căng rõ).

### 3.3 Tấn công có tổ chức — 1/3 cuối sân → shape 2-2-6

- Vị trí: DEF: LCB (TG), RCB (PG); HOLD: LDM (TG), RDM (PG); hàng 6:
  LB (T), RB (P), LW (T), CAM (G), RW (P), ST (G). Phân rã hàng 6 thành
  đúng 4 class (file 55): **2-2-2** (3 cặp theo kênh: LB+LW, CAM+ST,
  RB+RW — tấn công biên), **3-3** (LW+ST+RW ghim, LB+CAM+RB hỗ trợ —
  tấn công tổng lực), **4-2** (LW+CAM+RW+ST dứt điểm, LB+RB giữ width +
  bóng hai), **2-4** (ST+CAM mũi nhọn, 4 người bao quanh — chơi qua
  trung lộ). Class đổi theo từng đợt tấn công, không cố định cả phase.
- Line: **C:** GK—LCB, GK—RCB (GK cao nhất, làm lớp cuối), LCB—LDM,
  RCB—RDM (khoảng rest defence — hàng 6 dài ra);
  **H:** mọi line trong hàng 6 (chuyền phối hợp cự ly ngắn);
  **G:** LDM—RDM (nền của rest defence).
- **Lý do cho 6 cell C còn lại ở cột Final third của ma trận (thêm fix
  round 1, F-15):** LB—LDM, RB—RDM, LDM—LW, RDM—RW, LDM—CAM, RDM—CAM
  đều = C vì chúng là **line cầu nối giữa khối HOLD (2 CB + 2 pivot ở
  lại) và hàng 6 (dâng cao)**: hàng 6 đẩy lên 1/3 cuối trong khi HOLD neo
  ở sau, nên mọi line nối HOLD ↔ hàng 6 đều dài ra so với L0 của phase.
  Ngược lại, line NỘI BỘ trong HOLD (LDM—RDM) giữ G và line NỘI BỘ trong
  hàng 6 CHÙNG (H) — chỉ line cầu nối mới CĂNG. Đây là cùng một lý do cho
  cả 6 cell, ghi một lần ở đây để ma trận truy được.
- Rest defence: **4 người (2 CB + 2 pivot)** — box phẳng, KHÁC RD-3
  (2 CB + FB bó vào + DM). Đo rest defence bằng 2 số theo P2-3: RD-(a)
  số người goal-side, RD-(b) số người trong lane sút / cover — ghi cả
  2 số, không gộp.
- Khác 4-2-1-3: cánh vào hàng 6 từ vị trí MID (thấp hơn tiền đạo 4-2-1-3
  khoảng nửa tuyến) nên line LB—LW / RB—RW ngắn hơn lúc nhập hàng 6 —
  chúng CHÙNG từ G → H thay vì CĂNG rồi mới chùng (xem §5.3).

### 3.4 Phòng ngự có tổ chức — mất bóng, đã về shape → shape 4-4-2

- Vị trí: DEF: LB (T), LCB (TG), RCB (PG), RB (P); MID: LW (T), LDM
  (TG), RDM (PG), RW (P); ATT: CAM (G, thành tiền đạo thứ hai), ST (G).
  **Đây là phase mà 4-2-3-1 khớp tự nhiên nhất**: LW/RW đã là tiền vệ
  nên về MID là về đúng vị trí gốc, không phải "lùi" như tiền đạo
  4-2-1-3; CAM đổi vai trò trong cùng line ATT thành tiền đạo thứ hai.
- Line: **G (chịu tải, ngắn):** chuỗi back 4 (LB—LCB—RCB—RB), chuỗi MID 4
  (LW—LDM—RDM—RW — nối qua LDM—LW, LDM—RDM, RDM—RW), LDM—RDM, CAM—ST
  (cặp tiền đạo, cự ly ngắn), LB—LW / RB—RW thành line dọc DEF—MID
  (ngắn lại, **H** so với khi có bóng);
  **N (N-rest, xem §4.1):** LDM—CAM, RDM—CAM (CAM đã là tiền đạo, xa
  pivot — line này tắt theo phase, không tham gia tam giác ở phase này,
  không đếm vào triangle-break);
  **G:** GK—LCB, GK—RCB.
- **Tách ngang pivot (quy định mới của design này):** ở phase này DM →
  kênh TG, MC → kênh PG. Không có tách này thì MID 4 chỉ có 3 người thật
  (LW + 2 pivot chồng nhau ở G + RW) và half-space hai bên CAM hở.
  Khoảng tách là BLANK (§7).
- Compact: mọi line ngắn lại **theo nghĩa tuyệt đối so với các phase tấn
  công** (độ dài tuyệt đối của cùng một line ở organised defence ngắn hơn
  ở progression/final third). 4 cell C ở cột Org. defence của ma trận
  (CAM—LW, CAM—RW, LW—ST, ST—RW) KHÔNG mâu thuẫn với câu này: C có nghĩa
  là dài hơn **L0 của chính phase phòng ngự** — cặp tiền đạo + cánh tách
  ngang để cover width trong khi block sau lưng co lại, nên line trước
  dài hơn mức nghỉ phòng ngự của chính nó, dù tuyệt đối vẫn ngắn hơn khi
  tấn công (sửa fix round 1, F-14). Line ngang (back 4, MID 4) là quan
  trọng nhất — giãn ra là lọt half-space (LD-1: block thấp bảo vệ
  half-space bằng nhân đôi/nhân ba).

### 3.5 Chuyển đổi phòng ngự — vừa mất bóng, 0–8s → counter-press

- Vị trí: 3–4 người gần bóng nhất ập vào bóng (links tới bóng ngắn lại
  rất nhanh); rest defence giữ: 2 CB + pivot xa bóng (3 người sau bóng);
  2 FB bó vào trong.
- Line: **G:** LCB—RCB, LDM—RDM (lõi rest defence không được đứt);
  **C:** line từ nhóm pressing tới rest defence (khoảng hở rủi ro — nếu
  pressing vỡ, đối phương khai thác đúng khoảng này);
  **H mạnh:** line giữa các presser với nhau (cụm pressing co lại quanh bóng).
  Burst 5–8s rồi reset về shape (GP-3); quá 5–8s không đoạt lại → rớt về
  4-4-2 (§3.4). **Đồng hồ burst là `defPhaseClock` riêng (§3.6, §6.1) —
  `phaseAt` chỉ trả `defensive_transition` trong 150 tick (5 s), nên giây
  6–8 của burst không có tín hiệu nào khác ngoài đồng hồ này (sửa fix
  round 1, F-03).**
- CAM: pressing đầu tiên nếu mất bóng ở cao, cover nếu mất bóng ở thấp.
- Khác 4-2-1-3: LW/RW pressing từ vị trí MID nên cụm pressing hình thành
  nhanh hơn (ít mét phải chạy hơn) nhưng cũng dễ vỡ hơn nếu cánh pressing
  mà pivot không lên kịp — line LDM—LW / RDM—RW là cầu nối đầu tiên đứt
  (xem §5.5).

### 3.6 Chuyển đổi tấn công — vừa đoạt bóng, 0–10s → bung ra

- Vị trí: hàng 3 bung lên sau lưng hàng thủ (TR-2: pressing → đoạt bóng
  → chuyền thẳng lên ngay); CAM là người chuyển đổi (chuyền đầu tiên lên
  trước); 2 pivot dạt rộng làm phương án chuyển hướng (SW-1); back 4 giữ
  nguyên cho tới khi đợt tấn công đã hình thành.
- Line: **C:** CAM—LW, CAM—ST, CAM—RW (người chạy đi xa), LDM—RDM (mở
  rộng làm phương án switch);
  **G:** chuỗi back 4, GK—LCB, GK—RCB.
- Cửa sổ đo: 10 giây đầu sau đoạt bóng (TR-1/TR-2; lỗ hổng 5 vẫn mở —
  chưa có tỉ lệ thành công đo được, không bịa).
- **Đồng hồ phase (quy định của design này, §6.1):** engine `phaseAt`
  chỉ trả `attacking_transition` trong 150 tick (5 s) rồi chuyển theo vị
  trí bóng; cửa sổ tấn công của spec là 10 s. Line-hold giữ đồng hồ riêng
  `ticksSinceRegain` (0–300 tick) và coi 0–10 s là một regime, KHÔNG sửa
  `phaseAt` (nó nuôi events + roles).
- **Đồng hồ defensive transition — mirror của attack (thêm fix round 1,
  F-03):** `phaseAt` cũng chỉ trả `defensive_transition` trong 150 tick
  (5 s) (`sim.ts:1629-1642`, `recentRegain = tick - lastPossessionTick
  <= 150` áp cho cả hai phía), trong khi burst counter-press GP-3 dài
  5–8 s. Line-hold giữ đồng hồ riêng thứ hai `defPhaseClock`
  (`tick - lastPossessionTick`, 0–240 tick) và coi 0–8 s sau mất bóng là
  một regime: 0–150 tick = `phaseAt` còn trả `defensive_transition`;
  150–240 tick = `phaseAt` đã trả `organised_defence` nhưng burst vẫn
  đang chạy (giây 6–8) — chỉ `defPhaseClock` mới phân biệt được hai trạng
  thái này. Burst kết thúc ở tick BLANK trong [150, 240] (B-13); quá tick
  đó không đoạt lại → rớt về 4-4-2 (§3.4, §5.5c). KHÔNG sửa `phaseAt`.

### 3.8 Ma trận trạng thái đầy đủ — 25 line × 6 phase (thêm vòng LAP-10X R1; +2 mirror fix round 1)

**LUẬT REST-vs-TRANSIENT (chốt fix round 1, F-04 — áp dụng nhất quán toàn
design): ma trận này là trạng thái NGHỈ (rest state) của từng line trong
từng phase — trạng thái line quay về và ở phần lớn thời gian trong phase.
§5 (T1b) mô tả các EXCURSION NHẤT THỜI (transient) khỏi trạng thái nghỉ
khi có trigger (bóng đổi cánh, pressing, đổi third): excursion đi khỏi
rest rồi quay về rest, và chỉ excursion mới được mô tả bằng trạng thái
khác ma trận. Khi §5 và §3.8 khác nhau trên cùng line/cùng phase thì §5
là transient, §3.8 là rest — không phải mâu thuẫn. Hai trường hợp cụ thể
đã sửa cho khớp luật này: §5.1(b)(1) GK—CB CĂNG là transient lúc CB tách
rộng đón bóng (rest = G); §5.4(b) MID/back xa CĂNG + CAM—ST CHÙNG là
transient shear khi bóng đổi cánh (rest = G).** Mọi line trong mọi phase
đều có trạng thái ở đây — §3.1–§3.6 chỉ là lời văn, bảng này mới là nguồn
sự thật cho implementer. Ký hiệu: **G** GIỮ, **C** CĂNG, **H** CHÙNG,
**K** KÍCH HOẠT, **N** NGẮT (phase line tắt, hoặc line thường trực tắt
theo phase = N-rest, §4.1). `*` = phụ thuộc vai trò trong phase (presser
hay không, xem §5.5/§5.6) — không có trạng thái tĩnh duy nhất cho cell đó.

| Line | Build-up | Progression | Final third | Org. defence | Def. transition | Att. transition |
|------|----------|-------------|-------------|--------------|-----------------|-----------------|
| GK—LCB | G | C | C | G | G | G |
| GK—RCB | G | C | C | G | G | G |
| LB—LCB | C | G | C | G | G | G |
| LCB—RCB | C | G | G | G | G | G |
| RCB—RB | C | G | C | G | G | G |
| LB—LDM | C | G | C | G | C* | G |
| LCB—LDM | G | C | C | G | G | G |
| RCB—RDM | C | C | C | G | G | G |
| RB—RDM | C | G | C | G | C* | G |
| LDM—RDM | C | G | G | G | G | C |
| LDM—CAM | C | H | C | N | C* | C |
| RDM—CAM | G | H | C | N | C* | C |
| LB—LW | C | H | H | H | H* | C |
| RB—RW | C | H | H | H | H* | C |
| LDM—LW | C | G | C | G | H*/C* | C |
| RDM—RW | G | G | C | G | H*/C* | C |
| CAM—LW | G | G | H | C | H* | C |
| CAM—ST | G | G | H | G | G | C |
| CAM—RW | G | G | H | C | H* | C |
| LW—ST | G | G | H | C | G | C |
| ST—RW | G | G | H | C | G | C |
| GK—LDM (phase) | K | N | N | N | N | N |
| LDM—RCB (phase) | K | N | N | N | N | N |
| GK—RDM (phase, mirror) | K† | N | N | N | N | N |
| RDM—LCB (phase, mirror) | K† | N | N | N | N | N |

† Mirror build-up (thêm fix round 1, F-13): chỉ bật khi Q-01 chốt MC-lùi
(RDM lùi thay LDM → GK—RDM + RDM—LCB, §1.4); mặc định hai hàng này = N
ở mọi phase và hai hàng GK—LDM / LDM—RCB giữ nguyên như trên. Mirror đổi
vai trò hai pivot nên các cell bất đối xứng build-up (LDM—CAM = C /
RDM—CAM = G) đổi cho nhau khi mirror bật.

Đọc bảng: (1) cột Build-up: LDM—CAM = C còn RDM—CAM = G — bất đối xứng
vì LDM lùi sâu, RDM là pivot duy nhất; mirror đổi hai cell này cho nhau.
(2) cột Org. defence: LDM—CAM / RDM—CAM = N là trạng thái **dự kiến**
theo phase (N-rest, §4.1) — CAM đã là tiền đạo thứ hai; line ở N-rest
KHÔNG tham gia tam giác ở phase đó và KHÔNG đếm vào triangle-break (xem
§4.1: tam giác CAM—LW—LDM không tồn tại ở organised defence, CAM—LW chỉ
còn dựa vào CAM—LW—ST). (3) hai cột transition có cell `*`: implementer
KHÔNG được hard-code trạng thái tĩnh cho các cell này — trạng thái tính
theo vai trò pressing/burst của từng đầu mút tại tick đó (§5.5/§5.6).

### 3.9 Ngoài phạm vi

- Set piece (phạt góc, phạt trực tiếp, ném biên tấn công): shape riêng,
  chưa đưa vào hệ phase này — BLANK (gap mở của file 55, §Gap 3). Trong
  set piece, line-state đóng băng ở trạng thái trước set piece và gắn cờ
  `frozen`; không kết luận gì về shape trong set piece.
  **Đã implement fix round 7 (2026-11-13, audit vong-07 F-09):**
  `lineHoldTick` đóng băng khi `restartPending` còn sống (bóng chết chờ
  đá restart — gồm corner, indirect_fk, throw_in, goal_kick,
  dropped_ball), giữ state + `lenPhaseStart` + `lastPhase` trước set
  piece, sample mang cờ `frozen`, pull = [0,0] trong cửa sổ đóng băng.
  Cửa sổ đóng băng CHỈ là lúc bóng chết — đường bóng sau cú đá (vd pha
  treo bóng từ phạt góc) không đóng băng. **Contract gap (ghi nhận, không
  giấu):** §6.1/§6.2 không hề đưa freeze vào contract implement — freeze
  chỉ tồn tại ở §3.9 + Q-05 — nên v1 (đúng contract) không có freeze;
  vòng fix này implement theo §3.9/Q-05 và ghi gap lại đây để vòng sau
  đưa freeze vào contract §6.1 cho khớp.
- **Mất hub (CAM vắng mặt — chấn thương / thẻ đỏ):** graph giả định
  11v11 với CAM là hub 5 line. Nếu CAM vắng, hub mất và graph phải nối
  lại (LW—ST—RW thành tuyến trên không có hub) — **ngoài phạm vi v1**,
  chưa thiết kế. Ghi nhận là giới hạn mở, không phải là thiết kế (thẻ đỏ
  trong engine hiện chỉ RECORDED ONLY, 10v11 chưa implement).
- Mọi cự ly bằng mét, tốc độ, ngưỡng trigger: BLANK (§7).

## 4. Line-state machine (C11 — flow trước code)

### 4.1 Trạng thái

Mỗi line (21 thường trực + 2 phase + 2 mirror, §3.8) có MỘT trạng thái tại mỗi thời điểm,
tính theo **độ dài hiện tại so với độ dài nghỉ của line đó ở phase đó**
(`L0[line][phase]` — toàn bộ BLANK, §7) và theo **đồng hồ phase**:

| Trạng thái | Ý nghĩa | Điều kiện (dạng luật, chưa có số) |
|-----------|---------|----------------------------------|
| GIỮ | Line giữ khoảng cách + góc nghỉ của phase | độ dài trong băng quanh L0; góc lệch nhỏ |
| CĂNG | Line dài ra so với nghỉ — shape đang giãn về phía đó | độ dài trên băng trên của L0; vẫn còn trong tam giác (chưa đứt) |
| CHÙNG | Line ngắn lại so với nghỉ — shape đang co về phía đó | độ dài dưới băng dưới của L0 |
| KÍCH HOẠT | Line theo phase đang bật | chỉ 2 line build-up (§1.4); bật khi pivot lùi + bóng ở 1/3 sân nhà |
| NGẮT | Line tắt (phase line hết phase) HOẶC line thường trực tắt theo
  phase (N-rest) HOẶC line thường trực bị kéo quá ngưỡng đứt (mất tam
  giác) | phase line: khi rời phase; line thường trực N-rest: khi phase
  quy định tắt (§3.8); line thường trực NGẮT-đứt: line mất mọi tam giác
  HÌNH HỌC đang hoạt động ở vị trí TRỰC TIẾP (diện tích từng tam giác
  tính lại mỗi chu kỳ `lineHoldTick` từ vị trí perceived — §4.4 bước 3,
  §6.1 `triangleArea`); độ dài vượt ngưỡng đứt (B-02) chỉ là tín hiệu
  nghi ngờ, KHÔNG phải điều kiện đủ để kết luận đứt. **Phạm vi (thêm fix
  round 3, R3-05): NGẮT-đứt chỉ áp cho line THƯỜNG TRỰC. Line phase /
  mirror được MIỄN khỏi luật hình học khi đang KÍCH HOẠT** — trạng thái
  KÍCH HOẠT ghi một sự thật theo phase (pivot đã lùi), không phải một
  khẳng định về tam giác chuyền; ghi đè nó thành NGẮT-đứt sẽ xóa tín
  hiệu kích hoạt và đếm trùng một lỗi hình học vào một line vốn chỉ tồn
  tại theo phase. Diện tích tam giác của line phase đang KÍCH HOẠT vẫn
  được ghi vào trace (§4.4 bước 5) và báo cáo như cảnh báo hình học ở
  P4b (§5.7 — mục báo cáo bắt buộc, §6.4 mục 9; thêm fix round 4,
  R4-04: bản cũ chỉ ghi "ở P4" trong khi P4 không có field/format nào
  cho cảnh báo này) (chẩn đoán, không đếm vào triangle-break). Khi line phase không
  kích hoạt thì nó là NGẮT-phase, hình học không còn ý nghĩa |

**Ba nghĩa của NGẮT — phân biệt trong log, không gộp (sửa fix round 1,
F-06):** `NGẮT-phase` (bình thường, line phase tắt đúng lúc — chỉ 2+2
line phase §1.4/§3.8); `NGẮT-rest` (bình thường, line THƯỜNG TRỰC tắt
theo phase — ở v1 chỉ LDM—CAM / RDM—CAM ở organised defence, vì CAM đã
là tiền đạo thứ hai); `NGẮT-đứt` (lỗi shape — line thường trực mất mọi
tam giác, phải đếm vào metric triangle-break, §5.7). Chỉ `NGẮT-đứt` là
lỗi; hai loại kia là trạng thái dự kiến.

**Line ở N có còn trong tam giác không (F-06 — chốt): KHÔNG.** Một line
ở trạng thái N (bất kể NGẮT-phase hay NGẮT-rest) không tham gia tam giác
nào ở phase đó: mọi tam giác cần cạnh đó đều coi như không tồn tại trong
phase đó, và sự vắng mặt đó KHÔNG phải triangle-break. Hệ quả trực tiếp:
ở organised defence, CAM—LW chỉ còn dựa vào tam giác CAM—LW—ST (tam
giác CAM—LW—LDM mất vì cạnh LDM—CAM ở N-rest); CAM—RW tương tự (chỉ còn
CAM—RW—ST). **Metric triangle-break (§5.7-P4/D4) định nghĩa lại cho khớp:**
một line thường trực bị NGẮT-đứt ⟺ nó mất mọi tam giác HÌNH HỌC mà mọi
cạnh còn lại đều đang hoạt động (không ở N) ở phase đó. Tam giác hình
học = topo (neighbour chung) + diện tích > B-17 ở vị trí hiện tại (§1.3,
luật tam giác hình học — tam giác suy biến không đếm; B-17 là diện tích
tối thiểu tính là mở trong lúc chạy, BLANK). **Luật này chỉ áp cho line
thường trực (thêm fix round 3, R3-05 — khớp §6.1 luật (c)):** line phase /
mirror đang KÍCH HOẠT được miễn khỏi luật hình học (xem hàng NGẮT ở bảng
trên); diện tích tam giác của chúng vẫn ghi vào trace để báo cáo như
cảnh báo P4b (§5.7, bắt buộc ở §6.4 mục 9), không đếm vào triangle-break. **Quy tắc này được tính
ĐỘNG, không phải kiểm tĩnh (thêm fix round 2, N-01):** `lineState()`
nhận diện tích trực tiếp của từng tam giác topo của line (`triAreas`,
§6.1) và kết luận NGẮT-đứt khi không còn tam giác nào thỏa cả hai điều
kiện (diện tích > B-17, mọi cạnh còn lại đang hoạt động) — bất kể độ dài
line so với L0 là bao nhiêu. Hệ quả trực tiếp, giải quyết mâu thuẫn cũ
giữa flow chỉ-tính-độ-dài và P4: một line ở độ dài nghỉ mà tam giác duy
nhất của nó suy biến ở vị trí trực tiếp (vd LDM—RDM khi hai pivot giữ
y=34) được tính là NGẮT-đứt và đếm vào P4, KHÔNG được tính là GIỮ. Độ
dài so với L0 vẫn quyết định GIỮ/CĂNG/CHÙNG (khi còn ≥1 tam giác đang
hoạt động); hình học quyết định NGẮT-đứt. Hai luật không chồng nhau vì
NGẮT-đứt có độ ưu tiên cao nhất (§4.3).

**Góc line ở v1 là tín hiệu đo, không phải trigger chuyển trạng thái.**
§4.1 ghi "góc lệch nhỏ" cho GIỮ — làm rõ (sửa vòng LAP-10X R3): trạng thái
v1 chỉ tính theo **độ dài** so với L0 (hoặc so với đầu phase khi L0 BLANK,
§6.1); góc được ghi vào trace để đo shear (§5.7-D2) nhưng không làm
đổi trạng thái. Đưa góc vào trigger là việc v2, sau khi có phân phối góc
thật — không tự đặt ngưỡng góc ở v1.

### 4.2 Bảng chuyển trạng thái + trigger

Trigger là sự kiện quan sát được, không phải ngưỡng bịa. Ngưỡng mét/giây
cho mỗi trigger là BLANK; bảng này quy định **cái gì kích hoạt**, không
quy định **bao nhiêu thì kích hoạt**.

| Từ → Tới | Trigger (quan sát được) | Ví dụ |
|----------|------------------------|-------|
| GIỮ → CĂNG | Bóng dịch ra xa khỏi một đầu line (theo trục tấn công hoặc đổi cánh); đồng đội ở đầu xa bị kéo theo bóng / theo đối thủ | CB dâng lên, GK ở lại → GK—LCB CĂNG |
| CĂNG → GIỮ | Bóng quay lại / cầu thủ co về; line hồi về băng L0 | FB bắt kịp cánh → LB—LW GIỮ lại |
| GIỮ → CHÙNG | Khối co lại (phòng ngự, rest defence, cụm pressing); hai đầu line cùng tiến về nhau | Hàng 6 co lại phối hợp → line trong cụm CHÙNG |
| CHÙNG → GIỮ | Khối mở ra lại (chuyển trạng thái tấn công, giãn width) | Phản công bung ra → CAM—LW GIỮ rồi CĂNG |
| GIỮ/CĂNG/CHÙNG → NGẮT-đứt | Một đầu line bị kéo khỏi mạng lưới (pressing vỡ, chạy chỗ quá đà, đối thủ kéo giãn) tới mức tam giác chứa line vỡ | ST chạy quá xa, CAM không theo kịp → CAM—ST NGẮT-đứt |
| NGẮT-đứt → GIỮ | Cầu thủ quay về mạng lưới, tam giác được lập lại | ST lùi về, CAM—ST nối lại |
| (phase line) tắt → KÍCH HOẠT | Vào phase build-up + pivot lùi xuống giữa 2 CB | GK—LDM, LDM—RCB bật |
| KÍCH HOẠT → (phase line) tắt | Rời build-up (bóng qua 1/3 sân nhà hoặc mất bóng) | GK—LDM, LDM—RCB tắt → NGẮT-phase |

### 4.3 Luật chống nhấp nháy (hysteresis) + độ ưu tiên

- **Hysteresis bắt buộc:** một line chỉ đổi trạng thái sau N tick liên tục
  thỏa điều kiện mới (N BLANK — chưa đo). Không có hysteresis thì line
  nhấp nháy theo từng tick bóng lắc, và log trạng thái vô giá trị. Tiền lệ
  trong engine: pressure stickiness — defender đã pressing thì giữ tới
  khi carrier xa thêm 5 m (`sim.ts`, holdRadius = effRadius + 5); line-hold
  dùng cùng nguyên tắc, tham số riêng.
- **Độ ưu tiên khi nhiều trigger cùng lúc:** NGẮT-đứt > KÍCH HOẠT >
  CĂNG > CHÙNG > GIỮ. Một line vừa đủ điều kiện CĂNG vừa đủ điều kiện
  NGẮT-đứt thì ghi NGẮT-đứt (lỗi shape quan trọng hơn giãn shape).
- **Rest-defence lock:** trong mọi phase tấn công, các line của box rest
  defence (LCB—RCB, LCB—LDM, RCB—RDM, LDM—RDM) không được NGẮT-đứt
  mà không phát cảnh báo — box vỡ là lỗi hệ thống, không phải biến dạng
  bình thường. Cảnh báo = đếm vào metric, không phải dừng sim.
  **Đã implement fix round 7 (2026-11-13, audit vong-07 F-08):**
  `lineHoldTick` ghi `restDefenceWarnings` khi một line của box chuyển
  sang NGẮT-đứt trong phase tấn công. "Phase tấn công" được
  operationalised ở đây là 4 label build_up / progression /
  organised_attack / attacking_transition (design không liệt kê — ghi rõ
  để QC thách thức); defensive_transition / organised_defence không tính
  là tấn công.
- **Tốc độ chuyển trạng thái không đồng đều:** line gần bóng đổi trạng
  thái trước, line xa bóng đổi sau (§5 — thứ tự này là nội dung đo chính
  của T1b).

### 4.4 Flow (dạng chữ — C11, implementer vẽ lại bằng draw.io trước code)

```
MỖI CHU KỲ 6 TICK + MỖI LƯỢT STAGGER PER-PLAYER (sửa fix round 2, N-07:
bản cũ ghi "MỖI TICK" là sai nhịp — không có bước nào trong flow này chạy
mỗi tick): đánh giá line-state chạy ở `lineHoldTick` mỗi 6 tick
(`tick % 6 === 0`, §6.2); vòng lặp per-player (§2A.0) chạy ở lượt stagger
của từng cầu thủ (`tick % 6 === playerIndex % 6` trong microDecide).
Mỗi đội tính độc lập.
  1. Đọc phase hiện tại (phaseAt của đội mình) + hai đồng hồ phase
     (phaseClock attack 0–300 tick, defPhaseClock 0–240 tick — §3.6).
  2. Với mỗi line: lấy vị trí PERCEIVED của hai đầu mút — PERCEIVER LÀ
     CHÍNH HAI ĐẦU MÚT (chốt fix round 1, F-07): độ dài có hướng từ A =
     dist(A.x, A.y, perceivedMate(A, B, tick)); độ dài có hướng từ B =
     dist(B.x, B.y, perceivedMate(B, A, tick)); độ dài line chuẩn =
     TRUNG BÌNH hai chiều có hướng. Một đầu BLANK → chiều đó dùng role
     prior (adjusted anchor) + cờ blank (§2). (Lưu ý §2A.6: trung bình
     hai chiều là lựa chọn đo lường của design, không phải khẳng định
     cầu thủ thật biết cả hai chiều.)
  3. Tính độ dài + góc line; so với L0[line][phase] → trạng thái ứng viên
     theo ĐỘ DÀI (GIỮ/CĂNG/CHÙNG). **Rồi tính HÌNH HỌC ĐỘNG (thêm fix
     round 2, N-01; chặt lại fix round 3, R3-04/R3-05):** với mỗi line
     trong cả 25 line, tính diện tích trực tiếp của từng tam giác topo
     của nó — line thường trực theo §1.3, line phase/mirror theo §1.4
     (kể cả tam giác mirror GK—RDM—RCB, RDM—LCB—RCB, RDM—LCB—LDM) — từ
     vị trí PERCEIVED của 3 đỉnh (`triangleArea`, §6.1). **Vị trí đỉnh
     thứ ba (R3-04c):** đỉnh C của tam giác A—B—C lấy bằng TRUNG BÌNH
     của hai chiều perceived — vị trí C theo `perceivedMate(A, C)` và vị
     trí C theo `perceivedMate(B, C)` — cùng quy tắc trung bình 2 chiều
     như bước 2, mở rộng cho đỉnh không phải đầu mút. Một chiều BLANK
     → dùng chiều còn lại + cờ blank; cả hai chiều BLANK → dùng role
     prior (adjusted anchor) của C + cờ blank. **Nguồn của
     `triOtherEdgesActive` (R3-04a):** cờ "mọi cạnh còn lại đang hoạt
     động" của từng tam giác được đọc từ trạng thái đã lưu của CHU KỲ
     `lineHoldTick` TRƯỚC (6 tick tuổi, `lineHold.byLine` — §6.1), KHÔNG
     tính trong cùng chu kỳ — tính trong cùng chu kỳ thì đáp án NGẮT-đứt
     phụ thuộc thứ tự duyệt line, mà thứ tự đó không được quy định ở đâu.
     Giá phải trả là cờ cũ đúng một chu kỳ, cùng bound cũ ≤ 6 tick đã
     chốt ở §6.2 (N-09). Một tam giác được tính là ĐANG HOẠT ĐỘNG khi
     diện tích > B-17 và mọi cạnh còn lại của nó không ở N (theo cờ chu
     kỳ trước). **Giá trị khởi tạo ở chu kỳ ĐẦU TIÊN + field đọc (thêm
     fix round 4, R4-05):** ở chu kỳ `lineHoldTick` đầu tiên chưa có chu
     kỳ trước nào (`lineHold.byLine` còn rỗng) — cờ `triOtherEdgesActive`
     của mọi tam giác mặc định là **true**. Lý do: không có bằng chứng
     cạnh nào đã đứt thì không được kết luận đứt — cờ false mặc định sẽ
     khiến mọi line thành ứng viên NGẮT-đứt ở chu kỳ đầu, và vì trạng
     thái đã lưu sau đó toàn N nên cờ các chu kỳ sau cũng false — cơ chế
     hình học kẹt vĩnh viễn ở NGẮT-đứt (deadlock); cờ true mặc định thì
     chu kỳ đầu chạy bình thường, và điều kiện diện tích (> B-17) vẫn
     bắt được tam giác suy biến ngay từ chu kỳ đầu (tam giác diện tích
     ≤ B-17 vẫn không tính là đang hoạt động dù cờ true). **Field
     đọc:** cờ lấy từ field `state` của entry đã lưu trong
     `lineHold.byLine` — KHÔNG lấy từ `candidate`: `candidate` là trạng
     thái ứng viên đang chờ hysteresis (chưa chính thức), còn "cạnh đang
     hoạt động" phải là trạng thái chính thức đã chốt của chu kỳ trước.
     Một line không có entry đã lưu (chỉ xảy ra ở chu kỳ đầu) được coi
     như `state` đang hoạt động — tức cờ true theo quy tắc khởi tạo
     trên. Nếu line không còn tam giác nào đang hoạt động → trạng
     thái ứng viên = NGẮT-đứt (ghi đè trạng thái theo độ dài, theo độ ưu
     tiên §4.3) — **trừ line phase/mirror đang KÍCH HOẠT, được miễn khỏi
     luật hình học (R3-05, §4.1):** trạng thái của chúng do luật kích
     hoạt quyết định, diện tích tam giác chỉ ghi vào trace làm cảnh báo
     P4b (§5.7, bắt buộc ở §6.4 mục 9).
     Trạng thái ghi trong ma trận §3.8 là trạng thái NGHỈ; trạng thái
     tính ở đây là trạng thái TỨC THỜI (rest hoặc transient, §3.8 luật
     F-04).
  4. Hysteresis: trạng thái ứng viên phải giữ N tick liên tục mới thành
     trạng thái chính thức; nếu không, giữ trạng thái cũ.
  5. Ghi transition (line, từ → tới, tick, trigger) vào trace (§5.7) —
     kèm diện tích trực tiếp từng tam giác của line tại tick đó (để P4
     đếm được từ trace, §5.7-P4) **+ cờ `otherEdgesActive` của từng tam
     giác tại tick đó (thêm fix round 3, R3-04b — cờ của chu kỳ trước đã
     dùng để quyết định, §4.4 bước 3):** không có cờ này thì một verdict
     NGẮT-đứt không tái suy ra được từ trace một mình (chỉ đếm được số
     lần chuyển trạng thái, không kiểm được *vì sao*). Với diện tích +
     cờ, mọi verdict NGẮT-đứt đều tái suy ra được từ trace: tam giác
     đang hoạt động ⟺ diện tích > B-17 VÀ cờ đúng.
  6. Line-state chính thức đi vào intentTarget của TỪNG CẦU THỦ qua
     LineHoldPlayerView (§6.1–§6.2): mục tiêu di chuyển của mỗi cầu thủ
     = **anchor đã biến dạng của chính cầu thủ đó** (`adjustedAnchor(p)`,
     §6.2 — ở v1 bằng đúng anchor vì offset = 0 khi B-19 còn `null`; khi
     B-19 đo xong thì bằng `REST_POS[slot(p)][phase]`) + **lực kéo về
     phía GIỮ** theo công thức §6.2 (mỗi line CĂNG/CHÙNG của chính cầu
     thủ đó đóng góp theo gain kéo B-21 — xem công thức đầy đủ ở §6.2
     hàng `intentTarget`; sửa fix round 3, R3-11: bản cũ viết cơ số là
     `REST_POS + Σc_ℓ`, tức `null + vector` ở v1 — nay cơ số là
     `adjustedAnchor(p)`, tính được ở mọi trạng thái BLANK) + đón trước
     theo prediction của cầu thủ đó (§2A.2). Vị trí nghỉ theo phase
     (REST_POS) là tra bảng, KHÔNG tính từ line-state; line-state chỉ
     đóng góp lực kéo (xem §6.2 hàng `adjustedAnchor` — sửa fix round 2,
     N-10). **Line có một đầu mút BLANK không đóng góp lực kéo (R3-03):**
     line ở GIỮ-theo-prior (§2) nên không có trạng thái CĂNG/CHÙNG để
     kéo — đóng góp của nó bằng 0 cho CẢ HAI đầu mút trong chu kỳ đó;
     phần lệch còn lại của line đó không được kéo và được ghi vào trace
     kèm cờ blank, đếm riêng ở chẩn đoán D9 (§5.7) thay vì trộn vào kiểm
     chứng gain.
NHÁNH LỖI:
  - Một đầu mút BLANK → line ở GIỮ-theo-prior, không chuyển CĂNG/NGẮT.
  - Tam giác vỡ (NGẮT-đứt, hình học) → đếm triangle-break, không dừng sim.
  - Đổi phase → mọi line đánh giá lại với L0 của phase mới; line phase
    cũ tắt (NGẮT-phase), line phase mới bật (KÍCH HOẠT); line thường trực
    nào phase mới quy định tắt → NGẮT-rest (§4.1).
```

## 5. T1b — SHAPE MOVEMENT THROUGH PHASE (REQ-LH-04 — trọng tâm cycle)

> Spec §2 cho 6 snapshot tĩnh. Section này mô tả cái snapshot không thấy:
> **mạng lưới di chuyển như thế nào GIỮA hai snapshot** — trong một phase,
> theo thời gian, khi bóng lăn. Mỗi phase có 5 mục: (a) khối dịch chuyển ra
> sao khi bóng di chuyển; (b) line nào căng/chùng trước, theo thứ tự nào;
> (c) trigger nào đổi trạng thái từng line; (d) khối tái lập (re-form) sau
> trigger như thế nào; (e) failure mode — khối vỡ thành các mảnh rời ra sao,
> line nào đứt trước. Mọi mét/giây trong này là BLANK (§7) trừ khi ghi rõ
> nguồn (spec / engine đã có).

### 5.0 Luật chung của chuyển động trong phase

0. **Rest vs transient (luật F-04, §3.8):** mọi mục (b) dưới đây mô tả
   THỨ TỰ các excursion nhất thời khỏi trạng thái nghỉ của ma trận §3.8,
   không phải trạng thái nghỉ mới. Đọc (b) như "khi trigger X xảy ra,
   line Y rời rest sang trạng thái Z trong một lúc rồi quay về rest" —
   trừ khi ghi rõ excursion đó kéo dài tới hết phase. Không mục (b) nào
   được đọc thành "ma trận §3.8 sai".
1. **Khối dịch theo bóng, không dịch đồng đều.** Bóng là đầu kéo: các line
   gần bóng đổi trạng thái trước (trong vài tick), các line xa bóng đổi sau
   (trễ theo khoảng cách từ bóng — độ trễ là BLANK, cần đo từ trace). Một
   khối "đi như một mạng lưới" là khối mà độ trễ này nhỏ và đều; khối vỡ là
   khối mà một phần đi trước, một phần ở lại.
2. **Bóng đổi cánh = biến dạng cắt (shear), không phải tịnh tiến.** Khi
   bóng chuyển từ cánh trái sang cánh phải, các line phía gần bóng cũ chùng
   lại, các line phía gần bóng mới căng ra — mạng lưới nghiêng như hình bình
   hành rồi mới tịnh tiến. Shear này là chuyển động đặc trưng cần đo (góc
   của line LDM—RDM so với trục ngang là chỉ số shear trực tiếp).
3. **Có hai loại co/giãn:** co/giãn **chủ động** (theo phase — FB dâng,
   pivot lùi, cánh lùi) và co/giãn **bị động** (bị bóng/đối thủ kéo). Chỉ
   loại chủ động mới là "chơi có mục đích"; loại bị động kéo quá mức là
   dấu hiệu shape lỏng. Trace phải phân biệt được hai loại: line đổi trạng
   thái **cùng lúc với trigger của nó** (chủ động) hay **trễ sau trigger**
   (bị động).
4. **Tái lập (re-form) có thứ tự:** sau một trigger, khối không hồi về
   cùng lúc — lõi (rest defence / back line) hồi trước, rìa (cánh, tiền
   đạo) hồi sau; hoặc ngược lại (xem từng phase). Thứ tự tái lập sai là
   lỗi: rìa hồi trước khi lõi ổn định thì khối hở giữa.
5. **Đứt là mất tam giác, không phải dài ra.** Một line CĂNG chưa phải lỗi
   — lỗi là khi nó CĂNG tới mức tam giác chứa nó vỡ (NGẮT-đứt, §4.1).
   Metric vỡ = số tam giác vỡ, không phải độ dài tuyệt đối.

### 5.1 Build-up (có bóng, 1/3 sân nhà)

- **(a) Khối dịch chuyển:** bóng luân chuyển giữa GK — 2 CB — pivot lùi.
  Mỗi đường chuyền ngang làm cả back 3 trượt ngang theo bóng (cả 3 người
  dịch cùng chiều, giữ khoảng cách với nhau); mỗi đường chuyền lên cho
  RDM/FB làm khối nghiêng về phía đó. GK trượt ngang ít nhất (neo), 2 FB
  là hai đầu di động nhất.
- **(b) Thứ tự căng/chùng (excursion nhất thời khỏi rest — luật §5.0
  mục 0):** (1) GK—LCB / GK—RCB căng trước — CB tách rộng đón bóng, GK
  ở lại (transient: rest của hai line này ở build-up là G theo §3.8;
  CĂNG chỉ kéo dài lúc CB tách đón bóng rồi quay về G); (2) LCB—RCB
  căng theo (back 3 mở rộng);
  (3) LB—LCB / RB—RCB căng khi FB dâng; (4) LB—LW / RB—RW căng cuối
  cùng (cánh giữ cao trong khi FB dâng lên bắt kịp). Ngược lại khi bóng
  về GK: thứ tự đảo ngược — LB—LW chùng trước, GK—CB chùng cuối.
  Line LDM—RDM là line dọc dài nhất khối giữa ở phase này: khi bóng sang
  biên xa, nó căng đầu tiên trong khối giữa (pivot duy nhất RDM bị kéo
  theo bóng, pivot lùi LDM neo ở back 3).
- **(c) Trigger:** bóng sang cánh (đổi flank) → FB bên đó dâng, line
  biên bên đó CĂNG; đối thủ áp sát CB cầm bóng (pressure — khoảng cách
  perceived từ đối thủ gần nhất tới carrier thu hẹp) → GK—LDM KÍCH HOẠT
  mạnh hơn (GK thành phương án thoát pressing); CB bị kèm cả hai →
  LDM—RCB KÍCH HOẠT (pivot lùi nối cả 2 CB); bóng qua vạch 1/3 sân →
  rời phase (sang progression, §5.2).
- **(d) Tái lập:** sau một đường chuyền thoát pressing, khối tái lập theo
  thứ tự: back 3 về GIỮ trước (GK—CB, LCB—RCB), rồi pivot lùi về GIỮ,
  rồi FB—W về GIỮ cuối. Nếu FB về trước khi back 3 ổn định thì cánh hở
  sau lưng FB — đó là tái lập sai thứ tự.
- **(e) Failure mode — khối vỡ thành 2 mảnh:** mảnh sau (GK + back 3 +
  pivot lùi) ở lại, mảnh trước (2 FB + RDM + CAM + hàng công) đi trước.
  Line đứt trước: **LB—LCB / RB—RCB** (FB dâng quá cao trong khi back 3
  chưa lên) — tam giác LB—LCB—LDM vỡ; rồi tới **LDM—RDM** (pivot duy
  nhất bị cô lập giữa hai mảnh). Dấu hiệu: FB đứng cao, W đứng cao, giữa
  họ và CB là khoảng trống không có ai — đúng kiểu "đứng yên vô tri" ở
  giữa sân mà ba chỉ ra (cầu thủ đứng chờ ở vị trí cũ trong khi khối đã
  đi).

### 5.2 Progression (có bóng, giữa sân)

- **(a) Khối dịch chuyển:** toàn bộ mạng lưới tịnh tiến lên phía trước
  theo bóng, nhưng không song song: DEF đi sau MID một nhịp (CB chờ bóng
  an toàn mới dâng), MID đi sau ATT một nhịp (CAM + hàng công kéo giãn
  trước). Kết quả là mạng lưới **dài ra theo trục tấn công** trong lúc
  tịnh tiến — giống lò xo bị kéo từ đầu trước.
- **(b) Thứ tự căng/chùng:** (1) GK—LCB / GK—RCB căng trước (GK ở lại,
  CB dâng — khoảng trống lớn nhất nằm sau lưng CB); (2) LCB—LDM /
  RCB—RDM căng (khoảng DEF—MID dài ra); (3) LDM—CAM / RDM—CAM chùng
  dần (MID—ATT nén lại khi CAM lùi nối); (4) LB—LW / RB—RW chùng cuối
  (FB bắt kịp cánh). Khi bóng đổi cánh giữa sân: shear — line LDM—RDM
  nghiêng (góc đổi), line phía bóng cũ chùng, phía bóng mới căng, rồi
  khối mới tịnh tiến.
- **(c) Trigger:** bóng vào giữa sân (vạch 1/3) → vào phase; carrier bị
  áp sát ở giữa sân → CAM lùi nối (LDM—CAM / RDM—CAM CHÙNG), pivot so
  le đổi vai (DM cao lên / MC lùi xuống — line LDM—RDM xoay); bóng mất
  → rời phase sang defensive transition (§5.5); bóng vào 1/3 cuối →
  organised attack (§5.3).
- **(d) Tái lập:** sau khi thoát pressing giữa sân, thứ tự tái lập:
  CAM về GIỮ trước (nối lại MID—ATT), rồi pivot so le ổn định
  (LDM—RDM về GIỮ), rồi back line dâng lên bắt kịp (GK—CB về GIỮ
  cuối — GK—CB là line hồi chậm nhất vì GK di chuyển ít nhất).
- **(e) Failure mode — khối vỡ thành 3 mảnh:** mảnh sau (GK đơn độc —
  GK—CB đứt), mảnh giữa (back 4 + pivot), mảnh trước (CAM + hàng công
  đi trước). Line đứt trước: **GK—LCB / GK—RCB** (CB dâng mà GK không
  lên kịp — sweeper-keeper không xảy ra), rồi **LCB—LDM / RCB—RDM**
  (DEF—MID tách). Dấu hiệu: CB đứng giữa sân không có ai sau lưng, CAM
  đứng giữa hai tuyến không nối được ai — cầu thủ "đứng chờ" ở khoảng
  trống giữa các mảnh.

### 5.3 Tấn công có tổ chức (1/3 cuối sân)

- **(a) Khối dịch chuyển:** hàng 6 di chuyển như một cụm đàn hồi quanh
  bóng: bóng sang cánh trái → cụm nghiêng trái (LB+LW căng ra biên,
  RB+RW chùng vào trong); bóng vào trung lộ → cụm co lại (mọi line trong
  cụm CHÙNG); bóng recycle về pivot → cụm mở ra (line CAM—LW/ST/RW
  CĂNG trở lại). Rest defence (2 CB + 2 pivot) gần như đứng yên, chỉ
  trượt ngang theo bóng với biên độ nhỏ — nó là neo, không phải đầu kéo.
- **(b) Thứ tự căng/chùng:** (1) khi bóng vào 1/3 cuối: LCB—LDM /
  RCB—RDM căng trước (rest defence tách khỏi hàng 6); (2) GK—CB căng
  theo (GK lên cao nhất); (3) line trong hàng 6 chùng (phối hợp cự ly
  ngắn); (4) khi bóng recycle: thứ tự đảo ngược — hàng 6 căng trước,
  rest defence chùng cuối. Đổi class hàng 6 (2-2-2 ↔ 3-3 ↔ 4-2 ↔ 2-4,
  §3.3) là một lần tái cấu trúc nhỏ: các line trong cụm đổi trạng thái
  gần như đồng thời (trong vài tick) — nếu một cặp đổi trước, cặp kia
  đổi sau quá lâu thì cụm méo.
- **(c) Trigger:** bóng vào vòng cấm / ra biên ngang → cụm co về phía
  bóng; bóng recycle về pivot → cụm mở ra; mất bóng → rời phase sang
  defensive transition (§5.5) — rest defence phải đã ở đúng chỗ TRƯỚC
  khi mất bóng (đó là ý nghĩa của box 4 người); bóng ra ngoài / thủ môn
  bắt → rời phase.
- **(d) Tái lập:** sau một đợt tấn công hỏng (bóng ra ngoài, bị phá ra),
  hàng 6 tái lập về shape 2-2-6 theo thứ tự: CAM + ST về GIỮ trước
  (trục giữa), rồi LW/RW về GIỮ, rồi LB/RB về GIỮ cuối (FB là người về
  chậm nhất vì họ dâng cao nhất). Rest defence không tái lập — nó không
  rời vị trí.
- **(e) Failure mode — box rest defence vỡ:** 4 người của box tách thành
  2 cặp (CB—CB ở lại, pivot—pivot đi lên) hoặc thành 4 người rời rạc.
  Line đứt trước: **LCB—LDM / RCB—RDM** (CB—pivot tách — khoảng rest
  defence), rồi **LDM—RDM** (nền box vỡ). Dấu hiệu: mất bóng, đối phương
  phản công, sau lưng chỉ còn 2 CB đứng xa nhau không có pivot che —
  đúng lỗi "khối đội hình sai/lỏng lẻo" ở thời điểm nguy hiểm nhất.
  Line đứt thứ hai trong cụm: **CAM—LW / CAM—RW** khi cánh chạy quá đà
  mà CAM không theo kịp (cụm tách thành ST đơn độc + CAM đơn độc).

### 5.4 Phòng ngự có tổ chức (mất bóng, đã về shape)

- **(a) Khối dịch chuyển:** block lùi về phía khung thành mình theo bóng
  (bóng càng gần khung thành, block càng lùi + càng co). Dịch chuyển là
  **ngang trước, dọc sau**: block trượt ngang theo bóng ngay lập tức
  (cả 3 hàng trượt cùng chiều), còn lùi dọc thì hàng DEF lùi trước, MID
  lùi sau, ATT lùi cuối — block nghiêng rồi mới lùi thẳng.
- **(b) Thứ tự căng/chùng (excursion shear nhất thời — luật §5.0 mục 0;
  rest của các line này ở organised defence là G theo §3.8):** (1) khi
  bóng đổi cánh: line MID 4 phía xa (LW—LDM hoặc RW—RDM) căng trước —
  cánh xa phải chạy ngang nhiều nhất; (2) line back 4 phía xa căng theo;
  (3) CAM—ST chùng (cặp tiền đạo co lại — transient, rest = G); (4) khi
  bóng tới gần: mọi line ngang chùng dần (block co). Khi bóng ra xa (đối
  phương recycle về sau): thứ tự đảo ngược — block mở ra, line ngang
  CĂNG lại.
- **(c) Trigger:** bóng đổi cánh → block trượt ngang; bóng tiến vào 1/3
  sân nhà → block lùi + co; đối thủ chuyền xuyên tuyến (line-break) →
  hàng bị xuyên lùi gấp, line của hàng đó CĂNG đột ngột; đoạt bóng →
  rời phase sang attacking transition (§5.6).
- **(d) Tái lập:** sau một lần bị xuyên tuyến, block tái lập theo thứ tự:
  back 4 về GIỮ trước (line ngang DEF là quan trọng nhất — giãn ra là
  lọt half-space, LD-1), rồi MID 4 về GIỮ, rồi CAM—ST về GIỮ cuối.
  **Tái lập sai thứ tự = MID về trước khi back 4 ổn định** → khoảng giữa
  DEF—MID hở, đối thủ chọc khe đúng khoảng đó.
- **(e) Failure mode — MID 4 tách thành 2 cặp (lỗi kinh điển):** LW—LDM
  giữ được nhưng RDM—RW đứt (hoặc ngược lại) → MID 4 thành 2 cặp rời
  (LW+LDM | RDM+RW), half-space giữa hai cặp hở toang. Line đứt trước:
  **LDM—RDM** (nền MID 4 — hai pivot không giữ được nhau khi block trượt
  ngang mạnh), rồi tới **LW—LDM / RW—RDM** phía xa bóng. Dấu hiệu: block
  trông vẫn 4-4-2 từ xa nhưng giữa MID có khe hở dọc — đối thủ chuyền
  xuyên qua khe mà không ai chạm được bóng. Đây là failure mode mà 2 line
  LDM—LW / RDM—RW (§1.3) sinh ra để ngăn.

### 5.5 Chuyển đổi phòng ngự (vừa mất bóng, 0–8s → counter-press)

- **(a) Khối dịch chuyển:** trong burst 5–8 s, khối **tách làm hai chuyển
  động ngược nhau**: cụm pressing (3–4 người gần bóng nhất) lao về phía
  bóng — các line trong cụm co lại rất nhanh (CHÙNG mạnh); rest defence
  (2 CB + pivot xa bóng) giữ nguyên hoặc lùi nhẹ — các line trong box
  GIỮ. Hai chuyển động ngược nhau này kéo các **line cầu nối** (từ cụm
  pressing tới rest defence) CĂNG ra — đó là khoảng hở rủi ro của phase.
- **(b) Thứ tự căng/chùng:** (1) line giữa các presser CHÙNG trước
  (cụm co lại quanh bóng — tốc độ co là BLANK, B-09, không ghi giây ở
  đây); (2) line cầu nối CĂNG theo
  (presser đi xa khỏi rest defence); (3) line LDM—LW / RDM—RW phía
  pressing: nếu cánh là presser thì line này CHÙNG (cánh lao lên), nếu
  cánh không pressing thì line này CĂNG (cánh ở lại, pivot lao lên).
  Phân biệt hai trường hợp này trong trace — cùng một line, hai hướng
  biến dạng ngược nhau tùy vai trò.
- **(c) Trigger:** mất bóng (possession flip) → vào phase, đồng hồ
  `defPhaseClock` 0–240 tick chạy (§3.6 — đồng hồ này là tín hiệu duy
  nhất cho giây 6–8 của burst, vì `phaseAt` đã trả `organised_defence`
  sau 150 tick); đoạt lại trong burst → rời phase sang attacking
  transition (§5.6); quá tick kết thúc burst (BLANK trong [150, 240],
  B-13) không đoạt lại (GP-3) → burst hết, rớt về 4-4-2 (§5.4); đối thủ
  thoát pressing (chuyền xuyên cụm) → line cầu nối CĂNG tới NGẮT-đứt,
  phase coi như thất bại.
- **(d) Tái lập:** khi rớt về 4-4-2, thứ tự tái lập: presser lùi về MID
  trước (LW—LDM / RW—RDM về GIỮ), rồi back line về GIỮ, rồi CAM—ST về
  GIỮ cuối. Presser nào lùi chậm nhất là người để lại khoảng hở lâu
  nhất — trace phải chỉ ra được tên người đó.
- **(e) Failure mode — khối vỡ thành 2 mảnh rời:** mảnh pressing (3–4
  người kẹt ở cao, sau lưng trống) + mảnh rest defence (3 người ở thấp).
  Line đứt trước: **line cầu nối** — cụ thể là LDM—CAM / RDM—CAM phía
  pressing (CAM pressing lên mà pivot không lên kịp) hoặc LCB—LDM /
  RCB—RDM phía pressing. Dấu hiệu: pressing vỡ, đối thủ chuyền một đường
  qua đúng khoảng hở, sau lưng cụm pressing không còn ai — 3–4 cầu thủ
  đứng nhìn bóng đi qua (đứng yên vô tri ở thời điểm quyết định).

### 5.6 Chuyển đổi tấn công (vừa đoạt bóng, 0–10s → bung ra)

- **(a) Khối dịch chuyển:** trong 0–10 s đầu, khối **bung ra như lò xo
  thả**: hàng 3 (LW/ST/RW) + CAM chạy lên trước (line CAM—LW/ST/RW
  CĂNG nhanh, dài ra theo từng tick); 2 pivot dạt rộng (line LDM—RDM
  CĂNG ngang); back 4 đứng yên (line back 4 GIỮ nguyên) cho tới khi đợt
  tấn công đã hình thành — rồi back 4 mới dâng lên sau. Đây là phase mà
  khối **cố tình** tách thành hai tốc độ: đầu trước chạy, đuôi sau giữ.
- **(b) Thứ tự căng/chùng:** (1) CAM—ST căng trước (ST chạy thẳng lên,
  CAM chuyền đầu tiên); (2) CAM—LW / CAM—RW căng theo (cánh bung ra
  hai biên); (3) LDM—RDM căng ngang (pivot dạt rộng làm phương án
  switch); (4) LB—LW / RB—RW căng cuối (FB dâng lên sau cùng, khi đợt
  tấn công đã hình thành). Nếu thứ tự (4) xảy ra trước (1) thì FB dâng
  lên trong khi hàng công chưa bung — khối chồng chéo, không có chiều sâu.
- **(c) Trigger:** đoạt bóng → vào phase, đồng hồ 0–10 s chạy (xem
  §3.6: đồng hồ riêng 300 tick, không phải 150 tick của phaseAt); chuyền
  đầu tiên lên trước (TR-2) → hàng 3 bung; bóng tới 1/3 cuối → rời phase
  sang organised attack (§5.3); mất bóng lại trong 10 s → rời phase sang
  defensive transition (§5.5); quá 10 s chưa hình thành tấn công → rời
  phase sang progression (§5.2).
- **(d) Tái lập:** khi đợt tấn công đã hình thành (bóng giữ được ở 1/3
  cuối hoặc progression), back 4 dâng lên bắt kịp theo thứ tự: CB dâng
  trước (GK—CB về GIỮ), rồi FB dâng (LB—LW / RB—RW về GIỮ), rồi pivot
  co lại (LDM—RDM về GIỮ cuối). Nếu bóng mất trước khi back 4 dâng thì
  không tái lập — khối rơi thẳng về defensive transition từ vị trí bung.
- **(e) Failure mode — runners bị cô lập:** hàng 3 chạy quá xa mà CAM +
  pivot không theo kịp → CAM—LW / CAM—ST / CAM—RW NGẮT-đứt, ST đơn độc
  giữa 2 CB đối phương, LW/RW đơn độc ở biên. Line đứt trước:
  **CAM—ST** (ST chạy nhanh nhất, xa nhất), rồi **CAM—LW / CAM—RW**
  phía xa bóng. Dấu hiệu: phản công 3 đánh 2 nhưng không có đường chuyền
  nào an toàn — mỗi runner đứng một mình, không có tam giác (đúng định
  nghĩa §1: không có tam giác = không có phương án chuyền an toàn = cầu
  thủ đứng chờ).

### 5.7 Đo lường (measurement plan — cho T3; VIẾT LẠI fix round 1, F-01/F-08 + LH-06/LH-07)

> **Thứ tự đo (LH-05/06/07): đo từng cầu thủ trước, khối sau.** Tiêu chí
> thành công duy nhất (§6.4): từng cầu thủ hành xử như cầu thủ thật
> (awareness + prediction theo phase + line) — so với video/trận thật,
> theo từng cầu thủ. Mọi số aggregate dưới đây (§5.7-D) chỉ là nền chẩn
> đoán, KHÔNG phải tiêu chí thành công.

**Lấy mẫu từ đâu:**

| Nguồn | Tần suất | Dùng cho |
|-------|----------|----------|
| Snapshot sẵn có (`sim.ts: snapshot()`, 1 Hz — mỗi 30 tick) | 1 Hz, toàn trận | Độ dài + góc 21 line, compactness, vị trí khối — toàn bộ trace cơ bản |
| Line-trace recorder mới (T2 build, ghi vào kết quả trận, không sửa snapshot) | 5 Hz (mỗi 6 tick) trong ±10 s quanh mỗi lần đổi phase; 1 Hz còn lại | Thời điểm đổi trạng thái từng line (trigger timing), thứ tự căng/chùng, thời gian tái lập; **đồng thời ghi prediction trace** (cầu thủ, loại đoán, tick đoán, tick sự kiện, đúng/sai, độ sớm — §2A.2) |
| Bộ đếm line-state (T2 build — **KHÔNG phải hạ tầng sẵn có**, sửa F-08) | Tính từ recorder 5 Hz + đánh giá `lineHoldTick` mỗi 6 tick, tổng hợp theo phase | Số tick mỗi line ở mỗi trạng thái, số lần chuyển trạng thái, triangle-break count. `sim.ts` có counters đo trận (sequences, stand%… — grep `counter` 26 hit) nhưng KHÔNG có counter nào đếm line-state — đừng đọc hàng này thành "chỉ việc đọc counters sẵn có"; đây là việc mới của T2, ước lượng công việc T2/T3 phải tính nó |

**Đại lượng đo CHÍNH — per-player (mỗi cầu thủ/vai trò riêng, mỗi phase
riêng — không gộp cả trận, không gộp cả đội):**

- **P1. Awareness — chuyển động thực vs kỳ vọng (§2A.1):** với từng cầu
  thủ, từng phase: vector chuyển động kỳ vọng theo vai trò phase + line
  của họ (hướng + độ lớn — BLANK B-14 cho tới khi đo từ tracking thật)
  so với vector thực. Phân loại từng lần di chuyển theo **luật phân loại
  P1 (§2A.1, thêm fix round 2, N-02)** — đúng hướng / chậm / sai hướng /
  không di chuyển — theo thứ tự kiểm tra D_MIN → θ_OK → r_OK (ba ngưỡng
  BLANK B-18, không đặt số ở v1). "Thứ hạng độ lớn" ở v1 = thứ hạng của
  |v_act| trong tập 11 cầu thủ cùng đội, cùng phase (§2A.1). Báo cáo:
  **tên cầu thủ + vai trò + phase + thiếu thế nào** (vd "RDM ở organised
  defence: không tách PG, giữ y≈34 suốt phase → MID 4 giả"). Đây là
  metric thành công chính (§6.4 mục 1).
- **P2. Prediction — độ sớm + tỉ lệ đúng + độ chính xác (§2A.2):** với
  từng cầu thủ: (a) lead time — bắt đầu đón trước sớm hơn sự kiện bao
  nhiêu tick (sự kiện = đổi phase / kick / bắt đầu run); (b) hit rate —
  trong các lần đón trước, bao nhiêu lần sự kiện xảy ra đúng như đoán
  (đúng phase / đúng điểm đến trong BLANK mét / đúng hướng run); (c)
  độ chính xác điểm đến — khoảng cách vị trí đón vs vị trí sự kiện thực
  tế. Chân trời đoán + ngưỡng "đúng" là BLANK (B-15/B-16). Báo cáo
  per-player/per-role/per-phase. Đây là metric thành công chính (§6.4
  mục 2).
- **P3. Đoán sai và cái giá (§2A.4):** mọi lần đoán sai ghi đủ 4 trường
  (cầu thủ, loại đoán, vị trí đón sai, hệ quả line/tam giác nào vỡ) —
  báo cáo **ai** đoán sai và **đắt thế nào**, không gộp thành tỉ lệ đội.
- **P4. Triangle-break hình học (per-line, kèm người):** số lần một line
  thường trực mất mọi tam giác HÌNH HỌC đang hoạt động (NGẮT-đứt, §4.1
  — tam giác suy biến diện tích 0 không đếm; cạnh ở N-rest không tham
  gia), kèm line nào + tick nào + phase nào + **cầu thủ nào** ở đầu mút
  đã di chuyển sai (nối sang P1/P3 để biết ai gây vỡ).
- **P4b. Cảnh báo hình học của line phase/mirror đang KÍCH HOẠT (thêm
  fix round 4, R4-04 — mitigation của miễn R3-05):** line phase/mirror
  đang KÍCH HOẠT được miễn khỏi luật NGẮT-đứt (§4.1, §6.1 luật (c))
  nhưng tam giác của chúng vẫn được đo: với mỗi chu kỳ `lineHoldTick`
  mà một line phase/mirror đang KÍCH HOẠT có MỌI tam giác topo của nó
  suy biến (diện tích ≤ B-17 — cùng ngưỡng B-17 của luật hình học), T3
  ghi một cảnh báo hình học với đủ field: line + tick + phase + diện
  tích từng tam giác của line tại tick đó (đọc từ trace §4.4 bước 5 —
  recorder đã ghi diện tích cho cả 25 line). Báo cáo T3 nêu: (i) tổng
  số cảnh báo theo từng line phase/mirror; (ii) danh sách line + tick +
  phase của từng cảnh báo (nếu số lượng lớn: danh sách đầy đủ trong phụ
  lục trace + tóm tắt số lần theo line trong báo cáo chính). Cảnh báo
  KHÔNG đếm vào triangle-break P4 (không phải NGẮT-đứt), nhưng KHÔNG
  được báo cáo là 0 khi có suy biến: một build-up mà tam giác
  GK—LDM—LCB suy biến suốt phase phải cho P4b > 0 cảnh báo dù P4 = 0.
  Diện tích vẫn ghi trace (§4.4 bước 5) là nguồn số liệu; P4b là mục
  báo cáo bắt buộc của T3 — xem §6.4 mục 9.
- **P5. Thời gian tái lập theo cầu thủ:** từ tick trigger tới tick mà
  TỪNG cầu thủ về vị trí nghỉ của phase mới (không chỉ "mọi line về
  GIỮ") — báo cáo cầu thủ về chậm nhất theo từng lần trigger (nối §5.5d:
  presser lùi chậm nhất phải có tên). "Vị trí nghỉ của phase mới" nay có
  định nghĩa đo được (thêm fix round 2, N-10): `REST_POS[slot][phase]`
  (BLANK B-19, §6.1); một cầu thủ được tính là "đã về" khi vị trí thật
  của họ cách `REST_POS[slot][phase mới]` không quá B-20 mét (bán kính
  tới nơi, BLANK). Trước fix round 2, P5 không đo được vì vị trí nghỉ
  theo phase không tồn tại dưới dạng số ở đâu trong design.

**Đại lượng chẩn đoán — aggregates (nền, KHÔNG phải tiêu chí thành công):**

1. **D1. Độ dài line** `len(line, t)` — 21 line thường trực + 2 line phase
   (+ 2 mirror khi Q-01 chốt MC-lùi), từ tọa độ thật (snapshot/trace).
   Trace theo thời gian trong phase.
2. **D2. Góc line** `ang(line, t)` — góc của line so với trục tấn công
   (trục x). Chỉ số shear: góc LDM—RDM; chỉ số nghiêng khối: góc trung
   bình các line ngang (back 4, MID 4).
3. **D3. Compactness khối:** (a) diện tích convex hull của 10 cầu thủ ngoài
   GK; (b) khoảng cách trung bình từng cặp (mean pairwise distance);
   (c) độ dài max trong các line GIỮ (max stretch ratio = len / L0 —
   L0 BLANK nên báo cáo len tuyệt đối + thứ hạng, không báo ratio cho
   tới khi L0 được đo).
4. **D4. Triangle-break count (tổng):** tổng số lần NGẮT-đứt trong phase
   (tổng hợp từ P4 — chỉ để đọc hướng, không phải cổng).
5. **D5. Thời gian trong trạng thái:** số tick mỗi line ở GIỮ/CĂNG/CHÙNG/
   NGẮT-đứt, theo phase. Phân phối này cho biết line nào "sống" ở trạng
   thái nào (vd GK—CB sống ở CĂNG trong progression là bình thường, sống
   ở NGẮT-đứt là lỗi).
6. **D6. Thời gian tái lập (tổng):** từ tick trigger tới tick mà mọi line
   của khối về GIỮ (hoặc về trạng thái nghỉ của phase mới), theo từng lần
   trigger. Báo cáo theo trigger, không gộp.
7. **D7. Độ trễ theo khoảng cách từ bóng (propagation delay):** với mỗi lần
   bóng đổi cánh / đổi third, đo tick mà từng line đổi trạng thái, vẽ
   delay theo khoảng cách line–bóng. Khối "đi như một mạng lưới" = delay
   nhỏ và đều; khối vỡ = delay phân tán (một phần đi trước, một phần ở lại).
8. **D8. Chủ động vs bị động (§5.0 quy tắc 3, thêm vòng LAP-10X R5):** với mỗi
   lần line đổi trạng thái, ghi nó xảy ra trong W tick sau trigger của
   chính nó (chủ động — di chuyển có mục đích) hay trễ hơn W tick
   (bị động — bị bóng/đối thủ kéo). W là BLANK (chưa đo). Báo cáo tỉ lệ
   chủ động theo phase — số này nay là chẩn đoán phụ cho P1 (awareness),
   không còn là "số đo trực tiếp nhất cho awareness" như bản cũ viết
   (P1 mới là số đó).
9. **D9. Sai số còn lại sau lực kéo — residual line error (thêm fix round
   3, R3-03 — kiểm chứng của gain kéo B-21):** với mỗi line ℓ đã nhận lực
   kéo trong một chu kỳ `lineHoldTick`, đo |e_ℓ| = |lenNow(ℓ) −
   L0[ℓ][phase]| (mốc tạm độ dài đầu phase ở v1, §6.1) tại chu kỳ TIẾP
   THEO (6 tick sau) và báo cáo: (a) |e| trung bình còn lại sau một chu
   kỳ kéo; (b) tỉ lệ line có |e| TĂNG sau khi kéo (dấu hiệu gain quá lớn
   / dao động qua lại); (c) số line không được kéo do đầu mút BLANK —
   bucket riêng, không trộn vào (a)/(b). Gain đúng phải làm (a) giảm mà
   (b) không tăng; nếu (a) không giảm thì gain sai (hoặc lực kéo bị cap
   tốc độ của engine chặn — phân biệt hai trường hợp trong báo cáo, vì
   cap không đổi ở v1, §6.2). Đo từ trace (diện tích + trạng thái đã
   ghi), không cần chạy lại sim. **Đo theo nghĩa đen (fix round 7,
   audit vong-07 F-04):** `d9LiteralFromSamples` (`line-hold.ts`) — chỉ
   cặp (t, t+6) mà sample đầu là line ĐÃ nhận kéo (state CĂNG/CHÙNG,
   không BLANK, không frozen, g>0), cùng mốc `lenPhaseStart`; ở g=0 D9
   là vacuous (không line nào nhận kéo) và phải báo null, không báo số
   drift. Phép đo cũ (mean |e| toàn mẫu + tỉ lệ tăng mọi cặp liên tiếp)
   chỉ là drift proxy, giữ lại trong script đo dưới tên `d9proxy` để đối
   chiếu với `b21.json`, không được gắn nhãn D9.

**Mốc tham chiếu từ video thật (LH-07 — tham chiếu, KHÔNG phải cổng):**
video thật đứng yên 7.5%, receiver static 17.1%, recvDisp median 2.3 m;
engine nhánh P1 đứng 27–46%. Các số này là **mốc thực tế để đối chiếu
từng cầu thủ** (vd receiver nào static cao hơn 17.1% thì nêu tên) —
KHÔNG phải cổng số để tuning cho qua, KHÔNG phải tiêu chí "line-hold
thành công khi stand% đi về phía 7.5%" như bản cũ viết (câu đó đã xóa —
đó đúng là thứ REQ-LH-05/LH-07 cấm). Thành công được đánh giá bằng P1–P5
so với hành vi cầu thủ thật trong video (§6.4); D1–D8 chỉ đọc hướng.

**Tần suất lấy mẫu tối thiểu để bắt được chuyển động:** transition 0–8 s
(def.) / 0–10 s (att.) cần ≥5 Hz (mỗi 6 tick) mới thấy được thứ tự
căng/chùng; 1 Hz chỉ thấy đầu–cuối, không thấy thứ tự. Vì vậy recorder
5 Hz quanh đổi phase là bắt buộc, không phải tùy chọn. Cửa sổ ±10 s quanh đổi phase là **lựa chọn
thiết kế** (đủ bao 5 s transition + 5 s ổn định sau đó), không phải số đo
— nếu trace cho thấy tái lập kéo dài hơn 10 s thì mở rộng cửa sổ, không
cố giữ số này.

## 6. Implementation contract (cho T2)

### 6.1 Cơ chế phải build — đúng một cơ chế

**Module mới `engine/src/line-hold.ts` (pure, không I/O, không RNG):**

- `LINE_GRAPH_4231`: hằng số graph — 21 line (§1.2) + 2 line phase (§1.4)
  + 2 line mirror (§1.4/§3.8 — chỉ bật khi Q-01 chốt MC-lùi) = **25 line**
  (sửa fix round 2, N-03: bản cũ ghi "21 + 2 phase" = 23, thiếu 2 line
  mirror so với ma trận §3.8 và §4.1), biểu diễn bằng slot
  (`"GK" | "LB" | ... | "ST"`), kèm mapping slot →
  engine position (`DM`/`MC` cho LDM/RDM, §1.1). Một nguồn sự thật duy
  nhất cho graph — không định nghĩa graph lần hai ở chỗ khác.
- `REST_LENGTH[line][phase]`: bảng độ dài nghỉ `L0` — **toàn bộ BLANK**
  ở v1 (khai báo dạng `null`, không điền số — xem §7). State machine ở v1
  chạy bằng **thứ hạng tương đối** (line dài ra / ngắn lại so với chính
  nó ở đầu phase) thay vì ngưỡng tuyệt đối, cho tới khi L0 được đo.
  Không điền số ước lượng vào bảng này.
  **Caveat (thêm vòng LAP-10X R9):** độ dài ở đầu phase là mốc thiên lệch
  — đội có thể vào phase mới trong lúc line đã căng (vd vào progression
  khi GK—CB đang căng từ build-up). Vì vậy v1 phải ghi **cả độ dài tuyệt
  đối** của mọi line vào trace (để fit L0 sau này), và trạng thái tương
  đối chỉ là tạm — không được trình bày trạng thái tương đối như trạng
  thái thật trong báo cáo T3.
- `REST_POS[slot][phase]`: bảng vị trí nghỉ theo phase — 11 slot × 6
  phase, mỗi ô là `(x, y)` theo mét, home frame — **toàn bộ BLANK** ở v1
  (khai báo dạng `null`, không điền số — xem §7, B-19). Đây là bảng mà
  §3 mô tả bằng lời định tính (kênh + line: "LDM ở TG", "CAM ở G") được
  dịch ra số: mỗi ô của bảng phải thỏa mô tả kênh/line của slot đó ở
  phase đó trong §3 (vd ô `REST_POS[LDM][organised_defence]` phải nằm ở
  kênh TG — ràng buộc này **chỉ kiểm được bằng mét sau khi B-22 đo xong**
  (sửa fix round 3, R3-06: bản cũ gọi nó là "ràng buộc kiểm được, không
  phải số bịa" trong khi không có biên kênh bằng mét nào trong toàn bộ
  design — kênh §2 chỉ có tên. Cho tới khi B-22 đo xong, kiểm kênh là
  kiểm định tính theo nhãn §3, không phải kiểm bằng mét). Bảng này là
  nguồn của phase-deformation offset (§6.2 `adjustedAnchor`): offset =
  `REST_POS[slot][phase] − anchor[slot]` (§1.1). **Quy tắc nhất quán với
  B-01 (sửa fix round 3, R3-07 — bản cũ sai về mặt thống kê):** khi cả
  hai bảng được đo xong, `L0[line][phase]` (trung vị của độ dài line,
  B-01) và khoảng cách giữa hai ô `REST_POS` của hai đầu mút (khoảng cách
  của hai vị trí trung vị, B-19) phải khớp nhau **trong băng cho phép
  B-23** (BLANK, §7.1) — hai thống kê này NÓI CHUNG KHÁC NHAU (trung vị
  của khoảng cách ≠ khoảng cách của các trung vị), nên lệch trong băng
  là khác biệt thống kê hợp lệ, không phải lỗi đo. Lệch ngoài băng thì
  ghi vào báo cáo T3 để rà soát lại phương pháp đo của cả hai bảng
  (cửa sổ phase, mẫu, ngoại lệ) — KHÔNG tự kết luận "một trong hai phép
  đo sai", không tự hiệu chỉnh.
- `triangleArea(a, b, c)`: hàm thuần tính diện tích tam giác từ 3 điểm
  `(x, y)` bằng công thức dây giày (shoelace) — cùng công thức đã dùng
  cho bảng §1.3. `lineHoldTick` gọi nó cho từng tam giác topo của từng
  line, từ vị trí PERCEIVED của 3 đỉnh (§4.4 bước 3).
- `lineState(line, lenNow, lenPhaseStart, phase, ticksInState, triAreas, triOtherEdgesActive)`: hàm
  thuần đánh giá trạng thái ứng viên (GIỮ/CĂNG/CHÙNG/KÍCH HOẠT/NGẮT)
  + hysteresis (N tick, BLANK) — xem §4. Hai tham số mới (thêm fix round
  2, N-01): `triAreas: number[]` = diện tích trực tiếp của từng tam giác
  topo của line (theo đúng thứ tự liệt kê ở §1.3 cho line thường trực,
  §1.4 cho line phase/mirror — sửa fix round 3, R3-05: bản cũ chỉ ghi
  "theo §1.3" trong khi tam giác line phase nằm ở §1.4), `triOtherEdgesActive:
  boolean[]` = từng tam giác có mọi cạnh còn lại đang hoạt động (không
  ở N) hay không — **lấy từ trạng thái đã lưu của chu kỳ `lineHoldTick`
  TRƯỚC (sửa fix round 3, R3-04a):** `lineHoldTick` đọc cờ này từ
  `lineHold.byLine` sau chu kỳ trước, không tính trong cùng chu kỳ (đáp
  án NGẮT-đứt tính trong cùng chu kỳ sẽ phụ thuộc thứ tự duyệt line,
  mà thứ tự đó không được quy định). Khởi tạo chu kỳ đầu + field đọc:
  xem §4.4 bước 3 (R4-05 — cờ = true ở chu kỳ đầu; đọc field `state`,
  không đọc `candidate`). Luật trong hàm: (a) tính trạng thái
  theo độ dài (GIỮ/CĂNG/CHÙNG) như trước; (b) một tam giác được tính là
  ĐANG HOẠT ĐỘNG khi `area > B-17` và `otherEdgesActive` đúng; (c) nếu
  không còn tam giác nào đang hoạt động → trả NGẮT-đứt (ghi đè (a)) —
  **chỉ áp cho line thường trực; line phase/mirror đang KÍCH HOẠT được
  miễn khỏi (c) (R3-05, §4.1)** — trạng thái của chúng do luật kích hoạt
  quyết định, diện tích tam giác chỉ ghi vào trace làm cảnh báo P4b
  (§5.7, bắt buộc ở §6.4 mục 9); (d)
  ngược lại trả trạng thái theo độ dài. **Kiểm hình học sống trong
  `lineState()` (pure), không sống trong recorder:** `lineHoldTick` chỉ
  tính diện tích từ vị trí perceived rồi truyền giá trị thuần vào;
  recorder chỉ ghi lại diện tích + cờ `otherEdgesActive` + trạng thái đã
  tính để P4 đếm và tái suy ra được verdict từ trace (§4.4 bước 5).
- `phaseClock(tick, lastPossessionTick)`: đồng hồ riêng 0–300 tick cho
  attacking transition (§3.6) — không sửa `phaseAt`.
- `defPhaseClock(tick, lastPossessionTick)`: đồng hồ riêng 0–240 tick cho
  defensive transition, MIRROR của `phaseClock` (thêm fix round 1, F-03
  — §3.6): burst counter-press 5–8 s vượt quá cửa sổ 150 tick của
  `phaseAt`; tick kết thúc burst là BLANK trong [150, 240] (B-13). Không
  sửa `phaseAt`.
- **Data plumbing — chốt fix round 1, F-07 (đường dữ liệu từ `Sim`
  private vào module pure, không đoán):**
  - `phaseAt` (private, `sim.ts:1629`) và `lastPossessionTick` (private,
    `sim.ts:4824`) KHÔNG được module pure đọc trực tiếp — chúng chỉ tồn
    tại trong `Sim`. `lineHoldTick(tick)` (method mới trên `Sim`, gọi từ
    `step`) tự tính trong cùng class: `phase = this.phaseAt(tick, side)`
    cho mỗi đội, `ticksSinceRegain = tick - this.lastPossessionTick`,
    rồi truyền các GIÁ TRỊ THUẦN (phase label, số tick) vào module pure
    qua `LineHoldInput` — module không bao giờ chạm `Sim`.
  - `perceivedMate` (private, `sim.ts:605`) cũng vậy: `lineHoldTick`
    gọi `this.perceivedMate(a, b, tick)` và `this.perceivedMate(b, a,
    tick)` cho mỗi line (perceiver = chính hai đầu mút, §4.4) và đưa
    hai vị trí perceived + cờ blank vào `LineHoldInput.perceived`.
  - `LineHoldInput` (kiểu trong `line-hold.ts`): `{ tick, phaseByTeam:
    Record<TeamSide, PhaseLabel>, attackClock: number, defClock: number,
    perceived: Map<LineKey, { fromA: {x,y,blank}, fromB: {x,y,blank} }>,
    geom: Map<LineKey, { areas: number[], otherEdgesActive: boolean[] }>,
    anchors: Map<Slot, {x,y}>, anticipation: { players: SimPlayer[],
    side: TeamSide } | null }` — `anticipation` là store P1 đã có
    (`sim.ts:1776`), chỉ ĐỌC qua để tính prediction P-b, không gán lại.
    `geom` (thêm fix round 2, N-01; nguồn cờ chặt lại fix round 3, R3-04a):
    `lineHoldTick` tính diện tích trực tiếp từng tam giác topo của từng
    line (`triangleArea` trên vị trí perceived của 3 đỉnh, §4.4 bước 3)
    + cờ "mọi cạnh còn lại đang hoạt động" cho từng tam giác — cờ này
    đọc từ trạng thái đã lưu của chu kỳ trước (`lineHold.byLine`), không
    tính trong cùng chu kỳ (khởi tạo chu kỳ đầu + field đọc: §4.4 bước 3,
    R4-05 — cờ = true ở chu kỳ đầu; đọc field `state`, không đọc
    `candidate`) — rồi truyền vào `lineState()` — module pure
    không tự đọc vị trí, chỉ nhận giá trị thuần.
    **Ghi chú fix round 7 (2026-11-13, audit vong-07 F-06):** kiểu
    `LineHoldInput` đã bị XÓA khỏi `line-hold.ts` — v1 không bao giờ dựng
    nó, `lineHoldTick` truyền các giá trị thuần rời vào hàm pure (đúng
    như đoạn F-07 trên mô tả), và một kiểu chết không được dựng chỉ gây
    nhầm cho vòng sau. Biên dữ liệu vẫn giữ nguyên về bản chất (không
    handle `Sim` nào qua biên); nếu version sau cần một object biên duy
    nhất thì dựng lại kiểu này và construct nó tại biên. Hình dạng trên
    vẫn là đặc tả của các giá trị qua biên, kể cả khi không còn là một
    kiểu trong code.
  - **Nơi lưu line-state (field mới trên `Sim`):** `private lineHold:
    LineHoldState` — `LineHoldState = { byLine: Map<LineKey,
    { state, sinceTick, candidate, candidateSinceTick }>, byPlayer:
    Map<SimPlayer, LineHoldPlayerView>, predictions: LinePrediction[] }`.
    `lineHoldTick` tính và gán field này; mọi consumer khác chỉ ĐỌC nó.
  - `LineHoldPlayerView` (lát cắt per-player đưa vào `intentTarget`):
    `{ lines: Array<{ line, state, lenNow, lenRest }>, prediction:
    LinePrediction | null }` — chỉ các line có cầu thủ đó là đầu mút.
  - `LinePrediction` (MỚI, §2A.2 — ghi vào `lineHold.predictions`):
    `{ player, kind: "phase" | "ball" | "run", predictedAtTick,
    predictedEvent: string, eventTick: number | null, correct: boolean
    | null, leadTicks: number | null, đónPosition: {x,y} | null }` —
    `eventTick/correct/leadTicks` điền khi sự kiện xảy ra (hoặc khi hết
    cửa sổ chờ mà không xảy ra → `correct: false`); chân trời chờ là
    BLANK (B-15).
    **Định danh sự kiện — `predictedEvent` theo từng kind (thêm fix round
    2, N-04; trước đây là string tự do, không có luật matching):**
    - kind `"phase"`: `predictedEvent = "phase:<PhaseLabel>"` (vd
      `phase:organised_defence` — 1 trong 6 label của `types.ts`).
      Sự kiện tương ứng = tick đầu tiên `phaseAt` của đội cầu thủ đó
      trả đúng label đó; `eventTick` = tick đó. Đúng khi sự kiện xảy ra
      trong chân trời B-15 tính từ `predictedAtTick`.
    - kind `"ball"`: `predictedEvent = "ball:<x>,<y>"` — điểm đến dự đoán
      của bóng, theo mét, home frame, 1 chữ số thập phân (vd
      `ball:72.5,12.0`). **Carrier (sửa fix round 3, R3-02 — bản cũ không
      nói carrier nào): carrier là cầu thủ đang giữ bóng (`Sim.carrier`,
      `sim.ts:502`) tại `predictedAtTick`.** Một prediction kind `"ball"`
      chỉ được ghi khi carrier ≠ null tại tick ghi; T2 không ghi prediction
      khi bóng đang bay / bóng lỏng / restart (không có carrier để kick
      tiếp). Sự kiện tương ứng = cú kick TIẾP THEO CỦA ĐÚNG CARRIER ĐÓ
      (pass / shot / clearance — event trong `events`) sau
      `predictedAtTick`; `eventTick` = tick kick. **Mất bóng giữa chừng:**
      nếu carrier dự đoán mất quyền giữ bóng (possession đổi sang cầu thủ
      khác, hoặc bóng bị đối thủ lấy) TRƯỚC khi kick thì sự kiện không
      còn xảy ra được nữa — prediction được quyết là SAI ngay tại tick
      mất bóng (`correct: false`, `eventTick: null`, `leadTicks: null`,
      ghi tick mất bóng vào trace); cú kick tiếp theo của người khác
      (vd pha phá bóng của đối thủ) KHÔNG phải sự kiện tương ứng. Đúng
      khi kick xảy ra trong chân trời B-15 VÀ **vị trí thực tế bóng tới**
      cách điểm dự đoán không quá B-16 mét — vị trí thực tế định nghĩa
      theo cách flight kết thúc (`advanceFlight`, `sim.ts:3883+`): (a)
      có receiver nhận bóng → vị trí receiver tại tick nhận (carrier mới
      = receiver) — thủ môn bắt gọn thuộc (a), không thuộc (b) (sửa fix
      round 5, R5-01 — xem ghi chú dưới): receiver = thủ môn, điểm =
      vị trí thủ môn tại tick bắt; (b) không ai nhận (và thủ môn không
      bắt gọn) → vị trí bóng tại THỜI ĐIỂM
      `flight` → null, TRƯỚC KHI restart cùng tick dời bóng (sửa fix
      round 4, R4-03 — bản cũ chỉ ghi "vị trí bóng tại tick flight kết
      thúc": trong cùng tick đó engine chạy tiếp restart và dời bóng —
      ghi bàn → `kickoff()` (`sim.ts:1725+`) đặt `ballX/ballY` về giữa
      sân (55, 34) (`:1754-1755`, `cx = PITCH_LENGTH / 2`,
      `cy = PITCH_WIDTH / 2`); ra ngoài → `takeThrowIn` / `takeGoalKick`
      / `takeCorner` → `startRestart` (`:4996+`, đặt bóng về điểm
      restart ở `:5012-5013`); sút bị parry ra sau → `takeCorner` dời
      bóng về góc — nên đọc `ballX/ballY` cuối tick cho bàn thắng ra
      ĐIỂM GIỮA SÂN, không phải điểm cắt vạch cầu môn). Điểm đúng theo
      thời điểm sự kiện: bóng ra ngoài → điểm bóng bị clamp trên biên
      tại `advanceFlight` (`sim.ts:3903-3904`, điểm cắt biên); bóng vào
      lưới → điểm bóng cắt vạch cầu môn; bóng lỏng (bị phá / bật ra) →
      vị trí bóng dừng tại thời điểm `flight` → null. (Sửa fix round 5,
      R5-01: gloss cũ "thủ môn bắt gọn → vị trí thủ môn tại tick bắt"
      đứng trong danh sách điểm theo (b) là SAI vị trí — tại `flight` →
      null (`sim.ts:4122`) `ballX/ballY` vẫn là điểm đích đã clamp
      (`:3990-3991`), còn thủ môn ở `(gk.x, gk.y)` cách đó một khoảng
      `gkDist`; bóng chỉ về tới vị trí thủ môn SAU ĐÓ, trong
      `gkCatchSave` (`:4869-4870`: `ballX = gk.x; ballY = gk.y;`, đồng
      thời `carrier = gk`). Vì vậy GK bắt gọn KHÔNG đọc theo (b) mà
      thuộc (a) như trên: receiver = thủ môn, điểm = vị trí thủ môn tại
      tick bắt — và câu cũ "head rule nay khớp chúng" là SAI ở đúng
      trường hợp này nên bỏ; head rule (a)/(b) nay khớp các gloss còn
      lại.) Cùng một lựa chọn áp cho penalty được thủ môn cứu: penalty
      đi chung đường `flight` → null ở `:4122` rồi
      `resolvePenaltyFlight` (`:4394+`) — cứu bắt gọn thì gọi
      `gkCatchSave` (`:4437`) nên thuộc (a), điểm = vị trí thủ môn tại
      tick bắt; penalty bị parry thì `startLooseBall` (bóng lỏng) nên
      thuộc (b), điểm = điểm đích đã clamp đọc tại `flight` → null.
      T2 ghi điểm này bằng cách đọc vị trí ngay khi `flight` → null
      trong `advanceFlight` / `resolvePassFlight` (`:3997+`) /
      `resolveShotFlight` (`:4119+`) — receiver/goal/GK resolve ở hai
      hàm riêng được `advanceFlight` gọi (`:3938`, `:3992`), không phải
      cùng một hàm — không đọc `ballX/ballY` cuối tick; TRỪ trường hợp
      GK bắt gọn (kể cả penalty): đọc vị trí thủ môn tại tick bắt
      (`ballX/ballY` sau `gkCatchSave`, hoặc `gk.receiptX/Y` —
      `sim.ts:4872-4873`), không đọc `ballX/ballY` tại thời điểm
      `flight` → null. Một định nghĩa, bao hết các trường hợp — GK bắt
      gọn thuộc (a), các trường hợp còn lại không ai nhận thuộc (b) —
      không còn "điểm bóng dừng" mơ hồ.
    - kind `"run"`: `predictedEvent = "run:<slot>:<bearing>"` — slot của
      người được đoán sẽ chạy (vd `run:LW`) + bearing dự đoán của hướng
      chạy, theo độ. **Quy ước bearing (sửa fix round 3, R3-01b — bản cũ
      chỉ ghi "0–359, frame sân" mà không định nghĩa 0° là hướng nào,
      quay chiều nào): bearing tính trong HOME FRAME — vị trí cầu thủ
      đội khách được mirror về home frame bằng cùng phép mirror như
      `anchorFor` (`sim.ts:230`: `[PITCH_LENGTH − x, PITCH_WIDTH − y]`,
      sân 110 × 68 m, `sim.ts:165-166`); 0° = hướng +x (hướng tấn công —
      về phía khung thành đối phương trong home frame); góc tăng NGƯỢC
      chiều kim đồng hồ về phía +y, tức `bearing = atan2(dy, dx)` theo độ,
      chuẩn hóa về [0, 360) — cùng quy ước với `headingCurr` của engine
      (`sim.ts:961`: `Math.atan2(ry, rx)` — sửa fix round 4, R4-01: bản
      cũ ghi `:967`, nhưng `:967` là `p.runStartX = p.x;`; gán
      `headingCurr` nằm ở `:961`). Lệch bearing = hiệu vòng tròn
      nhỏ nhất, trong [0, 180].** Sự kiện tương ứng = lần chạy off-ball
      (M1/M2 run) tiếp theo của đúng cầu thủ đó (xác định bằng field
      `player` của `LinePrediction`, slot trong chuỗi chỉ là nhãn đọc)
      sau `predictedAtTick`; `eventTick` = tick run bắt đầu (**theo log
      run mới của T2 — xem dưới; sửa fix round 3, R3-01c: bản cũ ghi
      "theo log run của engine" trong khi engine KHÔNG có log run nào có
      tick — chỉ có `runKind` (`sim.ts:351`), `runStartX/Y` (vị trí phát
      run, không phải tick), episode keys không có tick
      (`sim.ts:387-390`); `startTick` duy nhất trong code là của `Flight`
      (bóng bay, `:417`), không phải của run**). **Hướng thực tế (sửa
      fix round 3, R3-01a — bản cũ đo "hướng trong cửa sổ 6 tick" lấy từ
      nhịp stagger, mà nhịp stagger không liên quan gì tới việc đo hướng
      chạy ban đầu): hướng thực tế = vector dịch chuyển RÒNG của cả run
      — từ vị trí phát run (`runStartX/Y`, `sim.ts:349`) tới vị trí
      runner tại tick run kết thúc (`runKind` → null) — tức cửa sổ đo
      CHÍNH LÀ run đó đã kéo dài bao lâu (cap 10 m M1 / 3 m M2,
      `offball.ts:14-15`, hoặc bị cắt sớm do đổi possession/carrier, rớt
      khỏi anticipation store, m2-block — `sim.ts:858-859, 891-892,
      926-934`), không phải một cửa sổ tick bịa sẵn. Dùng hướng ròng
      thay vì hướng phát (`runDirX/Y`) vì prediction đoán nơi runner
      THỰC SỰ đi tới, mà hướng phát có thể bị cắt / phản xạ ở biên giữa
      run.** Đúng khi run bắt đầu trong chân trời B-15 VÀ hướng ròng
      lệch khỏi bearing dự đoán không quá B-16 độ. **Run bị cắt ngay khi
      phát:** run mà tổng dịch chuyển ròng < D_MIN (ngưỡng "có di chuyển"
      của B-18, §2A.1 — tái dùng, không đặt số mới) thì không tính là
      sự kiện (không có hướng để đo) — matching chờ run tiếp theo của
      đúng cầu thủ đó trong chân trời B-15. **Run bắt đầu trong chân trời
      nhưng chưa kết thúc khi trận hết:** verdict để `correct: null`,
      loại khỏi mẫu hit rate, ghi lý do "run chưa kết thúc".
      **Log run — instrumentation mới của T2 (R3-01c, spec chính xác):**
      `Sim` ghi thêm field `runLog: Array<{ player, runKind: "m1" |
      "m2", startTick, startX, startY, endTick: number | null, endX:
      number | null, endY: number | null, endReason: "cap" |
      "possession" | "carrier" | "store-drop" | "m2-block" |
      "anticipation-entry" | "became-carrier" | "open" }>` vào kết quả
      trận. Ghi tại đúng chỗ phát run — closure `issue()` trong
      `currentRun` (`sim.ts:942`, gán `p.runKind = kind` tại `:970`,
      cùng chỗ gán `p.runStartX/Y`): append entry với `startTick = tick`
      hiện tại.
      Đóng entry tại mỗi chỗ gán `runKind = null` của đúng cầu thủ đó:
      đổi possession/carrier (`:891-892`), rớt khỏi store (`:926-931`),
      m2-block (`:933-934`), cắt khi vào anticipation store (`:858-859`),
      thành carrier (`:2234`); run còn mở khi trận hết thì `endReason =
      "open"`. **Hook đóng riêng cho run hết cap (thêm fix round 4,
      R4-02 — bản cũ liệt kê `sim.ts:924` như một chỗ gán `runKind =
      null`, là SAI: `:924` là guard `if (p.runKind !== null &&
      dist(p.x, p.y, p.runStartX, p.runStartY) < p.runCapM)`, không gán
      null ở đó; grep toàn `sim.ts` chỉ có 5 chỗ gán null
      (`:859/:892/:931/:934/:2234`), không có `:924`):** khi run hết
      cap, control rơi khỏi nhánh tiếp tục ở `:924` và `runKind` giữ
      nguyên giá trị cũ (stale) — không có tick đóng nào theo luật "đóng
      tại mỗi chỗ gán null", nên T2 PHẢI chèn một hook đóng riêng ngay
      sau khối guard `:924`, TRƯỚC khi code bên dưới (`:940+`) có thể
      gọi `issue()` phát run mới trong cùng lượt `currentRun`: nếu tại
      điểm đó `p.runKind !== null` VÀ `dist(p.x, p.y, p.runStartX,
      p.runStartY) >= p.runCapM` thì đóng entry đang mở của cầu thủ đó
      với `endTick` = tick hiện tại, `endX/Y` = vị trí hiện tại,
      `endReason = "cap"`. Hook này bắt đúng trường hợp guard rơi khỏi
      nhánh vì hết cap (trường hợp còn lại — `runKind` đã null do các
      điểm gán `:931/:934` trong guard, hoặc run tiếp tục và hàm đã
      `return` ở `:937` — không tới được hook); nó là hook đóng CHÍNH
      cho cách kết thúc thường gặp nhất của M1 (chạy đủ 10 m). Mọi điểm
      đóng (kể cả hook cap) chỉ đóng khi còn entry mở — đóng lần hai là
      no-op — nên entry đã đóng ở hook cap không bị đóng lại ở điểm gán
      null sau đó. Mỗi cầu thủ tối đa 1 entry mở tại một thời điểm —
      hook cap là điều kiện để luật này giữ được: không có nó, `issue()`
      lần sau append entry mới trong khi entry cũ còn mở. `eventTick`
      của matching = `startTick` trong log này; hướng ròng tính từ
      (`startX`, `startY`) và (`endX`, `endY`) của cùng entry, mirror về
      home frame trước khi tính bearing.
    Với cả ba kind: hết chân trời B-15 mà sự kiện tương ứng không xảy ra
    → `correct: false`, `eventTick: null`. `leadTicks` = `eventTick −
    predictedAtTick` (số tick đón trước; âm = đoán sau sự kiện, không
    tính là đón trước). Luật matching này là thứ P2/P3 dùng để tính hit
    rate — T2 không tự phát minh cách matching khác.
- `LineTraceRecorder`: ghi transition (line, từ → tới, tick, trigger,
  phase) + diện tích trực tiếp từng tam giác của line tại tick transition
  (§4.4 bước 5 — để P4 đếm triangle-break từ trace mà không cần chạy lại
  sim) + cờ `otherEdgesActive` của từng tam giác tại tick đó (thêm fix
  round 3, R3-04b — để verdict NGẮT-đứt tái suy ra được từ trace một
  mình) + mẫu 5 Hz quanh đổi phase (§5.7) + prediction trace
  (`LinePrediction[]`, §2A.2). Ghi vào kết quả trận qua một field mới —
  không sửa cấu trúc snapshot/event hiện có.

### 6.2 Hook vào `sim.ts` — theo tên file + hàm, không nói chung chung

| Hook | Vị trí | Việc làm | Không được làm |
|------|--------|----------|----------------|
| `adjustedAnchor(p)` (`sim.ts:763`) | Anchor đã điều chỉnh theo team instruction | Cộng thêm **phase deformation offset** (sửa fix round 2, N-10):
  offset = `REST_POS[slot(p)][phase hiện tại của đội p] − anchor[slot(p)]`
  (§6.1, BLANK B-19 — tra bảng, không tính từ line-state). Ở v1, khi
  B-19 còn `null`, offset = 0 (không bịa số thay thế) và anchor giữ
  nguyên như hiện tại. Mô tả kênh/line ở §3 là ràng buộc mà bảng
  `REST_POS` phải thỏa khi đo xong, không phải công thức tính offset | Không đổi logic instruction hiện có (lineHeight/width); không đổi `anchorFor` / `anchorForPlayer` |
| `intentTarget(p, kind, tick, lineCtx?)` (`sim.ts:2056`) | Mục tiêu di chuyển của intent | Chữ ký mới (thêm fix round 1, F-07): tham số thứ tư tùy chọn `lineCtx: LineHoldPlayerView` (lát cắt per-player từ `this.lineHold`, §6.1 — chỉ các line của chính `p` + prediction của `p`). SUPPORT / RECOVER / HOLD_SHAPE target = adjustedAnchor(p) (xem hàng trên — ở v1 bằng đúng anchor, vì offset = 0 khi B-19 còn `null`; khi B-19 đo xong thì bằng `REST_POS[slot(p)][phase]`) + **lực kéo về phía GIỮ** (thêm fix round 2, N-10; sửa fix round 3, R3-11: bản cũ viết target = "anchor đã biến dạng… + lực kéo" ở phần chữ nhưng công thức lại viết `REST_POS + Σc_ℓ` — `null + vector` ở v1; nay chữ và công thức cùng một cơ số duy nhất là `adjustedAnchor(p)`, tính được ở mọi trạng thái BLANK) + đón trước theo `lineCtx.prediction` (§2A.2). **Công thức lực kéo:** với mỗi line ℓ của chính `p` đang ở trạng thái CĂNG hoặc CHÙNG, gọi `e_ℓ = lenNow(ℓ) − L0[ℓ][phase]` (phần dài/thiếu so với độ dài nghỉ, theo mét; dương = CĂNG, âm = CHÙNG; ở v1 khi L0 còn BLANK thì dùng độ dài đầu phase làm mốc tạm như §6.1, ghi rõ là tạm). Đóng góp của line ℓ vào mục tiêu của `p` là vector `c_ℓ = +sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ (sửa fix round 7, 2026-11-13 — quyết Danny: lời văn thắng, công thức theo lời văn; dấu cũ −sign là anti-restoring ở cả hai chiều, xem fixReport_7; lời văn không đổi)`, trong đó `û_ℓ` là vector đơn vị từ `p` tới đầu kia của line ℓ (kéo `p` về phía đầu kia khi line CĂNG, đẩy ra khi line CHÙNG) và `g_pull` là **gain kéo — BLANK B-21 (§7.1), không có số ở v1** (sửa fix round 3, R3-03: bản cũ viết hệ số chia đôi với lý do "đầu kia cũng chịu một nửa" — lý do đó sai theo chính cơ chế của design: hai đầu mút hành động ở lượt stagger khác nhau, đọc line-state cũ tới 6 tick, và mục tiêu chỉ là offset vào intent target bị cap tốc độ chặn — nên hệ số là một gain đã chọn, không phải hằng số suy ra từ đối xứng; giá trị 0,5 ở bản cũ là giả thuyết chưa đo, đã rút lại thành BLANK). Mục tiêu cuối = `adjustedAnchor(p) + Σ_ℓ c_ℓ`. Tổng này là offset vào intent target, không phải dịch chuyển tức thời — độ dịch chuyển thực tế mỗi tick vẫn bị giới hạn bởi cap tốc độ/di chuyển sẵn có của engine (T2 không đổi cap nào). **Line có một đầu mút BLANK không đóng góp lực kéo (R3-03):** line ở GIỮ-theo-prior (§2) nên `c_ℓ = 0` cho cả hai đầu mút trong chu kỳ đó; phần lệch còn lại không được kéo, ghi vào trace kèm cờ blank, đếm riêng ở D9 (§5.7). `lineCtx` vắng mặt (gọi từ chỗ khác) → hành vi cũ, không line-hold | Không đổi công thức SUPPORT 25% cap 6 m hiện có trừ khi line-state yêu cầu rõ — mọi thay đổi ghi vào IMPLEMENT-LOG |
| `microDecide(tick)` (`sim.ts:2096`, gọi MỖI tick; stagger per-player `tick % 6 === playerIndex % 6`) | Ra intent | Đọc `this.lineHold` đã tính ở `lineHoldTick` gần nhất (không tính lại trong microDecide); truyền `this.lineHold.byPlayer.get(p)` làm `lineCtx` vào `intentTarget` (chỉ ở lượt stagger của chính `p`); intent kind giữ nguyên (SUPPORT/RECOVER/HOLD_SHAPE/HOLD) | Không đổi tần suất stagger, không đổi kind logic, không thêm kind mới |
| `refreshTeamRoles(tick)` (`sim.ts:5175`) | Gán role theo phase | **Không đổi.** Line-hold đọc `p.teamRole` (đã có) để biết vai trò cấu trúc; không gán role mới | Không sửa `team-roles.ts`, không thêm `TeamRole` mới ở v1 |
| `step(tick)` | Vòng lặp chính | Gọi `lineHoldTick()` (đánh giá state + ghi trace) **khi `tick % 6 === 0`** (một nhịp toàn cục 5 Hz xác định — sửa F-11: KHÔNG phải "cùng nhịp microDecide", vì microDecide chạy mỗi tick và stagger theo từng cầu thủ `tick % 6 === playerIndex % 6`, `sim.ts:2096-2099,2209`; nhịp toàn cục `tick % 6 === 0` trùng với lượt stagger của cầu thủ index 0/6/12/18, còn các cầu thủ khác đọc line-state mới nhất **≤ 6 tick tuổi** ở lượt của mình — sửa fix round 2, N-09: bản cũ ghi ≤ 5 tick là thiếu nhóm stagger `tick % 6 === 0`, nhóm này đọc state tính ở chu kỳ trước nên cũ đúng 6 tick; giữ nguyên thứ tự `lineHoldTick` SAU microDecide, chỉ sửa bound, không dời vị trí gọi), sau `microDecide`, trước movement loop | Không gọi mỗi tick (tốn kém vô ích — state không đổi nhanh hơn 5 Hz); không chèn trước `microDecide` |
| Kết quả trận (`run()`, `sim.ts:5191`) | Export | Thêm field `lineHold` (trace + tổng hợp theo phase, §5.7) | Không sửa `events`, `snapshots`, `playerMetrics`, `tactical` hiện có — exporter cũ (`timeline-export.ts`) phải chạy không đổi |

**Thứ tự ưu tiên trong movement loop giữ nguyên:** restart > flight >
M2 > M1 > anchor drift. Line-hold chỉ di chuyển **điểm neo** (reference)
mà các cơ chế trên quay quanh — nó không sửa hướng chạy M1/M2, không sửa
`decide()` / `scorePassTargets()`, không sửa luật chuyền/sút. Một cơ chế
một lúc (loop law).

### 6.3 MUST NOT touch (cấm)

- **P1 perception:** `perception.ts`, `perceivedMate`, `nearestOpponentAtPerceived`,
  `BLANK_OPEN_CAP_M`, `halfLifeSeconds`, `isBlank`, mọi logic BLANK —
  line-hold chỉ ĐỌC perceived positions, không sửa cách cảm nhận.
- **Orbit fix:** `RESTART_WATCHDOG_TICKS`, restart watchdog, mọi logic
  restart — line-hold không chạm restart.
- **Restart logic:** `restartPending`, `restartRestriction`, taker logic.
- **`phaseAt` (`sim.ts:1629`):** không đổi cửa sổ 150 tick, không đổi
  luật chia third — line-hold giữ HAI đồng hồ riêng (`phaseClock` 0–300
  tick cho attack, `defPhaseClock` 0–240 tick cho defence, §3.6).
- **Off-ball runs M1/M2:** không sửa `offball.ts`, không veto / rút ngắn
  run ở v1 (xem Q-04 — veto là ứng viên v2, không phải v1).
- **Spec tactics:** `SHAPE-LINES-4-2-1-3.md` là READ-ONLY — mọi sửa spec
  ghi vào report, không sửa file.
- **Không branch, không commit, không push/deploy** (T2 mới làm, theo
  CYCLE-README).

### 6.4 Acceptance criteria (cho T2 + QC) — VIẾT LẠI fix round 1 (F-01/F-12 + LH-07)

> Tiêu chí chi phối (LH-07): **trận sim có đá như trận thật không — từng
> cầu thủ có hành xử như cầu thủ thật không.** Không có mục nào dưới đây
> được đọc thành "qua cổng số". Mọi so sánh đều per-player, đối chiếu
> video/trận thật; số aggregate chỉ đọc hướng.

1. Graph trong code khớp §1.2 đúng 21 line + 2 line phase (+ 2 mirror khi
   Q-01 chốt MC-lùi) (kiểm bằng test liệt kê — cùng phép kiểm §1.3, chạy
   trên graph trong code).
2. Mọi line trong code nằm trong ≥1 tam giác **HÌNH HỌC** (topo + diện
   tích > 0 ở anchor nghỉ của phase — test tự động, 0 exception trừ
   defect LDM—RDM ở trạng thái nghỉ đã ghi rõ ở §1.3, được quản lý bằng
   luật mở-tam-giác + B-04/Q-03, không được báo "0 defect"). **Thêm fix
   round 2 (N-01):** kiểm động — test/trace phải cho thấy `lineState()`
   tính NGẮT-đứt từ diện tích trực tiếp (`triAreas`, §6.1) đúng luật §4.1:
   một line ở độ dài nghỉ mà tam giác duy nhất suy biến ở vị trí trực tiếp
   phải ra NGẮT-đứt và đếm vào P4, không ra GIỮ.
3. Suite: **không có fail MỚI** so với baseline 191/195 (`feat/p1-perception`
   @ `7945e00`). Hard-gate fail = STOP + diagnose, không deploy.
4. **Per-player awareness (§5.7-P1):** báo cáo T3 nêu được, theo từng cầu
   thủ/vai trò/phase, chuyển động thực lệch chuyển động kỳ vọng thế nào
   (đúng hướng / chậm / sai hướng / không di chuyển — phân loại theo luật
   §2A.1, ngưỡng B-18) — và chỉ rõ cầu thủ/vai trò nào thiếu awareness
   và thiếu thế nào. **Tiêu chí bao phủ "đầy đủ" (thêm fix round 2, N-05):**
   báo cáo phải nêu đủ **11 slot × mọi phase đã xuất hiện, CHO MỖI ĐỘI**
   (sửa fix round 3, R3-09: bản cũ chỉ ghi "11 slot × mọi phase", đọc
   theo nghĩa đen thì một báo cáo chỉ nêu đội nhà, bỏ hẳn đội khách, vẫn
   thỏa chữ của tiêu chí — phase là cặp bất đối xứng, mỗi đội có 11 slot
   và tập phase riêng, §2 — nên tổng cộng **22 slot: 11 nhà + 11
   khách**) trong các trận đo (một phase xuất hiện ≥1 lần trong trace
   thì phải có hàng cho nó, kể cả khi kết quả là "không cầu thủ nào
   thiếu awareness ở phase này" — ghi rõ là không có, không bỏ trống);
   một báo cáo chỉ nêu 2–3 cầu thủ thì KHÔNG đạt tiêu chí này. Chấp nhận = **báo cáo
   làm được việc này đầy đủ và trung thực** (kể cả khi kết quả là nhiều
   cầu thủ vẫn thiếu awareness — đó là phát hiện, không phải fail);
   KHÔNG chấp nhận = báo cáo chỉ có số đội mà không nêu được tên ai
   thiếu, hoặc thiếu slot/phase mà không ghi lý do. Không đặt ngưỡng số cho P1 ở v1 (B-14/B-18 BLANK).
5. **Per-player prediction (§5.7-P2/P3):** báo cáo T3 nêu được, theo từng
   cầu thủ, độ sớm + tỉ lệ đoán đúng + độ chính xác điểm đến, và mọi lần
   đoán sai kèm hệ quả line/tam giác vỡ. **Tiêu chí bao phủ (thêm fix
   round 2, N-05):** mọi prediction đã ghi trong trace đều phải được
   hạch toán (đúng + sai = tổng số prediction, không lấy mẫu); mọi lần
   đoán sai phải kèm đủ 4 trường (§2A.4). Chấp nhận = trace ghi đủ 4
   trường cho mọi lần đoán sai (§2A.4); không đặt ngưỡng hit rate ở v1
   (B-15/B-16 BLANK).
6. **Match integrity — "nhiễu" định nghĩa rõ (sửa F-12):** A/B fixed
   seeds — số bàn thắng / sút / lỗi của line-hold không lệch khỏi
   baseline ngoài **nhiễu, định nghĩa = khoảng [min, max] của chính
   metric đó trên tập seed cố định của baseline** (cùng seed, cùng số
   trận; chạy baseline trên tập seed đó, lấy min–max làm băng nhiễu).
   **Tập seed cố định (thêm fix round 2, N-06): seeds [42, 1, 2, 3, 4, 5,
   6, 7, 8, 9] — 10 seed × 1 trận full 90 phút (5400 s, 30 tps) mỗi seed.**
   Đây là tập seed đa-trận đã có trong engine (`engine/measure-goals-seeds.ts`,
   10 seed, 5400 s — chính script đó ghi chú 5 seed là quá ít cho số bàn
   thắng, nên tập 10 seed được chọn làm chuẩn cho băng nhiễu); baseline và
   line-hold chạy đúng cùng 10 seed này, cùng fixture
   `fixtures-mu-vs-arsenal.json`. Đổi tập seed = đổi định nghĩa nhiễu —
   mọi báo cáo A/B phải ghi rõ tập seed đã dùng; chạy với tập khác thì
   băng nhiễu tính lại từ đầu và ghi rõ là tập khác.
   Giá trị A/B nằm trong băng = nhiễu (chấp nhận được); nằm ngoài băng
   = thay đổi thật, phải giải thích (không tự kết luận tốt/xấu). So sánh
   theo seed, không theo cổng tuyệt đối. Các số chẩn đoán D1–D9 (§5.7)
   chỉ đọc hướng (triangle-break, thời gian tái lập, compactness tiến
   về phía số thật là tín hiệu tốt, không phải điều kiện pass/fail).
7. Trace 5 Hz quanh đổi phase có đủ dữ liệu để vẽ được thứ tự căng/chùng
   (§5.7-D7) + prediction trace đủ để tính P2/P3 — nếu trace thưa tới
   mức không thấy thứ tự thì T2 chưa xong.
8. Không có số BLANK nào bị điền lén thành hằng số trong code — mọi
   `L0` / ngưỡng đều là `null` + ghi nguồn đo (§7). QC kiểm bằng grep.
9. **Cảnh báo hình học line phase (thêm fix round 4, R4-04 — §5.7-P4b):**
   báo cáo T3 phải có mục cảnh báo hình học cho line phase/mirror đang
   KÍCH HOẠT (số lần + line + tick + phase + diện tích từng tam giác,
   theo format P4b). Chấp nhận = mục này có mặt với đủ field cho mọi
   lần tam giác suy biến trong lúc KÍCH HOẠT; không chấp nhận = báo cáo
   P4 = 0 mà không nêu cảnh báo P4b nào trong khi trace cho thấy tam
   giác line phase suy biến (miễn mà không báo cáo = giấu lỗi hình học).

## 7. BLANK list + PROVISIONAL reuse

### 7.1 BLANK — chưa đo từ tracking thật, không bịa số

| # | Đại lượng | Cần đo từ | Ghi chú |
|---|-----------|-----------|---------|
| B-01 | `L0[line][phase]` — độ dài nghỉ của 21 line × 6 phase | Tracking thật (SoccerTrack / trận thật), trung vị theo phase | Toàn bộ bảng là BLANK ở v1; v1 dùng thứ hạng tương đối (§6.1); nhất quán với B-19 trong băng B-23 (§6.1, sửa fix round 3, R3-07) |
| B-02 | Băng GIỮ (trên/dưới L0) + ngưỡng đứt (NGẮT-đứt) cho mỗi line | Tracking thật: phân phối độ dài line theo phase | Ngưỡng đứt khác nhau theo line (line biên chịu giãn hơn line ngang DEF) — không dùng một ngưỡng chung |
| B-03 | Hysteresis N tick (đổi trạng thái sau N tick liên tục) | Tracking thật / thực nghiệm A/B | Không có N thì log nhấp nháy — B-03 là blocker cho trace có nghĩa |
| B-04 | Khoảng tách ngang pivot ở phòng ngự (DM→TG, MC→PG) | Tracking thật: vị trí 2 pivot ở organised defence | §3.4 |
| B-05 | FB dâng bao xa ở build-up / progression; GK dâng bao xa ở progression / final third | Tracking thật | §3.1–§3.3 |
| B-06 | Trigger pressure: khoảng cách perceived đối thủ–carrier nào thì kích hoạt GK—LDM / đổi vai pivot | Tracking thật + perception log | Không lấy pressRadius hiện có làm trigger line — hai thứ khác nhau |
| B-07 | Độ trễ line đổi trạng thái theo khoảng cách từ bóng (propagation delay) | Trace 5 Hz (§5.7-D7) sau khi T2 chạy | Đo được từ engine, nhưng số thật phải đối chiếu tracking |
| B-08 | Thời gian tái lập (re-formation time) theo trigger | Trace 5 Hz sau khi T2 chạy | §5.7-D6 / P5 |
| B-09 | Tốc độ dịch chuyển khối (m/s) + tốc độ tái lập | Tracking thật | Không có tốc độ thì không biết khối "đi" nhanh hay chậm |
| B-10 | Trigger chọn pivot lùi (DM mặc định vs MC — theo flank bóng? theo phía pressing? theo CB nào bị kèm?) | Tracking thật / quyết định chiến thuật (Q-01) | §1.1 |
| B-11 | Tốc độ chạy chỗ của hàng 3 trong attacking transition (bung ra nhanh cỡ nào) | Tracking thật | §5.6 |
| B-12 | Set piece shape | Ngoài phạm vi — gap mở của file 55 | §3.9 (sửa F-10: bản cũ ghi §3.7, section này không tồn tại) |
| B-13 | Tick kết thúc burst counter-press trong [150, 240] (5–8 s) | Tracking thật / thực nghiệm A/B | §3.6, §5.5(c) — `defPhaseClock` chạy tới 240 tick; burst hết ở tick nào trong khoảng này là BLANK |
| B-14 | Vector chuyển động kỳ vọng per-player theo vai trò phase + line (hướng + độ lớn) | Tracking thật: quỹ đạo cầu thủ theo vai trò/phase | §2A.1, §5.7-P1 — v1 báo cáo hướng + thứ hạng độ lớn, không báo số tuyệt đối |
| B-15 | Chân trời prediction (horizon): đoán trước bao lâu thì còn tính là "đoán" (P-a/P-b/P-c) + cửa sổ chờ sự kiện cho `LinePrediction` | Tracking thật: phân phối thời gian từ lúc cầu thủ bắt đầu đón tới lúc sự kiện xảy ra | §2A.2, §5.7-P2, §6.1 |
| B-16 | Ngưỡng "đoán đúng": sai số điểm đến bao nhiêu mét thì tính là đúng (P-b), sai hướng run bao nhiêu độ thì tính là sai (P-c) | Tracking thật: phân phối sai số đón của cầu thủ thật | §2A.2, §5.7-P2 — không đặt ngưỡng ở v1; định danh sự kiện cho matching xem §6.1 `LinePrediction` (N-04) |
| B-17 | Diện tích tam giác tối thiểu (m²) tính là "mở" trong đánh giá hình học ĐỘNG (ngưỡng suy biến lúc chạy cho `lineState()`) | Tracking thật: phân phối diện tích tam giác theo phase — tam giác "thật" nhỏ nhất là bao nhiêu m² | §1.3, §4.1, §4.4 bước 3, §6.1 — ở kiểm tĩnh anchor, ngưỡng là đúng 0 (§1.3); lúc chạy vị trí hầu như không thẳng hàng tuyệt đối nên cần ngưỡng riêng, không dùng 0 |
| B-18 | Ngưỡng phân loại P1: θ_OK (góc tối đa tính là "đúng hướng", theo độ), r_OK (tỉ lệ độ lớn tối thiểu tính là đủ nhanh), D_MIN (độ dịch chuyển tối thiểu trong một lượt microDecide — 6 tick, cửa sổ đã chốt — tính là "có di chuyển", theo mét) | Tracking thật: phân phối góc lệch + tỉ lệ độ lớn của cầu thủ thật theo vai trò/phase | §2A.1, §5.7-P1 — luật phân loại (thứ tự kiểm tra + công thức θ/r) đã chốt; chỉ ba ngưỡng là BLANK, không đặt số ở v1; cửa sổ đánh giá chốt ở một lượt microDecide (sửa fix round 3, R3-08 — không để T3 tự chọn); D_MIN tái dùng làm ngưỡng "run có hướng đo được" ở §6.1 kind `"run"` |
| B-19 | `REST_POS[slot][phase]` — vị trí nghỉ của 11 slot × 6 phase (x, y theo mét, home frame) | Tracking thật: vị trí trung vị của từng slot trong từng phase | §3, §4.4 bước 6, §5.7-P5, §6.1–§6.2 — toàn bộ bảng là BLANK ở v1 (dạng `null`); mỗi ô phải thỏa mô tả kênh/line của §3 — kiểm bằng mét chỉ sau khi B-22 đo xong (sửa fix round 3, R3-06); nhất quán với B-01 trong băng cho phép B-23, không còn là đẳng thức cứng (sửa fix round 3, R3-07) |
| B-20 | Bán kính tới nơi P5 (m): cầu thủ cách `REST_POS[slot][phase mới]` bao xa thì tính là "đã về vị trí nghỉ" | Tracking thật / thực nghiệm A/B: phân phối khoảng cách về vị trí nghỉ sau trigger | §5.7-P5 — không đặt số ở v1 |
| B-21 | Gain kéo `g_pull` (không thứ nguyên): hệ số nhân phần lệch |e_ℓ| trong công thức lực kéo `c_ℓ = +sign(e_ℓ) × g_pull × |e_ℓ| × û_ℓ` | Thực nghiệm A/B của T2 (không phải tracking — đây là tham số thiết kế, không phải đại lượng của cầu thủ thật): chạy A/B line-hold với các gain ứng viên, đo sai số còn lại D9 (§5.7) — gain được chọn là gain làm |e| trung bình còn lại sau một chu kỳ kéo nhỏ nhất mà tỉ lệ line có |e| tăng không tăng (không dao động) | §4.4 bước 6, §5.7-D9, §6.2 — thêm fix round 3, R3-03; thay cho hệ số chia đôi ở bản cũ (giả thuyết chưa đo, đã rút lại); không đặt số ở v1 |
| B-22 | Biên kênh: 4 mốc y (m, home frame, trên trục rộng 68 m) chia 5 kênh T / TG / G / PG / P | Tracking thật: phân phối vị trí y của từng slot theo phase — đặt mốc tại khoảng trống giữa các cụm kênh | §2, §6.1 (`REST_POS`) — thêm fix round 3, R3-06; biên không phụ thuộc phase (kênh là phân hoạch cố định của sân — nếu tracking cho thấy kênh dịch theo phase thì đó là finding, không tự đổi định nghĩa); cho tới khi đo xong, ràng buộc kênh của `REST_POS` chỉ kiểm định tính theo nhãn §3 |
| B-23 | Băng lệch cho phép B-01↔B-19 (m): \|L0[line][phase] − khoảng cách giữa hai ô `REST_POS` của hai đầu mút\| tối đa bao nhiêu thì còn tính là nhất quán | Tracking thật: tính cả hai thống kê trên cùng một mẫu tracking; băng = độ trải quan sát được của \|trung vị khoảng cách − khoảng cách của các trung vị\| trên các line/phase (vd phân vị 95 — thủ tục đo, không phải số đặt trước) | §6.1 (`REST_POS`) — thêm fix round 3, R3-07; lệch trong băng = khác biệt thống kê hợp lệ; lệch ngoài băng = rà soát phương pháp đo, không kết luận "một trong hai phép đo sai" |

### 7.2 PROVISIONAL được reuse (đã có trong engine — không phải số mới bịa)

| Hằng số | Giá trị | Nguồn trong engine | Dùng ở đây |
|---------|---------|-------------------|------------|
| Ball-following shift | ±3 m (`0.3 × clamp ±10`) | `lineShift`, `sim.ts:2041` | Nền cho chuyển động theo bóng (§5.0); line-hold mở rộng thành per-line, không thay số |
| SUPPORT shift | 25% về phía bóng, cap 6 m | `intentTarget`, `sim.ts:2056` | Giữ nguyên ở v1 |
| M1 run cap / M2 cap / anticipation cap | 10 m / 3 m / 1.5 m | `offball.ts` | Không đổi; run không bị line-hold veto ở v1 |
| BLANK open cap | 10 m | `BLANK_OPEN_CAP_M`, `sim.ts:172` | Logic unknown = nửa-mở (§2) |
| Press radius | 15 + 20×intensity m; CB 12 m | movement loop, `sim.ts:~2344` | Không phải trigger line (B-06) — chỉ ghi để tránh nhầm |
| Transition window (phaseAt) | 150 tick (5 s) | `phaseAt`, `sim.ts:1629` | Giữ nguyên; line-hold giữ đồng hồ riêng 300 tick cho attack transition + 240 tick cho defence transition |
| Divide-by-zero guard `1e-9` | `d < 1e-9 ? [0,0] : [dx/d, dy/d]` | `unitFrom`, `sim.ts` (lineHoldTick) | **Arithmetic guard, NOT a tuning constant** (fix round 7, audit vong-07 F-12): tránh chia 0 khi vị trí perceived của đầu kia trùng vị trí của `p`; không ảnh hưởng hành vi khi d ≥ 1e-9 |
| Counter-press burst | 5–8 s | Spec GP-3 (file 123, qua spec §2.5) | Spec-given, không phải đo mới; tick kết thúc trong [150, 240] là BLANK B-13 |
| M2 anticipation store (P1-REC) | store `{ players, side }`, cap 1.5 m cumulative, `m2EntryX/Y` | `sim.ts:1776` (`anticipation`), `:824` (`updateAnticipation`), `:871` (`buildAnticipationStore`), `:3121` (`scorePassTargets`) | REUSE cho tầng prediction P-b (§2A.3) — chỉ đọc, không sửa |
| Scan intervals theo position | DM/MC/AMC 1.7 s; DC 2.0 s; FB 2.25 s; winger 2.6 s; ST 2.85 s; GK 1.0–2.5 s | `perception.ts: scanIntervalSeconds` | REUSE — giới hạn độ tươi của mental map cho tầng prediction (§2A.3) |
| Attack transition window | 10 s | Spec TR-1/TR-2 (qua spec §2.6) | Spec-given; tỉ lệ thành công vẫn là lỗ hổng 5 (chưa đo) |

## 8. Câu hỏi mở — KHÔNG tự quyết (trình Danny / QC)

| # | Câu hỏi | Phương án design này chọn (có lý do) | Phương án khác |
|---|---------|--------------------------------------|----------------|
| Q-01 | Pivot nào lùi ở build-up — DM mặc định hay pivot theo phía bóng? | **DM mặc định** (anchor sâu hơn: DM [38,34] vs MC [52,34]; role `BuildUp` của DM CHỈ ở build-up — `team-roles.ts:43-71` — ủng hộ đúng trong phase này). Mirror MC-lùi chỉ khi trigger B-10 được đo/chốt | Pivot phía bóng lùi (linh hoạt hơn, nhưng phức tạp hơn — cần trigger B-10 trước) |
| Q-02 | Attack transition: đồng hồ 5 s (phaseAt) hay 10 s (spec)? | **10 s đồng hồ riêng, phaseAt không đổi** (giữ events/roles ổn định; line-hold tự theo dõi) | Sửa phaseAt thành 300 tick (đụng events + roles — rủi ro lan, không làm ở v1) |
| Q-03 | Tách ngang pivot ở organised defence: DM→TG / MC→PG, hay giữ cả hai ở G? | **Tách** (không tách thì MID 4 chỉ có 3 người thật, half-space TG/PG hở — LD-1) | Giữ ở G (đơn giản hơn nhưng MID 4 giả — lý do cũ "2 pivot chồng nhau không tạo được tam giác với 2 cánh" là SAI về hình học và đã rút lại, sửa F-05: tam giác LDM—LW—LB diện tích 467 m² và RDM—RW—RB 453 m² TỒN TẠI ngay cả khi 2 pivot cùng y=34; 2 pivot cũng không "chồng nhau" — anchor x cách nhau 14 m. Lý do đúng để tách là half-space, không phải tam giác) |
| Q-04 | Line-hold có được veto / rút ngắn run M1/M2 khi run làm đứt line GIỮ? | **KHÔNG ở v1** (một cơ chế một lúc; line-hold chỉ dời điểm neo) | Veto ở v1 (mạnh hơn nhưng gộp 2 cơ chế — vi phạm loop law; để dành v2 nếu T3 cho thấy run là nguyên nhân đứt chính) |
| Q-05 | Line-state trong set piece tính thế nào? | **Đóng băng + cờ `frozen`** (không kết luận gì) | Tính bình thường (sai — shape set piece là hệ khác) / bỏ qua hẳn (mất trace) |
| Q-06 | Áp graph cho cả hai đội (mirror) hay chỉ đội cầm bóng? | **Cả hai đội, mirror qua anchorFor** (mỗi đội tự giữ mạng lưới của mình; phase bất đối xứng §2) | Chỉ đội cầm bóng (sai — đội phòng ngự cũng cần shape) |

## 9. Traceability (REQ → section → TEST → gate)

| REQ | Section | TEST (T2/T3) | Gate |
|-----|---------|--------------|------|
| LH-01 | §1 graph + triangle check; §3 biến dạng; §6 contract | Test liệt kê graph trong code (§6.4 mục 1–2); suite A/B fixed seeds | QC PASS (0 Chặn); suite không fail mới vs 191/195 |
| LH-04 | §5 chuyển động liên tục + §5.7 measurement plan | Trace 5 Hz quanh đổi phase; triangle-break + re-formation time + propagation delay | QC PASS (0 Chặn); trace đủ thấy thứ tự căng/chùng (§6.4 mục 7) |
| LH-02 | §2 (không chasing gates); §5.7-D (chẩn đoán) | Đọc hướng aggregates, không cổng tuyệt đối | Không đặt cổng số — đọc hướng |
| LH-05 | §2A.1 awareness model per-player; §5.7-P1/P4/P5; §6.4 mục 4 | T3 nêu tên cầu thủ/vai trò thiếu awareness + thiếu thế nào (§6.4 mục 4) | QC PASS (0 Chặn); báo cáo per-player đầy đủ + trung thực |
| LH-06 | §2A.2 prediction model per-player (P-a/P-b/P-c); §2A.3 nền P1; §5.7-P2/P3; §6.4 mục 5 | Prediction trace đủ tính độ sớm + hit rate + độ chính xác; mọi lần đoán sai ghi đủ 4 trường | QC PASS (0 Chặn); trace prediction đầy đủ |
| LH-07 | §0 tiêu chí bao trùm; §2A.6 giới hạn; §5.7 mốc video thật; §6.4 (toàn bộ, khung LH-07) | Đối chiếu per-player với video/trận thật (mốc stand 7.5% / recvStatic 17.1% / recvDisp 2.3 m làm tham chiếu, không phải cổng) | QC PASS (0 Chặn); không mục acceptance nào đọc thành "qua cổng số" |
| LH-03 | — (viewer: UI Game chat, ngoài cycle này) | — | — |

## 10. Nguồn tham chiếu (để QC đối chiếu)

- `cycles/cycle-p1-perception-2026-11-09/SHAPE-LINES-4-2-1-3.md` §1–§2
  (READ-ONLY — graph 21 line, biến dạng phase, line phase; tactics-checked 13/11)
- `engine/src/sim.ts`: ANCHORS `sim.ts:205`, `anchorFor` `:222`,
  `adjustedAnchor` `:763`, `perceivedMate` `:605`,
  `nearestOpponentAtPerceived` `:656`, `phaseAt` `:1629`,
  `lastPossessionTick` `:4824`, `lineShift` `:2041`,
  `intentTarget` `:2056`, `microDecide` `:2096` (stagger
  `tick % 6 === playerIndex % 6`, `:2099`; gọi mỗi tick từ `step`
  `:2209`), `refreshTeamRoles` `:5175`, `snapshot` `:1674` (1 Hz),
  `anticipation` `:1776`, `anticipationContext` `:1781` (sửa fix round 2,
  N-11: bản cũ ghi `:1779` — đó là dòng comment, field khai báo ở `:1781`),
  `updateAnticipation` `:824`, `buildAnticipationStore` `:871`,
  `scorePassTargets` `:3121`, `anticipationHoldTicks` `:1797`
- `engine/src/perception.ts`: `PlayerPerception` / `PerceivedTrack`,
  `estimatedPosition`, `halfLifeSeconds`, `isBlank`,
  `scanIntervalSeconds` (DM/MC/AMC 1.7 s, DC 2.0 s, FB 2.25 s, winger
  2.6 s, ST 2.85 s, GK 1.0–2.5 s), `BLANK_CONFIDENCE` 0.15
- `cycles/cycle-p1-perception-2026-11-09/DESIGN-P1.md` §5 (P1-REC:
  anticipation store, cap 1.5 m cumulative, `m2EntryX/Y`) + §6 (P1-USE)
  + §7 (World vs Perception contract)
- `engine/src/team-roles.ts`: `assignRoles`, `roleInPossession`,
  `roleOutOfPossession` (role theo phase, không đổi ở v1)
- `engine/src/offball.ts`: `shiftedReference`, `RUN_CAP_M1_M` 10 m,
  `RUN_CAP_M2_M` 3 m, `M2_ANTICIPATION_CAP_M` 1.5 m
- `engine/fixtures-mu-vs-arsenal.json`: XI + anchor từng cầu thủ (§1.1)
- `engine/src/types.ts`: `PhaseLabel` (6 phase)
- Real-video baseline: stand 7.5%, recvStatic 17.1%, recvDisp median 2.3 m;
  engine nhánh P1 stand 27–46% (CYCLE-README)
