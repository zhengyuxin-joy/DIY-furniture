/** 每片亚克力四角缺口（§13 四个角都切 4mm 方块） */
export const PANEL_CORNER_NOTCH_MM = 4;

/** 亚克力刀路：外矩形四角各切 n×n（图纸：四个角都切掉 4mm 方块） */
export function notchedPanelPath(
  widthMm: number,
  heightMm: number,
  notchMm: number = PANEL_CORNER_NOTCH_MM,
): string {
  const n = notchMm;
  const w = widthMm;
  const h = heightMm;
  return [
    `M ${n} 0`,
    `L ${w - n} 0`,
    `L ${w - n} ${n}`,
    `L ${w} ${n}`,
    `L ${w} ${h - n}`,
    `L ${w - n} ${h - n}`,
    `L ${w - n} ${h}`,
    `L ${n} ${h}`,
    `L ${n} ${h - n}`,
    `L 0 ${h - n}`,
    `L 0 ${n}`,
    `L ${n} ${n}`,
    "Z",
  ].join(" ");
}

export function panelCornerNotchNote(
  notchMm: number = PANEL_CORNER_NOTCH_MM,
): string {
  return `四角各切 ${notchMm}×${notchMm} mm 缺口（前后左右板相同）`;
}