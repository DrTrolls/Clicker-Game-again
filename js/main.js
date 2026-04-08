import { BUILDINGS, SKINS, PRESTIGE_PERKS, INSIGHT_RESEARCH, ACHIEVEMENTS } from './content-data.js';
import { createDefaultState } from './core/state.js';
import { TICK_MS } from './core/utils.js';
import { buildingCost, buildingOutput, passivePerSecond, getResearchEffect } from './systems/buildings.js';
import { availableUpgrades, clickPower, getUpgradeOwned, getPerkOwned, globalMultiplier, perkBonus, skinBonus } from './systems/upgrades.js';
import { prestigeGainEstimate, nextPrestigeTarget, canUnlockInsight, getStartingFragmentsFromPerks } from './systems/prestige.js';
import { clearSave, exportSaveString, importSaveString, loadGame, saveGame } from './systems/save.js';
import { getActiveSkin, canBuySkin, spendForSkin } from './systems/skins.js';
import { getUIElements, createRenderer } from './ui/render.js';

const state = loadGame() || createDefaultState();
const el = getUIElements();

const api = {
  getState: () => state,
  buildingCost: (b, q) => buildingCost(state, b, INSIGHT_RESEARCH, q),
  buildingOutput: (b) => buildingOutput(state, b, { insightResearch: INSIGHT_RESEARCH, perkBonus: (t) => perkBonus(state, t), skinBonus: (t) => skinBonus(state, SKINS, t), globalMultiplier: () => globalMultiplier(state, { insightResearch: INSIGHT_RESEARCH, skins: SKINS }) }),
  passivePerSecond: () => passivePerSecond(state, { insightResearch: INSIGHT_RESEARCH, perkBonus: (t) => perkBonus(state, t), skinBonus: (t) => skinBonus(state, SKINS, t), globalMultiplier: () => globalMultiplier(state, { insightResearch: INSIGHT_RESEARCH, skins: SKINS }) }),
  clickPowerTotal: () => clickPower(state, { insightResearch: INSIGHT_RESEARCH, skins: SKINS }) * globalMultiplier(state, { insightResearch: INSIGHT_RESEARCH, skins: SKINS }),
  availableUpgrades: () => availableUpgrades(state),
  perkOwned: (id) => getPerkOwned(state, id),
  activeSkin: () => getActiveSkin(state),
  prestigeGainEstimate: () => prestigeGainEstimate(state),
  nextPrestigeTarget: () => nextPrestigeTarget(state),
  insightUnlocked: () => canUnlockInsight(state),
  researchCost: (r) => Math.floor(r.baseCost * (r.growth ** state.researchLevels[r.id]))
};

const ui = createRenderer(el, api);

function grant(amount) {
  state.fragments += amount;
  state.totalProduced += amount;
  state.lifetimeFragments += amount;
  state.runProduced += amount;
}

function spend(cost, currency = 'fragments') {
  if (currency === 'prestige') state.echoShards -= cost;
  else state.fragments -= cost;
}

function canAfford(cost, currency = 'fragments') {
  return currency === 'prestige' ? state.echoShards >= cost : state.fragments >= cost;
}

function checkAchievements() {
  let changed = false;
  ACHIEVEMENTS.forEach((a) => {
    if (!state.achievements.includes(a.id) && a.condition(state)) {
      state.achievements.push(a.id);
      state.achievementsUnlocked = state.achievements.length;
      ui.toast(`Achievement: ${a.name}`);
      changed = true;
    }
  });
  if (changed) {
    const should = Math.floor(state.achievements.length / 4);
    if (should > state.insight + state.insightSpent) state.insight += should - (state.insight + state.insightSpent);
  }
}

function performPrestige() {
  const gain = prestigeGainEstimate(state);
  if (gain < 1) return;
  state.echoShards += gain;
  state.lifetimeEchoShards += gain;
  state.prestigeCount += 1;

  const persisted = {
    echoShards: state.echoShards,
    lifetimeEchoShards: state.lifetimeEchoShards,
    lifetimeFragments: state.lifetimeFragments,
    prestigeCount: state.prestigeCount,
    purchasedPerks: [...state.purchasedPerks],
    achievements: [...state.achievements],
    achievementsUnlocked: state.achievementsUnlocked,
    settings: { ...state.settings },
    insight: state.insight,
    insightSpent: state.insightSpent,
    researchLevels: { ...state.researchLevels },
    purchasedSkins: [...state.purchasedSkins],
    activeSkin: state.activeSkin
  };

  Object.assign(state, createDefaultState(), persisted);
  state.fragments = getStartingFragmentsFromPerks(state);
  ui.toast(`Prestiged! +${gain} Echo Shards.`);
  ui.renderAll();
}

function buyBuilding(id, qty) {
  const b = BUILDINGS.find((x) => x.id === id);
  const cost = buildingCost(state, b, INSIGHT_RESEARCH, qty);
  if (!canAfford(cost)) return;
  spend(cost);
  state.buildings[id] += qty;
  ui.renderAll();
}

