import React, { useRef, useState } from 'react';
import { Camera, ShieldCheck, Sparkles, Upload, X } from 'lucide-react';
import { sanitizeAndCompressImage } from '../../utils/imageSanitizer';

interface PhotoCaptureProps {
  value: string;
  onChange: (dataUrl: string, fileName?: string) => void;
  onUseSample?: () => void;
  label?: string;
  helperText?: string;
}

export function PhotoCapture({
  value,
  onChange,
  onUseSample,
  label = 'Evidence Photo',
  helperText = 'JPG, PNG, or WebP up to 8 MB. EXIF GPS/device metadata is stripped client-side.',
}: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exifBadge, setExifBadge] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setProcessing(true);
    try {
      const sanitized = await sanitizeAndCompressImage(file);
      setExifBadge(sanitized.exifStripped);
      onChange(sanitized.dataUrl, sanitized.originalName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setProcessing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-navy-900">{label}</label>
        {onUseSample && (
          <button
            type="button"
            onClick={onUseSample}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-100 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Use Demo Sample Image
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
      />

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-navy-950">
          <img
            src={value}
            alt="Uploaded preview"
            className="h-52 w-full object-cover"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 bg-navy-900/95 px-3 py-2 text-xs text-slate-200">
            <span className="inline-flex items-center gap-1.5 text-teal-300 font-medium">
              <ShieldCheck className="h-4 w-4" />
              {exifBadge ? 'Compressed & EXIF Metadata Stripped' : 'Sanitized Preview Ready'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="rounded-md bg-white/10 px-2.5 py-1 font-medium hover:bg-white/20"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => {
                  setExifBadge(false);
                  onChange('');
                }}
                className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-1 text-rose-200 hover:bg-rose-500/30"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 px-4 py-8 text-center hover:border-teal-500 hover:bg-teal-50/30 transition-colors"
        >
          <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-teal-400">
            {processing ? (
              <Upload className="h-5 w-5 animate-bounce" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
          </div>
          <p className="text-sm font-semibold text-navy-900">
            {processing ? 'Sanitizing & stripping EXIF...' : 'Tap to Capture Photo or Upload Image'}
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">{helperText}</p>
        </button>
      )}

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}
