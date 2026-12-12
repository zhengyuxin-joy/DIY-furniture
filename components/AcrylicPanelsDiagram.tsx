"use client";

import { useId } from "react";
import type { PanelCutRow } from "@/lib/export";
import {
  PANEL_CORNER_NOTCH_MM,
  PANEL_HEIGHT_EXTRA_MM,
  PANEL_INSET_LW_MM,
} from "@/lib/calculator";
import { Badge } from "@/components/ui/badge";

function formatDim(mm: number): string {
  return mm.toFixed(2);
}

function notchedRectPath(w: number, h: number, n: number): string {
  return [
    `M ${n} 0`,
    `L ${w - n} 0`,
    `L ${w - n} ${n}`,
    `L ${w} ${n}`,
    `L ${w} ${h - n}`,
    `L ${w - n} ${h - n}`,
    `L ${w - n} ${h}`,
    `L ${n} ${h}`,
    `L ${n} ${h - n}`,
    `L 0 ${h - n}`,
    `L 0 ${n}`,
    `L ${n} ${n}`,
    "Z",
  ].join(" ");
}

function isBottomPanel(name: string): boolean {
  return name.includes("底板");
}

type DimLineProps = {
  scale: number;
  ox: number;
  oy: number;
};

function HorizontalDim({
  x0,
  x1,
  y,
  label,
  scale,
  ox,
  oy,
  arrowId,
  below = true,
}: DimLineProps & {
  x0: number;
  x1: number;
  y: number;
  label: string;
  arrowId: string;
  below?: boolean;
}) {
  const ext = 10 / scale;
  const off = (below ? 18 : -18) / scale;
  const ty = y + off;
  const ey0 = y + (below ? ext : -ext);
  const ey1 = y + (below ? ext : -ext);
  return (
    <g className="text-[11px] fill-foreground">
      <line
        x1={ox + x0}
        y1={oy + y}
        x2={ox + x0}
        y2={oy + ey0}
        stroke="currentColor"
        strokeWidth={1 / scale}
        opacity={0.5}
      />
      <line
        x1={ox + x1}
        y1={oy + y}
        x2={ox + x1}
        y2={oy + ey1}
        stroke="currentColor"
        strokeWidth={1 / scale}
        opacity={0.5}
      />
      <line
        x1={ox + x0}
        y1={oy + ty}
        x2={ox + x1}
        y2={oy + ty}
        stroke="currentColor"
        strokeWidth={1 / scale}
        markerStart={`url(#${arrowId})`}
        markerEnd={`url(#${arrowId})`}
      />
      <text
        x={ox + (x0 + x1) / 2}
        y={oy + ty + (below ? 14 : -6) / scale}
        textAnchor="middle"
        className="font-mono tabular-nums"
      >
        {label}
      </text>
    </g>
  );
}

function VerticalDim({
  y0,
  y1,
  x,
  label,
  scale,
  ox,
  oy,
  arrowId,
  right = true,
}: DimLineProps & {
  y0: number;
  y1: number;
  x: number;
  label: string;
  arrowId: string;
  right?: boolean;
}) {
  const ext = 10 / scale;
  const off = (right ? 22 : -22) / scale;
  const tx = x + off;
  const ex0 = x + (right ? ext : -ext);
  return (
    <g className="text-[11px] fill-foreground">
      <line
        x1={ox + x}
        y1={oy + y0}
        x2={ox + ex0}
        y2={oy + y0}
        stroke="currentColor"
        strokeWidth={1 / scale}
        opacity={0.5}
      />
      <line
        x1={ox + x}
        y1={oy + y1}
        x2={ox + ex0}
        y2={oy + y1}
        stroke="currentColor"
        strokeWidth={1 / scale}
        opacity={0.5}
      />
      <line
        x1={ox + tx}
        y1={oy + y0}
        x2={ox + tx}
        y2={oy + y1}
        stroke="currentColor"
        strokeWidth={1 / scale}
        markerStart={`url(#${arrowId})`}
        markerEnd={`url(#${arrowId})`}
      />
      <text
        x={ox + tx + (right ? 8 : -8) / scale}
        y={oy + (y0 + y1) / 2}
        textAnchor={right ? "start" : "end"}
        dominantBaseline="middle"
        className="font-mono tabular-nums"
      >
        {label}
      </text>
    </g>
  );
}

function NotchCallout({
  x,
  y,
  scale,
  ox,
  oy,
}: DimLineProps & { x: number; y: number }) {
  const n = PANEL_CORNER_NOTCH_MM;
  const s = 1 / scale;
  return (
    <g>
      <line
        x1={ox + x}
        y1={oy + y}
        x2={ox + x + n}
        y2={oy + y}
        stroke="#dc2626"
        strokeWidth={1.2 * s}
      />
      <line
        x1={ox + x}
        y1={oy + y}
        x2={ox + x}
        y2={oy + y + n}
        stroke="#dc2626"
        strokeWidth={1.2 * s}
      />
      <text
        x={ox + x + n + 4 / scale}
        y={oy + y + n / 2}
        fontSize={10 / scale}
        fill="#dc2626"
        className="font-mono"
      >
        {n}×{n}
      </text>
    </g>
  );
}

