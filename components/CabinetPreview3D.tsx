"use client";

import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";
import type { CabinetInput } from "@/lib/calculator";
import {
  calculateCabinet,
  CONNECTOR_MM,
  DRAWER_PROFILE_MM,
  FRAME_PROFILE_MM,
} from "@/lib/calculator";

function ProfileBox({
  size,
  position,
  color,
  opacity = 1,
}: {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
  opacity?: number;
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
      <meshStandardMaterial
        color={color}
        metalness={0.4}
        roughness={0.4}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

/** 1515 抽屉盒：12 根型材 + 半透明亚克力示意 */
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

  const hx = outerW / 2 - p / 2;
  const hz = outerD / 2 - p / 2;
  const hyTop = outerH / 2 - p / 2;
  const hyBot = -outerH / 2 + p / 2;

  const barColor = "#38bdf8";
  const cornerColor = "#0284c7";

  const corners: [number, number][] = [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ];

  return (
    <group position={[0, centerY / 1000, 0]}>
      {corners.map(([x, z], i) => (
        <ProfileBox
          key={`dv-${i}`}
          size={[p, profH, p]}
          position={[x, 0, z]}
          color={barColor}
        />
      ))}

      {/* 底框：宽向 + 深向各 2 根 */}
      <ProfileBox size={[profW, p, p]} position={[0, hyBot, hz]} color={barColor} />
      <ProfileBox size={[profW, p, p]} position={[0, hyBot, -hz]} color={barColor} />
      <ProfileBox size={[p, p, profL]} position={[hx, hyBot, 0]} color={barColor} />
      <ProfileBox size={[p, p, profL]} position={[-hx, hyBot, 0]} color={barColor} />

      {/* 顶框 */}
      <ProfileBox size={[profW, p, p]} position={[0, hyTop, hz]} color={barColor} />
      <ProfileBox size={[profW, p, p]} position={[0, hyTop, -hz]} color={barColor} />
      <ProfileBox size={[p, p, profL]} position={[hx, hyTop, 0]} color={barColor} />
      <ProfileBox size={[p, p, profL]} position={[-hx, hyTop, 0]} color={barColor} />

      {/* 8 个三通拐角 */}
      {(
        [
          [hx, hyBot, hz],
          [-hx, hyBot, hz],
          [hx, hyBot, -hz],
          [-hx, hyBot, -hz],
          [hx, hyTop, hz],
          [-hx, hyTop, hz],
          [hx, hyTop, -hz],
          [-hx, hyTop, -hz],
        ] as [number, number, number][]
      ).map(([x, y, z], i) => (
        <ProfileBox
          key={`dc-${i}`}
          size={[p, p, p]}
          position={[x, y, z]}
          color={cornerColor}
        />
      ))}

      {/* 5mm 亚克力薄片示意 */}
      <ProfileBox
        size={[profW, profH, 1.5]}
        position={[0, 0, hz]}
        color="#bae6fd"
        opacity={0.25}
      />
      <ProfileBox
        size={[profW, profH, 1.5]}
        position={[0, 0, -hz]}
        color="#bae6fd"
        opacity={0.2}
      />
      <ProfileBox
        size={[1.5, profH, profL]}
        position={[hx, 0, 0]}
        color="#bae6fd"
        opacity={0.18}
      />
      <ProfileBox
        size={[1.5, profH, profL]}
        position={[-hx, 0, 0]}
        color="#bae6fd"
        opacity={0.18}
      />
      <ProfileBox
        size={[profW, 1.5, profL]}
        position={[0, hyBot + p / 2, 0]}
        color="#e0f2fe"
        opacity={0.22}
      />
    </group>
  );
}

function WireFrame({
  width,
  height,
  depth,
}: {
  width: number;
  height: number;
  depth: number;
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
    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];
    const segs: THREE.Vector3[] = [];
    for (const [a, b] of edges) {
      segs.push(corners[a], corners[b]);
    }
    return segs;
  }, [w, h, d]);

  return (
    <Line
      points={points}
      color="#64748b"
      lineWidth={1}
      segments
      transparent
      opacity={0.9}
    />
  );
}

