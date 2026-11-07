// Loader dùng chung cho mọi module đọc teams-2026-27.json
// (pipeline, decisive, challenge — QC file 59 B1: trước đây mỗi
// module đọc file riêng bằng truy cập trực tiếp không guard,
// key thiếu sẽ in NaN lặng lẽ). Loader này: điền safe key
// (fillSafeKeys) + assert tổng cân bằng (G=GA, Sh=ShFaced),
// thiếu/cân lệch thì throw TO chứ không in bảng sai. Assert
// tổng tuyệt đối theo snapshot (222/2182) vẫn nằm ở pipeline,
// không nằm ở loader — loader chỉ bảo đảm shape + cân bằng.
import { readFileSync } from "node:fs";
import { fillSafeKeys, TEAM_STAT_ALIASES } from "../engine/src/safe-key.ts";

export function loadTeams(): any[] {
  const data = JSON.parse(readFileSync(new URL("./teams-2026-27.json", import.meta.url).pathname, "utf8"));
  const teams = data.teams.map((t: any) => fillSafeKeys(t, TEAM_STAT_ALIASES));
  const sum = (k: string) => teams.reduce((a: number, t: any) => a + t[k], 0);
  const totG = sum("g"), totGA = sum("ga"), totSh = sum("sh"), totShF = sum("shFaced");
  if (totG !== totGA || totSh !== totShF) throw new Error("Tong khong can bang — du lieu nhap sai, dung pipeline.");
  return teams;
}