function PanelCutDrawing({ row }: { row: PanelCutRow }) {
  const arrowId = useId().replace(/:/g, "");
  const W = row.widthMm;
  const H = row.heightMm;
  const bottom = isBottomPanel(row.name);
  const notch = PANEL_CORNER_NOTCH_MM;
  const profW = W - 2 * PANEL_INSET_LW_MM;
  const profH = H - PANEL_HEIGHT_EXTRA_MM;
  const insetX = PANEL_INSET_LW_MM;
  const insetY = PANEL_HEIGHT_EXTRA_MM / 2;

  const pad = 42;
  const drawW = W + pad * 2 + 36;
  const drawH = H + pad * 2 + 28;
  const ox = pad;
  const oy = pad;
  const scale = 1;

  const cutPath = bottom
    ? notchedRectPath(W, H, notch)
    : `M 0 0 H ${W} V ${H} H 0 Z`;

  return (
    <svg
      viewBox={`0 0 ${drawW} ${drawH}`}
      className="mx-auto h-auto w-full max-w-md"
      role="img"
      aria-label={`${row.name}切割图 ${formatDim(W)}×${formatDim(H)}`}
    >
      <defs>
        <marker
          id={arrowId}
          markerWidth="8"
          markerHeight="8"
          refX="4"
          refY="4"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L8,4 L0,8 Z" fill="currentColor" />
        </marker>
      </defs>

      <rect
        x={0}
        y={0}
        width={drawW}
        height={drawH}
        className="fill-muted/40"
        rx={4}
      />

      <g transform={`translate(${ox}, ${oy})`}>
        {/* 型材槽位参考（与你 CAD 里 244×72.5 同款净寸） */}
        <rect
          x={insetX}
          y={insetY}
          width={profW}
          height={profH}
          fill="none"
          stroke="white"
          strokeWidth={2.5 / scale}
          opacity={0.95}
        />
        <rect
          x={insetX}
          y={insetY}
          width={profW}
          height={profH}
          fill="none"
          stroke="#94a3b8"
          strokeWidth={1 / scale}
          strokeDasharray={`${4 / scale} ${3 / scale}`}
          opacity={0.7}
        />

        <path
          d={cutPath}
          fill="#cbd5e1"
          fillOpacity={0.85}
          stroke="#dc2626"
          strokeWidth={2.2 / scale}
          strokeLinejoin="miter"
        />

        {bottom && (
          <NotchCallout x={0} y={H - notch} scale={scale} ox={0} oy={0} />
        )}

        {/* 与你 CAD 一致：标注 1515 槽内净长宽（例 244.00×72.50） */}
        <HorizontalDim
          x0={insetX}
          x1={insetX + profW}
          y={H}
          label={formatDim(profW)}
          scale={scale}
          ox={0}
          oy={0}
          arrowId={arrowId}
          below
        />
        <VerticalDim
          y0={insetY}
          y1={insetY + profH}
          x={W}
          label={formatDim(profH)}
          scale={scale}
          ox={0}
          oy={0}
          arrowId={arrowId}
          right
        />

        <text
          x={W / 2}
          y={-8 / scale}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[9px] tabular-nums"
        >
          外轮廓 {formatDim(W)}×{formatDim(H)}（含两侧各 +{PANEL_INSET_LW_MM} 入槽）
        </text>
      </g>

      <text
        x={drawW / 2}
        y={drawH - 8}
        textAnchor="middle"
        className="fill-muted-foreground text-[10px]"
      >
        红框=外轮廓刀路 · 白框=1515 槽内净敞口 · 厚 {row.thicknessMm} mm
      </text>
    </svg>
  );
}

export function AcrylicPanelsDiagram({ panels }: { panels: PanelCutRow[] }) {
  if (panels.length === 0) return null;

  return (
    <div className="space-y-3 border-t pt-6">
      <div>
        <p className="text-sm font-medium">亚克力切割图</p>
        <p className="text-xs text-muted-foreground">
          按导出的切割尺寸出图；底板四角各切 {PANEL_CORNER_NOTCH_MM}×
          {PANEL_CORNER_NOTCH_MM} mm 缺口（与清单备注一致）
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {panels.map((p) => (
          <div
            key={`${p.name}-${p.widthMm}-${p.heightMm}`}
            className="overflow-hidden rounded-lg border bg-card"
          >
            <div className="flex items-start justify-between gap-2 border-b px-3 py-2">
              <div>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="font-mono text-xs text-muted-foreground tabular-nums">
                  外轮廓 {formatDim(p.widthMm)} × {formatDim(p.heightMm)} mm
                </p>
              </div>
              <Badge variant="secondary">×{p.quantity}</Badge>
            </div>
            <div className="p-2">
              <PanelCutDrawing row={p} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}