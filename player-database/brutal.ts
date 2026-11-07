// THUẬT TOÁN ÁC QUỶ (file 64): phân rã TÀN BẠO lý do một đội
// đứng ở hạng hiện tại — cho CẢ 20 đội, cùng một luật, không
// ngoại lệ cho đội nào, không viện cớ may mắn để giấu nguyên
// nhân đo được.
//
// NGUYÊN TẮC SAI SỐ ÍT NHẤT:
// - Phần bàn thắng phân rã EXACT theo đẳng thức, sai số = 0
//   theo cấu trúc (không phải fit): G − xG = execution +
//   finishing; GA − xGA = last-line (thủ môn + hàng thủ cuối
//   gộp, vì chưa có tracking để tách — ghi rõ, không bịa tỉ
//   lệ tách); GD gap = attackGap − defenceGap.
// - Phần điểm: pointsGap = Pts − xPts được BÁO NGUYÊN, không
//   chia lén thành execution/GK (điểm là hàm phi tuyến của
//   bàn thắng + phân bổ theo trận — không có per-match series
//   thì không chia được, chia là bịa). Đây là residual floor:
//   muốn nó nhỏ thêm thì cần per-match series, không có cách
//   nào khác mà vẫn trung thực.
// - Không double-count: bigC/bigA chỉ làm CONTEXT (đối chiếu),
//   không cộng thêm vào đẳng thức (big chances đã nằm trong
//   xG rồi — cộng nữa là đếm 2 lần, vi phạm file 62 test 5).
// - Verdict và needs sinh bằng LUẬT (ngưỡng hạng damage),
//   không viết tay từng đội — cùng luật chạy cho cả 20 đội
//   thì không đội nào được thiên vị.
//
// Damage rank: 1 = gây hại nhất giải (exec/finish càng âm
// càng hại; defenceGap càng dương càng hại; creation càng
// thấp càng hại). Ngưỡng "tệ" = damage rank <= 5 (nhóm 5 đội
// tệ nhất); "tốt" = hạng thật của chỉ số đó <= 8.

export interface BrutalRow {
  team: string;
  pts: number; g: number; ga: number;
  xg: number; xga: number; xgot: number; xpts: number;
  sh: number; shFaced: number; sot: number; sotFaced: number;
  bigC?: number; bigA?: number;
}

export interface BrutalOut {
  team: string;
  actualRank: number;
  xPtsRank: number;
  pointsGap: number;
  attackGap: number;
  exec: number;
  finish: number;
  defenceGap: number;
  gdGap: number;
  sh90: number; sotPct: number; xgPerShot: number;
  shFaced90: number; sotFacedPct: number; xgaPerShotFaced: number; gaPerSot: number;
  bigDiff: number | null;
  execDamage: number; finishDamage: number; defenceDamage: number; creationRank: number;
  verdict: string;
  needs: string[];
  fine: string[];
}

function rankDesc(values: number[], x: number): number {
  // Hạng khi xếp giảm dần (cao = hạng cao), hoà chia trung bình.
  const sorted = [...values].sort((a, b) => b - a);
  const idx = sorted.map((v, i) => ({ v, i })).filter((o) => o.v === x).map((o) => o.i);
  return idx.reduce((a, b) => a + b, 0) / idx.length + 1;
}

function rankAsc(values: number[], x: number): number {
  // Hạng khi xếp tăng dần (thấp = hạng cao), hoà chia trung bình.
  const sorted = [...values].sort((a, b) => a - b);
  const idx = sorted.map((v, i) => ({ v, i })).filter((o) => o.v === x).map((o) => o.i);
  return idx.reduce((a, b) => a + b, 0) / idx.length + 1;
}

