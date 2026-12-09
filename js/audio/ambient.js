// Sound style 1 (Ambient): soft noise whoosh that follows your speed
import { state } from '../state.js';
import { getCtx, getMaster } from './engine.js';

let src = null, bp = null, ng = null;

export function startAmbient() {
  const AC = getCtx(), master = getMaster();
  if (!AC || src) return;
  const buf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
  bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 360; bp.Q.value = .38;
  ng = AC.createGain(); ng.gain.value = 0;
  src.connect(bp); bp.connect(ng); ng.connect(master);
  src.start();
}

export function stopAmbient() {
  const AC = getCtx();
  if (!src) return;
  const s = src, b = bp, g = ng;
  src = bp = ng = null;
  g.gain.setTargetAtTime(0, AC.currentTime, .05);
  setTimeout(() => { try { s.stop(); } catch (e) {} s.disconnect(); b.disconnect(); g.disconnect(); }, 300);
}

// call every frame while style = ambient
export function updateAmbient(dt) {
  const AC = getCtx();
  if (!AC || !ng || !state.soundOn) return;
  if (state.holding) {
    state.burst = 0;
    ng.gain.setTargetAtTime(0, AC.currentTime, .04);
  } else {
    const spv = Math.min(1, Math.abs(state.vel) / 10); state.burst *= Math.pow(.22, dt);
    ng.gain.setTargetAtTime(Math.min(.13, spv * .11 + state.burst * .12), AC.currentTime, .14);
    bp.frequency.setTargetAtTime(220 + spv * 520 + state.burst * 220, AC.currentTime, .18);
  }
}
