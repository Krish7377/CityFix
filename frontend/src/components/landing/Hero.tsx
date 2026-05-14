"use client";

import { useAuthModal } from "@/context/AuthModalContext";

export default function Hero() {
  const { open } = useAuthModal();

  return (
    <section className="relative overflow-hidden bg-background">
      {/* Abstract Background Shapes */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
      <div className="absolute top-40 -right-32 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-6 py-24 text-center">
        <span className="inline-block bg-primary-100 text-primary-700 text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          🌿 Building Cleaner Cities Together
        </span>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6 text-primary-700">
          Report Waste
          <br />
          <span className="text-secondary-500">Earn Rewards</span>
        </h1>

        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          CityFix empowers citizens to report waste issues, track resolution
          progress, and get rewarded for making their city cleaner.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={open}
            className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold transition"
          >
            Report a Complaint
          </button>
        </div>
      </div>
    </section>
  );
}
