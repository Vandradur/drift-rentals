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
  Gamepad2,
  X,
  Play,
  Maximize2,
} from "lucide-react";
import { soundManager } from "@/lib/audio";

export default function DriftHeaderCanvas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [score, setScore] = useState(1000);
  const [actionState, setActionState] = useState<ActionState>("idle");
  const [isMobile, setIsMobile] = useState(false);
  const pressedKeys = useRef<Set<string>>(new Set());
  const carRef = useRef<THREE.Group>(null!);

  // Detect Mobile Viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Lock body scroll when modal is active
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  // Derive active action state based on pressed controls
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

  // Keyboard Event Listeners (WASD / Arrows / Space)
  useEffect(() => {
    if (!isModalOpen) return;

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
  }, [isModalOpen]);

  const handleCollision = () => {
    setScore((prev) => Math.max(0, prev - 50));
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(100);
    }
  };

  const modelScale = isMobile ? 0.85 : 1.0;

  return (
    <>
      {/* ========================================================= */}
      {/* 1. INLINE BANNER LAUNCHER (Renders directly on webpage)   */}
      {/* ========================================================= */}
      <div className="w-full py-8 px-4 bg-[#07070a] border-b border-red-900/30 flex flex-col items-center justify-center select-none">
        <div className="relative w-full max-w-4xl bg-gradient-to-br from-[#12121c] to-[#0a0a10] border border-red-500/30 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-5 shadow-2xl overflow-hidden">
          {/* Subtle Ambient Red Glow */}
          <div className="absolute -top-24 -left-24 w-60 h-60 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/30 text-red-400 font-mono text-xs font-bold uppercase tracking-wider">
            <Gamepad2 size={14} /> DRIFT-BOY ADVANCE ARCADE
          </div>

          <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">
            Interactive 3D Drift Simulator
          </h2>

          <p className="text-gray-400 text-xs sm:text-sm max-w-lg">
            Launch full-screen handheld mode for dedicated touch-controls,
            wheel-smoke effects, and zero page scrolling distraction.
          </p>

          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-red-950/60 hover:from-red-500 hover:to-red-600 active:scale-95 transition-all cursor-pointer"
          >
            <Play size={18} className="fill-white" />
            Launch Arcade Modal
            <Maximize2
              size={16}
              className="text-red-300 opacity-70 group-hover:opacity-100"
            />
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. FULL-SCREEN HANDHELD CONSOLE MODAL OVERLAY             */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-3 sm:p-6 overflow-hidden touch-none select-none animate-in fade-in duration-200">
          {/* GAMEBOY CONSOLE CONTAINER */}
          <div className="relative w-full h-full max-w-4xl mx-auto bg-[#12121c] border-2 border-red-900/50 rounded-3xl p-3 sm:p-5 flex flex-col justify-between gap-3 shadow-[0_0_80px_rgba(239,68,68,0.2)]">
            {/* CONSOLE TOP BAR: LED + SCORE + EXIT (X) BUTTON */}
            <div className="flex items-center justify-between px-2 pt-1 pb-1 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
                <span className="text-[10px] sm:text-xs font-mono font-bold text-gray-300 tracking-widest uppercase flex items-center gap-1.5">
                  <Gamepad2 size={14} className="text-red-400" /> DRIFT-BOY
                </span>
              </div>

              {/* HUD SCORE DISPLAY */}
              <div className="flex items-center gap-2 bg-black/80 px-3 py-1 rounded-lg border border-red-500/30">
                <ShieldAlert size={14} className="text-red-500" />
                <span className="text-xs sm:text-sm font-black font-mono text-red-400">
                  {score.toLocaleString()} PTS
                </span>
              </div>

              {/* CLOSE (X) BUTTON */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-red-950/80 hover:bg-red-600 border border-red-500/40 text-red-300 hover:text-white transition-all active:scale-90 cursor-pointer"
                title="Exit Arcade"
              >
                <X size={18} />
              </button>
            </div>

            {/* RETRO SCREEN CANVAS */}
            <div className="relative w-full flex-1 bg-[#0a0a0f] rounded-2xl overflow-hidden border-2 border-black shadow-inner min-h-[280px]">
              <Canvas
                camera={{ position: [0, 2.5, 6], fov: isMobile ? 52 : 45 }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
              >
                <color attach="background" args={["#0a0a0f"]} />

                <Suspense
                  fallback={
                    <Html
                      center
                      className="text-red-500 font-mono text-xs sm:text-sm animate-pulse"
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
                  <pointLight
                    position={[0, 3, 0]}
                    intensity={3}
                    color="#ffffff"
                  />

                  <Environment preset="city" />

                  {/* Vehicle & Effects Container */}
                  <group scale={modelScale}>
                    <DriftCar
                      actionState={actionState}
                      onCollide={handleCollision}
                      carGroupRef={carRef}
                    />
                    <SmokeParticles carRef={carRef} actionState={actionState} />
                    <SkidMarks carRef={carRef} actionState={actionState} />
                  </group>

                  {/* Surrounding Tire Barrier Ring */}
                  <TireBarrierRing count={10} radius={3.8} />

                  {/* Arena Floor Ground */}
                  <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, 0, 0]}
                    receiveShadow
                  >
                    <circleGeometry args={[4.2, 64]} />
                    <meshStandardMaterial
                      color="#14141e"
                      roughness={0.4}
                      metalness={0.6}
                    />
                  </mesh>

                  {/* Glowing Red Outer Track Ring */}
                  <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, 0.001, 0]}
                  >
                    <ringGeometry args={[3.8, 3.85, 64]} />
                    <meshBasicMaterial
                      color="#ff2244"
                      transparent
                      opacity={0.4}
                    />
                  </mesh>

                  {/* Floor Shadow */}
                  <ContactShadows
                    position={[0, 0.002, 0]}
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
            </div>

            {/* ========================================================= */}
            {/* DESKTOP CONTROLS BAR (< md:hidden)                        */}
            {/* ========================================================= */}
            <div className="hidden md:flex items-center justify-center gap-3 p-2 bg-[#0e0e17] rounded-xl border border-white/5 shrink-0">
              <button
                onMouseDown={() => handlePressStart("drive")}
                onMouseUp={() => handlePressEnd("drive")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-green-700 text-white font-black text-xs uppercase transition-all active:scale-95 shadow-md shadow-emerald-900/40"
              >
                <ArrowUp size={14} /> Drive
              </button>

              <button
                onMouseDown={() => handlePressStart("left")}
                onMouseUp={() => handlePressEnd("left")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-xs uppercase transition-all active:scale-95 shadow-md shadow-red-900/40"
              >
                <RotateCcw size={14} /> Left
              </button>

              <button
                onMouseDown={() => handlePressStart("burnout")}
                onMouseUp={() => handlePressEnd("burnout")}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-black font-black text-xs uppercase transition-all active:scale-95 shadow-md shadow-orange-900/40"
              >
                <Flame size={14} /> Burnout
              </button>

              <button
                onMouseDown={() => handlePressStart("right")}
                onMouseUp={() => handlePressEnd("right")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-xs uppercase transition-all active:scale-95 shadow-md shadow-red-900/40"
              >
                Right <RotateCw size={14} />
              </button>

              <button
                onMouseDown={() => handlePressStart("reverse")}
                onMouseUp={() => handlePressEnd("reverse")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-slate-600 to-gray-700 text-white font-black text-xs uppercase transition-all active:scale-95 shadow-md shadow-slate-900/40"
              >
                <ArrowDown size={14} /> Reverse
              </button>
            </div>

            {/* ========================================================= */}
            {/* MOBILE TOUCH CONTROLLER DECK (md:hidden)                  */}
            {/* ========================================================= */}
            <div className="md:hidden flex items-center justify-between px-1 pt-1 shrink-0">
              {/* GAMEBOY D-PAD */}
              <div className="relative w-32 h-32 bg-[#0a0a10] rounded-full border border-white/10 p-2 shadow-inner flex items-center justify-center">
                <div className="relative w-24 h-24 bg-[#141420] rounded-full flex items-center justify-center border border-black/80">
                  {/* UP / DRIVE */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("drive");
                    }}
                    onTouchEnd={() => handlePressEnd("drive")}
                    className="absolute top-0 w-8 h-9 bg-[#242436] active:bg-emerald-600 rounded-t-md border-t border-x border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all"
                  >
                    <ArrowUp size={14} />
                  </button>

                  {/* DOWN / REVERSE */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("reverse");
                    }}
                    onTouchEnd={() => handlePressEnd("reverse")}
                    className="absolute bottom-0 w-8 h-9 bg-[#242436] active:bg-slate-600 rounded-b-md border-b border-x border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all"
                  >
                    <ArrowDown size={14} />
                  </button>

                  {/* LEFT / STEER LEFT */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("left");
                    }}
                    onTouchEnd={() => handlePressEnd("left")}
                    className="absolute left-0 h-8 w-9 bg-[#242436] active:bg-red-600 rounded-l-md border-l border-y border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all"
                  >
                    <ArrowLeft size={14} />
                  </button>

                  {/* RIGHT / STEER RIGHT */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("right");
                    }}
                    onTouchEnd={() => handlePressEnd("right")}
                    className="absolute right-0 h-8 w-9 bg-[#242436] active:bg-red-600 rounded-r-md border-r border-y border-white/10 flex items-center justify-center text-gray-400 active:text-white transition-all"
                  >
                    <ArrowRight size={14} />
                  </button>

                  {/* Center Pivot */}
                  <div className="w-4 h-4 bg-[#0a0a10] rounded-full border border-black/60 shadow-md z-10" />
                </div>
              </div>

              {/* GAMEBOY ACTION BUTTONS */}
              <div className="bg-[#0a0a10] rounded-2xl border border-white/10 p-2.5 flex items-center gap-2.5 -rotate-6 transform">
                {/* B BUTTON - REVERSE */}
                <div className="flex flex-col items-center gap-1">
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("reverse");
                    }}
                    onTouchEnd={() => handlePressEnd("reverse")}
                    className="w-11 h-11 rounded-full bg-gradient-to-b from-slate-600 to-slate-800 border border-slate-400/30 text-white font-black text-xs flex items-center justify-center shadow-lg active:scale-90"
                  >
                    B
                  </button>
                  <span className="text-[7px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    REV
                  </span>
                </div>

                {/* A BUTTON - BURNOUT */}
                <div className="flex flex-col items-center gap-1 -mt-3">
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("burnout");
                    }}
                    onTouchEnd={() => handlePressEnd("burnout")}
                    className="w-11 h-11 rounded-full bg-gradient-to-b from-amber-500 to-orange-700 border border-orange-300/40 text-black font-black text-xs flex items-center justify-center shadow-lg active:scale-90"
                  >
                    A
                  </button>
                  <span className="text-[7px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                    DRIFT
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
