"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ActionState } from "./DriftCar";

interface SmokeParticlesProps {
  carRef: React.RefObject<THREE.Group>;
  actionState: ActionState;
}

const PARTICLE_COUNT = 120;

export function SmokeParticles({ carRef, actionState }: SmokeParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null!);

  // Determine if smoke should emit based on current action state
  const isEmitting =
    actionState === "burnout" ||
    actionState === "drive_left" ||
    actionState === "drive_right" ||
    actionState === "left" ||
    actionState === "right";

  // Pre-generate custom radial smoke texture using Canvas API
  const smokeTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
    gradient.addColorStop(0.3, "rgba(200, 200, 200, 0.4)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
  }, []);

  // Initialize Particle Attributes (Positions, Velocities, Lifetimes, Sizes)
  const { positions, velocities, lifetimes, sizes, opacities } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const life = new Float32Array(PARTICLE_COUNT);
    const sz = new Float32Array(PARTICLE_COUNT);
    const op = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Start all hidden below ground
      pos[i * 3] = 0;
      pos[i * 3 + 1] = -10;
      pos[i * 3 + 2] = 0;

      life[i] = 0;
      sz[i] = 0.4 + Math.random() * 0.4;
      op[i] = 0;
    }

    return {
      positions: pos,
      velocities: vel,
      lifetimes: life,
      sizes: sz,
      opacities: op,
    };
  }, []);

  const spawnIndex = useRef(0);

  useFrame((_, delta) => {
    if (!pointsRef.current || !carRef.current) return;

    const carPos = carRef.current.position;
    const carYaw = carRef.current.rotation.y;

    // 1. SPAWN NEW PARTICLES IF DRIFTING OR BURNOUT
    if (isEmitting) {
      const spawnRate = actionState === "burnout" ? 3 : 1;

      for (let s = 0; s < spawnRate; s++) {
        const i = spawnIndex.current;

        // Offset positions behind the rear left and rear right tires
        const sideOffset = s % 2 === 0 ? 0.35 : -0.35; // Rear Left / Right tire offset
        const rearOffset = -0.6; // Behind car center

        // Convert tire offsets to world position using car yaw rotation
        const worldX =
          carPos.x +
          rearOffset * Math.sin(carYaw) +
          sideOffset * Math.cos(carYaw);
        const worldZ =
          carPos.z +
          rearOffset * Math.cos(carYaw) -
          sideOffset * Math.sin(carYaw);

        positions[i * 3] = worldX + (Math.random() - 0.5) * 0.15;
        positions[i * 3 + 1] = 0.05; // Slightly above ground
        positions[i * 3 + 2] = worldZ + (Math.random() - 0.5) * 0.15;

        // Upward and outward smoke drift velocity
        velocities[i * 3] = (Math.random() - 0.5) * 0.6;
        velocities[i * 3 + 1] = 0.8 + Math.random() * 0.6; // Upward rise
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.6;

        lifetimes[i] = 1.0; // Reset lifetime (1.0 -> 0.0)
        sizes[i] = 0.5 + Math.random() * 0.5;
        opacities[i] = actionState === "burnout" ? 0.7 : 0.4;

        spawnIndex.current = (spawnIndex.current + 1) % PARTICLE_COUNT;
      }
    }

    // 2. UPDATE EXISTING PARTICLES
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (lifetimes[i] > 0) {
        lifetimes[i] -= delta * 1.5; // Fade duration ~0.6 seconds

        // Update positions
        positions[i * 3] += velocities[i * 3] * delta;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta;

        // Expand size over time
        sizes[i] += delta * 1.2;

        if (lifetimes[i] <= 0) {
          positions[i * 3 + 1] = -10; // Hide dead particles
        }
      }
    }

    // Flag buffer attributes for GPU re-upload
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={1.2}
        map={smokeTexture}
        transparent
        opacity={actionState === "burnout" ? 0.6 : 0.35}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color={actionState === "burnout" ? "#ffddbb" : "#cccccc"}
      />
    </points>
  );
}
