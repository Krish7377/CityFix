// src/components/StatusBadge.tsx
'use client';
import { ComplaintStatus } from '@/types';

const map: Record<ComplaintStatus, { cls: string; label: string }> = {
  pending:     { cls: 'badge-pending',  label: '⏳ Pending'     },
  'in-progress': { cls: 'badge-progress', label: '🔧 In Progress' },
  resolved:    { cls: 'badge-resolved', label: '✅ Resolved'    },
};

export default function StatusBadge({ status }: { status: ComplaintStatus }) {
  const { cls, label } = map[status];
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}
