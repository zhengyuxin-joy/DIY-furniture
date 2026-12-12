"use client";

import { useId, useMemo } from "react";
import type { CabinetInput, CalculationResult } from "@/lib/calculator";
import {
  CABINET_HAS_BOTTOM_HORIZONTAL_FRAME,
  DRAWER_PROFILE_MM,
  FRAME_PROFILE_MM,
} from "@/lib/calculator";

function DrawerFront1515Frame({
  x,
  y,
  outerW,
  outerH,
  outerWmm,
  handleLengthMm,
  handleHoleSpacingMm,
  bar,
  hatch1515Id,
}: {
  x: number;
  y: number;
  outerW: number;
  outerH: number;
  outerWmm: number;
  handleLengthMm: number;
  handleHoleSpacingMm: number;
  bar: number;
  hatch1515Id: string;
}) {
  const innerW = outerW - 2 * bar;
  const innerH = outerH - 2 * bar;
  const ix = x + bar;
  const iy = y + bar;
  const scale = outerWmm > 0 ? outerW / outerWmm : 1;
  const handleW = Math.min(innerW * 0.92, handleLengthMm * scale);
  const handleH = Math.max(2.5, bar * 0.85);
  const holeSpacingSvg = handleHoleSpacingMm * scale;
  const cube = Math.min(bar, bar * 1.05);

  const barProps = {
    fill: `url(#${hatch1515Id})`,
    stroke: "#334155",
    strokeWidth: 0.75,
  };

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={outerW}
        height={outerH}
        fill="none"
        stroke="#1e293b"
        strokeWidth={1}
      />
      <rect x={x} y={iy} width={bar} height={innerH} {...barProps} />
      <rect x={x + outerW - bar} y={iy} width={bar} height={innerH} {...barProps} />
      <rect x={ix} y={y} width={innerW} height={bar} {...barProps} />
      <rect x={ix} y={y + outerH - bar} width={innerW} height={bar} {...barProps} />
      {[
        [x, y],
        [x + outerW - cube, y],
        [x + outerW - cube, y + outerH - cube],
        [x, y + outerH - cube],
      ].map(([cx, cy], i) => (
        <rect
          key={`cube-${i}`}
          x={cx}
          y={cy}
          width={cube}
          height={cube}
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth={0.4}
        />
      ))}
      <rect
        x={ix}
        y={iy}
        width={innerW}
        height={innerH}
        fill="#e8f4fc"
        fillOpacity={0.92}
        stroke="#64748b"
        strokeWidth={0.5}
      />
      <rect
        x={x + (outerW - handleW) / 2}
        y={y + bar * 0.35}
        width={handleW}
        height={handleH}
        rx={handleH / 2}
        fill="#94a3b8"
        stroke="#475569"
        strokeWidth={0.45}
      />
      {holeSpacingSvg > 0 && holeSpacingSvg < innerW && (
        <g stroke="#c2410c" strokeWidth={0.6} fill="#ea580c">
          <circle cx={x + outerW / 2 - holeSpacingSvg / 2} cy={y + bar / 2} r={1.1} />
          <circle cx={x + outerW / 2 + holeSpacingSvg / 2} cy={y + bar / 2} r={1.1} />
        </g>
      )}
    </g>
  );
}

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
  const hatch1515Id = useId().replace(/:/g, "h15");
  const {
    height: H,
    width: W,
    topGap,
    bottomGap,
    slideThicknessPerSide,
    handleHoleSpacingMm,
    handleLengthMm,
    casterHeight,
  } = input;
  const heights = result.layout.resolvedDrawerHeights;
  const drawerBottoms = result.layout.drawerBottomsFromBottom;
  const railBottoms = result.layout.railHeightsFromBottom;
  const outerW = result.drawer.outerWidth;

  const g = useMemo(() => {
    const padL = 78;
    const padR = 70;
    /** 顶宽标注（滑轨 13 + 抽屉 274）在 fy 之上约 30px，需留足上裕量 */
    const padT = 78;
    const padB = 48;
    const s = 360 / H;
    const frameW = W * s;
    const p = FRAME_PROFILE_MM * s;
    const slide = slideThicknessPerSide * s;
    const drawerW = outerW * s;
    const innerW = frameW - 2 * p;
    const internalWidthMm = W - 2 * FRAME_PROFILE_MM;
    const fx = padL;
    const fy = padT;
    const totalH = H * s;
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
      internalWidthMm,
      drawerW,
      slide,
      totalH,
      physToSvgY,
      railCenters,
      railPitches,
      topPitch,
      drawerLeft,
      p15: DRAWER_PROFILE_MM * s,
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

  const dimH = (
    y: number,
    xLo: number,
    xHi: number,
    label: string,
    key: string,
  ) => (
    <g key={key} className="font-mono text-[10px] fill-foreground">
      <line
        x1={xLo}
        y1={y}
        x2={xHi}
        y2={y}
        stroke="currentColor"
        strokeWidth={0.75}
        markerStart={`url(#${arrowId})`}
        markerEnd={`url(#${arrowId})`}
      />
      <text x={(xLo + xHi) / 2} y={y - 4} textAnchor="middle">
        {label}
      </text>
    </g>
  );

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
          <pattern
            id={hatch1515Id}
            patternUnits="userSpaceOnUse"
            width="4"
            height="4"
            patternTransform="rotate(-45)"
          >
            <line x1="0" y1="0" x2="0" y2="4" stroke="#475569" strokeWidth="1.1" />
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
          return (
            <DrawerFront1515Frame
              key={`dr-${i}`}
              x={g.drawerLeft}
              y={y}
              outerW={g.drawerW}
              outerH={h}
              outerWmm={outerW}
              handleLengthMm={handleLengthMm}
              handleHoleSpacingMm={handleHoleSpacingMm}
              bar={g.p15}
              hatch1515Id={hatch1515Id}
            />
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
          "dim-total-h",
        )}
        {heights.map((dh, i) => {
          const db = drawerBottoms[i] ?? 0;
          return dimV(
            g.fx + g.frameW + 32,
            g.physToSvgY(db + dh),
            g.physToSvgY(db),
            fmt(dh),
            true,
            `dim-drawer-h-${i}`,
          );
        })}

        {/* 左：托梁中心距（下图 110 / 212.5） */}
        {g.railPitches.map((pitch, i) => {
          const yA = g.physToSvgY(g.railCenters[i]!);
          const yB = g.physToSvgY(g.railCenters[i + 1]!);
          return dimV(
            g.fx - 14 - i * 5,
            yA,
            yB,
            fmt(pitch),
            false,
            `dim-rail-pitch-${i}`,
          );
        })}
        {g.railCenters.length > 0 &&
          dimV(
            g.fx - 14,
            g.physToSvgY(
              drawerBottoms[heights.length - 1]! +
                heights[heights.length - 1]!,
            ),
            g.physToSvgY(g.railCenters[g.railCenters.length - 1]!),
            fmt(g.topPitch),
            false,
            "dim-top-pitch",
          )}

        {/* 上：机架外宽 W → 内净宽 W−40 → 留缝 + 抽屉外廓 */}
        {dimH(
          g.fy - 58,
          g.fx,
          g.fx + g.frameW,
          `外宽 ${fmt(W)}`,
          "dim-outer-w",
        )}
        {dimH(
          g.fy - 44,
          g.fx + g.p,
          g.fx + g.frameW - g.p,
          `内净宽 ${fmt(g.internalWidthMm)}`,
          "dim-inner-w",
        )}
        <g className="font-mono text-[10px] fill-foreground">
          <text
            x={g.fx + g.p + g.slide / 2}
            y={g.fy - 26}
            textAnchor="middle"
          >
            {fmt(slideThicknessPerSide)}
          </text>
          <line
            x1={g.fx + g.p}
            y1={g.fy - 20}
            x2={g.fx + g.p + g.slide}
            y2={g.fy - 20}
            stroke="currentColor"
            strokeWidth={0.7}
          />
          <line
            x1={g.fx + g.frameW - g.p - g.slide}
            y1={g.fy - 20}
            x2={g.fx + g.frameW - g.p}
            y2={g.fy - 20}
            stroke="currentColor"
            strokeWidth={0.7}
          />
          {dimH(
            g.fy - 14,
            g.drawerLeft,
            g.drawerLeft + g.drawerW,
            `抽屉外廓 ${fmt(outerW)}`,
            "dim-drawer-w",
          )}
        </g>
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">
        内净宽 = W−两侧立柱 20×2；抽屉外廓 = 内净宽−滑轨两侧留缝（非再减 20）。
        浅蓝=抽面板 · 斜线=1515 · 红=托梁 2020
      </figcaption>
    </figure>
  );
}