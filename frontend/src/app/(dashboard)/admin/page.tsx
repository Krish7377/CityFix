"use client";

import { useEffect, useState, useCallback } from "react";
import StatusBadge from "@/components/StatusBadge";
import Navbar from "@/components/Navbar";
import { NGOs } from "@/constants/ngos";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import {
  fetchAllComplaints,
  updateComplaintStatus,
  fetchRewards,
  fetchStats,
  deleteComplaint,
} from "@/services/api";

import { Complaint, ComplaintStatus, RewardEntry } from "@/types";

import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { User } from "firebase/auth";

type Tab = "complaints" | "rewards" | "stats";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"user" | "admin" | null>(null);

  const [tab, setTab] = useState<Tab>("complaints");
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [rewards, setRewards] = useState<RewardEntry[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<ComplaintStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [selectedNgos, setSelectedNgos] = useState<Record<string, string>>({});

  /* Get logged-in user */
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => unsub();
  }, []);

  /* Fetch role */
  useEffect(() => {
  if (!user) return;

  const fetchRole = async () => {
    try {
      const docSnap = await getDoc(doc(db, "users", user.uid));

      if (docSnap.exists()) {
        const data = docSnap.data();
        setRole(data.role === "admin" ? "admin" : "user");
      } else {
        setRole("user");
      }
    } catch (error) {
      console.error("Role fetch failed:", error);
      setRole(null);
    }
  };

  fetchRole();
}, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const [c, r, s] = await Promise.all([
        fetchAllComplaints(),
        fetchRewards(),
        fetchStats(),
      ]);

      setComplaints(c);
      setRewards(r.rewards);
      setStats(s);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    load();
  }, [user, load]);

  const handleStatus = async (
    complaint: Complaint,
    data: {
      status?: ComplaintStatus;
      assignedTo?: string;
      assignedNgoId?: string | null;
      assignedNgoName?: string | null;
      assignedAt?: string | null;
    }
  ) => {
    setUpdating(complaint.id);

    try {
      await updateComplaintStatus(complaint.id, data);

      showToast(
        data.status === "resolved"
          ? "Complaint resolved! 50 points awarded."
          : "Status updated.",
      );

      await load();
    } catch {
      showToast("Update failed.");
    } finally {
      setUpdating(null);
    }
  };

  /* DELETE COMPLAINT */

  const handleDelete = async (complaint: Complaint) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this complaint?",
    );

    if (!confirmDelete) return;

    try {
      await deleteComplaint(complaint.id);

      setComplaints((prev) => prev.filter((c) => c.id !== complaint.id));

      showToast("Complaint deleted successfully.");
    } catch (error) {
      console.error(error);
      showToast("Failed to delete complaint.");
    }
  };

  const filtered =
    filter === "all"
      ? complaints
      : complaints.filter((c) => c.status === filter);
 
  if (role === null) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      Loading...
    </div>
  );
}

  if (role === "user") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
          <p>Admin privileges are required to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F8F9FA" }}>
      <Navbar role={role} />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "#2B3264" }}>
          Admin Dashboard
        </h1>

        <p className="text-sm mb-6" style={{ color: "#859376" }}>
          Manage all complaints, assign teams, and track rewards.
        </p>

        {toast && (
          <div
            className="px-4 py-3 rounded-lg mb-6 text-sm"
            style={{
              backgroundColor: "rgba(41,82,74,0.08)",
              border: "1px solid rgba(41,82,74,0.25)",
              color: "#29524A",
            }}
          >
            {toast}
          </div>
        )}

        {/* Summary cards */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total", value: stats.total ?? 0, accent: "#2B3264" },
            { label: "Pending", value: stats.pending ?? 0, accent: "#7c3a34" },
            {
              label: "In Progress",
              value: stats.inProgress ?? 0,
              accent: "#29524A",
            },
            {
              label: "Resolved",
              value: stats.resolved ?? 0,
              accent: "#859376",
            },
          ].map((s) => (
            <div key={s.label} className="card text-center">
              <p className="text-3xl font-bold" style={{ color: s.accent }}>
                {s.value}
              </p>

              <p
                className="text-xs mt-1.5 font-medium uppercase tracking-wide"
                style={{ color: "#C5AFA0" }}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}

        <div
          className="flex mb-6 gap-1"
          style={{ borderBottom: "1px solid #e8e2de" }}
        >
          {(["complaints", "rewards", "stats"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-5 py-2.5 text-sm font-semibold capitalize transition-all duration-150 border-b-2 -mb-px"
              style={
                tab === t
                  ? { borderColor: "#2B3264", color: "#2B3264" }
                  : { borderColor: "transparent", color: "#C5AFA0" }
              }
            >
              {t === "complaints"
                ? "Complaints"
                : t === "rewards"
                  ? "Rewards"
                  : "Stats"}
            </button>
          ))}
        </div>

        {/* COMPLAINTS TAB */}

        {tab === "complaints" && (
          <div className="card">
            <div className="flex flex-wrap gap-2 mb-6 items-center">
              {(["all", "pending", "in-progress", "resolved"] as const).map(
                (s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className="px-4 py-1.5 rounded-full text-xs font-semibold capitalize"
                    style={
                      filter === s
                        ? { backgroundColor: "#2B3264", color: "#fff" }
                        : {
                            backgroundColor: "rgba(197,175,160,0.18)",
                            color: "#859376",
                          }
                    }
                  >
                    {s === "all" ? "All" : s}
                  </button>
                ),
              )}

              <span className="ml-auto text-xs" style={{ color: "#C5AFA0" }}>
                {filtered.length} records
              </span>
            </div>

            {loading ? (
              <p className="text-center py-12 text-sm">Loading…</p>
            ) : filtered.length === 0 ? (
              <p className="text-center py-12 text-sm">No complaints found.</p>
            ) : (
              <div className="space-y-3">
                {filtered.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl p-5"
                    style={{ border: "1px solid #e8e2de" }}
                  >
                    <div className="flex flex-col lg:flex-row gap-4 lg:justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{c.description}</p>

                        <p className="text-xs mt-1">{c.location}</p>

                        <p className="text-xs mt-1">
                          {c.userName} · {c.userEmail}
                        </p>

                        <div className="flex items-center gap-2 mt-4 text-xs font-medium">
                          <div className={`px-2 py-1 rounded border ${c.status === 'pending' ? 'bg-gray-100 border-gray-300 text-gray-800' : 'bg-transparent border-transparent text-gray-400'}`}>1. Pending</div>
                          <div className="text-gray-300">→</div>
                          <div className={`px-2 py-1 rounded border ${c.status === 'in-progress' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-transparent border-transparent text-gray-400'}`}>2. Assigned</div>
                          <div className="text-gray-300">→</div>
                          <div className={`px-2 py-1 rounded border ${c.status === 'resolved' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-transparent border-transparent text-gray-400'}`}>3. Resolved</div>
                        </div>

                        {c.assignedNgoName && (
                          <div className="mt-3 text-xs bg-gray-50 border border-gray-100 p-2.5 rounded-lg inline-block">
                            <span className="text-gray-500 block mb-0.5">Assigned NGO</span>
                            <strong className="text-gray-800 text-sm block">{c.assignedNgoName}</strong>
                            <span className="text-gray-400 mt-1 block">Assigned on: {c.assignedAt ? new Date(c.assignedAt).toLocaleDateString() : 'N/A'}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2.5 items-end">
                        <StatusBadge status={c.status} />

                        {c.status === "pending" && (
                          <div className="flex flex-col items-end gap-2 mt-2">
                            <select 
                              className="text-xs border border-gray-300 rounded px-2 py-1.5 min-w-[150px] outline-none focus:border-blue-500"
                              value={selectedNgos[c.id] || ""}
                              onChange={(e) => setSelectedNgos({...selectedNgos, [c.id]: e.target.value})}
                              disabled={updating === c.id}
                            >
                              <option value="">Select NGO...</option>
                              {NGOs.map(ngo => <option key={ngo.id} value={ngo.id}>{ngo.name}</option>)}
                            </select>
                            <button
                              onClick={() => {
                                const ngoId = selectedNgos[c.id];
                                if (!ngoId) return showToast("Please select an NGO first");
                                const ngo = NGOs.find(n => n.id === ngoId);
                                if (!ngo) return;
                                handleStatus(c, {
                                  status: "in-progress",
                                  assignedNgoId: ngo.id,
                                  assignedNgoName: ngo.name,
                                  assignedAt: new Date().toISOString()
                                });
                              }}
                              disabled={!selectedNgos[c.id] || updating === c.id}
                              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs px-4 py-1.5 rounded transition-colors"
                            >
                              {updating === c.id ? "Assigning..." : "Assign NGO"}
                            </button>
                          </div>
                        )}

                        {c.status === "in-progress" && (
                          <button
                            onClick={() => handleStatus(c, { status: "resolved" })}
                            disabled={updating === c.id}
                            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs px-4 py-1.5 rounded mt-2 transition-colors"
                          >
                            {updating === c.id ? "Updating..." : "Mark Resolved"}
                          </button>
                        )}

                        {/* DELETE BUTTON */}

                        <button
                          onClick={() => handleDelete(c)}
                          className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1 rounded"
                        >
                          Delete
                        </button>

                        {c.imageUrl && (
                          <a
                            href={c.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs underline"
                          >
                            View Photo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REWARDS TAB (Rewards Log Viewer) */}
        {tab === "rewards" && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4" style={{ color: "#2B3264" }}>Rewards Log Viewer</h2>
            <p className="text-sm text-gray-500 mb-6">Track all reward points issued to users system-wide.</p>
            
            {loading ? (
              <p className="text-center py-12 text-sm">Loading rewards...</p>
            ) : rewards.length === 0 ? (
              <p className="text-center py-12 text-sm">No rewards yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 border-y border-gray-100">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-gray-600 rounded-tl-lg">User Name</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">Email</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">Points Added</th>
                      <th className="px-4 py-3 font-semibold text-gray-600">Reason</th>
                      <th className="px-4 py-3 font-semibold text-gray-600 rounded-tr-lg">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {rewards.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-800">{r.userName}</td>
                        <td className="px-4 py-3 text-gray-500">{r.userEmail}</td>
                        <td className="px-4 py-3">
                          <span className="bg-green-100 text-green-800 font-bold px-2 py-1.5 rounded text-xs flex w-fit items-center shadow-sm">
                            +{r.pointsAdded}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 max-w-[250px] truncate" title={r.reason}>{r.reason}</td>
                        <td className="px-4 py-3 text-gray-500">{r.createdAt ? new Date(r.createdAt).toLocaleString() : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {/* Total System Points Summary */}
            {!loading && rewards.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                <div className="bg-gray-50 px-5 py-3 rounded-xl border border-gray-200 flex items-center shadow-sm">
                  <span className="text-gray-500 text-sm mr-3 font-medium">Total Points Awarded:</span>
                  <strong className="text-green-700 text-xl font-black tracking-tight">
                    {rewards.reduce((sum, r) => sum + (r.pointsAdded || 0), 0)}
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STATS TAB */}
        {tab === "stats" && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4" style={{ color: "#2B3264" }}>Complaints Analytics</h2>
            <p className="text-sm text-gray-500 mb-6">Visual breakdown of current complaints by status.</p>
            
            {loading ? (
              <p className="text-center py-12 text-sm">Loading chart data...</p>
            ) : complaints.length === 0 ? (
              <p className="text-center py-12 text-sm">No complaints data available.</p>
            ) : (
              <div className="h-[400px] w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: "Pending", count: stats.pending || 0, color: "#9ca3af" },
                      { name: "In Progress", count: stats.inProgress || 0, color: "#3b82f6" },
                      { name: "Resolved", count: stats.resolved || 0, color: "#10b981" }
                    ]}
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{fill: '#6b7280', fontSize: 13}} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{fill: '#6b7280', fontSize: 13}} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{fill: '#f3f4f6'}}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={70}>
                      {
                        [
                          { name: "Pending", count: stats.pending || 0, color: "#9ca3af" },
                          { name: "In Progress", count: stats.inProgress || 0, color: "#3b82f6" },
                          { name: "Resolved", count: stats.resolved || 0, color: "#10b981" }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))
                      }
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
