import { BUILDINGS, INSIGHT_RESEARCH } from '../content-data.js';

export function createDefaultState() {
  return {
    fragments: 0,
    lifetimeFragments: 0,
    totalProduced: 0,
    totalClicks: 0,
    runProduced: 0,
    runClicks: 0,
    buildings: Object.fromEntries(BUILDINGS.map((b) => [b.id, 0])),
    purchasedUpgrades: [],
    purchasedSkins: ['default'],
    activeSkin: 'default',
    echoShards: 0,
    lifetimeEchoShards: 0,
    prestigeCount: 0,
    purchasedPerks: [],
    insight: 0,
    insightSpent: 0,
    researchLevels: Object.fromEntries(INSIGHT_RESEARCH.map((r) => [r.id, 0])),
    achievements: [],
    achievementsUnlocked: 0,
    lastSavedAt: Date.now(),
    settings: { uiScale: '100', numberFormat: 'mixed', autosave: 'on', sound: 'off' }
  };
}

export function mergeSave(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    buildings: { ...base.buildings, ...(raw.buildings || {}) },
    researchLevels: { ...base.researchLevels, ...(raw.researchLevels || {}) },
    settings: { ...base.settings, ...(raw.settings || {}) }
  };
}
