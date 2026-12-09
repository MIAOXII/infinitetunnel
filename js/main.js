import { RPD } from './config.js';
import { $ } from './utils.js';
import { state } from './state.js';
import { loadSettings } from './storage.js';
import { createRenderer } from './renderer.js';
import { setupUI, setDim, hud } from './ui.js';
import { setupInput } from './input.js';
import { updateAmbient } from './audio/index.js';

loadSettings();

const cv = $('#c');
const renderer = createRenderer(cv);
renderer.resize();
addEventListener('resize', renderer.resize);

setupUI();
setupInput(cv, renderer);

function frame(ts) {
  const t = ts / 1000, dt = Math.min(.05, state.last ? t - state.last : .016); state.last = t;

  const targetHold = state.holding && state.introDone ? 1 : 0;
  state.holdPower += (targetHold - state.holdPower) * (1 - Math.exp(-dt * 7));
  if (state.holdPower > .001) state.zT += dt * (18 * state.holdPower);

  if (!state.introDone) state.zT += dt * .5; else if (state.drift) state.zT += dt * .9 * state.spd;
  if (state.fling) {
    state.zT = Math.max(0, state.zT + state.fling * dt);
    state.fling *= Math.exp(-dt * 2.4);
    if (Math.abs(state.fling) < .02) state.fling = 0;
  }
  const pz = state.z, kz = 1 - Math.exp(-dt * (6 + state.holdPower * 4));
  state.zM += (state.zT - state.zM) * kz; state.z += (state.zM - state.z) * kz;
  state.vel = (state.z - pz) / Math.max(dt, .001);
  const kt = 1 - Math.exp(-dt * 2.6);
  state.tx += (state.tTx - state.tx) * kt; state.ty += (state.tTy - state.ty) * kt;
  state.sN += (Math.min(1, Math.abs(state.vel) / 10) - state.sN) * (1 - Math.exp(-dt * 4));

  const g = Math.floor(state.z / RPD);
  if (g !== state.cur && state.cur !== -2) setDim(g);

  renderer.draw(t);
  if (state.soundMode === 'ambient') updateAmbient(dt);
  requestAnimationFrame(frame);
}

setDim(0); hud();
requestAnimationFrame(frame);
