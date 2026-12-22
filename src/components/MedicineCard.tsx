'use client';

import {
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { Medicine } from '@/types/pharmacy';
import { formatINR, getDiscountedPrice } from '@/utils/billing';

interface MedicineCardProps {
  medicine: Medicine;
  quantity: number;
  discountPercent: number;
  disabled?: boolean;
  sameSaltCount?: number;
  onAdd: (medicine: Medicine) => void;
  onUpdateQty: (medicineId: string, qty: number) => void;
  onFindSameSalt?: (saltComposition: string) => void;
}

export function MedicineCard({
  medicine,
  quantity,
  discountPercent,
  disabled = false,
  sameSaltCount = 0,
  onAdd,
  onUpdateQty,
  onFindSameSalt,
}: MedicineCardProps) {
  const discountedPrice = getDiscountedPrice(medicine.mrp, discountPercent);
  const savings = Math.max(0, medicine.mrp - discountedPrice);

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition ${
        quantity > 0
          ? 'border-emerald-400 ring-2 ring-emerald-500/15'
          : medicine.inStock
            ? 'border-slate-200/90 hover:border-emerald-300 hover:shadow-sm'
            : 'border-amber-200/80 bg-amber-50/25'
      }`}
    >
      <div>
        {/* Top Row: Category & Stock Pill */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-600 uppercase">
            {medicine.category}
          </span>
          {medicine.inStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              {medicine.lowStock ? 'Limited Stock' : 'In Stock'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              <AlertCircle className="h-3 w-3" />
              Out of Stock
            </span>
          )}
        </div>

        {/* Brand Name & Manufacturer */}
        <h3 className="text-[15px] leading-snug font-bold text-slate-900">
          {medicine.brandName}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {medicine.packSize} • {medicine.manufacturer}
        </p>

        {/* Salt Composition */}
        <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-700">
          <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span className="font-medium">{medicine.saltComposition}</span>
        </div>
      </div>

      {/* Bottom Price & Action Row */}
      <div className="mt-3.5 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tabular-nums text-emerald-800">
              {formatINR(discountedPrice)}
            </span>
            <span className="text-xs text-slate-400 line-through tabular-nums">
              MRP {formatINR(medicine.mrp)}
            </span>
          </div>
          <span className="inline-block text-[11px] font-semibold text-emerald-700">
            Save {formatINR(savings)} ({discountPercent}% OFF)
          </span>
        </div>

        {/* Action Button / Stepper */}
        <div className="shrink-0">
          {!medicine.inStock ? (
            <div className="flex flex-col items-end gap-1.5">
              {sameSaltCount > 0 && onFindSameSalt && (
                <button
                  type="button"
                  onClick={() => onFindSameSalt(medicine.saltComposition)}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-100 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 transition hover:bg-amber-200"
                >
                  <Sparkles className="h-3 w-3" />
                  Same Salt ({sameSaltCount})
                </button>
              )}
              {quantity > 0 ? (
                <div className="flex items-center rounded-xl border border-amber-400 bg-amber-50">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onUpdateQty(medicine.id, quantity - 1)}
                    className="px-2 py-1 text-amber-900 hover:bg-amber-100 rounded-l-xl"
                    aria-label={`Decrease ${medicine.brandName}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-6 text-center text-xs font-bold tabular-nums text-amber-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onUpdateQty(medicine.id, quantity + 1)}
                    className="px-2 py-1 text-amber-900 hover:bg-amber-100 rounded-r-xl"
                    aria-label={`Increase ${medicine.brandName}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onAdd(medicine)}
                  className="text-[11px] font-semibold text-slate-600 underline decoration-slate-300 underline-offset-2 transition hover:text-emerald-700 disabled:opacity-40"
                >
                  Request anyway
                </button>
              )}
            </div>
          ) : quantity > 0 ? (
            <div className="flex items-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onUpdateQty(medicine.id, quantity - 1)}
                className="flex h-9 w-8 items-center justify-center rounded-l-xl transition hover:bg-emerald-800 disabled:opacity-50"
                aria-label={`Decrease ${medicine.brandName}`}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-7 text-center text-sm font-extrabold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onUpdateQty(medicine.id, quantity + 1)}
                className="flex h-9 w-8 items-center justify-center rounded-r-xl transition hover:bg-emerald-800 disabled:opacity-50"
                aria-label={`Increase ${medicine.brandName}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onAdd(medicine)}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-700 hover:text-white disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
