"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

interface TireBarrierRingProps {
  count?: number;
  radius?: number;
}

export function TireBarrierRing({
  count = 12,
  radius = 3.5,
}: TireBarrierRingProps) {
  const gltf = useGLTF("/models/tire_barrier.glb");

  // Pre-calculate circular positions around the car arena
  const barrierTransforms = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      // Point the barrier inwards toward the arena center
      const rotationY = -angle + Math.PI / 2;
      items.push({ x, z, rotationY });
    }
    return items;
  }, [count, radius]);

  return (
    // Lifted Y from -0.2 to 0.15 so the tire barriers sit cleanly on the track surface (Y = 0)
    <group position={[0, 0.4, 0]}>
      {barrierTransforms.map((item, index) => (
        <primitive
          key={index}
          object={gltf.scene.clone(true)}
          position={[item.x, 0, item.z]}
          rotation={[0, item.rotationY, 0]}
          scale={0.8}
        />
      ))}
    </group>
  );
}

useGLTF.preload("/models/tire_barrier.glb");
