"use client";

import type { PanelCutRow, ProfileCutTableRow } from "@/lib/export";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function CutListOverview({
  profileTable,
  panels,
}: {
  profileTable: ProfileCutTableRow[];
  panels: PanelCutRow[];
}) {
  const shortName = (name: string) => name.replace(/^\d+ /, "");

  return (
    <div className="grid gap-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium">型材下料与加工</p>
          <span className="text-xs text-muted-foreground">
            一步看清切长、数量与攻丝/钻孔
          </span>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[52px] whitespace-nowrap">步骤</TableHead>
                <TableHead className="w-14">系列</TableHead>
                <TableHead>型材</TableHead>
                <TableHead className="text-right whitespace-nowrap">
                  切长
                </TableHead>
                <TableHead className="text-right w-14">数量</TableHead>
                <TableHead className="w-16">加工</TableHead>
                <TableHead className="min-w-[200px]">加工说明</TableHead>
                <TableHead className="text-right whitespace-nowrap w-20">
                  加工处数
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profileTable.map((row) => (
                <TableRow
                  key={`${row.series}-${row.name}-${row.lengthMm}-${row.cutNote ?? ""}`}
                >
                  <TableCell className="font-mono text-xs">
                    {row.stepRef}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={row.series === "2020" ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {row.series}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {shortName(row.name)}
                    {row.cutNote && row.operation === "—" && (
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {row.cutNote}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {row.lengthMm}
                    <span className="text-xs text-muted-foreground"> mm</span>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {row.quantity}
                  </TableCell>
                  <TableCell className="text-sm">{row.operation}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {row.machiningDetail}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm tabular-nums">
                    {row.machiningSiteCount ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="space-y-2">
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