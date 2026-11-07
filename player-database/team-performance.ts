// 2 THUẬT TOÁN TEAM PERFORMANCE ƯỚC LƯỢNG HẠNG THẬT (file 60).
// Vai trò khác teamIndex (file 51): teamIndex chẩn đoán quá
// trình vs kết quả nên CỐ TÌNH lệch bảng; 2 thuật toán này
// làm một việc duy nhất — xếp hạng sao cho sát bảng thật nhất.
// Đánh giá bằng MAE hạng + Spearman rho so với bảng thật.
//
// A1 "Bảng kỳ vọng" (process-only): xếp theo xPts, hoà thì
// xGDiff. Không dùng điểm thật, bàn thật — không rò rỉ kết quả.
// A2 "Hiệu năng hỗn hợp": điểm percentile của (pts, GD, xPts,
// xGDiff) cộng có trọng số, trọng số fit bằng grid search để
// MAE thấp nhất, VỚI CHẶN wPts + wGD <= 0.5 — nếu không chặn,
// fit sẽ đẩy trọng số kết quả lên 1 và thuật toán suy biến
// thành gần như copy bảng (không chặn tốt nhất MAE 0.10).
// Cảnh báo fit: chỉ 20 đội, 8 vòng — trọng số A2 là mô tả
// cho MW8 (in-sample), CHƯA validated ngoài mẫu, không được
// trình bày như luật chung.

export interface TeamRow {
  team: string;
  pts: number; g: number; ga: number;
  xg: number; xga: number; xpts: number;
  sh: number; shFaced: number; sot: number; sotFaced: number;
  xgot?: number; npxg?: number;
}

// Hạng thật theo luật PL: điểm → hiệu số → bàn thắng.
export function actualRanks(teams: TeamRow[]): Map<string, number> {
  const sorted = [...teams].sort((a, b) =>
    b.pts - a.pts || (b.g - b.ga) - (a.g - a.ga) || b.g - a.g);
  const ranks = new Map<string, number>();
  sorted.forEach((t, i) => ranks.set(t.team, i + 1));
  return ranks;
}

// Xếp hạng từ điểm số bất kỳ (cao = hạng cao), hoà thì chia
// hạng trung bình (average rank) để Spearman không lệch.
// NB2 (QC file 60): làm tròn điểm tới 6 chữ số trước khi so
// sánh — Brentford và Bournemouth đều đúng bằng 55 nhưng
// IEEE double cho 55.00000000000001 vs 55 nên bị tách đôi
// thành hạng 6/7 thay vì cùng 6.5 (MAE báo 2.85 thay vì 2.90
// theo số học chính xác). Khoảng cách điểm thật nhỏ nhất
// (>= 1.25) lớn hơn nhiều so với 1e-6 nên làm tròn không gộp
// nhầm hai điểm khác nhau.
export function rankOf(scores: Map<string, number>): Map<string, number> {
  const rounded = (x: number) => Math.round(x * 1e6) / 1e6;
  const sorted = [...scores.entries()].map(([k, v]) => [k, rounded(v)] as [string, number]).sort((a, b) => b[1] - a[1]);
  const ranks = new Map<string, number>();
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1][1] === sorted[i][1]) j++;
    const avg = (i + 1 + j + 1) / 2;
    for (let k = i; k <= j; k++) ranks.set(sorted[k][0], avg);
    i = j + 1;
  }
  return ranks;
}

// Percentile 0-100 trong quần thể (strict <, như file 49).
export function pctOf(x: number, pop: number[]): number {
  if (!pop.length) return NaN;
  return (pop.filter((v) => v < x).length / pop.length) * 100;
}

// A1: bảng kỳ vọng — xPts, hoà thì xGDiff.
export function rankA1(teams: TeamRow[]): Map<string, number> {
  const sorted = [...teams].sort((a, b) =>
    b.xpts - a.xpts || (b.xg - b.xga) - (a.xg - a.xga));
  const ranks = new Map<string, number>();
  sorted.forEach((t, i) => ranks.set(t.team, i + 1));
  return ranks;
}

export interface A2Weights { wPts: number; wGD: number; wXPts: number; wXGD: number; }

// A2: điểm hỗn hợp từ percentile, trọng số truyền vào.
export function rankA2(teams: TeamRow[], w: A2Weights): Map<string, number> {
  const ptsPop = teams.map((t) => t.pts);
  const gdPop = teams.map((t) => t.g - t.ga);
  const xptsPop = teams.map((t) => t.xpts);
  const xgdPop = teams.map((t) => t.xg - t.xga);
  const scores = new Map<string, number>();
  for (const t of teams) {
    scores.set(t.team,
      w.wPts * pctOf(t.pts, ptsPop) +
      w.wGD * pctOf(t.g - t.ga, gdPop) +
      w.wXPts * pctOf(t.xpts, xptsPop) +
      w.wXGD * pctOf(t.xg - t.xga, xgdPop));
  }
  return rankOf(scores);
}

// Grid search trọng số A2: bước 0.25, tổng = 1, chặn kết quả
// (wPts + wGD) <= 0.5. Trả về trọng số MAE thấp nhất + MAE.
// NB1 (QC file 60): bỏ chặn thì tốt nhất là wPts 0.75 / wGD
// 0.25, MAE 0.10 (không phải 0 — chỉ một cặp hoán vị kề nhau
// Ipswich/Bournemouth); riêng wPts = 1 cho MAE 0.50. Lý do
// giữ trần 0.5 vẫn đứng: 0.10 vẫn là gần như copy bảng.
export function fitA2(teams: TeamRow[], actual: Map<string, number>): { weights: A2Weights; mae: number } {
  let best: { weights: A2Weights; mae: number } | null = null;
  const steps = [0, 0.25, 0.5, 0.75, 1];
  for (const wPts of steps) for (const wGD of steps) for (const wXPts of steps) {
    const wXGD = 1 - wPts - wGD - wXPts;
    if (wXGD < 0 || wXGD > 1) continue;
    if (wPts + wGD > 0.5) continue; // chặn suy biến thành copy bảng
    const w = { wPts, wGD, wXPts, wXGD };
    const r = rankA2(teams, w);
    const mae = evalRanks(r, actual).mae;
    if (!best || mae < best.mae) best = { weights: w, mae };
  }
  return best!;
}

export interface RankEval { mae: number; spearman: number; maxErr: number; errors: { team: string; actual: number; est: number; err: number }[]; }

export function evalRanks(est: Map<string, number>, actual: Map<string, number>): RankEval {
  const errors = [...actual.entries()].map(([team, a]) => {
    const e = est.get(team)!;
    return { team, actual: a, est: e, err: e - a };
  });
  const mae = errors.reduce((s, x) => s + Math.abs(x.err), 0) / errors.length;
  const maxErr = Math.max(...errors.map((x) => Math.abs(x.err)));
  // Spearman = Pearson trên hạng (không cần xử lý tie riêng vì
  // hạng đã là average rank; công thức Pearson chuẩn).
  const xs = errors.map((x) => x.actual);
  const ys = errors.map((x) => x.est);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    dx += (xs[i] - mx) ** 2;
    dy += (ys[i] - my) ** 2;
  }
  const spearman = dx && dy ? num / Math.sqrt(dx * dy) : NaN;
  return { mae, spearman, maxErr, errors: errors.sort((a, b) => Math.abs(b.err) - Math.abs(a.err)) };
}
