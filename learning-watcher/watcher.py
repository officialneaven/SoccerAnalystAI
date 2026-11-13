#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Learning-watcher + Harness RL cho SoccerAnalystAI.

Định nghĩa của ba (2026-11-08 19:31 + 19:35):
  kiến thức cập nhật liên tục → đối chiếu liên tục → bổ sung liên tục
  → watcher kiểm tra mọi chỗ đã THÔNG chưa theo conditions.
  Harness RL của vòng loop: State = config engine + số đo cổng;
  Action = đề xuất thay đổi cơ chế/tham số từ tập có biên (FIFA P0–P8, plan v2);
  Reward = điểm cải thiện cổng sau mỗi vòng (A/B seed cố định);
  dương thì giữ, âm thì revert — policy đã học = lịch sử giữ/loại.
  Một bước train = một vòng loop đầy đủ. Harness chỉ điều phối + ghi nhận,
  KHÔNG tự sửa code engine. Không neural training, không GPU.

Chạy:  python3 watcher.py
Ra:    state.json, report.md, dashboard HTML (~/workspace/your_files/learning-watcher-dashboard.html)
KHÔNG tạo cron, KHÔNG deploy, KHÔNG sửa tasks.json (chỉ đọc).
Mọi thứ PROVISIONAL cho tới khi đo. Thiếu dữ liệu = BLANK.
"""
import hashlib
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path.home() / "workspace" / "SoccerAnalystAI"
BRAIN = ROOT / "cycles/cycle-blueprint-map-2026-11-08/chatgpt-brain"
FULLTEXT = BRAIN / "nao-soccer-fulltext"
CATALOG = BRAIN / "nao-soccer-EP-catalog.md"
SUMMARY = BRAIN / "BRAIN-SUMMARY.md"
PLANV2 = BRAIN / "audit-nao-soccer/PLAN-BO-SUNG-v2.md"
MAPPING = ROOT / "cycles/cycle-blueprint-map-2026-11-08/MAPPING.md"
MEMLOG = Path.home() / "memory/2026-11-08.md"
LW = ROOT / "learning-watcher"
DASH = Path.home() / "workspace/your_files/learning-watcher-dashboard.html"

TZ7 = timezone(timedelta(hours=7))
NOW = datetime.now(TZ7)
NOW_STR = NOW.strftime("%Y-%m-%d %H:%M +07")

# Dòng văn xuôi nhắc tới "[...]" nhưng KHÔNG phải chỗ bị cắt thật.
EXCL_SUBSTR = [
    "đánh dấu", "không có câu nào", "không còn chỗ nào", "không còn chỗ",
    "bị cắt", "cắt ngắn", "cần đánh", "phải đánh", "không dùng dấu",
    "không còn phần nào", "TRẠNG THÁI",
]
# Dòng ghi chú khai báo số chỗ cắt, vd "**4 [...] do khung xem..." — không phải chỗ cắt.
EXCL_REGEX = [re.compile(r"\*\*\d+\s*\[\.\.\.\]"),
              re.compile(r"^\s*-\s*\*\*\[\.\.\.\]")]


def read(p):
    try:
        return Path(p).read_text(encoding="utf-8")
    except (FileNotFoundError, UnicodeDecodeError):
        return None


def md5(p):
    try:
        return hashlib.md5(Path(p).read_bytes()).hexdigest()[:12]
    except FileNotFoundError:
        return "BLANK (không có file)"


def norm_title(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()


def real_trunc_lines(text):
    """Các dòng [...] là chỗ bị cắt THẬT (giữa câu/dòng), loại dòng văn xuôi nhắc tới [...]."""
    out = []
    for i, line in enumerate(text.splitlines(), 1):
        if "[...]" in line and not any(s in line for s in EXCL_SUBSTR) \
                and not any(rx.search(line) for rx in EXCL_REGEX):
            out.append({"line": i, "text": line.strip()[:160]})
    return out


def declared_trunc_count(text):
    """Số chỗ bị cắt do chính file khai báo trong 15 dòng đầu (nếu có)."""
    head = "\n".join(text.splitlines()[:15])
    m = re.search(r"(\d+)\s*chỗ", head)
    if m:
        return int(m.group(1))
    m = re.search(r"(\d+)\s*\[\.\.\.\]", head)
    return int(m.group(1)) if m else None


# ---------------------------------------------------------------- catalog
def scan_catalog():
    text = read(CATALOG) or ""
    eps = {}
    for m in re.finditer(r"^-\s*EP(\d+)\s*[—–-]\s*(.+?)\s*$", text, re.M):
        n = int(m.group(1))
        title = m.group(2).strip()
        # Catalog EP47–EP54 ghi thêm mô tả sau tiêu đề ("TIÊU ĐỀ (ghi chú). Mô tả...")
        # — tiêu đề là phần trước ". " đầu tiên; clean_title() strip ghi chú đã biết sau đó.
        if ". " in title:
            title = title.split(". ", 1)[0].strip()
        eps[n] = {"title": title, "n": n}
    return text, eps


# ---------------------------------------------------------------- fulltext
def scan_fulltext():
    """Trả về: {ep_n: {file, status_line, trunc_lines, declared}} + reply files + NEW file."""
    files = {}
    for p in sorted(FULLTEXT.glob("*.md")):
        m = re.match(r"EP(\d+)-", p.name)
        if m:
            files[int(m.group(1))] = p
    replies = {}
    for p in sorted(FULLTEXT.glob("REPLY-*.md")):
        replies[p.name] = p
    return files, replies


def file_status(p):
    """Dòng TRẠNG THÁI là nguồn đúng (không phải tiêu đề H1 — REPLY-05/06 H1 còn ghi
    'ĐANG LẤY DỞ, PHẦN 1' trong khi dòng TRẠNG THÁI đã nói ĐẦY ĐỦ)."""
    text = read(p) or ""
    m = re.search(r"\*\*TRẠNG THÁI:\s*(.+?)\*\*", text)
    if m:
        return m.group(1).strip(), text
    return None, text


def esc(s):
    s = "" if s is None else str(s)
    return (s.replace("&", "&amp;").replace("<", "&lt;")
             .replace(">", "&gt;").replace('"', "&quot;"))


def build_report(state):
    L = []
    L.append(f"# Harness RL — báo cáo watcher ({state['run_at']})")
    L.append("")
    L.append(f"**Verdict tổng: {state['verdict']}** — {state['verdict_reason']}.")
    L.append("")
    L.append("## Conditions watcher")
    L.append("")
    L.append("| Mã | Condition | Verdict |")
    L.append("|---|---|---|")
    for c in state["conditions"]:
        L.append(f"| {c['id']} | {c['name']} | {'✅ PASS' if c['pass'] else '❌ CHƯA THÔNG'} |")
    L.append("")
    for c in state["conditions"]:
        if not c["pass"]:
            L.append(f"### {c['id']} — {c['name']}")
            for f in c["fail_items"]:
                L.append(f"- {f}")
            for e in c["evidence"]:
                L.append(f"  - bằng chứng: `{e}`")
            L.append("")
    g = state["gates"]
    cur = g["history"][-1]
    L.append("## Cổng (gates) — baseline hiện tại")
    L.append("")
    L.append(f"Vòng baseline: **{cur['round']}** (A/B {cur['seeds']} seed). "
            f"Cổng cứng: **{cur['hard_pass']}/{cur['gates_measured']} pass**. "
            f"Composite lỗi chuẩn hoá: **{cur['composite']}** (thấp = tốt).")
    L.append("")
    L.append("| Vòng | Composite | Cổng cứng pass | Reward vs vòng trước |")
    L.append("|---|---|---|---|")
    prev = None
    for h in g["history"]:
        rw = ""
        for r in g["rewards"]:
            if r["to"] == h["round"]:
                rw = (f"Δcomposite {r['delta_composite']:+.3f}, "
                      f"Δpass {r['delta_hard_pass']:+d}")
        L.append(f"| {h['round']} ({h['seeds']} seed, {h['gates_measured']} cổng đo được) | "
                f"{h['composite']} | {h['hard_pass']}/{h['gates_measured']} | {rw or '— (baseline)'} |")
        prev = h
    L.append("")
    gate_defs = {d["id"]: d for d in g["definitions"]}
    fails = [(gate_defs[gid]["name"], cur["values"].get(gid), gate_defs[gid]["target"])
             for d in g["definitions"] if d["hard"]
             for gid in [d["id"]] if cur["errors"].get(gid, 0) > 0]
    prev_round = g["history"][-2]["round"] if len(g["history"]) >= 2 else None
    if fails:
        L.append(f"Cổng cứng còn trượt ở {cur['round']}: "
                 + "; ".join(f"{n} ({v} vs {t})" for n, v, t in fails) + ".")
        if g["rewards"] and prev_round:
            last_rw = g["rewards"][-1]
            sign = "dương" if last_rw["delta_composite"] > 0 else "âm"
            L.append(f"Reward {prev_round}→{cur['round']} {sign} nhưng vòng vẫn "
                     f"DỪNG theo luật (cổng cứng trượt).")
    else:
        L.append(f"Mọi cổng cứng đều pass ở {cur['round']}.")
    L.append(f"Ghi chú: {g['rs_note']}")
    L.append("")
    L.append("## Bước train hiện tại")
    L.append("")
    cur_step = state["steps"]["current"]
    L.append(f"- **{cur_step['id']} — {cur_step['name']}**: {cur_step['status']} "
            f"(từ {cur_step['started']}). Reward: {cur_step['reward']}.")
    L.append(f"- Bước tiếp theo đề xuất: **{state['steps']['proposed'][0]['id']} — "
            f"{state['steps']['proposed'][0]['name']}** (chỉ khi P0 pass).")
    L.append("")
    L.append("## EP coverage")
    L.append("")
    rows = state["ep_coverage"]["rows"]
    n_ok = sum(1 for r in rows if r["note"].startswith("đủ"))
    n_pend = sum(1 for r in rows if "đang trích" in str(r["status"]))
    n_missing = sum(1 for r in rows if r["file"] is None)
    missing_note = ""
    if n_missing > 0:
        missing_note = (" (" + ", ".join(f"EP{r['ep']:02d}" for r in rows if r["file"] is None)
                        + ", task T02 chạy)")
    L.append(f"- Đủ: {n_ok}/54. Đang trích: {n_pend}/54. "
            f"Chưa có file: {n_missing}/54{missing_note}.")
    L.append(f"- [...] cần backfill: {state['ep_coverage']['backfill_total']} chỗ đã đếm được.")
    mc = state["mapping"]["counts"]
    L.append(f"- MAPPING: KEEP {mc['KEEP']} · REFACTOR {mc['REFACTOR']} · "
            f"REPLACE {mc['REPLACE']} · MISSING {mc['MISSING']} · BLANK {mc['BLANK']} "
            f"(tổng {state['mapping']['total']} module). "
            f"MISSING: {', '.join(state['mapping']['missing'])}.")
    L.append("")
    L.append("## Todo còn lại (từ tasks.json)")
    L.append("")
    for t in state["tasks"]["tasks"]:
        if t["status"] != "done":
            L.append(f"- [{t['status']}] {t['id']}: {t['title']}")
    L.append("")
    L.append("## Cron đề xuất (CHƯA tạo — cần ba duyệt)")
    L.append("")
    L.append("- Mỗi 30 phút (cùng nhịp với watch cron chatgpt-brain-watch-30m): "
            "`python3 ~/workspace/SoccerAnalystAI/learning-watcher/watcher.py`.")
    L.append("- Watcher chỉ ghi state.json / report.md / dashboard — không sửa code, không deploy.")
    return "\n".join(L) + "\n"


CSS_DASH = """
body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0d1117;color:#e6edf3;margin:0;padding:24px}
h1{font-size:22px;margin:0 0 4px} h2{font-size:17px;margin:28px 0 8px;border-bottom:1px solid #30363d;padding-bottom:6px}
h3{font-size:14px;margin:16px 0 6px;color:#79c0ff}
p,li{font-size:13px;line-height:1.55} code{font-size:12px;background:#161b22;padding:1px 5px;border-radius:4px}
table{border-collapse:collapse;width:100%;font-size:12.5px;margin:8px 0}
th,td{border:1px solid #30363d;padding:5px 8px;text-align:left;vertical-align:top}
th{background:#161b22;color:#79c0ff} tr:nth-child(even){background:#0f141b}
.badge{display:inline-block;padding:3px 12px;border-radius:20px;font-weight:700;font-size:14px}
.ok{background:#1a7f37;color:#fff} .bad{background:#b62324;color:#fff}
.pass{color:#3fb950;font-weight:700} .fail{color:#f85149;font-weight:700}
.mut{color:#8b949e} .card{background:#161b22;border:1px solid #30363d;border-radius:8px;padding:12px 16px;margin:10px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.stat{background:#161b22;border:1px solid #30363d;border-radius:8px;padding:10px 14px}
.stat b{font-size:20px;display:block} .stat span{font-size:12px;color:#8b949e}
.tag{display:inline-block;font-size:11px;padding:1px 8px;border-radius:10px;background:#30363d;margin-left:6px}
"""


def build_dashboard(state):
    g = state["gates"]
    hist = g["history"]
    cur = hist[-1]
    prev = hist[-2] if len(hist) > 1 else None
    verdict_cls = "ok" if state["verdict"] == "THÔNG" else "bad"

    # --- Đường cong reward (SVG, tính sẵn trong Python) ---
    ymax = 1.2
    xs = [100, 340, 580]
    pts = []
    for i, h in enumerate(hist):
        y = 220 - (h["composite"] / ymax) * 190
        pts.append((xs[i], round(y, 1), h))
    poly = " ".join(f"{x},{y}" for x, y, _ in pts)
    circles = "".join(
        f'<circle cx="{x}" cy="{y}" r="6" fill="#f85149" stroke="#fff" stroke-width="1.5"/>'
        f'<text x="{x}" y="{y - 14}" fill="#e6edf3" font-size="14" text-anchor="middle">'
        f'{h["round"]} {h["composite"]}</text>'
        f'<text x="{x}" y="247" fill="#8b949e" font-size="12" text-anchor="middle">'
        f'{h["round"]} · {h["seeds"]} seed · {h["hard_pass"]}/{h["gates_measured"]}</text>'
        for x, y, h in pts)
    svg = (f'<svg width="680" height="260" viewBox="0 0 680 260" style="max-width:100%">'
           f'<line x1="60" y1="220" x2="640" y2="220" stroke="#30363d"/>'
           f'<line x1="60" y1="125" x2="640" y2="125" stroke="#21262d"/>'
           f'<line x1="60" y1="30" x2="640" y2="30" stroke="#21262d"/>'
           f'<text x="55" y="224" fill="#8b949e" font-size="12" text-anchor="end">0</text>'
           f'<text x="55" y="129" fill="#8b949e" font-size="12" text-anchor="end">0,6</text>'
           f'<text x="55" y="34" fill="#8b949e" font-size="12" text-anchor="end">1,2</text>'
           f'<polyline points="{poly}" fill="none" stroke="#f85149" stroke-width="3"/>'
           f'{circles}</svg>')

    # --- Bảng cổng (vòng hiện tại) — theo thứ tự định nghĩa trong gates.json ---
    gate_defs = {d["id"]: d for d in g["definitions"]}
    gate_rows = []
    for d in g["definitions"]:
        if not d["hard"]:
            continue
        err = cur["errors"].get(d["id"])
        if err is None:
            continue
        v_cur = cur["values"].get(d["id"])
        v_prev = prev["values"].get(d["id"]) if prev else None
        verdict = ('<span class="pass">PASS</span>' if err == 0.0
                   else '<span class="fail">FAIL</span>')
        gate_rows.append(
            f"<tr><td>{esc(d['name'])}</td><td>{v_cur}</td><td>{esc(d['target'])}</td>"
            f"<td>{v_prev if v_prev is not None else '—'}</td><td>{err:.3f}</td><td>{verdict}</td></tr>")
    watch_rows = []
    for gid in ("goals", "through", "recvDisp"):
        d = gate_defs[gid]
        v_cur = cur["values"].get(gid)
        v_prev = prev["values"].get(gid) if prev else None
        watch_rows.append(
            f"<tr><td>{esc(d['name'])}</td><td>{v_cur}</td><td>{esc(d['target'])}</td>"
            f"<td>{v_prev if v_prev is not None else '—'}</td><td class=\"mut\">watch — không vào composite</td></tr>")

    # --- Conditions ---
    cond_html = ""
    for c in state["conditions"]:
        cls = "pass" if c["pass"] else "fail"
        txt = "PASS" if c["pass"] else "CHƯA THÔNG"
        items = "".join(f"<li>{esc(f)}</li>" for f in c["fail_items"])
        ev = "".join(f"<li><code>{esc(e)}</code></li>" for e in c["evidence"])
        cond_html += (f'<div class="card"><b>{c["id"]} — {esc(c["name"])}</b> '
                      f'<span class="{cls}">{txt}</span>'
                      + (f"<ul>{items}</ul>" if items else "")
                      + f"<ul class=\"mut\">{ev}</ul></div>")

    # --- EP coverage ---
    rows = state["ep_coverage"]["rows"]
    n_ok = sum(1 for r in rows if r["note"].startswith("đủ"))
    n_pend = sum(1 for r in rows if "đang trích" in str(r["status"]))
    ep_tr = "".join(
        f"<tr><td>EP{r['ep']:02d}</td><td>{esc(r['title'])}</td>"
        f"<td>{esc((r['file'] or '—')[:60])}</td><td>{esc(r['status'] or '—')}</td>"
        f"<td>{r['trunc_real']}</td><td>{esc(r['note'])}</td></tr>" for r in rows)
    roadmap_tr = "".join(
        f"<tr><td>EP{r['ep']}</td><td>{esc(r['title'])}</td><td>{esc(r['status'])}</td></tr>"
        for r in state["ep_coverage"]["roadmap"])

    # --- Policy ---
    def fmt_reward(rw):
        if isinstance(rw, dict):
            return (f"Δcomposite {rw.get('delta_composite', 0):+.3f}, "
                    f"Δpass {rw.get('delta_hard_pass', 0):+d}")
        return str(rw)

    pol_tr = "".join(
        f"<tr><td>{esc(e['round'])}</td><td>{esc(e['action'])}</td>"
        f"<td><b>{esc(e['outcome'])}</b></td>"
        f"<td>{esc(fmt_reward(e.get('reward', '—')))}</td>"
        f"<td><code>{esc(e['evidence'])}</code></td></tr>"
        for e in state["policy"]["entries"])

    # --- Steps ---
    cur_step = state["steps"]["current"]
    prop_li = "".join(
        f"<li><b>{esc(p['id'])}</b> — {esc(p['name'])} "
        f"<span class=\"mut\">(sau {esc(p['prereq'])})</span></li>"
        for p in state["steps"]["proposed"])
    pool_li = "".join(
        f"<li><b>{esc(a['id'])}</b> — {esc(a['name'])} "
        f"<span class=\"mut\">{esc(a['source'])}</span></li>"
        for a in state["steps"]["action_pool"])

    # --- Tasks ---
    task_html = ""
    for status in ("in_progress", "blocked", "pending", "done"):
        items = [t for t in state["tasks"]["tasks"] if t["status"] == status]
        if not items:
            continue
        label = {"in_progress": "Đang làm", "blocked": "Chặn",
                 "pending": "Chờ", "done": "Xong"}[status]
        li = "".join(
            f"<li><b>{esc(t['id'])}</b> — {esc(t['title'])}<br>"
            f"<span class=\"mut\">{esc(t['notes'])} — bằng chứng: "
            f"<code>{esc(t['evidence'])}</code></span></li>" for t in items)
        task_html += f"<h3>{label} ({len(items)})</h3><ul>{li}</ul>"

    # --- Mapping ---
    mc = state["mapping"]["counts"]
    map_verdicts = "".join(
        f"<tr><td>{b}</td><td>{v}</td></tr>"
        for b, v in sorted(state["mapping"]["verdicts"].items(),
                           key=lambda kv: int(kv[0][1:])))

    rw = g["rewards"][-1] if g["rewards"] else None
    return f"""<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Harness RL — SoccerAnalystAI (dev-mode)</title>
<style>{CSS_DASH}</style></head><body>
<h1>Harness RL — SoccerAnalystAI <span class="tag">dev-mode</span></h1>
<p class="mut">Chạy lúc {esc(state['run_at'])} · nguồn: learning-watcher/watcher.py ·
renderer câm — mọi số đã tính sẵn trong watcher, trang này chỉ hiển thị.</p>
<p>Verdict watcher: <span class="badge {verdict_cls}">{esc(state['verdict'])}</span>
<span class="mut">{esc(state['verdict_reason'])}</span></p>

<div class="grid">
<div class="stat"><b>{esc(cur_step['id'])} — {esc(cur_step['status'])}</b><span>Bước train hiện tại: {esc(cur_step['name'])}<br>
từ {esc(cur_step['started'])} · reward: {esc(cur_step['reward'])}</span></div>
<div class="stat"><b>{cur['composite']}</b><span>Composite lỗi chuẩn hoá — baseline {esc(cur['round'])} (thấp = tốt)</span></div>
<div class="stat"><b>{cur['hard_pass']}/{cur['gates_measured']}</b><span>Cổng cứng pass — baseline {esc(cur['round'])}</span></div>
<div class="stat"><b>{n_ok}/54</b><span>EP đã có toàn văn đầy đủ · {n_pend} đang trích · {54 - n_ok - n_pend} chưa có</span></div>
</div>

<h2>Đường cong reward theo vòng</h2>
<p>Reward của một bước = (Δcomposite, Δsố cổng cứng pass). Composite = trung bình lỗi
chuẩn hoá của các cổng cứng có số liệu. Quyết giữ/revert vẫn theo luật vòng
(cổng cứng trượt → dừng), không theo con số reward.</p>
{svg}
<p class="mut">PRE = baseline 10 seed, chỉ 10/16 cổng có số liệu — không so trực tiếp với 3-seed.
L5b→L5c: Δcomposite {rw['delta_composite']:+.3f}, Δpass {rw['delta_hard_pass']:+d} — reward dương
nhưng vòng DỪNG (5 cổng cứng trượt).</p>

<h2>Policy đã học (giữ / loại)</h2>
<table><tr><th>Vòng</th><th>Action</th><th>Kết quả</th><th>Reward</th><th>Bằng chứng</th></tr>
{pol_tr}</table>

<h2>Bước train tiếp theo (đề xuất — chưa chạy)</h2>
<ul>{prop_li}</ul>
<h3>Tập action có biên (plan v2)</h3>
<ul>{pool_li}</ul>

<h2>Bảng cổng — baseline {esc(cur['round'])} (A/B {cur['seeds']} seed)</h2>
<p class="mut">Đích thật: đứng yên 7,5% · receiver tĩnh 17,1% · recvDisp 2,3m.
Cổng cứng là nấc trung gian (§7), không phải đích thật.</p>
<table><tr><th>Cổng</th><th>{esc(cur['round'])}</th><th>Mục tiêu</th><th>{esc(prev['round']) if prev else '—'}</th>
<th>Lỗi chuẩn hoá</th><th>Verdict</th></tr>{''.join(gate_rows)}</table>
<h3>Watch metrics (không vào composite)</h3>
<table><tr><th>Metric</th><th>{esc(cur['round'])}</th><th>Mục tiêu</th><th>{esc(prev['round']) if prev else '—'}</th><th>Ghi chú</th></tr>
{''.join(watch_rows)}</table>
<p class="mut">Engine trên disk (snapshot md5): {', '.join(f"{esc(k)}={esc(v)}" for k, v in g['engine_md5'].items())}.
Trạng thái: L8 (deadlock ở cổng suite) — {esc(g['current_note'])}</p>
<p class="mut">Ghi chú: {esc(g['rs_note'])}</p>

<h2>Watcher — conditions THÔNG / CHƯA THÔNG</h2>
{cond_html}

<h2>EP coverage (EP01–EP54)</h2>
<p>Đủ: {n_ok}/54 · Đang trích: {n_pend}/54 · Chưa có: {54 - n_ok - n_pend}/54 ·
[...] cần backfill: {state['ep_coverage']['backfill_total']} chỗ.</p>
<table><tr><th>EP</th><th>Tiêu đề (catalog)</th><th>File</th><th>Trạng thái</th><th>[...]</th><th>Ghi chú</th></tr>
{ep_tr}</table>
<h3>Lộ trình EP55–EP60 (chưa viết)</h3>
<table><tr><th>EP</th><th>Tiêu đề (catalog)</th><th>Trạng thái</th></tr>{roadmap_tr}</table>

<h2>Mapping B1–B24</h2>
<p>KEEP {mc['KEEP']} · REFACTOR {mc['REFACTOR']} · REPLACE {mc['REPLACE']} ·
MISSING {mc['MISSING']} · BLANK {mc['BLANK']} (tổng {state['mapping']['total']}).
MISSING: {esc(', '.join(state['mapping']['missing']))}.</p>
<table><tr><th>Module</th><th>Verdict</th></tr>{map_verdicts}</table>

<h2>Menu todo</h2>
{task_html}

<h2>Vận hành</h2>
<p>Chạy lại: <code>python3 ~/workspace/SoccerAnalystAI/learning-watcher/watcher.py</code> —
ghi đè <code>state.json</code>, <code>report.md</code> và dashboard này.</p>
<p>Cron đề xuất (CHƯA tạo — cần ba duyệt): mỗi 30 phút, cùng nhịp với watch cron
chatgpt-brain-watch-30m. Watcher chỉ ghi file, không sửa code, không deploy.</p>
<p class="mut">Mọi thứ PROVISIONAL cho tới khi đo. Thiếu dữ liệu = BLANK.</p>
</body></html>
"""


def main():
    state = {"run_at": NOW_STR, "watcher": "learning-watcher/watcher.py", "version": 1}
    findings = []  # {id, severity, text, evidence}

    cat_text, cat_eps = scan_catalog()
    ep_files, reply_files = scan_fulltext()

    # ---------- C1: coverage EP01–EP54 ----------
    new_file = FULLTEXT / "REPLY-NEW-01-ep47-full-ep48-54.md"
    new_text = read(new_file) or ""
    # Mốc section cuối đã biết của từng EP trong đoạn mới (đã xác minh trên disk:
    # catalog ghi EP51 là 51.2–51.8; REPLY-NEW-01 HOÀN TẤT 19:40, 62.467 B)
    new_last_section = {47: "47.13", 48: "48.10", 49: "49.10", 50: "50.9",
                        51: "51.8", 52: "52.7", 53: "53.8", 54: "54.8"}
    ep_rows = []
    c1_fail = []
    for n in range(1, 55):
        title = cat_eps.get(n, {}).get("title", "BLANK (không có trong catalog)")
        row = {"ep": n, "title": title, "file": None, "status": None,
               "trunc_real": 0, "trunc_declared": None, "note": ""}
        if n in ep_files:
            p = ep_files[n]
            row["file"] = p.name
            st, text = file_status(p)
            trunc = real_trunc_lines(text)
            row["trunc_real"] = len(trunc)
            row["trunc_declared"] = declared_trunc_count(text)
            row["trunc_lines"] = trunc
            if n == 47:
                # EP47: outline ở đoạn cũ + full ở đoạn mới (REPLY-NEW-01)
                row["file"] = "EP47-...-OUTLINE.md (đoạn cũ) + REPLY-NEW-01 (đoạn mới)"
                row["status"] = "OUTLINE (đoạn cũ) / FULL (đoạn mới)"
                if "47.13" in new_text:
                    row["note"] = "đủ — §47.13 có trong REPLY-NEW-01"
                else:
                    row["note"] = "full chưa thấy §47.13 trong REPLY-NEW-01"
                    c1_fail.append("EP47 full chưa thấy §47.13 trong REPLY-NEW-01")
            elif st:
                row["status"] = st
                if "ĐẦY ĐỦ" in st or "HOÀN TẤT" in st:
                    row["note"] = "đủ"
                elif "ĐANG LẤY DỞ" in st or "OUTLINE" in st:
                    row["note"] = "chưa đủ"
                    c1_fail.append(f"EP{n:02d} {st}")
                else:
                    row["note"] = "trạng thái khác"
            else:
                # Không có dòng TRẠNG THÁI: file có [...] thật thì đó là backfill đã ghi
                # trong ghi chú đầu file (không phải EP thiếu) — chỉ fail khi không rõ.
                row["status"] = "không có dòng TRẠNG THÁI"
                if len(trunc) == 0:
                    row["note"] = "đủ (suy ra: 0 dấu cắt thật)"
                else:
                    row["note"] = (f"đủ trừ {len(trunc)} chỗ backfill "
                                   f"(khai báo {row['trunc_declared']})")
        elif n in new_last_section:
            row["file"] = "REPLY-NEW-01-ep47-full-ep48-54.md"
            marker = new_last_section[n]
            row["status"] = "đang trích (đoạn mới)"
            row["note"] = (f"đủ — §{marker} có trong REPLY-NEW-01" if marker in new_text
                           else f"chưa thấy §{marker} trong REPLY-NEW-01")
            if marker in new_text:
                row["status"] = "đủ (đoạn mới)"
            else:
                c1_fail.append(f"EP{n} chưa thấy §{marker} trong REPLY-NEW-01")
        else:
            row["file"] = None
            row["status"] = "CHƯA CÓ"
            row["note"] = "đang trích (task T02 chạy)" if n in (52, 53, 54) else "BLANK"
            c1_fail.append(f"EP{n:02d} chưa có file toàn văn")
        ep_rows.append(row)

    roadmap_rows = []
    for n in range(55, 61):
        roadmap_rows.append({
            "ep": n,
            "title": cat_eps.get(n, {}).get("title", "BLANK"),
            "status": "lộ trình — chưa viết",
        })

    # [...] backfill: tổng số chỗ cắt thật đã đếm được (EP + file REPLY, cho T08)
    backfill_spots = []
    for row in ep_rows:
        for t in row.get("trunc_lines", []):
            backfill_spots.append({"ep": row["ep"], "file": row["file"], **t})
    for name, p in sorted(reply_files.items()):
        for t in real_trunc_lines(read(p) or ""):
            backfill_spots.append({"ep": None, "file": name, **t})
    # Khai báo vs đếm được: lệch thì ghi vào evidence (EP36 là ngoại lệ đã biết:
    # 6 chỗ khai báo nhưng 7 dòng marker — 1 chỗ trải 2 dòng).
    trunc_mismatch = []
    for row in ep_rows:
        d, f = row["trunc_declared"], row["trunc_real"]
        if d is not None and f != d and not (row["ep"] == 36 and d == 6 and f == 7):
            trunc_mismatch.append(f"EP{row['ep']:02d}: khai báo {d} chỗ, đếm được {f} dòng")
    state["ep_coverage"] = {"rows": ep_rows, "roadmap": roadmap_rows,
                            "backfill_spots": backfill_spots,
                            "backfill_total": len(backfill_spots),
                            "trunc_mismatch": trunc_mismatch}
    new_status, _ = file_status(new_file)
    c1 = {"id": "C1", "name": "Mọi EP đều có file toàn văn hoặc ghi rõ outline-only",
          "pass": len(c1_fail) == 0, "fail_items": c1_fail,
          "evidence": [f"nao-soccer-fulltext/ ({len(ep_files)} file EP + "
                       f"{len(reply_files)} file REPLY)",
                       f"REPLY-NEW-01: {new_file.stat().st_size if new_file.exists() else 0} B, mtime "
                       f"{datetime.fromtimestamp(new_file.stat().st_mtime, TZ7).strftime('%H:%M') if new_file.exists() else 'BLANK'}",
                       f"REPLY-NEW-01 TRẠNG THÁI: {new_status or 'không có dòng TRẠNG THÁI'}",
                       "EP không có dòng TRẠNG THÁI được suy là đủ từ 0 dấu cắt — "
                       "chưa đối chiếu câu khẳng định trong header từng file"]}
    state["c1"] = c1

    # ---------- C2: mọi gap code đều có nhà (plan v2 §5) ----------
    plan_text = read(PLANV2) or ""
    sec5_m = re.search(r"## 5\..*?(?=\n## 6\.)", plan_text, re.S)
    sec5_text = sec5_m.group(0) if sec5_m else ""
    expected_gaps = ([f"A-{i:02d}" for i in range(1, 23)]
                     + [f"B-{i:02d}" for i in range(1, 47)]
                     + [f"C-{i:02d}" for i in range(1, 16)])
    # Bảng §5 có 4 cột: | Gap | Nhà | Gap | Nhà | — ghép từng cặp cột.
    homed = {}
    for line in sec5_text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        pairs = [(cells[0], cells[1] if len(cells) > 1 else ""),
                 (cells[2] if len(cells) > 2 else "",
                  cells[3] if len(cells) > 3 else "")]
        for gap_cell, home_cell in pairs:
            for code in re.findall(r"\b[ABC]-\d{2}\b", gap_cell):
                if home_cell and code not in homed:
                    homed[code] = home_cell
    homeless = [c for c in expected_gaps if c not in homed]
    phantom = sorted(set(re.findall(r"\b[ABC]-\d{2}\b", sec5_text)) - set(expected_gaps))
    c2_fail = ([f"{c} chưa có nhà" for c in homeless]
               + [f"{c} là mã lạ (không có trong tập A/B/C)" for c in phantom])
    state["c2"] = {"id": "C2", "name": "Mọi gap code đều có nhà (homed)",
                   "pass": len(c2_fail) == 0, "fail_items": c2_fail,
                   "evidence": [f"PLAN-BO-SUNG-v2.md §5: {len(homed)}/{len(expected_gaps)} mã có nhà",
                                f"mã lạ: {phantom if phantom else 'không có'}",
                                "đối chiếu độc lập: Phụ lục V ghi '83/83 mã' "
                                f"({'có' if '83/83' in plan_text else 'KHÔNG THẤY'} trong file)"]}

    # ---------- C3: mọi measurement đều có consumer (plan v2 §2) ----------
    def expand_ab(line):
        return re.sub(r"\b(M-\d{2})([ab])/([ab])\b", r"\1\2, \1\3", line)

    sec2_m = re.search(r"## 2\..*?(?=\n## 3\.)", plan_text, re.S)
    sec2_text = sec2_m.group(0) if sec2_m else ""
    m_items = ([f"M-{i:02d}" for i in range(1, 38) if i not in (5, 17)]
               + ["M-05a", "M-05b", "M-17a", "M-17b"])
    m_consumer = {}
    for line in sec2_text.splitlines():
        if not line.strip().startswith("|"):
            continue
        line = expand_ab(line)
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        codes = re.findall(r"\bM-\d{2}[ab]?\b", cells[0]) if cells else []
        consumer = cells[-1] if cells else ""
        for code in codes:
            m_consumer[code] = consumer
    m_no_consumer = [c for c in m_items
                     if c not in m_consumer or m_consumer[c] in ("", "—", "-")]
    c3_fail = [f"{c} không có consumer" for c in m_no_consumer]
    state["c3"] = {"id": "C3", "name": "Mọi measurement đều có consumer",
                   "pass": len(c3_fail) == 0, "fail_items": c3_fail,
                   "evidence": [f"PLAN-BO-SUNG-v2.md §2: "
                                f"{len(m_items) - len(m_no_consumer)}/{len(m_items)} measurement có consumer"]}

    # ---------- C6: không có measurement mồ côi (đếm lần xuất hiện trong plan v2) ----------
    plan_expanded = expand_ab(plan_text)
    orphans = []
    for code in m_items:
        n = len(re.findall(r"\b" + re.escape(code) + r"\b", plan_expanded))
        if n < 2:
            orphans.append(f"{code} chỉ xuất hiện {n} lần")
    c6_fail = orphans
    state["c6"] = {"id": "C6", "name": "Không có measurement mồ côi",
                   "pass": len(c6_fail) == 0, "fail_items": c6_fail,
                   "evidence": [f"đếm trong toàn bộ PLAN-BO-SUNG-v2.md: "
                                f"{len(m_items) - len(orphans)}/{len(m_items)} measurement có ≥2 lần nhắc"]}

    # ---------- C4: tiêu đề catalog khớp tiêu đề thật ----------
    c4_fail = []
    title_checked = 0

    def clean_title(s, side="file"):
        # File H1 chỉ mang chú thích "(TOÀN VĂN...)"; catalog mang thêm ghi chú riêng.
        # Chỉ strip các dạng chú thích đã biết — không strip "(...)" chung chung (N3).
        s = re.sub(r"\s*\(TOÀN VĂN[^)]*\)\s*$", "", s)
        s = re.sub(r"\.\s*$", "", s)  # dấu chấm cuối câu (vd catalog EP50–EP54 kết bằng ").")
        if side == "catalog":
            # Ghi chú catalog ở cuối — nhận diện bằng từ mở đầu ("có chỗ ghi", "kèm ",
            # "khung ", "đoạn cũ", "đầy đủ ", "tiếp theo") hoặc tham chiếu mục
            # (45.1–45.14, 47.x, NU01/SP01…). Strip TRƯỚC khi strip "/" vì ghi chú
            # có thể chứa " / " bên trong (EP45) — strip "/" trước sẽ ăn mất dấu ")".
            m = re.search(r"\s*\(([^)]*)\)\s*$", s)
            if m and (re.match(r"(có chỗ ghi|kèm |khung |đoạn cũ|đầy đủ |tiếp theo)", m.group(1))
                      or re.search(r"\d+\.\d+|\d+\.x|[A-Z]{2}\d{2}", m.group(1))):
                s = s[:m.start()].strip()
        # Catalog viết "TIÊU ĐỀ TRANG / tên ngắn" (EP29–EP32) — phần sau "/" là shorthand.
        s = re.sub(r"\s*/\s*[^/]+$", "", s)
        return s.strip()

    for n in range(1, 48):
        if n not in ep_files:
            continue
        lines = (read(ep_files[n]) or "").splitlines()
        if not lines:
            continue
        m = re.match(r"#\s*EP\d+\s*[—–-]\s*(.+?)\s*$", lines[0])
        if not m:
            continue
        file_title = clean_title(m.group(1).strip(), "file")
        cat_title = clean_title(cat_eps.get(n, {}).get("title", ""), "catalog")
        title_checked += 1
        if norm_title(file_title) != norm_title(cat_title):
            c4_fail.append(f"EP{n:02d}: catalog '{cat_title}' ≠ file '{file_title}'")
    # EP48–EP54: tiêu đề H1 trong REPLY-NEW-01 (đoạn mới)
    new_h1_checked = 0
    for n in range(48, 55):
        m = re.search(rf"^# EP{n}\s*[—–-]\s*(.+?)\s*$", new_text, re.M)
        if not m:
            continue
        new_h1_checked += 1
        file_title = clean_title(m.group(1).strip(), "file")
        cat_title = clean_title(cat_eps.get(n, {}).get("title", ""), "catalog")
        if norm_title(file_title) != norm_title(cat_title):
            c4_fail.append(f"EP{n:02d} (đoạn mới): catalog '{cat_title}' ≠ file '{file_title}'")
    sum_text = read(SUMMARY) or ""
    if "Full-Match Scenario Orchestration" in sum_text:
        c4_fail.append("BRAIN-SUMMARY.md vẫn ghi tiêu đề EP33 cũ "
                       "'Full-Match Scenario Orchestration' (tiêu đề thật: "
                       "'Player Action Execution & Animation-Independent Action State')")
    state["c4"] = {"id": "C4", "name": "Tiêu đề catalog khớp tiêu đề thật trên trang",
                   "pass": len(c4_fail) == 0, "fail_items": c4_fail,
                   "evidence": [f"đối chiếu {title_checked} tiêu đề EP01–EP47 "
                                f"(file toàn văn H1 vs catalog) + {new_h1_checked} tiêu đề "
                                f"EP48–EP54 (H1 trong REPLY-NEW-01 vs catalog)",
                                "EP01: tiêu đề H1 trong file EP01 (không phải §14 của REPLY-06)"]}

    # ---------- C5: reply-map đúng + tổng số tin ----------
    c5_fail = []
    map_ok = all(re.search(p, cat_text) for p in
                 [r"\(6\)\s*EP01", r"\(7\)\s*EP02[–-]EP18", r"\(8\)\s*EP19[–-]EP28",
                  r"\(9\)\s*EP29[–-]EP33", r"\(10\)\s*EP34[–-]EP44", r"\(11\)\s*EP45[–-]EP47"])
    if not map_ok:
        c5_fail.append("catalog không còn ghi rõ reply-map 6=EP01, 7=EP02–EP18, 8=EP19–EP28, 9=EP29–EP33, 10=EP34–EP44, 11=EP45–EP47")
    claimed_m = re.search(r"(\d+)\s*tin\s*\(", cat_text)
    claimed = int(claimed_m.group(1)) if claimed_m else None
    reply_attest = []
    for i in range(1, 7):
        if f"REPLY-{i:02d}-" in [p.name[:9] for p in reply_files.values()]:
            reply_attest.append(f"REPLY-{i:02d} (file)")
    ep02_text = read(ep_files.get(2, "")) or ""
    ep19_text = read(ep_files.get(19, "")) or ""
    ep29_text = read(ep_files.get(29, "")) or ""
    ep34_text = read(ep_files.get(34, "")) or ""
    ep47_text = read(ep_files.get(47, "")) or ""
    if "thứ bảy" in ep02_text:
        reply_attest.append("EP02 header: trả lời thứ bảy (EP02–EP18)")
    if "thứ tám" in ep19_text:
        reply_attest.append("EP19 header: trả lời thứ tám (EP19–EP28)")
    if "thứ chín" in ep29_text:
        reply_attest.append("EP29 header: trả lời thứ chín (EP29–EP33)")
    if "thứ mười" in ep34_text:
        reply_attest.append("EP34 header: trả lời thứ mười (EP34–EP44)")
    if "12:14" in ep47_text:
        reply_attest.append("EP47 header: trả lời thứ mười một sau tin 'Tiếp' 12:14 (EP45–EP47 outline)")
    verified_replies = len(reply_attest)
    mem_text = read(MEMLOG) or ""
    user11_ok = "Trả lời 11 (EP45–EP47 outline)" in mem_text and "12:14" in ep47_text
    verified_total = 22 if (verified_replies == 11 and user11_ok) else None
    if claimed is not None and verified_total is not None and claimed != verified_total:
        c5_fail.append(f"catalog ghi {claimed} tin, đã xác minh {verified_total} tin "
                       f"(11 trả lời ChatGPT + 11 tin người dùng — đếm trực quan từng "
                       f"bong bóng 2026-11-08 21:18–21:34)")
    if "16 tin" in sum_text:
        c5_fail.append("BRAIN-SUMMARY.md vẫn ghi số tin cũ '16 tin'")
    state["c5"] = {"id": "C5", "name": "Reply-map đúng (6=EP01, 7=EP02–EP18, 8=EP19–EP28, 9=EP29–EP33, 10=EP34–EP44, 11=EP45–EP47) + tổng số tin",
                   "pass": len(c5_fail) == 0, "fail_items": c5_fail,
                   "evidence": [f"catalog ghi: {claimed} tin",
                                f"đã xác minh: {verified_replies} trả lời ChatGPT "
                                f"({'; '.join(reply_attest)})",
                                f"tin người dùng: 11 (tin cuối 'Tiếp' 12:14; tin 'Tiếp' 10:53 "
                                f"ngăn EP33/EP34 — memory/2026-11-08.md phần 74 + EP47 header)",
                                f"reply-map 6/7/8/9/10/11 trong catalog: {'đúng' if map_ok else 'SAI'}",
                                "lịch sử đếm sai: text view chỉ tải ~8 cặp tin mỗi lần nên đếm "
                                "16 (8+8), rồi reply map gộp 2 trả lời thành 1 nên đếm 20; "
                                "đếm trực quan từng bong bóng 21:18–21:34 cho 22 tin"]}

    # ---------- C7: không file ĐANG LẤY DỞ quá hạn mà không có task chạy ----------
    # Trước khi fail phải kiểm tra tasks.json có task in_progress liên quan không.
    tasks_doc = json.loads(read(LW / "tasks.json"))

    def related_running_task(fname):
        for t in tasks_doc["tasks"]:
            if t["status"] != "in_progress":
                continue
            if fname in t.get("evidence", "") or "trích" in t.get("title", ""):
                return t["id"]
        return None

    c7_fail = []
    stale_list = []
    for name, p in sorted(reply_files.items()):
        st, _ = file_status(p)
        if st and "ĐANG LẤY DỞ" in st:
            age_h = (NOW - datetime.fromtimestamp(p.stat().st_mtime, TZ7)).total_seconds() / 3600
            task = related_running_task(name) if age_h > 2 else None
            stale_list.append({"file": name, "age_h": round(age_h, 1),
                               "stale": age_h > 2, "task": task})
            if age_h > 2 and not task:
                c7_fail.append(f"{name} ĐANG LẤY DỞ đã {age_h:.1f}h mà không có task chạy")
    for n, p in sorted(ep_files.items()):
        st, _ = file_status(p)
        if st and "ĐANG LẤY DỞ" in st:
            age_h = (NOW - datetime.fromtimestamp(p.stat().st_mtime, TZ7)).total_seconds() / 3600
            task = related_running_task(p.name) if age_h > 2 else None
            stale_list.append({"file": p.name, "age_h": round(age_h, 1),
                               "stale": age_h > 2, "task": task})
            if age_h > 2 and not task:
                c7_fail.append(f"{p.name} ĐANG LẤY DỞ đã {age_h:.1f}h mà không có task chạy")
    state["c7"] = {"id": "C7", "name": "Không file toàn văn ĐANG LẤY DỞ quá hạn mà không có task chạy",
                   "pass": len(c7_fail) == 0, "fail_items": c7_fail,
                   "evidence": [f"file ĐANG LẤY DỞ: "
                                + (", ".join(f"{s['file']} ({s['age_h']}h"
                                             + (f", task {s['task']} đang chạy" if s.get("task") else "")
                                             + ")" for s in stale_list) if stale_list else "không có"),
                                "ngưỡng quá hạn: 2h (ước lượng nội bộ — 1 lần trích EP ~10–20 phút "
                                "× vài lần thử lại; PROVISIONAL, chưa phải luật nhà)"]}

    # ---------- MAPPING ----------
    map_text = read(MAPPING) or ""
    verdicts = {}
    for m in re.finditer(r"^###\s*(B\d+)\b", map_text, re.M):
        seg = map_text[m.start():m.start() + 400]
        vm = re.search(r"\b(KEEP|REFACTOR|REPLACE|MISSING|BLANK)\b", seg)
        if vm:
            verdicts[m.group(1)] = vm.group(1)
    counts = {v: sum(1 for x in verdicts.values() if x == v)
              for v in ("KEEP", "REFACTOR", "REPLACE", "MISSING", "BLANK")}
    state["mapping"] = {"verdicts": verdicts, "counts": counts, "total": len(verdicts),
                        "missing": sorted((b for b, v in verdicts.items() if v == "MISSING"),
                                          key=lambda b: int(b[1:])),
                        "evidence": "cycles/cycle-blueprint-map-2026-11-08/MAPPING.md"}

    # ---------- Gates + reward ----------
    gates_doc = json.loads(read(LW / "gates.json"))

    def gate_error(g, v):
        f = g["formula"]
        t = f["type"]
        if t == "le":
            return max(0.0, v - f["target"]) / f["scale"]
        if t == "ge":
            return max(0.0, f["target"] - v) / f["scale"]
        if t == "band":
            if f["lo"] <= v <= f["hi"]:
                return 0.0
            return min(abs(v - f["lo"]), abs(v - f["hi"])) / f["scale"]
        if t == "band_center":
            return max(0.0, abs(v - f["center"]) - f["tol"]) / f["tol"]
        return None

    gate_map = {g["id"]: g for g in gates_doc["gates"]}
    history = []
    for h in gates_doc["history"]:
        errs = {}
        for gid, v in h["values"].items():
            g = gate_map.get(gid)
            if g and g["hard"]:
                errs[gid] = gate_error(g, v)
        measured = len(errs)
        comp = sum(errs.values()) / measured if measured else None
        passes = sum(1 for e in errs.values() if e == 0.0)
        history.append({**h, "composite": round(comp, 3) if comp is not None else None,
                        "gates_measured": measured, "hard_pass": passes,
                        "hard_fail": measured - passes, "errors": errs})
    rewards = []
    for a, b in zip(history, history[1:]):
        rewards.append({"from": a["round"], "to": b["round"],
                        "delta_composite": round(a["composite"] - b["composite"], 3),
                        "delta_hard_pass": b["hard_pass"] - a["hard_pass"]})
    engine_md5 = {f: md5(ROOT / f) for f in gates_doc["current"]["engine_files"]}
    state["gates"] = {"definitions": gates_doc["gates"],
                      "history": history, "rewards": rewards,
                      "real_targets": gates_doc["real_targets"],
                      "current_round": gates_doc["current"]["round"],
                      "current_note": gates_doc["current"]["note"],
                      "rs_note": ("RS L5b dùng số DIAG 18 (script đo 20, lệch ±2 ở biên — "
                                  "IMPLEMENT-L5c.md:182-183); nếu dùng 20 thì composite L5b "
                                  "1,072→~1,097, reward L5b→L5c +0,508→~+0,533."),
                      "engine_md5": engine_md5}

    # ---------- Policy + steps + tasks (chỉ đọc; tasks đã load ở C7) ----------
    state["policy"] = json.loads(read(LW / "policy.json"))
    state["steps"] = json.loads(read(LW / "steps.json"))
    state["tasks"] = tasks_doc

    # ---------- Verdict tổng ----------
    conds = [state[k] for k in ("c1", "c2", "c3", "c4", "c5", "c6", "c7")]
    state["conditions"] = conds
    state["verdict"] = "THÔNG" if all(c["pass"] for c in conds) else "CHƯA THÔNG"
    state["verdict_reason"] = ("mọi condition đều pass" if state["verdict"] == "THÔNG"
                               else "còn condition chưa pass: "
                               + ", ".join(c["id"] for c in conds if not c["pass"]))

    # ---------- Ghi output ----------
    (LW / "state.json").write_text(json.dumps(state, ensure_ascii=False, indent=2),
                                   encoding="utf-8")
    (LW / "report.md").write_text(build_report(state), encoding="utf-8")
    DASH.write_text(build_dashboard(state), encoding="utf-8")
    print(f"verdict: {state['verdict']} ({state['verdict_reason']})")
    print(f"state.json + report.md + dashboard: {DASH}")
    print("conditions: " + ", ".join(
        f"{c['id']}={'PASS' if c['pass'] else 'FAIL'}" for c in conds))
    print("composite: " + ", ".join(
        f"{h['round']}={h['composite']} ({h['hard_pass']}/{h['gates_measured']} pass)"
        for h in history))
    return 0


if __name__ == "__main__":
    sys.exit(main())

