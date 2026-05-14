// src/services/api.ts
// Central axios instance + all API calls to Express backend
import { auth } from "@/lib/firebase";
import axios from "axios";
import { Complaint, ComplaintStatus } from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});
// Attach Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
// ── Complaints ────────────────────────────────────────────────────────────────

export async function fetchAllComplaints(): Promise<Complaint[]> {
  const res = await api.get("/complaints");
  return res.data;
}

export async function fetchComplaintsByEmail(
  email: string,
): Promise<Complaint[]> {
  const res = await api.get(`/complaints?email=${encodeURIComponent(email)}`);
  return res.data;
}

export async function submitComplaint(formData: FormData): Promise<Complaint> {
  const res = await api.post("/complaints", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function updateComplaintStatus(
  id: string,
  data: {
    status?: ComplaintStatus;
    assignedTo?: string;
    assignedNgoId?: string | null;
    assignedNgoName?: string | null;
    assignedAt?: string | null;
  }
): Promise<Complaint> {
  const res = await api.patch(`/complaints/${id}`, data);
  return res.data;
}

export async function deleteComplaint(id: string): Promise<void> {
  await api.delete(`/complaints/${id}`);
}

// ── Stats ─────────────────────────────────────────────────────────────────────

export async function fetchStats() {
  const res = await api.get("/stats");
  return res.data;
}

// ── Rewards ───────────────────────────────────────────────────────────────────

export async function fetchRewards(): Promise<{
  rewards: import("@/types").RewardEntry[];
  totalPoints: number;
}> {
  const res = await api.get("/rewards");
  return res.data;
}

// ── Subscription ──────────────────────────────────────────────────────────────

export async function fetchSubscription(): Promise<{
  type: string;
  expiryDate?: string;
}> {
  const res = await api.get("/subscription");
  return res.data;
}

export async function upgradeSubscription(): Promise<void> {
  await api.post("/subscription/upgrade");
}

export async function downgradeSubscription(): Promise<void> {
  await api.post("/subscription/downgrade");
}

// ── Email Notify ─────────────────────────────────────────────────────────────

export async function notifySubmitted(data: {
  email: string;
  name: string;
  complaintId: string;
  description: string;
  location: string;
}): Promise<void> {
  await api.post("/notify/complaint-submitted", data);
}

export async function notifyResolved(data: {
  email: string;
  name: string;
  complaintId: string;
  pointsAwarded: number;
}): Promise<void> {
  await api.post("/notify/complaint-resolved", data);
}
