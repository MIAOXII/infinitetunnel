// Single shared state object used by every module
export const state = {
  W: 0, H: 0, DPR: 1,
  RM: matchMedia('(prefers-reduced-motion: reduce)').matches,
  sN: 0, fling: 0, z: 0, zM: 0, zT: 0, spd: 1, vel: 0,
  tx: 0, ty: 0, tTx: 0, tTy: 0,
  drift: false, introDone: false, cur: -1, burst: 0, last: 0,
  holding: false, holdPower: 0, layerDragging: false,
  soundOn: true,
  soundMode: 'ambient',
  unlocked: new Set([0])
};
