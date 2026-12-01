import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../lib/recorded-audio.ts", import.meta.url), "utf8");
const {outputText} = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}});
const players = [];
let session = () => Promise.resolve("token");
const modules = {
  react: {
    useCallback: fn => fn,
    useEffect: () => {},
    useRef: current => ({current}),
    useState: initial => [initial, () => {}],
  },
  "expo-router": {useFocusEffect: () => {}},
  "react-native": {AppState: {currentState: "active", addEventListener: () => ({remove(){}})}},
  "expo-audio": {
    setAudioModeAsync: async () => {},
    createAudioPlayer: () => {
      const player = {
        calls: [],
        addListener(_, listener) {this.listener = listener; return {remove: () => this.calls.push("unsubscribe")};},
        play() {this.calls.push("play");},
        pause() {this.calls.push("pause");},
        remove() {this.calls.push("remove");},
      };
      players.push(player);
      return player;
    },
  },
  "./api": {API: "https://example.test"},
  "./session": {getSession: () => session()},
};
const exports = {};
vm.runInNewContext(outputText, {exports, require: name => modules[name], setTimeout, clearTimeout});
const first = exports.useRecordedAudio();
const second = exports.useRecordedAudio();
const path = "/api/voice-guidance?id=1";

// Rapid taps while loading create at most one native player.
await Promise.all([first.play(path), first.play(path), first.play(path)]);
assert.equal(players.length, 1);
assert.deepEqual(players[0].calls, ["play"]);

// Stop is immediate, idempotent and explicitly pauses before removal.
first.stop();
first.stop();
assert.deepEqual(players[0].calls, ["play", "unsubscribe", "pause", "remove"]);
players[0].listener({playing: true});
assert.equal(players.length, 1);

// Stop during asynchronous authentication prevents delayed playback.
let resolveSession;
session = () => new Promise(resolve => {resolveSession = resolve;});
const pending = first.play(path);
first.stop();
resolveSession("token");
await pending;
assert.equal(players.length, 1);

// Starting a different screen releases the previous player first.
session = () => Promise.resolve("token");
await first.play(path);
await second.play(path);
assert.deepEqual(players[1].calls, ["play", "unsubscribe", "pause", "remove"]);
assert.deepEqual(players[2].calls, ["play"]);
second.stop();
assert.deepEqual(players[2].calls, ["play", "unsubscribe", "pause", "remove"]);
console.log("Native audio ownership and stop regression checks passed");
