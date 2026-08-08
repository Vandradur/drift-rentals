"use client";

import { useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type ActionState =
  | "idle"
  | "left"
  | "right"
  | "burnout"
  | "forward"
  | "backward"
  | "drive_left"
  | "drive_right"
  | "reverse_left"
  | "reverse_right";

export interface DriftCarProps {
  actionState: ActionState;
  onCollide?: () => void;
  carGroupRef?: React.RefObject<THREE.Group | null>;
}

const BOUNDS = {
  minX: -2.4,
  maxX: 2.4,
  minZ: -1.9,
  maxZ: 1.9,
};

// Adjust this value down or up (e.g. 0.15–0.22) if you need fine height tweaks
const CAR_HEIGHT_OFFSET = 0.5;

export const DriftCar = forwardRef<THREE.Group, DriftCarProps>(
  ({ actionState, onCollide, carGroupRef }, ref) => {
    const internalCarGroupRef = useRef<THREE.Group>(null!);

    // Sync external refs (either passed as prop 'carGroupRef' or standard 'ref')
    useImperativeHandle(ref, () => internalCarGroupRef.current);
    useImperativeHandle(carGroupRef, () => internalCarGroupRef.current);

    const currentSpeed = useRef(0);
    const currentYaw = useRef(0);
    const isColliding = useRef(false);

    const { scene } = useGLTF("/models/drift_car.glb");

    const frontLeftWheelRef = useRef<THREE.Object3D | null>(null);
    const frontRightWheelRef = useRef<THREE.Object3D | null>(null);
    const rearLeftWheelRef = useRef<THREE.Object3D | null>(null);
    const rearRightWheelRef = useRef<THREE.Object3D | null>(null);

    useEffect(() => {
      // 🛠️ FIX BLENDER GLTF ALPHA BUG: Force opaque materials & depth buffer writing
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;

          const fixMaterial = (mat: THREE.Material) => {
            // Keep glass transparent if named, otherwise force opaque & enable depth writing
            if (!mat.name.toLowerCase().includes("glass")) {
              mat.transparent = false;
              mat.depthWrite = true;
              mat.depthTest = true;
            }
          };

          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(fixMaterial);
          } else if (mesh.material) {
            fixMaterial(mesh.material);
          }
        }
      });

      // Map wheel references for animations
      frontLeftWheelRef.current = scene.getObjectByName("wheel_fl") || null;
      frontRightWheelRef.current = scene.getObjectByName("wheel_fr") || null;
      rearLeftWheelRef.current = scene.getObjectByName("wheel_rl") || null;
      rearRightWheelRef.current = scene.getObjectByName("wheel_rr") || null;
    }, [scene]);

    useFrame((_, delta) => {
      if (!internalCarGroupRef.current) return;

      // -------------------------------------------------------------
      // 1. DETERMINE SPEED & STEERING BASED ON COMBINED ACTION STATES
      // -------------------------------------------------------------
      let targetSpeed = 0;
      let turnInput = 0; // -1 = left, +1 = right

      if (actionState === "forward") targetSpeed = 4.0;
      else if (actionState === "backward") targetSpeed = -2.5;
      else if (actionState === "drive_left") {
        targetSpeed = 3.2;
        turnInput = 1; // turn left (positive angle delta)
      } else if (actionState === "drive_right") {
        targetSpeed = 3.2;
        turnInput = -1; // turn right
      } else if (actionState === "reverse_left") {
        targetSpeed = -2.0;
        turnInput = -1;
      } else if (actionState === "reverse_right") {
        targetSpeed = -2.0;
        turnInput = 1;
      }

      // Adjust Yaw (Vehicle Heading Angle) when steering while moving
      if (turnInput !== 0) {
        currentYaw.current += turnInput * delta * 2.5;
      } else if (actionState === "left") {
        currentYaw.current = THREE.MathUtils.lerp(
          currentYaw.current,
          0.4,
          delta * 4,
        );
      } else if (actionState === "right") {
        currentYaw.current = THREE.MathUtils.lerp(
          currentYaw.current,
          -0.4,
          delta * 4,
        );
      }

      // Apply orientation to car group
      internalCarGroupRef.current.rotation.y = currentYaw.current;

      // Smooth speed interpolation
      currentSpeed.current = THREE.MathUtils.lerp(
        currentSpeed.current,
        targetSpeed,
        delta * 6,
      );

      // Calculate movement along car's facing vector
      const forwardVector = new THREE.Vector3(0, 0, 1).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        currentYaw.current,
      );

      // Update position
      internalCarGroupRef.current.position.addScaledVector(
        forwardVector,
        currentSpeed.current * delta,
      );

      // Enforce constant vertical offset so wheels touch ground at Y = 0
      internalCarGroupRef.current.position.y = CAR_HEIGHT_OFFSET;

      // -------------------------------------------------------------
      // 2. COLLISION DETECTION & SCORE PENALTY
      // -------------------------------------------------------------
      const pos = internalCarGroupRef.current.position;
      const hitBoundary =
        pos.x <= BOUNDS.minX ||
        pos.x >= BOUNDS.maxX ||
        pos.z <= BOUNDS.minZ ||
        pos.z >= BOUNDS.maxZ;

      if (hitBoundary) {
        if (!isColliding.current) {
          isColliding.current = true;
          currentSpeed.current = -currentSpeed.current * 0.5; // Bounce back
          if (onCollide) onCollide();
        }
      } else {
        isColliding.current = false;
      }

      // Clamp horizontal coordinates strictly inside arena
      pos.x = THREE.MathUtils.clamp(pos.x, BOUNDS.minX, BOUNDS.maxX);
      pos.z = THREE.MathUtils.clamp(pos.z, BOUNDS.minZ, BOUNDS.maxZ);

      // -------------------------------------------------------------
      // 3. FRONT WHEEL STEERING & SPIN ANIMATIONS
      // -------------------------------------------------------------
      let targetSteer = turnInput * (Math.PI / 4);
      if (actionState === "left") targetSteer = Math.PI / 4;
      if (actionState === "right") targetSteer = -Math.PI / 4;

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

      let spinVelocity = currentSpeed.current * 4;
      if (actionState === "burnout") spinVelocity = 35;

      [
        frontLeftWheelRef.current,
        frontRightWheelRef.current,
        rearLeftWheelRef.current,
        rearRightWheelRef.current,
      ].forEach((wheel) => {
        if (wheel) wheel.rotation.x += delta * spinVelocity;
      });
    });

    return (
      <group ref={internalCarGroupRef} position={[0, CAR_HEIGHT_OFFSET, 0]}>
        <primitive object={scene} scale={1} />
      </group>
    );
  },
);

DriftCar.displayName = "DriftCar";

useGLTF.preload("/models/drift_car.glb");
