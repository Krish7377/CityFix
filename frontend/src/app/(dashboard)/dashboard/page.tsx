"use client";

import { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import ReportModal from "@/components/ReportModal";
import { Complaint } from "@/types";
import { fetchAllComplaints, fetchRewards } from "@/services/api";

export default function DashboardPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [role, setRole] = useState<"user" | "admin" | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [rewardPoints, setRewardPoints] = useState(0);

  /* Listen for Firebase authentication state */
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /* Fetch user role from Firestore */
  useEffect(() => {
    if (!user) return;

    const fetchRole = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          const data = userDoc.data();
          setRole(data.role || "user");
        } else {
          setRole("user");
        }
      } catch (error) {
        console.error("Failed to fetch role:", error);
        setRole("user");
      } finally {
        setRoleLoading(false);
      }
    };

    fetchRole();
  }, [user]);

  /* Load complaints */
  useEffect(() => {
    if (!user) return;

    const loadComplaints = async () => {
      try {
        setDataLoading(true);
        const data = await fetchAllComplaints();
        setComplaints(data);
      } catch (error) {
        console.error("Failed to load complaints:", error);
      } finally {
        setDataLoading(false);
      }
    };

    loadComplaints();
  }, [user]);

  /* Load reward points */
  /* Load reward points */
  useEffect(() => {
    if (!user) return;

    const loadRewards = async () => {
      try {
        const data = await fetchRewards();
        setRewardPoints(data.totalPoints || 0);
      } catch (error) {
        console.error("Failed to load rewards:", error);
      }
    };

    loadRewards();
  }, [user]);
  /* If user is not logged in */
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Please login to access dashboard.
      </div>
    );
  }

  /* Derived statistics */
  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === "pending").length;
  const inProgress = complaints.filter(
    (c) => c.status === "in-progress",
  ).length;
  const resolved = complaints.filter((c) => c.status === "resolved").length;

  return (
    <div className="min-h-screen bg-background text-primary-700">
      <Navbar role={role} />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Welcome {user.displayName || "User"}
          </h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-12">
          <StatCard title="Total" value={total} />
          <StatCard title="Pending" value={pending} />
          <StatCard title="In Progress" value={inProgress} />
          <StatCard title="Resolved" value={resolved} />
          <StatCard title="Reward Points" value={rewardPoints} />
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Your Complaints</h2>

            <button
              onClick={() => setIsReportOpen(true)}
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition"
            >
              + Report Issue
            </button>
          </div>

          {dataLoading ? (
            <p className="text-gray-500">Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <p className="text-gray-500">
              You have not submitted any complaints yet.
            </p>
          ) : (
            <div className="space-y-4">
              {complaints.map((complaint) => (
                <div
                  key={complaint.id}
                  className="border border-gray-200 rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold">{complaint.description}</p>
                    <p className="text-sm text-gray-600">
                      {complaint.location}
                    </p>
                    <p className="text-xs text-gray-400">
                      {complaint.createdAt
                        ? new Date(complaint.createdAt).toLocaleDateString()
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      complaint.status === "resolved"
                        ? "bg-secondary-500 text-white"
                        : complaint.status === "in-progress"
                          ? "bg-accent-500 text-primary-700"
                          : "bg-primary-100 text-primary-700"
                    }`}
                  >
                    {complaint.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isReportOpen && (
        <ReportModal user={user} onClose={() => setIsReportOpen(false)} />
      )}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
      <h3 className="text-3xl font-bold text-primary-600 mb-2">{value}</h3>
      <p className="text-gray-600 text-sm font-medium">{title}</p>
    </div>
  );
}
