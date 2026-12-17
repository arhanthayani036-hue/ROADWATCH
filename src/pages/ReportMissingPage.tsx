import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { z } from 'zod';
import { useApp } from '../app/AppContext';
import { LocationPicker } from '../components/map/LocationPicker';
import { SafetyDisclaimer } from '../components/missing/SafetyDisclaimer';
import { useToast } from '../components/ui/ToastProvider';
import { dataService } from '../services';
import { DEFAULT_MAP_CENTER, DEMO_WARDS } from '../utils/constants';
import { getFictionalMissingAvatar } from '../utils/demoPlaceholders';

const missingCaseSchema = z.object({
  fullName: z.string().min(3, 'Enter a fictional demo name (minimum 3 characters).'),
  approximateAge: z.number().min(1).max(120),
  lastSeenArea: z.string().min(4, 'Enter the last-seen area or landmark.'),
  physicalDescription: z.string().min(10, 'Provide physical description details.'),
  clothingDescription: z.string().min(6, 'Provide clothing details.'),
  guardianContactPrivate: z.string().min(5, 'Provide a private guardian contact for verification.'),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Confirm the fictional demo & verification acknowledgment.' }),
  }),
});

export function ReportMissingPage() {
  const { refreshAll } = useApp();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [ageGroup, setAgeGroup] = useState('Adult (18–64)');
  const [approximateAge, setApproximateAge] = useState(32);
  const [genderLabel, setGenderLabel] = useState('Female');
  const [lastSeenArea, setLastSeenArea] = useState('');
  const [ward, setWard] = useState<string>(DEMO_WARDS[0]);
  const [lastSeenAt, setLastSeenAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [latitude, setLatitude] = useState(DEFAULT_MAP_CENTER[0]);
  const [longitude, setLongitude] = useState(DEFAULT_MAP_CENTER[1]);
  const [physicalDescription, setPhysicalDescription] = useState('');
  const [clothingDescription, setClothingDescription] = useState('');
  const [guardianContactPrivate, setGuardianContactPrivate] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = missingCaseSchema.safeParse({
      fullName,
      approximateAge: Number(approximateAge),
      lastSeenArea,
      physicalDescription,
      clothingDescription,
      guardianContactPrivate,
      consentAccepted,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      const initials = fullName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2);

      const created = await dataService.submitMissingCase({
        fullName: fullName.includes('Demo') ? fullName : `${fullName} (Fictional Demo)`,
        ageGroup,
        approximateAge: Number(approximateAge),
        genderLabel,
        lastSeenArea,
        ward,
        lastSeenLatitude: latitude,
        lastSeenLongitude: longitude,
        lastSeenAt: new Date(lastSeenAt).toISOString(),
        physicalDescription,
        clothingDescription,
        avatarDataUrl: getFictionalMissingAvatar(initials || 'DM', Math.floor(Math.random() * 4)),
        guardianContactPrivate,
      });

      await refreshAll();
      pushToast({
        title: `Report Queued (${created.caseCode})`,
        description:
          'Held in Pending Verification. Switch to Admin Demo role to approve and publish.',
        tone: 'success',
      });
      navigate('/missing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/missing"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Missing Persons Portal
      </Link>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Gated Safety Intake (Demo Mode)
        </p>
        <h1 className="text-2xl font-extrabold text-navy-900">Submit Missing-Person Report</h1>
        <p className="mt-1 text-sm text-slate-600">
          New reports require Administrator verification before becoming visible on the public board.
          Do not enter real personal information during Phase 1 Demo Mode.
        </p>
      </div>

      <SafetyDisclaimer />

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="mp-name" className="block text-xs font-semibold text-navy-900 mb-1">
              Fictional Subject Name
            </label>
            <input
              id="mp-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Arjun Demo-05"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="mp-guardian" className="block text-xs font-semibold text-navy-900 mb-1">
              Guardian / Reporter Contact (Private — Admin Only)
            </label>
            <input
              id="mp-guardian"
              type="text"
              value={guardianContactPrivate}
              onChange={(e) => setGuardianContactPrivate(e.target.value)}
              placeholder="Demo phone or email"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mp-agegroup" className="block text-xs font-semibold text-navy-900 mb-1">
              Age Group
            </label>
            <select
              id="mp-agegroup"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option>Child (0–12)</option>
              <option>Teen / Youth (13–17)</option>
              <option>Adult (18–64)</option>
              <option>Senior Citizen (65+)</option>
            </select>
          </div>

          <div>
            <label htmlFor="mp-age" className="block text-xs font-semibold text-navy-900 mb-1">
              Approximate Age
            </label>
            <input
              id="mp-age"
              type="number"
              min={1}
              max={120}
              value={approximateAge}
              onChange={(e) => setApproximateAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="mp-gender" className="block text-xs font-semibold text-navy-900 mb-1">
              Gender
            </label>
            <select
              id="mp-gender"
              value={genderLabel}
              onChange={(e) => setGenderLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option>Female</option>
              <option>Male</option>
              <option>Non-binary / Other</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mp-area" className="block text-xs font-semibold text-navy-900 mb-1">
              Last Seen Area / Landmark
            </label>
            <input
              id="mp-area"
              type="text"
              value={lastSeenArea}
              onChange={(e) => setLastSeenArea(e.target.value)}
              placeholder="e.g., Central Bus Terminal Gate 2"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="mp-ward" className="block text-xs font-semibold text-navy-900 mb-1">
              Ward / Zone
            </label>
            <select
              id="mp-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              {DEMO_WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mp-time" className="block text-xs font-semibold text-navy-900 mb-1">
              Last Seen Date &amp; Time
            </label>
            <input
              id="mp-time"
              type="datetime-local"
              value={lastSeenAt}
              onChange={(e) => setLastSeenAt(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="mp-phys" className="block text-xs font-semibold text-navy-900 mb-1">
            Physical Characteristics (Synthetic Demo Description)
          </label>
          <textarea
            id="mp-phys"
            rows={2}
            value={physicalDescription}
            onChange={(e) => setPhysicalDescription(e.target.value)}
            placeholder="Height, hair, eyewear, or distinguishing traits..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="mp-cloth" className="block text-xs font-semibold text-navy-900 mb-1">
            Last Seen Clothing
          </label>
          <input
            id="mp-cloth"
            type="text"
            value={clothingDescription}
            onChange={(e) => setClothingDescription(e.target.value)}
            placeholder="e.g., Teal jacket, dark trousers, canvas backpack"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-navy-900">
            Last Seen Location Pin (OpenStreetMap)
          </p>
          <LocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng, label) => {
              setLatitude(lat);
              setLongitude(lng);
              if (label && !lastSeenArea) setLastSeenArea(label);
            }}
          />
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-navy-50 p-3.5 text-xs text-navy-900">
          <input
            id="mp-consent"
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 rounded text-teal-600"
          />
          <label htmlFor="mp-consent" className="leading-relaxed cursor-pointer">
            I confirm this is a <strong>fictional demo record</strong> for testing ROADWATCH&apos;s
            administrator verification workflow, contains no real personal PII, and will stay
            hidden from public view until verified.
          </label>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
          <span>
            A stylized fictional SVG silhouette avatar will be generated automatically for demo safety.
          </span>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          <ShieldCheck className="h-4 w-4 text-teal-400" />
          {submitting ? 'Submitting...' : 'Submit for Administrator Verification'}
        </button>
      </form>
    </div>
  );
}
