# DIAG — Vị trí cầu thủ theo phase of play (seed 8, engine L5b+§1)

- **Cycle:** `cycles/cycle-phase-positions-2026-11-07/` (CYCLE.md)
- **Dữ liệu:** `viewer-3d/timelines/mu-ars-full-seed8-l5c.json` — 5401 frames @1fps, 3131 events, MU 2–2 Arsenal, engine L5b + AMEND-D §1 (DAMP-LEAD); §2/§3 CHƯA làm. Viewer live vẫn chỉ §1.
- **Loại việc:** ĐO ĐẾM ONLY. Không sửa engine/viewer. Không tuyên bố Done / green_bug_free.
- **Script đo:** `measure_phase_positions.py` → `measure_phase_positions.json`; `measure_carrier_coord.py` → `measure_carrier_coord.json`. Ảnh: `shots/*.png` (7 ảnh, con tự mở xem).
- **Ngày đo:** 2026-11-07.

## §0. Trả lời trực tiếp câu hỏi của ba

**Ba hỏi (ảnh t=0:36, phase "Tiến lên", Saka dẫn bóng): "Tại sao phase công mà lại có cầu thủ đứng ở nhiều vị trí kì cục vậy?" + "Chưa giống thật chính là do nó ko có hợp lý".**

**Trả lời ngắn: vì 3 lỗi đo được, không phải 1 lỗi cảm giác.**

1. **Nhầm cánh hệ thống (lỗi nặng nhất, đo được 100%):** 2 hậu vệ biên của MU (Mazraoui, Shaw) đứng nhầm cánh **100% thời gian** trận đấu; 2 tiền vệ cánh của Arsenal (Saka, Tzolis) đứng nhầm cánh **100% thời gian**. Saka — tiền vệ phải — cả trận đá cánh trái, nhận bóng từ hậu vệ trái Calafiori (đúng khoảnh khắc t=0:36 trong ảnh ba chụp). Đây là lỗi **bảng anchor trong code** (`sim.ts:140-175`), không phải cầu thủ "chọn" sai vị trí. Tổng cộng 20.475 lượt cầu thủ-frame đứng nhầm cánh.
2. **Hàng thủ + thủ môn không có run model — họ đứng yên theo thiết kế:** hậu vệ đứng yên **57,5%**, thủ môn **71,1%**. Cả trận đứng yên **43,3%** (thật: 7,5%). Phase tấn công `organised_attack` tệ nhất: **50,2% cầu thủ đứng yên** — tức là ngay lúc đội mình tấn công, một nửa đội hình đứng tại chỗ. Có lúc 21/22 cầu thủ đứng yên cùng lúc (t=2:23) và bóng nằm 7 giây trên vạch cầu môn không ai xử lý.
3. **Đồng đội quanh người cầm bóng có chạy, nhưng chạy không tạo khoảng trống:** 10 pha dẫn bóng đo được — đồng đội gần nhất chạy trung bình 7,1m/3s (không phải đứng nhìn), nhưng chỉ **2/30 lượt** chạy kết thúc ở vị trí thoáng để nhận chuyền; 13/30 chạy lên nhưng hậu vệ đối phương bám theo ngay; 4/30 chạy theo bóng làm chật chỗ carrier. Chỉ 2/10 pha có ≥1 support đúng + ≥1 người kéo giãn; 1/10 pha cả 3 người gần nhất đứng nhìn (0,4–0,6m/3s).

**"Không hợp lý" của ba là đúng theo nghĩa kỹ thuật:** vị trí cầu thủ trong engine không tuân theo 3 luật bóng đá cơ bản — (a) cầu thủ cánh phải đứng cánh của mình, (b) hàng thủ dâng lên + dạt theo bóng khi đội mình tấn công, (c) đồng đội di chuyển để MỞ lane chuyền chứ không chỉ chạy theo bóng. Cả 3 đều thiếu trong code (xem §4).

## §1. Định nghĩa — ghi TRƯỚC khi đếm

