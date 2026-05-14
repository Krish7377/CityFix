// src/types/index.ts

export type ComplaintStatus = 'pending' | 'in-progress' | 'resolved';
export type SubscriptionType = 'basic' | 'premium';

export interface Complaint {
  id: string;
  userName: string;
  userEmail: string;
  description: string;
  imageUrl: string;
  location: string;
  status: ComplaintStatus;
  assignedTo: string;
  createdAt: string;
  resolvedAt: string | null;
  assignedNgoId?: string | null;
  assignedNgoName?: string | null;
  assignedAt?: string | null;
}

export interface RewardEntry {
  id: string;
  userName: string;
  userEmail: string;
  pointsAdded: number;
  reason: string;
  createdAt: string;
}

export type Reward = RewardEntry;

export interface UserStats {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  rewardPoints: number;
  subscriptionType: SubscriptionType;
}
