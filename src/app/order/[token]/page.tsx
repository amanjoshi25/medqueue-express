'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Printer,
  ReceiptText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { BillModal } from '@/components/BillModal';
import { OrderStepper } from '@/components/OrderStepper';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';
import {
  formatDateTime,
  formatINR,
  normalizeTokenParam,
} from '@/utils/billing';

function OrderTrackerContent() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const rawToken = params?.token ?? '';
  const targetToken = normalizeTokenParam(String(rawToken));

  const { orders, storeConfig, medicines, actions, isHydrated } =
    usePharmacyStore();
  const [billOpen, setBillOpen] = useState(false);
  const [billExpanded, setBillExpanded] = useState(true);
  const [keepBillOpen, setKeepBillOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(10);

  const order = useMemo(
    () =>
      orders.find(
        (o) => normalizeTokenParam(o.tokenNumber) === targetToken
      ),
    [orders, targetToken]
  );

  // Auto-return to home 10s after delivery unless the customer pauses or opens the bill
  const isDelivered = order?.status === 'DELIVERED';
  useEffect(() => {
    if (!isDelivered || keepBillOpen || billOpen) return;
    if (secondsLeft <= 0) {
      router.push('/');
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [isDelivered, keepBillOpen, billOpen, secondsLeft, router]);

  const pendingSubstitutions = useMemo(
    () => order?.saltSubstitutions.filter((s) => s.status === 'PENDING') ?? [],
    [order]
  );

  const hasActiveCounterAlert = Boolean(
    order?.counterAlert && !order.counterAlert.resolvedAt
  );

  const hadActionNeeded = Boolean(
    order && (order.saltSubstitutions.length > 0 || order.counterAlert)
  );

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-3xl font-black text-slate-300">{targetToken}</p>
          <h1 className="mt-2 text-xl font-extrabold text-slate-900">
            Token Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This token may have been cleared during a demo reset, or opened in a
            different browser.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Book New Express Order
          </Link>
        </div>
      </div>
    );
  }

  const heroBg =
    order.status === 'READY'
      ? 'from-emerald-700 via-emerald-600 to-teal-600'
      : order.status === 'ACTION_NEEDED'
        ? 'from-amber-600 via-amber-500 to-orange-500'
        : order.status === 'DELIVERED'
          ? 'from-slate-900 via-emerald-950 to-slate-900'
          : 'from-emerald-900 via-emerald-800 to-emerald-700';

  const statusBadgeText =
    order.status === 'READY'
      ? 'READY FOR PICKUP'
      : order.status === 'ACTION_NEEDED'
        ? 'ACTION NEEDED'
        : order.status === 'DELIVERED'
          ? 'DELIVERED ✓'
          : 'PREPARING ORDER';

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Simple Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Store</span>
          </Link>
          <span className="text-xs font-extrabold text-emerald-800">
            {storeConfig.storeName}
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
            Live Sync
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
        {/* Hero Token Card */}
        <section
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${heroBg} p-6 text-center text-white shadow-xl`}
        >
          <p className="text-[11px] font-bold tracking-[0.2em] text-white/80 uppercase">
            Your Express Pickup Token
          </p>
          <h1 className="mt-1 text-5xl font-black tracking-tight tabular-nums sm:text-6xl">
            {order.tokenNumber}
          </h1>

          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-extrabold tracking-wide backdrop-blur-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                order.status === 'READY' || order.status === 'ACTION_NEEDED'
                  ? 'animate-pulse bg-white'
                  : 'bg-emerald-200'
              }`}
            />
            {statusBadgeText}
          </div>

          <p className="mt-3 text-sm font-semibold text-white/95">
            {order.status === 'READY' &&
              'Express Counter par apna Token # dikhayein!'}
            {order.status === 'ACTION_NEEDED' &&
              'Pharmacist needs a quick confirmation below.'}
            {order.status === 'DELIVERED' &&
              'Order Picked Up & Paid — Dhanyavaad!'}
            {order.status === 'PREPARING' &&
              'Order auto-accepted! Our helper is packing your medicines.'}
          </p>

          <p className="mt-1.5 text-xs text-white/75">
            {order.customerName} • Booked {formatDateTime(order.createdAt)}
          </p>
        </section>

        {/* Auto-clear 10s countdown banner once order is Paid & Delivered */}
        {isDelivered && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 shadow-xs">
            <span className="font-semibold">
              {keepBillOpen || billOpen
                ? 'Bill kept open — download or print anytime.'
                : `Order complete! Returning to store screen in ${secondsLeft}s...`}
            </span>
            <div className="flex items-center gap-2">
              {!keepBillOpen && !billOpen && (
                <button
                  type="button"
                  onClick={() => setKeepBillOpen(true)}
                  className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  Keep Bill Open
                </button>
              )}
              <Link
                href="/"
                className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
              >
                Home Now
              </Link>
            </div>
          </div>
        )}

        {/* Interactive Same-Salt Approval Cards (Live Sync!) */}
        {pendingSubstitutions.map((sub) => {
          const origLine = sub.originalMrp * sub.quantity;
          const origNet = Math.round(
            origLine * (1 - order.discountPercent / 100) * 100
          ) / 100;
          const sugNet =
            Math.round(sub.suggestedDiscountedPrice * sub.quantity * 100) / 100;
          const diff = Math.round((sugNet - origNet) * 100) / 100;

          return (
            <section
              key={sub.id}
              className="overflow-hidden rounded-3xl border-2 border-amber-400 bg-white shadow-lg shadow-amber-200/50"
            >
              <div className="flex items-center gap-2.5 bg-amber-500 px-5 py-3 text-white">
                <ArrowRightLeft className="h-5 w-5 shrink-0" />
                <div>
                  <h2 className="text-sm font-extrabold">
                    Same-Salt Alternative Suggestion
                  </h2>
                  <p className="text-[11px] text-amber-100">
                    Exact same medicine formula • Private to your phone
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Original Out of Stock */}
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5">
                    <span className="inline-block rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 uppercase">
                      Out of Stock
                    </span>
                    <p className="mt-1.5 text-base font-extrabold text-slate-900 line-through decoration-rose-400">
                      {sub.originalBrandName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {sub.originalPackSize} ×{sub.quantity}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-slate-500 tabular-nums">
                      Was {formatINR(origNet)} (MRP {formatINR(origLine)})
                    </p>
                  </div>

                  {/* Exact Same-Salt Suggested */}
                  <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/70 p-3.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      <CheckCircle2 className="h-3 w-3" />
                      Available Now
                    </span>
                    <p className="mt-1.5 text-base font-extrabold text-emerald-950">
                      {sub.suggestedBrandName}
                    </p>
                    <p className="text-xs text-emerald-900">
                      {sub.suggestedPackSize} ×{sub.quantity}
                    </p>
                    <p className="mt-2 text-sm font-black tabular-nums text-emerald-800">
                      {formatINR(sugNet)}{' '}
                      <span className="text-[11px] font-semibold text-emerald-700">
                        ({order.discountPercent}% OFF)
                      </span>
                    </p>
                  </div>
                </div>

                {/* Shared Salt Highlight */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs text-white">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <FlaskConical className="h-4 w-4 text-emerald-400" />
                    Identical Salt: <strong>{sub.suggestedSalt}</strong>
                  </span>
                  {diff < 0 ? (
                    <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 font-bold text-emerald-300">
                      You save extra {formatINR(Math.abs(diff))}
                    </span>
                  ) : diff > 0 ? (
                    <span className="rounded-full bg-amber-500/25 px-2 py-0.5 font-bold text-amber-200">
                      +{formatINR(diff)} total diff
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 font-bold text-white">
                      Same Price
                    </span>
                  )}
                </div>

                {/* Big Tap Buttons */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      actions.resolveSaltSubstitution(
                        order.id,
                        sub.id,
                        'APPROVED'
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    Haan, Pack Karo (Approve)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      actions.resolveSaltSubstitution(
                        order.id,
                        sub.id,
                        'REJECTED'
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3.5 text-sm font-extrabold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <XCircle className="h-5 w-5" />
                    Nahi, Hata Do (Skip)
                  </button>
                </div>
              </div>
            </section>
          );
        })}

        {/* Counter Alert Card (if pharmacist pinged customer) */}
        {hasActiveCounterAlert && order.counterAlert && (
          <section className="rounded-3xl border-2 border-amber-400 bg-amber-50 p-5 shadow-md">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white">
                <BellRing className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-wide text-amber-800 uppercase">
                  Pharmacist Message • {order.counterAlert.reason}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {order.counterAlert.message}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 4-Stage Progress Stepper */}
        <OrderStepper status={order.status} hadActionNeeded={hadActionNeeded} />

        {/* Past substitution confirmation summary */}
        {order.saltSubstitutions.some((s) => s.status !== 'PENDING') && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Your Salt Confirmations
            </p>
            <div className="space-y-1.5">
              {order.saltSubstitutions
                .filter((s) => s.status !== 'PENDING')
                .map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span>
                      <strong>{sub.originalBrandName}</strong> →{' '}
                      {sub.status === 'APPROVED'
                        ? sub.suggestedBrandName
                        : 'Skipped'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        sub.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Auto-Generated Digital Bill Section */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <button
            type="button"
            onClick={() => setBillExpanded((prev) => !prev)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-slate-50"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ReceiptText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Auto-Generated Digital Bill
                </h2>
                <p className="text-xs text-slate-500">
                  Flat {order.discountPercent}% OFF •{' '}
                  {order.paymentStatus === 'PAID'
                    ? 'PAID & DELIVERED'
                    : 'Pay at Counter'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-black tabular-nums text-emerald-800">
                {formatINR(order.bill.finalPayable)}
              </span>
              {billExpanded ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </div>
          </button>

          {billExpanded && (
            <div className="border-t border-slate-100 px-5 py-4">
              {order.status === 'DELIVERED' && (
                <div className="mb-4 flex items-center justify-between rounded-2xl border-2 border-emerald-600 bg-emerald-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                    <div>
                      <p className="text-xs font-black tracking-wide uppercase">
                        PAID & DELIVERED
                      </p>
                      <p className="text-[11px] font-medium text-emerald-800">
                        Paid via{' '}
                        {order.paidVia === 'SHOP_UPI'
                          ? 'UPI at Counter'
                          : 'Cash at Counter'}
                      </p>
                    </div>
                  </div>
                  <Sparkles className="h-5 w-5 text-emerald-600" />
                </div>
              )}

              {order.items.length === 0 ? (
                <div className="flex items-center gap-2.5 rounded-xl bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    Your parcha is being reviewed. Medicines & auto-bill will
                    update live right here!
                  </span>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100">
                    {order.items.map((item) => (
                      <div
                        key={item.medicineId}
                        className="flex items-start justify-between gap-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            {item.brandName}{' '}
                            <span className="font-semibold text-slate-500">
                              ×{item.quantity}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.packSize}
                          </p>
                          {item.isSubstituted && item.originalBrandName && (
                            <p className="text-[10px] font-semibold text-emerald-700">
                              Same-salt replacement for {item.originalBrandName}
                            </p>
                          )}
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-bold text-slate-900">
                            {formatINR(item.lineNetTotal)}
                          </p>
                          <p className="text-[11px] text-slate-400 line-through">
                            {formatINR(item.lineMrpTotal)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 space-y-1.5 border-t border-dashed border-slate-300 pt-3 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Total MRP</span>
                      <span className="font-semibold tabular-nums">
                        {formatINR(order.bill.totalMrp)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-700">
                      <span>
                        15% Express Savings (Flat {order.discountPercent}% OFF)
                      </span>
                      <span className="tabular-nums">
                        -{formatINR(order.bill.totalDiscount)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 text-base font-extrabold text-slate-900">
                      <span>Final Payable</span>
                      <span className="tabular-nums text-emerald-800">
                        {formatINR(order.bill.finalPayable)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setBillOpen(true)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-700 hover:text-white"
              >
                <Printer className="h-4 w-4" />
                Download / Print Bill
              </button>
            </div>
          )}
        </section>
      </main>

      {billOpen && (
        <BillModal
          order={order}
          storeConfig={storeConfig}
          medicines={medicines}
          initialMode="CUSTOMER_BILL"
          onClose={() => setBillOpen(false)}
        />
      )}
    </div>
  );
}

export default function OrderTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />
        </div>
      }
    >
      <OrderTrackerContent />
    </Suspense>
  );
}
