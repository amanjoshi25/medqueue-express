'use client';

import { useState } from 'react';
import { RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageZoomModalProps {
  src: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export function ImageZoomModal({
  src,
  title,
  subtitle,
  onClose,
}: ImageZoomModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Prescription image zoom viewer"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white">
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
            aria-label="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-12 text-center text-xs font-bold tabular-nums text-emerald-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
            aria-label="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="rounded-xl bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
            aria-label="Rotate image"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-1 rounded-xl bg-rose-600/90 p-2 text-white hover:bg-rose-600"
            aria-label="Close viewer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-auto rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={title}
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg)`,
            transformOrigin: 'center center',
          }}
          className="max-h-[78vh] w-auto rounded-lg bg-white shadow-2xl transition-transform duration-150"
        />
      </div>
    </div>
  );
}
