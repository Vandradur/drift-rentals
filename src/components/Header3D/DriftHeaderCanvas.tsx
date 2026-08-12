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
  Gauge,
} from "lucide-react";

import { soundManager } from "@/lib/audio";

export default function DriftHeaderCanvas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [score, setScore] = useState(1000);
  const [actionState, setActionState] = useState<ActionState>("idle");
  const [isMobile, setIsMobile] = useState(false);

  const pressedKeys = useRef<Set<string>>(new Set());
  const carRef = useRef<THREE.Group>(null!);

  // ============================================================
  // MOBILE DETECTION
  // ============================================================

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // ============================================================
  // LOCK BODY SCROLL WHEN ARCADE IS OPEN
  // ============================================================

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

  // ============================================================
  // ACTION STATE
  // ============================================================

  const updateActionState = () => {
    const keys = pressedKeys.current;

    const drive = keys.has("drive");
    const reverse = keys.has("reverse");
    const left = keys.has("left");
    const right = keys.has("right");
    const burnout = keys.has("burnout");

    if (burnout) return setActionState("burnout");

    if (drive && left) {
      return setActionState("drive_left");
    }

    if (drive && right) {
      return setActionState("drive_right");
    }

    if (reverse && left) {
      return setActionState("reverse_left");
    }

    if (reverse && right) {
      return setActionState("reverse_right");
    }

    if (drive) {
      return setActionState("forward");
    }

    if (reverse) {
      return setActionState("backward");
    }

    if (left) {
      return setActionState("left");
    }

    if (right) {
      return setActionState("right");
    }

    setActionState("idle");
  };

  // ============================================================
  // CONTROL PRESS
  // ============================================================

  const handlePressStart = (key: string) => {
    if (!pressedKeys.current.has(key)) {
      pressedKeys.current.add(key);

      updateActionState();

      if (key === "left" || key === "right") {
        soundManager.playSkid();
      }

      if (key === "drive" || key === "burnout") {
        soundManager.playRev();
      }
    }
  };

  const handlePressEnd = (key: string) => {
    pressedKeys.current.delete(key);

    updateActionState();
  };

  // ============================================================
  // KEYBOARD CONTROLS
  // ============================================================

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
        if (e.code === "Space") {
          e.preventDefault();
        }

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

  // ============================================================
  // COLLISION
  // ============================================================

  const handleCollision = () => {
    setScore((prev) => Math.max(0, prev - 50));

    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(100);
    }
  };

  const modelScale = isMobile ? 0.85 : 1.0;

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      {/* ====================================================== */}
      {/* DRIFT SIMULATOR SECTION                                */}
      {/* ====================================================== */}

      <section className="relative overflow-hidden bg-[#0a0a0f] py-24">
        {/* ==================================================== */}
        {/* BACKGROUND GRAPHICS                                  */}
        {/* ==================================================== */}

        {/* Red diagonal */}
        <div
          className="pointer-events-none absolute left-0 top-0 h-72 w-[45%] bg-[#fa001a]/10"
          style={{
            clipPath: "polygon(0 0, 100% 0, 0 100%)",
          }}
        />

        {/* Cyan block */}
        <div
          className="pointer-events-none absolute bottom-0 right-0 h-72 w-[35%] bg-[#4cc9c8]/10"
          style={{
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
          }}
        />

        {/* Yellow accent */}
        <div className="pointer-events-none absolute right-[20%] top-20 h-2 w-32 bg-[#f1ef1c]/20" />

        {/* Red dots */}
        <div
          className="pointer-events-none absolute bottom-20 left-8 h-40 w-56 opacity-20"
          style={{
            backgroundImage: `
              radial-gradient(#fa001a 22%, transparent 23%),
              radial-gradient(#fa001a 22%, transparent 23%)
            `,
            backgroundSize: "8px 8px",
            backgroundPosition: "0 0, 4px 4px",
          }}
        />

        {/* Cyan dots */}
        <div
          className="pointer-events-none absolute right-8 top-10 h-44 w-44 opacity-20"
          style={{
            backgroundImage: `
              radial-gradient(#4cc9c8 22%, transparent 23%),
              radial-gradient(#4cc9c8 22%, transparent 23%)
            `,
            backgroundSize: "8px 8px",
            backgroundPosition: "0 0, 4px 4px",
          }}
        />

        {/* ==================================================== */}
        {/* SECTION CONTENT                                      */}
        {/* ==================================================== */}

        <div className="relative mx-auto max-w-7xl px-6">
          {/* ================================================== */}
          {/* SECTION HEADER                                    */}
          {/* ================================================== */}

          <div className="mb-12">
            <div className="mb-5 inline-flex items-center gap-2 bg-[#fa001a] px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-white">
              <Gamepad2 size={13} />
              Interactive Experience
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="font-black uppercase leading-[0.85] tracking-[-0.04em]">
                  <span className="block text-3xl text-[#4cc9c8] sm:text-4xl md:text-5xl">
                    Take The Wheel
                  </span>

                  <span className="block text-6xl text-white sm:text-7xl md:text-8xl lg:text-9xl">
                    Drift
                  </span>
                </h2>

                <div className="mt-7 flex items-center gap-2">
                  <div className="h-2 w-28 bg-[#fa001a]" />
                  <div className="h-2 w-8 bg-[#f1ef1c]" />
                  <div className="h-2 w-16 bg-[#4cc9c8]" />
                </div>
              </div>

              <div className="hidden border-l-4 border-[#4cc9c8] pl-5 lg:block">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500">
                  Simulation Mode
                </span>

                <span className="mt-1 block text-lg font-black uppercase text-white">
                  Drift-Boy Advance
                </span>

                <span className="mt-1 block font-mono text-xs text-[#fa001a]">
                  ONLINE // READY
                </span>
              </div>
            </div>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
              Step into the simulator, fire up the engine and put your drift
              skills to the test. Use keyboard controls on desktop or the
              virtual controller on mobile.
            </p>
          </div>

          {/* ================================================== */}
          {/* LAUNCH CARD                                        */}
          {/* ================================================== */}

          <div className="relative overflow-hidden border-2 border-white/10 bg-[#111118]">
            {/* Top color bar */}
            <div className="flex h-2">
              <div className="w-1/2 bg-[#fa001a]" />
              <div className="w-1/4 bg-[#f1ef1c]" />
              <div className="w-1/4 bg-[#4cc9c8]" />
            </div>

            {/* Decorative corner */}
            <div
              className="absolute right-0 top-2 h-32 w-32 bg-[#4cc9c8]/10"
              style={{
                clipPath: "polygon(100% 0, 100% 100%, 0 0)",
              }}
            />

            <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#fa001a] shadow-[0_0_10px_#fa001a]" />

                  <span className="font-mono text-[10px] font-black uppercase tracking-[0.25em] text-gray-400">
                    Simulator Ready
                  </span>
                </div>

                <h3 className="text-2xl font-black uppercase italic text-white sm:text-4xl">
                  Interactive 3D Drift Simulator
                </h3>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">
                  Launch the full-screen driving experience with touch controls,
                  engine sounds, wheel smoke, skid marks and a live drift score.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(true)}
                className="group relative inline-flex items-center justify-center gap-3 bg-[#fa001a] px-8 py-5 text-sm font-black uppercase tracking-[0.15em] text-white shadow-[8px_8px_0_#4cc9c8] transition-all duration-200 hover:-translate-y-1 hover:bg-[#ff1730] hover:shadow-[10px_10px_0_#4cc9c8] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                <Play size={18} className="fill-white" />
                Launch Simulator
                <Maximize2
                  size={15}
                  className="opacity-60 transition-opacity group-hover:opacity-100"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================== */}
      {/* FULL SCREEN ARCADE MODAL                              */}
      {/* ====================================================== */}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black/95 p-3 backdrop-blur-xl touch-none select-none sm:p-6">
          {/* ================================================== */}
          {/* CONSOLE FRAME                                     */}
          {/* ================================================== */}

          <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col gap-3 overflow-hidden border-2 border-[#fa001a]/50 bg-[#0d0d13] p-3 shadow-[0_0_100px_rgba(250,0,26,0.15)] sm:gap-4 sm:p-5">
            {/* ================================================= */}
            {/* TOP BAR                                           */}
            {/* ================================================= */}

            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-2 pb-3 pt-1">
              {/* Brand */}
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#fa001a] shadow-[0_0_10px_#fa001a]" />

                <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gray-300 sm:text-xs">
                  <Gamepad2 size={14} className="text-[#4cc9c8]" />
                  DRIFT-BOY
                </span>
              </div>

              {/* Score */}
              <div className="flex items-center gap-2 border border-[#fa001a]/30 bg-black px-3 py-1.5">
                <ShieldAlert size={14} className="text-[#fa001a]" />

                <span className="font-mono text-xs font-black text-[#fa001a] sm:text-sm">
                  {score.toLocaleString()} PTS
                </span>
              </div>

              {/* Close */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center border border-[#fa001a]/40 bg-[#fa001a]/10 text-[#fa001a] transition-all hover:bg-[#fa001a] hover:text-white active:scale-90"
                title="Exit Arcade"
              >
                <X size={18} />
              </button>
            </div>

            {/* ================================================= */}
            {/* GAME SCREEN                                       */}
            {/* ================================================= */}

            <div className="relative min-h-[280px] flex-1 overflow-hidden border-2 border-black bg-[#0a0a0f] shadow-inner">
              {/* Screen corner labels */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[8px] font-bold uppercase tracking-widest text-[#4cc9c8]/60">
                CAM_01
              </div>

              <div className="pointer-events-none absolute right-3 top-3 z-10 font-mono text-[8px] font-bold uppercase tracking-widest text-[#fa001a]/60">
                DRIFT MODE
              </div>

              <Canvas
                camera={{
                  position: [0, 2.5, 6],
                  fov: isMobile ? 52 : 45,
                }}
                gl={{
                  antialias: true,
                  powerPreference: "high-performance",
                }}
              >
                <color attach="background" args={["#0a0a0f"]} />

                <Suspense
                  fallback={
                    <Html
                      center
                      className="font-mono text-xs font-bold uppercase tracking-widest text-[#fa001a]"
                    >
                      WARMING ENGINES...
                    </Html>
                  }
                >
                  <ambientLight intensity={0.5} />

                  {/* Red key light */}
                  <directionalLight
                    position={[5, 8, 5]}
                    intensity={2.5}
                    color="#ff3333"
                  />

                  {/* Cyan fill light */}
                  <directionalLight
                    position={[-5, 5, -5]}
                    intensity={1.5}
                    color="#00d2ff"
                  />

                  {/* White front light */}
                  <pointLight
                    position={[0, 3, 0]}
                    intensity={3}
                    color="#ffffff"
                  />

                  <Environment preset="city" />

                  {/* ============================================ */}
                  {/* VEHICLE + EFFECTS                            */}
                  {/* ============================================ */}

                  <group scale={modelScale}>
                    <DriftCar
                      actionState={actionState}
                      onCollide={handleCollision}
                      carGroupRef={carRef}
                    />

                    <SmokeParticles carRef={carRef} actionState={actionState} />

                    <SkidMarks carRef={carRef} actionState={actionState} />
                  </group>

                  {/* Tire barriers */}
                  <TireBarrierRing count={10} radius={3.8} />

                  {/* ============================================ */}
                  {/* ARENA FLOOR                                  */}
                  {/* ============================================ */}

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

                  {/* Red track ring */}
                  <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, 0.001, 0]}
                  >
                    <ringGeometry args={[3.8, 3.85, 64]} />

                    <meshBasicMaterial
                      color="#fa001a"
                      transparent
                      opacity={0.5}
                    />
                  </mesh>

                  {/* Yellow inner ring */}
                  <mesh
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[0, 0.002, 0]}
                  >
                    <ringGeometry args={[2.9, 2.93, 64]} />

                    <meshBasicMaterial
                      color="#f1ef1c"
                      transparent
                      opacity={0.2}
                    />
                  </mesh>

                  {/* Floor shadow */}
                  <ContactShadows
                    position={[0, 0.002, 0]}
                    opacity={0.7}
                    scale={10}
                    blur={1.5}
                    far={4}
                    color="#fa001a"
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

            {/* ================================================= */}
            {/* DESKTOP CONTROL BAR                              */}
            {/* ================================================= */}

            <div className="hidden shrink-0 items-center justify-center gap-3 border border-white/10 bg-[#111118] p-3 md:flex">
              {/* Drive */}
              <button
                onMouseDown={() => handlePressStart("drive")}
                onMouseUp={() => handlePressEnd("drive")}
                onMouseLeave={() => handlePressEnd("drive")}
                className="flex items-center gap-2 bg-[#4cc9c8] px-5 py-3 text-xs font-black uppercase tracking-wider text-black transition-all hover:bg-[#67d9d8] active:scale-95"
              >
                <ArrowUp size={14} />
                Drive
              </button>

              {/* Left */}
              <button
                onMouseDown={() => handlePressStart("left")}
                onMouseUp={() => handlePressEnd("left")}
                onMouseLeave={() => handlePressEnd("left")}
                className="flex items-center gap-2 bg-[#fa001a] px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition-all hover:bg-[#ff1730] active:scale-95"
              >
                <RotateCcw size={14} />
                Left
              </button>

              {/* Burnout */}
              <button
                onMouseDown={() => handlePressStart("burnout")}
                onMouseUp={() => handlePressEnd("burnout")}
                onMouseLeave={() => handlePressEnd("burnout")}
                className="flex items-center gap-2 bg-[#f1ef1c] px-6 py-3 text-xs font-black uppercase tracking-wider text-black transition-all hover:bg-[#fff82c] active:scale-95"
              >
                <Flame size={14} />
                Burnout
              </button>

              {/* Right */}
              <button
                onMouseDown={() => handlePressStart("right")}
                onMouseUp={() => handlePressEnd("right")}
                onMouseLeave={() => handlePressEnd("right")}
                className="flex items-center gap-2 bg-[#fa001a] px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition-all hover:bg-[#ff1730] active:scale-95"
              >
                Right
                <RotateCw size={14} />
              </button>

              {/* Reverse */}
              <button
                onMouseDown={() => handlePressStart("reverse")}
                onMouseUp={() => handlePressEnd("reverse")}
                onMouseLeave={() => handlePressEnd("reverse")}
                className="flex items-center gap-2 bg-[#22222d] px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition-all hover:bg-[#30303d] active:scale-95"
              >
                <ArrowDown size={14} />
                Reverse
              </button>
            </div>

            {/* ================================================= */}
            {/* MOBILE CONTROLS                                  */}
            {/* ================================================= */}

            <div className="flex shrink-0 items-center justify-between px-1 pt-1 md:hidden">
              {/* D-PAD */}
              <div className="relative flex h-32 w-32 items-center justify-center border border-white/10 bg-[#0a0a10] p-2 shadow-inner">
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-black/80 bg-[#141420]">
                  {/* Up */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("drive");
                    }}
                    onTouchEnd={() => handlePressEnd("drive")}
                    className="absolute top-0 flex h-9 w-8 items-center justify-center rounded-t-md border-x border-t border-white/10 bg-[#242436] text-gray-400 active:bg-[#4cc9c8] active:text-black"
                  >
                    <ArrowUp size={14} />
                  </button>

                  {/* Down */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("reverse");
                    }}
                    onTouchEnd={() => handlePressEnd("reverse")}
                    className="absolute bottom-0 flex h-9 w-8 items-center justify-center rounded-b-md border-x border-b border-white/10 bg-[#242436] text-gray-400 active:bg-[#555568] active:text-white"
                  >
                    <ArrowDown size={14} />
                  </button>

                  {/* Left */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("left");
                    }}
                    onTouchEnd={() => handlePressEnd("left")}
                    className="absolute left-0 flex h-8 w-9 items-center justify-center rounded-l-md border-y border-l border-white/10 bg-[#242436] text-gray-400 active:bg-[#fa001a] active:text-white"
                  >
                    <ArrowLeft size={14} />
                  </button>

                  {/* Right */}
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("right");
                    }}
                    onTouchEnd={() => handlePressEnd("right")}
                    className="absolute right-0 flex h-8 w-9 items-center justify-center rounded-r-md border-y border-r border-white/10 bg-[#242436] text-gray-400 active:bg-[#fa001a] active:text-white"
                  >
                    <ArrowRight size={14} />
                  </button>

                  {/* Center */}
                  <div className="z-10 h-4 w-4 rounded-full border border-black/60 bg-[#0a0a10] shadow-md" />
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex -rotate-6 transform items-center gap-3 border border-white/10 bg-[#0a0a10] p-3">
                {/* Reverse */}
                <div className="flex flex-col items-center gap-1">
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("reverse");
                    }}
                    onTouchEnd={() => handlePressEnd("reverse")}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#30303d] text-xs font-black text-white shadow-lg active:scale-90"
                  >
                    B
                  </button>

                  <span className="font-mono text-[7px] font-bold uppercase tracking-widest text-gray-400">
                    REV
                  </span>
                </div>

                {/* Burnout */}
                <div className="-mt-3 flex flex-col items-center gap-1">
                  <button
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handlePressStart("burnout");
                    }}
                    onTouchEnd={() => handlePressEnd("burnout")}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-[#f1ef1c]/40 bg-[#f1ef1c] text-xs font-black text-black shadow-lg active:scale-90"
                  >
                    A
                  </button>

                  <span className="font-mono text-[7px] font-bold uppercase tracking-widest text-[#f1ef1c]">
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
