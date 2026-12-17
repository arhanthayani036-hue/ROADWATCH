import { useMemo } from 'react';
import { BarChart3, CheckCircle2, Clock, ShieldCheck, TrendingUp } from 'lucide-react';
import { useApp } from '../app/AppContext';
import type { IssueCategory, IssueStatus } from '../types/civic';
import { CATEGORY_LABELS, DEMO_WARDS, STATUS_META } from '../utils/constants';

export function AnalyticsPage() {
  const { issues, allMissingCases, sightings } = useApp();

  const metrics = useMemo(() => {
    const total = issues.length;
    const resolved = issues.filter((i) => i.status === 'resolved').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const totalUpvotes = issues.reduce((acc, i) => acc + i.upvotes, 0);

    const byCategory = (Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((cat) => ({
      key: cat,
      label: CATEGORY_LABELS[cat],
      count: issues.filter((i) => i.category === cat).length,
    }));

    const byStatus = (Object.keys(STATUS_META) as IssueStatus[]).map((st) => ({
      key: st,
      label: STATUS_META[st].label,
      hex: STATUS_META[st].hex,
      count: issues.filter((i) => i.status === st).length,
    }));

    const byWard = DEMO_WARDS.map((w) => {
      const wardIssues = issues.filter((i) => i.ward === w);
      return {
        ward: w,
        total: wardIssues.length,
        resolved: wardIssues.filter((i) => i.status === 'resolved').length,
        critical: wardIssues.filter((i) => i.severity === 'critical').length,
      };
    });

    return { total, resolved, resolutionRate, totalUpvotes, byCategory, byStatus, byWard };
  }, [issues]);

  const maxCatCount = Math.max(1, ...metrics.byCategory.map((c) => c.count));

  // Synthetic 7-day trend anchored with live total count
  const trendPoints = [3, 5, 4, 7, 6, Math.max(4, metrics.total - 1), metrics.total];
  const maxTrend = Math.max(8, ...trendPoints);
  const svgPoints = trendPoints
    .map((val, idx) => {
      const x = 20 + idx * 56;
      const y = 120 - (val / maxTrend) * 90;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Civic Intelligence (Live Demo Store)
        </p>
        <h1 className="text-2xl font-extrabold text-navy-900">Platform Analytics &amp; Trends</h1>
      </div>

      {/* Top KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Total Civic Reports <BarChart3 className="h-4 w-4 text-navy-700" />
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">
            {metrics.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">{metrics.totalUpvotes} citizen confirmations</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Resolution Rate <CheckCircle2 className="h-4 w-4 text-teal-600" />
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-teal-700">
            {metrics.resolutionRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.resolved} of {metrics.total} resolved
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Avg. Triage Response <Clock className="h-4 w-4 text-sky-600" />
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">4.2h</p>
          <p className="mt-1 text-xs text-slate-500">Demo benchmark target: &lt; 6h</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <p className="text-xs font-semibold text-slate-500 flex items-center justify-between">
            Safety Verification Gate <ShieldCheck className="h-4 w-4 text-teal-600" />
          </p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">
            {allMissingCases.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{sightings.length} confidential sightings</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Category Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6 space-y-4">
          <h2 className="text-base font-extrabold text-navy-900">Reports by Issue Category</h2>
          <div className="space-y-3">
            {metrics.byCategory.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-navy-900">{item.label}</span>
                  <span className="tabular-nums text-slate-600">{item.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-500"
                    style={{ width: `${(item.count / maxCatCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Day SVG Trend + Status Funnel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-navy-900">7-Day Civic Intake Trend</h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
              <TrendingUp className="h-4 w-4" /> Demo Velocity
            </span>
          </div>

          <svg viewBox="0 0 380 140" className="w-full h-36 overflow-visible">
            <line x1="15" y1="120" x2="365" y2="120" stroke="#E2E8F0" strokeWidth="1.5" />
            <polyline
              fill="none"
              stroke="#0D9488"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={svgPoints}
            />
            {trendPoints.map((val, idx) => {
              const cx = 20 + idx * 56;
              const cy = 120 - (val / maxTrend) * 90;
              return (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#0B1F3A" stroke="#14B8A6" strokeWidth="2" />
                  <text
                    x={cx}
                    y="135"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                  >{`D-${6 - idx}`}</text>
                </g>
              );
            })}
          </svg>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pipeline Status Distribution
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-3">
              {metrics.byStatus.map((st) => (
                <div key={st.key} className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <p className="text-lg font-extrabold tabular-nums" style={{ color: st.hex }}>
                    {st.count}
                  </p>
                  <p className="text-xs font-semibold text-slate-600">{st.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ward Summary Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-extrabold text-navy-900">Ward-Level Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-bold">Municipal Ward</th>
                <th className="px-5 py-3 font-bold">Total Reports</th>
                <th className="px-5 py-3 font-bold">Critical Open</th>
                <th className="px-5 py-3 font-bold">Resolved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.byWard.map((row) => (
                <tr key={row.ward} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-navy-900">{row.ward}</td>
                  <td className="px-5 py-3 tabular-nums">{row.total}</td>
                  <td className="px-5 py-3 tabular-nums text-rose-600 font-bold">{row.critical}</td>
                  <td className="px-5 py-3 tabular-nums text-teal-700 font-bold">{row.resolved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
