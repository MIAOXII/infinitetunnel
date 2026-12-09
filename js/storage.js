import { STORAGE_KEYS, SOUND_MODES } from './config.js';
import { state } from './state.js';

export function read(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
export function write(key, val) {
  try { localStorage.setItem(key, val); } catch (e) {}
}

export function loadSettings() {
  const v = parseFloat(read(STORAGE_KEYS.speed));
  if (v >= .3 && v <= 3) state.spd = v;

  try {
    const s = JSON.parse(read(STORAGE_KEYS.unlocked) || '[]');
    s.forEach(i => { if (i >= 0 && i < 6) state.unlocked.add(i); });
  } catch (e) {}

  const m = read(STORAGE_KEYS.soundMode);
  if (m && SOUND_MODES[m]) state.soundMode = m;
}

export function saveUnlocked() {
  write(STORAGE_KEYS.unlocked, JSON.stringify([...state.unlocked]));
}
