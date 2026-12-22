'use client';

import { CheckCircle2, FileSpreadsheet, Sparkles, UploadCloud, X } from 'lucide-react';

interface MargImportModalProps {
  onClose: () => void;
}

export function MargImportModal({ onClose }: MargImportModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Future Marg ERP Excel and CSV import preview"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 bg-emerald-900 px-5 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700">
              <FileSpreadsheet className="h-5 w-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold">
                  Import Marg ERP Excel / CSV
                </h3>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900 uppercase">
                  Phase 2
                </span>
              </div>
              <p className="mt-0.5 text-xs text-emerald-100">
                Nightly or 1-click stock sync with existing Kanpur billing
                software.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-6 text-center">
            <UploadCloud className="h-9 w-9 text-emerald-600" />
            <p className="mt-2 text-sm font-bold text-slate-900">
              Drop Marg ERP Export (.xlsx / .csv)
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Automatically maps columns without changing your store&apos;s billing
              habit.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Sample Column Mapping Preview
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ['ITEM_NAME', 'Brand Name'],
                ['COMP_SALT', 'Exact Salt Composition'],
                ['PACK', 'Pack Size'],
                ['MRP', 'MRP (₹) → Auto 15% OFF'],
                ['CL_STK', 'In Stock / Out of Stock'],
                ['RACK_NO', 'Helper Picking Slip Rack'],
              ].map(([src, dest]) => (
                <div
                  key={src}
                  className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 border border-slate-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 truncate">
                    <span className="font-mono text-[10px] font-bold text-slate-500">
                      {src}
                    </span>
                    <span className="mx-1 text-slate-300">→</span>
                    <span className="font-semibold text-slate-800">{dest}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Why this matters:</strong> Phase 1 starts zero-friction
              with instant 1-click toggles. When approved, we plug in your Marg
              ERP / Busy CSV export directly via{' '}
              <span className="font-mono text-[11px]">IInventoryRepository</span>.
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            Got it (Close Preview)
          </button>
        </div>
      </div>
    </div>
  );
}
