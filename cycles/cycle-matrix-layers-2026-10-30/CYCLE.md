# CYCLE cycle-matrix-layers-2026-10-30 — Mạng lưới matrix nhiều layer

Ngày: 2026-10-30. Lệnh ba: xây mạng lưới matrix tính toán nhiều
layer, từ init stats tới real stats cầu thủ + phong độ + giỏi
lên hay kém đi; đồng thời trả lời 5 yếu tố ba nêu: thể lực,
phán đoán, điểm rơi, bóng hai, ngăn chặn từ xa kém.

## Ma trận REQ → TASK → implementation → TEST → evidence → gate

| REQ | Nội dung | TASK / implementation | TEST | Evidence | Gate |
|---|---|---|---|---|---|
| REQ-01 | L0 init → L1 real → L2 big advanced → L3 details → L4 micro → L5 performance → L6 delta vs base → L7 form/trajectory | `player-database/matrix-layers.ts` + `matrix-demo.ts` | Chạy demo, kiểm tra đẳng thức + percentile | file 49 + output demo | QC độc lập |
| REQ-02 | 5 yếu tố ba nêu phải có slot đo trong matrix, không chỉ nhắc tên | Map: thể lực L0+L4+L5, phán đoán L4, điểm rơi L7, bóng hai L4, ngăn chặn từ xa L4 | Mỗi yếu tố có định nghĩa + trạng thái đo (đo được / proxy / chưa đo được) | file 49 bảng map | QC độc lập |
| REQ-03 | Delta phải so cùng thang: base và performance đều về percentile giải | Percentile từ dữ liệu thật (1462 cầu thủ FM / 1443 cầu thủ ≥450 phút) | Kiểm tra percentile Bruno bằng tay | output demo | QC độc lập |
| REQ-04 | Không bịa số: thiếu = trống, proxy ghi rõ là proxy, công thức điểm rơi chính thức vẫn chờ ba chốt | Mọi ô thiếu ghi BLANK/PROXY; peak function là tham số W, λ mặc định provisional | Grep file 49 + code không có số event bịa | file 49 mục gap | QC độc lập |

## Luật áp dụng

- Loadbalancer (file 43): thiếu = trống, không fill 0.
- Phase-conditional (file 45): metric nào cũng kèm exposure;
  dưới ngưỡng → UNTESTED, không xếp hạng.
- Atomic (file 33): không công thức riêng; mọi số là factor,
  aggregation hoặc product của factors.
- Điểm rơi phong độ: ba từng nói sẽ đưa công thức; tới nay
  chưa có → layer L7 chỉ tính slope + vị trí peak trên chuỗi
  performance index với tham số W, λ mặc định provisional,
  KHÔNG trình bày mặc định đó như công thức của ba.
- Trạng thái: vòng 1, ☐ Not done, chưa green_bug_free.
