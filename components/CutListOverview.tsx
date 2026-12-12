"use client";

import type { PanelCutRow, ProfileCutRow } from "@/lib/export";
import { Badge } from "@/components/ui/badge";

export function CutListOverview({
  profiles,
  panels,
}: {
  profiles: ProfileCutRow[];
  panels: PanelCutRow[];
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
                key={`${p.name}-${p.lengthMm}`}
                className="flex items-center justify-between rounded-lg border bg-card px-3 py-2"
              >
                <span className="text-sm">{p.name.replace(/^\d+ /, "")}</span>
                <span className="text-right">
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