import { BUILDINGS, SKINS, PRESTIGE_PERKS, INSIGHT_RESEARCH, ACHIEVEMENTS } from '../content-data.js';
import { formatNumber } from '../core/utils.js';

export function getUIElements() {
  return {
    app: document.getElementById('app'),
    mainButton: document.getElementById('mainButton'),
    mainButtonSkin: document.getElementById('mainButtonSkin'),
    fragmentsValue: document.getElementById('fragmentsValue'),
    fpsValue: document.getElementById('fpsValue'),
    prestigeValue: document.getElementById('prestigeValue'),
    insightValue: document.getElementById('insightValue'),
    clickPowerValue: document.getElementById('clickPowerValue'),
    prestigeProgressLabel: document.getElementById('prestigeProgressLabel'),
    prestigeProgressFill: document.getElementById('prestigeProgressFill'),
    buildingsTab: document.getElementById('buildingsTab'),
    upgradesTab: document.getElementById('upgradesTab'),
    skinsTab: document.getElementById('skinsTab'),
    prestigeTab: document.getElementById('prestigeTab'),
    insightTab: document.getElementById('insightTab'),
    achievementsList: document.getElementById('achievementsList'),
    statsList: document.getElementById('statsList'),
    tooltip: document.getElementById('tooltip'),
    toast: document.getElementById('toast'),
    uiScaleSelect: document.getElementById('uiScaleSelect'),
    numberFormatSelect: document.getElementById('numberFormatSelect'),
    autosaveSelect: document.getElementById('autosaveSelect'),
    soundSelect: document.getElementById('soundSelect'),
    saveNowBtn: document.getElementById('saveNowBtn'),
    exportSaveBtn: document.getElementById('exportSaveBtn'),
    importSaveBtn: document.getElementById('importSaveBtn'),
    hardResetBtn: document.getElementById('hardResetBtn'),
    saveTransferText: document.getElementById('saveTransferText')
  };
}

