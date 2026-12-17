import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
  AlertTriangle,
  Lightbulb,
  Droplets,
  Trash2,
  Construction,
} from 'lucide-react';
import { useApp } from '../app/AppContext';
import { BrandLogo } from '../components/ui/BrandLogo';

const CATEGORIES = [
  {
    name: 'Potholes',
    desc: 'Deep road craters & commuter hazards',
    icon: AlertTriangle,
  },
  {
    name: 'Damaged Roads',
    desc: 'Collapsed shoulders & cracked asphalt',
    icon: Construction,
  },
  {
    name: 'Broken Streetlights',
    desc: 'Dark pedestrian corridors & outages',
    icon: Lightbulb,
  },
  {
    name: 'Open Drainage',
    desc: 'Uncovered stormwater & manhole risks',
    icon: Droplets,
  },
  {
    name: 'Garbage & Debris',
    desc: 'Uncollected waste blocking footpaths',
    icon: Trash2,
  },
  {
    name: 'Verified Safety Alerts',
    desc: 'Admin-vetted missing-person sightings',
    icon: UserCheck,
  },
];

export function LandingPage() {
  const { issues, publicMissingCases, user } = useApp();

  const resolvedCount = issues.filter((i) => i.status === 'resolved').length;
  const criticalCount = issues.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length;
  const activeAlerts = publicMissingCases.filter((c) => c.verificationStatus === 'verified').length;

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-10 text-white shadow-elevated sm:px-10 sm:py-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Ready Civic Infrastructure &amp; Public Safety PWA
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl leading-[1.12]">
                Safer Roads, Faster Fixes,{' '}
                <span className="text-teal-400">Verified Community Care.</span>
              </h1>
              <p className="max-w-2xl text-sm text-slate-300 sm:text-base leading-relaxed">
                ROADWATCH empowers citizens to report potholes, damaged roads, broken streetlights,
                open drainage, and sanitation hazards with GPS and photos—while protecting missing-person
                reporting behind strict administrator verification.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-sm hover:bg-teal-400 transition-colors"
              >
                <Camera className="h-4 w-4" />
                Report Civic Issue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                <MapPin className="h-4 w-4 text-teal-300" />
                Explore Live Map
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-400/30 px-4 py-3 text-sm font-semibold text-teal-200 hover:bg-teal-500/10"
                >
                  Citizen Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Live Platform Snapshot Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-navy-950/70 p-5 backdrop-blur-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <BrandLogo />
                <span className="whitespace-nowrap shrink-0 rounded-full bg-teal-500/20 px-2.5 py-0.5 text-[11px] font-bold text-teal-300">
                  Phase 1 Demo Grid
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-navy-800/80 p-3.5">
                  <p className="text-xs text-slate-400">Tracked Issues</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                    {issues.length}
                  </p>
                </div>
                <div className="rounded-xl bg-navy-800/80 p-3.5">
                  <p className="text-xs text-slate-400">Resolved Cases</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-teal-400">
                    {resolvedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-navy-800/80 p-3.5">
                  <p className="text-xs text-slate-400">Open Critical</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-rose-400">
                    {criticalCount}
                  </p>
                </div>
                <div className="rounded-xl bg-navy-800/80 p-3.5">
                  <p className="text-xs text-slate-400">Verified Demo Alerts</p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-sky-300">
                    {activeAlerts}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-teal-500/10 px-3 py-2.5 text-xs text-teal-200 border border-teal-500/20">
                <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" />
                <span>EXIF metadata stripped client-side; sightings gated by admin review.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Categories Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900">What You Can Report &amp; Monitor</h2>
            <p className="text-sm text-slate-600">
              Structured civic workflows routed to municipal departments and verified moderators.
            </p>
          </div>
          <Link to="/issues" className="text-sm font-semibold text-teal-700 hover:underline">
            View all tracked complaints &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.name}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-teal-700">
                <cat.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-navy-900">{cat.name}</h3>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3-Step Workflow + Governance */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-teal-400">
            01
          </span>
          <h3 className="text-base font-bold text-navy-900">Capture &amp; Pin Location</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Snap a photo from mobile or desktop, strip EXIF tags automatically, get simulated AI
            category &amp; severity triage, and pin exact coordinates on OpenStreetMap.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-teal-400">
            02
          </span>
          <h3 className="text-base font-bold text-navy-900">Department Dispatch</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Administrators route complaints to Roads, Electrical, Drainage, or Sanitation teams.
            Department officers update repair stages live with transparent timelines.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-teal-400">
            03
          </span>
          <h3 className="text-base font-bold text-navy-900">Verified Missing-Person Care</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Missing-person reports and citizen sightings enter a private review queue first—never
            published until an authorized Administrator verifies the record.
          </p>
        </div>
      </section>

      {/* Quick Role Exploration Strip */}
      <section className="rounded-2xl border border-teal-200 bg-teal-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
            <CheckCircle2 className="h-4 w-4" />
            Ready to test every role?
          </div>
          <p className="text-sm text-navy-900 font-medium">
            Explore the Citizen Dashboard, Department Officer queue, Administrator verification
            console, or Live Analytics anytime using the Demo Role Switcher.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/dashboard"
            className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
          >
            Citizen Dashboard
          </Link>
          <Link
            to="/missing"
            className="rounded-xl border border-navy-900/20 bg-white px-4 py-2.5 text-xs font-bold text-navy-900 hover:bg-slate-100"
          >
            Missing Persons Portal
          </Link>
        </div>
      </section>
    </div>
  );
}