export function brutal(teams: BrutalRow[]): BrutalOut[] {
  const MATCHES = 8;
  const sortedActual = [...teams].sort((a, b) =>
    b.pts - a.pts || (b.g - b.ga) - (a.g - a.ga) || b.g - a.g);
  const actualRank = new Map(sortedActual.map((t, i) => [t.team, i + 1]));
  // NB1 (QC file 64): hạng xPts chia trung bình khi hoà (như
  // rankOf file 60) — Chelsea/Tottenham cùng 10.67 thì cùng
  // 11.5, không phải 11/12 theo thứ tự file.
  const xptsValues = teams.map((t) => t.xpts);
  const xPtsRank = new Map(teams.map((t) => [t.team, rankDesc(xptsValues, t.xpts)]));

  const execs = teams.map((t) => t.xgot - t.xg);
  const finishes = teams.map((t) => t.g - t.xgot);
  const defs = teams.map((t) => t.ga - t.xga);
  const xgs = teams.map((t) => t.xg);
  // Không dùng ngưỡng tuyệt đối (vd SoT% >= 0.4) — mọi needs
  // đều theo hạng damage trong giải, cùng luật cho 20 đội.
  const sotFacedPcts = teams.map((t) => t.shFaced ? t.sotFaced / t.shFaced : 0);
  const shFaced90s = teams.map((t) => t.shFaced / MATCHES);

  return teams.map((t) => {
    const exec = t.xgot - t.xg;
    const finish = t.g - t.xgot;
    const attackGap = t.g - t.xg;
    const defenceGap = t.ga - t.xga;
    const gdGap = attackGap - defenceGap;
    const pointsGap = t.pts - t.xpts;
    const execDamage = rankAsc(execs, exec); // âm nhất = damage 1
    const finishDamage = rankAsc(finishes, finish);
    const defenceDamage = rankDesc(defs, defenceGap); // dương nhất = damage 1
    const creationRank = rankDesc(xgs, t.xg);
    const sh90 = t.sh / MATCHES;
    const sotPct = t.sh ? t.sot / t.sh : 0;
    const xgPerShot = t.sh ? t.xg / t.sh : 0;
    const shFaced90 = t.shFaced / MATCHES;
    const sotFacedPct = t.shFaced ? t.sotFaced / t.shFaced : 0;
    const xgaPerShotFaced = t.shFaced ? t.xga / t.shFaced : 0;
    const gaPerSot = t.sotFaced ? t.ga / t.sotFaced : 0;
    const bigDiff = t.bigC != null && t.bigA != null ? t.bigC - t.bigA : null;

    // Verdict sinh bằng luật (không viết tay từng đội).
    const attackLine = execDamage <= 5
      ? `sút tệ thứ ${execDamage}/20 (execution ${exec.toFixed(2)})`
      : finishDamage <= 5
        ? `dứt điểm tệ thứ ${finishDamage}/20 (finishing ${finish.toFixed(2)})`
        : `tấn công không phải vấn đề lớn nhất (execution ${exec.toFixed(2)}, finishing ${finish.toFixed(2)})`;
    const defenceLine = defenceDamage <= 5
      ? `hàng thủ cuối tệ thứ ${defenceDamage}/20 (GA−xGA +${defenceGap.toFixed(2)})`
      : `phòng ngự không phải vấn đề lớn nhất (GA−xGA ${defenceGap >= 0 ? "+" : ""}${defenceGap.toFixed(2)})`;
    const creationLine = creationRank <= 8
      ? `tạo cơ hội tốt thứ ${creationRank}/20 (xG ${t.xg.toFixed(2)})`
      : `tạo cơ hội kém (xG hạng ${creationRank}/20)`;
    const verdict = `Hạng thật ${actualRank.get(t.team)}, xPts hạng ${xPtsRank.get(t.team)} (chênh điểm ${pointsGap >= 0 ? "+" : ""}${pointsGap.toFixed(2)}). ${creationLine}. Tấn công: ${attackLine}. Phòng ngự: ${defenceLine}.`;

    // Needs sinh bằng luật từ damage; khâu nào không tệ thì ghi
    // rõ KHÔNG cần (chống mua thừa).
    const needs: string[] = [];
    const fine: string[] = [];
    if (execDamage <= 5) needs.push("Cần: chọn vị trí + đặt lòng sút (execution) — KHÔNG phải tập finishing chung");
    else fine.push("Không cần bổ sung execution");
    if (finishDamage <= 5) needs.push("Cần: tiền đạo lạnh lùng trong vòng cấm (finishing)");
    else fine.push("Không cần bổ sung finishing");
    if (creationRank > 15) needs.push("Cần: người tạo cơ hội (xG nhóm cuối)");
    else fine.push("Không cần bổ sung khâu tạo cơ hội");
    if (defenceDamage <= 5) needs.push("Cần: thủ môn / tổ chức hàng thủ cuối (last line)");
    else fine.push("Không cần bổ sung hàng thủ cuối");
    if (rankDesc(sotFacedPcts, sotFacedPct) <= 5) needs.push("Cần: cover trong vòng cấm (SoT% phải đối mặt nhóm 5 cao nhất giải — sút đối thủ toàn trúng đích)");
    if (rankDesc(shFaced90s, shFaced90) <= 5) needs.push("Cần: cấu trúc phòng ngự giảm lượng sút phải đối mặt (nhóm 5 bị sút nhiều nhất giải)");

    return {
      team: t.team,
      actualRank: actualRank.get(t.team)!,
      xPtsRank: xPtsRank.get(t.team)!,
      pointsGap, attackGap, exec, finish, defenceGap, gdGap,
      sh90, sotPct, xgPerShot, shFaced90, sotFacedPct, xgaPerShotFaced, gaPerSot,
      bigDiff, execDamage, finishDamage, defenceDamage, creationRank,
      verdict, needs, fine,
    };
  });
}

// Spearman giữa 2 dãy (Pearson trên hạng, hoà chia trung bình).
export function spearman(xs: number[], ys: number[]): number {
  const r = (v: number[]) => {
    const sorted = [...v].sort((a, b) => a - b);
    return v.map((x) => {
      const idx = sorted.map((s, i) => ({ s, i })).filter((o) => o.s === x).map((o) => o.i);
      return idx.reduce((a, b) => a + b, 0) / idx.length + 1;
    });
  };
  const rx = r(xs), ry = r(ys);
  const mx = rx.reduce((a, b) => a + b, 0) / rx.length;
  const my = ry.reduce((a, b) => a + b, 0) / ry.length;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < rx.length; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2;
    dy += (ry[i] - my) ** 2;
  }
  return dx && dy ? num / Math.sqrt(dx * dy) : NaN;
}
