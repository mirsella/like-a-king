// A fight without players, bots or real time: place cards, advance the clock by hand and read what happened.
import { Collections } from "../../code/collections/Collections.js";
import { CampaignsCollection } from "../../code/collections/campaigns/CampaignsCollection.js";
import { LocationMode } from "../../code/collections/world/locations/LocationMode.js";
import { GameConfig } from "../../code/game/GameConfig.js";
import { GameActionData } from "../../code/game/manage/GameActionData.js";
import { GameActionMode } from "../../code/game/manage/GameActionMode.js";
import { GameItemState } from "../../code/game/scene/items/GameItemState.js";

const FRAME_MS = 1000 / 60;

/** Starts a match on the first tutorial map (15x9 tiles of 100 px), empties it and stops its clock. */
export async function startLab() {
  const level = Collections.campaigns.getById(CampaignsCollection.TUTORIAL_CAMPAIGN).getLevel(CampaignsCollection.TUTORIAL_1);
  await lak.battle(level, LocationMode.TUTORIAL);

  const { game } = lak;
  game.getNextTick = async () => {};
  game.scenaryCompleteCheck = async () => {}; // Losing a castle does not end the match.
  await new Promise((resolve) => setTimeout(resolve, 500)); // Let the tick that is already running finish.
  game.ai = [];
  game.clientSession = 1000;
  lak.seed(); // Only now, because the match so far ran in real time and used a varying number of random values.

  const players = Object.values(game.players).filter((player) => !player.isNeutral());
  const me = players.find((player) => player.isOwner);
  const foe = players.find((player) => !player.isOwner);
  me.power = foe.power = 1; // Damage is multiplied by attacker power / target power.

  const items = () => Object.values(game.scene.getStack());
  const act = (item, mode, params) => item.onAction(new GameActionData(item.owner.uid, mode, params));

  const lab = {
    game,
    me,
    foe,
    /** Every action since the last `clear`: `{ t, mode, id, target, value, from, distance }`, with `t` in ms. */
    log: [],
    start: game.clientSession,

    /** A card's stats at a level, for example `card("hu_archer", 3).attackRange`. */
    card: (id, level = 1) => Collections.cards.getById(id, level),

    /** Distance between two items in px, centre to centre. */
    distance: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),

    /** Places a card on a tile, `shiftX`/`shiftY` px off its centre. It stands still until told otherwise. */
    async add(owner, id, level, tileX, tileY, shiftX = 0, shiftY = 0) {
      const item = await game.addItem(owner.uid, id, level, tileX, tileY);
      Object.assign(item, { shiftX, shiftY, x: item.x + shiftX, y: item.y + shiftY });
      item.checkGuide();
      await item.setState(GameItemState.BASE);
      return item;
    },

    /** Sends a unit along a list of `[x, y]` tiles. It fights what it meets. */
    walk: (item, tiles) => act(item, GameActionMode.PATROL, { way: tiles.map(([x, y]) => game.scene.grid.getTile(x, y)), startTime: game.clientSession, pt: 1 }),

    /** Makes a tower look for enemies. */
    guard: (item) => act(item, GameActionMode.TOWER, {}),

    /** Advances the fight by `ms`, or until `done()` is true. Returns whether it became true. */
    async step(ms, done) {
      for (const end = game.clientSession + ms; game.clientSession < end; ) {
        game.serverSession = game.clientSession += FRAME_MS;
        for (const item of items()) {
          if (!item.destroyed) await item.onTick(FRAME_MS, FRAME_MS / GameConfig.GAMEPLAY_FPS, game.clientSession);
        }
        if (done?.()) return true;
      }
      return false;
    },

    /** Removes everything from the map and empties the log. */
    async clear() {
      for (const item of items()) {
        await game.scene.stack.removeItem(item.getOwnerUID(), item);
        await item.view.removeObject(item);
      }
      lab.log.length = 0;
      lab.start = game.clientSession;
    },
  };

  const makeAction = game.makeAction.bind(game);
  game.makeAction = (uid, mode, params) => {
    const { id, value } = params;
    const target = params.target?.id ?? params.target;
    const entry = { t: Math.round(game.clientSession - lab.start), mode: mode.key, id, target, value, from: params.from?.id ?? params.from };
    if (mode === GameActionMode.START_ATTACK) entry.distance = lab.distance(game.scene.getItemById(id), game.scene.getItemById(target));
    lab.log.push(entry);
    return makeAction(uid, mode, params);
  };

  await lab.clear();
  return lab;
}