- **Hệ tọa độ:** viewer x ∈ [-55, 55] (cầu môn MU x=-55, Arsenal x=+55, CẢ HAI hiệp — kiểm chứng: GK trung bình H1/H2 gần như giống hệt, đội không đổi sân sau giờ nghỉ). z ∈ [-34,5, 34,5]. 1/3 sân: 36,67m tính từ vạch cầu môn mỗi đội theo x.
- **Phase:** file chỉ có 4 giá trị, tất cả đều là phase của **đội đang cầm bóng** (không có phase phòng ngự trong file — xem §7): `organised_attack` 3118 frame (57,7%), `attacking_transition` 1578 (29,2%), `progression` 619 (11,5%), `build_up` 86 (1,6%). Cầm bóng: MU 2582 frame, Arsenal 2819 frame. Đội cầm bóng xác định bằng role trong frame (đội có role Attack/Progress/BuildUp; kiểm chứng: 0/5401 frame cả 2 đội cùng có role tấn công).
- **Role đội hình (fixture):** MU: Lammens GK; Mazraoui DR, de Ligt DC, Yoro DC, Shaw DL; Baleba DM, Mainoo MC; Fernandes AMC, Rashford AML, Amad AMR, Šeško STC. Arsenal: Raya GK; Timber DR, Saliba DC, Gabriel DC, Calafiori DL; Zubimendi DM, Rice MC; Eze AMC, Tzolis AML, Saka AMR, Havertz STC. (Role trong frame là role theo tình huống — Attack/Progress/BuildUp/Press/HoldLine... — KHÔNG phải role đội hình.)
- **Đứng yên:** `speed_m_s < 0,5` tại frame lấy mẫu 1fps.
- **Cánh trái/phải của một đội:** đội tấn công theo +x (MU) thì cánh trái = -z; đội tấn công theo -x (Arsenal) thì cánh trái = +z. (Kiểm chứng bằng median z của DL/DR: DL +25,2/+24,0; DR -25,2/-24,0.)
- **W1 DEF-HIGH:** hậu vệ (DC/DL/DR) ở 1/3 cuối sân đối phương trong lúc đội mình cầm bóng.
- **W2 FWD-DEEP:** tiền đạo (STC/AMC/AML/AMR) ở 1/3 sân nhà trong lúc đội mình cầm bóng.
- **W3 CLUSTER:** ≥2 đồng đội trong vòng 2m, kéo dài >3s liên tiếp (1 lượt = 1 cặp × 1 đoạn).
- **W4 STATIC-LONG:** 1 cầu thủ đứng yên ≥6 frame liên tiếp (≥5s), tách riêng "lúc bóng lăn" vs "trong 10s sau 1 tình huống cố định" (kickoff/goal_kick/throw_in/corner/free_kick/goal).
- **W5 GK-FAR:** thủ môn cách vạch cầu môn >10m trong lúc bóng ở nửa sân nhà.
- **W6 WRONG-FLANK (cánh):** tiền vệ cánh (AML/AMR) đứng phía cánh ngược với role (|z|>10, rõ ràng ở biên).
- **W6b WRONG-FLANK (hậu vệ biên):** như W6 cho DL/DR.

## §2. Bảng theo phase — cầu thủ đứng ở đâu

### 2.1 Đứng yên theo phase và theo nhóm (mốc thật: 7,5%)

| Phase | Frames | Đứng yên |
|---|---|---|
| organised_attack | 3118 (57,7%) | **50,2%** |
| progression | 619 (11,5%) | 40,8% |
| build_up | 86 (1,6%) | 33,8% |
| attacking_transition | 1578 (29,2%) | 31,1% |
| **Cả trận** | **5401** | **43,3%** (51.431 / 118.822 lượt cầu thủ-frame; pre-L5 là 45,0% — gần như không cải thiện) |

| Nhóm | Đứng yên |
|---|---|
| GK | **71,1%** |
| DF (DC/DL/DR) | **57,5%** |
| FW (ST/AM) | 34,6% |
| MF (DM/MC) | 18,2% |

Đọc: phase tấn công có tổ chức (`organised_attack`, chiếm gần 60% trận) là phase đứng yên NHIỀU NHẤT — ngược với trực giác bóng đá (tấn công tổ chức thì cả đội phải di chuyển). Tiền vệ là nhóm duy nhất di chuyển gần giống thật (18,2%).

### 2.2 Phân bố theo 1/3 sân (lượt cầu thủ-frame)

| Phase | Đội | 1/3 nhà | Giữa sân | 1/3 đối phương |
|---|---|---|---|---|
| organised_attack | MU | 16.851 (49%) | 9.386 (27%) | 8.061 (24%) |
| organised_attack | ARS | 16.625 (48%) | 9.482 (28%) | 8.191 (24%) |
| attacking_transition | MU | 7.994 (46%) | 5.213 (30%) | 4.151 (24%) |
| attacking_transition | ARS | 8.018 (46%) | 5.791 (33%) | 3.549 (20%) |

