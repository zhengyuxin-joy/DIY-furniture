/** 型材二次加工（按图纸 §1、§10–13） */

export interface ProfileMachiningRow {
  series: "2020" | "1515";
  profileName: string;
  operation: "攻丝" | "钻孔";
  detail: string;
  quantityBars: number;
  /** 加工部位次数（如竖向每根 2 端） */
  quantitySites: number;
  stepRef: string;
}

export function buildProfileMachining(drawerCount: number): ProfileMachiningRow[] {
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
      detail: "M5 过孔 ×2，孔距 96 mm（拉手用 M4）",
      quantityBars: n,
      quantitySites: 2 * n,
      stepRef: "§13",
    },
  ];
}