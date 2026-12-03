import { validateState } from './engine.js';

export const SAVE_KEY = 'briar-and-barter.save.v1';

export function loadGame(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return { state: null, warning: null };
    const state = JSON.parse(raw);
    if (!validateState(state)) return { state: null, warning: 'This save could not be read. Start a fresh shop to replace it.' };
    return { state, warning: null };
  } catch {
    return { state: null, warning: 'Saving is unavailable or your save is damaged. You can still play this session.' };
  }
}

export function saveGame(state, storage = globalThis.localStorage) {
  try {
    if (!validateState(state)) return false;
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch { return false; }
}

export function clearGame(storage = globalThis.localStorage) {
  try { storage.removeItem(SAVE_KEY); return true; } catch { return false; }
}
