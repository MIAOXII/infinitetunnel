// Sounds shared by BOTH sound styles: hold-rush and click chime
import { DIMENSIONS as D } from '../config.js';
import { mod } from '../utils.js';
import { state } from '../state.js';
import { getCtx, getMaster } from './engine.js';

let rushSource = null;

export function startRush() {
  const AC = getCtx(), master = getMaster();
  if (!AC || !state.soundOn || rushSource) return;

  const length = AC.sampleRate * 2;
  const buffer = AC.createBuffer(1, length, AC.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

  const source = AC.createBufferSource();
  source.buffer = buffer; source.loop = true;

  const high = AC.createBiquadFilter();
  high.type = 'highpass'; high.frequency.value = 90;

  const filter = AC.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 1100; filter.Q.value = 0.7;

  const gain = AC.createGain();
  const t = AC.currentTime;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.42, t + 0.22);

  source.connect(high); high.connect(filter); filter.connect(gain); gain.connect(master);
  source.start();
  rushSource = source;
}

export function stopRush() {
  if (!getCtx() || !rushSource) return;
  const source = rushSource;
  rushSource = null;
  source.stop();
  source.disconnect();
}

export function chime() {
  const AC = getCtx(), master = getMaster();
  if (!AC || !state.soundOn) return;
  const di = mod(state.cur, 6), pent = [0, 2, 4, 7, 9], n = pent[Math.floor(Math.random() * 5)] + 12 * Math.floor(Math.random() * 2);
  const f = D[di].s[0] * 4 * Math.pow(2, n / 12), t = AC.currentTime;
  const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.7);
}
