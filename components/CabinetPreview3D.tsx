"use client";

import { Canvas } from "@react-three/fiber";
import { Edges, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";
import type { CabinetInput } from "@/lib/calculator";
import {
  calculateCabinet,
  CONNECTOR_MM,
  DRAWER_PROFILE_MM,
  FRAME_PROFILE_MM,
  PANEL_HEIGHT_EXTRA_MM,
  PANEL_INSET_LW_MM,
  SLIDE_TNUTS_1515_PER_DRAWER,
  SLIDE_TNUTS_2020_PER_RAIL,
} from "@/lib/calculator";

function ProfileBox({
  size,
  position,
  color,
  edgeColor = "#f1f5f9",
}: {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  edgeColor?: string;
}) {
  const meshSize: [number, number, number] = [
    size[0] / 1000,
    size[1] / 1000,
    size[2] / 1000,
  ];
  const meshPos: [number, number, number] = [
    position[0] / 1000,
    position[1] / 1000,
    position[2] / 1000,
  ];
  return (
    <mesh position={meshPos}>
      <boxGeometry args={meshSize} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.32} />
      <Edges color={edgeColor} threshold={12} />
    </mesh>
  );
}

const PANEL_THICK_MM = 5;

function AcrylicPanel({
  size,
  position,
}: {
  size: [number, number, number];
  position: [number, number, number];
}) {
  const meshSize: [number, number, number] = [
    size[0] / 1000,
    size[1] / 1000,
    size[2] / 1000,
  ];
  const meshPos: [number, number, number] = [
    position[0] / 1000,
    position[1] / 1000,
    position[2] / 1000,
  ];
  return (
    <mesh position={meshPos}>
      <boxGeometry args={meshSize} />
      <meshPhysicalMaterial
        color="#7dd3fc"
        transmission={0.55}
        thickness={0.004}
        roughness={0.15}
        metalness={0}
        transparent
        opacity={0.42}
      />
    </mesh>
  );
}

