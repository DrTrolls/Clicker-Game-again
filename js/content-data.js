// Content definitions only: easy to expand without touching system logic.
export const BUILDINGS = [
  { id: 'apprentice', name: 'Apprentice Forger', baseCost: 15, baseProduction: 0.1, flavor: 'A novice shaping rough fragments.' },
  { id: 'hammer', name: 'Runic Hammer', baseCost: 100, baseProduction: 1, flavor: 'Automated strikes packed with energy.' },
  { id: 'anvil', name: 'Crystal Anvil', baseCost: 850, baseProduction: 8, flavor: 'Refines unstable matter into value.' },
  { id: 'drone', name: 'Aether Drone', baseCost: 6400, baseProduction: 47, flavor: 'Semi-sentient collectors.' },
  { id: 'reactor', name: 'Pulse Reactor', baseCost: 52000, baseProduction: 260, flavor: 'Feeds on ambient probability.' },
  { id: 'spire', name: 'Chrono Spire', baseCost: 420000, baseProduction: 1400, flavor: 'Stores and squeezes spare time.' },
  { id: 'citadel', name: 'Forgelight Citadel', baseCost: 3.4e6, baseProduction: 7800, flavor: 'City-sized chain of forge arrays.' },
  { id: 'rift', name: 'Rift Harvester', baseCost: 2.8e7, baseProduction: 45000, flavor: 'Harvests matter from near-void seams.' },
  { id: 'starloom', name: 'Starloom Engine', baseCost: 2.2e8, baseProduction: 260000, flavor: 'Weaves stellar residue into relic mass.' },
  { id: 'archive', name: 'Ancestral Archive', baseCost: 1.8e9, baseProduction: 1.5e6, flavor: 'An old machine learning from every run.' },
  { id: 'singularity', name: 'Pocket Singularity', baseCost: 1.6e10, baseProduction: 8.9e6, flavor: 'Tiny gravitational furnaces.' },
  { id: 'pantheon', name: 'Relic Pantheon', baseCost: 1.5e11, baseProduction: 5e7, flavor: 'Reality-scale idols of production.' }
];

export const SKINS = [
  { id: 'default', name: 'Foundry Core', symbol: '⬢', cssClass: 'skin-default', description: 'Standard core shell.', cost: 0, currency: 'fragments' },
  { id: 'solar', name: 'Solar Prism', symbol: '✶', cssClass: 'skin-solar', description: '+3% global production.', cost: 1.5e4, currency: 'fragments', bonus: { type: 'global', value: 0.03 } },
  { id: 'void', name: 'Void Lens', symbol: '◉', cssClass: 'skin-void', description: '+8% click power.', cost: 1e5, currency: 'fragments', bonus: { type: 'click', value: 0.08 } },
  { id: 'bloom', name: 'Bloom Matrix', symbol: '❋', cssClass: 'skin-bloom', description: '+7% building output.', cost: 40, currency: 'prestige', bonus: { type: 'buildings', value: 0.07 } },
  { id: 'cinder', name: 'Cinder Halo', symbol: '✹', cssClass: 'skin-cinder', description: '+15% all gain.', cost: 140, currency: 'prestige', bonus: { type: 'global', value: 0.15 } }
];