Đọc: ngay cả khi tấn công có tổ chức, gần một nửa lượt cầu thủ vẫn ở 1/3 sân nhà — hàng thủ không dâng lên theo bóng (xem M2 §4).

### 2.3 Vị trí trung bình theo role — phase organised_attack (x, z; mét, viewer)

| Role | MU (x, z) | ARS (x, z) |
|---|---|---|
| GK | (-50,7; 0,4) | (51,6; 0,0) |
| DC | (-32,9; 0,1) | (34,4; 0,1) |
| DL | (-28,8; **+24,4**) | (30,7; **+23,6**) |
| DR | (-28,9; **-24,4**) | (30,7; **-23,5**) |
| DM | (-7,8; 4,9) | (6,6; 6,3) |
| MC | (8,4; 4,9) | (-9,5; 2,2) |
| AMC | (20,7; -0,9) | (-20,6; 0,1) |
| AML | (21,7; **-20,6**) | (-19,6; **-20,0**) |
| AMR | (22,3; **+20,7**) | (-23,5; **+18,2**) |
| STC | (32,4; 0,6) | (-31,8; 0,4) |

Đọc: **cả 2 đội đặt DL/DR/AML/AMR ở CÙNG phía tuyệt đối** (DL +z, DR -z, AML -z, AMR +z) bất kể đội tấn công hướng nào. Với MU tấn công +x (trái = -z): DL +24,4 là SAI, AML -20,6 là ĐÚNG. Với Arsenal tấn công -x (trái = +z): DL +23,6 là ĐÚNG, AML -20,0 là SAI. Xem cơ chế M1 §4.

### 2.4 Độ trải đội hình (không tính GK)

| Phase | Đội | std_x | std_z | Dài x (max-min) | Rộng z (max-min) |
|---|---|---|---|---|---|
| organised_attack | MU | 29,6 | 16,4 | 110,0 (hết sân) | 68,0 (hết sân) |
| organised_attack | ARS | 30,0 | 15,7 | 110,0 | 68,0 |
| attacking_transition | MU | 25,2 | 15,5 | 108,2 | 67,6 |
| attacking_transition | ARS | 25,1 | 14,8 | 108,8 | 66,5 |
| progression | MU | 24,0 | 15,2 | 104,3 | 66,1 |
| progression | ARS | 25,2 | 14,8 | 105,2 | 61,9 |

Đọc: đội hình trải gần hết sân theo cả 2 chiều trong MỌI phase (dài ~104–110m trên sân 110m) — không có độ compact theo phase. Một đội tấn công có tổ chức mà vẫn có cầu thủ ở cả 2 đầu sân cùng lúc.

## §3. Đếm vị trí kì cục (W1–W6)

### 3.1 Tổng theo phase (lượt cầu thủ-frame; W6/W6b tính cả 2 đội)

| Phase | Frames | W1 | W2 | W5 | W6 (cánh) | W6b (HV biên) | Tổng cờ / 100 frame |
|---|---|---|---|---|---|---|---|
| organised_attack | 3118 | 19 | 0 | 0 | 5.529 | 6.163 | 376 |
| attacking_transition | 1578 | 1 | 32 | 0 | 2.906 | 3.149 | 386 |
| progression | 619 | 6 | 1 | 0 | 1.147 | 1.238 | 386 |
| build_up | 86 | 0 | 1 | 0 | 171 | 172 | 400 |
| **Tổng** | **5401** | **26** | **34** | **0** | **9.753** | **10.722** | **~380** |

Đọc:
- **W1 (hậu vệ dâng cao) và W2 (tiền đạo lùi sâu) HIẾM:** 26 và 34 lượt cả trận — tức là hậu vệ KHÔNG dâng quá cao, tiền đạo KHÔNG lùi quá sâu. Giả thuyết "hậu vệ dâng cao / tiền đạo lùi sâu" bị BÁC bằng số liệu.
- **W5 (thủ môn ra xa) = 0:** thủ môn không bao giờ cách vạch cầu môn >10m khi bóng ở nửa sân nhà — quá thụ động (không sweep), ngược với W1/W2.
- **W6 + W6b = 20.475 lượt — áp đảo tuyệt đối** (99,7% tổng số cờ). Tỉ lệ cờ / 100 frame gần như BẰNG NHAU ở mọi phase (~380) vì nhầm cánh là HỆ THỐNG (hằng số theo thời gian), không phụ thuộc phase.

