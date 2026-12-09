import { DIMENSIONS as D, RPD, N } from './config.js';
import { mix, rgb, mod, smooth } from './utils.js';
import { state } from './state.js';

export function createRenderer(cv) {
  const ctx = cv.getContext('2d');
  const RM = state.RM;

  // particles
  const P = [], NP = RM ? 60 : 150;
  function rnd(p, k) { p.x = Math.random() * 2 - 1; p.y = Math.random() * 2 - 1; p.ph = Math.random() * 6.28; p.sz = .5 + Math.random(); p.pk = k; }
  for (let i = 0; i < NP; i++) { const p = {}; rnd(p, Math.random() * N); P.push(p); }

  const rip = [];
  const addRipple = (x, y) => rip.push({ x, y, t: 0 });

  function resize() {
    state.DPR = Math.min(2, devicePixelRatio || 1);
    state.W = innerWidth; state.H = innerHeight;
    cv.width = state.W * state.DPR; cv.height = state.H * state.DPR;
    ctx.setTransform(state.DPR, 0, 0, state.DPR, 0, 0);
  }

  function arch(hw, hh) {
    ctx.beginPath();
    ctx.moveTo(-hw, hh); ctx.lineTo(-hw, -hh * .35);
    ctx.bezierCurveTo(-hw, -hh * .8, -hw * .25, -hh * .9, 0, -hh * 1.15);
    ctx.bezierCurveTo(hw * .25, -hh * .9, hw, -hh * .8, hw, -hh * .35);
    ctx.lineTo(hw, hh);
  }

  function draw(t) {
    const { W, H, z, sN, tx, ty } = state;
    const g = Math.floor(z / RPD), f = z / RPD - g, di = mod(g, 6), nx = D[(di + 1) % 6];
    const e = Math.max(0, (f - .7) / .3), se = smooth(Math.min(1, e));
    const bg = mix(D[di].bgc, nx.bgc, se), ac = mix(D[di].ac, nx.ac, se);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgb(bg); ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 + H * .02;
    const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .6);
    gr.addColorStop(0, rgb(ac, .3 + sN * .22)); gr.addColorStop(.35, rgb(ac, .08)); gr.addColorStop(1, rgb(ac, 0));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const base = Math.min(W, H) * .2 * (1 + sN * .05), k0 = Math.floor(z);
    const tiltX = RM ? 0 : tx + Math.sin(t * .35) * .1, tiltY = RM ? 0 : ty + Math.cos(t * .27) * .07;

    // rings, far to near
    for (let k = k0 + N; k > k0; k--) {
      const rel = k - z;
      const s = 1 / (rel * .28 + .12), hw = base * s, hh = hw * 1.25;
      const kf = k / RPD, kg = Math.floor(kf), dk = mod(kg, 6), ke = Math.max(0, (kf - kg - .75) / .25), rc = ke > 0 ? mix(D[dk].rc, D[(dk + 1) % 6].rc, smooth(Math.min(1, ke))) : D[dk].rc;
      let a = Math.min(1, rel / .5) * (1 - rel / N); if (a <= 0) continue;
      const sc = Math.min(s, 2.5);
      let rx = cx - tiltX * 45 * sc, ry = cy - tiltY * 35 * sc;
      if (dk === 4 && !RM) { const q = Math.floor(t * 9); if (Math.sin(k * 91.7 + q * 13.3) > .8) rx += Math.sin(k * 7 + q) * 22 * sc; }
      ctx.save(); ctx.translate(rx, ry);
      ctx.strokeStyle = rgb(rc, a); ctx.shadowColor = rgb(rc, a); ctx.shadowBlur = s > .35 ? 12 : 0;
      ctx.lineWidth = Math.max(.8, 1.6 * Math.pow(s, .75));
      arch(hw, hh); ctx.stroke();
      if (k % 2 === 0) { ctx.lineWidth = .5; arch(hw * .86, hh * .86); ctx.stroke(); }
      ctx.restore();
    }

    // particles
    ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      while (p.pk - z < .1) rnd(p, p.pk + N);
      while (p.pk - z > N) rnd(p, p.pk - N);
      const rel = p.pk - z, s = 1 / (rel * .28 + .12), sc = Math.min(s, 2.5);
      const dk = mod(Math.floor(p.pk / RPD), 6), d = D[dk];
      const al = Math.max(0, Math.min(1, rel / .6) * (1 - rel / N) * .9); if (al <= .01) continue;
      const px = cx + p.x * base * s * .95 + Math.sin(t * .6 + p.ph) * 8 * s - tiltX * 45 * sc;
      const py = cy + p.y * base * s * 1.2 + Math.cos(t * .5 + p.ph) * 8 * s - tiltY * 35 * sc;
      const r = Math.min(70, p.sz * s * 5);
      if (px < -80 || px > W + 80 || py < -80 || py > H + 80) continue;
      if (dk === 0) {
        const pu = .55 + .45 * Math.sin(t * 2.2 + p.ph);
        ctx.fillStyle = rgb(d.ac, al * .18 * pu); ctx.beginPath(); ctx.arc(px, py, r * 3, 0, 6.28); ctx.fill();
        ctx.fillStyle = rgb(d.ac, al * pu); ctx.beginPath(); ctx.arc(px, py, r * .7, 0, 6.28); ctx.fill();
      } else if (dk === 1) {
        ctx.fillStyle = p.sz > 1.2 ? rgb(d.ac, al * .8) : rgb([205, 45, 60], al * .85);
        ctx.beginPath(); ctx.ellipse(px, py, r * 1.3, r * .65, t * .8 + p.ph, 0, 6.28); ctx.fill();
      } else if (dk === 2) {
        const w = .25 + .75 * Math.abs(Math.sin(t * 5 + p.ph));
        ctx.fillStyle = rgb(d.ac, al * .75);
        ctx.beginPath(); ctx.ellipse(px - r * .8 * w, py, r * .9 * w + .4, r * 1.1, -.5, 0, 6.28); ctx.fill();
        ctx.beginPath(); ctx.ellipse(px + r * .8 * w, py, r * .9 * w + .4, r * 1.1, .5, 0, 6.28); ctx.fill();
      } else if (dk === 3) {
        ctx.strokeStyle = rgb(d.ac, al * .8); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py - ((t * 14 * sc + p.ph * 40) % 30), r * 1.3, 0, 6.28); ctx.stroke();
        ctx.fillStyle = rgb(d.ac, al * .5); ctx.beginPath(); ctx.arc(px - r * .4, py - r * .4 - ((t * 14 * sc + p.ph * 40) % 30), r * .25, 0, 6.28); ctx.fill();
      } else if (dk === 4) {
        ctx.fillStyle = p.sz > 1.2 ? rgb(d.ac, al * .55) : rgb(d.rc, al * .5);
        const a0 = t * .5 + p.ph; ctx.beginPath();
        ctx.moveTo(px + Math.cos(a0) * r * 1.6, py + Math.sin(a0) * r * 1.6);
        ctx.lineTo(px + Math.cos(a0 + 2.4) * r, py + Math.sin(a0 + 2.4) * r);
        ctx.lineTo(px + Math.cos(a0 + 4.2) * r * .8, py + Math.sin(a0 + 4.2) * r * .8); ctx.fill();
      } else {
        const tw = .5 + .5 * Math.sin(t * 3 + p.ph);
        ctx.fillStyle = rgb(d.ac, al * tw); ctx.fillRect(px - r * .12, py - r * 1.1, r * .24, r * 2.2); ctx.fillRect(px - r * 1.1, py - r * .12, r * 2.2, r * .24);
      }
    }

    // click ripples
    ctx.globalCompositeOperation = 'source-over';
    for (let i = rip.length - 1; i >= 0; i--) {
      const q = rip[i]; q.t += .02; if (q.t > 1) { rip.splice(i, 1); continue; }
      ctx.strokeStyle = rgb(ac, 1 - q.t); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.t * 90, 0, 6.28); ctx.stroke();
    }
  }

  return { resize, draw, addRipple };
}
