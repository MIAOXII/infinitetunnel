import { STORAGE_KEYS } from '../config.js';
import { state } from '../state.js';
import { write } from '../storage.js';
import { initAudio } from './engine.js';
import { startAmbient, stopAmbient } from './ambient.js';

export { resumeAudio, setMasterLevel } from './engine.js';
export { startRush, stopRush, chime } from './effects.js';
export { updateAmbient } from './ambient.js';
export { playLayerSound } from './glass.js';

// Called once when the user enters the portal
export function setupAudio() {
  if (!initAudio()) return;
  if (state.soundMode === 'ambient') startAmbient();
}

// Switch between 'ambient' and 'glass' sound styles
export function applySoundMode(mode) {
  state.soundMode = mode;
  write(STORAGE_KEYS.soundMode, mode);
  if (mode === 'glass') stopAmbient(); else startAmbient();
}
