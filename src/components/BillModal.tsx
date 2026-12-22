'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Printer,
  ReceiptText,
  X,
} from 'lucide-react';
import type { Medicine, Order, StoreConfig } from '@/types/pharmacy';
import { formatDateTime, formatINR } from '@/utils/billing';

export type BillModalMode = 'CUSTOMER_BILL' | 'PICKING_SLIP';

interface BillModalProps {
  order: Order;
  storeConfig: StoreConfig;
  medicines?: Medicine[];
  initialMode?: BillModalMode;
  onClose: () => void;
}

export function BillModal({
  order,
  storeConfig,
  medicines = [],
  initialMode = 'CUSTOMER_BILL',
  onClose,
}: BillModalProps) {
  const [mode, setMode] = useState<BillModalMode>(initialMode);

  const getRack = (medicineId: string): string => {
    const found = medicines.find((m) => m.id === medicineId);
    return found?.shelfLocation ?? 'Main Rack';
  };

  const handlePrint = () => {
    window.print();
  };

  const paymentLabel =
    order.paymentStatus === 'PAID'
      ? `PAID (${order.paidVia === 'SHOP_UPI' ? 'UPI at Counter' : 'Cash at Counter'})`
      : 'Pay at Counter (Cash / UPI at Shop)';

  return (
    <div
      className="print-only-root fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Order bill and picking slip"
    >
      <div className="print-sheet flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Top Modal Controls (hidden on print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex rounded-xl bg-slate-200/80 p-1">
            <button
              type="button"
              onClick={() => setMode('CUSTOMER_BILL')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === 'CUSTOMER_BILL'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ReceiptText className="h-3.5 w-3.5" />
              Customer Bill
            </button>
            <button
              type="button"
              onClick={() => setMode('PICKING_SLIP')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                mode === 'PICKING_SLIP'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Helper Picking Slip
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print {mode === 'CUSTOMER_BILL' ? 'Bill' : 'Slip'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {mode === 'CUSTOMER_BILL' ? (
            <div className="space-y-4 text-slate-900">
              {/* Store Header */}
              <div className="border-b-2 border-dashed border-slate-300 pb-4 text-center">
                <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700 uppercase">
                  Pharmacy Estimate / Tax Bill
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
                  {storeConfig.storeName}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {storeConfig.address}, {storeConfig.city}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Ph: {storeConfig.phone} • DL: {storeConfig.licenseNumber}
                </p>
                <p className="text-[11px] text-slate-500">
                  GSTIN: {storeConfig.gstNumber}
                </p>
              </div>

              {/* Order Meta */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Token Number
                  </span>
                  <p className="text-lg font-extrabold tabular-nums text-emerald-800">
                    {order.tokenNumber}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Date & Time
                  </span>
                  <p className="mt-0.5 font-semibold text-slate-800">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Customer
                  </span>
                  <p className="font-bold text-slate-900">
                    {order.customerName}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Mobile
                  </span>
                  <p className="font-semibold tabular-nums text-slate-800">
                    +91 {order.customerPhone}
                  </p>
                </div>
              </div>

              {/* Itemized Table */}
              {order.items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-center text-xs font-medium text-amber-900">
                  Prescription (Parcha) order — pharmacist is currently adding
                  medicines to finalize this bill.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="border-y border-slate-300 bg-slate-50 text-left text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                        <th className="py-2 pr-2">Medicine</th>
                        <th className="px-1.5 py-2 text-center">Qty</th>
                        <th className="px-1.5 py-2 text-right">MRP</th>
                        <th className="px-1.5 py-2 text-right">
                          {order.discountPercent}% Off
                        </th>
                        <th className="py-2 pl-2 text-right">Net</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.map((item) => (
                        <tr key={item.medicineId} className="align-top">
                          <td className="py-2.5 pr-2">
                            <p className="font-bold text-slate-900">
                              {item.brandName}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {item.packSize}
                            </p>
                            {item.isSubstituted && item.originalBrandName && (
                              <p className="text-[10px] font-semibold text-emerald-700">
                                Same-salt alt for {item.originalBrandName}
                              </p>
                            )}
                          </td>
                          <td className="px-1.5 py-2.5 text-center font-semibold tabular-nums">
                            {item.quantity}
                          </td>
                          <td className="px-1.5 py-2.5 text-right tabular-nums text-slate-500">
                            {formatINR(item.lineMrpTotal)}
                          </td>
                          <td className="px-1.5 py-2.5 text-right tabular-nums text-emerald-700">
                            -{formatINR(item.lineDiscountAmount)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-bold tabular-nums text-slate-900">
                            {formatINR(item.lineNetTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Totals Summary */}
              <div className="space-y-1.5 border-t-2 border-dashed border-slate-300 pt-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Total MRP ({order.bill.itemCount} items,{' '}
                    {order.bill.totalUnits} units)
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(order.bill.totalMrp)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-emerald-700">
                  <span>Total Savings (Flat {order.discountPercent}% OFF)</span>
                  <span className="tabular-nums">
                    -{formatINR(order.bill.totalDiscount)}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                  <span>Final Payable Amount</span>
                  <span className="text-xl tabular-nums text-emerald-800">
                    {formatINR(order.bill.finalPayable)}
                  </span>
                </div>
              </div>

              {/* Payment Status Box */}
              <div
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                  order.paymentStatus === 'PAID'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold tracking-wider uppercase opacity-75">
                    Payment Status
                  </span>
                  <p className="font-extrabold">{paymentLabel}</p>
                </div>
                {order.paymentStatus === 'PAID' && (
                  <span className="inline-flex items-center gap-1 rounded-full border-2 border-emerald-700 bg-white px-2.5 py-1 text-[11px] font-black tracking-wide text-emerald-800 uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    PAID
                  </span>
                )}
              </div>

              <p className="pt-1 text-center text-[11px] text-slate-500">
                Dhanyavaad! Thank you for choosing {storeConfig.storeName},
                Kanpur.
                <br />
                Please verify medicines & expiry at the Express Pickup Counter.
              </p>
            </div>
          ) : (
            /* Helper Picking Slip (Thermal-friendly, Rack Locations, Zero Noise) */
            <div className="space-y-4 text-slate-900">
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">
                    Internal Helper Picking Slip
                  </p>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {storeConfig.storeName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div className="rounded-xl border-2 border-slate-900 px-3 py-1.5 text-center">
                  <span className="block text-[9px] font-bold tracking-wider uppercase">
                    Token
                  </span>
                  <span className="text-2xl font-black tabular-nums leading-none">
                    {order.tokenNumber}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">
                <span>Customer: {order.customerName}</span>
                <span>
                  Type:{' '}
                  {order.orderType === 'PARCHA_UPLOAD'
                    ? 'PARCHA'
                    : order.orderType === 'COMBINED'
                      ? 'LIST + PARCHA'
                      : 'MEDICINE LIST'}
                </span>
              </div>

              {order.prescriptionNote && (
                <div className="rounded-lg border border-dashed border-slate-400 p-2.5 text-xs">
                  <span className="font-bold uppercase">Customer Note: </span>
                  {order.prescriptionNote}
                </div>
              )}

              <div className="divide-y divide-dashed divide-slate-300 border-y border-slate-900">
                {order.items.length === 0 ? (
                  <p className="py-5 text-center text-xs font-semibold text-slate-600">
                    Refer to attached Parcha photo on staff PC screen.
                  </p>
                ) : (
                  order.items.map((item) => (
                    <div
                      key={item.medicineId}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded-xs border-2 border-slate-900" />
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            {item.brandName}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {item.packSize} •{' '}
                            <span className="font-bold">
                              {getRack(item.medicineId)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-sm font-black tabular-nums text-white">
                        ×{item.quantity}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-bold">
                <span>Total Items: {order.bill.itemCount}</span>
                <span>Total Units: {order.bill.totalUnits}</span>
                <span>Bill: {formatINR(order.bill.finalPayable)}</span>
              </div>
              <p className="text-center text-[10px] text-slate-500">
                Check batch & expiry before placing in Token Tray{' '}
                {order.tokenNumber}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
