import {
  calculateCabinet,
  computeDrawerHeights,
  EXAMPLE_INPUT,
  matchesExampleBom,
} from "./calculator";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

const result = calculateCabinet(EXAMPLE_INPUT);

assert(matchesExampleBom(result), "example BOM should match reference drawing");
assert(result.frame.barAlongWidth === 300, "width bar length");
assert(result.frame.barAlongLength === 480, "length bar length");
assert(result.frame.lengthBarCount === 10, "length bar count");
assert(result.drawer.outerWidth === 274, "drawer outer width");
assert(result.drawer.outerDepth === 520, "drawer outer depth");

const prop = computeDrawerHeights({
  ...EXAMPLE_INPUT,
  drawerHeightMode: "proportional",
  drawerCount: 4,
  bottomDrawerWeight: 2,
});
assert(prop.length === 4, "proportional count");
assert(prop[0] > prop[1], "bottom drawer taller");
const sum = prop.reduce((a, b) => a + b, 0);
assert(Math.abs(sum - 552.5) < 0.2, "proportional sum uses available stack");

const equal = computeDrawerHeights({
  ...EXAMPLE_INPUT,
  drawerHeightMode: "equal",
  drawerCount: 4,
});
assert(equal.every((h) => h === equal[0]), "equal heights");

console.log("calculator.test.ts: all assertions passed");