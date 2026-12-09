import { state } from './state.js';
import { resumeAudio, startRush, stopRush, chime, playLayerSound } from './audio/index.js';
import { setSpd } from './ui.js';

function push(d) { if (!state.introDone) return; state.zT = Math.max(0, state.zT + d); }

export function setupInput(cv, renderer) {
  addEventListener('wheel', e => {
    e.preventDefault();
    const m = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
    push(Math.max(-140, Math.min(140, e.deltaY * m)) * .01);
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' && e.key !== '[' && e.key !== ']') return;
    if (e.key === '[' || e.key === ']') { setSpd(state.spd + (e.key === ']' ? .2 : -.2)); return; }
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { if (e.target.tagName !== 'BUTTON' || e.key !== ' ') e.preventDefault(); push(3); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); push(-3); }
  });

  let drag = null;

  cv.addEventListener('pointerdown', e => {
    if (!state.introDone) return;
    resumeAudio();
    drag = { id: e.pointerId, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), v: 0, moved: 0, holdTimer: 0 };
    state.layerDragging = false;
    state.fling = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    drag.holdTimer = setTimeout(() => {
      if (!drag || drag.id !== e.pointerId || drag.moved >= 10) return;
      state.holding = true;
      startRush();
    }, 140);
  });

  addEventListener('pointermove', e => {
    state.tTx = e.clientX / (state.W || 1) * 2 - 1; state.tTy = e.clientY / (state.H || 1) * 2 - 1;
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dt = Math.max(8, now - drag.t) / 1000, dz = -(e.clientY - drag.y) * .035;
    drag.moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
    if (drag.moved >= 10 && state.holding) {
      clearTimeout(drag.holdTimer);
      state.holding = false;
      stopRush();
    }
    if (drag.moved >= 6) {
      state.layerDragging = true;
      playLayerSound(); // only plays when sound style = Glass
    }
    if (!state.holding) push(dz);
    drag.v += (dz / dt - drag.v) * .35; drag.y = e.clientY; drag.t = now;
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    clearTimeout(d.holdTimer);
    const wasHolding = state.holding;
    if (state.holding) { state.holding = false; stopRush(); }
    state.layerDragging = false;
    if (wasHolding) return;
    if (d.moved < 8) { renderer.addRipple(e.clientX, e.clientY); chime(); }
    else if (performance.now() - d.t < 90) state.fling = Math.max(-30, Math.min(30, d.v * .8));
  }
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
}
