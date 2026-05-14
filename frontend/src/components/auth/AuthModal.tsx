"use client";

import { useAuthModal } from "@/context/AuthModalContext";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function AuthModal() {
  const { isOpen, close } = useAuthModal(); // 👈 get isOpen
  const router = useRouter();

  // 🔒 DO NOT RENDER IF CLOSED
  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();

      await signInWithPopup(auth, provider);

      close();
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-[90%] max-w-md rounded-2xl shadow-xl p-8 relative">
        <button
          onClick={close}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold text-primary-700 mb-2 text-center">
          Welcome to CityFix
        </h2>

        <p className="text-gray-600 text-sm text-center mb-8">
          Sign in to report issues and track your complaints.
        </p>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 rounded-lg font-semibold transition"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
