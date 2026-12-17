import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ClipboardList,
  Map as MapIcon,
  PlusCircle,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../app/AppContext';
import { IssueCard } from '../components/civic/IssueCard';
import { SightingStatusBadge, VerificationStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { dataService } from '../services';
import { formatRelativeTime } from '../utils/formatters';

export function CitizenDashboardPage() {
  const { user, issues, allMissingCases, sightings, refreshAll } = useApp();

  const myIssues = user ? issues.filter((i) => i.reporterId === user.id) : issues.slice(0, 3);
  const myResolved = myIssues.filter((i) => i.status === 'resolved').length;
  const mySightings = user ? sightings.filter((s) => s.reporterId === user.id) : [];
  const myMissingSubmissions = user
    ? allMissingCases.filter((m) => m.reporterId === user.id)
    : [];

  const handleUpvote = async (id: string) => {
    await dataService.toggleUpvoteIssue(id);
    await refreshAll();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-900 p-6 text-white shadow-card">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Citizen Command Hub
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">
            Welcome, {user ? user.name : 'Guest Citizen'}
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            {user ? user.ward : 'Sign in to personalize ward reports and track submissions.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/report"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-navy-950 hover:bg-teal-400"
          >
            <PlusCircle className="h-4 w-4" />
            New Civic Report
          </Link>
          <Link
            to="/map"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <MapIcon className="h-4 w-4 text-teal-300" />
            Live Map
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>My Submitted Reports</span>
            <ClipboardList className="h-4 w-4 text-navy-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">
            {myIssues.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Synced in Demo Store</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Resolved Issues</span>
            <CheckCircle2 className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-teal-700">{myResolved}</p>
          <p className="mt-1 text-xs text-slate-500">Verified completions</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Citywide Open Critical</span>
            <AlertCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-rose-600">
            {issues.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length}
          </p>
          <p className="mt-1 text-xs text-slate-500">High-priority hazards</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>My Safety Leads</span>
            <UserCheck className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">
            {mySightings.length + myMissingSubmissions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Missing-person &amp; sighting entries</p>
        </div>
      </div>

      {/* My Reported Issues */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-navy-900">My Recent Civic Reports</h2>
          <Link to="/issues" className="text-xs font-bold text-teal-700 hover:underline">
            View Full Tracking History &rarr;
          </Link>
        </div>

        {myIssues.length === 0 ? (
          <EmptyState
            title="No civic issues submitted yet"
            description="Report a pothole, broken streetlight, open drain, or garbage hazard to start tracking."
            action={
              <Link
                to="/report"
                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
              >
                Submit First Report
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myIssues.slice(0, 6).map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                currentUserId={user?.id}
                onUpvote={(id) => void handleUpvote(id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Citizen's Private Missing-Person / Sighting Status */}
      {(myMissingSubmissions.length > 0 || mySightings.length > 0) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-navy-900">
              My Missing-Person &amp; Sighting Submissions (Private Status)
            </h2>
            <Link to="/missing" className="text-xs font-bold text-teal-700 hover:underline">
              Open Missing Persons Portal
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {myMissingSubmissions.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div>
                  <p className="text-xs font-mono font-semibold text-slate-500">{m.caseCode}</p>
                  <p className="text-sm font-bold text-navy-900">{m.fullName}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {formatRelativeTime(m.createdAt)}
                  </p>
                </div>
                <VerificationStatusBadge status={m.verificationStatus} />
              </div>
            ))}

            {mySightings.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div>
                  <p className="text-xs font-mono font-semibold text-slate-500">
                    Sighting · {s.caseCode}
                  </p>
                  <p className="text-sm font-bold text-navy-900">{s.locationLabel}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {formatRelativeTime(s.createdAt)}
                  </p>
                </div>
                <SightingStatusBadge status={s.status} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
