"use client";

import { useId, useMemo } from "react";
import type { CabinetInput, CalculationResult } from "@/lib/calculator";
import {
  CABINET_HAS_BOTTOM_HORIZONTAL_FRAME,
  FRAME_PROFILE_MM,
  PANEL_CORNER_NOTCH_MM,
} from "@/lib/calculator";

function fmt(n: number): string {
  return n.toFixed(2);
}

export function CabinetFrontDiagram({
  input,
  result,
}: {
  input: CabinetInput;
  result: CalculationResult;
}) {
  const arrowId = useId().replace(/:/g, "");
  const hatchId = useId().replace(/:/g, "h");
  const {
    height: H,
    width: W,
    topGap,
    bottomGap,
    slideThicknessPerSide,
    casterHeight,
  } = input;
  const heights = result.layout.resolvedDrawerHeights;
  const drawerBottoms = result.layout.drawerBottomsFromBottom;
  const railBottoms = result.layout.railHeightsFromBottom;
  const outerW = result.drawer.outerWidth;

  const g = useMemo(() => {
    const padL = 78;
    const padR = 70;
    const padT = 32;
    const padB = 48;
    const s = 360 / H;
    const frameW = W * s;
    const p = FRAME_PROFILE_MM * s;
    const slide = slideThicknessPerSide * s;
    const drawerW = outerW * s;
    const innerW = frameW - 2 * p;
    const fx = padL;
    const fy = padT;
    const totalH = H * s;
    const notch = Math.max(2.5, PANEL_CORNER_NOTCH_MM * s * 0.9);
    const physToSvgY = (yFromBottom: number) => fy + totalH - yFromBottom * s;

    const railCenters = railBottoms.map((rb) => rb + FRAME_PROFILE_MM / 2);
    const railPitches = railCenters.slice(1).map((rc, i) => rc - railCenters[i]!);

    const drawerLeft = fx + p + slide;
    const topPitch =
      heights.length > 0
        ? heights[heights.length - 1]! + input.gapBetweenDrawers
        : 0;

    return {
      padL,
      padR,
      padT,
      padB,
      fx,
      fy,
      frameW,
      p,
      innerW,
      drawerW,
      slide,
      totalH,
      notch,
      physToSvgY,
      railCenters,
      railPitches,
      topPitch,
      drawerLeft,
      viewW: padL + frameW + padR + 16,
      viewH: padT + totalH + padB + casterHeight * s * 0.4,
    };
  }, [
    H,
    W,
    topGap,
    outerW,
    slideThicknessPerSide,
    casterHeight,
    railBottoms,
    heights,
    drawerBottoms,
  ]);

  const dimV = (
    x: number,
    yLo: number,
    yHi: number,
    label: string,
    right: boolean,
    key: string,
  ) => {
    const y0 = Math.min(yLo, yHi);
    const y1 = Math.max(yLo, yHi);
    const ext = 5;
    const off = right ? 12 : -12;
    return (
      <g key={key} className="font-mono text-[10px] fill-foreground">
        <line
          x1={x}
          y1={y0}
          x2={x + (right ? ext : -ext)}
          y2={y0}
          stroke="currentColor"
          strokeWidth={0.65}
        />
        <line
          x1={x}
          y1={y1}
          x2={x + (right ? ext : -ext)}
          y2={y1}
          stroke="currentColor"
          strokeWidth={0.65}
        />
        <line
          x1={x + off}
          y1={y0}
          x2={x + off}
          y2={y1}
          stroke="currentColor"
          strokeWidth={0.75}
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
        <text
          x={x + off + (right ? 3 : -3)}
          y={(y0 + y1) / 2}
          textAnchor={right ? "start" : "end"}
          dominantBaseline="middle"
        >
          {label}
        </text>
      </g>
    );
  };

  return (
    <figure className="w-full">
      <svg
        viewBox={`0 0 ${g.viewW} ${g.viewH}`}
        className="mx-auto w-full max-h-[min(500px,58vh)]"
        role="img"
        aria-label="柜体正面 CAD"
      >
        <defs>
          <marker
            id={arrowId}
            markerWidth="6"
            markerHeight="6"
            refX="3"
            refY="3"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
          </marker>
          <pattern
            id={hatchId}
            patternUnits="userSpaceOnUse"
            width="5"
            height="5"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="5" stroke="#94a3b8" strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* 立柱 */}
        <rect
          x={g.fx}
          y={g.fy}
          width={g.p}
          height={g.totalH}
          fill={`url(#${hatchId})`}
          stroke="#64748b"
        />
        <rect
          x={g.fx + g.frameW - g.p}
          y={g.fy}
          width={g.p}
          height={g.totalH}
          fill={`url(#${hatchId})`}
          stroke="#64748b"
        />
        {/* 顶、底前横梁 */}
        <rect
          x={g.fx + g.p}
          y={g.fy}
          width={g.innerW}
          height={g.p}
          fill={`url(#${hatchId})`}
          stroke="#64748b"
        />
        <rect
          x={g.fx + g.p}
          y={g.fy + g.totalH - g.p}
          width={g.innerW}
          height={g.p}
          fill={`url(#${hatchId})`}
          stroke="#64748b"
        />

        {/* 每层托梁中心线（正面看为左右立柱上的红标 + 向内短线） */}
        {g.railCenters.map((rc, i) => {
          const sy = g.physToSvgY(rc);
          return (
            <g key={`rail-${i}`}>
              <line
                x1={g.fx + g.p}
                y1={sy}
                x2={g.fx + g.frameW - g.p}
                y2={sy}
                stroke="#ef4444"
                strokeWidth={1}
                opacity={0.85}
              />
              <rect
                x={g.fx}
                y={sy - 1.8}
                width={g.p}
                height={3.6}
                fill="#dc2626"
              />
              <rect
                x={g.fx + g.frameW - g.p}
                y={sy - 1.8}
                width={g.p}
                height={3.6}
                fill="#dc2626"
              />
            </g>
          );
        })}

        {/* 抽屉外廓（与 layout 一致，非手算叠放） */}
        {heights.map((dh, i) => {
          const db = drawerBottoms[i] ?? 0;
          const y = g.physToSvgY(db + dh);
          const h = dh * (g.totalH / H);
          const handleW = g.drawerW * 0.38;
          const handleH = Math.max(3, h * 0.07);
          return (
            <g key={`dr-${i}`}>
              <rect
                x={g.drawerLeft}
                y={y}
                width={g.drawerW}
                height={h}
                fill="#e8f4fc"
                stroke="#475569"
                strokeWidth={0.9}
              />
              {[
                [0, 0],
                [g.drawerW - g.notch, 0],
                [g.drawerW - g.notch, h - g.notch],
                [0, h - g.notch],
              ].map(([nx, ny], j) => (
                <rect
                  key={j}
                  x={g.drawerLeft + nx}
                  y={y + ny}
                  width={g.notch}
                  height={g.notch}
                  fill="#fff"
                  stroke="#dc2626"
                  strokeWidth={0.5}
                />
              ))}
              <rect
                x={g.drawerLeft + (g.drawerW - handleW) / 2}
                y={y + h * 0.14}
                width={handleW}
                height={handleH}
                rx={handleH / 2}
                fill="#b8c5d1"
                stroke="#64748b"
                strokeWidth={0.5}
              />
            </g>
          );
        })}

        {/* 底隙 / 顶隙标注线 */}
        {CABINET_HAS_BOTTOM_HORIZONTAL_FRAME && (
          <line
            x1={g.fx + g.p + 8}
            x2={g.fx + g.frameW - g.p - 8}
            y1={g.physToSvgY(FRAME_PROFILE_MM + bottomGap)}
            y2={g.physToSvgY(FRAME_PROFILE_MM + bottomGap)}
            stroke="#f59e0b"
            strokeWidth={0.7}
            strokeDasharray="4 3"
          />
        )}
        <line
          x1={g.fx + g.p + 8}
          x2={g.fx + g.frameW - g.p - 8}
          y1={g.physToSvgY(H - FRAME_PROFILE_MM - topGap)}
          y2={g.physToSvgY(H - FRAME_PROFILE_MM - topGap)}
          stroke="#f59e0b"
          strokeWidth={0.7}
          strokeDasharray="4 3"
        />

        {/* 脚轮 */}
        {[0, 1].map((i) => {
          const cx = i === 0 ? g.fx + g.p / 2 : g.fx + g.frameW - g.p / 2;
          const cy = g.fy + g.totalH + 11;
          return (
            <g key={`wh-${i}`}>
              <circle cx={cx} cy={cy} r={5.5} fill="#edf2f7" stroke="#94a3b8" />
              <circle cx={cx} cy={cy} r={2} fill="#475569" />
            </g>
          );
        })}

        {/* 右：总高 + 各抽屉外廓 H */}
        {dimV(
          g.fx + g.frameW + 16,
          g.fy,
          g.fy + g.totalH,
          fmt(H),
          true,
        )}
        {heights.map((dh, i) => {
          const db = drawerBottoms[i] ?? 0;
          return dimV(
            g.fx + g.frameW + 32,
            g.physToSvgY(db + dh),
            g.physToSvgY(db),
            fmt(dh),
            true,
          );
        })}

        {/* 左：托梁中心距（下图 110 / 212.5） */}
        {g.railPitches.map((pitch, i) => {
          const yA = g.physToSvgY(g.railCenters[i]!);
          const yB = g.physToSvgY(g.railCenters[i + 1]!);
          return dimV(g.fx - 14 - i * 5, yA, yB, fmt(pitch), false);
        })}
        {g.railCenters.length > 0 && (
          dimV(
            g.fx - 14,
            g.physToSvgY(
              drawerBottoms[heights.length - 1]! +
                heights[heights.length - 1]!,
            ),
            g.physToSvgY(g.railCenters[g.railCenters.length - 1]!),
            fmt(g.topPitch),
            false,
          )
        )}

        {/* 上：13 + 274 */}
        <g className="font-mono text-[10px] fill-foreground">
          <text
            x={g.fx + g.p + g.slide / 2}
            y={g.fy - 18}
            textAnchor="middle"
          >
            {fmt(slideThicknessPerSide)}
          </text>
          <line
            x1={g.fx + g.p}
            y1={g.fy - 12}
            x2={g.fx + g.p + g.slide}
            y2={g.fy - 12}
            stroke="currentColor"
            strokeWidth={0.7}
          />
          <line
            x1={g.drawerLeft}
            y1={g.fy - 26}
            x2={g.drawerLeft + g.drawerW}
            y2={g.fy - 26}
            stroke="currentColor"
            strokeWidth={0.8}
            markerStart={`url(#${arrowId})`}
            markerEnd={`url(#${arrowId})`}
          />
          <text
            x={g.drawerLeft + g.drawerW / 2}
            y={g.fy - 30}
            textAnchor="middle"
          >
            {fmt(outerW)}
          </text>
        </g>
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">
        正视（与 §6 同一套 layout：托梁中心距、抽屉外廓高、274 宽）
      </figcaption>
    </figure>
  );
}