/** 型材二次加工（按图纸 §1、§10–13） */

export interface ProfileCutRowInput {
  series: "2020" | "1515";
  name: string;
  lengthMm: number;
  quantity: number;
  note?: string;
}

export interface ProfileMachiningRow {
  series: "2020" | "1515";
  profileName: string;
  operation: "攻丝" | "钻孔";
  detail: string;
  quantityBars: number;
  quantitySites: number;
  stepRef: string;
}

/** 下料行 + 加工列（与页面表格、切割 CSV 一致） */
export interface ProfileCutTableRow {
  series: "2020" | "1515";
  name: string;
  lengthMm: number;
  quantity: number;
  stepRef: string;
  operation: string;
  machiningDetail: string;
  /** 加工处数；无二次加工时为 null */
  machiningSiteCount: number | null;
  cutNote?: string;
}

export function parseHandleHoleSpacingFromNote(note?: string): number | null {
  if (!note) return null;
  const m = note.match(/孔距\s*([\d.]+)\s*mm/);
  return m ? Number(m[1]) : null;
}

export function formatHandleDrillDetail(holeSpacingMm: number): string {
  return `M5 过孔 ×2，孔距 ${holeSpacingMm} mm（拉手 M4）`;
}

export function annotateProfileCutRow(
  row: ProfileCutRowInput,
): ProfileCutTableRow {
  const base: ProfileCutTableRow = {
    series: row.series,
    name: row.name,
    lengthMm: row.lengthMm,
    quantity: row.quantity,
    stepRef: "—",
    operation: "—",
    machiningDetail: "下料即用",
    machiningSiteCount: null,
    cutNote: row.note,
  };

  if (row.series === "2020" && row.name.includes("立柱")) {
    return {
      ...base,
      stepRef: "§1",
      operation: "攻丝",
      machiningDetail: "底端 M6（装脚轮）",
      machiningSiteCount: row.quantity,
    };
  }

  if (row.name.includes("竖向")) {
    return {
      ...base,
      stepRef: "§10–11",
      operation: "攻丝",
      machiningDetail: "两端 M4，深 12 mm（方形三通）",
      machiningSiteCount: row.quantity * 2,
    };
  }

  if (row.name.includes("宽向") && row.name.includes("抽面")) {
    const spacing =
      parseHandleHoleSpacingFromNote(row.note) ?? 96;
    return {
      ...base,
      stepRef: "§13",
      operation: "钻孔",
      machiningDetail: formatHandleDrillDetail(spacing),
      machiningSiteCount: row.quantity * 2,
    };
  }

  return base;
}

export function buildProfileCutTable(
  profiles: ProfileCutRowInput[],
): ProfileCutTableRow[] {
  return profiles.map(annotateProfileCutRow).sort((a, b) => {
    if (a.series !== b.series) return a.series.localeCompare(b.series);
    if (a.name !== b.name) return a.name.localeCompare(b.name);
    return b.lengthMm - a.lengthMm;
  });
}

export function buildProfileMachining(
  drawerCount: number,
  handleHoleSpacingMm = 96,
): ProfileMachiningRow[] {
  const n = Math.max(1, drawerCount);
  return [
    {
      series: "2020",
      profileName: "立柱",
      operation: "攻丝",
      detail: "底端 M6（装脚轮）",
      quantityBars: 4,
      quantitySites: 4,
      stepRef: "§1",
    },
    {
      series: "1515",
      profileName: "竖向型材",
      operation: "攻丝",
      detail: "两端 M4，深 12 mm（装方形三通）",
      quantityBars: 4 * n,
      quantitySites: 8 * n,
      stepRef: "§10–11",
    },
    {
      series: "1515",
      profileName: "宽向型材（抽面）",
      operation: "钻孔",
      detail: formatHandleDrillDetail(handleHoleSpacingMm),
      quantityBars: n,
      quantitySites: 2 * n,
      stepRef: "§13",
    },
  ];
}