import { SKINS } from '../content-data.js';

export function getActiveSkin(state) {
  return SKINS.find((s) => s.id === state.activeSkin) || SKINS[0];
}

export function canBuySkin(state, skin) {
  if (state.purchasedSkins.includes(skin.id)) return true;
  if (skin.currency === 'prestige') return state.echoShards >= skin.cost;
  return state.fragments >= skin.cost;
}

export function spendForSkin(state, skin) {
  if (skin.currency === 'prestige') state.echoShards -= skin.cost;
  else state.fragments -= skin.cost;
}
