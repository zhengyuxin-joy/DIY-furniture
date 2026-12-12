import { notchedPanelPath } from "./panelCut";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

const path = notchedPanelPath(252, 76.5, 4);
assert(path.startsWith("M 4 0"), "notch inset top-left");
assert(path.includes("L 248 0"), "top edge between notches");
assert(path.includes("L 252 4"), "top-right notch");

console.log("panelCut.test.ts: ok");