"use client";
// src/app/reports/page.tsx
// Download complaint history as PDF – filter by email

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import StatusBadge from "@/components/StatusBadge";
import { fetchComplaintsByEmail, fetchAllComplaints } from "@/services/api";
import { generateComplaintReport } from "@/utils/generateReport";
import { Complaint } from "@/types";

import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { User } from "firebase/auth";

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"user" | "admin" | null>(null);

  const [email, setEmail] = useState("");
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [mode, setMode] = useState<"user" | "all">("user");

  /* Get logged-in user */
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser?.email) {
        setEmail(firebaseUser.email);
      }
    });

    return () => unsub();
  }, []);

  /* Fetch role from Firestore */
  useEffect(() => {
    if (!user) return;

    const fetchRole = async () => {
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          setRole(docSnap.data().role);
        } else {
          setRole("user");
        }
      } catch {
        setRole("user");
      }
    };

    fetchRole();
  }, [user]);

  const handleLoad = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data =
        mode === "all"
          ? await fetchAllComplaints()
          : await fetchComplaintsByEmail(email);

      setComplaints(data);
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePDF = () => {
    setGenerating(true);
    generateComplaintReport(complaints, mode === "user" ? email : undefined);
    setGenerating(false);
  };

  const stats = {
    total: complaints.length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
    progress: complaints.filter((c) => c.status === "in-progress").length,
    pending: complaints.filter((c) => c.status === "pending").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role={role} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Reports</h1>
        <p className="text-gray-500 mb-8">
          Generate and download a PDF report of complaint history.
        </p>

        {/* Mode toggle */}
        <div className="card mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Report Type
          </p>

          <div className="flex gap-3">
            {/* Always visible */}
            <button
              onClick={() => {
                setMode("user");
                setLoaded(false);
                setComplaints([]);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                mode === "user"
                  ? "bg-primary-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              👤 My Complaints
            </button>

            {/* Admin only */}
            {role === "admin" && (
              <button
                onClick={() => {
                  setMode("all");
                  setLoaded(false);
                  setComplaints([]);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  mode === "all"
                    ? "bg-primary-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                📋 All Complaints (Admin)
              </button>
            )}
          </div>

          <form onSubmit={handleLoad} className="flex gap-3 mt-5">
            {mode === "user" && (
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="Enter your email address"
              />
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary whitespace-nowrap"
            >
              {loading
                ? "Loading…"
                : mode === "all"
                  ? "Load All"
                  : "Load My Data"}
            </button>
          </form>
        </div>

        {/* Summary */}
        {loaded && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Total", value: stats.total },
                { label: "Resolved", value: stats.resolved },
                { label: "In Progress", value: stats.progress },
                { label: "Pending", value: stats.pending },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-gray-50 rounded-xl p-4 text-center"
                >
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-gray-500 text-xs mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800">Complaint History</h2>

                <button
                  onClick={handlePDF}
                  disabled={generating || complaints.length === 0}
                  className="btn-primary text-sm"
                >
                  {generating ? "Generating…" : "Download PDF"}
                </button>
              </div>

              {complaints.length === 0 ? (
                <p className="text-center py-8 text-gray-400">
                  No complaints found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-gray-500">
                        <th className="py-3 pr-3">#</th>
                        <th className="py-3 pr-3">Name</th>
                        <th className="py-3 pr-3">Description</th>
                        <th className="py-3 pr-3">Location</th>
                        <th className="py-3 pr-3">Status</th>
                        <th className="py-3">Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {complaints.map((c, i) => (
                        <tr key={c.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 pr-3">{i + 1}</td>
                          <td className="py-3 pr-3">{c.userName}</td>
                          <td className="py-3 pr-3">{c.description}</td>
                          <td className="py-3 pr-3">{c.location}</td>
                          <td className="py-3 pr-3">
                            <StatusBadge status={c.status} />
                          </td>
                          <td className="py-3">
                            {new Date(c.createdAt).toLocaleDateString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
