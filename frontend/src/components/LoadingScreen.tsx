"use client";

export default function LoadingScreen({
  text = "Loading...",
}: {
  text?: string;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <span className="text-4xl">♻️</span>
          <span className="text-2xl font-bold text-primary-700">CityFix</span>
        </div>

        {/* Spinner */}
        <div className="w-10 h-10 border-4 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>

        {/* Loading Text */}
        <p className="text-gray-500 text-sm">{text}</p>
      </div>
    </div>
  );
}
