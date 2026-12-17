import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import { useApp } from '../app/AppContext';
import { IssueCard } from '../components/civic/IssueCard';
import { EmptyState } from '../components/ui/EmptyState';
import { dataService } from '../services';
import type { IssueCategory, IssueStatus } from '../types/civic';
import { CATEGORY_LABELS, STATUS_META } from '../utils/constants';

export function IssuesListPage() {
  const { issues, user, refreshAll } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IssueCategory | 'all'>('all');
  const [status, setStatus] = useState<IssueStatus | 'all'>('all');
  const [onlyMine, setOnlyMine] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return issues.filter((issue) => {
      if (onlyMine && user && issue.reporterId !== user.id) return false;
      if (category !== 'all' && issue.category !== category) return false;
      if (status !== 'all' && issue.status !== status) return false;
      if (
        q &&
        !`${issue.trackingCode} ${issue.title} ${issue.addressLabel} ${issue.ward}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [issues, query, category, status, onlyMine, user]);

  const handleUpvote = async (id: string) => {
    await dataService.toggleUpvoteIssue(id);
    await refreshAll();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Complaint Tracking &amp; History
          </p>
          <h1 className="text-2xl font-extrabold text-navy-900">Civic Issues Directory</h1>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
        >
          <PlusCircle className="h-4 w-4" />
          Report New Issue
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracking ID (RW-2026-...), street, or ward..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value as IssueCategory | 'all')}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-3"
        >
          <option value="all">All Categories</option>
          {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as IssueStatus | 'all')}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
        >
          <option value="all">All Statuses</option>
          {(Object.keys(STATUS_META) as IssueStatus[]).map((st) => (
            <option key={st} value={st}>
              {STATUS_META[st].label}
            </option>
          ))}
        </select>

        <label className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 cursor-pointer md:col-span-2">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
            disabled={!user}
          />
          My Reports
        </label>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching complaints found"
          description="Try clearing your search query or adjusting the category and status filters."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setStatus('all');
                setOnlyMine(false);
              }}
              className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              currentUserId={user?.id}
              onUpvote={(id) => void handleUpvote(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
