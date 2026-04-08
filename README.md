# Relic Foundry Incremental

A deep browser incremental clicker implemented in vanilla HTML/CSS/JS with a **modular, data-driven architecture**.

## Architecture (Refactored)

Systems are now clearly separated:

- **Game state**: `js/core/state.js`
- **Content data definitions**: `js/content-data.js`
- **Rendering/UI**: `js/ui/render.js`
- **Upgrade logic**: `js/systems/upgrades.js`
- **Building production logic**: `js/systems/buildings.js`
- **Prestige logic**: `js/systems/prestige.js`
- **Save/load**: `js/systems/save.js`
- **Center skin system**: `js/systems/skins.js`
- **Utility formatting/balancing helpers**: `js/core/utils.js`
- **Game orchestration loop**: `js/main.js`

## Run

### Open directly
Open `index.html` in a modern browser.

### Tiny server (recommended)
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Main systems implemented

- Click-generated primary currency (Fragments)
- 12 passive producer tiers
- Large upgrade pool (generated + handcrafted)
- Achievement system with milestone rewards
- Prestige reset loop (Echo Shards)
- Secondary progression layer (Insight Lab research)
- Center relic skin unlock/equip system with gameplay bonuses
- Offline progress, save/load, import/export, autosave
- Stats panel and settings panel (UI scale, number format, autosave, sound placeholder)

## Data-driven expansion guide

Most content additions only require editing `js/content-data.js`:

- Add buildings in `BUILDINGS`
- Add skins in `SKINS`
- Add prestige perks in `PRESTIGE_PERKS`
- Add research in `INSIGHT_RESEARCH`
- Expand generated upgrades in `buildUpgrades()`
- Expand achievements in `buildAchievements()`

UI and systems consume these arrays dynamically.

## Progression summary

Current content includes:

- 12 buildings
- 70+ upgrades
- 60+ achievements
- 5 center skins
- 7 prestige perks
- 4 research tracks with multi-level scaling

No minigames are included; depth comes from layered progression systems and reset loops.
