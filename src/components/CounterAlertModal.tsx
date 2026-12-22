'use client';

import { BellRing, ShieldAlert, X } from 'lucide-react';
import type { Order } from '@/types/pharmacy';

interface CounterAlertModalProps {
  order: Order;
  onSelect: (reason: string, message: string) => void;
  onClose: () => void;
}

const PRESETS = [
  {
    reason: 'Blurry Parcha Photo',
    message:
      'Kripya Express Counter par aakar apna original parcha dikhayein — photo thoda dhundhla hai.',
  },
  {
    reason: 'Dosage / Strength Clarification',
    message:
      'Ek dawai ka power (mg) confirm karna hai. Kripya Express Counter par milein.',
  },
  {
    reason: 'Quantity Confirmation',
    message:
      'Strip quantity (half/full course) confirm karne ke liye kripya counter par milein.',
  },
  {
    reason: 'Prescription Required Check',
    message:
      'Pharmacist se doctor prescription verify karne ke liye kripya Express Counter par aayein.',
  },
];

export function CounterAlertModal({
  order,
  onSelect,
  onClose,
}: CounterAlertModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Flag customer to check phone or visit counter"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-amber-200 bg-amber-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Counter pe Milein
              </h3>
              <p className="text-xs text-amber-800">
                1-tap private ping for{' '}
                <span className="font-bold">{order.tokenNumber}</span> (
                {order.customerName})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 p-5">
          {PRESETS.map((preset) => (
            <button
              key={preset.reason}
              type="button"
              onClick={() => onSelect(preset.reason, preset.message)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-amber-400 hover:bg-amber-50/60"
            >
              <p className="text-sm font-bold text-slate-900">
                {preset.reason}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">{preset.message}</p>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-[11px] text-slate-600">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Public TV shows only:{' '}
            <strong className="text-slate-800">
              {order.tokenNumber} — Phone Check Karein
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
