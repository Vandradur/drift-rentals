"use client";

import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  ContactShadows,
  OrbitControls,
  Html,
} from "@react-three/drei";
import { DriftCar, ActionState } from "./DriftCar";
import { TireBarrierRing } from "./TireBarrierRing";
import { RotateCcw, Flame, RotateCw, ArrowUp, ArrowDown } from "lucide-react";
import { soundManager } from "@/lib/audio";

export default function DriftHeaderCanvas() {
  const [actionState, setActionState] = useState<ActionState>("idle");

  const handleLeftStart = () => {
    setActionState("left");
    soundManager.playSkid();
  };

  const handleRightStart = () => {
    setActionState("right");
    soundManager.playSkid();
  };

  const handleBurnoutStart = () => {
    setActionState("burnout");
    soundManager.playRev();
  };

  const handleForwardStart = () => {
    setActionState("forward");
    soundManager.playRev();
  };

  const handleBackwardStart = () => {
    setActionState("backward");
    soundManager.playRev();
  };

  const handleActionEnd = () => {
    setActionState("idle");
  };

  return (
    <div className="relative w-full h-[85vh] bg-[#0a0a0f] overflow-hidden border-b border-red-900/30">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 2.5, 6], fov: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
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

          {/* Environment Lighting */}
          <Environment preset="city" />

          {/* Low-poly / Custom Drift Car */}
          <DriftCar actionState={actionState} />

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

      {/* Arcade Drift Control Interface */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-red-500/30 shadow-2xl flex-wrap justify-center">
        {/* Drive Forward */}
        <button
          onMouseDown={handleForwardStart}
          onMouseUp={handleActionEnd}
          onTouchStart={handleForwardStart}
          onTouchEnd={handleActionEnd}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-emerald-900/40"
        >
          <ArrowUp size={16} /> Drive
        </button>

        {/* Slide Left */}
        <button
          onMouseDown={handleLeftStart}
          onMouseUp={handleActionEnd}
          onTouchStart={handleLeftStart}
          onTouchEnd={handleActionEnd}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-red-900/40"
        >
          <RotateCcw size={16} /> Slide Left
        </button>

        {/* Burnout */}
        <button
          onMouseDown={handleBurnoutStart}
          onMouseUp={handleActionEnd}
          onTouchStart={handleBurnoutStart}
          onTouchEnd={handleActionEnd}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-orange-900/40"
        >
          <Flame size={16} /> Burnout
        </button>

        {/* Slide Right */}
        <button
          onMouseDown={handleRightStart}
          onMouseUp={handleActionEnd}
          onTouchStart={handleRightStart}
          onTouchEnd={handleActionEnd}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-red-900/40"
        >
          Slide Right <RotateCw size={16} />
        </button>

        {/* Reverse */}
        <button
          onMouseDown={handleBackwardStart}
          onMouseUp={handleActionEnd}
          onTouchStart={handleBackwardStart}
          onTouchEnd={handleActionEnd}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-slate-600 to-gray-700 hover:from-slate-500 hover:to-gray-600 text-white font-black text-xs uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-slate-900/40"
        >
          <ArrowDown size={16} /> Reverse
        </button>
      </div>
    </div>
  );
}
