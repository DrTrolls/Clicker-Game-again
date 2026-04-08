import { PRESTIGE_PERKS } from '../content-data.js';
import { getPerkOwned } from './upgrades.js';

export function prestigeGainEstimate(state) {
  return Math.floor(Math.sqrt(state.lifetimeFragments / 1e7));
}

export function nextPrestigeTarget(state) {
  return (state.lifetimeEchoShards + 1) ** 2 * 1e7;
}

export function canUnlockInsight(state) {
  return getPerkOwned(state, 'echo_insight');
}

export function getStartingFragmentsFromPerks(state) {
  return PRESTIGE_PERKS.filter((p) => getPerkOwned(state, p.id) && p.effect.type === 'startFragments').reduce((sum, p) => sum + p.effect.value, 0);
}
