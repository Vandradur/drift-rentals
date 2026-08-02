"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { GLTF } from "three-stdlib";

interface DriftCarProps {
  actionState: "idle" | "left" | "right" | "burnout";
}

// Define the shape of your GLTF Result for TypeScript
type GLTFResult = GLTF & {
  nodes: {
    // Replace these keys with your EXACT object names from Blender
    body?: THREE.Mesh;
    wheel_fl?: THREE.Mesh; // Front Left
    wheel_fr?: THREE.Mesh; // Front Right
    wheel_rl?: THREE.Mesh; // Rear Left
    wheel_rr?: THREE.Mesh; // Rear Right
  };
  materials: {
    [key: string]: THREE.Material;
  };
};

export function DriftCar({ actionState }: DriftCarProps) {
  const carGroupRef = useRef<THREE.Group>(null!);

  // Load the GLB file from public/models/drift_car.glb
  const { scene, nodes } = useGLTF(
    "/models/drift_car.glb",
  ) as unknown as GLTFResult;

  // Wheel Object References extracted directly from the GLTF scene
  const frontLeftWheelRef = useRef<THREE.Object3D | null>(null);
  const frontRightWheelRef = useRef<THREE.Object3D | null>(null);
  const rearLeftWheelRef = useRef<THREE.Object3D | null>(null);
  const rearRightWheelRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    // Assign object references by Blender name or fallback to node search
    frontLeftWheelRef.current =
      scene.getObjectByName("wheel_fl") || nodes.wheel_fl || null;
    frontRightWheelRef.current =
      scene.getObjectByName("wheel_fr") || nodes.wheel_fr || null;
    rearLeftWheelRef.current =
      scene.getObjectByName("wheel_rl") || nodes.wheel_rl || null;
    rearRightWheelRef.current =
      scene.getObjectByName("wheel_rr") || nodes.wheel_rr || null;
  }, [scene, nodes]);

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
        // Depending on your Blender export orientation, spin axis might be .x or .z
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
      {/* Renders the full imported Blender scene */}
      <primitive object={scene} scale={1} />
    </group>
  );
}

// Preload the GLB asset to eliminate loading pop-in
useGLTF.preload("/models/drift_car.glb");
