"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { User } from "firebase/auth";

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"user" | "admin" | null>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;

    const loadRole = async () => {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));

        if (snap.exists()) {
          setRole(snap.data().role);
        } else {
          setRole("user");
        }
      } catch {
        setRole("user");
      }
    };

    loadRole();
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role={role} />

      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Settings</h1>

        <p className="text-gray-500 mb-8">Manage your account preferences.</p>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-semibold text-lg mb-2">Account</h2>
          <p className="text-gray-500 text-sm">
            Additional settings will appear here.
          </p>
        </div>
      </main>
    </div>
  );
}
