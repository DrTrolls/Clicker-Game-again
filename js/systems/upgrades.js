import { UPGRADES, PRESTIGE_PERKS, ACHIEVEMENTS } from '../content-data.js';
import { getResearchEffect, sumUpgradeBonus } from './buildings.js';

export function getUpgradeOwned(state, id) { return state.purchasedUpgrades.includes(id); }
export function getPerkOwned(state, id) { return state.purchasedPerks.includes(id); }

export function perkBonus(state, type) {
  return PRESTIGE_PERKS.filter((p) => getPerkOwned(state, p.id) && p.effect.type === type).reduce((sum, p) => sum + p.effect.value, 0);
}

export function skinBonus(state, skins, type) {
  const active = skins.find((s) => s.id === state.activeSkin);
  return active?.bonus?.type === type ? active.bonus.value : 0;
}

export function achievementBonus(state) {
  return ACHIEVEMENTS.filter((a) => state.achievements.includes(a.id)).reduce((sum, a) => sum + (a.bonus || 0), 0);
}

export function globalMultiplier(state, ctx) {
  const achUpgrade = getUpgradeOwned(state, 'ach_bonus') ? state.achievements.length * 0.04 : 0;
  const achResearch = state.achievements.length * getResearchEffect(state, ctx.insightResearch, 'achBonusPerLevel');
  const perPrestige = getUpgradeOwned(state, 'prestige_flux') ? state.prestigeCount * 0.1 : 0;
  const perShard = getPerkOwned(state, 'echo_chain') ? state.echoShards * 0.006 : 0;
  return 1 + sumUpgradeBonus(state, 'global') + achievementBonus(state) + achUpgrade + achResearch + perPrestige + perShard + skinBonus(state, ctx.skins, 'global');
}

export function clickPower(state, ctx) {
  const mult = 1 + sumUpgradeBonus(state, 'clickMult') + getResearchEffect(state, ctx.insightResearch, 'clickPerLevel') + skinBonus(state, ctx.skins, 'click') + perkBonus(state, 'clickMult');

  const synergy = UPGRADES.filter((u) => getUpgradeOwned(state, u.id) && u.effect.type === 'clickFromBuilding')
    .reduce((sum, u) => sum + Math.min(u.effect.cap, state.buildings[u.effect.buildingId] * u.effect.per), 0);

  return Math.max(1, mult + synergy);
}

export function availableUpgrades(state) {
  return UPGRADES.filter((u) => !getUpgradeOwned(state, u.id) && u.unlock(state));
}
