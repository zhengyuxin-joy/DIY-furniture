"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { BomOverview } from "@/components/BomOverview";
import { CabinetFrontDiagram } from "@/components/CabinetFrontDiagram";
import { AcrylicPanelsDiagram } from "@/components/AcrylicPanelsDiagram";
import { CutListOverview } from "@/components/CutListOverview";
import {
  availableDrawerStackHeight,
  calculateCabinet,
  computeDrawerHeights,
  EXAMPLE_INPUT,
  fitDrawerHeightsProportional,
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

function parseDrawerHeights(text: string): number[] {
  return text
    .split(/[,，\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n) && n > 0);
}

function drawerHeightsToText(heights: number[]): string {
  return heights.map((h) => String(h)).join(", ");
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

function finalizeInputFromDraft(
  draft: CabinetInput,
  drawerHeightText: string,
): CabinetInput {
  const mode = draft.drawerHeightMode;
  if (mode === "manual") {
    const parsed = parseDrawerHeights(drawerHeightText);
    const base =
      parsed.length > 0 ? parsed : draft.drawerHeights.length ? draft.drawerHeights : [100];
    const drawerCount = base.length;
    const available = availableDrawerStackHeight({
      ...draft,
      drawerCount,
    });
    const drawerHeights = fitDrawerHeightsProportional(base, available);
    return { ...draft, drawerCount, drawerHeights };
  }
  const drawerCount = Math.max(1, draft.drawerCount);
  const withCount = { ...draft, drawerCount };
  const drawerHeights = computeDrawerHeights(withCount);
  return { ...withCount, drawerHeights };
}

export function CalculatorApp() {
  const [appliedInput, setAppliedInput] = useState<CabinetInput>(EXAMPLE_INPUT);
  const [draftInput, setDraftInput] = useState<CabinetInput>(EXAMPLE_INPUT);
  const [draftDrawerHeightText, setDraftDrawerHeightText] = useState(
    drawerHeightsToText(EXAMPLE_INPUT.drawerHeights),
  );
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const pendingApply = useMemo(() => {
    const next = finalizeInputFromDraft(draftInput, draftDrawerHeightText);
    const keys: (keyof CabinetInput)[] = [
      "length",
      "width",
      "height",
      "drawerCount",
      "drawerHeightMode",
      "bottomDrawerWeight",
      "drawerHeights",
      "slideThicknessPerSide",
      "topGap",
      "bottomGap",
      "gapBetweenDrawers",
      "casterHeight",
      "hardwareSpare",
    ];
    for (const k of keys) {
      const a = appliedInput[k];
      const b = next[k];
      if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length || a.some((v, i) => v !== b[i])) return true;
      } else if (a !== b) return true;
    }
    return false;
  }, [appliedInput, draftInput, draftDrawerHeightText]);

  const applyDraft = useCallback(() => {
    const next = finalizeInputFromDraft(draftInput, draftDrawerHeightText);
    setAppliedInput(next);
    setDraftInput(next);
    setDraftDrawerHeightText(drawerHeightsToText(next.drawerHeights));
  }, [draftInput, draftDrawerHeightText]);

  const result = useMemo(
    () => calculateCabinet(appliedInput),
    [appliedInput],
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

  const setDraftNum = (key: keyof CabinetInput, value: string) => {
    const n = Number(value);
    if (!Number.isNaN(n)) setDraftInput((prev) => ({ ...prev, [key]: n }));
  };

  const loadExample = () => {
    setAppliedInput(EXAMPLE_INPUT);
    setDraftInput(EXAMPLE_INPUT);
    setDraftDrawerHeightText(drawerHeightsToText(EXAMPLE_INPUT.drawerHeights));
  };

  const manualHeights = draftInput.drawerHeightMode === "manual";
  const { length: L, width: W, height: H } = appliedInput;

  const previewNetHeight = useMemo(() => {
    const n =
      draftInput.drawerHeightMode === "manual"
        ? parseDrawerHeights(draftDrawerHeightText).length ||
          draftInput.drawerHeights.length ||
          draftInput.drawerCount
        : draftInput.drawerCount;
    return availableDrawerStackHeight({ ...draftInput, drawerCount: n });
  }, [draftInput, draftDrawerHeightText]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            铝型材抽屉柜
          </h1>
          <p className="text-sm text-muted-foreground">
            修改尺寸后点「确定」，按净高规则重算图纸、3D 与采购单
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={loadExample}>
            恢复图纸预设
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() =>
              downloadBlob(
                "cabinet-purchase.csv",
                cutListToCsv(appliedInput, result),
                "text/csv;charset=utf-8",
              )
            }
          >
            导出采购单 CSV
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              downloadBlob(
                "cabinet-bom.csv",
                bomToCsv(appliedInput, result),
                "text/csv;charset=utf-8",
              )
            }
          >
            导出完整 BOM
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <Card className="h-fit xl:sticky xl:top-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">尺寸</CardTitle>
            <CardDescription>
              mm · H 变动会按当前层高比例填满可分配净高（约 {previewNetHeight}{" "}
              mm）
            </CardDescription>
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
                  value={draftInput.length}
                  onChange={(e) => setDraftNum("length", e.target.value)}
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
                  value={draftInput.width}
                  onChange={(e) => setDraftNum("width", e.target.value)}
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
                  value={draftInput.height}
                  onChange={(e) => setDraftNum("height", e.target.value)}
                  className="h-9 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">抽屉分配</Label>
              <Select
                value={draftInput.drawerHeightMode}
                onValueChange={(v) =>
                  setDraftInput((prev) => ({
                    ...prev,
                    drawerHeightMode: v as DrawerHeightMode,
                  }))
                }
              >
                <SelectTrigger className="h-9 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">
                    手动层高（改 H 后按比例缩放）
                  </SelectItem>
                  <SelectItem value="equal">均分净高</SelectItem>
                  <SelectItem value="proportional">底层加高</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {draftInput.drawerHeightMode !== "manual" && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">层数</Label>
                  <Input
                    type="number"
                    min={1}
                    value={draftInput.drawerCount}
                    onChange={(e) => setDraftNum("drawerCount", e.target.value)}
                    className="h-9"
                  />
                </div>
                {draftInput.drawerHeightMode === "proportional" && (
                  <div className="space-y-1">
                    <Label className="text-xs">底层权重</Label>
                    <Input
                      type="number"
                      step={0.1}
                      value={draftInput.bottomDrawerWeight}
                      onChange={(e) =>
                        setDraftNum("bottomDrawerWeight", e.target.value)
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
                value={draftDrawerHeightText}
                readOnly={!manualHeights}
                onChange={(e) => setDraftDrawerHeightText(e.target.value)}
                className={`font-mono text-sm ${!manualHeights ? "bg-muted" : ""}`}
              />
              {manualHeights && (
                <p className="text-[11px] leading-snug text-muted-foreground">
                  点确定后各层会按比例缩放到净高；若要均分或 2:1 底层加高请改上方模式。
                </p>
              )}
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
                      value={draftInput.slideThicknessPerSide}
                      onChange={(e) =>
                        setDraftNum("slideThicknessPerSide", e.target.value)
                      }
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">脚轮高</Label>
                    <Input
                      type="number"
                      value={draftInput.casterHeight}
                      onChange={(e) => setDraftNum("casterHeight", e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">顶隙</Label>
                    <Input
                      type="number"
                      value={draftInput.topGap}
                      onChange={(e) => setDraftNum("topGap", e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">底隙</Label>
                    <Input
                      type="number"
                      value={draftInput.bottomGap}
                      onChange={(e) => setDraftNum("bottomGap", e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">层间距</Label>
                    <Input
                      type="number"
                      value={draftInput.gapBetweenDrawers}
                      onChange={(e) =>
                        setDraftNum("gapBetweenDrawers", e.target.value)
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Button
              type="button"
              className="w-full"
              variant={pendingApply ? "default" : "secondary"}
              disabled={!pendingApply}
              onClick={applyDraft}
            >
              确定 · 生成图纸与采购单
            </Button>
            {pendingApply && (
              <p className="text-center text-[11px] text-amber-600 dark:text-amber-400">
                有未应用的修改，右侧仍是上一次结果
              </p>
            )}
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-6">
          {result.warnings.length > 0 && (
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardContent className="py-3 text-sm text-amber-950 dark:text-amber-100">
                {result.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </CardContent>
            </Card>
          )}

          <section className="space-y-3">
            <h2 className="text-sm font-semibold">加工图纸</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">正面剖面</CardTitle>
                  <CardDescription>
                    {L}×{W}×{H} mm · 抽屉外廓{" "}
                    {result.layout.resolvedDrawerHeights.join(" / ")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <CabinetFrontDiagram input={appliedInput} result={result} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">3D 模型</CardTitle>
                  <CardDescription>拖拽旋转</CardDescription>
                </CardHeader>
                <CardContent>
                  <CabinetPreview3D input={appliedInput} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">亚克力切割图</CardTitle>
                <CardDescription>四角切角与下料尺寸</CardDescription>
              </CardHeader>
              <CardContent>
                <AcrylicPanelsDiagram panels={panelCuts} />
              </CardContent>
            </Card>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold">采购单</h2>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">型材 · 亚克力 · 五金</CardTitle>
                <CardDescription>
                  深×宽×高 {L}×{W}×{H} mm · 含脚轮总高{" "}
                  {result.layout.totalHeightWithCasters} mm
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CutListOverview
                  profileTable={profileTable}
                  panels={panelCuts}
                  hardware={hardwareLines}
                />
              </CardContent>
            </Card>
          </section>

          <Collapsible>
            <CollapsibleTrigger className="flex w-full items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ChevronDown className="size-4" />
              完整物料分类（备查）
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">
              <Card>
                <CardContent className="pt-6">
                  <BomOverview lines={result.lines} />
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </div>
  );
}