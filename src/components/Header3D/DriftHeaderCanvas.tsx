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
import { SkidMarks } from "./SkidMarks";
import { TireBarrierRing } from "./TireBarrierRing";
import {
  RotateCcw,
  Flame,
  RotateCw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { soundManager } from "@/lib/audio";

export default function DriftHeaderCanvas() {
  const [score, setScore] = useState(1000);
  const [actionState, setActionState] = useState<ActionState>("idle");
  const [isMobile, setIsMobile] = useState(false);
  const pressedKeys = useRef<Set<string>>(new Set());
  const carRef = useRef<THREE.Group>(null!);

  // Monitor screen size for mobile optimization
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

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
        if (e.code === "Space") e.preventDefault();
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

  // Mobile scale vs Desktop scale
  const modelScale = isMobile ? 0.75 : 1.0;

  return (
    <div className="relative w-full h-[65vh] sm:h-[75vh] md:h-[85vh] bg-[#0a0a0f] overflow-hidden border-b border-red-900/30 touch-pan-y select-none">
      {/* HUD Score Header */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-3 bg-black/80 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-red-500/30">
        <ShieldAlert size={16} className="text-red-500" />
        <div className="flex flex-col">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-gray-400 tracking-wider">
            DRIFT SCORE
          </span>
          <span className="text-base sm:text-lg font-black font-mono text-red-400">
            {score.toLocaleString()} PTS
          </span>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 2.5, 6], fov: isMobile ? 50 : 45 }}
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

          {/* Scaled Low-poly Drift Car */}
          <group scale={modelScale}>
            <DriftCar
              actionState={actionState}
              onCollide={handleCollision}
              carGroupRef={carRef}
            />
            {/* Dynamic Wheel Smoke Particles */}
            <SmokeParticles carRef={carRef} actionState={actionState} />

            {/* Dynamic Ground Skid Marks */}
            <SkidMarks carRef={carRef} actionState={actionState} />
          </group>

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

      {/* ========================================================= */}
      {/* DESKTOP CONTROLS (< md:hidden)                            */}
      {/* ========================================================= */}
      <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 items-center gap-3 z-10 bg-black/80 backdrop-blur-md p-3 rounded-2xl border border-red-500/30 shadow-2xl">
        <button
          onMouseDown={() => handlePressStart("drive")}
          onMouseUp={() => handlePressEnd("drive")}
          className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-emerald-900/40 select-none"
        >
          <ArrowUp size={15} /> Drive
        </button>

        <button
          onMouseDown={() => handlePressStart("left")}
          onMouseUp={() => handlePressEnd("left")}
          className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-red-900/40 select-none"
        >
          <RotateCcw size={15} /> Left
        </button>

        <button
          onMouseDown={() => handlePressStart("burnout")}
          onMouseUp={() => handlePressEnd("burnout")}
          className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-orange-900/40 select-none"
        >
          <Flame size={15} /> Burnout
        </button>

        <button
          onMouseDown={() => handlePressStart("right")}
          onMouseUp={() => handlePressEnd("right")}
          className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-red-900/40 select-none"
        >
          Right <RotateCw size={15} />
        </button>

        <button
          onMouseDown={() => handlePressStart("reverse")}
          onMouseUp={() => handlePressEnd("reverse")}
          className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-gradient-to-r from-slate-600 to-gray-700 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-md shadow-slate-900/40 select-none"
        >
          <ArrowDown size={15} /> Reverse
        </button>
      </div>

      {/* ========================================================= */}
      {/* MOBILE GAMEBOY CONTROLLER INTERFACE (md:hidden)           */}
      {/* ========================================================= */}
      <div className="md:hidden absolute bottom-4 left-0 right-0 px-4 z-20 flex justify-between items-end pointer-events-none select-none">
        {/* GAMEBOY D-PAD (LEFT SIDE) */}
        <div className="pointer-events-auto relative w-36 h-36 bg-[#181824]/90 backdrop-blur-md rounded-full border border-white/10 p-2 shadow-2xl flex items-center justify-center">
          <div className="relative w-28 h-28 bg-[#0e0e17] rounded-full flex items-center justify-center border border-black/80 shadow-inner">
            {/* UP / DRIVE */}
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("drive");
              }}
              onTouchEnd={() => handlePressEnd("drive")}
              className="absolute top-0 w-9 h-10 bg-[#242436] active:bg-emerald-600 rounded-t-md border-t border-x border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all active:translate-y-0.5"
            >
              <ArrowUp size={16} />
            </button>

            {/* DOWN / REVERSE */}
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("reverse");
              }}
              onTouchEnd={() => handlePressEnd("reverse")}
              className="absolute bottom-0 w-9 h-10 bg-[#242436] active:bg-slate-600 rounded-b-md border-b border-x border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all active:-translate-y-0.5"
            >
              <ArrowDown size={16} />
            </button>

            {/* LEFT / STEER LEFT */}
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("left");
              }}
              onTouchEnd={() => handlePressEnd("left")}
              className="absolute left-0 h-9 w-10 bg-[#242436] active:bg-red-600 rounded-l-md border-l border-y border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all active:translate-x-0.5"
            >
              <ArrowLeft size={16} />
            </button>

            {/* RIGHT / STEER RIGHT */}
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("right");
              }}
              onTouchEnd={() => handlePressEnd("right")}
              className="absolute right-0 h-9 w-10 bg-[#242436] active:bg-red-600 rounded-r-md border-r border-y border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all active:-translate-x-0.5"
            >
              <ArrowRight size={16} />
            </button>

            {/* Center Pivot Axis */}
            <div className="w-5 h-5 bg-[#12121c] rounded-full border border-black/60 shadow-md z-10" />
          </div>
        </div>

        {/* GAMEBOY ACTION BUTTONS A / B (RIGHT SIDE) */}
        <div className="pointer-events-auto bg-[#181824]/90 backdrop-blur-md rounded-3xl border border-white/10 p-3 shadow-2xl flex items-center gap-3 -rotate-12 transform origin-bottom-right">
          {/* B BUTTON - REVERSE / BRAKE */}
          <div className="flex flex-col items-center gap-1">
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("reverse");
              }}
              onTouchEnd={() => handlePressEnd("reverse")}
              className="w-12 h-12 rounded-full bg-gradient-to-b from-slate-600 to-slate-800 border-2 border-slate-400/30 text-white font-black text-xs flex items-center justify-center shadow-lg active:scale-90 active:from-slate-700 active:to-slate-900 transition-transform"
            >
              B
            </button>
            <span className="text-[8px] font-mono font-bold text-gray-400 uppercase tracking-widest rotate-12">
              REV
            </span>
          </div>

          {/* A BUTTON - BURNOUT */}
          <div className="flex flex-col items-center gap-1 -mt-4">
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                handlePressStart("burnout");
              }}
              onTouchEnd={() => handlePressEnd("burnout")}
              className="w-12 h-12 rounded-full bg-gradient-to-b from-amber-500 to-orange-700 border-2 border-orange-300/40 text-black font-black text-xs flex items-center justify-center shadow-lg shadow-orange-950/50 active:scale-90 active:from-orange-600 active:to-orange-800 transition-transform"
            >
              A
            </button>
            <span className="text-[8px] font-mono font-bold text-amber-400 uppercase tracking-widest rotate-12">
              DRIFT
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
