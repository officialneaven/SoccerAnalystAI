// HÌNH THÁI TRIỂN KHAI (file 65).
// Câu hỏi của ba: khi triển khai (đi bóng lên, vào phase tấn
// công), đội đi theo DỌC, ZIGZAG, hay SANG NGANG nhiều?
//
// Đơn vị đo: một chuỗi chuyền (possession sequence) của một
// đội, từ 4 chuyền trở lên VÀ vào được 1/3 cuối sân. "Vào
// phase" ở đây được xấp xỉ bằng "vào 1/3 cuối" vì sim CHƯA
// có phase detection thật (file 55: shape theo phase mới là
// đội hình, chưa gắn phase cho sequence; grep phase trong
// sim = 0). Đừng đọc kết quả file này như "shape của phase
// build-up/progression/establishedAttack" theo nghĩa file 55
// — đó là gap còn lại, ghi ở cuối file 65.
//
// Dữ liệu đầu vào: điểm đích của từng đường chuyền thành
// công, theo tọa độ tấn công (attackX: 0 = khung thành nhà,
// 110 = khung thành đối phương; y: 0–68, 34 = giữa sân).
// Event chuyền của sim mang tọa độ ĐÍCH (sim set carrier =
// target rồi mới emit), nên một đoạn (segment) = từ đích
// chuyền trước tới đích chuyền sau. Chuyền đầu tiên của
// chuỗi không có đoạn (không biết điểm xuất phát từ event
// log) và bị loại khỏi thống kê đoạn. Chuyển động rê bóng
// giữa hai chuyền KHÔNG nằm trong hình thái này — đây là
// hình thái của mạng chuyền, không phải quỹ đạo bóng liên
// tục theo từng tick (snapshot 1 giây/lần có thể làm mịn
// thêm sau, chưa dùng ở đây).
//
// FM tổng hợp: mọi số file này đều BLANK (không có tọa độ
// từng chuyền) — không suy từ proxy.

export const PITCH_LENGTH = 110;
export const PITCH_WIDTH = 68;
export const FINAL_THIRD = (PITCH_LENGTH * 2) / 3; // 73.3
export const OWN_MID = PITCH_LENGTH / 3; // 36.7
// Kênh ngang: 3 phần bằng nhau của chiều rộng 68m.
export const CHANNEL_LEFT_MAX = PITCH_WIDTH / 3; // 22.7
export const CHANNEL_RIGHT_MIN = (PITCH_WIDTH * 2) / 3; // 45.3
// Ngưỡng đoạn, Sakura v1 (PROVISIONAL, khớp probe seed 42/100).
export const MIN_PASSES = 4;
export const MIN_FORWARD_METRES = 20;

export type SegmentClass = "doc" | "cheo" | "ngang" | "nguoc" | "khac";
export type SequenceShape = "doc" | "zigzag" | "ngang" | "honhop";
export type Channel = "L" | "C" | "R";
export type Third = "own" | "mid" | "final";

export interface PassPoint {
  team: string;
  attackX: number; // 0–110, hướng tấn công của đội đó
  y: number; // 0–68
}

export interface SequenceInput {
  team: string;
  passes: PassPoint[];
}

export function channelOf(y: number): Channel {
  return y < CHANNEL_LEFT_MAX ? "L" : y > CHANNEL_RIGHT_MIN ? "R" : "C";
}

export function thirdOf(attackX: number): Third {
  return attackX < OWN_MID ? "own" : attackX < FINAL_THIRD ? "mid" : "final";
}

// Phân loại MỘT đoạn chuyền, thứ tự ưu tiên cố định:
// dọc -> ngang -> chéo -> ngược -> khác. Một đoạn chỉ có
// đúng một class. Ngưỡng góc: dọc = lệch khỏi trục dọc tối
// đa ~26.6 độ (|lat| <= 0.5×|fwd|); ngang = ngang từ 8m và
// tiến dưới 5m (chuyền ngang lùi cũng vào ngang, theo thứ
// tự ưu tiên này — chuyền lùi thuần không ngang thì vào
// ngược).
export function classifySegment(fwd: number, lat: number): SegmentClass {
  const a = Math.abs(lat);
  if (fwd >= 8 && a <= 0.5 * Math.abs(fwd)) return "doc";
  if (a >= 8 && fwd < 5) return "ngang";
  if (fwd >= 5 && a >= 5) return "cheo";
  if (fwd < -5) return "nguoc";
  return "khac";
}

