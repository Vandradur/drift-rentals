"use client";

import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ActionState } from "./DriftCar";

interface SmokeParticlesProps {
  carRef: React.RefObject<THREE.Group | null>;
  actionState: ActionState;
}

const PARTICLE_COUNT = 150;

export function SmokeParticles({ carRef, actionState }: SmokeParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const posAttrRef = useRef<THREE.BufferAttribute>(null!);

  const isEmitting =
    actionState === "burnout" ||
    actionState === "drive_left" ||
    actionState === "drive_right" ||
    actionState === "reverse_left" ||
    actionState === "reverse_right" ||
    actionState === "left" ||
    actionState === "right";

  // Pre-generate procedural radial smoke texture
  const smokeTexture = useMemo(() => {
    if (typeof window === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    gradient.addColorStop(0.3, "rgba(230, 230, 230, 0.6)");
    gradient.addColorStop(0.7, "rgba(180, 180, 180, 0.2)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Persistent Typed Arrays
  const [positions, velocities, lifetimes] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const life = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = -10; // Hide underground initially
      pos[i * 3 + 2] = 0;
      life[i] = 0;
    }

    return [pos, vel, life];
  }, []);

  const spawnIndex = useRef(0);

  useFrame((_, delta) => {
    if (!pointsRef.current || !posAttrRef.current) return;

    const carGroup = carRef.current;

    // 1. SPAWN PARTICLES
    if (isEmitting && carGroup) {
      const spawnRate = actionState === "burnout" ? 5 : 2;
      const carPos = carGroup.position;
      const carYaw = carGroup.rotation.y;

      for (let s = 0; s < spawnRate; s++) {
        const i = spawnIndex.current;

        // Calculate rear wheel offsets in world space
        const sideOffset = (s % 2 === 0 ? 1 : -1) * 0.35;
        const rearOffset = -0.55;

        const worldX =
          carPos.x +
          rearOffset * Math.sin(carYaw) +
          sideOffset * Math.cos(carYaw);
        const worldZ =
          carPos.z +
          rearOffset * Math.cos(carYaw) -
          sideOffset * Math.sin(carYaw);

        positions[i * 3] = worldX + (Math.random() - 0.5) * 0.2;
        positions[i * 3 + 1] = 0.15; // Slightly above ground plane
        positions[i * 3 + 2] = worldZ + (Math.random() - 0.5) * 0.2;

        // Upward and outward puff velocity
        velocities[i * 3] = (Math.random() - 0.5) * 0.7;
        velocities[i * 3 + 1] = 0.8 + Math.random() * 0.7;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.7;

        lifetimes[i] = 1.0;

        spawnIndex.current = (spawnIndex.current + 1) % PARTICLE_COUNT;
      }
    }

    // 2. UPDATE PARTICLES
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (lifetimes[i] > 0) {
        lifetimes[i] -= delta * 1.6;

        positions[i * 3] += velocities[i * 3] * delta;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta;

        if (lifetimes[i] <= 0) {
          positions[i * 3 + 1] = -10; // Hide when expired
        }
      }
    }

    // Direct GPU Buffer Update Signal
    posAttrRef.current.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          ref={posAttrRef}
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={actionState === "burnout" ? 1.8 : 1.2}
        sizeAttenuation={true}
        map={smokeTexture || undefined}
        transparent={true}
        opacity={actionState === "burnout" ? 0.8 : 0.5}
        depthWrite={false}
        blending={THREE.NormalBlending}
        color={actionState === "burnout" ? "#ffddaa" : "#ffffff"}
      />
    </points>
  );
}
