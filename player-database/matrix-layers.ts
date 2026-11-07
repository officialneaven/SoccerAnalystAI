// Mạng lưới matrix nhiều layer (file 49, cycle-matrix-layers).
// L0 init -> L1 real -> L2 big advanced -> L3 details -> L4 micro
// -> L5 performance (percentile giải) -> L6 delta vs base
// -> L7 form/trajectory. Luật: thiếu = BLANK, không fill 0;
// proxy ghi rõ là proxy; percentile là thang so sánh chung.
export type Status = "measured" | "proxy" | "blank";
export interface MicroCell { value: number | null; status: Status; exposure: number | null; note: string; }
export interface LayerSet {
  l0_init: Record<string, number>;
  l1_real: Record<string, number>;
  l2_big: Record<string, number>;
  l3_details: Record<string, number>;
  l4_micro: Record<string, MicroCell>;
  l5_performance_pct: Record<string, number>;
  l6_delta_pct: Record<string, number>;
  l7_form: FormResult | null;
}
export interface FormResult {
  n_points: number; slope_per_point: number | null; direction: "improving" | "declining" | "flat" | "unknown";
  peak_index: number | null; peak_value: number | null; params: { window: number; decay: number; directionThreshold: number; provisional: boolean };
}
// Percentile: % quần thể có giá trị < x. Thang so sánh chung cho L6.
export function percentile(x: number, pop: number[]): number {
  const below = pop.filter((v) => v < x).length;
  return pop.length ? (below / pop.length) * 100 : NaN;
}
// L7: trajectory trên chuỗi performance index. Peak = argmax của
// chuỗi làm mượt cửa sổ W, decay λ. W, λ là tham số — mặc định
// provisional, KHÔNG phải công thức điểm rơi của ba (ba chưa đưa).
export function formTrajectory(series: number[], window = 5, decay = 0): FormResult {
  // provisional: true áp dụng cho CẢ window, decay VÀ ngưỡng direction ±0.5
  // (QC NB2) — tất cả đều chờ công thức điểm rơi chính thức của ba.
  const params = { window, decay, directionThreshold: 0.5, provisional: true };
  if (series.length < 2) return { n_points: series.length, slope_per_point: null, direction: "unknown", peak_index: null, peak_value: null, params };
  const n = series.length;
  const xs = series.map((_, i) => i), meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = series.reduce((a, b) => a + b, 0) / n;
  const slope = xs.reduce((a, i) => a + (i - meanX) * (series[i] - meanY), 0) / xs.reduce((a, i) => a + (i - meanX) ** 2, 0);
  const smooth = series.map((_, i) => {
    const w = series.slice(Math.max(0, i - window + 1), i + 1);
    return w.reduce((a, v, j) => a + v * Math.pow(1 - decay, w.length - 1 - j), 0) / w.reduce((a, _, j) => a + Math.pow(1 - decay, w.length - 1 - j), 0);
  });
  const peak_index = smooth.indexOf(Math.max(...smooth));
  const direction = slope > 0.5 ? "improving" : slope < -0.5 ? "declining" : "flat";
  return { n_points: n, slope_per_point: slope, direction, peak_index, peak_value: smooth[peak_index], params };
}
// L4 micro — định nghĩa đo (đo thật cần event/tracking hoặc sim):
export const MICRO_DEFS: Record<string, string> = {
  fitness: "Thể lực: base stamina + natural fitness (L0); thực tế distance/90 + sprints/90 (L3); đường cong mệt: performance index phút 75+ so với 0-15 (cần event/sim).",
  judgment: "Phán đoán: base decisions (L0); thực tế (key+progressive)/possession-lost (proxy); đo thật = quyết định tốt / quyết định dưới áp lực (cần event).",
  secondBall: "Bóng hai: bóng hai thắng / bóng hai tranh chấp trong 3s sau duel/tranh chấp tay đôi, phá bóng, sút bị chặn, thủ môn đẩy ra (cần event/sim; FM chỉ có possession_won làm proxy).",
  distantPrevention: "Ngăn chặn từ xa: xGA từ sút >18m / sút >18m phải đối mặt + lượng sút xa phải đối mặt (cần event; aggregate chỉ có xGA/sút + SoT% làm proxy).",
  formPeak: "Điểm rơi: vị trí peak của performance index làm mượt trên chuỗi trận (L7). Công thức chính thức chờ ba chốt; W, λ hiện tại là provisional.",
};
