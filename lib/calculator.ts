import { panelCornerNotchNote } from "./panelCut";

/**
 * 铝型材抽屉柜 BOM 计算 — 规则来自你的图纸：
 * - 机架：2020，立柱贯穿 H，横梁宽向 W-40、深向 L-40
 * - 抽屉：1515，型材长度 = 外尺寸 - 30（两端各 15 三通）
 * - 亚克力：长宽方向 +8（槽深 4×2），高度方向 +4；**每片**四角各切 4×4 缺口
 */

export const FRAME_PROFILE_MM = 20;

/** 底框：最底层仅前后两根宽梁（√）；底层左右不设深向横梁（×） */
export const CABINET_BOTTOM_WIDTH_BARS = true;
/** 布局/侧视图用：底框占用 20mm 纵高 */
export const CABINET_HAS_BOTTOM_HORIZONTAL_FRAME = CABINET_BOTTOM_WIDTH_BARS;

/** 图纸：2020 内置角槽（楔紧槽内，随件配螺丝、不用滑块螺母）、1515 三通、滑轨紧固 */
export const DRAWER_CUBE_COUNT = 8;
export const SCREWS_M4_PER_HANDLE = 2;
export const SLIDE_TNUTS_2020_PER_RAIL = 3;
export const SLIDE_TNUTS_1515_PER_DRAWER = 4;

/**
 * 图纸：底隙在底框 2020 之上；最下层滑道托梁略高于底框前横梁。
 * 返回每层抽屉外廓底边、滑道托梁底边（自机架内底 0 起算，mm）。
 */
/** 示范：抽屉底部 1515 与托梁 2020 的中心线对齐（滑轨固定在 1515 底型材上） */
export function drawerOuterBottomYAlignedToRail(railBottom: number): number {
  return (
    railBottom +
    (FRAME_PROFILE_MM - DRAWER_PROFILE_MM) / 2
  );
}

export function layoutDrawersAndRails(
  resolvedHeights: number[],
  bottomGap: number,
  gapBetweenDrawers: number,
): { drawerBottomY: number[]; railBottomY: number[] } {
  const drawerBottomY: number[] = [];
  const railBottomY: number[] = [];
  let railBottom = CABINET_BOTTOM_WIDTH_BARS
    ? FRAME_PROFILE_MM + bottomGap
    : bottomGap;
  for (let i = 0; i < resolvedHeights.length; i++) {
    railBottomY.push(railBottom);
    drawerBottomY.push(drawerOuterBottomYAlignedToRail(railBottom));
    railBottom +=
      resolvedHeights[i] +
      (i < resolvedHeights.length - 1 ? gapBetweenDrawers : 0);
  }
  return { drawerBottomY, railBottomY };
}
export const DRAWER_PROFILE_MM = 15;
export const CONNECTOR_MM = 15;
/** 宽/深方向：每边嵌入槽约 4mm，板材总长 +8（图纸 244→252、490→498） */
export const PANEL_INSET_LW_MM = 4;
/** 高度方向：图纸清单为 72.5→76.5，总加 4 而非 +8 */
export const PANEL_HEIGHT_EXTRA_MM = 4;
export {
  PANEL_CORNER_NOTCH_MM,
  notchedPanelPath,
  panelCornerNotchNote,
} from "./panelCut";

/** 抽屉外廓高度从下到上排列 */
export type DrawerHeightMode = "manual" | "equal" | "proportional";

export interface CabinetInput {
  /** 深度 / 抽拉方向 L (mm)，例 520 */
  length: number;
  /** 宽度 W (mm)，例 340 */
  width: number;
  /** 机架铝型材高度 H (mm)，不含脚轮，例 590 */
  height: number;
  drawerCount: number;
  drawerHeightMode: DrawerHeightMode;
  /**
   * proportional 模式：最下层抽屉的权重，其余每层为 1。
   * 图纸示例约 205 : 102.5 → 设为 2。
   */
  bottomDrawerWeight: number;
  /** manual 模式使用；equal / proportional 时由算法生成 */
  drawerHeights: number[];
  /**
   * 单侧滑轨留缝 (mm)：柜体净宽与抽屉外廓宽之差的一半。
   * 按滑轨说明书「全长 / 安装间隙」填写，内宽 300、间隙 13 → 抽屉宽 274。
   */
  slideThicknessPerSide: number;
  /** 拉手两孔中心距 (mm)，抽面 1515 宽向型材 M5 过孔 */
  handleHoleSpacingMm: number;
  /** 拉手外形总长 (mm)，采购规格 */
  handleLengthMm: number;
  topGap: number;
  bottomGap: number;
  gapBetweenDrawers: number;
  casterHeight: number;
  /** 小件采购余量（加在内置角槽、托梁滑块螺母等） */
  hardwareSpare: number;
}

