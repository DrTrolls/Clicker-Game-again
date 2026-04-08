import { BUILDINGS, UPGRADES } from '../content-data.js';
import { geometricSum, clamp } from '../core/utils.js';

export function getResearchEffect(state, insightResearch, type) {
  return insightResearch.reduce((sum, r) => sum + (r.effect.type === type ? state.researchLevels[r.id] * r.effect.value : 0), 0);
}

export function sumUpgradeBonus(state, type, filterFn = () => true) {
  return UPGRADES.filter((u) => state.purchasedUpgrades.includes(u.id) && u.effect.type === type && filterFn(u.effect)).reduce((sum, u) => sum + (u.effect.value || 0), 0);
}

export function buildingCost(state, building, insightResearch, qty = 1) {
  const owned = state.buildings[building.id];
  const reduction = getResearchEffect(state, insightResearch, 'priceReductionPerLevel');
  const costMult = clamp(1 - reduction, 0.2, 1);
  return geometricSum(building.baseCost, 1.15, owned, qty, costMult);
}

export function passivePerSecond(state, ctx) {
  return BUILDINGS.reduce((sum, b) => sum + state.buildings[b.id] * buildingOutput(state, b, ctx), 0);
}

export function buildingOutput(state, building, ctx) {
  const base = building.baseProduction;
  const buildingMult = sumUpgradeBonus(state, 'buildingMult', (e) => e.buildingId === building.id);
  const genericBuilding = ctx.perkBonus('buildingMult') + getResearchEffect(state, ctx.insightResearch, 'buildingPerLevel') + ctx.skinBonus('buildings');

  const sourceSynergy = UPGRADES
    .filter((u) => state.purchasedUpgrades.includes(u.id) && u.effect.type === 'buildingFromBuilding' && u.effect.targetId === building.id)
    .reduce((sum, u) => sum + Math.min(u.effect.cap, state.buildings[u.effect.sourceId] * u.effect.per), 0);

  return base * (1 + buildingMult + genericBuilding + sourceSynergy) * ctx.globalMultiplier();
}
