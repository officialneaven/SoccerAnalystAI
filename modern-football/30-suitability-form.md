# Thích hợp vị trí, chiến thuật, phong độ — Sakura v1

Ngày: 2026-10-30. Theo yêu cầu ba: thêm thích hợp về vị trí,
chiến thuật, phong độ. Phong độ sẽ có công thức tính điểm rơi
sau — hiện làm sẵn hàm với thông số tĩnh.

## File

- `player-database/suitability.ts`: code tính, dùng chung cho
  mọi chỗ sau này (engine, phân tích, UI).
- `player-database/pl-suitability.json` (764 KB, 1,462 cầu thủ):
  đủ 15 vị trí + 4 chiến thuật + form cho từng cầu thủ.
- `player-database/pl-suitability.csv` (128 KB): best position,
  top 3 vị trí, 4 điểm chiến thuật, form — mở spreadsheet được.

## 1. Thích hợp vị trí (0–100)

Công thức Sakura v1, không phải công thức FM:

```
positionSuitability = 0.6 × (proficiency × 5) + 0.4 × (weighted key attributes × 5)
```

- proficiency là độ thành thạo vị trí của FM, thang 1–20:
  20 = vị trí tự nhiên, 12–18 = vị trí làm được, 1 = không đá
  được. Nhân 5 ra thang 0–100.
- Key attributes theo vai trò, trọng số tổng = 1. Ví dụ:
  STC = finishing 0.25, off_the_ball 0.20, composure 0.15,
  strength 0.15, pace 0.15, heading 0.10.
  AMC = vision 0.25, passing 0.20, technique 0.15, decisions
  0.15, dribbling 0.15, off_the_ball 0.10.
  DC = marking 0.20, tackling 0.20, heading 0.15,
  jumping_reach 0.15, strength 0.15, positioning 0.15.
  WBL/WBR = pace 0.20, stamina 0.20, crossing 0.20, tackling
  0.15, work_rate 0.15, dribbling 0.10.
  GK = handling 0.25, reflexes 0.25, positioning 0.20,
  aerial_reach 0.15, command_of_area 0.15.
  Toàn bộ bảng ở `suitability.ts` (ROLE_ATTRIBUTES).
- Hệ quả kiểm chứng: cầu thủ proficiency 1 vẫn có điểm thấp
  dù thuộc tính đẹp (Haaland ở AML/AMR chỉ 35.6) — đúng ý
  "không đá được vị trí đó thì điểm phải thấp".

Kiểm chứng:
- Bruno Fernandes (MU): AMC 92, MC 88, DM 78 — khớp vị trí tự
  nhiên AMC;DM;MC.
- Šeško: STC 90.2, AMC 68.7, AML 64.9.
- Luke Shaw: DL 87.9, DC 79.2, WBL 69.2.
- Dorgu: WBL 88.6, DL 80.3, ML 75.8.
- Haaland: STC 95.4, các vị trí khác 35.6.

## 2. Thích hợp chiến thuật (0–100)

Một tactic profile gồm style (possession/direct/counter/
balanced) + 4 thông số 0–1: pressIntensity, lineHeight, tempo,
width. Công thức:

```
score = (base_group × 0.5 + press × 0.15 × pressIntensity
  + highLine × 0.15 × lineHeight
  + possession × 0.1 × (1 − tempo) + counter × 0.1 × tempo
  + width × 0.1 × width) / (tổng trọng số thực tế)
```

Các nhóm thuộc tính (trọng số tổng = 1 mỗi nhóm):
- press: stamina 0.3, work_rate 0.3, pace 0.2, aggression 0.1,
  teamwork 0.1.
- highLine: pace 0.3, anticipation 0.25, positioning 0.25,
  decisions 0.2.
- possession: passing 0.25, vision 0.2, technique 0.2,
  composure 0.15, first_touch 0.1, decisions 0.1.
- direct: pace 0.2, off_the_ball 0.2, long_shots 0.15,
  crossing 0.15, heading 0.15, strength 0.15.
- counter: pace 0.3, acceleration 0.2, dribbling 0.2,
  off_the_ball 0.15, decisions 0.15.
- width: crossing 0.3, pace 0.25, stamina 0.25, dribbling 0.2.

Bốn profile mẫu đã tính sẵn trong JSON/CSV:
possession (press 0.7, line 0.6, tempo 0.4, width 0.6),
direct (0.5, 0.5, 0.8, 0.7), counter (0.4, 0.3, 0.9, 0.5),
balanced (0.5, 0.5, 0.5, 0.5).

Kiểm chứng:
- Bruno: possession 81.1, balanced 81.0, direct 70.2,
  counter 69.2 — hợp kiểm soát bóng, không hợp phản công.
- Haaland: counter 83.8, direct 79.3, possession 75.8.
- Šeško: counter 75.0, direct 72.2, possession 67.5.
- Dorgu: counter 72.0, direct 67.0, possession 63.5.

## 3. Phong độ — hàm tĩnh, chờ công thức điểm rơi

Hàm `formValue(grade)` trong `suitability.ts`, đúng thông số
ba cho:

```
S = 5, A = 4, B = 3, C = 2, D = 1
```

- Chưa có grade thì trả 3 (trung tính, tương đương B) — tức
  hiện tại mọi cầu thủ trong JSON đều có form_grade = null,
  form_value = 3, để không bịa phong độ.
- Hàm `applyForm(baseScore, grade) = baseScore × formValue/3`:
  grade B giữ nguyên điểm, S nhân 1.67, D nhân 0.33. Đây là
  cách dùng tạm, không phải công thức điểm rơi.
- Khi ba đưa công thức tính điểm rơi phong độ (dựa trên dữ
  liệu nào, cửa sổ bao nhiêu trận, trọng số ra sao), chỉ cần
  sửa thân hàm `formValue()` và chỗ gán `form_grade` trong
  `build-suitability.ts` — mọi chỗ dùng form đều đi qua hàm
  này nên không phải sửa rải rác.
- Không tự suy phong độ từ avg_rating hay condition trong
  đợt này, vì ba đã nói công thức sẽ có sau; suy tạm rồi sau
  này đổi công thức sẽ gây nhầm lẫn số liệu.
