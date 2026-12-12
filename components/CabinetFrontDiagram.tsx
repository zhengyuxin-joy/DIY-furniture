"use client";

import type { CabinetInput, CalculationResult } from "@/lib/calculator";
import {
  CABINET_HAS_BOTTOM_HORIZONTAL_FRAME,
  FRAME_PROFILE_MM,
} from "@/lib/calculator";

const DRAWER_FILL = [
  "hsl(199 89% 48% / 0.6)",
  "hsl(199 72% 52% / 0.55)",
  "hsl(199 58% 58% / 0.5)",
  "hsl(199 48% 64% / 0.45)",
];

export function CabinetFrontDiagram({
  input,
  result,
}: {
  input: CabinetInput;
  result: CalculationResult;
}) {
  const { height: H, width: W, topGap, bottomGap, gapBetweenDrawers } = input;
  const heights = [...result.layout.resolvedDrawerHeights];
  const padX = 56;
  const padTop = 28;
  const padBottom = 40;
  const scale = 380 / H;
  const totalH = H * scale;
  const frameW = 168;
  const fx = padX;
  const drawerW = frameW * (result.drawer.outerWidth / W);

  type Block = {
    y: number;
    h: number;
    label: string;
    kind: "drawer" | "gap";
    drawerIndex?: number;
  };
  const blocks: Block[] = [];

  let yBottom = padTop + totalH;
  if (CABINET_HAS_BOTTOM_HORIZONTAL_FRAME) {
    const frameBand = FRAME_PROFILE_MM * scale;
    yBottom -= frameBand;
    blocks.push({
      y: yBottom,
      h: frameBand,
      label: "底框前后梁",
      kind: "gap",
    });
  }
  yBottom -= bottomGap * scale;
  blocks.push({
    y: yBottom,
    h: bottomGap * scale,
    label: `底隙${bottomGap}`,
    kind: "gap",
  });

  heights.forEach((dh, i) => {
    yBottom -= dh * scale;
    blocks.push({
      y: yBottom,
      h: dh * scale,
      label: String(dh),
      kind: "drawer",
      drawerIndex: i,
    });
    if (i < heights.length - 1) {
      yBottom -= gapBetweenDrawers * scale;
      blocks.push({
        y: yBottom,
        h: gapBetweenDrawers * scale,
        label: String(gapBetweenDrawers),
        kind: "gap",
      });
    }
  });

  yBottom -= topGap * scale;
  blocks.push({
    y: yBottom,
    h: topGap * scale,
    label: `顶隙${topGap}`,
    kind: "gap",
  });

  const topFrame = FRAME_PROFILE_MM * scale;
  yBottom -= topFrame;
  blocks.push({
    y: yBottom,
    h: topFrame,
    label: "顶框2020",
    kind: "gap",
  });

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 320 ${padTop + totalH + padBottom}`}
        className="w-full max-h-[min(420px,50vh)]"
        role="img"
        aria-label="柜体正面剖面"
      >
        <rect
          x={fx - 5}
          y={padTop}
          width={frameW + 10}
          height={totalH}
          className="fill-muted/40 stroke-foreground/30"
          strokeWidth="2"
          rx="3"
        />
        <text x={fx - 8} y={padTop + totalH / 2} textAnchor="end" className="fill-foreground text-[11px] font-medium" transform={`rotate(-90 ${fx - 8} ${padTop + totalH / 2})`}>
          H={H}
        </text>

        {blocks.map((b, idx) =>
          b.kind === "drawer" ? (
            <g key={idx}>
              <rect
                x={fx + (frameW - drawerW) / 2}
                y={b.y}
                width={drawerW}
                height={b.h}
                fill={DRAWER_FILL[(b.drawerIndex ?? 0) % DRAWER_FILL.length]}
                className="stroke-sky-700/50"
                strokeWidth="1.2"
                rx="2"
              />
              <text
                x={fx + frameW / 2}
                y={b.y + b.h / 2 + 4}
                textAnchor="middle"
                className="fill-foreground text-[10px] font-semibold"
              >
                第{(b.drawerIndex ?? 0) + 1}层 {b.label}
              </text>
            </g>
          ) : (
            <line
              key={idx}
              x1={fx}
              x2={fx + frameW}
              y1={b.y}
              y2={b.y}
              stroke="currentColor"
              className="text-amber-600/40"
              strokeDasharray="5 4"
            />
          ),
        )}

        <text x={fx + frameW / 2} y={padTop + totalH + 24} textAnchor="middle" className="fill-muted-foreground text-[10px]">
          抽屉宽 {result.drawer.outerWidth} · 深 {result.drawer.outerDepth}
        </text>
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">
        正面剖面（下→上），蓝块为抽屉外廓高度
      </figcaption>
    </figure>
  );
}