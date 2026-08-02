"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type ActionState =
  | "idle"
  | "left"
  | "right"
  | "burnout"
  | "forward"
  | "backward";

interface DriftCarProps {
  actionState: ActionState;
}

// Defining Boundary Limits for the Canvas Arena
const BOUNDS = {
  minX: -2.5,
  maxX: 2.5,
  minZ: -2.0,
  maxZ: 2.0,
};

export function DriftCar({ actionState }: DriftCarProps) {
  const carGroupRef = useRef<THREE.Group>(null!);

  // Speed and Movement Variables
  const currentSpeed = useRef(0);
  const { scene } = useGLTF("/models/drift_car.glb");

  const frontLeftWheelRef = useRef<THREE.Object3D | null>(null);
  const frontRightWheelRef = useRef<THREE.Object3D | null>(null);
  const rearLeftWheelRef = useRef<THREE.Object3D | null>(null);
  const rearRightWheelRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    frontLeftWheelRef.current = scene.getObjectByName("wheel_fl") || null;
    frontRightWheelRef.current = scene.getObjectByName("wheel_fr") || null;
    rearLeftWheelRef.current = scene.getObjectByName("wheel_rl") || null;
    rearRightWheelRef.current = scene.getObjectByName("wheel_rr") || null;
  }, [scene]);

  useFrame((_, delta) => {
    if (!carGroupRef.current) return;

    // -------------------------------------------------------------
    // 1. FORWARD / BACKWARD ACCELERATION & POSITION CLAMPING
    // -------------------------------------------------------------
    let targetSpeed = 0;
    if (actionState === "forward") targetSpeed = 4.5; // Move forward (units/sec)
    if (actionState === "backward") targetSpeed = -3.0; // Move backward (units/sec)

    // Smoothly interpolate current speed towards target speed
    currentSpeed.current = THREE.MathUtils.lerp(
      currentSpeed.current,
      targetSpeed,
      delta * 8,
    );

    // Calculate movement vector based on current car rotation
    const forwardVector = new THREE.Vector3(0, 0, 1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      carGroupRef.current.rotation.y,
    );

    // Update car position
    carGroupRef.current.position.addScaledVector(
      forwardVector,
      currentSpeed.current * delta,
    );

    // HARD BOUNDARY CLAMP: Restrict car inside the tire ring / canvas viewport
    carGroupRef.current.position.x = THREE.MathUtils.clamp(
      carGroupRef.current.position.x,
      BOUNDS.minX,
      BOUNDS.maxX,
    );
    carGroupRef.current.position.z = THREE.MathUtils.clamp(
      carGroupRef.current.position.z,
      BOUNDS.minZ,
      BOUNDS.maxZ,
    );

    // -------------------------------------------------------------
    // 2. STEERING & DRIFT ORIENTATION
    // -------------------------------------------------------------
    let targetSteer = 0;
    let targetYaw = 0;

    if (actionState === "left") {
      targetSteer = Math.PI / 4;
      targetYaw = -0.4;
    } else if (actionState === "right") {
      targetSteer = -Math.PI / 4;
      targetYaw = 0.4;
    } else if (actionState === "burnout") {
      targetYaw = Math.sin(Date.now() * 0.02) * 0.08;
    }

    // Steering wheels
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

    // Chassis yaw/drift angle
    carGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      carGroupRef.current.rotation.y,
      targetYaw,
      delta * 5,
    );

    // -------------------------------------------------------------
    // 3. WHEEL SPIN ANIMATION
    // -------------------------------------------------------------
    // Wheels spin based on actual translational speed or burnout state
    let spinVelocity = currentSpeed.current * 4;
    if (actionState === "burnout") spinVelocity = 30;

    const wheels = [
      frontLeftWheelRef.current,
      frontRightWheelRef.current,
      rearLeftWheelRef.current,
      rearRightWheelRef.current,
    ];

    wheels.forEach((wheel) => {
      if (wheel) {
        wheel.rotation.x += delta * spinVelocity;
      }
    });
  });

  return (
    <group ref={carGroupRef} position={[0, 0, 0]}>
      <primitive object={scene} scale={1} />
    </group>
  );
}

useGLTF.preload("/models/drift_car.glb");
