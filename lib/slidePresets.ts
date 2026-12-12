/** 常见侧装三节轨单侧留缝（mm），以商品说明书为准 */
export const SLIDE_CLEARANCE_PRESETS: {
  id: string;
  label: string;
  gapPerSideMm: number | null;
}[] = [
  { id: "custom", label: "按说明书自填", gapPerSideMm: null },
  { id: "10", label: "10 mm / 侧", gapPerSideMm: 10 },
  { id: "12.7", label: "12.7 mm / 侧（常见阻尼轨）", gapPerSideMm: 12.7 },
  { id: "13", label: "13 mm / 侧（图纸示范）", gapPerSideMm: 13 },
  { id: "15", label: "15 mm / 侧", gapPerSideMm: 15 },
];

export function slidePresetIdForGap(gapPerSideMm: number): string {
  const hit = SLIDE_CLEARANCE_PRESETS.find(
    (p) => p.gapPerSideMm !== null && p.gapPerSideMm === gapPerSideMm,
  );
  return hit?.id ?? "custom";
}