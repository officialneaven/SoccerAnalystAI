// Loadbalancer cho từng metrics (file 43).
// Quy tac cua ba:
//  - Moi metrics co mot bang con, moi nguon mot dong.
//  - Stats nao co thi fill vao; nguon nao khong co thi de TRONG,
//    khong bao gio fill 0 (0 la gia tri, khong phai "khong co").
//  - Mot metrics co nhieu nguon thi lay TRUNG BINH (mean) lam gia
//    tri loadbalancer. Vi du: 64, 65, 67, 70 -> 66.5.
//  - Chi average cac gia tri CUNG pham vi: cung mua, cung so tran,
//    cung dinh nghia. Khac pham vi (vd xG sau 7 vong vs sau 8 vong)
//    thi khong average chung, ghi rieng.
//  - Luon kem theo: n (so nguon), min, max, range (do phan tan),
//    va flag khi metric la so dem chinh xac (ban thang, tran dau)
//    ma cac nguon lech nhau — trung binh luc do chi la "mean cua
//    cac nguon", khong phai so lieu chinh thuc.

export interface MetricSource {
  source: string; // vd "FBref", "Understat", "Opta", "Standings"
  model?: string; // vd "Opta xG", "Understat xG", "FM xG" — bat buoc voi xG
  value: number;
  season: string;
  scope: string; // vd "PL 2026/27, 8 vong" — phai giong nhau moi average
  date: string; // ngay lay, vd "2026-10-30"
}

export interface MetricTable {
  id: string;
  name: string;
  unit: string;
  kind: "model" | "count" | "rating" | "ratio";
  sources: MetricSource[];
}

export interface Balanced {
  filled: number; // so nguon co gia tri
  mean: number | null;
  min: number | null;
  max: number | null;
  range: number | null;
  flag: string | null;
}

export function balance(m: MetricTable): Balanced {
  const vals = m.sources.map((s) => s.value);
  if (vals.length === 0) {
    return { filled: 0, mean: null, min: null, max: null, range: null, flag: "chua co nguon nao" };
  }
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  let flag: string | null = null;
  if (m.kind === "count" && min !== max) {
    flag = "so dem chinh xac lech nhau giua cac nguon — mean chi la trung binh cac nguon, khong phai so lieu chinh thuc; xem cot ghi chu";
  } else if (max - min > Math.abs(mean) * 0.1 && vals.length >= 2) {
    flag = "phan tan >10% gia tri trung binh — cac mo hinh dinh nghia khac nhau, doc kem min/max";
  }
  return { filled: vals.length, mean, min, max, range: max - min, flag };
}

export function renderTable(m: MetricTable): string {
  const b = balance(m);
  const lines: string[] = [];
  lines.push(`### ${m.id} — ${m.name} (${m.unit})`);
  lines.push(`| Nguon | Model | Gia tri | Mua | Pham vi | Ngay lay |`);
  lines.push(`|---|---|---|---|---|---|`);
  for (const s of m.sources) {
    lines.push(`| ${s.source} | ${s.model ?? "—"} | ${s.value} | ${s.season} | ${s.scope} | ${s.date} |`);
  }
  lines.push(`| **LOADBALANCER (trung binh)** | ${b.filled} nguon | **${b.mean === null ? "—" : b.mean}** | | | |`);
  if (b.min !== null) lines.push(`Do phan tan: min ${b.min}, max ${b.max}, range ${b.range}.`);
  if (b.flag) lines.push(`Flag: ${b.flag}`);
  return lines.join("\n");
}
