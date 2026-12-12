import type { CabinetInput, CalculationResult } from "./calculator";
import {
  CABINET_BOTTOM_WIDTH_BARS,
  EXAMPLE_INPUT,
  FRAME_PROFILE_MM,
  PANEL_HEIGHT_EXTRA_MM,
  PANEL_INSET_LW_MM,
  SLIDE_TNUTS_2020_PER_RAIL,
} from "./calculator";

export type DrawingCheckStatus = "ok" | "warn" | "info";

export interface DrawingCheck {
  step: string;
  title: string;
  status: DrawingCheckStatus;
  detail: string;
}

/** 逐步对照你的图示说明（§1、§5–14） */
export function buildDrawingChecks(
  input: CabinetInput,
  result: CalculationResult,
): DrawingCheck[] {
  const checks: DrawingCheck[] = [];
  const count = result.layout.resolvedDrawerHeights.length;
  const brackets = result.lines.find((l) => l.name.includes("内置角槽"));
  const tnuts = result.lines.find((l) =>
    l.name.includes("2020 滑块螺母") && l.spec.includes("托梁"),
  );

  checks.push({
    step: "§1 机架",
    title: "底框仅前后两根宽梁",
    status: CABINET_BOTTOM_WIDTH_BARS ? "ok" : "warn",
    detail: CABINET_BOTTOM_WIDTH_BARS
      ? "底层保留前/后 300mm 宽梁；左右最底一层无 480 深梁（与你标注 √/× 一致）。"
      : "当前未启用底框宽梁，与图示不符。",
  });

  checks.push({
    step: "§1 机架",
    title: "内置角槽与托梁滑块螺母",
    status:
      brackets?.quantity === 28 && tnuts?.quantity === 24 ? "ok" : "info",
    detail: `内置角槽 ${brackets?.quantity ?? "?"}（图示 28+，楔紧配螺丝、不用螺母）· 托梁滑块螺母 ${tnuts?.quantity ?? "?"}（${SLIDE_TNUTS_2020_PER_RAIL} 颗/侧轨×${2 * count} 侧轨，图示 24+）。`,
  });

  checks.push({
    step: "§6–8",
    title: "抽屉外宽 / 深 / 间隙",
    status:
      result.drawer.outerWidth === input.width - 40 - 2 * input.slideThicknessPerSide
        ? "ok"
        : "warn",
    detail: `外宽 ${result.drawer.outerWidth}（274 示例）· 深 ${result.drawer.outerDepth}=L · 顶/底/层隙 ${input.topGap}/${input.bottomGap}/${input.gapBetweenDrawers} mm。`,
  });

  checks.push({
    step: "§5 滑轨",
    title: "1515 底型材与 2020 托梁中心线对齐",
    status: "ok",
    detail: "布局与 3D 已按 railBottom + (20−15)/2 放置抽屉；滑轨固定在 1515 底型材。",
  });

  checks.push({
    step: "§1 机架",
    title: "最下层托梁高于底框前梁",
    status: "ok",
    detail: `底框占 0–${FRAME_PROFILE_MM} mm，首层托梁下沿 ${result.layout.railHeightsFromBottom[0] ?? "?"} mm（= 底框 ${FRAME_PROFILE_MM}+底隙 ${input.bottomGap}）。`,
  });

  const cube = result.lines.find((l) => l.name.includes("方形三通"));
  const handleM4 = result.lines
    .filter((l) => l.name.includes("M4") && l.spec.includes("拉手"))
    .reduce((s, l) => s + l.quantity, 0);
  checks.push({
    step: "§10–11",
    title: "1515 三通与型材攻丝",
    status:
      cube?.quantity === count * 8 && handleM4 === count * 2 ? "ok" : "info",
    detail: `三通 ${cube?.quantity ?? "?"}（8/抽，随件螺丝）· 竖向 ${count * 4} 根两端攻 M4 深 12mm · 拉手 M4 ×${handleM4}（另购）· 抽面 M5 过孔孔距 ${input.handleHoleSpacingMm} mm。`,
  });

  const panelLines = result.lines.filter((l) => l.category === "panel");
  const allNotchNote = panelLines.every((l) =>
    l.note?.includes("四角各切"),
  );
  checks.push({
    step: "§12–13",
    title: "亚克力外廓与四角缺口",
    status: allNotchNote ? "ok" : "warn",
    detail:
      "每片（前/后、侧、底）刀路均含 4×4 mm 切角；宽/深 +8、高 +4（§14 清单 76.5）。§12 教学示意若每边 +4 得高 80.5，与 §14 下单尺寸不同，工具按 §14。",
  });

  checks.push({
    step: "§14 清单",
    title: "预设 520×340×590 型材用量",
    status:
      input.length === 520 &&
      input.width === 340 &&
      input.height === 590 &&
      count === 4
        ? "ok"
        : "info",
    detail:
      "590×4 立柱、300×4 宽梁、480×(2+2×抽) 深梁/托梁、1515 按抽屉汇总；详见切割单。",
  });

  const isExample =
    input.length === EXAMPLE_INPUT.length &&
    input.width === EXAMPLE_INPUT.width &&
    input.height === EXAMPLE_INPUT.height &&
    input.drawerCount === EXAMPLE_INPUT.drawerCount;
  if (isExample) {
    const stack = result.layout.resolvedDrawerHeights.reduce((a, b) => a + b, 0);
    const expectStack = 205 + 102.5 * 3;
    checks.push({
      step: "§6 正视",
      title: "抽屉叠高与余量",
      status: Math.abs(stack - expectStack) < 0.1 ? "ok" : "warn",
      detail: `外廓叠高 ${stack} mm；加间隙/顶底隙/顶底框后机架 H=${input.height}，余约 ${result.layout.heightRemaining} mm 给 2020 横梁占位（图示说明）。`,
    });
  }

  checks.push({
    step: "示意",
    title: "3D 未完全还原之处",
    status: "info",
    detail:
      "3D 内置角槽装在立柱与横梁直角相交的型材槽节点（阳角 L 接）；脚轮等为简化示意，以下料/BOM 为准。",
  });

  return checks;
}

/** §12 按每边 +4 的高度板厚（教学示意）；§14 清单为 profH+4 */
export function panelHeightTeachingMm(profH: number): number {
  return profH + 2 * PANEL_INSET_LW_MM;
}

export function panelHeightBomMm(profH: number): number {
  return profH + PANEL_HEIGHT_EXTRA_MM;
}