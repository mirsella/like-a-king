# Like A King

Decompiled game that runs from this repo: PIXI 4, plain JavaScript modules, no server. `README.md` has the background: versions, PvP, the old online version, what the decompiler guessed.

## Commands

Run from the root, after `pnpm install`. They need Node 22.18+ or 24.11+, and Chromium at `/usr/bin/chromium` (or set `CHROMIUM`).

| Command                        | What it does                                                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm play`                    | Serves the game at http://localhost:8792. Runs until stopped.                                                          |
| `pnpm shot OUT_DIR [STEP ...]` | Plays through steps in a headless browser, one screenshot per step. Prints page errors.                                |
| `pnpm lab FILE.js`             | Runs a combat experiment in the real game, with no real time, and prints the result. Copy `tools/play/example.lab.js`. |
| `pnpm stats`                   | Regenerates `stats/` after a change to `config/cards/`                                                                 |

`shot` and `lab` start their own server with a fresh save, so `pnpm play` does not have to run. Put their output in `.scratch/`, which git ignores.

## Change something

1. Edit `code/`, `config/` or `assets/`, then reload the page. It rebuilds on every load, and a build error replaces the page.
2. Check it with `pnpm shot` for anything visible, or `pnpm lab` for combat numbers.
3. `git diff` shows what differs from the original game.

`main` holds the original game. Keep experiments uncommitted or on a branch, and put anything that only serves local play in `tools/play/`. Do not reformat or rename things in `code/`: its paths and most of its names are the original ones.

New saves skip the tutorial. `/new` erases the save and `/new?tutorial` starts with the tutorial. The save is in the browser's `localStorage`. A change to the starting deck, coins or cards only shows in a new save.

## Where things are

| To change or find                             | Look in                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Stats of a troop, building or tower           | `config/cards/{human,orc}/{units,buildings}/ID.json`, base values on top and changes per level under `levels` |
| Projectiles, map obstacles                    | `config/cards/bullets/`, `config/cards/decor/`                                                                |
| All stats at a glance                         | `stats/cards_by_level.csv`, `stats/cards_catalog.csv` (ID to name)                                            |
| Campaign levels and bot decks                 | `config/scenary/scenary_conf.json`                                                                            |
| Maps, match length                            | `config/locations/locations_conf.json`                                                                        |
| Texts                                         | `config/locale/`. Cards and code use keys such as `H_U_ARCHER`.                                               |
| What troops and towers do                     | `code/game/manage/behaviors/`. Explained and measured in `docs/combat.md`.                                    |
| Card abilities (splash, critical, dodge)      | `code/game/manage/special/AbilityOperator.js`                                                                 |
| Bot                                           | `code/game/bot/AI2.js`, `code/game/ways/BotWaysAStar.js`                                                      |
| Match loop and rules                          | `code/game/Game.js`, `code/game/GameConfig.js`                                                                |
| Drawing the match, camera, screen shake       | `code/game/scene/`, `code/game/scene/SceneCamera.js`                                                          |
| Menus and popups                              | `code/gui/menu/`, `code/gui/popups/`                                                                          |
| Player's save: cards, decks, coins            | `code/collections/user/`, `code/main/SavesManager.js`                                                         |
| Config loading                                | the other folders in `code/collections/`                                                                      |
| Switching screens, starting a match           | `code/main/ProcessManager.js`                                                                                 |
| Chat, quests, leagues, replays, online client | `v1.1.9/code/`. Read only, it does not run.                                                                   |

Card IDs: `h` is human and `o` is orc. `hb_archer` is the barracks, `hu_archer` the troop it makes, `ht_archer` a tower, `h_castle` and `h_mine` the rest.

An asset path in the code, such as `graph/animations/v1/game/units/humanArcher.json`, is `assets/spine/game/units/humanArcher.json` here. `ROUTES` in `tools/play/serve.mjs` has the full mapping. Sprites are named by frame (`gameMenu_emojiBack.png`), so search for the frame name in `assets/spritesheets/**/*.json`.

## Control the running game

The page has a `lak` object (`tools/play/Main.js`). Use it in the browser console, or in `shot` as `js:` steps:

```sh
pnpm shot .scratch/shots battle wait:5000 640,360 '300,400>500,400' 'js:lak.game.clientSession'
```

`battle` starts a match with a fixed seed, so runs are comparable. A `js:` step prints its result, which has to be small: returning `lak.game` itself crashes the page. `x,y` clicks and `x,y>x,y` drags, in a 1280x720 window.

```js
lak.user.resources.append(1, 5000); // menu coins
lak.Collections.cards.deck.forEach(
  (id) => lak.user.cards.getById(id) || lak.user.cards.addCard(id),
); // all cards
lak.ProcessManager.setMode(lak.AppMode.MENU_SHOP); // open a menu, see code/main/AppMode.js
lak.battle(
  lak.Collections.campaigns.getById("chapter_1").getLevel(3),
  lak.LocationMode.CAMPAIGN,
);
Object.values(lak.game.players)
  .find((p) => p.isOwner)
  .setCoins(5000); // coins in the match
```

## Traps

- Names of parameters and local variables are guesses and can mislead. Trust what the code does. Class, method and property names are original.
- The original has misspellings, so search for `scenary`, `reources`, `BaseCycleBahavior` and `isGloballyHided`.
- Distances are in px: a tile is 100. Times are in ms, and `moveSpeed` is px per 1/60 s.
- Combat looks random because troops search tile by tile and walk off centre. Read `docs/combat.md` before calling it a bug.
- Troops are drawn at 0.75 of the size in `UnitItem.js`, see `tools/play/Main.js`. The original build has them too big.
- "PvP" is a bot. No online play exists in `code/`.
- `config/` JSON is parsed strictly, so no comments and no trailing commas. If the game shows a loading error, the terminal names the broken or missing file.
