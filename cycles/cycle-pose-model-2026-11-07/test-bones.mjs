import { GLTFLoader } from '/tmp/glbtest/GLTFLoader.js';
import { readFileSync } from 'node:fs';
const buf = readFileSync('/home/hatch/workspace/SoccerAnalystAI/viewer-3d/models/player.glb');
new GLTFLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '',
  (g) => {
    const bones = [];
    g.scene.traverse((o) => { if (o.isBone) bones.push(o.name); });
    console.log('bones:', bones.length, 'sample:', bones.slice(0, 5));
    console.log('has mixamorig5:Hips:', bones.includes('mixamorig5:Hips'));
    console.log('has Hips:', bones.includes('Hips'));
    const byName = g.scene.getObjectByName('mixamorig5:Hips');
    console.log('getObjectByName mixamorig5:Hips:', !!byName);
  },
  (e) => { console.error('FAIL', e && e.message); });
