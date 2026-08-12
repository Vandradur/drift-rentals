"use client";

import { useState } from "react";
import { MessageSquare, Gauge, Wrench, Zap } from "lucide-react";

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

const WHATSAPP_NUMBER = "971501013303";

export default function CarSelectionGallery() {
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  const createWhatsAppLink = (car: Car) => {
    const text = `Hello! I would like to book a drift track session at Emirates Motorplex.

🚗 Vehicle: ${car.name}
⚡ Power: ${car.hp}
🏷️ Rental Price: ${car.price}
🏁 Entry Fee: ${car.entry_fee}
💰 Total: ${car.total}

Please confirm availability for upcoming dates.`;

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section
      id="fleet"
      className="relative overflow-hidden bg-[#0a0a0f] px-6 py-24"
    >
      {/* ====================================================== */}
      {/* BACKGROUND GRAPHICS                                    */}
      {/* ====================================================== */}

      {/* Cyan block */}
      <div className="pointer-events-none absolute right-0 top-0 h-64 w-40 bg-[#4cc9c8] opacity-10" />

      {/* Red diagonal */}
      <div
        className="pointer-events-none absolute left-0 top-0 h-48 w-72 bg-[#fa001a] opacity-10"
        style={{
          clipPath: "polygon(0 0, 100% 0, 0 100%)",
        }}
      />

      {/* Yellow diagonal */}
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-56 w-72 bg-[#f1ef1c] opacity-10"
        style={{
          clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
        }}
      />

      {/* Halftone dots */}
      <div
        className="pointer-events-none absolute right-10 top-10 h-40 w-40 opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(#4cc9c8 22%, transparent 23%),
            radial-gradient(#4cc9c8 22%, transparent 23%)
          `,
          backgroundSize: "8px 8px",
          backgroundPosition: "0 0, 4px 4px",
        }}
      />

      <div
        className="pointer-events-none absolute bottom-10 left-10 h-36 w-52 opacity-15"
        style={{
          backgroundImage: `
            radial-gradient(#fa001a 22%, transparent 23%),
            radial-gradient(#fa001a 22%, transparent 23%)
          `,
          backgroundSize: "8px 8px",
          backgroundPosition: "0 0, 4px 4px",
        }}
      />

      {/* ====================================================== */}
      {/* SECTION HEADER                                         */}
      {/* ====================================================== */}

      <div className="relative mx-auto mb-14 max-w-7xl">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            {/* Small label */}
            <div className="mb-5 inline-flex items-center gap-2 bg-[#fa001a] px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-white">
              <Zap size={12} />
              Available Fleet
            </div>

            {/* Large heading */}
            <h2 className="font-black uppercase leading-[0.85] tracking-[-0.04em]">
              <span className="block text-3xl text-[#4cc9c8] sm:text-4xl md:text-5xl">
                Choose Your
              </span>

              <span className="block text-6xl text-white sm:text-7xl md:text-8xl lg:text-9xl">
                Drift Car
              </span>
            </h2>

            {/* Accent */}
            <div className="mt-7 flex items-center gap-3">
              <div className="h-2 w-28 bg-[#fa001a]" />
              <div className="h-2 w-8 bg-[#f1ef1c]" />
              <div className="h-2 w-16 bg-[#4cc9c8]" />
            </div>

            <p className="mt-6 max-w-2xl font-mono text-xs uppercase leading-6 tracking-wider text-gray-400 sm:text-sm">
              Select a vehicle to inspect the specifications and instantly
              reserve your drift session via WhatsApp.
            </p>
          </div>

          {/* Track label */}
          <div className="hidden border-l-4 border-[#4cc9c8] pl-5 md:block">
            <span className="block text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">
              Drift Location
            </span>

            <span className="mt-1 block text-lg font-black uppercase text-white">
              Emirates Motorplex
            </span>

            <span className="mt-1 block font-mono text-xs text-[#fa001a]">
              UAE // TRACK READY
            </span>
          </div>
        </div>
      </div>

      {/* ====================================================== */}
      {/* FLEET GRID                                             */}
      {/* ====================================================== */}

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3">
        {RENTAL_CARS.map((car, index) => {
          const isSelected = selectedCar?.id === car.id;

          return (
            <article
              key={car.id}
              onClick={() => setSelectedCar(car)}
              className={`
                group relative cursor-pointer overflow-hidden
                bg-[#111118]
                transition-all duration-300
                ${
                  isSelected
                    ? "-translate-y-2 shadow-[0_20px_50px_rgba(250,0,26,0.22)]"
                    : "hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                }
              `}
            >
              {/* ================================================= */}
              {/* CARD COLOR ACCENTS                               */}
              {/* ================================================= */}

              <div
                className={`
                  absolute left-0 top-0 z-20 h-2 w-full
                  ${
                    index === 0
                      ? "bg-[#fa001a]"
                      : index === 1
                        ? "bg-[#4cc9c8]"
                        : "bg-[#f1ef1c]"
                  }
                `}
              />

              {/* Corner geometric shape */}
              <div
                className={`
                  absolute right-0 top-0 z-10 h-20 w-20
                  ${
                    index === 0
                      ? "bg-[#fa001a]"
                      : index === 1
                        ? "bg-[#4cc9c8]"
                        : "bg-[#f1ef1c]"
                  }
                `}
                style={{
                  clipPath: "polygon(100% 0, 100% 100%, 0 0)",
                }}
              />

              {/* ================================================= */}
              {/* CARD CONTENT                                     */}
              {/* ================================================= */}

              <div className="relative p-6 pt-8">
                {/* Tag + horsepower */}
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className={`
                      border px-3 py-1.5
                      text-[9px] font-black tracking-[0.2em]
                      ${
                        index === 0
                          ? "border-[#fa001a]/50 bg-[#fa001a]/10 text-[#fa001a]"
                          : index === 1
                            ? "border-[#4cc9c8]/50 bg-[#4cc9c8]/10 text-[#4cc9c8]"
                            : "border-[#f1ef1c]/50 bg-[#f1ef1c]/10 text-[#f1ef1c]"
                      }
                    `}
                  >
                    {car.tag}
                  </span>

                  <span className="flex items-center gap-1.5 font-mono text-xs font-black text-white">
                    <Gauge
                      size={14}
                      className={
                        index === 0
                          ? "text-[#fa001a]"
                          : index === 1
                            ? "text-[#4cc9c8]"
                            : "text-[#f1ef1c]"
                      }
                    />
                    {car.hp}
                  </span>
                </div>

                {/* ================================================= */}
                {/* CAR IMAGE                                        */}
                {/* ================================================= */}

                <div className="relative mb-6 h-52 overflow-hidden bg-[#09090d]">
                  <img
                    src={car.image}
                    alt={`${car.name} drift car rental`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />

                  {/* Image darkening */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111118] via-transparent to-black/20" />

                  {/* Image color line */}
                  <div
                    className={`
                      absolute bottom-0 left-0 h-1 w-24
                      ${
                        index === 0
                          ? "bg-[#fa001a]"
                          : index === 1
                            ? "bg-[#4cc9c8]"
                            : "bg-[#f1ef1c]"
                      }
                    `}
                  />

                  {/* Number */}
                  <span className="absolute bottom-3 right-4 font-black text-5xl italic text-white/10">
                    0{index + 1}
                  </span>
                </div>

                {/* ================================================= */}
                {/* CAR TITLE                                        */}
                {/* ================================================= */}

                <h3
                  className={`
                    text-2xl font-black uppercase italic leading-none
                    transition-colors duration-300
                    ${
                      index === 0
                        ? "group-hover:text-[#fa001a]"
                        : index === 1
                          ? "group-hover:text-[#4cc9c8]"
                          : "group-hover:text-[#f1ef1c]"
                    }
                  `}
                >
                  {car.name}
                </h3>

                {/* Specs */}
                <div className="mt-4 flex items-start gap-2 border-l-2 border-white/10 pl-3">
                  <Wrench
                    size={15}
                    className={`
                      mt-0.5 shrink-0
                      ${
                        index === 0
                          ? "text-[#fa001a]"
                          : index === 1
                            ? "text-[#4cc9c8]"
                            : "text-[#f1ef1c]"
                      }
                    `}
                  />

                  <p className="text-xs leading-5 text-gray-400">{car.specs}</p>
                </div>

                {/* ================================================= */}
                {/* PRICING                                          */}
                {/* ================================================= */}

                <div className="mt-7 border-t border-white/10 pt-5">
                  <div className="space-y-2 font-mono text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>RENTAL</span>
                      <span className="font-bold text-white">{car.price}</span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>ENTRY FEE</span>
                      <span className="font-bold text-white">
                        {car.entry_fee}
                      </span>
                    </div>

                    <div className="mt-3 flex items-end justify-between border-t border-white/10 pt-3">
                      <span className="text-[10px] font-black tracking-widest text-gray-400">
                        TOTAL SESSION
                      </span>

                      <span
                        className={`
                          text-xl font-black
                          ${
                            index === 0
                              ? "text-[#fa001a]"
                              : index === 1
                                ? "text-[#4cc9c8]"
                                : "text-[#f1ef1c]"
                          }
                        `}
                      >
                        {car.total}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ================================================= */}
                {/* WHATSAPP BUTTON                                  */}
                {/* ================================================= */}

                <a
                  href={createWhatsAppLink(car)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`
                    mt-6 flex w-full items-center justify-center
                    gap-2 py-4
                    text-xs font-black uppercase tracking-[0.15em]
                    transition-all duration-200
                    ${
                      index === 0
                        ? "bg-[#fa001a] text-white hover:bg-[#ff1932]"
                        : index === 1
                          ? "bg-[#4cc9c8] text-black hover:bg-[#67d9d8]"
                          : "bg-[#f1ef1c] text-black hover:bg-[#fff82c]"
                    }
                    active:scale-[0.98]
                  `}
                >
                  <MessageSquare size={16} />
                  Book via WhatsApp
                </a>
              </div>

              {/* ================================================= */}
              {/* DOT PATTERN ON CARD                               */}
              {/* ================================================= */}

              <div
                className={`
                  pointer-events-none absolute bottom-0 right-0
                  h-20 w-24 opacity-10
                  ${
                    index === 0
                      ? "text-[#fa001a]"
                      : index === 1
                        ? "text-[#4cc9c8]"
                        : "text-[#f1ef1c]"
                  }
                `}
                style={{
                  backgroundImage: `
                    radial-gradient(currentColor 20%, transparent 21%),
                    radial-gradient(currentColor 20%, transparent 21%)
                  `,
                  backgroundSize: "6px 6px",
                  backgroundPosition: "0 0, 3px 3px",
                }}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}
