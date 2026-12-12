"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { CabinetFrontDiagram } from "@/components/CabinetFrontDiagram";
import { AcrylicPanelsDiagram } from "@/components/AcrylicPanelsDiagram";
import { CutListOverview } from "@/components/CutListOverview";
import {
  availableDrawerStackHeight,
  calculateCabinet,
  computeDrawerHeights,
  EXAMPLE_INPUT,
  type CabinetInput,
  type DrawerHeightMode,
} from "@/lib/calculator";
import {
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
import {
  SLIDE_CLEARANCE_PRESETS,
  slidePresetIdForGap,
} from "@/lib/slidePresets";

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

const MODE_LABEL: Record<DrawerHeightMode, string> = {
  proportional: "底层加高（2:1）",
  equal: "均分净高",
  manual: "手动",
};

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function finalizeInputFromDraft(draft: CabinetInput): CabinetInput {
  const drawerCount = Math.max(1, draft.drawerCount);
  const withCount = { ...draft, drawerCount };
  const drawerHeights = computeDrawerHeights(withCount);
  return { ...withCount, drawerHeights };
}

function inputsPending(a: CabinetInput, b: CabinetInput): boolean {
  const keys: (keyof CabinetInput)[] = [
    "length",
    "width",
    "height",
    "drawerCount",
    "drawerHeightMode",
    "bottomDrawerWeight",
    "slideThicknessPerSide",
    "handleHoleSpacingMm",
    "handleLengthMm",
    "topGap",
    "bottomGap",
    "gapBetweenDrawers",
    "casterHeight",
    "hardwareSpare",
  ];
  return keys.some((k) => a[k] !== b[k]);
}

export function CalculatorApp() {
  const [appliedInput, setAppliedInput] = useState<CabinetInput>(() =>
    finalizeInputFromDraft(EXAMPLE_INPUT),
  );
  const [draftInput, setDraftInput] = useState<CabinetInput>(EXAMPLE_INPUT);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const draftFinal = useMemo(
    () => finalizeInputFromDraft(draftInput),
    [draftInput],
  );

  const pendingApply = useMemo(
    () => inputsPending(appliedInput, draftFinal),
    [appliedInput, draftFinal],
  );

  const applyDraft = useCallback(() => {
    setAppliedInput(draftFinal);
    setDraftInput(draftFinal);
  }, [draftFinal]);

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
    const next = finalizeInputFromDraft(EXAMPLE_INPUT);
    setAppliedInput(next);
    setDraftInput(EXAMPLE_INPUT);
  };

  const { length: L, width: W, height: H } = appliedInput;
  const previewNetHeight = availableDrawerStackHeight(draftFinal);
  const previewHeightsText = draftFinal.drawerHeights.join(" / ");
  const draftInternalW = draftInput.width - 40;
  const draftDrawerOuterW =
    draftInternalW - 2 * draftInput.slideThicknessPerSide;
  const slidePresetId = slidePresetIdForGap(draftInput.slideThicknessPerSide);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            铝型材抽屉柜
          </h1>
          <p className="text-sm text-muted-foreground">
            只需改 L / W / H 与层数；层高自动算满净高，点确定更新图纸与采购单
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
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <Card className="h-fit xl:sticky xl:top-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">尺寸</CardTitle>
            <CardDescription>
              可分配净高约 {previewNetHeight} mm · 确定后生成各层外廓高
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
              <Label className="text-xs">抽屉层高</Label>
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
                  <SelectValue>
                    {MODE_LABEL[draftInput.drawerHeightMode]}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="proportional">底层加高（2:1）</SelectItem>
                  <SelectItem value="equal">均分净高</SelectItem>
                </SelectContent>
              </Select>
            </div>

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

            <div className="rounded-md border bg-muted/40 px-3 py-2">
              <p className="text-[11px] text-muted-foreground">
                各层外廓高（下→上，自动生成）
              </p>
              <p className="font-mono text-sm tabular-nums">{previewHeightsText}</p>
            </div>

            <div className="space-y-3 border-t pt-3">
              <p className="text-xs font-medium">滑轨留缝</p>
              <Select
                value={slidePresetId}
                onValueChange={(id) => {
                  const preset = SLIDE_CLEARANCE_PRESETS.find((p) => p.id === id);
                  if (preset?.gapPerSideMm != null) {
                    setDraftInput((prev) => ({
                      ...prev,
                      slideThicknessPerSide: preset.gapPerSideMm!,
                    }));
                  }
                }}
              >
                <SelectTrigger className="h-9 w-full text-xs">
                  <SelectValue placeholder="滑轨规格" />
                </SelectTrigger>
                <SelectContent>
                  {SLIDE_CLEARANCE_PRESETS.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs">
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="space-y-1">
                <Label className="text-xs">单侧留缝 (mm)</Label>
                <Input
                  type="number"
                  step={0.1}
                  value={draftInput.slideThicknessPerSide}
                  onChange={(e) =>
                    setDraftNum("slideThicknessPerSide", e.target.value)
                  }
                  className="h-9 font-mono"
                />
                <p className="text-[11px] leading-snug text-muted-foreground">
                  按滑轨说明书填写：净宽 {draftInternalW} mm → 抽屉外宽约{" "}
                  <span className="font-mono">{Math.round(draftDrawerOuterW)}</span>{" "}
                  mm（两侧各留 {draftInput.slideThicknessPerSide} mm）
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium">拉手（抽面 1515 钻孔）</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">孔距</Label>
                  <Input
                    type="number"
                    step={0.5}
                    value={draftInput.handleHoleSpacingMm}
                    onChange={(e) =>
                      setDraftNum("handleHoleSpacingMm", e.target.value)
                    }
                    className="h-9 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">拉手总长</Label>
                  <Input
                    type="number"
                    step={1}
                    value={draftInput.handleLengthMm}
                    onChange={(e) => setDraftNum("handleLengthMm", e.target.value)}
                    className="h-9 font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] leading-snug text-muted-foreground">
                宽向抽面型材 M5 过孔 ×2、孔心距 = 孔距；采购单与型材加工表同步。
              </p>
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
        </div>
      </div>
    </div>
  );
}