import { state } from '../state.js';

let AC = null, master = null;

export const getCtx = () => AC;
export const getMaster = () => master;

export function initAudio() {
  if (AC) return AC;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain();
    master.gain.value = state.soundOn ? .5 : 0;
    master.connect(AC.destination);
  } catch (e) { AC = null; }
  return AC;
}

export function resumeAudio() {
  if (AC && AC.state === 'suspended') AC.resume();
}

export function setMasterLevel(on) {
  if (master && AC) master.gain.setTargetAtTime(on ? .5 : 0, AC.currentTime, .1);
}
