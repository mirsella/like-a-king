# Like A King

Decompiled code, config, art and sounds of the game Like A King. It runs from this repo, so you can change something and play it:

```sh
pnpm install
pnpm play
```

- **Change or search something:** [`AGENTS.md`](AGENTS.md) has the commands and where everything is. It is written for coding agents, and works for people too.
- **How combat works** (attack range, hitboxes, area of effect, screen shake): [`docs/combat.md`](docs/combat.md)

## Contents

| Folder | What is in it |
|---|---|
| [`code/`](code) | Decompiled game code, one readable file per original module |
| [`web/`](web) | The page around the game: loader, provider, ads, analytics and Yandex connector. The original files, which were never minified, and the libraries they load in `lib/`. |
| [`config/`](config) | Game config: cards, levels, campaign, economy, seasons, texts |
| [`stats/`](stats) | Card and troop tables generated from `config/`. Start with [`cards_summary.md`](stats/cards_summary.md). |
| [`assets/`](assets) | Audio, fonts, images, Spine skeletons and TexturePacker sheets |
| [`v1.1.9/`](v1.1.9) | The old online version with chat, quests, leagues, cups and replays. Only what the current version does not have. |
| [`docs/`](docs) | Findings about how the game works |
| [`tools/`](tools) | Local play, combat experiments, the decompiler and the stats generator |

## Versions

- Code and config: Yandex web build `scr=19`, `cnf=820`, online on 2026-12-22
- Poki serves its own build of the same code, `scr=19`, `cnf=821`. Compared with the one here, matches after the tutorial last 300 or 500 seconds instead of 600, there is no wait between ads, sounds are `.mp3`, nothing is saved outside the browser, and troops are drawn smaller (see [Local play](#local-play)). Cards and combat are the same.
- Art and sounds: Android APK 1.1.23, which has them at full size. The web builds only serve art at 0.7 scale.

The server code is not included. The game's servers are offline and it was never shipped to players.

## Is PvP real?

Not in any web build we have (Yandex, Poki, Minijuegos). "To Battle" starts a match in P2P mode, but `code/collections/world/locations/LocationMode.js` hardcodes that mode as local and the opponent is the bot `code/game/bot/AI2.js` with a random name. This is not a setting that could be switched back on: the online client is gone from the code. On Poki, a battle still starts and runs with the network disconnected.

It was real in 1.1.9 (October 2019), which connected to a game server over a WebSocket and had a waiting room and friend duels. A four-player arena mode is defined, but nothing in the client starts it. Its league and cup tables also contained bots, marked `[bot]` only for the developers' own accounts. Whether the server also used bots as opponents is unknown.

Android versions 1.1.10 to 1.1.23 downloaded their code from servers that no longer exist, so we cannot tell which one dropped PvP.

## The old online version

Android APK 1.1.9 is the last version we found that has the whole game inside, including the online features that were removed later. `v1.1.9/` sits next to the current version and holds only what differs:

- `v1.1.9/code/`: 222 modules that only exist in 1.1.9, and 210 that also exist in `code/` but changed. To compare one, open the same path in both folders.
- 85 modules are the same in both versions, apart from small differences, and are only in `code/`. The old modules import them from there. Those shared modules import the current version of everything else, so read this tree, do not run it.
- `v1.1.9/app/`: the page and the Android, Facebook, Google Play and VK connectors.
- `v1.1.9/assets/`: art and sounds that `assets/` does not have, under their original paths. 37 files that are also in `assets/` are links to it, so each skeleton stays complete.
- `REMOVED` replaces an analytics key and a push notification ID in `app/js/operator.js`, and the developers' personal account IDs in `code/collections/user/UserData.js`.

| Feature | Where, under `v1.1.9/code/` |
|---|---|
| Chat | `gui/menu/chatMenu/` |
| Quests | `collections/quests/`, `collections/user/userQuests/`, `gui/popups/templates/questPopup/` |
| Leagues | `collections/league/`, `gui/menu/leaguesMenu/` |
| Cups | `collections/cups/`, `gui/menu/cupMenu/` |
| Replays | `replays/`, `collections/replays/`, `gui/menu/replaysMenu/` |
| Friends, invites, sharing | `soc/`, `collections/user/userSocial/`, `collections/shares/`, `gui/popups/templates/invitePopup/` |
| Loyalty rewards | `collections/loyalty/` |
| World map | `worldMap/`, `gui/menu/mapMenu/` |
| Clans | `gui/menu/clansMenu/`, which is only an "in development" message |
| Online client | `connect/`, `com/valsap/net/connect/` |

In 1.1.9 the server computes the fights and the client only shows them. Its config was downloaded from the company's servers, so it is not included.

## Reading the code

- **Original:** file paths, class, method and property names, strings, numbers and logic.
- **Guessed:** names of parameters and local variables. The build does not contain them, so the decompiler infers them from how each value is used. `unnamed` means it found nothing. Do not trust a local name over the code around it.
- **Lost:** comments and TypeScript types.

The current version was bundled again and run offline next to the original. It boots into the same match, and logged combat tests (range, splash, moving targets, screen shake) gave the same results.

## Assets

- `assets/spine/scale-0.7/` holds the two skeletons that have no full-size version: the plague tower, and the newer peasant rig used by the web build. The APK's own peasant is in `assets/spine/game/units/`.
- `assets/images/languages/` has the German and Turkish flags, cut from the web build's half-size sheet.
- `campaign-v1-0.json` had its own, taller `campaignMenu_closeBack.png`, which clashed with the one in `main-1-v1.json` that the code expects. That frame is removed.
- `arrowSkeleton` is not included because it is an exact copy of `arrow`.
- The code loads assets by their original paths. `ROUTES` in `tools/play/serve.mjs` maps them to this repo.

## Local play

`pnpm play` builds `code/` and serves it with `config/`, `assets/` and `web/`. It works offline. Compared with the real site:

- The art is the APK's full-size version, not the web's 0.7 scale.
- Troops are drawn at 0.6 of their art. Build 19 uses 0.8 (`code/game/scene/items/UnitItem.js`), which makes them a third bigger than in the Poki, Minijuegos and older Yandex builds, and their health bar covers their head. `tools/play/Main.js` corrects it, so `code/` keeps the original number.
- `tools/play/sdk.js` stands in for Yandex: no ads, and ad rewards are given at once.
- New saves skip the tutorial.

`pnpm lab` runs combat experiments like the ones behind `docs/combat.md`.

## Decompiling

Decompile a build. The original bundles are not in this repo. Build 19 came from `https://app-140656.games.s3.yandex.net/140656/sanz7sup5jvyxn2tbva0htnqji6191c8/scr/` (`main.js` SHA-256 `fa8121b2aa4a71fd0b3d32da99d8cb4b8fb4b0170aae0d660cef9269652d8de9`). Version 1.1.9 came from `assets/www/scr/Main.js` in its APK (SHA-256 `02f4615d78e3ec15945c7d27f17c8ce09a97d553736a112a68a1772722e9d8ca`), which needs no `FrameModule`.

```sh
pnpm decompile OUT_DIR main.js FrameModule=frame.js
```

`OUT_DIR` is deleted first. The decompiler stops with an error if a module's exports, names, literals or statements no longer match the original. `pnpm bundle code OUT_DIR` does the reverse and bundles `code/` back into `main.js` and `frame.js`.
