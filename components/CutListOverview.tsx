"use client";

import type { ReactNode } from "react";
import type { PanelCutRow, ProfileCutTableRow } from "@/lib/export";
import type { BomLine } from "@/lib/calculator";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function SectionTable({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium">{title}</p>
        {hint && (
          <span className="text-xs text-muted-foreground">{hint}</span>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border">{children}</div>
    </div>
  );
}

export function CutListOverview({
  profileTable,
  panels,
  hardware,
}: {
  profileTable: ProfileCutTableRow[];
  panels: PanelCutRow[];
  hardware: BomLine[];
}) {
  const shortName = (name: string) => name.replace(/^\d+ /, "");

  return (
    <div className="grid gap-8">
      <SectionTable title="型材下料与加工" hint="切长、数量与攻丝/钻孔同表">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[52px] whitespace-nowrap">步骤</TableHead>
              <TableHead className="w-14">系列</TableHead>
              <TableHead>型材</TableHead>
              <TableHead className="text-right whitespace-nowrap">切长</TableHead>
              <TableHead className="text-right w-14">数量</TableHead>
              <TableHead className="w-16">加工</TableHead>
              <TableHead className="min-w-[180px]">加工说明</TableHead>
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
                <TableCell className="font-mono text-xs">{row.stepRef}</TableCell>
                <TableCell>
                  <Badge
                    variant={row.series === "2020" ? "default" : "secondary"}
                    className="text-[10px]"
                  >
                    {row.series}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{shortName(row.name)}</TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm">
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
      </SectionTable>

      <SectionTable title="亚克力板" hint="尺寸 mm · 刀路见下方切割图">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>名称</TableHead>
              <TableHead className="text-right">宽</TableHead>
              <TableHead className="text-right">高</TableHead>
              <TableHead className="text-right w-14">厚</TableHead>
              <TableHead className="text-right w-14">数量</TableHead>
              <TableHead className="min-w-[140px]">备注</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {panels.map((p) => (
              <TableRow key={`${p.name}-${p.widthMm}-${p.heightMm}`}>
                <TableCell className="text-sm">{shortName(p.name)}</TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm">
                  {p.widthMm}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm">
                  {p.heightMm}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm">
                  {p.thicknessMm}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {p.quantity}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {p.note ?? "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionTable>

      {hardware.length > 0 && (
        <SectionTable
          title="连接件与五金"
          hint="内置角槽、三通随件螺丝；拉手 M4、托梁螺母、滑轨另计"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead className="text-right w-16">数量</TableHead>
                <TableHead className="w-12">单位</TableHead>
                <TableHead className="min-w-[160px]">备注</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hardware.map((line, i) => (
                <TableRow key={`${line.name}-${line.spec}-${i}`}>
                  <TableCell className="text-sm font-medium">
                    {line.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {line.spec}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {line.quantity}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {line.unit}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {line.note ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionTable>
      )}
    </div>
  );
}