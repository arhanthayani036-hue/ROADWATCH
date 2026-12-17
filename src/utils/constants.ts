import type { DepartmentId } from '../types/auth';
import type { IssueCategory, IssueSeverity, IssueStatus } from '../types/civic';

export const DEFAULT_MAP_CENTER: [number, number] = [12.9716, 77.5946];
export const DEFAULT_MAP_ZOOM = 13;

export const DEMO_WARDS = [
  'Ward 12 — Central Civic District',
  'Ward 18 — Indiranagar East',
  'Ward 24 — Koramangala South',
  'Ward 31 — Jayanagar West',
  'Ward 42 — Malleshwaram North',
  'Ward 56 — Hebbal Tech Corridor',
] as const;

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  pothole: 'Pothole',
  damaged_road: 'Damaged Road',
  broken_streetlight: 'Broken Streetlight',
  open_drainage: 'Open Drainage',
  garbage: 'Garbage Accumulation',
  other: 'Other Public Hazard',
};

export const CATEGORY_DEFAULT_DEPARTMENT: Record<IssueCategory, DepartmentId> = {
  pothole: 'roads',
  damaged_road: 'roads',
  broken_streetlight: 'lighting',
  open_drainage: 'drainage',
  garbage: 'sanitation',
  other: 'general',
};

export const DEPARTMENT_LABELS: Record<DepartmentId, string> = {
  roads: 'Roads & Bridges Dept.',
  lighting: 'Streetlights & Electrical',
  drainage: 'Stormwater & Drainage',
  sanitation: 'Sanitation & Solid Waste',
  general: 'Civic Rapid Response',
};

export const SEVERITY_META: Record<
  IssueSeverity,
  { label: string; badgeClass: string; hex: string }
> = {
  low: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    hex: '#64748B',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    hex: '#D97706',
  },
  high: {
    label: 'High',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    hex: '#EA580C',
  },
  critical: {
    label: 'Critical',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    hex: '#DC2626',
  },
};

export const STATUS_META: Record<
  IssueStatus,
  { label: string; badgeClass: string; hex: string }
> = {
  reported: {
    label: 'Reported',
    badgeClass: 'bg-navy-50 text-navy-700 border-navy-200',
    hex: '#1B3A6B',
  },
  acknowledged: {
    label: 'Acknowledged',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    hex: '#0284C7',
  },
  assigned: {
    label: 'Assigned',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    hex: '#4F46E5',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    hex: '#D97706',
  },
  resolved: {
    label: 'Resolved',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    hex: '#0D9488',
  },
};
