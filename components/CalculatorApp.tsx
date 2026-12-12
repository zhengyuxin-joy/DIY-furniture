"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  calculateCabinet,
  computeDrawerHeights,
  EXAMPLE_INPUT,
  type BomLine,
  type CabinetInput,
  type DrawerHeightMode,
} from "@/lib/calculator";
import {
  bomToCsv,
  buildPanelCutList,
  buildProfileCutList,
  cutListToCsv,
} from "@/lib/export";
import { categoryLabel } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CabinetPreview3D = dynamic(
  () =>
    import("@/components/CabinetPreview3D").then((m) => m.CabinetPreview3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 animate-pulse rounded-lg bg-muted" />
    ),
  },
);

const modeLabel: Record<DrawerHeightMode, string> = {
  manual: "手动指定每层高度",
  equal: "均分可用净高",
  proportional: "底层加高（比例）",
};

function parseDrawerHeights(text: string): number[] {
  return text
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n) && n > 0);
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function bomToText(
  input: CabinetInput,
  lines: BomLine[],
  warnings: string[],
): string {
  const header = [
    "铝型材抽屉柜物料清单",
    `外廓（深×宽×高）: ${input.length} × ${input.width} × ${input.height} mm`,
    `脚轮后总高: ${input.height + input.casterHeight} mm`,
    `抽屉高度模式: ${modeLabel[input.drawerHeightMode]}`,
    "",
  ];
  const body = lines.map(
    (l) =>
      `[${categoryLabel[l.category]}] ${l.name}\t${l.spec}\t×${l.quantity}${l.unit}${l.note ? `\t(${l.note})` : ""}`,
  );
  const warn = warnings.length
    ? ["", "提示:", ...warnings.map((w) => `- ${w}`)]
    : [];
  return [...header, ...body, ...warn].join("\n");
}

