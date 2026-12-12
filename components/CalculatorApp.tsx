"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { BomOverview } from "@/components/BomOverview";
import { CabinetFrontDiagram } from "@/components/CabinetFrontDiagram";
import { AcrylicPanelsDiagram } from "@/components/AcrylicPanelsDiagram";
import { CutListOverview } from "@/components/CutListOverview";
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
  buildProfileCutTable,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown } from "lucide-react";

const CabinetPreview3D = dynamic(
  () =>
    import("@/components/CabinetPreview3D").then((m) => m.CabinetPreview3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[280px] items-center justify-center rounded-lg bg-muted/50 text-sm text-muted-foreground">
        加载 3D…
      </div>
    ),
  },
);

const modeLabel: Record<DrawerHeightMode, string> = {
  manual: "图纸 / 手动",
  equal: "均分净高",
  proportional: "底层加高",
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
    "",
  ];
  const body = lines.map(
    (l) =>
      `[${categoryLabel[l.category]}] ${l.name}\t${l.spec}\t×${l.quantity}${l.unit}`,
  );
  const warn = warnings.length ? ["", ...warnings.map((w) => `- ${w}`)] : [];
  return [...header, ...body, ...warn].join("\n");
}

function Stat({
  label,
  value,
  unit = "mm",
}: {
  label: string;
  value: string | number;
  unit?: string;
}) {
  return (
    <div className="rounded-xl border bg-card px-4 py-3 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums tracking-tight">
        {value}
        <span className="ml-1 text-sm font-normal text-muted-foreground">
          {unit}
        </span>
      </p>
    </div>
  );
}

