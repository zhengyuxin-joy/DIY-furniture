"use client";

import {
  buildDrawingChecks,
  type DrawingCheckStatus,
} from "@/lib/drawingChecks";
import type { CabinetInput, CalculationResult } from "@/lib/calculator";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

const statusLabel: Record<DrawingCheckStatus, string> = {
  ok: "与图示一致",
  warn: "需核对",
  info: "说明",
};

const statusVariant: Record<
  DrawingCheckStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  ok: "secondary",
  warn: "destructive",
  info: "outline",
};

export function DrawingChecklist({
  input,
  result,
}: {
  input: CabinetInput;
  result: CalculationResult;
}) {
  const checks = useMemo(
    () => buildDrawingChecks(input, result),
    [input, result],
  );

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">图纸步骤对照</p>
        <p className="text-xs text-muted-foreground">
          按你示例 §1 机架 → §5–9 布局 → §10–14 抽屉/BOM 自动核对；示意项以清单为准。
        </p>
      </div>
      <ul className="space-y-2">
        {checks.map((c) => (
          <li
            key={`${c.step}-${c.title}`}
            className="rounded-lg border bg-card px-3 py-2.5 text-sm"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {c.step}
              </span>
              <span className="font-medium">{c.title}</span>
              <Badge variant={statusVariant[c.status]} className="text-[10px]">
                {statusLabel[c.status]}
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {c.detail}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}