### 3.2 Nhầm cánh theo từng cầu thủ (chỉ tính frame |z|>10, tức rõ ràng ở biên)

| Cầu thủ | Role | Nhầm / tổng frame ở biên | Tỉ lệ |
|---|---|---|---|
| Mazraoui (MU) | DR | 5.370 / 5.370 | **100%** |
| Shaw (MU) | DL | 5.352 / 5.352 | **100%** |
| Timber (ARS) | DR | 0 / 5.363 | 0% |
| Calafiori (ARS) | DL | 0 / 5.369 | 0% |
| Rashford (MU) | AML | 0 / 4.951 | 0% |
| Amad (MU) | AMR | 0 / 4.893 | 0% |
| Tzolis (ARS) | AML | 5.089 / 5.089 | **100%** |
| Saka (ARS) | AMR | 4.664 / 4.664 | **100%** |

Đọc: 4 cầu thủ sai 100%, 4 cầu thủ đúng 100% — ranh giới sạch theo đội × cặp vị trí (MU: hậu vệ biên sai, cánh đúng; Arsenal: hậu vệ biên đúng, cánh sai). Đây là dấu vân tay của lỗi anchor trong code (M1 §4), không phải nhiễu ngẫu nhiên.

### 3.3 Cụm (W3) và đứng yên dài (W4)

- **W3:** 649 đoạn cụm >3s (≥2 đồng đội trong vòng 2m). Cặp cụm lâu nhất: Šeško–Fernandes 682 giây tích lũy; de Ligt–Yoro 469s; Saliba–Gabriel 403s. 5 đoạn dài nhất đều ở **t=3979–4026 (sau bàn Rice 66:18)**: Havertz–Eze 48s, Rice–Eze 36s, Havertz–Rice 36s... — xem §6 ảnh t=4015: đó là **tổ pressing 6 người Arsenal dồn lại đuổi Fernandes**, không phải đứng cụm tĩnh.
- **W4 (đứng yên >5s lúc bóng lăn): 1.731 lượt**, trung bình **18,2s/lượt**; theo nhóm: DF 848, FW 470, GK 263, MF 150. Dài nhất: Lammens 120s (t=1591–1710, MU cầm bóng tấn công liền 120s + ghi bàn 27:57 — vị trí GK đúng, chỉ thiếu micro-di chuyển); Calafiori 105s + Saliba 104s + Amad 100s (t=80–184: Arsenal cầm bóng tấn công liền ~95s, 15 đường chuyền — hậu vệ Arsenal đứng yên tại chỗ trong khi đội mình tấn công, Amad đứng yên tại chỗ trong khi đội mình phòng ngự). 673 lượt nữa xảy ra trong 10s sau tình huống cố định (hợp lý hơn).

### 3.4 Theo khối 5 phút (W6 ổn định cả trận; W1/W2 rải rác)

W6 theo khối: 487–596 lượt/khối, mọi khối 0–17 đều ~500+ (hệ thống, không theo thời gian). W1 tập trung ở khối 2 (9), 11 (7); W2 ở khối 13 (13), 5 (10), 17 (7). Không có khối nào "sạch" nhầm cánh.

### 3.5 Khoảnh khắc t=0:36 (ảnh ba chụp) — đối chiếu bằng số

- Phase trong file: `progression` (= "Tiến lên" trên viewer — viewer map `PHASE_VN['progression']='Tiến lên'`; KHÔNG có mâu thuẫn).
- Bóng (-23,45; 15,21); Saka cầm bóng, tốc độ 7,96 m/s (đang sprint dẫn bóng). Sự kiện: 34,1s Calafiori chuyền 1 chạm cho Saka; 36s Saka quyết định dẫn bóng (attack=78m); 39,5s Saka chuyền cho Havertz.
- **6/22 đứng yên (tốc độ 0,00):** Timber, Saliba, Gabriel (cả hàng thủ Arsenal), Raya, Rashford, Šeško.
- **Nhầm cánh ngay trong khung hình:** Saka (AMR) ở z=+15,2 — cánh TRÁI; Tzolis (AML) ở z=-20,5 — cánh PHẢI. Calafiori (DL) ở z=+28,2 chuyền cho Saka cùng cánh trái — tức là **hậu vệ trái chuyền cho tiền vệ phải đang đá cánh trái**.
- Hàng thủ Arsenal đứng tại x≈30–31 (cách cầu môn nhà ~20m) trong khi bóng ở x=-23 (cách 53m) — không dâng lên, không dạt theo bóng.
- Havertz (STC) ở x=-33,3 — cao hơn bóng 10m về phía cầu môn MU. Vị trí này là ĐÚNG vai trò tiền đạo cắm (giữ chiều cao), không tính là kì cục — ghi rõ để không đổ lỗi sai chỗ.
- Šeško (MU STC) ở (25,0; 0,0), tốc độ 0,00 — tiền đạo MU đứng yên ở 1/3 sân Arsenal trong khi đội mình phòng ngự. Vị trí cao là đúng (chờ phản công), nhưng đứng yên tuyệt đối thì sai.

