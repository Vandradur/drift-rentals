"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  ContactShadows,
  OrbitControls,
  Html,
} from "@react-three/drei";
import * as THREE from "three";
import { DriftCar, ActionState } from "./DriftCar";
import { SmokeParticles } from "./SmokeParticles";
import { TireBarrierRing } from "./TireBarrierRing";
import {
  RotateCcw,
  Flame,
  RotateCw,
  ArrowUp,
  ArrowDown,
  ShieldAlert,
} from "lucide-react";
import { soundManager } from "@/lib/audio";

export default function DriftHeaderCanvas() {
  const [score, setScore] = useState(1000);
  const [actionState, setActionState] = useState<ActionState>("idle");
  const pressedKeys = useRef<Set<string>>(new Set());
  const carRef = useRef<THREE.Group>(null!);

  // Derive active action state based on combined active keys/buttons
  const updateActionState = () => {
    const keys = pressedKeys.current;
    const drive = keys.has("drive");
    const reverse = keys.has("reverse");
    const left = keys.has("left");
    const right = keys.has("right");
    const burnout = keys.has("burnout");

    if (burnout) return setActionState("burnout");
    if (drive && left) return setActionState("drive_left");
    if (drive && right) return setActionState("drive_right");
    if (reverse && left) return setActionState("reverse_left");
    if (reverse && right) return setActionState("reverse_right");
    if (drive) return setActionState("forward");
    if (reverse) return setActionState("backward");
    if (left) return setActionState("left");
    if (right) return setActionState("right");

    setActionState("idle");
  };

  const handlePressStart = (key: string) => {
    if (!pressedKeys.current.has(key)) {
      pressedKeys.current.add(key);
      updateActionState();
      if (key === "left" || key === "right") soundManager.playSkid();
      if (key === "drive" || key === "burnout") soundManager.playRev();
    }
  };

  const handlePressEnd = (key: string) => {
    pressedKeys.current.delete(key);
    updateActionState();
  };

  // Keyboard Event Listeners (WASD & Arrow Keys)
  useEffect(() => {
    const keyMap: Record<string, string> = {
      KeyW: "drive",
      ArrowUp: "drive",
      KeyS: "reverse",
      ArrowDown: "reverse",
      KeyA: "left",
      ArrowLeft: "left",
      KeyD: "right",
      ArrowRight: "right",
      Space: "burnout",
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const mappedKey = keyMap[e.code];
      if (mappedKey) {
        if (e.code === "Space") e.preventDefault(); // Prevent page scroll on spacebar
        handlePressStart(mappedKey);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const mappedKey = keyMap[e.code];
      if (mappedKey) {
        handlePressEnd(mappedKey);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const handleCollision = () => {
    setScore((prev) => Math.max(0, prev - 50));
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(100);
    }
  };

  return (
    <div className="relative w-full h-[60vh] sm:h-[75vh] md:h-[85vh] bg-[#0a0a0f] overflow-hidden border-b border-red-900/30 touch-pan-y">
      {/* HUD Score Header */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-3 bg-black/70 backdrop-blur-md px-4 py-2 rounded-xl border border-red-500/30">
        <ShieldAlert size={18} className="text-red-500" />
        <div className="flex flex-col">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
            DRIFT SCORE
          </span>
          <span className="text-lg font-black font-mono text-red-400">
            {score.toLocaleString()} PTS
          </span>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 2.5, 6], fov: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
      >
        <color attach="background" args={["#0a0a0f"]} />

        <Suspense
          fallback={
            <Html
              center
              className="text-red-500 font-mono text-sm animate-pulse"
            >
              WARMING ENGINES...
            </Html>
          }
        >
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={2.5}
            color="#ff3333"
          />
          <directionalLight
            position={[-5, 5, -5]}
            intensity={1.5}
            color="#00d2ff"
          />
          <pointLight position={[0, 3, 0]} intensity={3} color="#ffffff" />

          <Environment preset="city" />

          {/* Low-poly Drift Car */}
          <DriftCar
            actionState={actionState}
            onCollide={handleCollision}
            carGroupRef={carRef}
          />

          {/* Dynamic Wheel Smoke Particles */}
          <SmokeParticles carRef={carRef} actionState={actionState} />

          {/* Surrounding Tire Barrier Ring */}
          <TireBarrierRing count={10} radius={3.8} />

          {/* Floor Shadow */}
          <ContactShadows
            position={[0, -0.01, 0]}
            opacity={0.7}
            scale={10}
            blur={1.5}
            far={4}
            color="#ff0033"
          />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.1}
            minPolarAngle={Math.PI / 4}
          />
        </Suspense>
      </Canvas>

      {/* Arcade Drift Controls (Multi-touch Enabled) */}
      <div className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-3 z-10 bg-black/70 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-red-500/30 shadow-2xl flex-wrap justify-center max-w-[95vw]">
        {/* Drive */}
        <button
          onMouseDown={() => handlePressStart("drive")}
          onMouseUp={() => handlePressEnd("drive")}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart("drive");
          }}
          onTouchEnd={() => handlePressEnd("drive")}
          className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-emerald-900/40 select-none"
        >
          <ArrowUp size={15} /> Drive
        </button>

        {/* Turn Left */}
        <button
          onMouseDown={() => handlePressStart("left")}
          onMouseUp={() => handlePressEnd("left")}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart("left");
          }}
          onTouchEnd={() => handlePressEnd("left")}
          className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-red-900/40 select-none"
        >
          <RotateCcw size={15} /> Left
        </button>

        {/* Burnout */}
        <button
          onMouseDown={() => handlePressStart("burnout")}
          onMouseUp={() => handlePressEnd("burnout")}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart("burnout");
          }}
          onTouchEnd={() => handlePressEnd("burnout")}
          className="flex items-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-orange-900/40 select-none"
        >
          <Flame size={15} /> Burnout
        </button>

        {/* Turn Right */}
        <button
          onMouseDown={() => handlePressStart("right")}
          onMouseUp={() => handlePressEnd("right")}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart("right");
          }}
          onTouchEnd={() => handlePressEnd("right")}
          className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-red-900/40 select-none"
        >
          Right <RotateCw size={15} />
        </button>

        {/* Reverse */}
        <button
          onMouseDown={() => handlePressStart("reverse")}
          onMouseUp={() => handlePressEnd("reverse")}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePressStart("reverse");
          }}
          onTouchEnd={() => handlePressEnd("reverse")}
          className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-slate-600 to-gray-700 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-slate-900/40 select-none"
        >
          <ArrowDown size={15} /> Reverse
        </button>
      </div>
    </div>
  );
}