export interface ClassifiedSequence {
  team: string;
  passes: number;
  shape: SequenceShape;
  segments: number;
  segmentCounts: Record<SegmentClass, number>;
  forwardShare: number; // tổng tiến dọc dương / tổng quãng đoạn
  lateralShare: number; // tổng |ngang| / tổng quãng đoạn
  switches: number; // đổi kênh, chỉ tính khi |ngang| >= 10m
  reversals: number; // đổi chiều ngang, chỉ tính khi |ngang| >= 10m
  forwardMetres: number;
  lateralMetres: number;
  totalMetres: number;
  entryIndex: number; // index chuyền đầu tiên vào 1/3 cuối
}

// Phân loại MỘT chuỗi. Trả null = BLANK khi chuỗi không đủ
// điều kiện: dưới 4 chuyền, hoặc không vào 1/3 cuối, hoặc
// tổng quãng đoạn = 0. Thứ tự ưu tiên hình thái chuỗi:
// zigzag -> ngang -> dọc -> hỗn hợp (zigzag đứng trên
// ngang: một chuỗi vừa đổi biên liên tục vừa ngang nhiều
// thì bản chất là zigzag, không phải ngang giữ bóng).
export function classifySequence(seq: SequenceInput): ClassifiedSequence | null {
  const pts = seq.passes;
  if (pts.length < MIN_PASSES) return null;
  const entryIndex = pts.findIndex((p) => p.attackX > FINAL_THIRD);
  if (entryIndex < 0) return null;
  const counts: Record<SegmentClass, number> = { doc: 0, cheo: 0, ngang: 0, nguoc: 0, khac: 0 };
  let fwdPos = 0, latAbs = 0, dist = 0, switches = 0, reversals = 0, prevSign = 0;
  for (let i = 1; i < pts.length; i++) {
    const f = pts[i].attackX - pts[i - 1].attackX;
    const l = pts[i].y - pts[i - 1].y;
    const d = Math.hypot(f, l);
    dist += d; latAbs += Math.abs(l); if (f > 0) fwdPos += f;
    counts[classifySegment(f, l)] += 1;
    // Đổi kênh chỉ tính khi ngang thật (>= 10m), tránh nhiễu
    // biên kênh: chuyền ngang 2–3m qua vạch 22.7/45.3 không
    // phải đổi biên. Probe kiểm chứng: định nghĩa chặt này
    // cho cùng kết quả hình thái với định nghĩa lỏng.
    if (channelOf(pts[i].y) !== channelOf(pts[i - 1].y) && Math.abs(l) >= 10) switches++;
    const sgn = Math.abs(l) >= 10 ? Math.sign(l) : 0;
    if (sgn && prevSign && sgn !== prevSign) reversals++;
    if (sgn) prevSign = sgn;
  }
  if (dist === 0) return null;
  const forwardShare = fwdPos / dist;
  const lateralShare = latAbs / dist;
  let shape: SequenceShape;
  if (switches >= 2 && reversals >= 1 && fwdPos >= MIN_FORWARD_METRES) shape = "zigzag";
  else if (lateralShare > 0.55) shape = "ngang";
  else if (forwardShare >= 0.6 && switches <= 1) shape = "doc";
  else shape = "honhop";
  return {
    team: seq.team, passes: pts.length, shape,
    segments: pts.length - 1, segmentCounts: counts,
    forwardShare, lateralShare, switches, reversals,
    forwardMetres: fwdPos, lateralMetres: latAbs, totalMetres: dist,
    entryIndex,
  };
}

// Tách event log sim thành chuỗi chuyền. Luật tách = luật
// sequence của chính sim (changePossession): đổi chủ bóng
// (possession_change), kickoff, full_time, hoặc đổi đội
// chuyền đều đóng chuỗi cũ. Các event khác (sút, phạt,
// phạt góc, tackle) không tự đóng chuỗi — nếu bóng đổi chủ
// thật thì possession_change sẽ đi kèm và đóng chuỗi.
// Pass event của sim mang team + tọa độ đích (x, y tuyệt
// đối); attackX của đội khách = 110 − x (gương theo chiều
// tấn công), y giữ nguyên.
export function sequencesFromSimEvents(events: any[]): SequenceInput[] {
  const seqs: SequenceInput[] = [];
  let cur: PassPoint[] = [];
  let curTeam: string | null = null;
  const flush = () => {
    if (cur.length) seqs.push({ team: curTeam as string, passes: cur });
    cur = []; curTeam = null;
  };
  for (const e of events ?? []) {
    if (e == null || typeof e !== "object") continue;
    if (e.type === "pass" && typeof e.team === "string") {
      if (curTeam && e.team !== curTeam) flush();
      curTeam = e.team;
      const ax = e.team === "home" ? e.x : PITCH_LENGTH - e.x;
      cur.push({ team: e.team, attackX: ax, y: e.y });
    } else if (e.type === "possession_change" || e.type === "kickoff" || e.type === "full_time") {
      flush();
    }
  }
  flush();
  return seqs;
}