### 3.6 Đóng băng t=2:23 (t=143) — 21/22 đứng yên

- Bóng nằm YÊN tại (-55, 0) — đúng vạch cầu môn MU — trong **7 giây liên tiếp (t=138–144)**, 19–21/22 cầu thủ đứng yên. Không có bàn thắng, không có tình huống cố định nào trong khoảng này.
- Saka quyết định dẫn bóng ở 135/138/141 (đúng nhịp 3 giây/lần — nhịp decide, xem M4 §4), attack=110m; 144,9s Saka chuyền ra cho Havertz, trận đấu chạy lại (14 người đứng yên ở t=145, 10 ở t=146).
- Cơ chế: BLANK (chưa chứng minh bằng code trong vòng này) — ứng viên: bóng bị kẹp ở biên sân (x không vượt qua -55) + điều kiện ghi bàn đòi bóng VƯỢT QUA vạch; cần kiểm tra code goal-detection + ball clamp. Ghi vào mục BLANK §7.
- Trên viewer, khoảnh khắc này bóng nằm NGOÀI khung hình trái (vạch cầu môn) — màn hình chỉ thấy sân trống với cầu thủ đứng yên (xem ảnh t143-freeze).

### 3.7 Khoảnh khắc kì cục nhất t=66:55 (t=4015, attacking_transition, 8 cờ)

- 8 cờ: W2 4 (Havertz, Eze, Tzolis, Saka — 4 tiền đạo Arsenal ở 1/3 sân NHÀ trong lúc Arsenal cầm bóng) + W6 2 + W6b 2.
- Bóng (32,72; 19,19) — gần Calafiori sau ném biên 4011,7 (Rashford chuyền ra ngoài).
- **Tổ pressing 6 người Arsenal dồn thành cụm** ở x≈20–22, z=-10..+12 (Zubimendi, Rice, Eze, Tzolis, Saka, Havertz), cùng chạy ~3,5 m/s đuổi theo Fernandes — 37 giây trước đó (3981–4016) Fernandes dẫn bóng từ attack=65m lên 110m, Arsenal cử 8 lượt press vào đúng 1 người.
- **Hàng thủ + GK MU: TẤT CẢ tốc độ 0,00** (Lammens -48,0; Mazraoui -28,0/-25,2; de Ligt -29,0/-8,0; Yoro -29,0/+8,0; Shaw -28,0/+25,2) — đứng đúng vị trí neo trong khi bóng ở cách 60–80m.
- Hàng thủ Arsenal: Timber/Saliba/Gabriel 0,50–0,54 m/s (vừa trên ngưỡng đứng yên — bò chậm).

## §4. Cơ chế gốc trong code — phân biệt cơ chế vs triệu chứng

