import type { BomLine, CabinetInput, CalculationResult } from "./calculator";
import { categoryLabel } from "./labels";
import {
  buildProfileCutTable,
  buildProfileMachining,
  type ProfileCutTableRow,
} from "./profileMachining";

export type { ProfileCutTableRow };
export { buildProfileCutTable, buildProfileMachining };

export interface ProfileCutRow {
  series: "2020" | "1515";
  name: string;
  lengthMm: number;
  quantity: number;
  note?: string;
}

export interface PanelCutRow {
  name: string;
  widthMm: number;
  heightMm: number;
  quantity: number;
  thicknessMm: number;
  note?: string;
}

const LENGTH_SPEC = /^([\d.]+)\s*mm$/;

function parseLengthMm(spec: string): number | null {
  const m = spec.trim().match(LENGTH_SPEC);
  return m ? Number(m[1]) : null;
}

const PANEL_SPEC = /^([\d.]+)\s*×\s*([\d.]+)\s*mm$/;

function parsePanelSpec(spec: string): { w: number; h: number } | null {
  const m = spec.trim().match(PANEL_SPEC);
  if (!m) return null;
  return { w: Number(m[1]), h: Number(m[2]) };
}

export function buildProfileCutList(lines: BomLine[]): ProfileCutRow[] {
  const map = new Map<string, ProfileCutRow>();
  for (const line of lines) {
    if (line.category !== "frame" && line.category !== "drawer") continue;
    const lengthMm = parseLengthMm(line.spec);
    if (lengthMm === null) continue;
    const series = line.category === "frame" ? "2020" : "1515";
    const key = `${series}|${line.name}|${lengthMm}|${line.note ?? ""}`;
    const prev = map.get(key);
    if (prev) {
      prev.quantity += line.quantity;
    } else {
      map.set(key, {
        series,
        name: line.name,
        lengthMm,
        quantity: line.quantity,
        note: line.note,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    if (a.series !== b.series) return a.series.localeCompare(b.series);
    if (a.name !== b.name) return a.name.localeCompare(b.name);
    return b.lengthMm - a.lengthMm;
  });
}

export function buildPanelCutList(lines: BomLine[]): PanelCutRow[] {
  const map = new Map<string, PanelCutRow>();
  for (const line of lines) {
    if (line.category !== "panel") continue;
    const dims = parsePanelSpec(line.spec);
    if (!dims) continue;
    const key = `${line.name}|${dims.w}|${dims.h}|${line.note ?? ""}`;
    const prev = map.get(key);
    if (prev) {
      prev.quantity += line.quantity;
    } else {
      map.set(key, {
        name: line.name,
        widthMm: dims.w,
        heightMm: dims.h,
        quantity: line.quantity,
        thicknessMm: 5,
        note: line.note,
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.widthMm * b.heightMm - a.widthMm * a.heightMm,
  );
}

function csvEscape(value: string | number): string {
  const s = String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function csvRows(rows: (string | number)[][]): string {
  return rows.map((r) => r.map(csvEscape).join(",")).join("\n");
}

export function bomToCsv(
  input: CabinetInput,
  result: CalculationResult,
): string {
  const header = [
    ["铝型材抽屉柜 BOM"],
    [`深度L(mm)`, input.length],
    [`宽度W(mm)`, input.width],
    [`高度H(mm)`, input.height],
    [`脚轮后总高(mm)`, input.height + input.casterHeight],
    [],
    ["分类", "名称", "规格", "数量", "单位", "备注"],
  ];
  const body = result.lines.map((l) => [
    categoryLabel[l.category],
    l.name,
    l.spec,
    l.quantity,
    l.unit,
    l.note ?? "",
  ]);
  const warn =
    result.warnings.length > 0
      ? [[], ["提示"], ...result.warnings.map((w) => [w])]
      : [];
  return "\uFEFF" + csvRows([...header, ...body, ...warn]);
}

export function cutListToCsv(
  input: CabinetInput,
  result: CalculationResult,
): string {
  const profiles = buildProfileCutList(result.lines);
  const panels = buildPanelCutList(result.lines);

  const sections: (string | number)[][] = [
    ["铝型材切割单"],
    [`外廓 深×宽×高`, `${input.length}×${input.width}×${input.height} mm`],
    [
      `滑轨单侧留缝`,
      `${input.slideThicknessPerSide} mm（抽屉外宽 ${result.drawer.outerWidth} mm）`,
    ],
    [
      `拉手`,
      `${input.handleLengthMm} mm / 孔距 ${input.handleHoleSpacingMm} mm`,
    ],
    [],
    ["系列", "型材", "切长(mm)", "数量", "加工", "加工说明", "加工处数", "下料备注"],
    ...buildProfileCutTable(profiles).map((p) => [
      p.series,
      p.name,
      p.lengthMm,
      p.quantity,
      p.operation,
      p.machiningDetail,
      p.machiningSiteCount ?? "",
      p.cutNote ?? "",
    ]),
    [],
    ["亚克力切割单"],
    ["名称", "宽(mm)", "高(mm)", "板厚(mm)", "数量", "备注"],
    ...panels.map((p) => [
      p.name,
      p.widthMm,
      p.heightMm,
      p.thicknessMm,
      p.quantity,
      p.note ?? "",
    ]),
  ];

  const hardware = result.lines.filter((l) => l.category === "hardware");
  if (hardware.length > 0) {
    sections.push(
      [],
      ["连接件与五金"],
      ["名称", "规格", "数量", "单位", "备注"],
      ...hardware.map((h) => [
        h.name,
        h.spec,
        h.quantity,
        h.unit,
        h.note ?? "",
      ]),
    );
  }

  const profileTotal = profiles.reduce(
    (s, p) => s + p.lengthMm * p.quantity,
    0,
  );
  sections.push(
    [],
    ["型材总延米(估算)", round2(profileTotal / 1000), "米", "", ""],
  );

  return "\uFEFF" + csvRows(sections);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}