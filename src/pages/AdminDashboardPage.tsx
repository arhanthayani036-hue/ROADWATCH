import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
  History,
  Building2,
} from 'lucide-react';
import { useApp } from '../app/AppContext';
import {
  IssueStatusBadge,
  SeverityBadge,
  SightingStatusBadge,
  VerificationStatusBadge,
} from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';
import { dataService } from '../services';
import type { DepartmentId } from '../types/auth';
import { DEPARTMENT_LABELS } from '../utils/constants';
import { formatCoordinates, formatDateTime, formatRelativeTime } from '../utils/formatters';

type AdminTab = 'missing' | 'sightings' | 'dispatch' | 'audit';

export function AdminDashboardPage() {
  const { user, issues, allMissingCases, sightings, auditLog, loginAsPreset, refreshAll } = useApp();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<AdminTab>('missing');
  const [notes, setNotes] = useState<Record<string, string>>({});

  if (user?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-amber-400">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-navy-900">Administrator Verification Required</h1>
        <p className="text-sm text-slate-600">
          Missing-person approvals, private sighting coordinates, and department dispatches are
          restricted to Administrator accounts.
        </p>
        <button
          type="button"
          onClick={() => void loginAsPreset('admin')}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-700"
        >
          <ShieldCheck className="h-4 w-4" />
          Switch to Demo Administrator
        </button>
      </div>
    );
  }

  const pendingMissing = allMissingCases.filter(
    (c) => c.verificationStatus === 'pending_verification'
  );
  const pendingSightings = sightings.filter((s) => s.status === 'pending_review');

  const handleReviewMissing = async (
    caseId: string,
    decision: 'verified' | 'rejected' | 'located'
  ) => {
    await dataService.reviewMissingCase(
      caseId,
      decision,
      notes[caseId] ?? `Reviewed via Admin Console (${decision}).`
    );
    await refreshAll();
    pushToast({
      title: `Case Updated: ${decision.toUpperCase()}`,
      tone: decision === 'rejected' ? 'info' : 'success',
    });
  };

  const handleReviewSighting = async (
    sightingId: string,
    decision: 'verified_lead' | 'dismissed'
  ) => {
    await dataService.reviewSighting(
      sightingId,
      decision,
      notes[sightingId] ?? `Sighting marked ${decision}.`
    );
    await refreshAll();
    pushToast({
      title: decision === 'verified_lead' ? 'Sighting Lead Verified' : 'Sighting Dismissed',
      tone: 'success',
    });
  };

  const handleAssignDepartment = async (issueId: string, dept: DepartmentId) => {
    await dataService.assignIssueDepartment(issueId, dept);
    await refreshAll();
    pushToast({
      title: `Assigned to ${DEPARTMENT_LABELS[dept]}`,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Governance &amp; Safety Console
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">Administrator Dashboard</h1>
          <p className="mt-1 text-xs text-slate-300">
            Verify missing-person reports before publication, triage private sightings, and route
            civic repairs.
          </p>
        </div>

        <div className="flex gap-3 text-center">
          <div className="rounded-xl bg-navy-800 px-4 py-2">
            <p className="text-lg font-extrabold tabular-nums text-amber-300">
              {pendingMissing.length}
            </p>
            <p className="text-[11px] text-slate-300">Pending Cases</p>
          </div>
          <div className="rounded-xl bg-navy-800 px-4 py-2">
            <p className="text-lg font-extrabold tabular-nums text-teal-300">
              {pendingSightings.length}
            </p>
            <p className="text-[11px] text-slate-300">Pending Sightings</p>
          </div>
        </div>
      </div>

      {/* Console Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'missing' as AdminTab,
            label: `Missing Verification (${pendingMissing.length} pending)`,
            icon: ShieldAlert,
          },
          {
            id: 'sightings' as AdminTab,
            label: `Confidential Sightings (${pendingSightings.length} pending)`,
            icon: Eye,
          },
          {
            id: 'dispatch' as AdminTab,
            label: `Civic Dispatch (${issues.length})`,
            icon: Building2,
          },
          {
            id: 'audit' as AdminTab,
            label: `Audit Log (${auditLog.length})`,
            icon: History,
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === item.id
                ? 'bg-navy-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Missing-Person Verification */}
      {tab === 'missing' && (
        <div className="space-y-4">
          {allMissingCases.map((person) => (
            <div
              key={person.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <img
                    src={person.avatarDataUrl}
                    alt={person.fullName}
                    className="h-16 w-16 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {person.caseCode}
                      </span>
                      <VerificationStatusBadge status={person.verificationStatus} />
                    </div>
                    <h2 className="mt-1 text-base font-extrabold text-navy-900">
                      {person.fullName}
                    </h2>
                    <p className="text-xs text-slate-600">
                      Last seen: {person.lastSeenArea} · Private Guardian Contact:{' '}
                      <strong>{person.guardianContactPrivate}</strong>
                    </p>
                  </div>
                </div>
                <span className="text-xs text-slate-400">
                  Submitted {formatRelativeTime(person.createdAt)}
                </span>
              </div>

              <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3">
                {person.physicalDescription} — Clothing: {person.clothingDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={notes[person.id] ?? ''}
                  onChange={(e) => setNotes((p) => ({ ...p, [person.id]: e.target.value }))}
                  placeholder="Optional verifier audit note..."
                  className="flex-1 min-w-[220px] rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleReviewMissing(person.id, 'verified')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve &amp; Publish
                </button>
                <button
                  type="button"
                  onClick={() => void handleReviewMissing(person.id, 'located')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-800"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Mark Located
                </button>
                <button
                  type="button"
                  onClick={() => void handleReviewMissing(person.id, 'rejected')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject / Hide
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Confidential Sighting Leads */}
      {tab === 'sightings' && (
        <div className="space-y-4">
          {sightings.length === 0 ? (
            <EmptyState
              title="No sighting reports queued"
              description="Witness sighting submissions will appear here privately for moderator verification."
            />
          ) : (
            sightings.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-teal-700">{s.caseCode}</span>
                    <h3 className="text-base font-extrabold text-navy-900">
                      Lead for {s.caseName}
                    </h3>
                  </div>
                  <SightingStatusBadge status={s.status} />
                </div>

                <div className="grid gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-2">
                  <p>
                    <strong>Location:</strong> {s.locationLabel} (
                    <span className="font-mono">{formatCoordinates(s.latitude, s.longitude)}</span>)
                  </p>
                  <p>
                    <strong>Observed:</strong> {formatDateTime(s.observedAt)}
                  </p>
                  <p className="sm:col-span-2">
                    <strong>Private Witness Contact:</strong> {s.reporterContactPrivate}
                  </p>
                </div>

                <p className="text-sm text-slate-700">{s.description}</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={notes[s.id] ?? ''}
                    onChange={(e) => setNotes((p) => ({ ...p, [s.id]: e.target.value }))}
                    placeholder="Verification note..."
                    className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleReviewSighting(s.id, 'verified_lead')}
                    className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                  >
                    Verify Lead
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReviewSighting(s.id, 'dismissed')}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Civic Issue Dispatch */}
      {tab === 'dispatch' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy-900 text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tracking ID</th>
                  <th className="px-4 py-3 font-semibold">Issue &amp; Ward</th>
                  <th className="px-4 py-3 font-semibold">Severity</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-navy-900">
                      {issue.trackingCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-navy-900">{issue.title}</p>
                      <p className="text-slate-500">{issue.ward}</p>
                    </td>
                    <td className="px-4 py-3">
                      <SeverityBadge severity={issue.severity} />
                    </td>
                    <td className="px-4 py-3">
                      <IssueStatusBadge status={issue.status} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Assign department for ${issue.trackingCode}`}
                        value={issue.assignedDepartment}
                        onChange={(e) =>
                          void handleAssignDepartment(issue.id, e.target.value as DepartmentId)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {(Object.keys(DEPARTMENT_LABELS) as DepartmentId[]).map((dept) => (
                          <option key={dept} value={dept}>
                            {DEPARTMENT_LABELS[dept]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Audit Log */}
      {tab === 'audit' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3">
          {auditLog.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs"
            >
              <div>
                <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                  {entry.action}
                </span>
                <span className="ml-2 font-bold text-navy-900">{entry.targetLabel}</span>
                <p className="mt-1 text-slate-600">{entry.detail}</p>
              </div>
              <div className="text-right text-slate-500">
                <p className="font-semibold text-navy-800">{entry.actorName}</p>
                <p>{formatDateTime(entry.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
