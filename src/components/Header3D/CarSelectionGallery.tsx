"use client";

import { useState } from "react";
import { MessageSquare, Gauge, Wrench, ShieldAlert } from "lucide-react";

export interface Car {
  id: string;
  name: string;
  specs: string;
  hp: string;
  price: string;
  tag: string;
  entry_fee: string;
  total: string;
  image: string;
}

const RENTAL_CARS: Car[] = [
  {
    id: "nissan-datsun",
    name: "Nissan Datsun Pro Drift",
    specs: "Headers, Filter, Clutch, Tuning Computer",
    hp: "450 HP",
    price: "AED 600",
    tag: "PRO DRIFT",
    entry_fee: "AED 200",
    total: "AED 800",
    image: "/cars/nissan-datsun.jpg",
  },
  {
    id: "land-cruiser",
    name: "Land Cruiser Station V8",
    specs: "Headers, High-Flow Filter, Race Clutch, ECU Mod",
    hp: "620 HP",
    price: "AED 700",
    tag: "BEAST",
    entry_fee: "AED 200",
    total: "AED 900",
    image: "/cars/land-cruiser.jpg",
  },
  {
    id: "mazda-rx7",
    name: "Mazda RX-7 FD3S Rotary",
    specs: "Twin-Sequential Turbo, Rotary Tune, Light Flywheel",
    hp: "400 HP",
    price: "AED 600",
    tag: "LIGHTWEIGHT",
    entry_fee: "AED 200",
    total: "AED 800",
    image: "/cars/rx7.jpg",
  },
];

// Replace with your studio/track WhatsApp phone number (with country code, no + or spaces)
const WHATSAPP_NUMBER = "971501013303";

export default function CarSelectionGallery() {
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  const createWhatsAppLink = (car: Car) => {
    const text = `Hello! I would like to book a drift track session at Emirates Motorplex.\n\n🚗 Vehicle: ${car.name}\n⚡ Power: ${car.hp}\n🏷️ Rental Price: ${car.price}\n🏁 Entry Fee: ${car.entry_fee}\n💰 Total: ${car.total}\n\nPlease confirm availability for upcoming dates.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-12">
        <div>
          <h2 className="text-3xl font-black italic tracking-wider text-red-500 uppercase">
            Real Drift Fleet — Emirates Motorplex
          </h2>
          <p className="text-xs font-mono text-gray-400 mt-1 uppercase tracking-widest">
            Select a vehicle to inspect & instantly reserve via WhatsApp
          </p>
        </div>
      </div>

      {/* Fleet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {RENTAL_CARS.map((car) => {
          const isSelected = selectedCar?.id === car.id;

          return (
            <div
              key={car.id}
              onClick={() => setSelectedCar(car)}
              className={`group relative bg-[#12121a] border rounded-2xl p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? "border-red-500 bg-[#161622] shadow-[0_0_25px_rgba(239,68,68,0.25)] -translate-y-2"
                  : "border-white/10 hover:border-red-500/50 hover:-translate-y-1"
              }`}
            >
              <div>
                {/* Header Tag & Specs */}
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-md">
                    {car.tag}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-xs text-emerald-400 font-bold">
                    <Gauge size={14} /> {car.hp}
                  </span>
                </div>

                {/* Car Preview Image Container */}
                <div className="w-full h-44 rounded-xl overflow-hidden bg-[#0d0d14] border border-white/5 relative mb-4 group-hover:border-red-500/30 transition-colors">
                  <img
                    src={car.image}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      // Fallback placeholder gradient if image hasn't loaded
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12121a] via-transparent to-transparent opacity-80" />
                </div>

                {/* Title & Specs */}
                <h3 className="text-xl font-black italic text-white group-hover:text-red-400 transition-colors">
                  {car.name}
                </h3>
                <p className="text-xs text-gray-400 mt-2 flex items-start gap-1.5 leading-relaxed">
                  <Wrench size={14} className="shrink-0 text-red-500 mt-0.5" />
                  {car.specs}
                </p>
              </div>

              {/* Pricing breakdown & Direct Booking */}
              <div className="mt-8 pt-4 border-t border-white/5 space-y-4">
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-gray-400">
                    <span>Track Rental:</span>
                    <span className="text-white font-bold">{car.price}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Entry Fee:</span>
                    <span className="text-white font-bold">
                      {car.entry_fee}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-amber-400 pt-1 border-t border-white/5">
                    <span>Total Session:</span>
                    <span>{car.total}</span>
                  </div>
                </div>

                {/* WhatsApp Instant Booking Button */}
                <a
                  href={createWhatsAppLink(car)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()} // Prevent parent card click
                  className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-lg hover:shadow-emerald-900/40 active:scale-95"
                >
                  <MessageSquare size={16} /> Book via WhatsApp
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