export function createRenderer(el, api) {
  const fmt = (v) => formatNumber(v, api.getState().settings.numberFormat);

  function renderTop() {
    const state = api.getState();
    el.fragmentsValue.textContent = fmt(state.fragments);
    el.fpsValue.textContent = fmt(api.passivePerSecond());
    el.prestigeValue.textContent = fmt(state.echoShards);
    el.insightValue.textContent = fmt(state.insight);
    el.clickPowerValue.textContent = fmt(api.clickPowerTotal());

    const nextTarget = api.nextPrestigeTarget();
    const pct = Math.min(100, (state.lifetimeFragments / nextTarget) * 100);
    el.prestigeProgressLabel.textContent = `Next Echo Shard at ${fmt(nextTarget)} lifetime (${pct.toFixed(1)}%)`;
    el.prestigeProgressFill.style.width = `${pct}%`;

    const skin = api.activeSkin();
    el.mainButtonSkin.textContent = skin.symbol;
    el.mainButtonSkin.className = `skin-view ${skin.cssClass}`;
  }

  function renderBuildings() {
    const state = api.getState();
    el.buildingsTab.innerHTML = BUILDINGS.map((b) => {
      const owned = state.buildings[b.id];
      const each = api.buildingOutput(b);
      return `<div class="card" data-tooltip="${b.flavor}">
        <div class="card-title"><span>${b.name}</span><span>Owned: ${owned}</span></div>
        <small>Each: ${fmt(each)}/s • Total: ${fmt(each * owned)}/s</small>
        <div class="buy-row">
          <button data-buy-building="${b.id}:1">Buy 1 (${fmt(api.buildingCost(b, 1))})</button>
          <button data-buy-building="${b.id}:10">Buy 10 (${fmt(api.buildingCost(b, 10))})</button>
        </div>
      </div>`;
    }).join('');
  }

  function renderUpgrades() {
    const list = api.availableUpgrades();
    el.upgradesTab.innerHTML = list.length ? list.map((u) => `<div class="card" data-tooltip="${u.description}">
      <div class="card-title"><span>${u.name}</span><span>${fmt(u.cost)}</span></div>
      <small>${u.description}</small><button data-buy-upgrade="${u.id}">Purchase</button></div>`).join('') : '<p>No upgrades currently unlocked.</p>';
  }

  function renderSkins() {
    const state = api.getState();
    el.skinsTab.innerHTML = SKINS.map((s) => {
      const owned = state.purchasedSkins.includes(s.id);
      const price = s.cost === 0 ? 'Free' : `${fmt(s.cost)} ${s.currency === 'prestige' ? 'Echo Shards' : 'Fragments'}`;
      return `<div class="card" data-tooltip="${s.description}">
        <div class="card-title"><span>${s.symbol} ${s.name}</span><span>${owned ? 'Owned' : price}</span></div>
        <small>${s.description}</small><button data-buy-skin="${s.id}">${state.activeSkin === s.id ? 'Equipped' : (owned ? 'Equip' : 'Unlock')}</button>
      </div>`;
    }).join('');
  }

  function renderPrestige() {
    const gain = api.prestigeGainEstimate();
    const cards = PRESTIGE_PERKS.map((p) => {
      const owned = api.perkOwned(p.id);
      const reqOk = !p.requires || p.requires.every((r) => api.perkOwned(r));
      return `<div class="card" data-tooltip="${p.description}"><div class="card-title"><span>${p.name}</span><span>${owned ? 'Purchased' : `${p.cost} Echo`}</span></div>
      <small>${p.description}</small><button data-buy-perk="${p.id}" ${(!reqOk || owned) ? 'disabled' : ''}>${owned ? 'Owned' : (reqOk ? 'Buy Perk' : 'Requires previous perk')}</button></div>`;
    }).join('');

    el.prestigeTab.innerHTML = `<div class="card"><div class="card-title"><span>Collapse Run</span><span>+${gain} Echo Shards</span></div>
      <small>Reset run resources/buildings/upgrades for permanent progression.</small><button data-prestige ${gain < 1 ? 'disabled' : ''}>Prestige Reset</button></div>${cards}`;
  }

  function renderInsight() {
    if (!api.insightUnlocked()) {
      el.insightTab.innerHTML = '<p>Unlock the Archive Drill prestige perk to access this layer.</p>';
      return;
    }
    const state = api.getState();
    el.insightTab.innerHTML = INSIGHT_RESEARCH.map((r) => {
      const lvl = state.researchLevels[r.id];
      return `<div class="card" data-tooltip="${r.description}"><div class="card-title"><span>${r.name} (Lv ${lvl}/${r.maxLevel})</span><span>${api.researchCost(r)} Insight</span></div>
        <small>${r.description}</small><button data-buy-research="${r.id}" ${lvl >= r.maxLevel ? 'disabled' : ''}>${lvl >= r.maxLevel ? 'Maxed' : 'Research'}</button></div>`;
    }).join('');
  }

  function renderAchievements() {
    const state = api.getState();
    el.achievementsList.innerHTML = ACHIEVEMENTS.map((a) => {
      const unlocked = state.achievements.includes(a.id);
      return `<div class="achievement ${unlocked ? '' : 'locked'}" data-tooltip="${a.reward || ''}"><strong>${a.name}</strong><div>${a.description}</div></div>`;
    }).join('');
  }

  function renderStats() {
    const state = api.getState();
    const rows = [
      ['Current fragments', fmt(state.fragments)], ['Lifetime fragments', fmt(state.lifetimeFragments)], ['Run fragments produced', fmt(state.runProduced)],
      ['Fragments per second', fmt(api.passivePerSecond())], ['Total clicks', fmt(state.totalClicks)], ['Run clicks', fmt(state.runClicks)],
      ['Prestige count', state.prestigeCount], ['Echo shards (current)', fmt(state.echoShards)], ['Echo shards (lifetime)', fmt(state.lifetimeEchoShards)],
      ['Insight available', fmt(state.insight)], ['Achievements unlocked', `${state.achievements.length}/${ACHIEVEMENTS.length}`]
    ];
    el.statsList.innerHTML = rows.map(([k, v]) => `<div><strong>${k}:</strong> ${v}</div>`).join('');
  }

  function renderSettings() {
    const { settings } = api.getState();
    el.uiScaleSelect.value = settings.uiScale;
    el.numberFormatSelect.value = settings.numberFormat;
    el.autosaveSelect.value = settings.autosave;
    el.soundSelect.value = settings.sound;
    el.app.className = `ui-scale-${settings.uiScale}`;
  }

  return {
    renderAll() { renderTop(); renderBuildings(); renderUpgrades(); renderSkins(); renderPrestige(); renderInsight(); renderAchievements(); renderStats(); renderSettings(); },
    renderFast() { renderTop(); renderUpgrades(); renderStats(); },
    tooltip(evt) {
      const t = evt.target.closest('[data-tooltip]');
      if (!t || !t.dataset.tooltip) return (el.tooltip.hidden = true);
      el.tooltip.hidden = false;
      el.tooltip.textContent = t.dataset.tooltip;
      el.tooltip.style.left = `${evt.clientX + 12}px`;
      el.tooltip.style.top = `${evt.clientY + 12}px`;
    },
    hideTooltip() { el.tooltip.hidden = true; },
    toast(msg) {
      el.toast.textContent = msg;
      el.toast.hidden = false;
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2200);
    }
  };
}