function buyUpgrade(id) {
  const u = availableUpgrades(state).find((x) => x.id === id);
  if (!u || !canAfford(u.cost)) return;
  spend(u.cost);
  state.purchasedUpgrades.push(id);
  ui.toast(`Upgrade unlocked: ${u.name}`);
  ui.renderAll();
}

function buySkin(id) {
  const skin = SKINS.find((s) => s.id === id);
  if (!skin) return;
  if (!state.purchasedSkins.includes(id)) {
    if (!canBuySkin(state, skin)) return;
    spendForSkin(state, skin);
    state.purchasedSkins.push(id);
  }
  state.activeSkin = id;
  ui.renderAll();
}

function buyPerk(id) {
  const p = PRESTIGE_PERKS.find((x) => x.id === id);
  if (!p || getPerkOwned(state, id)) return;
  const reqOK = !p.requires || p.requires.every((r) => getPerkOwned(state, r));
  if (!reqOK || !canAfford(p.cost, 'prestige')) return;
  spend(p.cost, 'prestige');
  state.purchasedPerks.push(id);
  ui.renderAll();
}

function buyResearch(id) {
  if (!canUnlockInsight(state)) return;
  const r = INSIGHT_RESEARCH.find((x) => x.id === id);
  const level = state.researchLevels[id];
  if (!r || level >= r.maxLevel) return;
  const cost = Math.floor(r.baseCost * r.growth ** level);
  if (state.insight < cost) return;
  state.insight -= cost;
  state.insightSpent += cost;
  state.researchLevels[id] += 1;
  ui.renderAll();
}

function bindEvents() {
  el.mainButton.addEventListener('click', () => {
    grant(api.clickPowerTotal());
    state.totalClicks += 1;
    state.runClicks += 1;
    ui.renderAll();
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  }));

  document.body.addEventListener('click', (evt) => {
    const bb = evt.target.closest('[data-buy-building]');
    const bu = evt.target.closest('[data-buy-upgrade]');
    const bs = evt.target.closest('[data-buy-skin]');
    const bp = evt.target.closest('[data-buy-perk]');
    const br = evt.target.closest('[data-buy-research]');
    if (bb) { const [id, qty] = bb.dataset.buyBuilding.split(':'); buyBuilding(id, Number(qty)); }
    if (bu) buyUpgrade(bu.dataset.buyUpgrade);
    if (bs) buySkin(bs.dataset.buySkin);
    if (bp) buyPerk(bp.dataset.buyPerk);
    if (br) buyResearch(br.dataset.buyResearch);
    if (evt.target.matches('[data-prestige]')) performPrestige();
  });

  document.body.addEventListener('mousemove', ui.tooltip);
  document.body.addEventListener('mouseleave', ui.hideTooltip);

  el.uiScaleSelect.addEventListener('change', (e) => { state.settings.uiScale = e.target.value; ui.renderAll(); });
  el.numberFormatSelect.addEventListener('change', (e) => { state.settings.numberFormat = e.target.value; ui.renderAll(); });
  el.autosaveSelect.addEventListener('change', (e) => { state.settings.autosave = e.target.value; });
  el.soundSelect.addEventListener('change', (e) => { state.settings.sound = e.target.value; });

  el.saveNowBtn.addEventListener('click', () => saveGame(state));
  el.exportSaveBtn.addEventListener('click', () => { el.saveTransferText.value = exportSaveString(state); el.saveTransferText.select(); });
  el.importSaveBtn.addEventListener('click', () => {
    const imported = importSaveString(el.saveTransferText.value);
    if (!imported) return ui.toast('Import failed: invalid save.');
    Object.assign(state, imported);
    saveGame(state);
    ui.renderAll();
  });
  el.hardResetBtn.addEventListener('click', () => {
    if (!confirm('Hard reset all progress?')) return;
    clearSave();
    Object.assign(state, createDefaultState());
    ui.renderAll();
  });
}

function applyOfflineProgress() {
  const elapsed = Math.max(0, (Date.now() - state.lastSavedAt) / 1000);
  if (elapsed < 2) return;
  const capped = Math.min(elapsed, 8 * 60 * 60);
  const gain = api.passivePerSecond() * capped;
  if (gain > 0) {
    grant(gain);
    ui.toast(`Offline gain: +${Math.floor(gain).toLocaleString()} fragments`);
  }
}

function tick() {
  grant(api.passivePerSecond() * (TICK_MS / 1000));
  checkAchievements();
  ui.renderFast();
  if (state.settings.autosave === 'on' && Date.now() - state.lastSavedAt > 15000) saveGame(state);
}

function init() {
  applyOfflineProgress();
  bindEvents();
  ui.renderAll();
  setInterval(tick, TICK_MS);
}

init();
