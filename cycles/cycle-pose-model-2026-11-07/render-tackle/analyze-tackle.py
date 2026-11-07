"""Đo track RIG (root-motion) + số node target + bytes animation (dedup) của GLB convert.
Chạy: python3 analyze-tackle.py <file.glb> [file2.glb ...]
Phương pháp bytes animation: dedup = cộng bytes accessor DUY NHẤT được sampler dùng
(input time + output), khớp file gộp anims-only (QC F-N1).
Góc xoay RIG: góc của quaternion so với identity = 2*acos(|w|) (độ).
"""
import json, struct, sys, math

def parse_glb(path):
    with open(path, 'rb') as f:
        data = f.read()
    assert data[:4] == b'glTF'
    ln, = struct.unpack('<I', data[12:16])
    js = json.loads(data[20:20+ln])
    off = 20+ln
    bln, = struct.unpack('<I', data[off+4:off+8])
    binchunk = data[off+8:off+8+bln]
    return js, binchunk

def acc_bytes(js, binchunk, idx):
    a = js['accessors'][idx]
    bv = js['bufferViews'][a['bufferView']]
    ncomp = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    nbyte = {5126:4,5123:2,5125:4,5121:1}[a['componentType']]
    start = bv.get('byteOffset',0) + a.get('byteOffset',0)
    return a['count']*ncomp*nbyte, start

def read_acc(js, binchunk, idx):
    a = js['accessors'][idx]
    ncomp = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    ct = a['componentType']
    fmt = {5126:'f',5123:'H',5125:'I',5121:'B'}[ct]
    size = struct.calcsize(fmt)
    _, start = acc_bytes(js, binchunk, idx)
    vals = struct.unpack_from('<%d%s' % (a['count']*ncomp, fmt), binchunk, start)
    return [tuple(vals[i*ncomp:(i+1)*ncomp]) for i in range(a['count'])]

def quat_angle_deg(q):
    w = max(-1.0, min(1.0, abs(q[3])))
    return 2*math.degrees(math.acos(w))

for path in sys.argv[1:]:
    js, bc = parse_glb(path)
    print('='*70)
    print(path)
    nodes = js.get('nodes', [])
    print('nodes:', len(nodes))
    for ai, anim in enumerate(js.get('animations', [])):
        targets = set()
        used_acc = set()
        for ch in anim['channels']:
            targets.add(ch['target']['node'])
            s = anim['samplers'][ch['sampler']]
            used_acc.add(s['input']); used_acc.add(s['output'])
        total = sum(acc_bytes(js, bc, i)[0] for i in used_acc)
        print(f"anim {ai} '{anim.get('name')}': target nodes={len(targets)}, "
              f"channels={len(anim['channels'])}, anim bytes dedup={total}")
        # RIG track
        rig_nodes = [i for i,n in enumerate(nodes) if n.get('name') == 'RIG']
        if rig_nodes:
            rn = rig_nodes[0]
            for ch in anim['channels']:
                if ch['target']['node'] != rn:
                    continue
                s = anim['samplers'][ch['sampler']]
                times = read_acc(js, bc, s['input'])
                vals = read_acc(js, bc, s['output'])
                p = ch['target']['path']
                if p == 'translation':
                    ys = [v[1] for v in vals]; zs = [v[2] for v in vals]
                    print(f"  RIG translation: t {times[0][0]:.2f}..{times[-1][0]:.2f}s "
                          f"Y min {min(ys):.2f} max {max(ys):.2f} | Y@keys: "
                          + ', '.join(f"{t[0]:.2f}s:{v[1]:.2f}" for t,v in zip(times,vals) if t[0] in (0.0,) or abs(t[0]-round(t[0],2))<1e-9 and round(t[0],2) in (0.5,0.58,0.75,1.0,1.5,2.0,3.0,4.0,4.5))
                          + f" | Z {min(zs):.2f}..{max(zs):.2f}")
                    print(f"    Y keys (all): " + ', '.join(f"{t[0]:.2f}:{v[1]:.2f}" for t,v in list(zip(times,vals))[::max(1,len(times)//24)]))
                elif p == 'rotation':
                    angs = [quat_angle_deg(v) for v in vals]
                    print(f"  RIG rotation: angle max {max(angs):.1f} deg "
                          f"(t={times[angs.index(max(angs))][0]:.2f}s), "
                          f"start {angs[0]:.1f}, end {angs[-1]:.1f}")
        else:
            print('  (không có node RIG)')