| # | Cơ chế (đã đọc code) | Triệu chứng nó giải thích | Dòng code |
|---|---|---|---|
| M1 | **Bảng anchor mâu thuẫn nội bộ + mirror chỉ theo x.** `ANCHORS`: DR [25,10], DL [25,58], AML [65,12], AMR [65,56] (sim x 0..110, y 0..68; viewer z = y-34,5). `anchorFor` mirror x cho đội khách, GIỮ NGUYÊN y. DR/DL đặt như thể đội quay mặt về -x, AML/AMR đặt như thể quay mặt về +x — 2 quy ước ngược nhau trong cùng 1 bảng. | W6+W6b 20.475 lượt; 4 cầu thủ sai 100% (MU: HV biên; ARS: cánh). Saka đá cánh trái cả trận. | `engine/src/sim.ts:140-175` |
| M2 | **Hàng thủ + GK bị loại khỏi run vector M1.** Movement loop: "midfielders + forwards run on VECTORS... Back line + GK keep the old point-based path (anchor drift + role run offset) — design M1 scope excludes them". GK/DF chỉ có target = anchor + offset tĩnh (runM: Attack 8m / Progress 4m / BuildUp 0m). DF ở role BuildUp → runM = 0 → target = đúng điểm neo → tới nơi là đứng. | DF 57,5% + GK 71,1% đứng yên; organised_attack 50,2% đứng yên; W4 1.731 lượt (DF 848); hàng thủ Arsenal đứng yên ở t=0:36 và t=4015. | `engine/src/sim.ts:~1185-1215` |
| M3 | **Mark guard — hậu vệ bị trói trong 12m quanh neo.** "Do not follow a mark more than 12m from the anchor — the defender holds shape instead." Mark xa hơn 12m → về Covering (neo - 2m) / Holding Line (đúng neo) / Guarding. | Hậu vệ không dâng theo bóng, không dạt theo cánh; W4 DF 848 lượt; 1/3 nhà chiếm ~49% lượt cầu thủ cả khi tấn công (§2.2). | `engine/src/sim.ts:~1310-1330` |
| M4 | **Run hết cap 10m + decide mỗi 90 tick (3s).** `RUN_CAP_M1_M = 10`; run hết cap hoặc đổi carrier/possession là mất run; `decide()` chỉ chạy khi `tick % 90 === 0`. Giữa 2 lần decide, cầu thủ không có run sống thì drift về neo/đứng. | Đóng băng t=138–144 (quyết định dẫn bóng của Saka đúng nhịp 135/138/141); 21/22 đứng yên; đứng yên dài trung bình 18,2s. | `engine/src/offball.ts:15`; `engine/src/sim.ts:1830`; `sim.ts:551-562` |
| M5 | **Không có model giữ bề rộng / cự ly / cover cho đội cầm bóng.** Hướng chạy M1 chỉ có: Attack = thẳng về cầu môn; Progress = lên + chéo biên; BuildUp = trục carrier→shiftedRef hoặc ngang. `laneClear` chỉ dùng làm **cổng sprint** (cho/không cho chạy nhanh), không dùng để CHỌN vị trí hỗ trợ. Không có cơ chế nào bắt đồng đội giữ width, giữ khoảng cách, hay mở lane. | W3 649 đoạn cụm >3s; §5: chỉ 2/30 lượt chạy kết thúc thoáng; 13/30 chạy lên nhưng bị bám theo; 4/30 chạy theo bóng làm chật carrier. | `engine/src/offball.ts:82-110, 220-235`; `engine/src/sim.ts:605, 651` |
| M6 | **Pressing: bán kính hậu vệ ≤12m; ngoài bán kính thì mark/giữ vị trí; GK không bao giờ press.** Back line chỉ press trong 12m, còn lại giữ line. | Tổ pressing 6 người Arsenal dồn vào 1 carrier (t=3981–4016) trong khi hàng thủ 2 đội đứng yên; W4 FW 470 lượt (tiền đạo press không tới nơi thì đứng). | `engine/src/sim.ts:~1240-1300` |
| M7 | **GK không có sweep model.** (§3 AMEND-D — GK sweep drift — CHƯA implement, đang chờ quyết §2.) GK chỉ đứng ở vạch cầu môn. | GK 71,1% đứng yên; W5 = 0 (không bao giờ ra xa >10m); Lammens đứng yên 120s (t=1591–1710). | AMEND-D draft §3.3; `engine/src/sim.ts:~1240` (GK NEVER presses) |

**Cơ chế giải thích NHIỀU NHẤT:** M1 (một lỗi bảng anchor → toàn bộ 20.475 lượt nhầm cánh) và M2 (loại hàng thủ+GK khỏi run vector → sàn đứng yên 43,3% + W4 1.731 lượt). Hai cơ chế này không liên quan nhau — sửa một cái không sửa cái kia.

## §5. Phối hợp quanh carrier (mục bổ sung)

### Định nghĩa lớp (ghi TRƯỚC khi đếm)

