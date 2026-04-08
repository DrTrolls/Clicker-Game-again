import { SAVE_KEY } from '../core/utils.js';
import { mergeSave } from '../core/state.js';

export function saveGame(state) {
  state.lastSavedAt = Date.now();
  localStorage.setItem(SAVE_KEY, btoa(JSON.stringify(state)));
}

export function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    return mergeSave(JSON.parse(atob(raw)));
  } catch {
    return null;
  }
}

export function exportSaveString(state) {
  saveGame(state);
  return localStorage.getItem(SAVE_KEY) || '';
}

export function importSaveString(value) {
  if (!value?.trim()) return null;
  try {
    return mergeSave(JSON.parse(atob(value.trim())));
  } catch {
    return null;
  }
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
