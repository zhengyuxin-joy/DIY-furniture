import {
  availableDrawerStackHeight,
  calculateCabinet,
  computeDrawerHeights,
  computeSingleDrawer,
  fitDrawerHeightsProportional,
  EXAMPLE_INPUT,
  layoutDrawersAndRails,
  matchesExampleBom,
} from "./calculator";
import { buildProfileCutTable } from "./profileMachining";
import { buildProfileCutList } from "./export";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(
  availableDrawerStackHeight(EXAMPLE_INPUT) === 512.5,
  "stack height deducts frame 40 and gaps per §6",
);

const proportionalHeights = computeDrawerHeights({
  ...EXAMPLE_INPUT,
  drawerHeightMode: "proportional",
  bottomDrawerWeight: 2,
});
assert(proportionalHeights[0] === 205, "prop bottom drawer at 590H");
assert(proportionalHeights[1] === 102.5, "prop upper drawer");

const tallInput = { ...EXAMPLE_INPUT, height: 640 };
const tallAvail = availableDrawerStackHeight(tallInput);
const tallHeights = computeDrawerHeights({
  ...tallInput,
  drawerHeightMode: "proportional",
  bottomDrawerWeight: 2,
});
assert(
  Math.abs(tallHeights.reduce((s, h) => s + h, 0) - tallAvail) < 0.05,
  "proportional heights fill available when H grows",
);

const tallManualInput = { ...EXAMPLE_INPUT, height: 700 };
const tallManualAvail = availableDrawerStackHeight(tallManualInput);
const fittedManual = fitDrawerHeightsProportional(
  EXAMPLE_INPUT.drawerHeights,
  tallManualAvail,
);
assert(
  Math.abs(fittedManual.reduce((s, h) => s + h, 0) - tallManualAvail) < 0.05,
  "manual preset scales to fill net height when H changes",
);
assert(
  Math.abs(fittedManual[0] / fittedManual[1]! - 2) < 0.15,
  "manual scale keeps bottom:upper ratio ~2:1",
);

const result = calculateCabinet(EXAMPLE_INPUT);

assert(matchesExampleBom(result), "example BOM should match reference drawing");
assert(result.frame.barAlongWidth === 300, "width bar length");
assert(result.frame.barAlongLength === 480, "length bar length");
assert(result.frame.lengthBarCount === 10, "length bar count");
assert(result.drawer.outerWidth === 274, "drawer outer width");
assert(result.drawer.outerDepth === 520, "drawer outer depth");

const smallPanels = computeSingleDrawer(274, 520, 102.5).filter(
  (l) => l.category === "panel",
);
const front = smallPanels.find((l) => l.name.includes("前/后"));
const side = smallPanels.find((l) => l.name.includes("侧板"));
const bottom = smallPanels.find((l) => l.name.includes("底板"));
assert(front?.spec === "252 × 76.5 mm", "front panel per drawing §14");
assert(side?.spec === "498 × 76.5 mm", "side panel per drawing §14");
assert(bottom?.spec === "498 × 252 mm", "bottom panel per drawing §14");
assert(
  [front, side, bottom].every((p) => p?.note?.includes("四角各切")),
  "all panel types need 4 corner notches per §13",
);

const cornerSlot = result.lines.find((l) => l.name.includes("内置角槽"));
const tnut = result.lines.find(
  (l) => l.name.includes("2020 滑块螺母") && l.spec.includes("托梁"),
);
assert(cornerSlot?.quantity === 28, "internal corner slots 28");
assert(tnut?.quantity === 24, "slide T-nuts on rails only 24");
assert(
  !result.lines.some(
    (l) => l.name.includes("滑块螺母") && l.spec.includes("角件"),
  ),
  "no T-nuts for corner slots",
);

const cubes = result.lines
  .filter((l) => l.name.includes("方形三通"))
  .reduce((s, l) => s + l.quantity, 0);
assert(cubes === 32, "8 cubes per drawer × 4");
assert(
  !result.lines.some(
    (l) => l.name.includes("M4") && l.spec.includes("三通"),
  ),
  "cube screws bundled with connectors",
);

const profileTable = buildProfileCutTable(buildProfileCutList(result.lines));
const post = profileTable.find((r) => r.name.includes("立柱"));
const vert175 = profileTable.find(
  (r) => r.name.includes("竖向") && r.lengthMm === 175,
);
const frontBar = profileTable.find((r) => r.name.includes("抽面"));
assert(post?.operation === "攻丝" && post.machiningSiteCount === 4, "M6 tap 4 posts");
assert(
  vert175?.machiningSiteCount === 8,
  "4 large vertical bars × 2 ends",
);
assert(frontBar?.operation === "钻孔", "front width bar holes");

const layout = layoutDrawersAndRails(
  [205, 102.5, 102.5, 102.5],
  10,
  7.5,
);
assert(layout.railBottomY[0] === 30, "first rail above bottom frame (20+10)");
assert(
  layout.drawerBottomY[0] === 32.5,
  "1515/2020 centerline align (30 + (20-15)/2)",
);
assert(
  result.layout.railHeightsFromBottom[0] === 30,
  "layout exported to result",
);

const vertSmall = result.lines.filter(
  (l) => l.category === "drawer" && l.name.includes("竖向") && l.spec === "72.5 mm",
);
const vertLarge = result.lines.filter(
  (l) => l.category === "drawer" && l.name.includes("竖向") && l.spec === "175 mm",
);
assert(
  vertSmall.reduce((s, l) => s + l.quantity, 0) === 12,
  "12× 72.5 vertical for 3 small drawers",
);
assert(
  vertLarge.reduce((s, l) => s + l.quantity, 0) === 4,
  "4× 175 vertical for 1 large drawer",
);

console.log("calculator.test.ts: all assertions passed");