- **Mẫu:** 10 pha dẫn bóng (event `dribble`), mỗi khối ~9 phút lấy 1 pha, carrier di chuyển ≥5m trong 3s sau đó. 469 dribble events cả trận (ARS 249, MU 220).
- **Cửa sổ:** [t0, t0+3] (3 giây sau khi carrier bắt đầu di chuyển). Xét 3 đồng đội GẦN carrier nhất tại t0.
- **(a) Support:** di chuyển ≥3m + tiến lên ≥2m (theo hướng tấn công) + kết thúc thoáng bằng lúc đầu (khoảng cách tới đối thủ gần nhất không giảm quá 0,5m).
- **(b) Decoy:** di chuyển ≥3m + có đối thủ áp sát thêm ≥2m vào người này trong cửa sổ (kéo người theo).
- **(c) Giữ biên/chiều sâu:** di chuyển <3m + giữ vị trí rộng (|z|≥15) hoặc giữ khoảng cách ≥12m với carrier (điểm trả về / chiều sâu).
- **(d) Đứng yên:** di chuyển <1,5m trong 3s.
- **(e) Chạy theo bóng:** di chuyển ≥3m + cùng hướng carrier (góc <45°) + khoảng cách tới carrier không tăng (tới gần hoặc giữ nguyên).
- **OTHER:** còn lại. Thứ tự ưu tiên: (d) → (e) → (b) → (a) → (c) → OTHER.
- **Kết luận pha:** COORDINATED = ≥1 (a) + ≥1 (b); WATCHING = cả 3 người gần nhất chỉ là (d) hoặc (e); còn lại PARTIAL.

### Kết quả (10 pha, 30 lượt đồng đội)

| Kết luận pha | Số pha |
|---|---|
| COORDINATED (≥1 support + ≥1 decoy) | **2** (t=1623, t=2724 — cả 2 đều Fernandes cầm bóng, Rashford support) |
| PARTIAL | 7 |
| WATCHING (cả đội đứng nhìn) | **1** (t=4869: Zubimendi dẫn bóng, Saliba/Gabriel/Timber đứng 0,4–0,6m/3s) |

| Lớp đồng đội | Số lượt / 30 | Ghi chú |
|---|---|---|
| (a) Support đúng | **2** | Cả 2 đều là Rashford (8,2m ở t=1623; 12,4m ở t=2724) |
| (b) Decoy (kéo người) | 13 | **Cả 13 đều là chạy TIẾN ≥2m** — tức là đồng đội CÓ chạy lên, nhưng hậu vệ bám theo ngay |
| (c) Giữ biên/chiều sâu | 5 | Gồm cả 3 tiền đạo MU ở t=3258 (Rashford/Šeško/Amad giữ vị trí, di chuyển 1,8–2,1m trong khi Fernandes dẫn 17,8m) |
| (d) Đứng yên | 6 | Timber t=609 (0,0m); Yoro + de Ligt t=3822 (0,0m); Saliba/Gabriel/Timber t=4869 (0,4–0,6m) |
| (e) Chạy theo bóng | 4 | Nặng nhất: Fernandes chạy 18,1m cùng hướng Šeško ở t=2166 |

- Đồng đội gần carrier nhất chạy trung bình **7,1m/3s** (median 8,1m) — **vấn đề không phải "không ai chạy" mà là chạy không tách được người**: 20/30 lượt tiến lên ≥2m, nhưng chỉ 2 lượt kết thúc thoáng hơn lúc đầu.
- Carrier giữ bóng tới t0+3 trong cả 10/10 pha (không mất bóng ngay) — cửa sổ 3s đo đúng "phối hợp quanh carrier đang giữ bóng".

### Đọc cho ba

Mắt ba thấy "đồng đội không phối hợp" là đúng một nửa: họ CÓ chạy theo carrier, nhưng engine không có khái niệm **lane** — không ai chạy để MỞ đường chuyền, không ai chạy để KÉO hậu vệ RA KHỎI lane (13 lượt (b) là "hậu vệ bám theo", chưa chứng minh được là kéo giãn có ích — xem BLANK). Chỉ Rashford (2 lần, đều với Fernandes) chạy đúng kiểu support mở lane. Còn lại là chạy song song + đứng nhìn. Cơ chế: M5 §4.

## §6. Ảnh bằng chứng (con tự mở xem — mô tả những gì thấy)

