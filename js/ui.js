import { DIMENSIONS as D, RPD, SPEED, STORAGE_KEYS, SOUND_MODES } from './config.js';
import { $, mod } from './utils.js';
import { state } from './state.js';
import { write, saveUnlocked } from './storage.js';
import { setupAudio, applySoundMode, setMasterLevel, startRush, stopRush } from './audio/index.js';

const dots = $('#dots');
let titleTimer;

export function hud() {
  const di = mod(state.cur, 6);
  [...dots.children].forEach((b, i) => {
    b.disabled = !state.unlocked.has(i);
    b.className = (i === di ? 'cur' : state.unlocked.has(i) ? 'on' : '');
  });
  document.documentElement.style.setProperty('--acc', D[di].acc);
}

export function setDim(g) {
  const first = state.cur === -1;
  state.cur = g; const di = mod(g, 6);
  if (!state.unlocked.has(di)) { state.unlocked.add(di); saveUnlocked(); }
  hud();
  if (first && !state.introDone) return;
  $('#th').textContent = D[di].n; $('#tp').textContent = D[di].t;
  const ti = $('#title'); ti.classList.add('show'); clearTimeout(titleTimer);
  titleTimer = setTimeout(() => ti.classList.remove('show'), 3400);
  state.burst = 1; try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
}

const sp = $('#spd'), spw = $('#spdw');
export function setSpd(v) {
  state.spd = Math.max(SPEED.min, Math.min(SPEED.max, Math.round(v * 10) / 10));
  sp.value = state.spd;
  write(STORAGE_KEYS.speed, state.spd);
}

function renderModeButton() {
  const b = $('#mode');
  b.title = 'Sound style: ' + SOUND_MODES[state.soundMode] + ' (click to switch)';
  b.setAttribute('aria-pressed', state.soundMode === 'glass');
}

export function setupUI() {
  // dimension dots
  D.forEach((d, i) => {
    const b = document.createElement('button'); b.setAttribute('aria-label', d.n); b.title = d.n;
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (!state.unlocked.has(i)) return;
      const g = Math.floor(state.z / RPD);
      state.zT = (g - mod(g, 6) + i) * RPD + 1;
    });
    dots.appendChild(b);
  });

  // enter portal
  $('#go').addEventListener('click', () => {
    state.introDone = true; setupAudio();
    $('#intro').classList.add('gone');
    setTimeout(() => { const g = Math.floor(state.z / RPD); state.cur = -2; setDim(g); }, 400);
  });

  // sound on / off
  $('#snd').addEventListener('click', e => {
    state.soundOn = !state.soundOn;
    e.currentTarget.setAttribute('aria-pressed', state.soundOn);
    e.currentTarget.textContent = state.soundOn ? 'Sound on' : 'Sound off';
    setMasterLevel(state.soundOn);
    if (!state.soundOn && state.holding) stopRush();
    else if (state.soundOn && state.holding) startRush();
  });

  // NEW: sound style button (Ambient <-> Glass)
  $('#mode').addEventListener('click', () => {
    applySoundMode(state.soundMode === 'ambient' ? 'glass' : 'ambient');
    renderModeButton();
  });
  renderModeButton();

  // drift + speed
  sp.value = state.spd;
  sp.addEventListener('input', () => setSpd(parseFloat(sp.value)));
  $('#drift').addEventListener('click', e => {
    state.drift = !state.drift; spw.hidden = !state.drift;
    e.currentTarget.setAttribute('aria-pressed', state.drift);
    e.currentTarget.textContent = state.drift ? 'Drift on' : 'Drift off';
  });
}
