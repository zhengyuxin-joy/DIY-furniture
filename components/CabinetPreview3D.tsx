"use client";

import { Canvas } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useMemo } from "react";
import type { CabinetInput } from "@/lib/calculator";
import { calculateCabinet, FRAME_PROFILE_MM } from "@/lib/calculator";

function ProfileBox({
  size,
  position,
  color,
}: {
  size: [number, number, number];
  position: [number, number, number];
  color: string;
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
      <meshStandardMaterial color={color} metalness={0.35} roughness={0.45} />
    </mesh>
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
      <ProfileBox
        key={`drawer-${i}`}
        size={[drawerW, dh, drawerD]}
        position={[0, drawerY + dh / 2, 0]}
        color="rgba(56, 189, 248, 0.55)"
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
    </div>
  );
}