#!/usr/bin/env python3
"""2D top-down fallback video from the real SoccerTrack timeline JSON.
Same data, same 15.4 s, 10 fps. Ball = null frames draw NO ball dot
(honest null handling, same rule as the 3D demo)."""
import json, os
from PIL import Image, ImageDraw, ImageFont

SRC = '/home/hatch/workspace/SoccerAnalystAI/viewer-3d/timelines/soccertrack-117093-real-cross-header-shot.json'
OUT = '/tmp/demo2d'
os.makedirs(OUT, exist_ok=True)

FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def font(sz, bold=True):
    return ImageFont.truetype(FB if bold else FR, sz)

W, H = 1280, 720
TOP, BOT = 78, 662
SCALE = min((W - 120) / 105.0, (BOT - TOP) / 68.0)
PW, PH = 105 * SCALE, 68 * SCALE
OX = (W - PW) / 2
OY = TOP + (BOT - TOP - PH) / 2

def mx(x):  # GSR x (-52.5..52.5) -> px, clamped to pitch edge (tracking can sit slightly off-pitch)
    return min(max(OX + (x + 52.5) * SCALE, OX), OX + PW)
def my(z):  # GSR y (-34..34) -> px, +y up-screen, clamped to pitch edge
    return min(max(OY + (34 - z) * SCALE, OY), OY + PH)

d = json.load(open(SRC))
players_meta = {p['id']: p for p in d['players']}
events = sorted(d['events'], key=lambda e: e['t'])
PHASE_VN = {'build_up': 'Triển khai bóng (build-up)', 'final_third': '1/3 cuối sân (final-third)',
            'progression': 'Tiến lên (progression)'}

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
    # grass stripes
    for i in range(14):
        x0 = OX + i * PW / 14
        if i % 2 == 0:
            dr.rectangle([x0, OY, x0 + PW / 14, OY + PH], fill=(46, 125, 50))
    # pitch lines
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
    # ball first (under players? no: ball on top, drawn after players below) — draw players first
    for fp in f['players']:
        meta = players_meta.get(fp['id'], {})
        team = fp.get('team') or meta.get('team') or fp['id'].split('_')[0]
        col = (26, 79, 208) if team == 'LEFT' else (255, 140, 0)
        txt = (255, 255, 255) if team == 'LEFT' else (0, 0, 0)
        x, y = mx(fp['x']), my(fp['z'])
        r = 17 if meta.get('role') == 'goalkeeper' else 14
        if meta.get('role') == 'goalkeeper':
            dr.ellipse([x - r - 3, y - r - 3, x + r + 3, y + r + 3], outline='white', width=3)
        dr.ellipse([x - r, y - r, x + r, y + r], fill=col, outline='white', width=1)
        num = str(meta.get('jersey') or '')
        if num:
            fb = font(13)
            bb = dr.textbbox((0, 0), num, font=fb)
            dr.text((x - (bb[2] - bb[0]) / 2, y - (bb[3] - bb[1]) / 2 - 1), num, fill=txt, font=fb)
    ball = f.get('ball')
    ball_known = bool(f.get('ball_known')) and ball is not None
    if ball_known:
        x, y = mx(ball['x']), my(ball['z'])
        dr.ellipse([x - 14, y - 14, x + 14, y + 14], outline=(255, 255, 255), width=2)
        dr.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
    # HUD top
    dr.text((24, 14), f"t = {f['t']:.1f}s / 15.4s", fill=(255, 255, 255), font=font(24))
    ph = PHASE_VN.get(f['phase'], f['phase'])
    dr.text((330, 14), 'phase: ' + ph, fill=(255, 209, 102), font=font(22))
    dr.text((24, 46), 'REAL TRACKING  |  SoccerTrack-v2 match 117093, half 1 (GSR frames 1589-1975)', fill=(168, 216, 255), font=font(16, bold=False))
    ev = latest_event(f['t'])
    evtxt = f"Sự kiện {ev['t']:.1f}s: {ev.get('note','')} ({ev['player']} - {ev['action']})" if ev else 'Sự kiện: -'
    dr.text((24, BOT + 8), evtxt, fill=(168, 216, 255), font=font(18))
    if not ball_known:
        dr.text((24, BOT + 34), 'Bóng: không có vị trí tin cậy - ẩn bóng thay vì vẽ bóng giả (ball status 0)', fill=(255, 154, 154), font=font(17))
    else:
        dr.text((24, BOT + 34), 'Bóng: vị trí thật từ ball npz', fill=(125, 255, 154), font=font(17))
    im.save(f'{OUT}/frame-{fi:03d}.png')
print('rendered', len(d['frames']), 'frames to', OUT)
