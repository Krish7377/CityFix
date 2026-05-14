"use client";
// src/app/subscription/page.tsx

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  fetchSubscription,
  upgradeSubscription,
  downgradeSubscription,
} from "@/services/api";

import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { User } from "firebase/auth";

export default function SubscriptionPage() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"user" | "admin" | null>(null);

  const [current, setCurrent] = useState("basic");
  const [expiry, setExpiry] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [msg, setMsg] = useState("");

  /* get logged in user */
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => unsub();
  }, []);

  /* fetch role */
  useEffect(() => {
    if (!user) return;

    const fetchRole = async () => {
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

    fetchRole();
  }, [user]);

  const load = async () => {
    try {
      const data = await fetchSubscription();
      setCurrent(data.type);
      setExpiry(data.expiryDate ?? "");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpgrade = async () => {
    setWorking(true);
    try {
      await upgradeSubscription();
      await load();
      setMsg("Upgraded to Premium! (Simulated – no charge)");
    } catch {
      setMsg("Failed. Try again.");
    } finally {
      setWorking(false);
    }
  };

  const handleDowngrade = async () => {
    setWorking(true);
    try {
      await downgradeSubscription();
      await load();
      setMsg("Switched back to Basic plan.");
    } catch {
      setMsg("Failed. Try again.");
    } finally {
      setWorking(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Loading…
      </div>
    );

  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: "Free",
      badge: "🆓",
      highlight: false,
      features: [
        "Up to 5 complaints / month",
        "Email notifications",
        "PDF report download",
        "Standard reward points",
        "No priority handling",
        "Limited complaints",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      price: "₹199 / month",
      badge: "💎",
      highlight: true,
      features: [
        "Unlimited complaints",
        "Email notifications",
        "PDF report download",
        "2× reward points",
        "Priority handling",
        "Early feature access",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role={role} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your Plan
          </h1>

          <p className="text-gray-500">
            Current plan:{" "}
            <span
              className={`font-bold ${current === "premium" ? "text-purple-700" : "text-gray-700"}`}
            >
              {current === "premium" ? "Premium" : "Basic"}
            </span>
            {expiry && (
              <span className="text-gray-400 text-sm">
                {" "}
                · Expires {new Date(expiry).toLocaleDateString("en-IN")}
              </span>
            )}
          </p>
        </div>

        {msg && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-8 text-center text-sm">
            {msg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl overflow-hidden border-2 ${
                plan.highlight
                  ? "border-primary-400 shadow-lg"
                  : "border-gray-200"
              }`}
            >
              <div
                className={`px-8 py-6 ${plan.highlight ? "bg-primary-600" : "bg-gray-100"}`}
              >
                <p className="text-4xl mb-2">{plan.badge}</p>
                <h2
                  className={`text-2xl font-bold ${plan.highlight ? "text-white" : "text-gray-800"}`}
                >
                  {plan.name}
                </h2>
                <p
                  className={`text-sm mt-1 ${plan.highlight ? "text-primary-100" : "text-gray-500"}`}
                >
                  {plan.price}
                </p>
              </div>

              <div className="px-8 py-6">
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-gray-700">
                      {f}
                    </li>
                  ))}
                </ul>

                {current === plan.id ? (
                  <div className="w-full text-center py-2.5 bg-gray-100 text-gray-500 font-semibold rounded-xl text-sm">
                    Current Plan
                  </div>
                ) : plan.id === "premium" ? (
                  <button
                    onClick={handleUpgrade}
                    disabled={working}
                    className="btn-primary w-full"
                  >
                    {working ? "Upgrading…" : "Upgrade to Premium"}
                  </button>
                ) : (
                  <button
                    onClick={handleDowngrade}
                    disabled={working}
                    className="btn-secondary w-full"
                  >
                    {working ? "Switching…" : "Switch to Basic"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-400 text-xs mt-8">
          Payment is simulated for academic purposes.
        </p>
      </main>
    </div>
  );
}
