import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Lock, MapPin, Send, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { useApp } from '../app/AppContext';
import { LocationPicker } from '../components/map/LocationPicker';
import { createMissingAlertIcon } from '../components/map/MapMarkers';
import { PhotoCapture } from '../components/media/PhotoCapture';
import { SafetyDisclaimer } from '../components/missing/SafetyDisclaimer';
import { VerificationStatusBadge } from '../components/ui/Badges';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/ToastProvider';
import { dataService } from '../services';
import { formatDateTime } from '../utils/formatters';

const sightingSchema = z.object({
  locationLabel: z.string().min(4, 'Enter the area or landmark of the sighting.'),
  description: z.string().min(10, 'Provide useful observation details (minimum 10 characters).'),
  reporterContactPrivate: z.string().min(5, 'Provide a contact phone or email for verifiers.'),
});

export function MissingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { publicMissingCases, allMissingCases, user, refreshAll } = useApp();
  const { pushToast } = useToast();

  // Admins can view unverified cases too; citizens only see verified/located public cases
  const person =
    user?.role === 'admin'
      ? allMissingCases.find((c) => c.id === id || c.caseCode === id)
      : publicMissingCases.find((c) => c.id === id || c.caseCode === id);

  const [locationLabel, setLocationLabel] = useState('');
  const [observedAt, setObservedAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [description, setDescription] = useState('');
  const [reporterContactPrivate, setReporterContactPrivate] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [lat, setLat] = useState(person?.lastSeenLatitude ?? 12.9716);
  const [lng, setLng] = useState(person?.lastSeenLongitude ?? 77.5946);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!person) {
    return (
      <EmptyState
        title="Verified alert not found"
        description="This record may still be pending administrator verification or does not exist."
        action={
          <Link to="/missing" className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white">
            Back to Missing Persons
          </Link>
        }
      />
    );
  }

  const handleSightingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = sightingSchema.safeParse({
      locationLabel,
      description,
      reporterContactPrivate,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    await dataService.submitSighting({
      caseId: person.id,
      observedAt: new Date(observedAt).toISOString(),
      locationLabel,
      latitude: lat,
      longitude: lng,
      description,
      photoDataUrl: photoDataUrl || undefined,
      reporterContactPrivate,
    });
    await refreshAll();
    setSubmitted(true);
    setLocationLabel('');
    setDescription('');
    setPhotoDataUrl('');
    pushToast({
      title: 'Confidential Sighting Queued',
      description: 'Sent to Administrator verification queue (hidden from public view).',
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/missing"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Verified Alerts
        </Link>
        <span className="rounded-lg bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-teal-300">
          {person.caseCode} · FICTIONAL DEMO
        </span>
      </div>

      <SafetyDisclaimer />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Case Profile */}
        <div className="space-y-5 lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
            <div className="flex flex-col sm:flex-row items-start gap-5 bg-navy-900 p-5 text-white">
              <img
                src={person.avatarDataUrl}
                alt={person.fullName}
                className="h-32 w-32 rounded-2xl object-cover border-2 border-teal-400/50 shrink-0"
              />
              <div className="space-y-2">
                <VerificationStatusBadge status={person.verificationStatus} />
                <h1 className="text-xl font-extrabold">{person.fullName}</h1>
                <p className="text-xs text-slate-300">
                  {person.genderLabel} · {person.ageGroup} (Approx. {person.approximateAge} yrs)
                </p>
                {person.verifiedBy && (
                  <p className="inline-flex items-center gap-1 text-[11px] text-teal-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified by {person.verifiedBy}
                  </p>
                )}
              </div>
            </div>

            <div className="p-5 space-y-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5 space-y-1">
                <p className="flex items-center gap-1.5 font-bold text-navy-900 text-xs">
                  <MapPin className="h-4 w-4 text-teal-600" />
                  Last Seen Location
                </p>
                <p className="text-sm font-semibold text-navy-900">{person.lastSeenArea}</p>
                <p className="text-xs text-slate-500">
                  {person.ward} · {formatDateTime(person.lastSeenAt)}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Physical Description
                </h2>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {person.physicalDescription}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Last Known Clothing
                </h2>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {person.clothingDescription}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                <Lock className="h-4 w-4 text-navy-700 shrink-0" />
                <span>
                  Guardian &amp; witness contact details are encrypted/restricted to verified
                  Administrators.
                </span>
              </div>
            </div>
          </div>

          <div className="h-60 overflow-hidden rounded-2xl border border-slate-200 shadow-card">
            <MapContainer
              center={[person.lastSeenLatitude, person.lastSeenLongitude]}
              zoom={14}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker
                position={[person.lastSeenLatitude, person.lastSeenLongitude]}
                icon={createMissingAlertIcon()}
              />
            </MapContainer>
          </div>
        </div>

        {/* Confidential Sighting Submission Form */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Eye className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-navy-900">
                  Report a Confidential Sighting
                </h2>
                <p className="text-xs text-slate-500">
                  Leads are visible only to Administrators—never published publicly.
                </p>
              </div>
            </div>

            {submitted && (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-xs text-teal-900">
                Thank you. Your sighting lead is queued under <strong>Pending Review</strong> in the
                Administrator Console. Switch to the <strong>Admin</strong> demo role to inspect it.
              </div>
            )}

            <form onSubmit={(e) => void handleSightingSubmit(e)} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="sig-loc" className="block text-xs font-semibold text-navy-900 mb-1">
                    Sighting Area / Landmark
                  </label>
                  <input
                    id="sig-loc"
                    type="text"
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    placeholder="e.g., Outside Metro Gate C"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="sig-time" className="block text-xs font-semibold text-navy-900 mb-1">
                    Observed Date &amp; Time
                  </label>
                  <input
                    id="sig-time"
                    type="datetime-local"
                    value={observedAt}
                    onChange={(e) => setObservedAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sig-desc" className="block text-xs font-semibold text-navy-900 mb-1">
                  Observation Details
                </label>
                <textarea
                  id="sig-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Direction of travel, clothing observed, condition..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="sig-contact" className="block text-xs font-semibold text-navy-900 mb-1">
                  Your Contact (Private — Verifiers Only)
                </label>
                <input
                  id="sig-contact"
                  type="text"
                  value={reporterContactPrivate}
                  onChange={(e) => setReporterContactPrivate(e.target.value)}
                  placeholder="Demo phone or email"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <PhotoCapture
                value={photoDataUrl}
                onChange={(url) => setPhotoDataUrl(url)}
                label="Optional Sighting Photo (EXIF Stripped)"
              />

              <div>
                <p className="mb-1.5 text-xs font-semibold text-navy-900">
                  Pin Sighting Coordinates (Private to Admins)
                </p>
                <LocationPicker
                  latitude={lat}
                  longitude={lng}
                  onChange={(nextLat, nextLng, label) => {
                    setLat(nextLat);
                    setLng(nextLng);
                    if (label && !locationLabel) setLocationLabel(label);
                  }}
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-bold text-white hover:bg-navy-800"
              >
                <Send className="h-4 w-4 text-teal-400" />
                Submit Confidential Sighting
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
