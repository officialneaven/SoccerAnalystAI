// SAFE KEY — luật của ba (2026-10-30): mọi key runtime đều phải
// có safe key để back khi key chính không khớp thực tế. Thang
// fallback thống nhất, áp dụng tới từng chỗ nhỏ nhất:
//   exact → alias (tương đương thật) → dạng chuẩn hoá → terminal
// Terminal tuỳ ngữ cảnh: default đã có (attribute 10, anchor
// giữa sân), BLANK (không suy ra số), hoặc lỗi to (tổng cân
// bằng, kind lạ). KHÔNG BAO GIỜ fallback sang một key khác
// nghĩa (vd g_fb không phải alias của g — khác nguồn), và
// KHÔNG BAO GIỜ đoán khi match mơ hồ (trả undefined).
// Key compile-time (union TS, hằng PAIRS, key nội bộ) không
// fail ở runtime nên không cần safe key — luật này chỉ cho key
// từ dữ liệu/file/nhập tay. Module kernel, không dependency,
// dùng chung cho engine và player-database (tránh 2 bản drift).

// Chuẩn hoá chuỗi: bỏ dấu, thường hoá, bỏ ký tự không phải
// chữ/số thành khoảng trắng. "Benjamin Šeško" → "benjamin sesko".
export function normalizeKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// Dạng compact: bỏ hết khoảng trắng, để so phase/slot.
// "build-up" → "buildup", "established attack" → "establishedattack".
export function normCompact(s: string): string {
  return normalizeKey(s).replace(/ /g, "");
}

