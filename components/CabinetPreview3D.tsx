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

/** 内置角槽：槽内 L 形示意（机架转角） */
function InternalCornerSlot({
  position,
}: {
  position: [number, number, number];
}) {
  const s = 0.009;
  const t = 0.003;
  const pos: [number, number, number] = [
    position[0] / 1000,
    position[1] / 1000,
    position[2] / 1000,
  ];
  return (
    <group position={pos}>
      <mesh position={[s / 2, 0, 0]}>
        <boxGeometry args={[s, t * 2, t]} />
        <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, s / 2]}>
        <boxGeometry args={[t, t * 2, s]} />
        <meshStandardMaterial color="#d97706" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
}

function DrawerHandle({
  outerW,
  outerH,
  centerY,
  outerD,
}: {
  outerW: number;
  outerH: number;
  centerY: number;
  outerD: number;
}) {
  const hz = outerD / 2 - DRAWER_PROFILE_MM / 2;
  const hyTop = outerH / 2 - DRAWER_PROFILE_MM * 0.35;
  return (
    <mesh
      position={[0, (centerY + hyTop) / 1000, (hz + 0.004)]}
      rotation={[Math.PI / 2, 0, 0]}
    >
      <capsuleGeometry args={[0.006, Math.min(outerW * 0.32, 90) / 1000, 4, 8]} />
      <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.35} />
    </mesh>
  );
}

function DrawerSlidePair({
  centerY,
  railCenterY,
  lengthMm,
  vertX,
}: {
  centerY: number;
  railCenterY: number;
  lengthMm: number;
  vertX: number;
}) {
  const slideH = 0.004;
  const cy = (centerY + railCenterY) / 2 / 1000;
  const len = (lengthMm - 2 * FRAME_PROFILE_MM) / 1000;
  const px = vertX / 1000;
  const barW = (DRAWER_PROFILE_MM / 1000) * 0.55;
  return (
    <group>
      <mesh position={[-px + barW, cy, 0]}>
        <boxGeometry args={[barW, slideH, len]} />
        <meshStandardMaterial color="#fcd34d" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[px - barW, cy, 0]}>
        <boxGeometry args={[barW, slideH, len]} />
        <meshStandardMaterial color="#fcd34d" metalness={0.35} roughness={0.45} />
      </mesh>
    </group>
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

function CabinetScene({ input }: { input: CabinetInput }) {
  const result = useMemo(() => calculateCabinet(input), [input]);
  const { length: L, width: W, height: H, casterHeight } = input;
  const drawerHeights = result.layout.resolvedDrawerHeights;
  const drawerBottoms = result.layout.drawerBottomsFromBottom;
  const railBottoms = result.layout.railHeightsFromBottom;
  const p = FRAME_PROFILE_MM;
  const vertX = W / 2 - p / 2;
  const vertZ = L / 2 - p / 2;
  const drawerW = result.drawer.outerWidth;
  const drawerD = result.drawer.outerDepth;

  const drawerMeshes = drawerHeights.map((dh, i) => {
    const centerY = (drawerBottoms[i] ?? 0) + dh / 2;
    const railCenterY =
      (railBottoms[i] ?? 0) + FRAME_PROFILE_MM / 2;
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
        />
        <DrawerSlidePair
          centerY={centerY}
          railCenterY={railCenterY}
          lengthMm={L}
          vertX={vertX}
        />
      </group>
    );
  });

  const slideMeshes = railBottoms.flatMap((railBottom, i) => {
    const railCenterY = railBottom + FRAME_PROFILE_MM / 2;
    const slideH = 4;
    return [
      <mesh
        key={`slide-l-${i}`}
        position={[-vertX / 1000, railCenterY / 1000, 0]}
      >
        <boxGeometry args={[(DRAWER_PROFILE_MM / 1000) * 0.6, slideH / 1000, (L - 2 * p) / 1000]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.3} roughness={0.5} transparent opacity={0.85} />
      </mesh>,
      <mesh
        key={`slide-r-${i}`}
        position={[vertX / 1000, railCenterY / 1000, 0]}
      >
        <boxGeometry args={[(DRAWER_PROFILE_MM / 1000) * 0.6, slideH / 1000, (L - 2 * p) / 1000]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.3} roughness={0.5} transparent opacity={0.85} />
      </mesh>,
    ];
  });

  const railMeshes = railBottoms.flatMap((railBottom, i) => [
    <ProfileBox
      key={`rail-l-${i}`}
      size={[p, p, L - 2 * p]}
      position={[-vertX, railBottom + p / 2, 0]}
      color="#dc2626"
      edgeColor="#fca5a5"
    />,
    <ProfileBox
      key={`rail-r-${i}`}
      size={[p, p, L - 2 * p]}
      position={[vertX, railBottom + p / 2, 0]}
      color="#dc2626"
      edgeColor="#fca5a5"
    />,
  ]);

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
      {/* 内置角槽：顶框柱角 8 + 底框宽梁 4 */}
      {[
        [-vertX, -vertZ],
        [vertX, -vertZ],
        [vertX, vertZ],
        [-vertX, vertZ],
      ].flatMap(([x, z], i) => {
        const inset = p * 0.35;
        return [
          <InternalCornerSlot
            key={`ics-tw-${i}`}
            position={[
              x + (x < 0 ? inset : -inset),
              H - p,
              z,
            ]}
          />,
          <InternalCornerSlot
            key={`ics-td-${i}`}
            position={[
              x,
              H - p,
              z + (z < 0 ? inset : -inset),
            ]}
          />,
          <InternalCornerSlot
            key={`ics-bw-${i}`}
            position={[x + (x < 0 ? inset : -inset), p, z]}
          />,
        ];
      })}
      {railBottoms.slice(1).flatMap((railBottom, i) => {
        const y = railBottom + p / 2;
        const idx = i + 1;
        return [
          <InternalCornerSlot
            key={`ics-rail-l-${idx}`}
            position={[-vertX + p / 3, y, 0]}
          />,
          <InternalCornerSlot
            key={`ics-rail-r-${idx}`}
            position={[vertX - p / 3, y, 0]}
          />,
        ];
      })}
      {railMeshes}
      {slideMeshes}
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
        深灰=1515 · 黑蓝立方=方形三通 · 橙=L 内置角槽 · 黄=滑轨 · 灰把手 · 红=托梁
      </p>
    </div>
  );
}