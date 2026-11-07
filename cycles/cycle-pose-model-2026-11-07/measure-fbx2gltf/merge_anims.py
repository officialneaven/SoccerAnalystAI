#!/usr/bin/env python3
"""MEASUREMENT ONLY (cycle-pose-model survey, not a shipping build step):
merge the 6 converted FBX->GLB clips into ONE animation-only GLB that
shares a single skeleton, and report its real byte size.

Method: for each converted GLB, copy only its animation samplers' raw
accessor bytes into one output buffer; remap channel target nodes by NAME
(all 6 files share the same Mixamo node list — verified, abort otherwise).
Nodes are copied from the first file with 'mesh' refs removed; meshes,
materials, images, textures, skins are dropped. Output: anims-only.glb.
"""
import json, struct, sys
from pathlib import Path

SRC = Path('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-pose-model-2026-11-07/measure-fbx2gltf')
FILES = ['Soccer Pass', 'RUN IN PLACE', 'Idle', 'Dribble', 'Soccer Tackle', 'Soccer Header']

def load_glb(p):
    d = open(p, 'rb').read()
    assert d[:4] == b'glTF'
    clen, ctype = struct.unpack('<II', d[12:20])
    assert ctype == 0x4E4F534A
    j = json.loads(d[20:20+clen])
    off = 20 + clen
    blen, btype = struct.unpack('<II', d[off:off+8])
    assert btype == 0x004E4942
    return j, d[off+8:off+8+blen]

def acc_bytes(j, bv, ai):
    """Raw bytes of accessor ai from its bufferView."""
    a = j['accessors'][ai]
    b = j['bufferViews'][a['bufferView']]
    start = b.get('byteOffset', 0) + a.get('byteOffset', 0)
    CS = {5120:1, 5121:1, 5122:2, 5123:2, 5125:4, 5126:4}
    NC = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    n = a['count'] * CS[a['componentType']] * NC[a['type']]
    return bv[start:start+n], a

def main():
    parsed = [load_glb(SRC / (f + '.glb')) for f in FILES]
    # 1. Verify identical node-name lists across all 6 files.
    base_names = [n.get('name') for n in parsed[0][0]['nodes']]
    for (j, _), f in zip(parsed, FILES):
        names = [n.get('name') for n in j['nodes']]
        assert names == base_names, f'node list differs in {f}'
    print('node lists identical across 6 files:', len(base_names), 'nodes')
    name_to_idx = {n: i for i, n in enumerate(base_names)}

    # 2. Output nodes: same hierarchy, no mesh refs.
    out_nodes = []
    for n in parsed[0][0]['nodes']:
        c = {k: v for k, v in n.items() if k != 'mesh'}
        out_nodes.append(c)

    out_buf = bytearray()
    out_bvs, out_accs, out_anims = [], [], []
    for (j, bv), fname in zip(parsed, FILES):
        anim = j['animations'][0]
        acc_map = {}
        for s in anim['samplers']:
            for key in ('input', 'output'):
                ai = s[key]
                if ai in acc_map:
                    continue
                raw, a = acc_bytes(j, bv, ai)
                off = len(out_buf)
                # 4-byte align
                pad = (-len(out_buf)) % 4
                out_buf += b'\x00' * pad
                off = len(out_buf)
                out_buf += raw
                nbv = len(out_bvs)
                out_bvs.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)})
                na = dict(a)
                na['bufferView'] = nbv
                na.pop('byteOffset', None)
                out_accs.append(na)
                acc_map[ai] = len(out_accs) - 1
        samplers = [{'input': acc_map[s['input']], 'output': acc_map[s['output']],
                     'interpolation': s.get('interpolation', 'LINEAR')} for s in anim['samplers']]
        channels = []
        for c in anim['channels']:
            src_node = j['nodes'][c['target']['node']].get('name')
            # sampler indices are positional within the animation and we
            # preserved sampler order, so c['sampler'] carries over as-is.
            channels.append({'sampler': c['sampler'],
                'target': {'node': name_to_idx[src_node], 'path': c['target']['path']}})
        out_anims.append({'name': fname, 'samplers': samplers, 'channels': channels})
        print(f'  {fname}: {len(anim["channels"])} channels, {len(samplers)} samplers -> acc {len(acc_map)}')

    out_j = {
        'asset': {'generator': 'pose-survey-merge', 'version': '2.0'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': out_nodes,
        'animations': out_anims,
        'accessors': out_accs,
        'bufferViews': out_bvs,
        'buffers': [{'byteLength': len(out_buf)}],
    }
    js = json.dumps(out_j, separators=(',', ':')).encode()
    js += b' ' * ((-len(js)) % 4)
    pad = (-len(out_buf)) % 4
    out_buf += b'\x00' * pad
    total = 12 + 8 + len(js) + 8 + len(out_buf)
    blob = struct.pack('<III', 0x46546C67, 2, total)
    blob += struct.pack('<II', len(js), 0x4E4F534A) + js
    blob += struct.pack('<II', len(out_buf), 0x004E4942) + bytes(out_buf)
    out_path = SRC / 'anims-only-6clips.glb'
    out_path.write_bytes(blob)
    print('WROTE', out_path, len(blob), 'bytes')
    print('  jsonChunk:', len(js), 'binChunk:', len(out_buf))
    print('  animations:', len(out_anims), 'accessors:', len(out_accs),
          'bufferViews:', len(out_bvs), 'nodes:', len(out_nodes))

if __name__ == '__main__':
    main()
