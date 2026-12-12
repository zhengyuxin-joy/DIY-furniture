"use client";

import type { BomLine } from "@/lib/calculator";
import { Badge } from "@/components/ui/badge";

export function HardwareOverview({ lines }: { lines: BomLine[] }) {
  const hardware = lines.filter((l) => l.category === "hardware");
  if (hardware.length === 0) return null;

  return (
    <div className="space-y-3 border-t pt-6">
      <div>
        <p className="text-sm font-medium">连接件与螺丝</p>
        <p className="text-xs text-muted-foreground">
          按图纸：2020 内置角槽（随件螺丝）、托梁滑块螺母、1515 三通、滑轨与脚轮
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {hardware.map((line, i) => (
          <li
            key={`${line.name}-${line.spec}-${i}`}
            className="flex flex-col gap-1 rounded-lg border bg-card px-3 py-2.5 text-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-medium leading-snug">{line.name}</span>
              <Badge variant="outline" className="shrink-0 tabular-nums">
                ×{line.quantity}
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">{line.spec}</span>
            {line.note && (
              <span className="text-[11px] leading-snug text-muted-foreground/90">
                {line.note}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}