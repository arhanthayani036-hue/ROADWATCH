import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Sparkles, WifiOff, UploadCloud, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { useApp } from '../app/AppContext';
import { LocationPicker } from '../components/map/LocationPicker';
import { PhotoCapture } from '../components/media/PhotoCapture';
import { SeverityBadge } from '../components/ui/Badges';
import { useToast } from '../components/ui/ToastProvider';
import { useOfflineQueue } from '../hooks/useOfflineQueue';
import { aiAnalyzer, dataService } from '../services';
import type { AITriageSuggestion, IssueCategory, IssueSeverity } from '../types/civic';
import { CATEGORY_LABELS, DEFAULT_MAP_CENTER, DEMO_WARDS } from '../utils/constants';
import { getCivicIssuePlaceholderImage } from '../utils/demoPlaceholders';

const issueSchema = z.object({
  title: z.string().min(6, 'Provide a concise summary title (at least 6 characters).'),
  description: z.string().min(12, 'Describe the hazard details (at least 12 characters).'),
  addressLabel: z.string().min(4, 'Enter a street, landmark, or area label.'),
  photoDataUrl: z.string().min(1, 'Attach a photo or use the Demo Sample Image.'),
});

export function ReportIssuePage() {
  const { refreshAll } = useApp();
  const { pushToast } = useToast();
  const { isOnline, queue, enqueueDraft, removeDraft } = useOfflineQueue();
  const navigate = useNavigate();

  const [category, setCategory] = useState<IssueCategory>('pothole');
  const [severity, setSeverity] = useState<IssueSeverity>('high');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [addressLabel, setAddressLabel] = useState('MG Road & Brigade Junction');
  const [ward, setWard] = useState<string>(DEMO_WARDS[0]);
  const [latitude, setLatitude] = useState(DEFAULT_MAP_CENTER[0]);
  const [longitude, setLongitude] = useState(DEFAULT_MAP_CENTER[1]);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiTriage, setAiTriage] = useState<AITriageSuggestion | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const runSimulatedAI = async (fileName?: string, overrideCategory?: IssueCategory) => {
    setAnalyzing(true);
    try {
      const suggestion = await aiAnalyzer.analyzeCivicPhoto({
        fileName,
        hintCategory: overrideCategory ?? category,
        description: `${title} ${description}`,
      });
      setAiTriage(suggestion);
      setCategory(suggestion.suggestedCategory);
      setSeverity(suggestion.suggestedSeverity);
    } finally {
      setAnalyzing(false);
    }
  };

  const handlePhotoChange = (dataUrl: string, fileName?: string) => {
    setPhotoDataUrl(dataUrl);
    if (dataUrl) {
      void runSimulatedAI(fileName);
    } else {
      setAiTriage(undefined);
    }
  };

  const handleUseSamplePhoto = () => {
    const sample = getCivicIssuePlaceholderImage(category, `${CATEGORY_LABELS[category]} Sample`);
    setPhotoDataUrl(sample);
    if (!title) {
      setTitle(`Reported ${CATEGORY_LABELS[category].toLowerCase()} near ${addressLabel}`);
    }
    if (!description) {
      setDescription(
        `Citizen demo report highlighting a ${CATEGORY_LABELS[category].toLowerCase()} requiring municipal inspection.`
      );
    }
    void runSimulatedAI(`${category}_sample.jpg`, category);
  };

  const handleSubmit = async (e: React.FormEvent, forceOfflineDraft = false) => {
    e.preventDefault();
    setError(null);

    const parsed = issueSchema.safeParse({
      title,
      description,
      addressLabel,
      photoDataUrl,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    const payload = {
      title,
      description,
      category,
      severity,
      latitude,
      longitude,
      addressLabel,
      ward,
      photoDataUrl,
      aiTriage,
    };

    if (!isOnline || forceOfflineDraft) {
      await enqueueDraft(payload);
      pushToast({
        title: 'Saved to Offline Draft Queue',
        description: 'Draft stored in IndexedDB and ready to sync when online.',
        tone: 'info',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await dataService.createIssue(payload);
      await refreshAll();
      pushToast({
        title: `Issue Submitted (${created.trackingCode})`,
        description: 'Your geo-tagged civic report is now live on the map.',
        tone: 'success',
      });
      navigate(`/issues/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit issue.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncDraft = async (draftId: string) => {
    const item = queue.find((d) => d.id === draftId);
    if (!item) return;
    const created = await dataService.createIssue(item.input);
    await removeDraft(draftId);
    await refreshAll();
    pushToast({
      title: `Synced Draft (${created.trackingCode})`,
      tone: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          Citizen Reporting Pipeline
        </p>
        <h1 className="text-2xl font-extrabold text-navy-900">Report a Civic Issue</h1>
        <p className="mt-1 text-sm text-slate-600">
          Capture photo evidence, review simulated AI severity triage, and pin the exact OpenStreetMap location.
        </p>
      </div>

      {/* Offline Draft Queue Viewer */}
      {queue.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-amber-950">
              Offline Draft Queue ({queue.length})
            </h2>
            <span className="text-xs text-amber-800">
              {isOnline ? 'Connection restored — ready to sync' : 'Offline — stored locally'}
            </span>
          </div>
          <div className="space-y-2">
            {queue.map((draft) => (
              <div
                key={draft.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 border border-amber-200"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-navy-900">{draft.input.title}</p>
                  <p className="text-[11px] text-slate-500">{draft.input.addressLabel}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!isOnline}
                    onClick={() => void handleSyncDraft(draft.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeDraft(draft.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                    aria-label="Discard draft"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e, false)}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7"
      >
        <PhotoCapture
          value={photoDataUrl}
          onChange={handlePhotoChange}
          onUseSample={handleUseSamplePhoto}
          label="1. Upload or Capture Hazard Photo"
        />

        {/* Simulated Gemini AI Triage Preview */}
        {(analyzing || aiTriage) && (
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-900">
                <Sparkles className="h-4 w-4 text-teal-600" />
                {analyzing ? 'Running Simulated AI Vision Triage...' : aiTriage?.modelLabel}
              </div>
              {aiTriage && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-teal-800 border border-teal-200">
                  Confidence: {Math.round(aiTriage.confidence * 100)}%
                </span>
              )}
            </div>
            {aiTriage && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                <span>Suggested:</span>
                <span className="font-bold text-navy-900">
                  {CATEGORY_LABELS[aiTriage.suggestedCategory]}
                </span>
                <SeverityBadge severity={aiTriage.suggestedSeverity} />
                <p className="w-full text-slate-600 pt-0.5">{aiTriage.summary}</p>
              </div>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="issue-category" className="block text-sm font-semibold text-navy-900 mb-1">
              2. Issue Category
            </label>
            <select
              id="issue-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as IssueCategory)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            >
              {(Object.keys(CATEGORY_LABELS) as IssueCategory[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="issue-severity" className="block text-sm font-semibold text-navy-900 mb-1">
              Severity Level
            </label>
            <select
              id="issue-severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="low">Low — Minor inconvenience</option>
              <option value="medium">Medium — Moderate obstruction</option>
              <option value="high">High — Urgent commuter hazard</option>
              <option value="critical">Critical — Immediate danger</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="issue-title" className="block text-sm font-semibold text-navy-900 mb-1">
            3. Short Issue Title
          </label>
          <input
            id="issue-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Waterlogged pothole blocking left turn lane"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="issue-desc" className="block text-sm font-semibold text-navy-900 mb-1">
            Detailed Description
          </label>
          <textarea
            id="issue-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe dimensions, traffic impact, or nearby school/transit landmarks..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="issue-addr" className="block text-sm font-semibold text-navy-900 mb-1">
              4. Street / Landmark Label
            </label>
            <input
              id="issue-addr"
              type="text"
              value={addressLabel}
              onChange={(e) => setAddressLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="issue-ward" className="block text-sm font-semibold text-navy-900 mb-1">
              Municipal Ward
            </label>
            <select
              id="issue-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            >
              {DEMO_WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-navy-900">5. Pin Exact Location (OpenStreetMap)</p>
          <LocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng, label) => {
              setLatitude(lat);
              setLongitude(lng);
              if (label) setAddressLabel(label);
            }}
          />
        </div>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={(e) => void handleSubmit(e, true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
          >
            <WifiOff className="h-4 w-4 text-slate-500" />
            Save as Offline Draft
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting Report...' : 'Submit Civic Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
