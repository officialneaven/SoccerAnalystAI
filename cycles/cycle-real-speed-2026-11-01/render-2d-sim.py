#!/usr/bin/env python3
"""2D top-down video from a SIM timeline JSON (viewer-3d shape).
Adapted from soccertrack-data/render-2d-fallback.py for sim data:
pitch 110 x 68.95 m, teams MU/ARS, ball always present with height y,
score computed live from goal events inside the window only.
HONEST labels: SIMULATION, display jerseys 1-11 (not real shirts),
motion linearly interpolated between 1s snapshots (exporter v1)."""
import json, os
from PIL import Image, ImageDraw, ImageFont

SRC = '/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/mu-ars-sim-seed42-3162.1-3222.1.json'
OUT = '/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-real-speed-2026-11-01/frames-sim-video'
os.makedirs(OUT, exist_ok=True)

FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def font(sz, bold=True):
    return ImageFont.truetype(FB if bold else FR, sz)

W, H = 1280, 720
TOP, BOT = 78, 662
PLEN, PWID = 110.0, 68.95
SCALE = min((W - 120) / PLEN, (BOT - TOP) / PWID)
PW, PH = PLEN * SCALE, PWID * SCALE
OX = (W - PW) / 2
OY = TOP + (BOT - TOP - PH) / 2

def mx(x):
    return min(max(OX + (x + 55) * SCALE, OX), OX + PW)
def my(z):
    return min(max(OY + (PWID / 2 - z) * SCALE, OY), OY + PH)

d = json.load(open(SRC))
players_meta = {p['id']: p for p in d['players']}
events = sorted(d['events'], key=lambda e: e['t'])
goals = [e for e in events if e['action'] == 'goal']
WIN_START = 3162.1

def mmss(s):
    return f"{int(s // 60)}:{int(s % 60):02d}"

def score_at(t):
    mh = sum(1 for g in goals if g['t'] <= t + 1e-6 and (g['player'] or '').startswith('MU_'))
    ma = sum(1 for g in goals if g['t'] <= t + 1e-6 and (g['player'] or '').startswith('ARS_'))
    return mh, ma

def latest_event(t):
    ev = None
    for e in events:
        if e['t'] <= t + 1e-6:
            ev = e
        else:
            break
    return ev

for fi, f in enumerate(d['frames']):
    im = Image.new('RGB', (W, H), (16, 26, 18))
    dr = ImageDraw.Draw(im)
    for i in range(14):
        x0 = OX + i * PW / 14
        if i % 2 == 0:
            dr.rectangle([x0, OY, x0 + PW / 14, OY + PH], fill=(46, 125, 50))
    dr.rectangle([OX, OY, OX + PW, OY + PH], outline='white', width=3)
    dr.line([OX + PW / 2, OY, OX + PW / 2, OY + PH], fill='white', width=2)
    r = 9.15 * SCALE
    dr.ellipse([OX + PW / 2 - r, OY + PH / 2 - r, OX + PW / 2 + r, OY + PH / 2 + r], outline='white', width=2)
    for sgn in (-1, 1):
        bx = OX if sgn < 0 else OX + PW
        dr.rectangle([min(bx, bx + sgn * 16.5 * SCALE), OY + PH / 2 - 20.16 * SCALE,
                      max(bx, bx + sgn * 16.5 * SCALE), OY + PH / 2 + 20.16 * SCALE], outline='white', width=2)
        dr.rectangle([min(bx, bx + sgn * 5.5 * SCALE), OY + PH / 2 - 9.16 * SCALE,
                      max(bx, bx + sgn * 5.5 * SCALE), OY + PH / 2 + 9.16 * SCALE], outline='white', width=2)
        sx = bx + sgn * 11 * SCALE
        dr.ellipse([sx - 3, OY + PH / 2 - 3, sx + 3, OY + PH / 2 + 3], fill='white')
    for fp in f['players']:
        meta = players_meta.get(fp['id'], {})
        team = fp.get('team') or meta.get('team') or ''
        col = (204, 0, 0) if team == 'MU' else (30, 60, 140)
        x, y = mx(fp['x']), my(fp['z'])
        is_gk = str(fp.get('role', meta.get('role', ''))).lower() == 'goalkeeper'
        r = 17 if is_gk else 14
        if is_gk:
            dr.ellipse([x - r - 3, y - r - 3, x + r + 3, y + r + 3], outline='white', width=3)
        dr.ellipse([x - r, y - r, x + r, y + r], fill=col, outline='white', width=1)
        num = str(meta.get('jersey') or '')
        if num:
            fb = font(13)
            bb = dr.textbbox((0, 0), num, font=fb)
            dr.text((x - (bb[2] - bb[0]) / 2, y - (bb[3] - bb[1]) / 2 - 1), num, fill=(255, 255, 255), font=fb)
    ball = f.get('ball')
    if ball is not None:
        x, y = mx(ball['x']), my(ball['z'])
        by = ball.get('y', 0.11) or 0.11
        if by > 1.5:
            dr.ellipse([x - 24, y - 24, x + 24, y + 24], outline=(255, 209, 102), width=2)
        dr.ellipse([x - 14, y - 14, x + 14, y + 14], outline=(255, 255, 255), width=2)
        dr.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
    mh, ma = score_at(f['t'])
    dr.text((24, 14), 'MÔ PHỎNG — KHÔNG PHẢI TRẬN THẬT', fill=(255, 209, 102), font=font(24))
    dr.text((24, 46), f"MU {mh}-{ma} ARS  |  t = {f['t']:.1f}s / 60s  |  phút trận {mmss(WIN_START + f['t'])}",
            fill=(255, 255, 255), font=font(20))
    dr.text((700, 14), 'engine D1 tốc độ thật, seed 42', fill=(168, 216, 255), font=font(16, bold=False))
    dr.text((700, 46), 'phút 52:42–53:42 (cả trận: MU 3-2 Arsenal)', fill=(168, 216, 255), font=font(16, bold=False))
    recent_goal = [g for g in goals if 0 <= f['t'] - g['t'] <= 3.0]
    if recent_goal:
        g = recent_goal[-1]
        dr.text((24, BOT + 8), f"BÀN THẮNG! {g['player']} — MU {mh}-{ma} ARS",
                fill=(255, 209, 102), font=font(20))
    else:
        ev = latest_event(f['t'])
        evtxt = f"Sự kiện {ev['t']:.1f}s: {ev.get('note','')} ({ev['player']} - {ev['action']})" if ev else 'Sự kiện: -'
        dr.text((24, BOT + 8), evtxt, fill=(168, 216, 255), font=font(18))
    dr.text((24, BOT + 34), 'Chấm = cầu thủ (số áo hiển thị 1–11 theo đội hình, không phải số áo thật) | Bóng cao >1.5m có quầng vàng | Chuyển động nội suy giữa snapshot 1s',
            fill=(168, 216, 255), font=font(15, bold=False))
    im.save(f'{OUT}/frame-{fi:03d}.png')
print('rendered', len(d['frames']), 'frames to', OUT)
