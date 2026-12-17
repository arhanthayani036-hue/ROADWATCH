import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle2, MapPin, Sparkles, ThumbsUp } from 'lucide-react';
import { useApp } from '../app/AppContext';
import { CivicMap } from '../components/map/CivicMap';
import { CategoryBadge, IssueStatusBadge, SeverityBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { dataService } from '../services';
import { DEPARTMENT_LABELS } from '../utils/constants';
import { formatCoordinates, formatDateTime } from '../utils/formatters';

export function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { issues, user, refreshAll } = useApp();

  const issue = issues.find((i) => i.id === id || i.trackingCode === id);

  if (!issue) {
    return (
      <EmptyState
        title="Complaint record not found"
        description="The requested tracking ID does not exist in the current Demo Store."
        action={
          <Link to="/issues" className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white">
            Back to Complaints
          </Link>
        }
      />
    );
  }

  const hasUpvoted = Boolean(user && issue.upvotedByUserIds.includes(user.id));

  const handleUpvote = async () => {
    await dataService.toggleUpvoteIssue(issue.id);
    await refreshAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/issues"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Complaint History
        </Link>
        <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-teal-300">
          {issue.trackingCode}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Detail Column */}
        <div className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
            <img
              src={issue.photoDataUrl}
              alt={issue.title}
              className="h-64 w-full object-contain bg-navy-950"
            />
            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={issue.category} />
                <SeverityBadge severity={issue.severity} />
                <IssueStatusBadge status={issue.status} />
              </div>

              <h1 className="text-xl font-extrabold text-navy-900 sm:text-2xl">{issue.title}</h1>
              <p className="text-sm text-slate-700 leading-relaxed">{issue.description}</p>

              <div className="grid gap-3 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">{issue.addressLabel}</p>
                    <p className="text-slate-500">
                      {issue.ward} ·{' '}
                      <span className="font-mono">{formatCoordinates(issue.latitude, issue.longitude)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="h-4 w-4 text-navy-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-navy-900">
                      {DEPARTMENT_LABELS[issue.assignedDepartment]}
                    </p>
                    <p className="text-slate-500">
                      {issue.assignedOfficerName
                        ? `Officer: ${issue.assignedOfficerName}`
                        : 'Awaiting officer assignment'}
                    </p>
                  </div>
                </div>
              </div>

              {issue.aiTriage && (
                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-bold text-teal-900">
                    <Sparkles className="h-4 w-4 text-teal-600" />
                    {issue.aiTriage.modelLabel} ({Math.round(issue.aiTriage.confidence * 100)}%)
                  </p>
                  <p className="text-slate-700">{issue.aiTriage.summary}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Reported by <strong>{issue.reporterName}</strong> · {formatDateTime(issue.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={() => void handleUpvote()}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                    hasUpvoted
                      ? 'border-teal-500 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-navy-900 hover:bg-slate-50'
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Confirm Hazard ({issue.upvotes})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Location & Timeline Column */}
        <div className="space-y-5 lg:col-span-5">
          <CivicMap
            issues={[issue]}
            showMissing={false}
            center={[issue.latitude, issue.longitude]}
            zoom={15}
            heightClass="h-64"
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-navy-900">Resolution Timeline</h2>
            <ol className="space-y-4 border-l-2 border-teal-200 pl-4">
              {issue.timeline.map((step) => (
                <li key={step.id} className="relative">
                  <span className="absolute -left-[22px] top-1 flex h-3 w-3 items-center justify-center rounded-full bg-teal-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <IssueStatusBadge status={step.status} />
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(step.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">{step.note}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <CheckCircle2 className="h-3 w-3 text-teal-600" />
                    {step.actorName} ({step.actorRole})
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
