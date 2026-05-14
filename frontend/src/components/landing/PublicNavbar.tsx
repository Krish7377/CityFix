"use client";

import { useAuthModal } from "@/context/AuthModalContext";
import Logo from "@/components/Logo";

export default function PublicNavbar() {
  const { open } = useAuthModal();

  return (
    <header className="w-full bg-background border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Logo size="md" showText />

        <div className="flex items-center gap-4">
          <button
            onClick={open}
            className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold transition"
          >
            Log in
          </button>
        </div>
      </div>
    </header>
  );
}
