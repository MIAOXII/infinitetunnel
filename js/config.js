import { hx } from './utils.js';

export const RPD = 14; // rings per dimension
export const N = 30;   // visible rings

export const SPEED = { min: 0.3, max: 3 };

export const STORAGE_KEYS = {
  speed: 'tunnel-speed',
  unlocked: 'tunnel-unlocked',
  soundMode: 'tunnel-sound-mode'
};

// Sound styles: 'ambient' = original whoosh, 'glass' = glass chimes while dragging
export const SOUND_MODES = { ambient: 'Ambient', glass: 'Glass' };

const RAW = [
  { n: 'Midnight Garden', t: 'Something is blooming after dark.', bg: '#130f22', ring: '#988de4', acc: '#d6c9ff', s: [110, 1.2, 1.5] },
  { n: 'Crimson Theatre', t: 'The curtain was never really closed.', bg: '#1c050a', ring: '#b02a37', acc: '#f0c987', s: [98, 1.189, 1.498] },
  { n: 'Cloud Realm', t: 'Soft, slow and a little bit pink.', bg: '#2a1830', ring: '#f2b5d4', acc: '#ffe3ef', s: [130.8, 1.26, 1.5] },
  { n: 'Starry Ocean', t: 'Every light down here is alive.', bg: '#05142b', ring: '#4cc9f0', acc: '#a8f3ff', s: [87.3, 1.5, 2] },
  { n: 'Mirror Maze', t: 'Which way did you come in?', bg: '#0d0d12', ring: '#cfd3dc', acc: '#ff4d8d', s: [116.5, 1.414, 1.68] },
  { n: 'The Void', t: 'Almost nothing. Keep going.', bg: '#000000', ring: '#4a4a58', acc: '#ffffff', s: [55, 1.5, 2] }
];

export const DIMENSIONS = RAW.map(d => ({ ...d, bgc: hx(d.bg), rc: hx(d.ring), ac: hx(d.acc) }));