export interface TeamShapeMetrics {
  team: string;
  sequences: number; // chuỗi đủ điều kiện (vào 1/3 cuối, >= 4 chuyền)
  shapeCounts: Record<SequenceShape, number>;
  shapeShares: Record<SequenceShape, number | null>;
  segments: number;
  segmentCounts: Record<SegmentClass, number>;
  segmentShares: Record<SegmentClass, number | null>;
  forwardShare: number | null;
  lateralShare: number | null;
  avgSwitches: number | null;
  bigLateralPasses: number; // đoạn có |ngang| >= 10m
  bigLateralShare: number | null;
  // Phân rã đoạn theo 1/3 sân của ĐIỂM XUẤT PHÁT đoạn (đích
  // chuyền trước): hình thái ở sân nhà khác ở giữa sân và
  // khác ở 1/3 cuối — đây là xấp xỉ "theo phase" duy nhất
  // đo được từ event log hiện tại, chưa phải phase file 55.
  perThird: Record<Third, { segments: number; segmentCounts: Record<SegmentClass, number> }>;
  // Trước/sau lần đầu vào 1/3 cuối: đoạn kết thúc trước
  // entryIndex = pre; đoạn kết thúc tại/sau entryIndex =
  // post (gồm cả đoạn vào 1/3 cuối). Mỗi đoạn đúng một phía.
  preEntry: { segments: number; segmentCounts: Record<SegmentClass, number> };
  postEntry: { segments: number; segmentCounts: Record<SegmentClass, number> };
}

function emptyCounts(): Record<SegmentClass, number> {
  return { doc: 0, cheo: 0, ngang: 0, nguoc: 0, khac: 0 };
}

export function shapeMetrics(sequences: SequenceInput[]): TeamShapeMetrics[] {
  const teams = [...new Set(sequences.map((s) => s.team))];
  return teams.map((team) => {
    const classified = sequences
      .filter((s) => s.team === team)
      .map((s) => ({ seq: s, cls: classifySequence(s) }))
      .filter((x) => x.cls !== null) as { seq: SequenceInput; cls: ClassifiedSequence }[];
    const shapeCounts: Record<SequenceShape, number> = { doc: 0, zigzag: 0, ngang: 0, honhop: 0 };
    const segmentCounts = emptyCounts();
    const perThird: TeamShapeMetrics["perThird"] = {
      own: { segments: 0, segmentCounts: emptyCounts() },
      mid: { segments: 0, segmentCounts: emptyCounts() },
      final: { segments: 0, segmentCounts: emptyCounts() },
    };
    const preEntry = { segments: 0, segmentCounts: emptyCounts() };
    const postEntry = { segments: 0, segmentCounts: emptyCounts() };
    let totFwd = 0, totLat = 0, totDist = 0, totSwitch = 0, bigLat = 0;
    for (const { seq, cls } of classified) {
      shapeCounts[cls.shape] += 1;
      totFwd += cls.forwardMetres; totLat += cls.lateralMetres; totDist += cls.totalMetres; totSwitch += cls.switches;
      const pts = seq.passes;
      for (let i = 1; i < pts.length; i++) {
        const f = pts[i].attackX - pts[i - 1].attackX;
        const l = pts[i].y - pts[i - 1].y;
        const c = classifySegment(f, l);
        segmentCounts[c] += 1;
        if (Math.abs(l) >= 10) bigLat += 1;
        const th = thirdOf(pts[i - 1].attackX);
        perThird[th].segments += 1; perThird[th].segmentCounts[c] += 1;
        const bucket = i < cls.entryIndex ? preEntry : postEntry;
        bucket.segments += 1; bucket.segmentCounts[c] += 1;
      }
    }
    const n = classified.length;
    const seg = classified.reduce((s, x) => s + x.cls.segments, 0);
    const share = (v: number, total: number): number | null => (total ? v / total : null);
    const shapeShares = {} as Record<SequenceShape, number | null>;
    (Object.keys(shapeCounts) as SequenceShape[]).forEach((k) => { shapeShares[k] = share(shapeCounts[k], n); });
    const segmentShares = {} as Record<SegmentClass, number | null>;
    (Object.keys(segmentCounts) as SegmentClass[]).forEach((k) => { segmentShares[k] = share(segmentCounts[k], seg); });
    return {
      team, sequences: n, shapeCounts, shapeShares, segments: seg,
      segmentCounts, segmentShares,
      forwardShare: totDist ? totFwd / totDist : null,
      lateralShare: totDist ? totLat / totDist : null,
      avgSwitches: n ? totSwitch / n : null,
      bigLateralPasses: bigLat, bigLateralShare: share(bigLat, seg),
      perThird, preEntry, postEntry,
    };
  });
}
