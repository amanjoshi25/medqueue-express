'use client';

import { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  MonitorX,
  Smartphone,
  X,
} from 'lucide-react';
import type { Order, PaidVia } from '@/types/pharmacy';
import { formatINR } from '@/utils/billing';

interface ConfirmDeliveryModalProps {
  order: Order;
  initialPaidVia: PaidVia;
  onConfirm: (paidVia: PaidVia) => void;
  onClose: () => void;
}

export function ConfirmDeliveryModal({
  order,
  initialPaidVia,
  onConfirm,
  onClose,
}: ConfirmDeliveryModalProps) {
  const [paidVia, setPaidVia] = useState<PaidVia>(initialPaidVia);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm order paid and delivered"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-emerald-100 bg-emerald-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Confirm Order Delivered?
              </h3>
              <p className="text-xs text-emerald-800">
                Verify payment received before closing token{' '}
                <strong className="font-black">{order.tokenNumber}</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-100 hover:text-slate-700"
            aria-label="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Details */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <span className="inline-block rounded-lg bg-emerald-700 px-2.5 py-0.5 text-xs font-black tabular-nums text-white">
                {order.tokenNumber}
              </span>
              <p className="mt-1.5 text-sm font-extrabold text-slate-900">
                {order.customerName}
              </p>
              <p className="text-xs text-slate-500">
                {order.bill.itemCount} item{order.bill.itemCount !== 1 ? 's' : ''}{' '}
                • {order.bill.totalUnits} unit
                {order.bill.totalUnits !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Amount Received
              </span>
              <p className="text-2xl font-black tabular-nums text-emerald-800">
                {formatINR(order.bill.finalPayable)}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700">
                Saved {formatINR(order.bill.totalDiscount)} (15% OFF)
              </p>
            </div>
          </div>

          {/* Payment Mode Confirmation */}
          <div>
            <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Payment Collected Via
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaidVia('CASH')}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-xs font-extrabold transition ${
                  paidVia === 'CASH'
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Banknote className="h-4 w-4" />
                Cash at Counter
              </button>
              <button
                type="button"
                onClick={() => setPaidVia('SHOP_UPI')}
                className={`flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-xs font-extrabold transition ${
                  paidVia === 'SHOP_UPI'
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                Shop UPI
              </button>
            </div>
          </div>

          {/* Clear Removal Notice */}
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 ring-1 ring-amber-200">
            <MonitorX className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Confirming removes <strong>{order.tokenNumber}</strong> immediately
              from <strong>Ready for Pickup</strong> and the{' '}
              <strong>Live TV Display</strong>. It stays safely saved in the{' '}
              <strong>Delivered</strong> tab for revenue &amp; bill reprints.
            </p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(paidVia)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              Yes, Delivered
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
