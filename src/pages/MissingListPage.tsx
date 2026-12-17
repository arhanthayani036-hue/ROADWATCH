import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, MapPin, PlusCircle, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../app/AppContext';
import { SafetyDisclaimer } from '../components/missing/SafetyDisclaimer';
import { VerificationStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDateTime } from '../utils/formatters';

export function MissingListPage() {
  const { publicMissingCases } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'located'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicMissingCases.filter((item) => {
      if (statusFilter !== 'all' && item.verificationStatus !== statusFilter) return false;
      if (
        q &&
        !`${item.caseCode} ${item.fullName} ${item.lastSeenArea} ${item.ward}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [publicMissingCases, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Admin-Verified Public Safety Alerts
          </p>
          <h1 className="text-2xl font-extrabold text-navy-900">Missing Persons Portal</h1>
        </div>

        <Link
          to="/missing/report"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
        >
          <PlusCircle className="h-4 w-4 text-teal-400" />
          Submit Missing Report (For Verification)
        </Link>
      </div>

      <SafetyDisclaimer />

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search verified demo case ID, name, or area..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter missing cases by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'verified' | 'located')}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-navy-900"
        >
          <option value="all">All Verified Cases</option>
          <option value="verified">Active Verified Alerts</option>
          <option value="located">Located &amp; Closed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No verified missing-person demo cases match"
          description="Only administrator-verified cases appear publicly here. Pending submissions await review in the Admin Console."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => (
            <article
              key={person.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card hover:shadow-elevated transition-shadow"
            >
              <div className="flex items-center gap-4 border-b border-slate-100 bg-navy-950 p-4 text-white">
                <img
                  src={person.avatarDataUrl}
                  alt={person.fullName}
                  className="h-20 w-20 rounded-xl object-cover border border-teal-400/40 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <span className="inline-block rounded bg-teal-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                    {person.caseCode} · FICTIONAL DEMO
                  </span>
                  <h2 className="truncate text-base font-extrabold">{person.fullName}</h2>
                  <p className="text-xs text-slate-300">
                    {person.genderLabel} · Approx. {person.approximateAge} yrs
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <VerificationStatusBadge status={person.verificationStatus} />
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin Verified
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Last seen:</strong> {person.lastSeenArea} ({person.ward})
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Time: {formatDateTime(person.lastSeenAt)}
                  </p>
                  <p className="line-clamp-2 pt-1 text-slate-700">{person.clothingDescription}</p>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">Guardian contact hidden</span>
                  <Link
                    to={`/missing/${person.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details / Report Sighting
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