function CabinetScene({ input }: { input: CabinetInput }) {
  const result = useMemo(() => calculateCabinet(input), [input]);
  const { length: L, width: W, height: H, gapBetweenDrawers, bottomGap } =
    input;
  const drawerHeights = result.layout.resolvedDrawerHeights;
  const p = FRAME_PROFILE_MM;

  const vertX = W / 2 - p / 2;
  const vertZ = L / 2 - p / 2;

  const drawerW = result.drawer.outerWidth;
  const drawerD = result.drawer.outerDepth;

  let drawerY = bottomGap;
  const drawerMeshes: React.ReactNode[] = [];
  for (let i = 0; i < drawerHeights.length; i++) {
    const dh = drawerHeights[i];
    drawerMeshes.push(
      <Drawer1515Frame
        key={`drawer-${i}`}
        outerW={drawerW}
        outerD={drawerD}
        outerH={dh}
        centerY={drawerY + dh / 2}
      />,
    );
    drawerY += dh + (i < drawerHeights.length - 1 ? gapBetweenDrawers : 0);
  }

  const railYs = result.layout.railHeightsFromBottom;
  const railMeshes = railYs.flatMap((y, i) => [
    <ProfileBox
      key={`rail-l-${i}`}
      size={[p, p, L - 2 * p]}
      position={[-vertX, y + p / 2, 0]}
      color="#dc2626"
    />,
    <ProfileBox
      key={`rail-r-${i}`}
      size={[p, p, L - 2 * p]}
      position={[vertX, y + p / 2, 0]}
      color="#dc2626"
    />,
  ]);

  return (
    <group position={[0, 0, 0]}>
      <WireFrame width={W} height={H} depth={L} />
      {[
        [-vertX, -vertZ],
        [vertX, -vertZ],
        [vertX, vertZ],
        [-vertX, vertZ],
      ].map(([x, z], i) => (
        <ProfileBox
          key={`vert-${i}`}
          size={[p, H, p]}
          position={[x, H / 2, z]}
          color="#94a3b8"
        />
      ))}
      <ProfileBox
        size={[W - 2 * p, p, p]}
        position={[0, H - p / 2, -vertZ]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[W - 2 * p, p, p]}
        position={[0, H - p / 2, vertZ]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[W - 2 * p, p, p]}
        position={[0, p / 2, -vertZ]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[W - 2 * p, p, p]}
        position={[0, p / 2, vertZ]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[p, p, L - 2 * p]}
        position={[-vertX, H - p / 2, 0]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[p, p, L - 2 * p]}
        position={[vertX, H - p / 2, 0]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[p, p, L - 2 * p]}
        position={[-vertX, p / 2, 0]}
        color="#cbd5e1"
      />
      <ProfileBox
        size={[p, p, L - 2 * p]}
        position={[vertX, p / 2, 0]}
        color="#cbd5e1"
      />
      {railMeshes}
      {drawerMeshes}
    </group>
  );
}

export function CabinetPreview3D({ input }: { input: CabinetInput }) {
  return (
    <div className="h-[min(420px,55vh)] w-full rounded-lg border bg-muted/30">
      <Canvas
        camera={{ position: [1.2, 0.85, 1.4], fov: 45 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#0f172a"]} />
        <ambientLight intensity={0.65} />
        <directionalLight position={[3, 5, 2]} intensity={1.1} />
        <CabinetScene input={input} />
        <OrbitControls makeDefault target={[0, input.height / 2000, 0]} />
      </Canvas>
      <p className="border-t px-2 py-1.5 text-center text-[10px] text-muted-foreground">
        灰 2020 机架 · 红托梁 · 蓝 1515 抽屉型材 · 浅蓝亚克力
      </p>
    </div>
  );
}