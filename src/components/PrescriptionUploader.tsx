'use client';

import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  FileImage,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_PARCHA_DATA_URL } from '@/data/medicines';

interface PrescriptionUploaderProps {
  prescriptionImage?: string;
  prescriptionNote: string;
  disabled?: boolean;
  onImageChange: (dataUrl: string | undefined) => void;
  onNoteChange: (note: string) => void;
}

const QUICK_NOTES = [
  '1 strip each',
  'Half course',
  'Same salt OK if unavailable',
  'Call if unclear',
];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Could not read file'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Failed to load image'));
    reader.readAsDataURL(file);
  });
}

export function PrescriptionUploader({
  prescriptionImage,
  prescriptionNote,
  disabled = false,
  onImageChange,
  onNoteChange,
}: PrescriptionUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a clear JPG, PNG, or WebP photo of your parcha.');
      return;
    }
    setError(null);
    try {
      const compressed = await compressImageFile(file);
      onImageChange(compressed);
    } catch {
      setError('Could not process that photo. Please try another image.');
    }
  };

  const appendQuickNote = (chip: string) => {
    const trimmed = prescriptionNote.trim();
    if (!trimmed) {
      onNoteChange(chip);
    } else if (!trimmed.toLowerCase().includes(chip.toLowerCase())) {
      onNoteChange(`${trimmed} • ${chip}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Upload Doctor&apos;s Parcha (Prescription)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Take a clear photo in good light. Our pharmacist will pack your
              medicines & send the auto-bill with flat 15% OFF.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          disabled={disabled}
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          disabled={disabled}
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {prescriptionImage ? (
          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40">
            <div className="flex items-center justify-between border-b border-emerald-200/70 bg-emerald-50 px-3.5 py-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Parcha attached & ready
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  Replace
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onImageChange(undefined)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              </div>
            </div>
            <div className="flex justify-center bg-slate-900/5 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={prescriptionImage}
                alt="Uploaded prescription preview"
                className="max-h-72 w-auto rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
              />
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (!disabled) void handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
              isDragging
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-slate-300 bg-slate-50/70 hover:border-emerald-400 hover:bg-emerald-50/30'
            }`}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <FileImage className="h-6 w-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">
              Snap or Upload Prescription Photo
            </p>
            <p className="mt-1 text-xs text-slate-500">
              JPG, PNG supported • Auto-compressed for fast upload
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
              >
                <Camera className="h-4 w-4" />
                Open Camera
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                Choose from Gallery
              </button>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onImageChange(SAMPLE_PARCHA_DATA_URL)}
              className="mt-4 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100 disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" />
              Try Sample Demo Parcha (Quick Pitch)
            </button>
          </div>
        )}

        {error && (
          <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        {/* Quick Note Input */}
        <div className="mt-4">
          <label
            htmlFor="parcha-note"
            className="mb-1.5 block text-xs font-bold text-slate-700"
          >
            Quick Instructions for Pharmacist{' '}
            <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            id="parcha-note"
            rows={2}
            disabled={disabled}
            value={prescriptionNote}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="e.g., 1 strip each, half course, or call if brand unavailable..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none disabled:opacity-50"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_NOTES.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={disabled}
                onClick={() => appendQuickNote(chip)}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
