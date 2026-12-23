// Entry point of the local `main.js`: the original game plus what it needs to run from this repo.
// Everything that is only for local play belongs here, so that code/ stays the game's own code.
import { Collections } from "../../code/collections/Collections.js";
import { CampaignsCollection } from "../../code/collections/campaigns/CampaignsCollection.js";
import { Textures } from "../../code/collections/textures/Textures.js";
import { UserData } from "../../code/collections/user/UserData.js";
import { UserCampaignLevelState } from "../../code/collections/user/userCampaigns/UserCampaignItem.js";
import { LocationMode } from "../../code/collections/world/locations/LocationMode.js";
import { UnitItem } from "../../code/game/scene/items/UnitItem.js";
import { Main as OriginalMain } from "../../code/Main.js";
import { AppMode } from "../../code/main/AppMode.js";
import { ProcessManager } from "../../code/main/ProcessManager.js";
import { startLab } from "./lab.js";

// Full-size art is spread over more sheets than the web's small art, and lacks two flags.
Textures.INTERFACES["07"].push(
  ...[2, 3, 4, 5, 6].map((n) => ({ name: `main${n}`, srcurl: `graph/sheets/main/main-${n}-v%s.json` })),
  { name: "campaign", srcurl: "graph/sheets/campaign/campaign-v%s-0.json" },
  { name: "langDeutsch.png", srcurl: "images/languages/langDeutsch@0.5x.png" },
  { name: "langTr.png", srcurl: "images/languages/langTr@0.5x.png" },
);

// A new save skips the tutorial. Open /new?tutorial to play it.
if (!new URLSearchParams(location.search).has("tutorial")) {
  UserData.TUTORIAL = [];
  const done = { state: UserCampaignLevelState.DONE };
  CampaignsCollection.prototype.getReg = function () {
    return { ...this.reg, tutorial: { levels: { 1: done, 2: done, 3: done, 4: done } } };
  };
}

// This build draws troops at 0.8, a third bigger than the other builds (0.6), so big that their health bar
// covers their head. Scaling what UnitItem.js asks for keeps edits to its number working.
const initUnit = UnitItem.prototype.init;
UnitItem.prototype.init = async function (id) {
  this.skin.scale *= 0.6 / 0.8;
  await this.skin.setOptScale(this.skin.direction);
  await initUnit.call(this, id);
};

export class Main extends OriginalMain {
  async init(screen, scene, config) {
    try {
      // Load all art up front, so the lab can place any card in any match.
      await super.init(screen, scene, { ...config, partLoad: false });
    } catch (error) {
      console.error(error); // Frame.js drops it.
      throw error;
    }
  }
}

/** Makes `Math.random` repeatable, so the same seed gives the same map, opponent and fight. */
function seed(n = 1) {
  Math.random = () => (n = (Math.imul(n, 1103515245) + 12345) & 0x7fffffff) / 0x80000000;
}

/** Does what the "To Battle" button does, and waits until the match runs. */
async function battle(level = Collections.campaigns.getTraining(), mode = LocationMode.P2P) {
  await ProcessManager.instance.prepareScenary(level, mode);
  const deadline = Date.now() + 60_000;
  while (!(ProcessManager.game.clientSession > 0)) {
    if (Date.now() > deadline) throw new Error("The match did not start within 60 s");
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

// For the browser console, shot.mjs and lab.mjs.
window.lak = {
  AppMode, Collections, LocationMode, ProcessManager,
  battle, seed, startLab,
  get game() {
    return ProcessManager.game;
  },
  get user() {
    return ProcessManager.user;
  },
};
