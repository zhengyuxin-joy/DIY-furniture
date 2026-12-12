"use client";

import type {
  PanelCutRow,
  ProfileCutRow,
  ProfileMachiningRow,
} from "@/lib/export";
import { Badge } from "@/components/ui/badge";

export function CutListOverview({
  profiles,
  panels,
  machining,
}: {
  profiles: ProfileCutRow[];
  panels: PanelCutRow[];
  machining: ProfileMachiningRow[];
}) {
  const bySeries = {
    "2020": profiles.filter((p) => p.series === "2020"),
    "1515": profiles.filter((p) => p.series === "1515"),
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {(["2020", "1515"] as const).map((series) => (
        <div key={series} className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={series === "2020" ? "default" : "secondary"}>
              {series}
            </Badge>
            <span className="text-sm text-muted-foreground">型材下料</span>
          </div>
          <ul className="space-y-2">
            {bySeries[series].map((p) => (
              <li
                key={`${p.name}-${p.lengthMm}-${p.note ?? ""}`}
                className="flex flex-col gap-0.5 rounded-lg border bg-card px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <span className="text-sm">
                    {p.name.replace(/^\d+ /, "")}
                  </span>
                  {p.note && (
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      {p.note}
                    </p>
                  )}
                </div>
                <span className="text-right shrink-0">
                  <span className="font-mono text-base font-semibold tabular-nums">
                    {p.lengthMm}
                  </span>
                  <span className="ml-1 text-xs text-muted-foreground">mm</span>
                  <span className="ml-3 text-sm font-medium text-primary">
                    ×{p.quantity}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {machining.length > 0 && (
        <div className="space-y-2 lg:col-span-2">
          <p className="text-sm font-medium">型材加工（攻丝 / 钻孔）</p>
          <p className="text-xs text-muted-foreground">
            按图纸步骤：仅下列型材需二次加工；宽/深向其余 1515 下料即可用
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {machining.map((m) => (
              <li
                key={`${m.stepRef}-${m.profileName}-${m.operation}`}
                className="rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-2.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">
                    {m.series} · {m.profileName}
                  </span>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {m.stepRef}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {m.operation}：{m.detail}
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums">
                  {m.quantityBars} 根 · 共 {m.quantitySites} 处
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="space-y-2 lg:col-span-2">
        <p className="text-sm font-medium">亚克力板</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {panels.map((p) => (
            <div
              key={`${p.name}-${p.widthMm}-${p.heightMm}`}
              className="rounded-lg border border-sky-500/20 bg-sky-500/5 px-3 py-2"
            >
              <p className="text-xs text-muted-foreground">{p.name}</p>
              <p className="font-mono text-sm font-semibold">
                {p.widthMm} × {p.heightMm} × {p.thicknessMm}
              </p>
              <p className="text-sm">× {p.quantity} 片</p>
              {p.note && (
                <p className="text-[11px] text-muted-foreground">{p.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}