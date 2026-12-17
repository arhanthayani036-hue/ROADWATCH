import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Clock, ArrowUpRight } from 'lucide-react';
import type { CivicIssue } from '../../types/civic';
import { formatRelativeTime } from '../../utils/formatters';
import { CategoryBadge, IssueStatusBadge, SeverityBadge } from '../ui/Badges';

interface IssueCardProps {
  issue: CivicIssue;
  onUpvote?: (id: string) => void;
  currentUserId?: string;
}

export function IssueCard({ issue, onUpvote, currentUserId }: IssueCardProps) {
  const hasUpvoted = Boolean(currentUserId && issue.upvotedByUserIds.includes(currentUserId));

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card hover:shadow-elevated transition-shadow">
      <div className="relative h-44 w-full overflow-hidden bg-navy-950">
        <img
          src={issue.photoDataUrl}
          alt={issue.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute top-3 right-3">
          <span className="rounded-lg bg-navy-900/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
            {issue.trackingCode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge category={issue.category} />
            <SeverityBadge severity={issue.severity} />
          </div>
          <IssueStatusBadge status={issue.status} />
        </div>

        <div>
          <Link
            to={`/issues/${issue.id}`}
            className="text-base font-bold text-navy-900 hover:text-teal-700 line-clamp-2"
          >
            {issue.title}
          </Link>
          <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {issue.description}
          </p>
        </div>

        <div className="mt-auto space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
            <span className="truncate">{issue.addressLabel}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px]">
              <Clock className="h-3.5 w-3.5" />
              {formatRelativeTime(issue.createdAt)}
            </span>

            <div className="flex items-center gap-2">
              {onUpvote && (
                <button
                  type="button"
                  onClick={() => onUpvote(issue.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    hasUpvoted
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{issue.upvotes}</span>
                </button>
              )}

              <Link
                to={`/issues/${issue.id}`}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
