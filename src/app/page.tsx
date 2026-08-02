"use client";

import dynamic from "next/dynamic";

// Dynamically import Canvas with SSR disabled to prevent hydration mismatches
const DriftHeaderCanvas = dynamic(
  () => import("@/components/Header3D/DriftHeaderCanvas"),
  { ssr: false },
);

export default function Home() {
  const rentalCars = [
    {
      name: "Nissan Silvia S15 Spec-R",
      hp: "450 HP",
      price: "AED290/hr",
      tag: "PRO DRIFT",
    },
    {
      name: "Toyota Supra JZA80 Twin Turbo",
      hp: "620 HP",
      price: "AED350/hr",
      tag: "BEAST",
    },
    {
      name: "Mazda RX-7 FD3S Rotary",
      hp: "400 HP",
      price: "AEDls310/hr",
      tag: "LIGHTWEIGHT",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* 3D Header Section */}
      <DriftHeaderCanvas />

      {/* Fleet Showcase Grid */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-black italic tracking-wider text-red-500 uppercase">
              Real Drift Fleet
            </h2>
            <p className="text-xs font-mono text-gray-400 mt-1">
              SELECT A VEHICLE TO BOOK ON TRACK
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {rentalCars.map((car, index) => (
            <div
              key={index}
              className="group relative bg-[#12121a] border border-white/10 hover:border-red-500/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2"
            >
              <span className="text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-md">
                {car.tag}
              </span>
              <h3 className="text-xl font-black italic mt-4 text-white group-hover:text-red-400 transition-colors">
                {car.name}
              </h3>
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/5">
                <span className="font-mono text-xs text-gray-400">
                  {car.hp}
                </span>
                <span className="text-lg font-black text-amber-400">
                  {car.price}
                </span>
              </div>
              <button className="w-full mt-6 py-3 rounded-xl bg-white/5 hover:bg-red-600 text-xs font-bold uppercase tracking-widest text-white transition-all">
                Reserve Track Session
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