function DrawerOutline({
  outerW,
  outerD,
  outerH,
  centerY,
}: {
  outerW: number;
  outerD: number;
  outerH: number;
  centerY: number;
}) {
  const w = outerW / 1000;
  const h = outerH / 1000;
  const d = outerD / 1000;
  const cy = centerY / 1000;
  const points = useMemo(() => {
    const y0 = cy - h / 2;
    const y1 = cy + h / 2;
    const c = [
      new THREE.Vector3(-w / 2, y0, -d / 2),
      new THREE.Vector3(w / 2, y0, -d / 2),
      new THREE.Vector3(w / 2, y0, d / 2),
      new THREE.Vector3(-w / 2, y0, d / 2),
      new THREE.Vector3(-w / 2, y1, -d / 2),
      new THREE.Vector3(w / 2, y1, -d / 2),
      new THREE.Vector3(w / 2, y1, d / 2),
      new THREE.Vector3(-w / 2, y1, d / 2),
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    const segs: THREE.Vector3[] = [];
    for (const [a, b] of edges) segs.push(c[a], c[b]);
    return segs;
  }, [w, h, d, cy]);

  return (
    <Line points={points} color="#7dd3fc" lineWidth={1.5} segments transparent opacity={0.85} />
  );
}

/** 1515：12 根型材 + 8 三通，中间镂空 */
function Drawer1515Frame({
  outerW,
  outerD,
  outerH,
  centerY,
}: {
  outerW: number;
  outerD: number;
  outerH: number;
  centerY: number;
}) {
  const p = DRAWER_PROFILE_MM;
  const profW = outerW - 2 * CONNECTOR_MM;
  const profL = outerD - 2 * CONNECTOR_MM;
  const profH = outerH - 2 * CONNECTOR_MM;
  const panelW = profW + 2 * PANEL_INSET_LW_MM;
  const panelL = profL + 2 * PANEL_INSET_LW_MM;
  const panelH = profH + PANEL_HEIGHT_EXTRA_MM;
  const pt = PANEL_THICK_MM;
  const inset = PANEL_INSET_LW_MM;

  const hx = outerW / 2 - p / 2;
  const hz = outerD / 2 - p / 2;
  const hyTop = outerH / 2 - p / 2;
  const hyBot = -outerH / 2 + p / 2;

  const bar = "#475569";
  const edge = "#38bdf8";
  const corner = "#0c4a6e";

  const corners: [number, number][] = [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ];

  return (
    <group position={[0, centerY / 1000, 0]}>
      <DrawerOutline
        outerW={outerW}
        outerD={outerD}
        outerH={outerH}
        centerY={0}
      />
      {corners.map(([x, z], i) => (
        <ProfileBox
          key={`dv-${i}`}
          size={[p, profH, p]}
          position={[x, 0, z]}
          color={bar}
          edgeColor={edge}
        />
      ))}
      <ProfileBox size={[profW, p, p]} position={[0, hyBot, hz]} color={bar} edgeColor={edge} />
      <ProfileBox size={[profW, p, p]} position={[0, hyBot, -hz]} color={bar} edgeColor={edge} />
      <ProfileBox size={[p, p, profL]} position={[hx, hyBot, 0]} color={bar} edgeColor={edge} />
      <ProfileBox size={[p, p, profL]} position={[-hx, hyBot, 0]} color={bar} edgeColor={edge} />
      <ProfileBox size={[profW, p, p]} position={[0, hyTop, hz]} color={bar} edgeColor={edge} />
      <ProfileBox size={[profW, p, p]} position={[0, hyTop, -hz]} color={bar} edgeColor={edge} />
      <ProfileBox size={[p, p, profL]} position={[hx, hyTop, 0]} color={bar} edgeColor={edge} />
      <ProfileBox size={[p, p, profL]} position={[-hx, hyTop, 0]} color={bar} edgeColor={edge} />
      {(
        [
          [hx, hyBot, hz], [-hx, hyBot, hz], [hx, hyBot, -hz], [-hx, hyBot, -hz],
          [hx, hyTop, hz], [-hx, hyTop, hz], [hx, hyTop, -hz], [-hx, hyTop, -hz],
        ] as [number, number, number][]
      ).map(([x, y, z], i) => (
        <ProfileBox key={`dc-${i}`} size={[p, p, p]} position={[x, y, z]} color={corner} edgeColor={edge} />
      ))}

      {/* 5mm 亚克力（图纸尺寸，插在型材槽内） */}
      <AcrylicPanel
        size={[panelW, panelH, pt]}
        position={[0, 0, hz - inset]}
      />
      <AcrylicPanel
        size={[panelW, panelH, pt]}
        position={[0, 0, -hz + inset]}
      />
      <AcrylicPanel
        size={[pt, panelH, panelL]}
        position={[hx - inset, 0, 0]}
      />
      <AcrylicPanel
        size={[pt, panelH, panelL]}
        position={[-hx + inset, 0, 0]}
      />
      <AcrylicPanel
        size={[panelW, pt, panelL]}
        position={[0, hyBot + p / 2 + pt / 2, 0]}
      />
    </group>
  );
}

/** 立柱朝柜内一侧的面（宽梁在此与之成直角） */
function innerPillarFaceX(pillarCenterX: number, profile: number): number {
  return pillarCenterX + (pillarCenterX < 0 ? profile / 2 : -profile / 2);
}

/** 立柱朝柜内一侧的面（深梁 / 侧托梁在此与之成直角） */
function innerPillarFaceZ(pillarCenterZ: number, profile: number): number {
  return pillarCenterZ + (pillarCenterZ < 0 ? profile / 2 : -profile / 2);
}

/**
 * 内置角槽：楔在两根 2020 直角相交的阴角里（图示红框），一肢进立柱槽、一肢进横梁槽。
 * `corner` 为三块型材内侧面的交点；水平肢沿 `armH` 轴伸出。
 */
function InternalCornerSlotAtCorner({
  cornerX,
  cornerY,
  cornerZ,
  armHx,
  armHz,
}: {
  cornerX: number;
  cornerY: number;
  cornerZ: number;
  armHx: -1 | 0 | 1;
  armHz: -1 | 0 | 1;
}) {
  const s = 0.013;
  const t = 0.005;
  const mat = (
    <meshStandardMaterial
      color="#fb923c"
      metalness={0.85}
      roughness={0.18}
      emissive="#c2410c"
      emissiveIntensity={0.65}
      depthTest
    />
  );
  return (
    <group position={[cornerX / 1000, cornerY / 1000, cornerZ / 1000]}>
      <mesh position={[0, s / 2, 0]} renderOrder={20}>
        <boxGeometry args={[t, s, t]} />
        {mat}
      </mesh>
      {armHx !== 0 && (
        <mesh position={[(armHx * s) / 2, s / 2, 0]} renderOrder={20}>
          <boxGeometry args={[s, t, t]} />
          {mat}
        </mesh>
      )}
      {armHz !== 0 && (
        <mesh position={[0, s / 2, (armHz * s) / 2]} renderOrder={20}>
          <boxGeometry args={[t, t, s]} />
          {mat}
        </mesh>
      )}
    </group>
  );
}

/** 2020 滑块螺母：预装在托梁槽内（装滑轨） */
function TnutOn2020Rail({
  x,
  y,
  z,
}: {
  x: number;
  y: number;
  z: number;
}) {
  return (
    <mesh position={[x / 1000, y / 1000, z / 1000]}>
      <boxGeometry args={[0.011, 0.006, 0.016]} />
      <meshStandardMaterial
        color="#4ade80"
        metalness={0.88}
        roughness={0.18}
        emissive="#166534"
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

/** 1515 滑块螺母：预装在抽屉底深向型材槽内 */
function TnutOn1515Bottom({
  x,
  y,
  z,
}: {
  x: number;
  y: number;
  z: number;
}) {
  return (
    <mesh position={[x / 1000, y / 1000, z / 1000]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[0.008, 0.005, 0.012]} />
      <meshStandardMaterial
        color="#86efac"
        metalness={0.85}
        roughness={0.22}
        emissive="#14532d"
        emissiveIntensity={0.35}
      />
    </mesh>
  );
}

/**
 * 侧装三节滑轨示意（阻尼轨）：柜体固定轨 + 抽屉活动轨，沿深度方向，单侧间隙 ≈12.7–13 mm
 */
function SideMountSlideRails({
  side,
  drawerBottomMm,
  drawerW,
  cabinetW,
  cabinetDepthMm,
  frameP,
  gapPerSideMm,
}: {
  side: -1 | 1;
  drawerBottomMm: number;
  drawerW: number;
  cabinetW: number;
  cabinetDepthMm: number;
  frameP: number;
  gapPerSideMm: number;
}) {
  const pillarInnerX =
    side === -1 ? -cabinetW / 2 + frameP : cabinetW / 2 - frameP;
  const drawerSideX = side === -1 ? -drawerW / 2 : drawerW / 2;
  const centerX = (pillarInnerX + drawerSideX) / 2;
  const slideH = 12.5;
  const mountY =
    drawerBottomMm + DRAWER_PROFILE_MM * 0.85 + 6;
  const lenZ = cabinetDepthMm - 2 * frameP - 36;
  const halfW = (gapPerSideMm * 0.42) / 1000;
  const fixedX = (centerX - side * gapPerSideMm * 0.18) / 1000;
  const moveX = (centerX + side * gapPerSideMm * 0.18) / 1000;

  return (
    <group>
      <mesh position={[fixedX, mountY / 1000, 0]}>
        <boxGeometry args={[halfW, slideH / 1000, lenZ / 1000]} />
        <meshStandardMaterial color="#78716c" metalness={0.72} roughness={0.32} />
        <Edges color="#a8a29e" threshold={12} />
      </mesh>
      <mesh position={[moveX, mountY / 1000, 0.008]}>
        <boxGeometry args={[halfW, slideH / 1000, lenZ / 1000 * 0.97]} />
        <meshStandardMaterial color="#d6d3d1" metalness={0.68} roughness={0.28} />
        <Edges color="#fef3c7" threshold={12} />
      </mesh>
    </group>
  );
}

function DrawerHandle({
  outerW,
  outerH,
  centerY,
  outerD,
  handleLengthMm,
}: {
  outerW: number;
  outerH: number;
  centerY: number;
  outerD: number;
  handleLengthMm: number;
}) {
  const barLen = Math.min(
    handleLengthMm,
    outerW - 2 * DRAWER_PROFILE_MM,
  );
  const yTop = centerY + outerH / 2 - DRAWER_PROFILE_MM * 0.55;
  const zFront = outerD / 2 + 3;
  return (
    <mesh position={[0, yTop / 1000, zFront / 1000]}>
      <boxGeometry args={[barLen / 1000, 0.014, 0.022]} />
      <meshStandardMaterial
        color="#cbd5e1"
        metalness={0.65}
        roughness={0.28}
        emissive="#64748b"
        emissiveIntensity={0.25}
      />
      <Edges color="#f8fafc" threshold={15} />
    </mesh>
  );
}

function CasterWheel({
  x,
  z,
  casterHeightMm,
}: {
  x: number;
  z: number;
  casterHeightMm: number;
}) {
  const wheelR = Math.min(casterHeightMm * 0.22, 16) / 1000;
  const stemH = Math.min(casterHeightMm * 0.45, 22) / 1000;
  const plateH = 0.004;
  return (
    <group position={[x / 1000, 0, z / 1000]}>
      <mesh position={[0, -plateH / 2, 0]}>
        <boxGeometry args={[0.032, plateH, 0.032]} />
        <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, -stemH / 2 - plateH, 0]}>
        <cylinderGeometry args={[0.004, 0.004, stemH, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh
        position={[0, -stemH - plateH - wheelR, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[wheelR, wheelR, 0.012, 20]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.15} roughness={0.45} />
      </mesh>
    </group>
  );
}

function WireFrame({
  width,
  height,
  depth,
  openBottom = true,
  openBottomSides = false,
}: {
  width: number;
  height: number;
  depth: number;
  openBottom?: boolean;
  /** 底面只画前后宽边，不画左右深边（底框无左右深梁） */
  openBottomSides?: boolean;
}) {
  const w = width / 1000;
  const h = height / 1000;
  const d = depth / 1000;
  const points = useMemo(() => {
    const corners = [
      new THREE.Vector3(-w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, -d / 2),
      new THREE.Vector3(w / 2, 0, d / 2),
      new THREE.Vector3(-w / 2, 0, d / 2),
      new THREE.Vector3(-w / 2, h, -d / 2),
      new THREE.Vector3(w / 2, h, -d / 2),
      new THREE.Vector3(w / 2, h, d / 2),
      new THREE.Vector3(-w / 2, h, d / 2),
    ];
    const bottomLoop =
      openBottom
        ? []
        : openBottomSides
          ? [
              [0, 1],
              [2, 3],
            ]
          : [
              [0, 1],
              [1, 2],
              [2, 3],
              [3, 0],
            ];
    const edges = [
      ...bottomLoop,
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ] as [number, number][];
    const segs: THREE.Vector3[] = [];
    for (const [a, b] of edges) segs.push(corners[a], corners[b]);
    return segs;
  }, [w, h, d, openBottom, openBottomSides]);

  return (
    <Line points={points} color="#64748b" lineWidth={1} segments transparent opacity={0.9} />
  );
}

function tnutZsAlongRail(lengthMm: number, count: number): number[] {
  const span = lengthMm * 0.75;
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    return (t - 0.5) * span;
  });
}

function CabinetScene({ input }: { input: CabinetInput }) {
  const result = useMemo(() => calculateCabinet(input), [input]);
  const {
    length: L,
    width: W,
    height: H,
    casterHeight,
    slideThicknessPerSide,
    handleLengthMm,
  } = input;
  const drawerHeights = result.layout.resolvedDrawerHeights;
  const drawerBottoms = result.layout.drawerBottomsFromBottom;
  const railBottoms = result.layout.railHeightsFromBottom;
  const p = FRAME_PROFILE_MM;
  const vertX = W / 2 - p / 2;
  const vertZ = L / 2 - p / 2;
  const drawerW = result.drawer.outerWidth;
  const drawerD = result.drawer.outerDepth;

  const drawerMeshes = drawerHeights.map((dh, i) => {
    const drawerBottom = drawerBottoms[i] ?? 0;
    const centerY = drawerBottom + dh / 2;
    const bottomY = drawerBottom + DRAWER_PROFILE_MM / 2;
    const tnutZ = tnutZsAlongRail(
      drawerD - 2 * DRAWER_PROFILE_MM,
      Math.min(2, SLIDE_TNUTS_1515_PER_DRAWER / 2),
    );
    return (
      <group key={`drawer-${i}`}>
        <Drawer1515Frame
          outerW={drawerW}
          outerD={drawerD}
          outerH={dh}
          centerY={centerY}
        />
        <DrawerHandle
          outerW={drawerW}
          outerH={dh}
          centerY={centerY}
          outerD={drawerD}
          handleLengthMm={handleLengthMm}
        />
        <SideMountSlideRails
          side={-1}
          drawerBottomMm={drawerBottom}
          drawerW={drawerW}
          cabinetW={W}
          cabinetDepthMm={L}
          frameP={p}
          gapPerSideMm={slideThicknessPerSide}
        />
        <SideMountSlideRails
          side={1}
          drawerBottomMm={drawerBottom}
          drawerW={drawerW}
          cabinetW={W}
          cabinetDepthMm={L}
          frameP={p}
          gapPerSideMm={slideThicknessPerSide}
        />
        {tnutZ.map((zOff, j) => (
          <TnutOn1515Bottom
            key={`1515tn-${i}-${j}`}
            x={-drawerW / 2 + DRAWER_PROFILE_MM / 2}
            y={bottomY}
            z={zOff}
          />
        ))}
        {tnutZ.map((zOff, j) => (
          <TnutOn1515Bottom
            key={`1515tn-r-${i}-${j}`}
            x={drawerW / 2 - DRAWER_PROFILE_MM / 2}
            y={bottomY}
            z={zOff}
          />
        ))}
      </group>
    );
  });

  const railLen = L - 2 * p;
  const pillarCorners: [number, number][] = [
    [-vertX, -vertZ],
    [vertX, -vertZ],
    [vertX, vertZ],
    [-vertX, vertZ],
  ];

  const railMeshes = railBottoms.flatMap((railBottom, i) => {
    const railY = railBottom + p / 2;
    const nutZ = tnutZsAlongRail(railLen, SLIDE_TNUTS_2020_PER_RAIL);
    const nutY = railY + p * 0.38;
    return [
      <ProfileBox
        key={`rail-l-${i}`}
        size={[p, p, railLen]}
        position={[-vertX, railY, 0]}
        color="#dc2626"
        edgeColor="#fca5a5"
      />,
      <ProfileBox
        key={`rail-r-${i}`}
        size={[p, p, railLen]}
        position={[vertX, railY, 0]}
        color="#dc2626"
        edgeColor="#fca5a5"
      />,
      ...nutZ.map((zOff, j) => (
        <TnutOn2020Rail
          key={`20tn-l-${i}-${j}`}
          x={-vertX}
          y={nutY}
          z={zOff}
        />
      )),
      ...nutZ.map((zOff, j) => (
        <TnutOn2020Rail
          key={`20tn-r-${i}-${j}`}
          x={vertX}
          y={nutY}
          z={zOff}
        />
      )),
    ];
  });

  return (
    <group>
      <WireFrame
        width={W}
        height={H}
        depth={L}
        openBottom={false}
        openBottomSides
      />
      {[[-vertX, -vertZ], [vertX, -vertZ], [vertX, vertZ], [-vertX, vertZ]].map(([x, z], i) => (
        <ProfileBox key={`vert-${i}`} size={[p, H, p]} position={[x, H / 2, z]} color="#94a3b8" />
      ))}
      {/* 顶框四角 + 底框仅前后宽梁（底层左右无深梁） */}
      <ProfileBox size={[W - 2 * p, p, p]} position={[0, H - p / 2, -vertZ]} color="#cbd5e1" />
      <ProfileBox size={[W - 2 * p, p, p]} position={[0, H - p / 2, vertZ]} color="#cbd5e1" />
      <ProfileBox size={[W - 2 * p, p, p]} position={[0, p / 2, -vertZ]} color="#cbd5e1" />
      <ProfileBox size={[W - 2 * p, p, p]} position={[0, p / 2, vertZ]} color="#cbd5e1" />
      <ProfileBox size={[p, p, L - 2 * p]} position={[-vertX, H - p / 2, 0]} color="#cbd5e1" />
      <ProfileBox size={[p, p, L - 2 * p]} position={[vertX, H - p / 2, 0]} color="#cbd5e1" />
      {/* 内置角槽 §5：宽梁 = 立柱内壁 × 前后梁（y 层）；深梁 = 立柱 × 左右梁 */}
      {pillarCorners.map(([px, pz], i) => (
        <InternalCornerSlotAtCorner
          key={`ics-bw-${i}`}
          cornerX={innerPillarFaceX(px, p)}
          cornerY={p / 2}
          cornerZ={pz}
          armHx={px < 0 ? 1 : -1}
          armHz={0}
        />
      ))}
      {pillarCorners.map(([px, pz], i) => (
        <InternalCornerSlotAtCorner
          key={`ics-tw-${i}`}
          cornerX={innerPillarFaceX(px, p)}
          cornerY={H - p / 2}
          cornerZ={pz}
          armHx={px < 0 ? 1 : -1}
          armHz={0}
        />
      ))}
      {pillarCorners.map(([px, pz], i) => (
        <InternalCornerSlotAtCorner
          key={`ics-td-${i}`}
          cornerX={px}
          cornerY={H - p / 2}
          cornerZ={innerPillarFaceZ(pz, p)}
          armHx={0}
          armHz={pz < 0 ? 1 : -1}
        />
      ))}
      {railBottoms.slice(1).flatMap((railBottom, li) => {
        const y = railBottom + p / 2;
        const railEnds: [number, number][] = [
          [-vertX, -vertZ],
          [-vertX, vertZ],
          [vertX, -vertZ],
          [vertX, vertZ],
        ];
        return railEnds.map(([px, pz], j) => (
          <InternalCornerSlotAtCorner
            key={`ics-rail-${li}-${j}`}
            cornerX={px}
            cornerY={y}
            cornerZ={innerPillarFaceZ(pz, p)}
            armHx={0}
            armHz={pz < 0 ? 1 : -1}
          />
        ));
      })}
      {railMeshes}
      {drawerMeshes}
      {[
        [-vertX, -vertZ],
        [vertX, -vertZ],
        [vertX, vertZ],
        [-vertX, vertZ],
      ].map(([x, z], i) => (
        <CasterWheel key={`caster-${i}`} x={x} z={z} casterHeightMm={casterHeight} />
      ))}
    </group>
  );
}

export function CabinetPreview3D({ input }: { input: CabinetInput }) {
  return (
    <div className="h-[min(420px,55vh)] w-full rounded-lg border bg-muted/30">
      <Canvas camera={{ position: [0.95, 0.75, 1.35], fov: 42 }} gl={{ antialias: true }}>
        <color attach="background" args={["#0f172a"]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 3]} intensity={1.15} />
        <directionalLight position={[-3, 2, -2]} intensity={0.35} />
        <CabinetScene input={input} />
        <OrbitControls
          makeDefault
          target={[0, Math.max(0, (input.height - input.casterHeight * 0.25) / 1000), 0]}
        />
      </Canvas>
      <p className="border-t px-2 py-1.5 text-center text-[10px] text-muted-foreground">
        浅灰横条=拉手 · 橙=内置角槽 · 绿=滑块螺母 · 灰=侧装滑轨 · 红=托梁
      </p>
    </div>
  );
}