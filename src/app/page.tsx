import type { Metadata } from "next";
import CarSelectionGallery from "@/components/Header3D/CarSelectionGallery";
import DriftHeaderCanvas from "@/components/Header3D/DriftHeaderCanvas";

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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />

      <main className="min-h-screen bg-black text-[#339966]">
        {/* Hero */}
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0a0a0f]">
          {/* Cyan Block */}
          <div className="absolute right-0 top-0 h-full w-[28%] bg-[#4cc9c8]" />

          {/* Yellow Block */}
          <div className="absolute left-0 top-0 h-full w-[42%] bg-[#f1ef1c]" />

          {/* Red Diagonal */}
          <div
            className="absolute left-0 top-0 h-[85%] w-[80%] bg-[#fa001a]"
            style={{
              clipPath: "polygon(0 0,100% 0,0 100%)",
            }}
          />

          {/* Pink Dots */}
          <div
            className="absolute left-10 bottom-10 h-36 w-52 opacity-30"
            style={{
              backgroundImage: `
      radial-gradient(#fa001a 22%, transparent 23%),
      radial-gradient(#fa001a 22%, transparent 23%)
    `,
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0,4px 4px",
            }}
          />

          {/* Cyan Dots */}
          <div
            className="absolute right-24 top-16 h-40 w-40 opacity-20"
            style={{
              backgroundImage: `
      radial-gradient(#4cc9c8 22%, transparent 23%),
      radial-gradient(#4cc9c8 22%, transparent 23%)
    `,
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0,4px 4px",
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/45" />

          {/* Content */}
          <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center px-6 py-28">
            <div className="max-w-3xl">
              <div className="mb-6 inline-block bg-[#fa001a] px-4 py-2 text-sm font-black uppercase tracking-[0.3em] text-white">
                Dubai • UAE
              </div>

              <h1 className="text-5xl font-black uppercase leading-none tracking-tight text-white md:text-7xl">
                Professional
                <br />
                Drift Car
                <br />
                Rental
              </h1>

              <div className="mt-6 h-1 w-32 bg-[#4cc9c8]" />

              <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-200">
                Rent professionally prepared drift cars for track days, filming,
                private events and unforgettable driving experiences throughout
                Dubai and the UAE.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <button className="bg-[#fa001a] px-8 py-4 font-black uppercase tracking-wider text-white transition hover:scale-105">
                  View Fleet
                </button>

                <button className="border-2 border-[#4cc9c8] px-8 py-4 font-black uppercase tracking-wider text-[#4cc9c8] transition hover:bg-[#4cc9c8] hover:text-black">
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Fleet */}
        <CarSelectionGallery />

        {/* About */}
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

        {/* FAQ */}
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

        {/* Interactive 3D Experience */}
        <DriftHeaderCanvas />
      </main>
    </>
  );
}
