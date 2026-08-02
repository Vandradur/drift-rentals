"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface DriftCarProps {
  actionState: "idle" | "left" | "right" | "burnout";
}

export function DriftCar({ actionState }: DriftCarProps) {
  const carGroupRef = useRef<THREE.Group>(null!);
  const frontLeftWheelRef = useRef<THREE.Group>(null!);
  const frontRightWheelRef = useRef<THREE.Group>(null!);
  const rearLeftWheelRef = useRef<THREE.Group>(null!);
  const rearRightWheelRef = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    // 1. Steering Angle Calculation (Y-axis rotation for front wheels)
    let targetSteer = 0;
    if (actionState === "left") targetSteer = Math.PI / 4; // 45 deg left
    if (actionState === "right") targetSteer = -Math.PI / 4; // 45 deg right

    if (frontLeftWheelRef.current && frontRightWheelRef.current) {
      frontLeftWheelRef.current.rotation.y = THREE.MathUtils.lerp(
        frontLeftWheelRef.current.rotation.y,
        targetSteer,
        delta * 10,
      );
      frontRightWheelRef.current.rotation.y = THREE.MathUtils.lerp(
        frontRightWheelRef.current.rotation.y,
        targetSteer,
        delta * 10,
      );
    }

    // 2. Wheel Spin Calculation (X-axis rotation)
    let spinSpeed = 2; // Ambient slow spin
    if (actionState === "left" || actionState === "right") spinSpeed = 15;
    if (actionState === "burnout") spinSpeed = 35; // Fast spin for burnout

    const wheels = [
      frontLeftWheelRef.current,
      frontRightWheelRef.current,
      rearLeftWheelRef.current,
      rearRightWheelRef.current,
    ];

    wheels.forEach((wheel) => {
      if (wheel) {
        wheel.rotation.x += delta * spinSpeed;
      }
    });

    // 3. Chassis Drift Tilt / Angle
    if (carGroupRef.current) {
      let targetCarRotation = 0;
      if (actionState === "left") targetCarRotation = -0.3;
      if (actionState === "right") targetCarRotation = 0.3;
      if (actionState === "burnout")
        targetCarRotation = Math.sin(Date.now() * 0.02) * 0.05;

      carGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        carGroupRef.current.rotation.y,
        targetCarRotation,
        delta * 6,
      );
    }
  });

  return (
    <group ref={carGroupRef} position={[0, 0.4, 0]}>
      {/* Car Body Chassis */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[1.6, 0.6, 3.2]} />
        <meshStandardMaterial color="#dc2626" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Cabin / Roof */}
      <mesh position={[0, 0.75, -0.2]}>
        <boxGeometry args={[1.3, 0.5, 1.6]} />
        <meshStandardMaterial color="#111827" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Front Left Wheel */}
      <group ref={frontLeftWheelRef} position={[-0.9, 0, 1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
          <meshStandardMaterial color="#171717" roughness={0.8} />
        </mesh>
      </group>

      {/* Front Right Wheel */}
      <group ref={frontRightWheelRef} position={[0.9, 0, 1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
          <meshStandardMaterial color="#171717" roughness={0.8} />
        </mesh>
      </group>

      {/* Rear Left Wheel */}
      <group ref={rearLeftWheelRef} position={[-0.9, 0, -1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
          <meshStandardMaterial color="#171717" roughness={0.8} />
        </mesh>
      </group>

      {/* Rear Right Wheel */}
      <group ref={rearRightWheelRef} position={[0.9, 0, -1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.35, 0.35, 0.3, 16]} />
          <meshStandardMaterial color="#171717" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