export interface BomLine {
  category: "frame" | "drawer" | "hardware" | "panel";
  name: string;
  spec: string;
  quantity: number;
  unit: string;
  note?: string;
}

export interface DrawerGroup {
  outerHeight: number;
  count: number;
}

export interface CalculationResult {
  lines: BomLine[];
  frame: {
    barAlongWidth: number;
    barAlongLength: number;
    vertical: number;
    lengthBarCount: number;
    internalWidth: number;
  };
  drawer: {
    outerWidth: number;
    outerDepth: number;
    groups: DrawerGroup[];
  };
  layout: {
    /** 滑道托梁底边高度（自下往上，与 3D 红梁一致） */
    railHeightsFromBottom: number[];
    /** 抽屉外廓底边（坐在托梁顶面，滑轨底固定） */
    drawerBottomsFromBottom: number[];
    totalHeightWithCasters: number;
    drawerStackHeight: number;
    heightRemaining: number;
    /** H 扣顶/底隙、层间距、顶底框后，可分给各抽屉的外廓高度之和 */
    availableDrawerOuterMm: number;
    /** 当前各抽屉外廓高度之和 */
    drawerOuterSumMm: number;
    /** 实际参与计算的抽屉外廓高度（从下到上） */
    resolvedDrawerHeights: number[];
    drawerHeightMode: DrawerHeightMode;
  };
  warnings: string[];
}