export function CalculatorApp() {
  const [input, setInput] = useState<CabinetInput>(EXAMPLE_INPUT);
  const [drawerHeightText, setDrawerHeightText] = useState(
    EXAMPLE_INPUT.drawerHeights.join(", "),
  );

  const mergedInput = useMemo((): CabinetInput => {
    const heights = parseDrawerHeights(drawerHeightText);
    const drawerCount =
      input.drawerHeightMode === "manual"
        ? heights.length || input.drawerCount
        : input.drawerCount;
  return {
      ...input,
      drawerCount,
      drawerHeights:
        input.drawerHeightMode === "manual"
          ? heights.length
            ? heights
            : input.drawerHeights
          : computeDrawerHeights({ ...input, drawerCount }),
    };
  }, [input, drawerHeightText]);

  useEffect(() => {
    if (input.drawerHeightMode === "manual") return;
    const heights = computeDrawerHeights(mergedInput);
    const text = heights.join(", ");
    setDrawerHeightText((prev) => (prev === text ? prev : text));
  }, [
    input.drawerHeightMode,
    input.height,
    input.topGap,
    input.bottomGap,
    input.gapBetweenDrawers,
    input.drawerCount,
    input.bottomDrawerWeight,
    mergedInput,
  ]);

  const result = useMemo(
    () => calculateCabinet(mergedInput),
    [mergedInput],
  );

  const profileCuts = useMemo(
    () => buildProfileCutList(result.lines),
    [result.lines],
  );
  const panelCuts = useMemo(
    () => buildPanelCutList(result.lines),
    [result.lines],
  );

  const setNum = (key: keyof CabinetInput, value: string) => {
    const n = Number(value);
    if (!Number.isNaN(n)) setInput((prev) => ({ ...prev, [key]: n }));
  };

  const loadExample = () => {
    setInput(EXAMPLE_INPUT);
    setDrawerHeightText(EXAMPLE_INPUT.drawerHeights.join(", "));
  };

  const manualHeights = input.drawerHeightMode === "manual";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          铝型材抽屉柜算料器
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground leading-relaxed">
          机架 2020、抽屉 1515，支持按净高均分或底层加高自动算抽屉高度，并导出合并后的型材 / 亚克力切割 CSV。
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">外廓与抽屉布局</CardTitle>
            <CardDescription>单位 mm；高度为铝型材部分，不含脚轮</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="length">深度 L</Label>
                <Input
                  id="length"
                  type="number"
                  value={input.length}
                  onChange={(e) => setNum("length", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="width">宽度 W</Label>
                <Input
                  id="width"
                  type="number"
                  value={input.width}
                  onChange={(e) => setNum("width", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="height">高度 H</Label>
                <Input
                  id="height"
                  type="number"
                  value={input.height}
                  onChange={(e) => setNum("height", e.target.value)}
                />
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>抽屉高度模式</Label>
                <Select
                  value={input.drawerHeightMode}
                  onValueChange={(v) =>
                    setInput((prev) => ({
                      ...prev,
                      drawerHeightMode: v as DrawerHeightMode,
                    }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">手动</SelectItem>
                    <SelectItem value="equal">均分净高</SelectItem>
                    <SelectItem value="proportional">底层加高</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="drawer-count">抽屉层数</Label>
                <Input
                  id="drawer-count"
                  type="number"
                  min={1}
                  value={input.drawerCount}
                  disabled={manualHeights}
                  onChange={(e) => setNum("drawerCount", e.target.value)}
                />
              </div>
            </div>

            {!manualHeights && (
              <div className="space-y-1.5">
                <Label htmlFor="bottom-weight">底层相对权重</Label>
                <Input
                  id="bottom-weight"
                  type="number"
                  step={0.1}
                  min={0.1}
                  disabled={input.drawerHeightMode !== "proportional"}
                  value={input.bottomDrawerWeight}
                  onChange={(e) => setNum("bottomDrawerWeight", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  仅「底层加高」：最下层权重，其余每层为 1。图纸约 205:102.5 → 填 2。
                </p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="drawer-heights">
                抽屉外廓高度（从下到上）
                {!manualHeights && " — 自动"}
              </Label>
              <Input
                id="drawer-heights"
                value={drawerHeightText}
                readOnly={!manualHeights}
                onChange={(e) => setDrawerHeightText(e.target.value)}
                placeholder="205, 102.5, 102.5, 102.5"
                className={!manualHeights ? "bg-muted" : undefined}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="slide">单侧滑轨厚度</Label>
                <Input
                  id="slide"
                  type="number"
                  value={input.slideThicknessPerSide}
                  onChange={(e) => setNum("slideThicknessPerSide", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="caster">脚轮高度</Label>
                <Input
                  id="caster"
                  type="number"
                  value={input.casterHeight}
                  onChange={(e) => setNum("casterHeight", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="top-gap">顶隙</Label>
                <Input
                  id="top-gap"
                  type="number"
                  value={input.topGap}
                  onChange={(e) => setNum("topGap", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bottom-gap">底隙</Label>
                <Input
                  id="bottom-gap"
                  type="number"
                  value={input.bottomGap}
                  onChange={(e) => setNum("bottomGap", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mid-gap">抽屉间距</Label>
                <Input
                  id="mid-gap"
                  type="number"
                  value={input.gapBetweenDrawers}
                  onChange={(e) => setNum("gapBetweenDrawers", e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={loadExample}>
                载入图纸示例
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadBlob(
                    "cabinet-bom.txt",
                    bomToText(mergedInput, result.lines, result.warnings),
                    "text/plain;charset=utf-8",
                  )
                }
              >
                导出 TXT
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadBlob(
                    "cabinet-bom.csv",
                    bomToCsv(mergedInput, result),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                导出 BOM CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  downloadBlob(
                    "cabinet-cut-list.csv",
                    cutListToCsv(mergedInput, result),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                导出切割单 CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">概览</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 text-sm">
              <Badge variant="secondary">
                {modeLabel[result.layout.drawerHeightMode]}
              </Badge>
              <Badge variant="secondary">
                内宽 {result.frame.internalWidth} mm
              </Badge>
              <Badge variant="secondary">
                抽屉外宽 {result.drawer.outerWidth} mm
              </Badge>
              <Badge variant="secondary">
                总高 {result.layout.totalHeightWithCasters} mm（含脚轮）
              </Badge>
              <Badge variant="outline">
                纵向余量 {result.layout.heightRemaining} mm
              </Badge>
            </CardContent>
          </Card>

          {result.warnings.length > 0 && (
            <Card className="border-amber-500/40 bg-amber-500/5">
              <CardContent className="pt-4 text-sm text-amber-900 dark:text-amber-100">
                <ul className="list-disc space-y-1 pl-4">
                  {result.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="bom">
            <TabsList className="flex h-auto flex-wrap">
              <TabsTrigger value="bom">物料清单</TabsTrigger>
              <TabsTrigger value="cut">切割单</TabsTrigger>
              <TabsTrigger value="preview">3D 示意</TabsTrigger>
            </TabsList>
            <TabsContent value="bom" className="mt-3">
              <Card>
                <ScrollArea className="h-[min(480px,60vh)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-24">分类</TableHead>
                        <TableHead>名称</TableHead>
                        <TableHead>规格</TableHead>
                        <TableHead className="text-right w-20">数量</TableHead>
                        <TableHead className="hidden md:table-cell">备注</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.lines.map((line, idx) => (
                        <TableRow key={`${line.name}-${line.spec}-${idx}`}>
                          <TableCell className="text-xs">
                            {categoryLabel[line.category]}
                          </TableCell>
                          <TableCell>{line.name}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {line.spec}
                          </TableCell>
                          <TableCell className="text-right">
                            {line.quantity}
                            {line.unit}
                          </TableCell>
                          <TableCell className="hidden max-w-xs truncate text-xs text-muted-foreground md:table-cell">
                            {line.note ?? "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </Card>
            </TabsContent>
            <TabsContent value="cut" className="mt-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">型材切割（同规格合并）</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>系列</TableHead>
                        <TableHead>名称</TableHead>
                        <TableHead>切长</TableHead>
                        <TableHead className="text-right">数量</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profileCuts.map((row) => (
                        <TableRow
                          key={`${row.series}-${row.name}-${row.lengthMm}`}
                        >
                          <TableCell>{row.series}</TableCell>
                          <TableCell className="text-sm">{row.name}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {row.lengthMm} mm
                          </TableCell>
                          <TableCell className="text-right">
                            {row.quantity}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Separator />
                  <p className="text-sm font-medium">亚克力板（合并）</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>名称</TableHead>
                        <TableHead>尺寸</TableHead>
                        <TableHead className="text-right">数量</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {panelCuts.map((row) => (
                        <TableRow
                          key={`${row.name}-${row.widthMm}-${row.heightMm}`}
                        >
                          <TableCell className="text-sm">{row.name}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {row.widthMm} × {row.heightMm} × {row.thicknessMm} mm
                          </TableCell>
                          <TableCell className="text-right">
                            {row.quantity}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="preview" className="mt-3">
              <Card>
                <CardContent className="pt-4">
                  <p className="mb-3 text-xs text-muted-foreground">
                    灰色 2020 机架、红色托梁、蓝色抽屉盒；可拖拽旋转。
                  </p>
                  <CabinetPreview3D input={mergedInput} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}