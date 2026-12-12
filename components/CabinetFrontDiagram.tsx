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

function ProfileBar({
  x,
  y,
  w,
  h,
  hatchId,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  hatchId: string;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={`url(#${hatchId})`}
      stroke="#64748b"
      strokeWidth={1}
    />
  );
}

function DrawerFrontPanel({
  x,
  y,
  w,
  h,
  notch,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  notch: number;
}) {
  const handleW = w * 0.36;
  const handleH = Math.max(3, h * 0.08);
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="#dce9f4"
        fillOpacity={0.92}
        stroke="#64748b"
        strokeWidth={1}
      />
      {[
        [0, 0],
        [w - notch, 0],
        [w - notch, h - notch],
        [0, h - notch],
      ].map(([nx, ny], i) => (
        <rect
          key={i}
          x={x + nx}
          y={y + ny}
          width={notch}
          height={notch}
          fill="#f8fafc"
          stroke="#dc2626"
          strokeWidth={0.6}
        />
      ))}
      <rect
        x={x + (w - handleW) / 2}
        y={y + h * 0.12}
        width={handleW}
        height={handleH}
        rx={handleH / 2}
        fill="#94a3b8"
        stroke="#475569"
        strokeWidth={0.6}
      />
    </g>
  );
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
    gapBetweenDrawers,
    slideThicknessPerSide,
    casterHeight,
  } = input;
  const heights = result.layout.resolvedDrawerHeights;
  const railBottoms = result.layout.railHeightsFromBottom;
  const outerW = result.drawer.outerWidth;

  const layout = useMemo(() => {
    const padL = 72;
    const padR = 64;
    const padT = 28;
    const padB = 52 + Math.min(casterHeight * 0.35, 22);
    const s = 340 / W;
    const frameW = W * s;
    const p = FRAME_PROFILE_MM * s;
    const innerW = frameW - 2 * p;
    const drawerW = outerW * s;
    const slide = slideThicknessPerSide * s;
    const fx = padL;
    const fy = padT;
    const totalH = H * s;
    const notch = Math.max(2, PANEL_CORNER_NOTCH_MM * s * 0.85);

    type Seg =
      | { kind: "frame-bottom" | "frame-top"; y: number; h: number }
      | { kind: "gap"; y: number; h: number; mm: number }
      | { kind: "drawer"; y: number; h: number; mm: number; i: number };

    const segs: Seg[] = [];
    let y = fy + totalH;

    if (CABINET_HAS_BOTTOM_HORIZONTAL_FRAME) {
      y -= p;
      segs.push({ kind: "frame-bottom", y, h: p });
    }
    y -= bottomGap * s;
    segs.push({ kind: "gap", y, h: bottomGap * s, mm: bottomGap });

    heights.forEach((dh, i) => {
      y -= dh * s;
      segs.push({ kind: "drawer", y, h: dh * s, mm: dh, i });
      if (i < heights.length - 1) {
        y -= gapBetweenDrawers * s;
        segs.push({
          kind: "gap",
          y,
          h: gapBetweenDrawers * s,
          mm: gapBetweenDrawers,
        });
      }
    });

    y -= topGap * s;
    segs.push({ kind: "gap", y, h: topGap * s, mm: topGap });
    y -= p;
    segs.push({ kind: "frame-top", y, h: p });

    const railYs = railBottoms.map(
      (rb) => fy + totalH - rb * s - (FRAME_PROFILE_MM * s) / 2,
    );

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
      segs,
      railYs,
      leftPitch,
      viewW: padL + frameW + padR + 20,
      viewH: padT + totalH + padB,
    };
  }, [
    H,
    W,
    topGap,
    bottomGap,
    gapBetweenDrawers,
    slideThicknessPerSide,
    casterHeight,
    heights,
    railBottoms,
    outerW,
  ]);

  const dimV = (
    x: number,
    y0: number,
    y1: number,
    label: string,
    right = false,
  ) => {
    const ext = 6;
    const off = right ? 14 : -14;
    return (
      <g className="font-mono text-[10px] fill-foreground" key={`${x}-${y0}-${label}`}>
        <line x1={x} y1={y0} x2={x + (right ? ext : -ext)} y2={y0} stroke="currentColor" strokeWidth={0.7} />
        <line x1={x} y1={y1} x2={x + (right ? ext : -ext)} y2={y1} stroke="currentColor" strokeWidth={0.7} />
        <line
          x1={x + off}
          y1={y0}
          x2={x + off}
          y2={y1}
          stroke="currentColor"
          strokeWidth={0.8}
          markerStart={`url(#${arrowId})`}
          markerEnd={`url(#${arrowId})`}
        />
        <text
          x={x + off + (right ? 4 : -4)}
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
        viewBox={`0 0 ${layout.viewW} ${layout.viewH}`}
        className="mx-auto w-full max-h-[min(480px,55vh)]"
        role="img"
        aria-label="柜体 CAD 正面图"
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
        <ProfileBar
          hatchId={hatchId}
          x={layout.fx}
          y={layout.fy}
          w={layout.p}
          h={layout.totalH}
        />
        <ProfileBar
          hatchId={hatchId}
          x={layout.fx + layout.frameW - layout.p}
          y={layout.fy}
          w={layout.p}
          h={layout.totalH}
        />
        {/* 顶/底框前梁 */}
        <ProfileBar
          hatchId={hatchId}
          x={layout.fx + layout.p}
          y={layout.fy}
          w={layout.innerW}
          h={layout.p}
        />

        {/* 侧托梁（正面看为左右短线） */}
        {layout.railYs.map((ry, i) => (
          <g key={`rail-${i}`}>
            <rect
              x={layout.fx}
              y={ry - 1.5}
              width={layout.p}
              height={3}
              fill="#dc2626"
            />
            <rect
              x={layout.fx + layout.frameW - layout.p}
              y={ry - 1.5}
              width={layout.p}
              height={3}
              fill="#dc2626"
            />
          </g>
        ))}

        {layout.segs.map((seg, idx) => {
          if (seg.kind === "drawer") {
            const dx = layout.fx + layout.p + layout.slide;
            return (
              <DrawerFrontPanel
                key={idx}
                x={dx}
                y={seg.y}
                w={layout.drawerW}
                h={seg.h}
                notch={layout.notch}
              />
            );
          }
          if (seg.kind === "gap" && seg.mm > 0) {
            return (
              <line
                key={idx}
                x1={layout.fx + layout.p}
                x2={layout.fx + layout.frameW - layout.p}
                y1={seg.y}
                y2={seg.y}
                stroke="#f59e0b"
                strokeWidth={0.8}
                strokeDasharray="3 2"
                opacity={0.7}
              />
            );
          }
          return null;
        })}

        {/* 脚轮示意 */}
        {[0, 1].map((i) => {
          const cx =
            i === 0 ? layout.fx + layout.p / 2 : layout.fx + layout.frameW - layout.p / 2;
          const cy = layout.fy + layout.totalH + 10;
          return (
            <g key={`caster-${i}`}>
              <circle cx={cx} cy={cy} r={5} fill="#e2e8f0" stroke="#94a3b8" />
              <circle cx={cx} cy={cy} r={2} fill="#64748b" />
            </g>
          );
        })}

        {/* 右：总高 + 各抽屉外廓高 */}
        {dimV(
          layout.fx + layout.frameW + 18,
          layout.fy,
          layout.fy + layout.totalH,
          fmt(H),
          true,
        )}
        {layout.segs
          .filter((s): s is Extract<typeof s, { kind: "drawer" }> => s.kind === "drawer")
          .map((s) =>
            dimV(
              layout.fx + layout.frameW + 36,
              s.y,
              s.y + s.h,
              fmt(s.mm),
              true,
            ),
          )}

        {/* 左：节距 = 抽高 + 层隙 */}
        {(() => {
          const drawers = layout.segs.filter(
            (s): s is Extract<typeof s, { kind: "drawer" }> => s.kind === "drawer",
          );
          return drawers.map((d, i) => {
            if (i >= drawers.length - 1) return null;
            const yBottom = d.y;
            const yTopNext = drawers[i + 1].y + drawers[i + 1].h;
            const pitch = heights[i] + gapBetweenDrawers;
            return dimV(layout.fx - 14 - i * 6, yTopNext, yBottom, fmt(pitch), false);
          });
        })()}

        {/* 横向：滑轨隙 13 + 抽屉 274 */}
        <g className="font-mono text-[10px] fill-foreground">
          <line
            x1={layout.fx + layout.p}
            y1={layout.fy - 8}
            x2={layout.fx + layout.p + layout.slide}
            y2={layout.fy - 8}
            stroke="currentColor"
            strokeWidth={0.7}
          />
          <text
            x={layout.fx + layout.p + layout.slide / 2}
            y={layout.fy - 12}
            textAnchor="middle"
          >
            {fmt(slideThicknessPerSide)}
          </text>
          <line
            x1={layout.fx + layout.p + layout.slide}
            y1={layout.fy - 18}
            x2={layout.fx + layout.p + layout.slide + layout.drawerW}
            y2={layout.fy - 18}
            stroke="currentColor"
            strokeWidth={0.8}
            markerStart={`url(#${arrowId})`}
            markerEnd={`url(#${arrowId})`}
          />
          <text
            x={layout.fx + layout.p + layout.slide + layout.drawerW / 2}
            y={layout.fy - 22}
            textAnchor="middle"
          >
            {fmt(outerW)}
          </text>
        </g>
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">
        CAD 式正面（ Hatch=2020 · 浅蓝=抽屉正面/亚克力示意 · 红=托梁 · 角块=4×4 切角）
      </figcaption>
    </figure>
  );
}