import { ShieldAlert } from 'lucide-react';

export function SafetyDisclaimer() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-amber-950">
      <div className="flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
        <div className="space-y-1 text-xs leading-relaxed">
          <p className="font-bold text-sm text-amber-950">
            Fictional Demo Records &amp; Verification Safeguard
          </p>
          <p>
            All profiles shown below are <strong>synthetic fictional demo records</strong> for
            Phase 1 UI validation. Newly submitted missing-person reports and citizen sightings
            remain <strong>hidden from public view</strong> until verified by an Administrator.
          </p>
          <p className="font-medium text-amber-900">
            In a real emergency, contact local police or emergency services immediately—never
            confront or intervene directly.
          </p>
        </div>
      </div>
    </div>
  );
}
