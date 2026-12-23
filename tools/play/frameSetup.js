import { FrameScene } from "../../code/gui/FrameScene.js";

// Full-size art instead of the web's small art.
FrameScene.SIZE_07 = FrameScene.SIZE_1;

// Frame.js drops the reason when the game fails to load, so print it.
const original = window.requirejs;
window.requirejs = Object.assign((names, done, failed) => original(names, done, (error) => {
  console.error(error);
  failed(error);
}), original);
