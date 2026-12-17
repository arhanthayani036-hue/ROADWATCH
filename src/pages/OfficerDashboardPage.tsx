import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { useApp } from '../app/AppContext';
import { IssueStatusBadge, SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';
import { dataService } from '../services';
import type { DepartmentId } from '../types/auth';
import type { IssueStatus } from '../types/civic';
import { DEPARTMENT_LABELS, STATUS_META } from '../utils/constants';
import { formatRelativeTime } from '../utils/formatters';

export function OfficerDashboardPage() {
  const { user, issues, loginAsPreset, refreshAll } = useApp();
  const { pushToast } = useToast();
  const [deptFilter, setDeptFilter] = useState<DepartmentId | 'all'>('all');
  const [workNotes, setWorkNotes] = useState<Record<string, string>>({});

  const visibleIssues = useMemo(
    () =>
      issues.filter((i) => (deptFilter === 'all' ? true : i.assignedDepartment === deptFilter)),
    [issues, deptFilter]
  );

  const openQueue = visibleIssues.filter((i) => i.status !== 'resolved');
  const resolvedQueue = visibleIssues.filter((i) => i.status === 'resolved');

  const handleStatusUpdate = async (issueId: string, nextStatus: IssueStatus) => {
    const note =
      workNotes[issueId]?.trim() || `Field update: moved to ${STATUS_META[nextStatus].label}.`;
    await dataService.updateIssueStatus(issueId, nextStatus, note);
    setWorkNotes((prev) => ({ ...prev, [issueId]: '' }));
    await refreshAll();
    pushToast({
      title: `Status Updated to ${STATUS_META[nextStatus].label}`,
      description: 'Citizen tracking timeline updated immediately.',
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Municipal Field Operations
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">Department Officer Dashboard</h1>
          <p className="mt-1 text-xs text-slate-300">
            Manage assigned civic repairs, post field notes, and close resolved work orders.
          </p>
        </div>

        {user?.role !== 'officer' && (
          <button
            type="button"
            onClick={() => void loginAsPreset('officer')}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-navy-950 hover:bg-teal-400"
          >
            <Briefcase className="h-4 w-4" />
            Switch to Demo Officer Role
          </button>
        )}
      </div>

      {/* Department Filter & KPIs */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:col-span-2">
          <label htmlFor="dept-filter" className="block text-xs font-bold text-navy-900 mb-1.5">
            Filter Work Queue by Municipal Department
          </label>
          <select
            id="dept-filter"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value as DepartmentId | 'all')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
          >
            <option value="all">All Municipal Departments</option>
            {(Object.keys(DEPARTMENT_LABELS) as DepartmentId[]).map((dept) => (
              <option key={dept} value={dept}>
                {DEPARTMENT_LABELS[dept]}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Wrench className="h-4 w-4 text-amber-600" />
            Active Work Orders
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">
            {openQueue.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-teal-600" />
            Completed Repairs
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-teal-700">
            {resolvedQueue.length}
          </p>
        </div>
      </div>

      {/* Work Queue */}
      {visibleIssues.length === 0 ? (
        <EmptyState
          title="No work orders in this department"
          description="Select All Municipal Departments to inspect active citywide tasks."
        />
      ) : (
        <div className="space-y-4">
          {visibleIssues.map((issue) => (
            <div
              key={issue.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {issue.trackingCode}
                    </span>
                    <SeverityBadge severity={issue.severity} />
                    <IssueStatusBadge status={issue.status} />
                    <span className="rounded-md bg-navy-50 px-2 py-0.5 text-[11px] font-semibold text-navy-800">
                      {DEPARTMENT_LABELS[issue.assignedDepartment]}
                    </span>
                  </div>
                  <Link
                    to={`/issues/${issue.id}`}
                    className="block text-base font-extrabold text-navy-900 hover:text-teal-700"
                  >
                    {issue.title}
                  </Link>
                  <p className="text-xs text-slate-600">
                    {issue.addressLabel} · {issue.ward}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  Updated {formatRelativeTime(issue.updatedAt)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={workNotes[issue.id] ?? ''}
                  onChange={(e) => setWorkNotes((p) => ({ ...p, [issue.id]: e.target.value }))}
                  placeholder="Enter field inspection or repair completion note..."
                  className="flex-1 min-w-[230px] rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />

                <button
                  type="button"
                  onClick={() => void handleStatusUpdate(issue.id, 'acknowledged')}
                  className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
                >
                  Acknowledge
                </button>
                <button
                  type="button"
                  onClick={() => void handleStatusUpdate(issue.id, 'in_progress')}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                >
                  Mark In Progress
                </button>
                <button
                  type="button"
                  onClick={() => void handleStatusUpdate(issue.id, 'resolved')}
                  className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                >
                  Resolve &amp; Close
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