export const PRESTIGE_PERKS = [
  { id: 'echo_click_1', name: 'Echo Grip I', description: 'Click power +30% permanently.', cost: 10, effect: { type: 'clickMult', value: 0.3 } },
  { id: 'echo_build_1', name: 'Echo Lattice I', description: 'Building output +25% permanently.', cost: 12, effect: { type: 'buildingMult', value: 0.25 } },
  { id: 'echo_starting', name: 'Jumpstart Reserve', description: 'Start each run with 250 fragments.', cost: 8, effect: { type: 'startFragments', value: 250 } },
  { id: 'echo_click_2', name: 'Echo Grip II', description: 'Click power +60% permanently.', cost: 40, effect: { type: 'clickMult', value: 0.6 }, requires: ['echo_click_1'] },
  { id: 'echo_build_2', name: 'Echo Lattice II', description: 'Building output +55% permanently.', cost: 45, effect: { type: 'buildingMult', value: 0.55 }, requires: ['echo_build_1'] },
  { id: 'echo_insight', name: 'Archive Drill', description: 'Unlock Insight Lab.', cost: 20, effect: { type: 'unlockInsight', value: 1 } },
  { id: 'echo_chain', name: 'Shard Conduits', description: 'Echo Shards boost output by +0.6% each.', cost: 75, effect: { type: 'perShardGlobal', value: 0.006 } }
];

export const INSIGHT_RESEARCH = [
  { id: 'insight_click', name: 'Finger Memory', description: 'Click power +12% per level.', baseCost: 5, growth: 1.65, maxLevel: 25, effect: { type: 'clickPerLevel', value: 0.12 } },
  { id: 'insight_prod', name: 'Flow Mapping', description: 'Building output +10% per level.', baseCost: 8, growth: 1.7, maxLevel: 25, effect: { type: 'buildingPerLevel', value: 0.1 } },
  { id: 'insight_discount', name: 'Procurement Patterns', description: 'Building prices -1.5% per level.', baseCost: 12, growth: 1.75, maxLevel: 20, effect: { type: 'priceReductionPerLevel', value: 0.015 } },
  { id: 'insight_achieve', name: 'Milestone Archivist', description: 'Achievement bonus +4% per level.', baseCost: 20, growth: 1.8, maxLevel: 15, effect: { type: 'achBonusPerLevel', value: 0.04 } }
];

function buildUpgrades() {
  const upgrades = [];
  BUILDINGS.forEach((b, i) => {
    [10, 25, 50, 100, 200].forEach((threshold, idx) => {
      upgrades.push({
        id: `${b.id}_tier_${threshold}`,
        name: `${b.name} Optimization ${idx + 1}`,
        description: `${b.name} output x${1.8 + idx * 0.7}.`,
        cost: b.baseCost * Math.pow(12, idx + 1),
        unlock: (state) => state.buildings[b.id] >= threshold,
        effect: { type: 'buildingMult', buildingId: b.id, value: 0.8 + idx * 0.7 }
      });
    });

    upgrades.push({
      id: `${b.id}_synergy_click`, name: `${b.name} Click Relay`,
      description: `Each ${b.name} adds +0.5% click power (capped at +250%).`, cost: b.baseCost * 80,
      unlock: (state) => state.buildings[b.id] >= 30,
      effect: { type: 'clickFromBuilding', buildingId: b.id, per: 0.005, cap: 2.5 }
    });

    if (i > 0) {
      const prev = BUILDINGS[i - 1];
      upgrades.push({
        id: `${b.id}_synergy_prev`, name: `${b.name} Resonance Chain`,
        description: `${prev.name} output +2.5% per ${b.name} owned (cap +500%).`,
        cost: b.baseCost * 140, unlock: (state) => state.buildings[b.id] >= 15,
        effect: { type: 'buildingFromBuilding', targetId: prev.id, sourceId: b.id, per: 0.025, cap: 5 }
      });
    }
  });

  upgrades.push(
    { id: 'click_1', name: 'Hardened Grip', description: 'Click power +100%.', cost: 75, unlock: (s) => s.totalClicks >= 40, effect: { type: 'clickMult', value: 1 } },
    { id: 'click_2', name: 'Focused Pulse', description: 'Click power +200%.', cost: 2000, unlock: (s) => s.totalClicks >= 1000, effect: { type: 'clickMult', value: 2 } },
    { id: 'click_3', name: 'Kinetic Cascade', description: 'Click power +400%.', cost: 1.2e5, unlock: (s) => s.totalClicks >= 25000, effect: { type: 'clickMult', value: 4 } },
    { id: 'click_4', name: 'Pulse-Weave Gauntlet', description: 'Click power +700%.', cost: 6e7, unlock: (s) => s.totalClicks >= 8e5, effect: { type: 'clickMult', value: 7 } },
    { id: 'global_1', name: 'Stable Throughput', description: 'Global output +15%.', cost: 400, unlock: (s) => s.totalProduced >= 1200, effect: { type: 'global', value: 0.15 } },
    { id: 'global_2', name: 'Mass Compression', description: 'Global output +35%.', cost: 12000, unlock: (s) => s.totalProduced >= 8e4, effect: { type: 'global', value: 0.35 } },
    { id: 'global_3', name: 'Reality Lensing', description: 'Global output +75%.', cost: 1.2e6, unlock: (s) => s.totalProduced >= 3e6, effect: { type: 'global', value: 0.75 } },
    { id: 'global_4', name: 'Mythic Throughline', description: 'Global output +150%.', cost: 1e10, unlock: (s) => s.totalProduced >= 2e10, effect: { type: 'global', value: 1.5 } },
    { id: 'ach_bonus', name: 'Ceremonial Records', description: 'Achievements boost output 4% each.', cost: 75000, unlock: (s) => s.achievementsUnlocked >= 10, effect: { type: 'perAchievement', value: 0.04 } },
    { id: 'prestige_flux', name: 'Echo Flux Harness', description: 'Each prestige count gives +10% output.', cost: 3.4e7, unlock: (s) => s.prestigeCount >= 2, effect: { type: 'perPrestige', value: 0.1 } }
  );

  return upgrades;
}

