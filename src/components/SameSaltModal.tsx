'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  FlaskConical,
  Send,
  X,
} from 'lucide-react';
import type { Medicine, Order } from '@/types/pharmacy';
import {
  findSameSaltAlternatives,
  formatINR,
  getDiscountedPrice,
} from '@/utils/billing';

interface SameSaltModalProps {
  order: Order;
  medicines: Medicine[];
  initialMedicineId?: string;
  onSend: (originalMedicineId: string, suggestedMedicine: Medicine) => void;
  onClose: () => void;
}

export function SameSaltModal({
  order,
  medicines,
  initialMedicineId,
  onSend,
  onClose,
}: SameSaltModalProps) {
  const defaultItemId = useMemo(() => {
    if (
      initialMedicineId &&
      order.items.some((i) => i.medicineId === initialMedicineId)
    ) {
      return initialMedicineId;
    }
    const oosItem = order.items.find((item) => {
      const med = medicines.find((m) => m.id === item.medicineId);
      return med && !med.inStock;
    });
    return oosItem?.medicineId ?? order.items[0]?.medicineId ?? '';
  }, [initialMedicineId, medicines, order.items]);

  const [selectedItemId, setSelectedItemId] = useState(defaultItemId);

  const selectedItem = order.items.find(
    (item) => item.medicineId === selectedItemId
  );

  const alternatives = useMemo(() => {
    if (!selectedItem) return [];
    return findSameSaltAlternatives(
      selectedItem.saltComposition,
      medicines,
      selectedItem.medicineId,
      true
    );
  }, [medicines, selectedItem]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Suggest same salt alternative"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 bg-amber-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Suggest Same-Salt Alternative
              </h3>
              <p className="text-xs text-amber-800">
                Token <span className="font-bold">{order.tokenNumber}</span> •
                Only exact matching salt & in-stock brands shown.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {order.items.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-600">
              No medicines added to this order yet. Add medicines first to use
              the Same-Salt Matcher.
            </p>
          ) : (
            <>
              {/* Select Out-of-Stock Item */}
              <div>
                <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  1. Select Unavailable Medicine in Order
                </p>
                <div className="space-y-1.5">
                  {order.items.map((item) => {
                    const med = medicines.find(
                      (m) => m.id === item.medicineId
                    );
                    const isOut = med && !med.inStock;
                    const active = item.medicineId === selectedItemId;
                    return (
                      <button
                        key={item.medicineId}
                        type="button"
                        onClick={() => setSelectedItemId(item.medicineId)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          active
                            ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/20'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {item.brandName}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ×{item.quantity}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.saltComposition}
                          </p>
                        </div>
                        {isOut ? (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            In Stock
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Matching Exact-Salt Alternatives */}
              {selectedItem && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      2. Pick Exact Same-Salt Match (1-Click Send)
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <FlaskConical className="h-3 w-3" />
                      {selectedItem.saltComposition}
                    </span>
                  </div>

                  {alternatives.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-600">
                      No other in-stock brand matches{' '}
                      <span className="font-bold">
                        {selectedItem.saltComposition}
                      </span>{' '}
                      right now. Use{' '}
                      <span className="font-bold">Counter pe Milein</span> to
                      inform the customer.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {alternatives.map((alt) => {
                        const altNet = getDiscountedPrice(
                          alt.mrp,
                          order.discountPercent
                        );
                        const origNet = selectedItem.discountedUnitPrice;
                        const diff = Math.round((altNet - origNet) * 100) / 100;
                        return (
                          <div
                            key={alt.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-extrabold text-slate-900">
                                  {alt.brandName}
                                </p>
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Exact Salt
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-600">
                                {alt.packSize} • {alt.manufacturer}
                                {alt.shelfLocation
                                  ? ` • ${alt.shelfLocation}`
                                  : ''}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs">
                                <span className="font-extrabold tabular-nums text-emerald-800">
                                  {formatINR(altNet)}
                                </span>
                                <span className="text-slate-400 line-through tabular-nums">
                                  MRP {formatINR(alt.mrp)}
                                </span>
                                {diff < 0 && (
                                  <span className="rounded bg-emerald-200/70 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                                    Saves extra {formatINR(Math.abs(diff))}
                                  </span>
                                )}
                                {diff > 0 && (
                                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                    +{formatINR(diff)}/pack
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onSend(selectedItem.medicineId, alt)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-800"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Send to Phone
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-[11px] text-slate-500">
          Privacy rule: TV screen will only show{' '}
          <span className="font-bold text-slate-700">
            {order.tokenNumber} — Phone Check Karein
          </span>
          . Medicine details stay private on the customer&apos;s phone.
        </div>
      </div>
    </div>
  );
}
