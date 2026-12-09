export const $ = s => document.querySelector(s);
export const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
export const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
export const rgb = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')';
export const mod = (a, n) => ((a % n) + n) % n;
export const smooth = t => t * t * (3 - 2 * t);
