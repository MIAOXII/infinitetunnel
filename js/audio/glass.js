// Sound style 2 (Glass): magical glass-like notes while dragging across arch layers
import { DIMENSIONS as D } from '../config.js';
import { mod } from '../utils.js';
import { state } from '../state.js';
import { getCtx, getMaster } from './engine.js';

let lastLayerSound = 0;

export function playLayerSound() {
  const AC = getCtx(), master = getMaster();
  if (!AC || !state.soundOn || state.soundMode !== 'glass' || !state.layerDragging) return;

  const now = AC.currentTime;
  if (now - lastLayerSound < 0.095) return;
  lastLayerSound = now;

  const pent = [0, 2, 4, 7, 9, 12, 14, 16];
  const note = pent[Math.floor(Math.random() * pent.length)];
  const base = D[mod(state.cur, 6)].s[0];
  const freq = base * 3 * Math.pow(2, note / 12);
  const variation = 0.92 + Math.random() * 0.16;

  const osc = AC.createOscillator();
  const gain = AC.createGain();
  const filter = AC.createBiquadFilter();

  osc.type = Math.random() > 0.5 ? 'sine' : 'triangle';
  osc.frequency.setValueAtTime(freq * variation, now);
  osc.frequency.exponentialRampToValueAtTime(freq * variation * 1.35, now + 0.12);

  filter.type = 'lowpass';
  filter.frequency.value = 1800 + Math.random() * 1800;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.10 + Math.random() * 0.035, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(filter); filter.connect(gain); gain.connect(master);
  osc.start(now); osc.stop(now + 0.4);
  osc.onended = () => { osc.disconnect(); filter.disconnect(); gain.disconnect(); };
}
