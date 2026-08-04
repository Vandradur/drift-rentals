"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ActionState } from "./DriftCar";

interface SkidMarksProps {
  carRef: React.RefObject<THREE.Group | null>;
  actionState: ActionState;
}

const MAX_SKIDS = 200;

export function SkidMarks({ carRef, actionState }: SkidMarksProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);

  const isSkidding =
    actionState === "burnout" ||
    actionState === "drive_left" ||
    actionState === "drive_right" ||
    actionState === "reverse_left" ||
    actionState === "reverse_right" ||
    actionState === "left" ||
    actionState === "right";

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Ring buffer index & lifetime tracker
  const currentIndex = useRef(0);
  const skidTimes = useRef<Float32Array>(new Float32Array(MAX_SKIDS));

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const carGroup = carRef.current;

    // 1. SPAWN SKID MARKS AT REAR WHEEL LOCATIONS
    if (isSkidding && carGroup) {
      const carPos = carGroup.position;
      const carYaw = carGroup.rotation.y;

      const rearOffset = -0.45;
      const wheelDistance = 0.35;

      // Spawn for left and right rear wheels
      [-wheelDistance, wheelDistance].forEach((sideOffset) => {
        const i = currentIndex.current;

        const worldX =
          carPos.x +
          rearOffset * Math.sin(carYaw) +
          sideOffset * Math.cos(carYaw);
        const worldZ =
          carPos.z +
          rearOffset * Math.cos(carYaw) -
          sideOffset * Math.sin(carYaw);

        dummy.position.set(worldX, 0.01, worldZ); // Flush with floor ground
        dummy.rotation.set(-Math.PI / 2, 0, carYaw); // Flat on floor
        dummy.scale.set(0.18, 0.35, 1); // Rubber mark width & length
        dummy.updateMatrix();

        meshRef.current.setMatrixAt(i, dummy.matrix);
        skidTimes.current[i] = 1.0; // Initial opacity/lifetime

        currentIndex.current = (currentIndex.current + 1) % MAX_SKIDS;
      });

      meshRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. FADE OLD SKID MARKS OVER TIME
    for (let i = 0; i < MAX_SKIDS; i++) {
      if (skidTimes.current[i] > 0) {
        skidTimes.current[i] -= delta * 0.3; // Fades out over ~3 seconds
        if (skidTimes.current[i] < 0) skidTimes.current[i] = 0;
      }
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, MAX_SKIDS]}
      position={[0, 0, 0]}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        color="#111116"
        transparent
        opacity={0.65}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