| # | File | Thời điểm / Phase | Thấy gì |
|---|---|---|---|
| 1 | `shots/t036-desktop.png` | t=0:36, progression ("Tiến lên"), Saka dẫn bóng | Đúng khoảnh khắc ba chụp. Saka + bóng (vòng trắng + marker xanh) ở góc dưới-trái, gần mép sân. Nhãn "Đứng yên": Rashford, Timber, Saliba, Šeško. Saka (AMR) đá cánh trái, Tzolis (AML) đá cánh phải. |
| 2 | `shots/t036-mobile.png` | t=0:36, portrait 390×844 | Chỉ thấy dải giữa sân (Tzolis, Rice, Rashford, Mainoo). **Saka + bóng NGOÀI khung hình** — xem dọc điện thoại thì không thấy carrier ở t=0:36. |
| 3 | `shots/t143-freeze.png` | t=2:23, organised_attack | Sân gần như trống: nhãn "Đứng yên" ở Mazraoui, Rashford, Timber, de Ligt, Mainoo, Fernandes, Saliba, Šeško. Bóng ở vạch cầu môn, ngoài khung hình trái. Event: Saka dribble attack=110m. |
| 4 | `shots/t4015-weirdest.png` | t=66:55, attacking_transition, MU 2–1 ARS | Tổ 6 người Arsenal dồn thành cụm, nhãn chồng lên nhau không đọc được (Tzolis/Rice/Eze/Havertz/Zubimendi). Bóng + vòng trắng + marker xanh ở mép phải (Calafiori). Tỉ số MU 2–1. |
| 5 | `shots/t1583-gk-ball.png` | t=26:23, attacking_transition, MU 1–0 ARS | Bóng + vòng + marker xanh ở vạch cầu môn MU, Lammens giữ bóng, Havertz press; ~7 cầu thủ dồn quanh vòng cấm MU, nhãn chồng ở mép trái. |
| 6 | `shots/t100-buildup.png` | t=1:40, build_up ("Triển khai bóng") | Havertz vừa chuyền dài 88m cho Timber; bóng + marker xanh ở giữa sân gần Rashford; nhãn "Đứng yên": Mazraoui, Baleba, Mainoo, Saliba, Gabriel. |
| 7 | `shots/t4871-carrier-watch.png` | t=81:11, attacking_transition, MU 2–1 ARS | Zubimendi cầm bóng giữa sân, Baleba press sát; Timber/Saliba/Gabriel "Đứng yên" phía phải; Mazraoui "Đứng yên" phía trái. Đúng pha WATCHING §5. |

Phương pháp chụp: serve `cloudflare-viewer/public` cổng 8893 (đã kill sau khi chụp), Playwright Chromium `--disable-gpu`, viewport 1280×720 (mobile 390×844), `?lite=1`, `goto(domcontentloaded)`, `waitForFunction` status chứa 'Nhấn Phát', seek bằng scrub DOM, `page.screenshot` thuần. Phần 1 chết ở shot thứ 5 do runtime drain timeout (19 phút); phần 2 chụp nốt 3 ảnh thành công. Script: `verify-phase-shots.cjs`, `verify-phase-shots2.cjs`.

## §7. Giới hạn + BLANK (chưa chứng minh được)

1. **File chỉ có phase tấn công của đội cầm bóng** — không có phase phòng ngự; "phase công" trong câu hỏi của ba = 4 phase trên. Mọi kết luận "theo phase" đều là theo phase của đội cầm bóng.
2. **Mẫu 1fps:** tốc độ và "đứng yên" đo theo frame 1 giây; chuyển động trong 1 giây không thấy được. Đứng yên >5s (W4) thì chắc chắn, đứng yên 1–2s có thể là nhiễu lấy mẫu.
3. **BLANK — điều kiện ghi bàn / kẹp bóng ở vạch cầu môn (t=138–144):** bóng nằm 7s tại (-55, 0) không thành bàn. Ứng viên: ball clamp ở biên + goal detection đòi bóng vượt qua vạch — CHƯA đọc code goal-detection trong vòng này. Cần kiểm tra `sim.ts` quanh goal/ball-clamp.
4. **BLANK — (b) decoy có mở khoảng trống HỮU ÍCH không:** chỉ đo "hậu vệ áp sát thêm ≥2m", chưa đo lane có thoáng ra cho người khác không. Cần đo độ thoáng của lane chuyền trước/sau pha decoy.
5. **BLANK — mốc thật cho W1/W2/W3/W6:** chỉ có mốc thật cho đứng yên (7,5%) và receiver tĩnh (17,1%); chưa có số thật về tỉ lệ hậu vệ dâng cao / tiền đạo lùi sâu / cụm / nhầm cánh để so sánh. Không tự bịa mốc.
6. **Viewer:** `PHASE_VN` chỉ map build_up/progression/final_third; `organised_attack` và `attacking_transition` hiện nguyên tiếng Anh (`demo-timeline.js:30`, fallback `:375`). "Tiến lên" = progression — đã đối chiếu, không mâu thuẫn với ảnh ba chụp.
7. **Pose:** theo lệnh ba 11:49 "Bổ sung cả model pose đi" — pose là việc KHÁC (animation/model), không thuộc vòng đo này; vòng này chỉ đo vị trí + phối hợp, không đụng pose.