function buildAchievements() {
  const items = [];
  [25, 100, 500, 2500, 10000, 50000, 250000, 1e6].forEach((v, i) => items.push({ id: `clicks_${v}`, name: `Hands of ${['Tin', 'Bronze', 'Steel', 'Silver', 'Gold', 'Plasma', 'Nova', 'Eternity'][i]}`, description: `Reach ${v.toLocaleString()} total clicks.`, condition: (s) => s.totalClicks >= v, reward: '+1% global output', bonus: 0.01 }));
  [1e3, 1e4, 1e5, 1e6, 1e8, 1e10, 1e12, 1e15].forEach((v, i) => items.push({ id: `prod_${v}`, name: `Forged ${i + 1}`, description: `Produce ${v.toExponential(0)} total fragments.`, condition: (s) => s.totalProduced >= v, reward: '+2% global output', bonus: 0.02 }));
  BUILDINGS.forEach((b) => [1, 10, 50, 150].forEach((v) => items.push({ id: `${b.id}_own_${v}`, name: `${b.name} x${v}`, description: `Own ${v} ${b.name}.`, condition: (s) => s.buildings[b.id] >= v, reward: '+1.5% output', bonus: 0.015 })));

  items.push(
    { id: 'prestige_1', name: 'First Echo', description: 'Prestige once.', condition: (s) => s.prestigeCount >= 1, reward: 'Unlock deeper loops.', bonus: 0.03 },
    { id: 'prestige_5', name: 'Echo Veteran', description: 'Prestige 5 times.', condition: (s) => s.prestigeCount >= 5, reward: '+5% output', bonus: 0.05 },
    { id: 'ach_20', name: 'Catalogue Keeper', description: 'Unlock 20 achievements.', condition: (s) => s.achievementsUnlocked >= 20, reward: '+6% output', bonus: 0.06 },
    { id: 'ach_40', name: 'Pantheon Historian', description: 'Unlock 40 achievements.', condition: (s) => s.achievementsUnlocked >= 40, reward: '+10% output', bonus: 0.1 }
  );

  return items;
}

export const UPGRADES = buildUpgrades();
export const ACHIEVEMENTS = buildAchievements();

export const CONTENT_NOTES = {
  extension: 'Add new entries in this file; systems auto-render where possible.'
};
