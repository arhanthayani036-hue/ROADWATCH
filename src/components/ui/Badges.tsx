import type { UserRole } from '../../types/auth';
import type { IssueCategory, IssueSeverity, IssueStatus } from '../../types/civic';
import type { MissingVerificationStatus, SightingReviewStatus } from '../../types/missing';
import { CATEGORY_LABELS, SEVERITY_META, STATUS_META } from '../../utils/constants';

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.hex }} />
      {meta.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  const meta = SEVERITY_META[severity];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function CategoryBadge({ category }: { category: IssueCategory }) {
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-navy-800 border border-slate-200">
      {CATEGORY_LABELS[category]}
    </span>
  );
}

export function VerificationStatusBadge({ status }: { status: MissingVerificationStatus }) {
  const map: Record<MissingVerificationStatus, { label: string; cls: string }> = {
    pending_verification: {
      label: 'Pending Admin Verification',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    verified: {
      label: 'Verified Active Alert',
      cls: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    located: {
      label: 'Located & Closed',
      cls: 'bg-teal-50 text-teal-800 border-teal-200',
    },
    rejected: {
      label: 'Rejected / Archived',
      cls: 'bg-slate-100 text-slate-600 border-slate-200',
    },
  };
  const item = map[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.cls}`}>
      {item.label}
    </span>
  );
}

export function SightingStatusBadge({ status }: { status: SightingReviewStatus }) {
  const map: Record<SightingReviewStatus, { label: string; cls: string }> = {
    pending_review: {
      label: 'Pending Verifier Review',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    verified_lead: {
      label: 'Verified Lead',
      cls: 'bg-teal-50 text-teal-800 border-teal-200',
    },
    dismissed: {
      label: 'Dismissed',
      cls: 'bg-slate-100 text-slate-600 border-slate-200',
    },
  };
  const item = map[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.cls}`}>
      {item.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const map: Record<UserRole, { label: string; cls: string }> = {
    citizen: { label: 'Citizen', cls: 'bg-teal-500/15 text-teal-300 border-teal-400/30' },
    officer: { label: 'Dept. Officer', cls: 'bg-sky-500/15 text-sky-300 border-sky-400/30' },
    admin: { label: 'Administrator', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/30' },
  };
  const item = map[role];
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${item.cls}`}>
      {item.label}
    </span>
  );
}
