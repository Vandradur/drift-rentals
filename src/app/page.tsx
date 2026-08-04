"use client";

import CarSelectionGallery from "@/components/Header3D/CarSelectionGallery";
import dynamic from "next/dynamic";

// Dynamically import 3D Canvas with SSR disabled to prevent hydration mismatches
const DriftHeaderCanvas = dynamic(
  () => import("@/components/Header3D/DriftHeaderCanvas"),
  { ssr: false },
);

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* 3D Header Section */}
      <DriftHeaderCanvas />

      {/* Fleet Showcase Grid & WhatsApp Booking Component */}
      <CarSelectionGallery />
    </main>
  );
}
