import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Layers, PlusCircle } from 'lucide-react';
import { useApp } from '../app/AppContext';
import { CivicMap } from '../components/map/CivicMap';
import type { IssueCategory, IssueStatus } from '../types/civic';
import { CATEGORY_LABELS, STATUS_META } from '../utils/constants';

export function LiveMapPage() {
  const { issues, publicMissingCases } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [showIssuesLayer, setShowIssuesLayer] = useState(true);
  const [showMissingLayer, setShowMissingLayer] = useState(true);

  const filteredIssues = useMemo(
    () =>
      issues.filter((i) => {
        if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
        if (statusFilter !== 'all' && i.status !== statusFilter) return false;
        return true;
      }),
    [issues, categoryFilter, statusFilter]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            OpenStreetMap Spatial Grid
          </p>
          <h1 className="text-2xl font-extrabold text-navy-900">Live Civic &amp; Safety Map</h1>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
        >
          <PlusCircle className="h-4 w-4" />
          Report Hazard Here
        </Link>
      </div>

      {/* Filters & Layer Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-900">
            <Filter className="h-3.5 w-3.5 text-teal-600" />
            Filters:
          </span>

          <select
            aria-label="Filter map by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900"
          >
            <option value="all">All Categories</option>
            {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter map by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900"
          >
            <option value="all">All Statuses</option>
            {(Object.keys(STATUS_META) as IssueStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_META[st].label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Layers className="h-3.5 w-3.5" />
            Layers:
          </span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showIssuesLayer}
              onChange={(e) => setShowIssuesLayer(e.target.checked)}
              className="rounded text-teal-600"
            />
            <span>Civic Issues ({filteredIssues.length})</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showMissingLayer}
              onChange={(e) => setShowMissingLayer(e.target.checked)}
              className="rounded text-teal-600"
            />
            <span>
              Verified Missing Alerts (
              {publicMissingCases.filter((c) => c.verificationStatus === 'verified').length})
            </span>
          </label>
        </div>
      </div>

      {/* Interactive Leaflet Map */}
      <CivicMap
        issues={filteredIssues}
        missingCases={publicMissingCases}
        showIssues={showIssuesLayer}
        showMissing={showMissingLayer}
        heightClass="h-[520px] sm:h-[580px]"
      />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span className="font-bold text-navy-900">Marker Legend:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Critical Issue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-600" /> High Severity
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> Medium Severity
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-600" /> Resolved Issue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-navy-900 ring-2 ring-teal-400" /> Verified
          Missing Alert
        </span>
      </div>
    </div>
  );
}
