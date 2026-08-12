import type { Metadata } from "next";
import CarSelectionGallery from "@/components/Header3D/CarSelectionGallery";
import DriftHeaderCanvas from "@/components/Header3D/DriftHeaderCanvas";
import Syn4Logo from "@/components/Header3D/Syn4";

export const metadata: Metadata = {
  title: "Drift Car Rental Dubai | Professional Drift Cars UAE",
  description:
    "Rent professional drift cars in Dubai and across the UAE. Choose from Nissan 350Z, BMW E46, Toyota GT86 and more. Book your drift car today for track days, filming, and private driving experiences.",
  keywords: [
    "drift car rental Dubai",
    "drift rental UAE",
    "rent drift car",
    "Nissan 350Z rental",
    "BMW E46 rental",
    "Toyota GT86 rental",
    "Dubai drift experience",
    "UAE drift cars",
  ],
  alternates: {
    canonical: "https://yourdomain.com",
  },
  openGraph: {
    title: "Drift Car Rental Dubai | Professional Drift Cars UAE",
    description:
      "Experience professional drift car rentals in Dubai and across the UAE.",
    url: "https://yourdomain.com",
    siteName: "Your Company",
    locale: "en_AE",
    type: "website",
    images: [
      {
        url: "/cars/land-cruiser.jpg",
        width: 1200,
        height: 630,
        alt: "Professional Drift Car Rental Dubai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Drift Car Rental Dubai",
    description: "Rent professional drift cars in Dubai and across the UAE.",
    images: ["/cars/land-cruiser.jpg"],
  },
};

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: "Your Company",
    url: "https://yourdomain.com",
    image: "/cars/land-cruiser.jpg",
    telephone: "+971-XX-XXX-XXXX",
    areaServed: "United Arab Emirates",
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
  };

  const whatsappMessage =
    "Hello! I would like to book a drift car session. Please send me the available cars and booking details.";

  const whatsappLink = `https://wa.me/971501013303?text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

      <main className="min-h-screen scroll-smooth bg-[#0a0a0f] text-white">
        {/* ====================================================== */}
        {/* HERO                                                    */}
        {/* ====================================================== */}

        <section className="relative min-h-[650px] overflow-hidden bg-[#0a0a0f]">
          {/* Cyan Background Block */}
          <div className="absolute right-0 top-0 h-full w-[30%] bg-[#4cc9c8]" />

          {/* Yellow Background Block */}
          <div className="absolute left-0 top-0 h-full w-[42%] bg-[#f1ef1c]" />

          {/* Large Red Diagonal */}
          <div
            className="absolute left-0 top-0 h-[88%] w-[82%] bg-[#fa001a]"
            style={{
              clipPath: "polygon(0 0, 100% 0, 0 100%)",
            }}
          />

          {/* ================================================== */}
          {/* HALFTONE DOT PATTERN - RED                         */}
          {/* ================================================== */}

          <div
            className="absolute bottom-8 left-8 h-44 w-64 opacity-30"
            style={{
              backgroundImage: `
                radial-gradient(#fa001a 22%, transparent 23%),
                radial-gradient(#fa001a 22%, transparent 23%)
              `,
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0, 4px 4px",
            }}
          />

          {/* ================================================== */}
          {/* HALFTONE DOT PATTERN - CYAN                        */}
          {/* ================================================== */}

          <div
            className="absolute right-12 top-16 h-48 w-48 opacity-30"
            style={{
              backgroundImage: `
                radial-gradient(#4cc9c8 22%, transparent 23%),
                radial-gradient(#4cc9c8 22%, transparent 23%)
              `,
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0, 4px 4px",
            }}
          />

          {/* ================================================== */}
          {/* YELLOW DOT PATTERN                                 */}
          {/* ================================================== */}

          <div
            className="absolute bottom-24 right-[25%] h-32 w-48 opacity-20"
            style={{
              backgroundImage: `
                radial-gradient(#f1ef1c 22%, transparent 23%),
                radial-gradient(#f1ef1c 22%, transparent 23%)
              `,
              backgroundSize: "7px 7px",
              backgroundPosition: "0 0, 3.5px 3.5px",
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/45" />

          {/* ================================================== */}
          {/* HERO CONTENT                                        */}
          {/* ================================================== */}

          <div className="relative mx-auto flex min-h-[650px] max-w-7xl items-center px-6 py-28">
            <div className="max-w-6xl">
              {/* Location Label */}
              <div className="mb-6 inline-flex bg-[#fa001a] px-4 py-2 text-xs font-black uppercase tracking-[0.3em] text-white shadow-lg">
                Dubai • UAE
              </div>

              {/* ================================================== */}
              {/* MAIN HERO TITLE                                    */}
              {/* ================================================== */}

              <h1 className="font-black uppercase leading-[0.8] tracking-[-0.045em] text-white">
                {/* Small Supporting Word */}
                <span className="block text-3xl sm:text-5xl md:text-6xl lg:text-7xl">
                  Professional
                </span>

                {/* HUGE DRIFT */}
                <span className="relative block text-[clamp(5rem,15vw,12rem)]">
                  Drift
                </span>

                {/* HUGE CAR */}
                <span className="relative block text-[clamp(5rem,15vw,12rem)] text-[#fa001a]">
                  Car
                </span>

                {/* Supporting Text */}
                <span className="mt-3 block text-4xl sm:text-6xl md:text-7xl lg:text-8xl">
                  Rental Dubai
                </span>
              </h1>

              {/* Cyan Accent Line */}
              <div className="mt-10 h-2 w-40 bg-[#4cc9c8]" />

              {/* Description */}
              <p className="mt-8 max-w-2xl text-base leading-7 text-gray-200 sm:text-lg sm:leading-8">
                Rent professionally prepared drift cars for track days, filming,
                private events and unforgettable driving experiences throughout
                Dubai and the UAE.
              </p>

              {/* ================================================== */}
              {/* CTA BUTTONS                                        */}
              {/* ================================================== */}

              <div className="mt-10 flex flex-wrap gap-4">
                {/* View Fleet */}
                <a
                  href="#fleet"
                  className="bg-[#fa001a] px-8 py-4 font-black uppercase tracking-wider text-white shadow-lg transition duration-200 hover:scale-105 hover:bg-[#ff1730]"
                >
                  View Fleet
                </a>

                {/* WhatsApp */}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-2 border-[#4cc9c8] px-8 py-4 font-black uppercase tracking-wider text-[#4cc9c8] transition duration-200 hover:bg-[#4cc9c8] hover:text-black"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* ================================================== */}
          {/* SMALL RACING GRAPHIC                               */}
          {/* ================================================== */}

          <div className="absolute bottom-0 right-0 hidden h-20 w-[45%] md:block">
            <div className="absolute bottom-0 right-0 h-full w-full bg-[#4cc9c8]" />

            <div
              className="absolute left-0 top-0 h-full w-40 bg-[#fa001a]"
              style={{
                clipPath: "polygon(35% 0, 100% 0, 65% 100%, 0 100%)",
              }}
            />
          </div>
        </section>

        {/* ====================================================== */}
        {/* FLEET                                                   */}
        {/* ====================================================== */}

        <CarSelectionGallery />

        {/* ====================================================== */}
        {/* ABOUT                                                   */}
        {/* ====================================================== */}

        <section className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="mb-5 text-3xl font-bold">
                Professional Drift Cars
              </h2>

              <p className="mb-4 leading-8 text-gray-300">
                Our fleet includes some of the most popular drift platforms,
                professionally maintained and prepared for maximum reliability
                and performance. Whether you're a beginner or an experienced
                drifter, we have a vehicle to suit your needs.
              </p>

              <p className="leading-8 text-gray-300">
                Every car is inspected and maintained to provide a safe,
                enjoyable driving experience on approved drift tracks and
                motorsport venues.
              </p>
            </div>

            <div>
              <h2 className="mb-5 text-3xl font-bold">Why Choose Our Fleet?</h2>

              <ul className="space-y-4 text-gray-300">
                <li>✓ Professionally maintained drift cars</li>
                <li>✓ Performance-focused vehicle selection</li>
                <li>✓ Flexible rental packages</li>
                <li>✓ WhatsApp booking support</li>
                <li>✓ Serving customers across the UAE</li>
                <li>✓ Perfect for track days and events</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ====================================================== */}
        {/* FAQ                                                     */}
        {/* ====================================================== */}

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <h2 className="mb-10 text-center text-3xl font-bold">
            Frequently Asked Questions
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold">
                Can tourists rent a drift car?
              </h3>

              <p className="mt-2 text-gray-300">
                Yes, subject to our rental requirements. Contact us for details
                about eligibility and booking.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold">
                Where can the drift cars be driven?
              </h3>

              <p className="mt-2 text-gray-300">
                Our drift cars are intended for approved tracks, motorsport
                venues, and authorized drift events.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold">
                Which cars are available?
              </h3>

              <p className="mt-2 text-gray-300">
                Depending on availability, our fleet includes popular drift cars
                such as the Nissan 350Z, BMW E46, Toyota GT86, and other
                performance vehicles.
              </p>
            </div>
          </div>
        </section>

        {/* ====================================================== */}
        {/* INTERACTIVE 3D EXPERIENCE                              */}
        {/* ====================================================== */}

        <DriftHeaderCanvas />
        <div className="mt-12 border-t border-gray-800 pt-6 text-center text-gray-500 text-xs">
          {" "}
          <a
            href="https://www.syntact3.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center hover:text-pink-300 transition"
          >
            <Syn4Logo className="h-3 w-auto" />
          </a>
        </div>
        <div className="pt-6 text-center text-gray-500 text-xs"></div>
      </main>
    </>
  );
}
