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
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const isEmitting =
    actionState === "burnout" ||
    actionState === "drive_left" ||
    actionState === "drive_right" ||
    actionState === "left" ||
    actionState === "right";

  // Procedural Smoke Texture
  const smokeTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    gradient.addColorStop(0.4, "rgba(220, 220, 220, 0.4)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const { positions, velocities, lifetimes, sizes } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const life = new Float32Array(PARTICLE_COUNT);
    const sz = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3 + 1] = -10; // Hide offscreen initially
      life[i] = 0;
    }
    return { positions: pos, velocities: vel, lifetimes: life, sizes: sz };
  }, []);

  const spawnIndex = useRef(0);

  useFrame((_, delta) => {
    if (!pointsRef.current || !carRef.current) return;

    // Fetch actual wheel 3D objects from GLTF scene tree
    const wheelRL = carRef.current.getObjectByName("wheel_rl");
    const wheelRR = carRef.current.getObjectByName("wheel_rr");

    if (isEmitting && (wheelRL || wheelRR)) {
      const targetWheels = [wheelRL, wheelRR].filter(
        Boolean,
      ) as THREE.Object3D[];

      targetWheels.forEach((wheel) => {
        const i = spawnIndex.current;

        // ACCURATE METHOD: Get exact 3D world coordinate of rear wheel center
        wheel.getWorldPosition(tempVec);

        positions[i * 3] = tempVec.x + (Math.random() - 0.5) * 0.1;
        positions[i * 3 + 1] = tempVec.y + 0.05; // Just above ground
        positions[i * 3 + 2] = tempVec.z + (Math.random() - 0.5) * 0.1;

        velocities[i * 3] = (Math.random() - 0.5) * 0.5;
        velocities[i * 3 + 1] = 0.6 + Math.random() * 0.8; // Upward drift
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

        lifetimes[i] = 1.0;
        sizes[i] = 0.6 + Math.random() * 0.4;

        spawnIndex.current = (spawnIndex.current + 1) % PARTICLE_COUNT;
      });
    }

    // Update active smoke particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (lifetimes[i] > 0) {
        lifetimes[i] -= delta * 1.6;

        positions[i * 3] += velocities[i * 3] * delta;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta;

        sizes[i] += delta * 1.5; // Smoke expands as it rises

        if (lifetimes[i] <= 0) {
          positions[i * 3 + 1] = -10;
        }
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={1.4}
        map={smokeTexture}
        transparent
        opacity={actionState === "burnout" ? 0.75 : 0.45}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color={actionState === "burnout" ? "#ffaa55" : "#e0e0e0"}
      />
    </points>
  );
}