// Dạng snake cho field key: "Key Passes Per 90" →
// "key_passes_per_90", "keyPasses" → "key_passes".
export function normFieldKey(s: string): string {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

// ---------- Position ----------
export const CANONICAL_POSITIONS = [
  "GK", "SW", "DL", "DC", "DR", "DM", "ML", "MC", "MR",
  "AML", "AMC", "AMR", "STC", "WBL", "WBR",
] as const;

// Alias vị trí thật (cùng vị trí, khác cách ghi): FM dùng STC,
// nguồn khác ghi ST/CF; LB/RB là DL/DR; CDM là DM; CAM là AMC.
const POSITION_ALIASES: Record<string, string> = {
  st: "STC", cf: "STC", striker: "STC",
  lb: "DL", rb: "DR", cb: "DC",
  cdm: "DM", cm: "MC", cam: "AMC",
  lm: "ML", rm: "MR", lw: "AML", rw: "AMR",
  lwb: "WBL", rwb: "WBR",
  gk: "GK", sw: "SW", goalkeeper: "GK",
};

export function resolvePosition(pos: string): string {
  const n = normalizeKey(pos);
  if (POSITION_ALIASES[n]) return POSITION_ALIASES[n];
  const upper = n.replace(/ /g, "").toUpperCase();
  if ((CANONICAL_POSITIONS as readonly string[]).includes(upper)) return upper;
  return pos.trim();
}

// ---------- Team (canonical = key "team" trong teams-2026-27.json) ----------
const TEAM_ALIASES: Record<string, string> = {
  "manchester united": "MU", "man utd": "MU", "man united": "MU", "man u": "MU",
  "manchester city": "Man City",
  "nottingham forest": "Nottingham", "nottm forest": "Nottingham", forest: "Nottingham",
  "tottenham hotspur": "Tottenham", spurs: "Tottenham",
  "brighton and hove albion": "Brighton",
  "afc bournemouth": "Bournemouth",
  "coventry city": "Coventry",
  "hull city": "Hull",
  "ipswich town": "Ipswich",
  "leeds united": "Leeds",
  "newcastle united": "Newcastle",
  "crystal palace": "Crystal Palace",
};

export function resolveTeamKey(input: string, canonicalTeams: string[]): string | undefined {
  if (canonicalTeams.includes(input)) return input;
  const n = normalizeKey(input);
  for (const c of canonicalTeams) if (normalizeKey(c) === n) return c;
  // Alias so dạng compact vì dấu câu tạo khoảng trắng khác nhau:
  // "Nott'm Forest" chuẩn hoá thành "nott m forest" trong khi key
  // alias viết "nottm forest" — so compact ("nottmforest") mới khớp.
  const c = normCompact(input);
  for (const [k, v] of Object.entries(TEAM_ALIASES)) {
    if (normCompact(k) === c && canonicalTeams.includes(v)) return v;
  }
  return undefined;
}

// ---------- Role (FM code + tên đầy đủ của FM) ----------
const ROLE_ALIASES: Record<string, string> = {
  "ball winning midfielder": "BWM",
  "deep lying playmaker": "DLP",
  "box to box midfielder": "BBM",
  "anchor man": "Anchor", anchor: "Anchor",
};

export function resolveRole(input: string, knownRoles: string[]): string | undefined {
  if (knownRoles.includes(input)) return input;
  const n = normalizeKey(input);
  for (const r of knownRoles) if (normalizeKey(r) === n) return r;
  const alias = ROLE_ALIASES[n];
  if (alias && knownRoles.includes(alias)) return alias;
  return undefined;
}

// ---------- Phase ----------
export function resolvePhase(input: string, knownPhases: string[]): string | undefined {
  if (knownPhases.includes(input)) return input;
  const c = normCompact(input);
  for (const p of knownPhases) if (normCompact(p) === c) return p;
  return undefined;
}

// ---------- Field pick: primary → alias → dạng chuẩn hoá ----------
export function pickField<T>(obj: Record<string, any>, keys: string[]): T | undefined {
  for (const k of keys) {
    if (obj[k] !== undefined) return obj[k] as T;
  }
  // Dạng chuẩn hoá của các key ứng viên (vd "Key Passes" → key "key_passes").
  const byNorm = new Map<string, any>();
  for (const k of Object.keys(obj)) byNorm.set(normFieldKey(k), obj[k]);
  for (const k of keys) {
    const v = byNorm.get(normFieldKey(k));
    if (v !== undefined) return v as T;
  }
  return undefined;
}

// Điền safe key vào một row: primary thiếu thì lấy alias đầu
// tiên có giá trị (không bao giờ ghi đè primary đã có). Trả
// object mới, không sửa object gốc.
export function fillSafeKeys<T extends Record<string, any>>(obj: T, aliasTable: Record<string, string[]>): T {
  const out: Record<string, any> = { ...obj };
  for (const [primary, aliases] of Object.entries(aliasTable)) {
    if (out[primary] === undefined) {
      const v = pickField(obj, aliases);
      if (v !== undefined) out[primary] = v;
    }
  }
  return out as T;
}

// Alias spelling cùng scope cho stat đội (KHÔNG phải field nguồn
// khác: g_fb là số của FBref, không bao giờ là alias của g).
export const TEAM_STAT_ALIASES: Record<string, string[]> = {
  // NB1 (QC file 59): "gls" ĐÃ BỎ — đó là tên cột FBref (bàn của
  // người ghi bàn, khác số chính thức ở bàn phản lưới), đúng
  // loại rủi ro khác nguồn như g_fb, chỉ thiếu hậu tố để nhận diện.
  g: ["goals"],
  ga: ["goals_against"],
  sh: ["shots"],
  sot: ["shots_on_target"],
  xg: ["expected_goals"],
  xga: ["expected_goals_against"],
  xgot: ["expected_goals_on_target"],
  npxg: ["non_penalty_expected_goals"],
  pts: ["points"],
  xpts: ["expected_points"],
  shFaced: ["shots_faced"],
  sotFaced: ["shots_on_target_faced"],
};

// ---------- Player: uid chính, tên chuẩn hoá back, mơ hồ thì BLANK ----------
export interface PlayerKeyRecord {
  uid?: string | number;
  name?: string;
  common_name?: string;
  full_name?: string;
  club?: string;
  [k: string]: any;
}

export function findPlayer<T extends PlayerKeyRecord>(
  players: T[],
  query: { uid?: string | number; name?: string; club?: string },
): { player: T; via: "uid" | "name" | "common_name" | "full_name" } | undefined {
  if (query.uid !== undefined) {
    const hit = players.find((p) => String(p.uid) === String(query.uid));
    if (hit) return { player: hit, via: "uid" };
  }
  if (query.name !== undefined) {
    const n = normalizeKey(query.name);
    const clubN = query.club ? normalizeKey(query.club) : undefined;
    for (const field of ["name", "common_name", "full_name"] as const) {
      let hits = players.filter((p) => p[field] && normalizeKey(p[field]) === n);
      if (clubN) {
        const clubHits = hits.filter((p) => p.club && normalizeKey(p.club) === clubN);
        if (clubHits.length === 1) return { player: clubHits[0], via: field };
        if (clubHits.length > 1) return undefined; // mơ hồ ngay cả với club
        // Không khớp club: không dùng club để đoán, rơi xuống
        // match tên trần (nếu duy nhất) ở dưới.
      }
      if (hits.length === 1) return { player: hits[0], via: field };
      if (hits.length > 1) return undefined; // mơ hồ → BLANK, không lấy first
    }
  }
  return undefined;
}

export function findTeam<T extends { team: string }>(teams: T[], key: string): T | undefined {
  const exact = teams.find((t) => t.team === key);
  if (exact) return exact;
  const resolved = resolveTeamKey(key, teams.map((t) => t.team));
  if (!resolved) return undefined;
  return teams.find((t) => t.team === resolved);
}

// So khớp content cho video-decomp: khác case/khoảng trắng/dấu
// vẫn là cùng claim, không rơi thành THIEU oan.
export function matchContent(a: string, b: string): boolean {
  return normalizeKey(a) === normalizeKey(b);
}