export const EXAMPLE_INPUT: CabinetInput = {
  length: 520,
  width: 340,
  height: 590,
  drawerCount: 4,
  drawerHeightMode: "proportional",
  bottomDrawerWeight: 2,
  drawerHeights: [205, 102.5, 102.5, 102.5],
  slideThicknessPerSide: 13,
  handleHoleSpacingMm: 96,
  handleLengthMm: 106,
  topGap: 5,
  bottomGap: 10,
  gapBetweenDrawers: 7.5,
  casterHeight: 40,
  /** 图纸写 24+ / 28+，预设按精确用量；自行加大作备品 */
  hardwareSpare: 0,
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * 抽屉外廓可分配高度（§6 正视：H 扣除顶/底隙、层间距、顶框与底框 2020）。
 */
export function availableDrawerStackHeight(
  input: Pick<
    CabinetInput,
    | "height"
    | "topGap"
    | "bottomGap"
    | "gapBetweenDrawers"
    | "drawerCount"
  >,
): number {
  const n = Math.max(1, input.drawerCount);
  const frameReserve =
    FRAME_PROFILE_MM +
    (CABINET_HAS_BOTTOM_HORIZONTAL_FRAME ? FRAME_PROFILE_MM : 0);
  return (
    input.height -
    input.topGap -
    input.bottomGap -
    frameReserve -
    input.gapBetweenDrawers * Math.max(0, n - 1)
  );
}

/** 顶/底 2020 框在高度方向占位（§6） */
export function frameVerticalReserveMm(): number {
  return (
    FRAME_PROFILE_MM +
    (CABINET_HAS_BOTTOM_HORIZONTAL_FRAME ? FRAME_PROFILE_MM : 0)
  );
}

/** 把舍入误差补到最后一层，使外廓高合计 = 可分配净高 */
function absorbHeightRounding(
  heights: number[],
  available: number,
): number[] {
  if (heights.length === 0) return heights;
  const out = [...heights];
  const sum = out.reduce((s, h) => s + h, 0);
  const diff = round1(available - sum);
  if (Math.abs(diff) >= 0.05) {
    out[out.length - 1] = round1(out[out.length - 1] + diff);
  }
  return out;
}

/**
 * 按模式生成抽屉外廓高度（从下到上）。
 * equal：均分净高；proportional：底层 weight、其余为 1。
 */
export function computeDrawerHeights(input: CabinetInput): number[] {
  const n = Math.max(1, input.drawerCount);
  if (input.drawerHeightMode === "manual") {
    return input.drawerHeights.length ? input.drawerHeights : [100];
  }

  const available = availableDrawerStackHeight({ ...input, drawerCount: n });
  if (available <= 0) {
    return Array(n).fill(1);
  }

  if (input.drawerHeightMode === "equal") {
    const each = round1(available / n);
    return absorbHeightRounding(Array(n).fill(each), available);
  }

  const bottomW = Math.max(0.1, input.bottomDrawerWeight);
  const totalW = bottomW + Math.max(0, n - 1);
  const heights: number[] = [];
  for (let i = 0; i < n; i++) {
    const w = i === 0 ? bottomW : 1;
    heights.push(round1((available * w) / totalW));
  }
  return absorbHeightRounding(heights, available);
}

/**
 * 手动层高在改 H / 间隙 / 层数后：按当前各层比例缩放到可分配净高（从下到上）。
 */
export function fitDrawerHeightsProportional(
  heightsFromBottom: number[],
  availableMm: number,
): number[] {
  if (heightsFromBottom.length === 0) return heightsFromBottom;
  if (availableMm <= 0) {
    return heightsFromBottom.map(() => 1);
  }
  const sum = heightsFromBottom.reduce((s, h) => s + h, 0);
  if (sum <= 0) {
    const n = heightsFromBottom.length;
    return absorbHeightRounding(
      Array(n).fill(round1(availableMm / n)),
      availableMm,
    );
  }
  const scale = availableMm / sum;
  const scaled = heightsFromBottom.map((h) => round1(h * scale));
  return absorbHeightRounding(scaled, availableMm);
}

function aggregateLines(lines: BomLine[]): BomLine[] {
  const map = new Map<string, BomLine>();
  for (const line of lines) {
    const key = `${line.category}|${line.name}|${line.spec}|${line.note ?? ""}`;
    const prev = map.get(key);
    if (prev) {
      prev.quantity += line.quantity;
    } else {
      map.set(key, { ...line });
    }
  }
  return Array.from(map.values());
}

export type DrawerHardwareOpts = Pick<
  CabinetInput,
  "handleHoleSpacingMm" | "handleLengthMm"
>;

export function computeSingleDrawer(
  outerWidth: number,
  outerDepth: number,
  outerHeight: number,
  hw: DrawerHardwareOpts = {
    handleHoleSpacingMm: EXAMPLE_INPUT.handleHoleSpacingMm,
    handleLengthMm: EXAMPLE_INPUT.handleLengthMm,
  },
): BomLine[] {
  const { handleHoleSpacingMm, handleLengthMm } = hw;
  const profW = outerWidth - 2 * CONNECTOR_MM;
  const profL = outerDepth - 2 * CONNECTOR_MM;
  const profH = outerHeight - 2 * CONNECTOR_MM;

  const panelW = profW + 2 * PANEL_INSET_LW_MM;
  const panelL = profL + 2 * PANEL_INSET_LW_MM;
  const panelH = profH + PANEL_HEIGHT_EXTRA_MM;

  return [
    {
      category: "drawer",
      name: "1515 铝型材（宽向）",
      spec: `${round1(profW)} mm`,
      quantity: 3,
      unit: "根",
    },
    {
      category: "drawer",
      name: "1515 铝型材（宽向·抽面）",
      spec: `${round1(profW)} mm`,
      quantity: 1,
      unit: "根",
      note: `M5 过孔 ×2、孔距 ${handleHoleSpacingMm} mm（§13）`,
    },
    {
      category: "drawer",
      name: "1515 铝型材（深向）",
      spec: `${round1(profL)} mm`,
      quantity: 4,
      unit: "根",
    },
    {
      category: "drawer",
      name: "1515 铝型材（竖向）",
      spec: `${round1(profH)} mm`,
      quantity: 4,
      unit: "根",
      note: "需两端攻 M4 牙，深 12 mm（§10–11）",
    },
    {
      category: "hardware",
      name: "方形三通连接件",
      spec: "1515",
      quantity: 8,
      unit: "个",
      note: "无顶丝限位款；随件配紧固螺丝，不需另购",
    },
    {
      category: "hardware",
      name: "M4 内六角螺丝",
      spec: "固定拉手",
      quantity: SCREWS_M4_PER_HANDLE,
      unit: "颗",
      note: "正面宽型材 M5 过孔装 M4",
    },
    {
      category: "hardware",
      name: "拉手",
      spec: `${handleLengthMm}mm / 孔距 ${handleHoleSpacingMm}mm`,
      quantity: 1,
      unit: "个",
      note: "正面宽型材开 M5 孔装 M4 螺丝",
    },
    {
      category: "hardware",
      name: "滑轨",
      spec: "一副（侧装底固定）",
      quantity: 1,
      unit: "副",
      note: "随副配紧固螺丝（柜体侧+抽屉侧），不需另购螺丝",
    },
    {
      category: "hardware",
      name: "1515 滑块螺母",
      spec: "预装入底部深向型材",
      quantity: SLIDE_TNUTS_1515_PER_DRAWER,
      unit: "个",
      note: "每副约 4 颗；螺丝由滑轨套装提供",
    },
    {
      category: "panel",
      name: "5mm 亚克力（前/后）",
      spec: `${round1(panelW)} × ${round1(panelH)} mm`,
      quantity: 2,
      unit: "片",
      note: panelCornerNotchNote(),
    },
    {
      category: "panel",
      name: "5mm 亚克力（侧板）",
      spec: `${round1(panelL)} × ${round1(panelH)} mm`,
      quantity: 2,
      unit: "片",
      note: panelCornerNotchNote(),
    },
    {
      category: "panel",
      name: "5mm 亚克力（底板）",
      spec: `${round1(panelL)} × ${round1(panelW)} mm`,
      quantity: 1,
      unit: "片",
      note: panelCornerNotchNote(),
    },
  ];
}

/** 2020 机架专用五金（脚轮螺杆；滑轨螺丝随轨不配） */
export function computeFrameHardwareLines(): BomLine[] {
  return [
    {
      category: "hardware",
      name: "M6 内六角螺丝",
      spec: "固定脚轮",
      quantity: 4,
      unit: "颗",
      note: "立柱底攻 M6 牙；长度随脚轮螺杆",
    },
  ];
}

export function calculateCabinet(input: CabinetInput): CalculationResult {
  const warnings: string[] = [];
  const {
    length: L,
    width: W,
    height: H,
    drawerCount,
    drawerHeightMode,
    drawerHeights,
    slideThicknessPerSide,
    handleHoleSpacingMm,
    handleLengthMm,
    topGap,
    bottomGap,
    gapBetweenDrawers,
    casterHeight,
    hardwareSpare,
  } = input;

  const resolvedHeights = computeDrawerHeights(input);
  const count =
    drawerHeightMode === "manual"
      ? resolvedHeights.length
      : Math.max(1, drawerCount);
  const availableDrawerOuter = availableDrawerStackHeight({
    height: H,
    topGap,
    bottomGap,
    gapBetweenDrawers,
    drawerCount: count,
  });
  const drawerOuterSum = resolvedHeights.reduce((s, h) => s + h, 0);

  if (
    drawerHeightMode === "manual" &&
    drawerHeights.length !== drawerCount
  ) {
    warnings.push(
      `抽屉高度个数 (${drawerHeights.length}) 与抽屉数量 (${drawerCount}) 不一致，已按高度列表长度计算。`,
    );
  }
  const barAlongWidth = W - 2 * FRAME_PROFILE_MM;
  const barAlongLength = L - 2 * FRAME_PROFILE_MM;
  /** 顶框深向 2 + 每层托梁左右各 1（底框无左右深梁） */
  const lengthBarCount = 2 + 2 * count;
  const internalWidth = W - 2 * FRAME_PROFILE_MM;
  const drawerOuterWidth = internalWidth - 2 * slideThicknessPerSide;
  const drawerOuterDepth = L;
  const drawerFaceProfW = drawerOuterWidth - 2 * CONNECTOR_MM;

  const cornerBrackets = 16;
  const railBrackets = 4 * Math.max(0, count - 1);
  const bracketTotal = cornerBrackets + railBrackets;
  const bracketWithSpare = bracketTotal + hardwareSpare;
  const frameTNuts =
    SLIDE_TNUTS_2020_PER_RAIL * 2 * count + hardwareSpare;

  const frameLines: BomLine[] = [
    {
      category: "frame",
      name: "2020 立柱",
      spec: `${H} mm`,
      quantity: 4,
      unit: "根",
      note: "底端攻 M6 牙，装脚轮（§1）",
    },
    {
      category: "frame",
      name: "2020 横梁（宽向）",
      spec: `${round1(barAlongWidth)} mm`,
      quantity: 4,
      unit: "根",
      note: "顶框 2 + 底框 2",
    },
    {
      category: "frame",
      name: "2020 横梁（深向）",
      spec: `${round1(barAlongLength)} mm`,
      quantity: lengthBarCount,
      unit: "根",
      note: `顶框深向 2 + 托梁 ${2 * count}（底框仅前后宽梁，无底层左右深梁）`,
    },
    {
      category: "hardware",
      name: "内置角槽",
      spec: "2020",
      quantity: bracketWithSpare,
      unit: "个",
      note:
        (hardwareSpare > 0
          ? `角部 16 + 托梁端 ${railBrackets}，另加备品 ${hardwareSpare} · `
          : `角部 16 + 托梁端 ${railBrackets}（图纸 28+） · `) +
        "楔紧式连接，随件配螺丝，不需滑块螺母",
    },
    {
      category: "hardware",
      name: "2020 滑块螺母",
      spec: "预装入深向托梁",
      quantity: frameTNuts,
      unit: "个",
      note: `${SLIDE_TNUTS_2020_PER_RAIL} 颗/侧轨 × ${2 * count} 侧轨（图纸 24+）；紧固螺丝随滑轨套装`,
    },
    {
      category: "hardware",
      name: "脚轮",
      spec: `M6 螺杆，高度约 ${casterHeight} mm`,
      quantity: 4,
      unit: "个",
    },
    ...computeFrameHardwareLines(),
  ];

  const allDrawerLines: BomLine[] = [];
  for (let i = 0; i < count; i++) {
    const h = resolvedHeights[i];
    const lines = computeSingleDrawer(drawerOuterWidth, drawerOuterDepth, h, {
      handleHoleSpacingMm,
      handleLengthMm,
    });
    for (const line of lines) {
      allDrawerLines.push({ ...line, quantity: line.quantity });
    }
  }

  const groupsMap = new Map<number, number>();
  for (const h of resolvedHeights) {
    groupsMap.set(h, (groupsMap.get(h) ?? 0) + 1);
  }
  const groups: DrawerGroup[] = Array.from(groupsMap.entries())
    .map(([outerHeight, c]) => ({ outerHeight, count: c }))
    .sort((a, b) => b.outerHeight - a.outerHeight);

  const drawerStackHeight =
    resolvedHeights.reduce((s, h) => s + h, 0) +
    gapBetweenDrawers * Math.max(0, count - 1);
  const heightBudget =
    bottomGap +
    drawerStackHeight +
    topGap +
    FRAME_PROFILE_MM +
    (CABINET_HAS_BOTTOM_HORIZONTAL_FRAME ? FRAME_PROFILE_MM : 0);
  const heightRemaining = H - heightBudget;
  /** 图纸示例：层间距 110 = 102.5+7.5，底层 212.5 = 205+7.5，剩余约 40mm 为机架横梁/型材占位 */
  const isDrawingExamplePreset =
    L === 520 &&
    W === 340 &&
    H === 590 &&
    count === 4 &&
    Math.abs(resolvedHeights[0] - 205) < 0.01 &&
    Math.abs(resolvedHeights[1] - 102.5) < 0.01;

  if (
    drawerHeightMode === "manual" &&
    drawerOuterSum > availableDrawerOuter + 0.5
  ) {
    warnings.push(
      `手动抽屉外廓合计 ${round1(drawerOuterSum)} mm 超过可分配净高 ${round1(availableDrawerOuter)} mm（H ${H} 已扣顶/底隙 ${topGap}/${bottomGap}、层间距、顶底框 ${frameVerticalReserveMm()} mm）。请加大 H 或减小各层高度。`,
    );
  }

  if (heightRemaining < -0.5) {
    warnings.push(
      `纵向空间不足约 ${round1(-heightRemaining)} mm：抽屉+间隙+顶底框+顶底隙合计 ${round1(heightBudget)} mm > 机架 H ${H} mm。`,
    );
  } else if (heightRemaining > 25 && !isDrawingExamplePreset) {
    warnings.push(
      `机架高度还剩约 ${round1(heightRemaining)} mm 未分配，可考虑加高抽屉或加大顶/底间隙。`,
    );
  } else if (isDrawingExamplePreset && heightRemaining > 0) {
    warnings.push(
      `与图纸一致：抽屉与间隙占用 ${round1(heightBudget)} mm，剩余约 ${round1(heightRemaining)} mm 预留给机架 2020 横梁/托梁型材（非抽屉净高）。`,
    );
  }

  if (drawerOuterWidth < 80) {
    warnings.push("抽屉宽度过小，请检查外宽与滑轨单侧留缝。");
  }
  if (slideThicknessPerSide < 0) {
    warnings.push("滑轨单侧留缝不能为负。");
  }
  if (handleHoleSpacingMm <= 0 || handleLengthMm <= 0) {
    warnings.push("拉手孔距与总长须为正数。");
  } else if (handleHoleSpacingMm > handleLengthMm) {
    warnings.push(
      `拉手孔距 ${handleHoleSpacingMm} mm 大于拉手总长 ${handleLengthMm} mm，请核对规格。`,
    );
  }
  const minFaceMargin = 2 * CONNECTOR_MM;
  if (handleHoleSpacingMm > drawerFaceProfW - minFaceMargin) {
    warnings.push(
      `孔距 ${handleHoleSpacingMm} mm 过大：抽面 1515 净长约 ${round1(drawerFaceProfW)} mm，开孔需距三通约 ${CONNECTOR_MM} mm。`,
    );
  }

  const { drawerBottomY, railBottomY } = layoutDrawersAndRails(
    resolvedHeights,
    bottomGap,
    gapBetweenDrawers,
  );
  const railHeightsFromBottom = railBottomY.map(round1);
  const drawerBottomsFromBottom = drawerBottomY.map(round1);

  const lines = aggregateLines([...frameLines, ...allDrawerLines]);

  return {
    lines,
    frame: {
      barAlongWidth,
      barAlongLength,
      vertical: H,
      lengthBarCount,
      internalWidth,
    },
    drawer: {
      outerWidth: drawerOuterWidth,
      outerDepth: drawerOuterDepth,
      groups,
    },
    layout: {
      railHeightsFromBottom,
      drawerBottomsFromBottom,
      totalHeightWithCasters: H + casterHeight,
      drawerStackHeight: round1(drawerStackHeight),
      heightRemaining: round1(heightRemaining),
      availableDrawerOuterMm: round1(availableDrawerOuter),
      drawerOuterSumMm: round1(drawerOuterSum),
      resolvedDrawerHeights: resolvedHeights.map(round1),
      drawerHeightMode,
    },
    warnings,
  };
}

/** 与图纸示例 BOM 对照（L520×W340×H590，4 抽屉） */
export function matchesExampleBom(result: CalculationResult): boolean {
  const find = (name: string, spec?: string) =>
    result.lines.find(
      (l) =>
        l.name.includes(name) &&
        (spec === undefined || l.spec.startsWith(spec)),
    );

  const vert = find("立柱", "590");
  const wBar = find("宽向", "300");
  const lBar = find("深向", "480");
  const drawerW = result.lines.filter(
    (l) => l.name.includes("宽向") && l.spec === "244 mm",
  );
  const drawerL = result.lines.filter(
    (l) => l.name.includes("深向") && l.spec === "490 mm",
  );

  return (
    vert?.quantity === 4 &&
    wBar?.quantity === 4 &&
    lBar?.quantity === 10 &&
    drawerW.reduce((s, l) => s + l.quantity, 0) === 16 &&
    drawerL.reduce((s, l) => s + l.quantity, 0) === 16
  );
}