export function CalculatorApp() {
  const [input, setInput] = useState<CabinetInput>(EXAMPLE_INPUT);
  const [drawerHeightText, setDrawerHeightText] = useState(
    EXAMPLE_INPUT.drawerHeights.join(", "),
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);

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
  const profileTable = useMemo(
    () => buildProfileCutTable(profileCuts),
    [profileCuts],
  );
  const hardwareLines = useMemo(
    () => result.lines.filter((l) => l.category === "hardware"),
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
  const { length: L, width: W, height: H } = input;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            铝型材抽屉柜 · 算料
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            改尺寸 → 左侧看剖面与 3D → 下方清单 / 切割单
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={loadExample}>
            图纸预设 520×340×590
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadBlob(
                "cabinet-cut-list.csv",
                cutListToCsv(mergedInput, result),
                "text/csv;charset=utf-8",
              )
            }
          >
            导出切割单
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label="深度 L（抽拉方向）" value={L} />
        <Stat label="宽度 W" value={W} />
        <Stat label="机架高度 H" value={H} />
        <Stat
          label="含脚轮总高"
          value={result.layout.totalHeightWithCasters}
        />
        <Stat
          label="抽屉可分配净高"
          value={result.layout.availableDrawerOuterMm}
        />
        <Stat
          label="外廓高合计"
          value={result.layout.drawerOuterSumMm}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        净高 = H − 顶/底隙 − 层间距 − 顶底框 40mm；「底层加高 / 均分」改 H
        会自动按同一留缝逻辑重算；「图纸 / 手动」改 H 需自调各层高度。
      </p>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Card className="h-fit xl:sticky xl:top-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">尺寸输入</CardTitle>
            <CardDescription>单位 mm</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="length" className="text-xs">
                  L 深
                </Label>
                <Input
                  id="length"
                  type="number"
                  value={L}
                  onChange={(e) => setNum("length", e.target.value)}
                  className="h-9 font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="width" className="text-xs">
                  W 宽
                </Label>
                <Input
                  id="width"
                  type="number"
                  value={W}
                  onChange={(e) => setNum("width", e.target.value)}
                  className="h-9 font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="height" className="text-xs">
                  H 高
                </Label>
                <Input
                  id="height"
                  type="number"
                  value={H}
                  onChange={(e) => setNum("height", e.target.value)}
                  className="h-9 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">抽屉分配</Label>
              <Select
                value={input.drawerHeightMode}
                onValueChange={(v) =>
                  setInput((prev) => ({
                    ...prev,
                    drawerHeightMode: v as DrawerHeightMode,
                  }))
                }
              >
                <SelectTrigger className="h-9 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">图纸预设 / 手动层高</SelectItem>
                  <SelectItem value="equal">均分净高</SelectItem>
                  <SelectItem value="proportional">底层加高</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {input.drawerHeightMode !== "manual" && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">层数</Label>
                  <Input
                    type="number"
                    min={1}
                    value={input.drawerCount}
                    onChange={(e) => setNum("drawerCount", e.target.value)}
                    className="h-9"
                  />
                </div>
                {input.drawerHeightMode === "proportional" && (
                  <div className="space-y-1">
                    <Label className="text-xs">底层权重</Label>
                    <Input
                      type="number"
                      step={0.1}
                      value={input.bottomDrawerWeight}
                      onChange={(e) =>
                        setNum("bottomDrawerWeight", e.target.value)
                      }
                      className="h-9"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="drawer-heights" className="text-xs">
                各层外廓高（下→上）
              </Label>
              <Input
                id="drawer-heights"
                value={drawerHeightText}
                readOnly={!manualHeights}
                onChange={(e) => setDrawerHeightText(e.target.value)}
                className={`font-mono text-sm ${!manualHeights ? "bg-muted" : ""}`}
              />
            </div>

            <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
              <CollapsibleTrigger
                className="flex w-full items-center justify-between rounded-md py-1 text-left text-xs text-muted-foreground hover:text-foreground"
              >
                <span>滑轨、脚轮、间隙</span>
                <ChevronDown
                  className={`size-4 shrink-0 transition-transform ${advancedOpen ? "rotate-180" : ""}`}
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="grid gap-3 pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">滑轨单侧厚</Label>
                    <Input
                      type="number"
                      value={input.slideThicknessPerSide}
                      onChange={(e) =>
                        setNum("slideThicknessPerSide", e.target.value)
                      }
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">脚轮高</Label>
                    <Input
                      type="number"
                      value={input.casterHeight}
                      onChange={(e) => setNum("casterHeight", e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
                <p className="text-[11px] leading-snug text-muted-foreground">
                  示范：滑轨固定在抽屉底部 1515 型材上；抽屉底 1515 与托梁 2020{" "}
                  中心线对齐（非整盒摞在梁上）。底隙 {input.bottomGap}
                  mm 在底框 2020 之上，最下层托梁下沿 = 20 + 底隙。
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">顶隙</Label>
                    <Input
                      type="number"
                      value={input.topGap}
                      onChange={(e) => setNum("topGap", e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">底隙</Label>
                    <Input
                      type="number"
                      value={input.bottomGap}
                      onChange={(e) => setNum("bottomGap", e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">层间距</Label>
                    <Input
                      type="number"
                      value={input.gapBetweenDrawers}
                      onChange={(e) =>
                        setNum("gapBetweenDrawers", e.target.value)
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <Badge variant="outline">{modeLabel[result.layout.drawerHeightMode]}</Badge>
              <Badge variant="secondary">抽屉 {result.drawer.outerWidth}×{result.drawer.outerDepth}</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">正面剖面</CardTitle>
              <CardDescription>与图纸一样从下往上看层高</CardDescription>
            </CardHeader>
            <CardContent>
              <CabinetFrontDiagram input={mergedInput} result={result} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">3D 示意</CardTitle>
              <CardDescription>拖拽旋转</CardDescription>
            </CardHeader>
            <CardContent>
              <CabinetPreview3D input={mergedInput} />
            </CardContent>
          </Card>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="py-3 text-sm text-amber-950 dark:text-amber-100">
            {result.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="cut" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="cut">切割单（采购用）</TabsTrigger>
          <TabsTrigger value="bom">完整 BOM</TabsTrigger>
        </TabsList>
        <TabsContent value="cut" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">下料一览</CardTitle>
              <CardDescription>
                同长度已合并；数字可直接抄到淘宝 / 锯料单
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CutListOverview
                profileTable={profileTable}
                panels={panelCuts}
                hardware={hardwareLines}
              />
              <div className="mt-8 border-t pt-6">
                <AcrylicPanelsDiagram panels={panelCuts} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="bom" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle className="text-base">物料分类</CardTitle>
                <CardDescription>点击展开各类明细</CardDescription>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadBlob(
                      "cabinet-bom.csv",
                      bomToCsv(mergedInput, result),
                      "text/csv;charset=utf-8",
                    )
                  }
                >
                  CSV
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadBlob(
                      "cabinet-bom.txt",
                      bomToText(mergedInput, result.lines, result.warnings),
                      "text/plain;charset=utf-8",
                    )
                  }
                >
                  TXT
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <BomOverview lines={result.lines} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}