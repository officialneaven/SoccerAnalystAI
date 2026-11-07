#!/usr/bin/env node
// Load anims-only-2clips.glb with the viewer's own three + GLTFLoader in
// Node (via loader.parse, no fetch), to reproduce the preload failure
// with a stack trace.
import * as THREE from '/home/hatch/workspace/SoccerAnalystAI/viewer-3d/libs/three.module.js';
import { GLTFLoader } from '/tmp/glbtest/GLTFLoader.js';
import { readFileSync } from 'node:fs';

const buf = readFileSync('/home/hatch/workspace/SoccerAnalystAI/cycles/cycle-pose-model-2026-11-07/anims-only-2clips.glb');
const loader = new GLTFLoader();
loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '',
  (g) => {
    console.log('LOADED OK. animations:', g.animations.map((a) => `${a.name} (${a.tracks.length} tracks, dur ${a.duration.toFixed(2)}s)`));
    for (const a of g.animations) {
      console.log(' ', a.name, 'track names sample:', a.tracks.slice(0, 3).map((t) => t.name));
    }
  },
  (e) => {
    console.error('LOAD FAILED:', e && e.message);
    console.error(e && e.stack);
  });
