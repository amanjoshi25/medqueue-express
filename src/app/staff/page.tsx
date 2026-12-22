'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRightLeft,
  Banknote,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileImage,
  IndianRupee,
  Minus,
  MonitorPlay,
  Package,
  PackageCheck,
  Phone,
  Plus,
  Power,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BillModal, type BillModalMode } from '@/components/BillModal';
import { ConfirmDeliveryModal } from '@/components/ConfirmDeliveryModal';
import { CounterAlertModal } from '@/components/CounterAlertModal';
import { ImageZoomModal } from '@/components/ImageZoomModal';
import { SameSaltModal } from '@/components/SameSaltModal';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';
import type { Medicine, Order, OrderStatus, PaidVia } from '@/types/pharmacy';
import {
  formatDateTime,
  formatINR,
  formatTime,
  getDiscountedPrice,
  tokenToRouteSlug,
} from '@/utils/billing';

type StaffTab = OrderStatus;

export default function StaffDashboardPage() {
  const { orders, medicines, storeConfig, actions, isHydrated } =
    usePharmacyStore();

  const [activeTab, setActiveTab] = useState<StaffTab>('PREPARING');
  const [billModalState, setBillModalState] = useState<{
    orderId: string;
    mode: BillModalMode;
  } | null>(null);
  const [saltModalOrderId, setSaltModalOrderId] = useState<string | null>(null);
  const [counterModalOrderId, setCounterModalOrderId] = useState<string | null>(
    null
  );
  const [confirmDeliveryOrderId, setConfirmDeliveryOrderId] = useState<
    string | null
  >(null);
  const [deliveryToast, setDeliveryToast] = useState<{
    orderId: string;
    tokenNumber: string;
    paidVia: PaidVia;
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  const [zoomImageState, setZoomImageState] = useState<{
    src: string;
    title: string;
    subtitle?: string;
  } | null>(null);

  // Per-order quick payment selection on Ready tab (defaults to CASH)
  const [selectedPaidVia, setSelectedPaidVia] = useState<Map<string, PaidVia>>(
    new Map()
  );

  // Per-order inline medicine picker search for Parcha / adding items
  const [pickerOpenOrderId, setPickerOpenOrderId] = useState<string | null>(
    null
  );
  const [pickerSearch, setPickerSearch] = useState('');

  const counts = useMemo(() => {
    const c = {
      PREPARING: 0,
      ACTION_NEEDED: 0,
      READY: 0,
      DELIVERED: 0,
      revenue: 0,
    };
    for (const o of orders) {
      c[o.status] += 1;
      if (o.status === 'DELIVERED') {
        c.revenue += o.bill.finalPayable;
      }
    }
    return c;
  }, [orders]);

  const tabOrders = useMemo(
    () => orders.filter((o) => o.status === activeTab),
    [orders, activeTab]
  );

  const pickerMatches = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const pool = medicines.filter((m) => m.inStock);
    if (!q) return pool.slice(0, 6);
    return pool
      .filter(
        (m) =>
          m.brandName.toLowerCase().includes(q) ||
          m.saltComposition.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [medicines, pickerSearch]);

  const billOrder = billModalState
    ? orders.find((o) => o.id === billModalState.orderId)
    : undefined;
  const saltOrder = saltModalOrderId
    ? orders.find((o) => o.id === saltModalOrderId)
    : undefined;
  const counterOrder = counterModalOrderId
    ? orders.find((o) => o.id === counterModalOrderId)
    : undefined;
  const confirmDeliveryOrder = confirmDeliveryOrderId
    ? orders.find((o) => o.id === confirmDeliveryOrderId)
    : undefined;

  const triggerDeliveryToast = (
    orderId: string,
    tokenNumber: string,
    paidVia: PaidVia
  ) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setDeliveryToast({ orderId, tokenNumber, paidVia });
    toastTimerRef.current = setTimeout(() => {
      setDeliveryToast(null);
    }, 6500);
  };

  const getPaidVia = (orderId: string): PaidVia =>
    selectedPaidVia.get(orderId) ?? 'CASH';

  const setOrderPaidVia = (orderId: string, via: PaidVia) => {
    setSelectedPaidVia((prev) => {
      const next = new Map(prev);
      next.set(orderId, via);
      return next;
    });
  };

  const handleQuickAddMedicine = (order: Order, medicine: Medicine) => {
    actions.addMedicineToOrder(order.id, medicine, 1);
  };

  const tabs: Array<{
    key: StaffTab;
    label: string;
    count: number;
    accent: string;
  }> = [
    {
      key: 'PREPARING',
      label: 'Preparing',
      count: counts.PREPARING,
      accent: 'bg-emerald-700 text-white',
    },
    {
      key: 'ACTION_NEEDED',
      label: 'Action Needed',
      count: counts.ACTION_NEEDED,
      accent: 'bg-amber-500 text-slate-950',
    },
    {
      key: 'READY',
      label: 'Ready for Pickup',
      count: counts.READY,
      accent: 'bg-emerald-500 text-slate-950',
    },
    {
      key: 'DELIVERED',
      label: 'Delivered',
      count: counts.DELIVERED,
      accent: 'bg-slate-800 text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100/80 pb-24">
      {/* Top Control Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-xl font-black text-white">
              +
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {storeConfig.storeName}
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                Express Pickup Console • Zero-Typing 2-Click Workflow
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Master Store ON / OFF Switch */}
            <button
              type="button"
              onClick={() => actions.setStoreOpen(!storeConfig.isOpen)}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                storeConfig.isOpen
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                  : 'border-rose-500 bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              <span>
                Accepting Online Orders: {storeConfig.isOpen ? 'ON' : 'OFF'}
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  storeConfig.isOpen ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
            </button>

            <Link
              href="/staff/inventory"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Package className="h-4 w-4" />
              <span>Inventory</span>
            </Link>
            <Link
              href="/display"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              <MonitorPlay className="h-4 w-4" />
              <span>Open TV Display</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 pt-5 sm:px-6">
        {/* 4 Live KPI Cards */}
        <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold">In Queue (Preparing)</span>
              <Clock className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-black tabular-nums text-slate-900">
              {counts.PREPARING}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-amber-700">
              +{counts.ACTION_NEEDED} awaiting customer
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs">
            <div className="flex items-center justify-between text-emerald-800">
              <span className="text-xs font-bold">Ready at Counter</span>
              <PackageCheck className="h-4 w-4 text-emerald-700" />
            </div>
            <p className="mt-2 text-3xl font-black tabular-nums text-emerald-900">
              {counts.READY}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
              Live on TV display
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-bold">Delivered Today</span>
              <CheckCircle2 className="h-4 w-4 text-slate-600" />
            </div>
            <p className="mt-2 text-3xl font-black tabular-nums text-slate-900">
              {counts.DELIVERED}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-500">
              Avg 2-click processing
            </p>
          </div>

          <div className="rounded-2xl border border-slate-900 bg-slate-900 p-4 text-white shadow-xs">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-xs font-bold">Today&apos;s Revenue</span>
              <IndianRupee className="h-4 w-4" />
            </div>
            <p className="mt-2 text-3xl font-black tabular-nums text-white">
              {formatINR(counts.revenue)}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-300/90">
              After Flat {storeConfig.discountPercent}% OFF
            </p>
          </div>
        </section>

        {/* Queue Tabs */}
        <section className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'border-emerald-700 bg-white text-emerald-900 shadow-sm ring-2 ring-emerald-500/15'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-black tabular-nums ${
                    active ? tab.accent : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </section>

        {/* Order Cards List */}
        {!isHydrated ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />
          </div>
        ) : tabOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-base font-extrabold text-slate-700">
              No orders in {tabs.find((t) => t.key === activeTab)?.label}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              New customer orders auto-accept directly into{' '}
              <strong>Preparing</strong> in real time.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => actions.seedRushOrders()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Seed 5 Rush Orders
              </button>
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Open Customer View
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {tabOrders.map((order) => {
              const hasOosItem = order.items.some((item) => {
                const med = medicines.find((m) => m.id === item.medicineId);
                return med && !med.inStock;
              });
              const isPickerOpen = pickerOpenOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                    order.status === 'ACTION_NEEDED'
                      ? 'border-amber-400 ring-2 ring-amber-400/15'
                      : order.status === 'READY'
                        ? 'border-emerald-400'
                        : 'border-slate-200'
                  }`}
                >
                  {/* Card Top Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/order/${tokenToRouteSlug(order.tokenNumber)}`}
                        target="_blank"
                        title="Open customer live phone tracker"
                        className={`rounded-xl px-3 py-1.5 text-lg font-black tracking-tight tabular-nums transition hover:opacity-90 ${
                          order.status === 'READY'
                            ? 'bg-emerald-600 text-white'
                            : order.status === 'ACTION_NEEDED'
                              ? 'bg-amber-500 text-slate-950'
                              : order.status === 'DELIVERED'
                                ? 'bg-slate-800 text-white'
                                : 'bg-emerald-800 text-white'
                        }`}
                      >
                        {order.tokenNumber}
                      </Link>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {order.customerName}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
                          <Phone className="h-3 w-3" />
                          <span>+91 {order.customerPhone}</span>
                          <span>•</span>
                          <span>{formatTime(order.createdAt)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          order.orderType === 'PARCHA_UPLOAD'
                            ? 'bg-violet-100 text-violet-800'
                            : order.orderType === 'COMBINED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {order.orderType === 'PARCHA_UPLOAD'
                          ? 'Parcha Upload'
                          : order.orderType === 'COMBINED'
                            ? 'List + Parcha'
                            : 'Medicine List'}
                      </span>
                      {hasOosItem && order.status === 'PREPARING' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          <AlertTriangle className="h-3 w-3" />
                          Has Out-of-Stock
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="space-y-3.5 p-4">
                    {/* Parcha Thumbnail (clickable zoom modal) */}
                    {order.prescriptionImage && (
                      <div className="flex items-center gap-3 rounded-xl border border-violet-200 bg-violet-50/50 p-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setZoomImageState({
                              src: order.prescriptionImage!,
                              title: `Parcha — ${order.tokenNumber} (${order.customerName})`,
                              subtitle: order.prescriptionNote,
                            })
                          }
                          className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-violet-300 bg-white"
                          aria-label="Zoom prescription image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={order.prescriptionImage}
                            alt={`Prescription for ${order.tokenNumber}`}
                            className="h-full w-full object-cover transition group-hover:scale-105"
                          />
                        </button>
                        <div className="min-w-0 flex-1 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              setZoomImageState({
                                src: order.prescriptionImage!,
                                title: `Parcha — ${order.tokenNumber} (${order.customerName})`,
                                subtitle: order.prescriptionNote,
                              })
                            }
                            className="inline-flex items-center gap-1 font-extrabold text-violet-800 hover:underline"
                          >
                            <FileImage className="h-3.5 w-3.5" />
                            View Full Parcha (Zoom)
                          </button>
                          <p className="mt-0.5 text-slate-600">
                            {order.prescriptionNote ||
                              'No special instructions'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Action Needed Active Alerts */}
                    {order.status === 'ACTION_NEEDED' && (
                      <div className="space-y-2">
                        {order.saltSubstitutions
                          .filter((s) => s.status === 'PENDING')
                          .map((sub) => (
                            <div
                              key={sub.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950"
                            >
                              <span>
                                <strong>Same-Salt sent:</strong>{' '}
                                {sub.originalBrandName} →{' '}
                                <span className="font-bold text-emerald-800">
                                  {sub.suggestedBrandName}
                                </span>
                              </span>
                              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold uppercase">
                                Waiting Phone Tap
                              </span>
                            </div>
                          ))}
                        {order.counterAlert && !order.counterAlert.resolvedAt && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                            <span>
                              <strong>Counter Ping:</strong>{' '}
                              {order.counterAlert.reason}
                            </span>
                            <button
                              type="button"
                              onClick={() => actions.clearCounterAlert(order.id)}
                              className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-50"
                            >
                              Mark Resolved
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Item List */}
                    {order.items.length > 0 ? (
                      <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/40 px-3">
                        {order.items.map((item) => {
                          const med = medicines.find(
                            (m) => m.id === item.medicineId
                          );
                          const isOut = med && !med.inStock;
                          return (
                            <div
                              key={item.medicineId}
                              className="flex items-center justify-between gap-2 py-2 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900">
                                  {item.brandName}{' '}
                                  {isOut && (
                                    <span className="ml-1 rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-black text-rose-700 uppercase">
                                      OOS
                                    </span>
                                  )}
                                  {item.isSubstituted && (
                                    <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-black text-emerald-800 uppercase">
                                      Alt
                                    </span>
                                  )}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {item.saltComposition}
                                  {med?.shelfLocation
                                    ? ` • ${med.shelfLocation}`
                                    : ''}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                {(order.status === 'PREPARING' ||
                                  order.status === 'ACTION_NEEDED') && (
                                  <div className="flex items-center rounded-lg border border-slate-200 bg-white">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        actions.updateOrderItemQty(
                                          order.id,
                                          item.medicineId,
                                          item.quantity - 1
                                        )
                                      }
                                      className="p-1 text-slate-500 hover:text-slate-900"
                                      aria-label="Decrease quantity"
                                    >
                                      {item.quantity === 1 ? (
                                        <Trash2 className="h-3 w-3 text-rose-500" />
                                      ) : (
                                        <Minus className="h-3 w-3" />
                                      )}
                                    </button>
                                    <span className="min-w-5 text-center text-xs font-extrabold tabular-nums">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        actions.updateOrderItemQty(
                                          order.id,
                                          item.medicineId,
                                          item.quantity + 1
                                        )
                                      }
                                      className="p-1 text-slate-500 hover:text-slate-900"
                                      aria-label="Increase quantity"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                )}
                                <span className="min-w-14 text-right font-extrabold tabular-nums text-slate-900">
                                  {formatINR(item.lineNetTotal)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 px-3.5 py-3 text-xs font-semibold text-amber-900">
                        Parcha-only order — click{' '}
                        <strong>Add Medicines to Bill</strong> below to generate
                        the customer&apos;s live auto-bill.
                      </div>
                    )}

                    {/* Inline "Add Medicines to Bill" quick-picker */}
                    {order.status !== 'DELIVERED' && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setPickerOpenOrderId(isPickerOpen ? null : order.id);
                            setPickerSearch('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-emerald-400 bg-emerald-50/50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {isPickerOpen
                            ? 'Hide Medicine Picker'
                            : 'Add Medicines to Bill'}
                        </button>

                        {isPickerOpen && (
                          <div className="mt-2.5 rounded-xl border border-emerald-200 bg-white p-3 shadow-sm">
                            <div className="relative">
                              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                              <input
                                type="search"
                                value={pickerSearch}
                                onChange={(e) => setPickerSearch(e.target.value)}
                                placeholder="Type brand or salt to add (e.g., Pan-D, Telma)..."
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs font-medium focus:border-emerald-500 focus:bg-white focus:outline-none"
                              />
                            </div>
                            <div className="mt-2 max-h-44 space-y-1 overflow-y-auto">
                              {pickerMatches.map((med) => (
                                <button
                                  key={med.id}
                                  type="button"
                                  onClick={() =>
                                    handleQuickAddMedicine(order, med)
                                  }
                                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-emerald-50"
                                >
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-900">
                                      {med.brandName}
                                    </p>
                                    <p className="truncate text-[10px] text-slate-500">
                                      {med.saltComposition} •{' '}
                                      {med.shelfLocation}
                                    </p>
                                  </div>
                                  <span className="ml-2 shrink-0 rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-extrabold text-emerald-800 tabular-nums">
                                    +{' '}
                                    {formatINR(
                                      getDiscountedPrice(
                                        med.mrp,
                                        order.discountPercent
                                      )
                                    )}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bill Total Strip */}
                    <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-white">
                      <div className="text-[11px] text-slate-300">
                        MRP{' '}
                        <span className="tabular-nums line-through">
                          {formatINR(order.bill.totalMrp)}
                        </span>{' '}
                        •{' '}
                        <span className="font-bold text-emerald-300">
                          Saved {formatINR(order.bill.totalDiscount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] tracking-wider text-slate-400 uppercase mr-1.5">
                          Total
                        </span>
                        <span className="text-base font-black tabular-nums text-white">
                          {formatINR(order.bill.finalPayable)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: 1-Click Actions per Status */}
                  <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-3">
                    {order.status === 'PREPARING' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSaltModalOrderId(order.id)}
                            disabled={order.items.length === 0}
                            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] font-bold text-amber-900 transition hover:bg-amber-100 disabled:opacity-40"
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5" />
                            Suggest Same Salt
                          </button>
                          <button
                            type="button"
                            onClick={() => setCounterModalOrderId(order.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                          >
                            <BellRing className="h-3.5 w-3.5" />
                            Counter pe Milein
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setBillModalState({
                                orderId: order.id,
                                mode: 'PICKING_SLIP',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                          >
                            <ClipboardList className="h-3.5 w-3.5" />
                            Print Picking Slip
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => actions.markOrderReady(order.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-800 sm:flex-none"
                        >
                          <PackageCheck className="h-4 w-4" />
                          Mark Ready (Announce on TV)
                        </button>
                      </div>
                    )}

                    {order.status === 'ACTION_NEEDED' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/order/${tokenToRouteSlug(order.tokenNumber)}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-white px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50"
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          Open Customer Phone View
                        </Link>
                        <button
                          type="button"
                          onClick={() => actions.markOrderReady(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800"
                        >
                          <PackageCheck className="h-4 w-4" />
                          Mark Ready Anyway
                        </button>
                      </div>
                    )}

                    {order.status === 'READY' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setBillModalState({
                              orderId: order.id,
                              mode: 'CUSTOMER_BILL',
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                        >
                          <ReceiptText className="h-4 w-4" />
                          View / Print Auto-Bill
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* Cash / Shop UPI mini-toggle */}
                          <div className="flex rounded-xl border border-slate-300 bg-white p-0.5 text-[11px] font-bold">
                            <button
                              type="button"
                              onClick={() => setOrderPaidVia(order.id, 'CASH')}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                                getPaidVia(order.id) === 'CASH'
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <Banknote className="h-3 w-3" />
                              Cash
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOrderPaidVia(order.id, 'SHOP_UPI')
                              }
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                                getPaidVia(order.id) === 'SHOP_UPI'
                                  ? 'bg-emerald-700 text-white'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <Smartphone className="h-3 w-3" />
                              Shop UPI
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setConfirmDeliveryOrderId(order.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Mark Paid & Delivered
                          </button>
                        </div>
                      </div>
                    )}

                    {order.status === 'DELIVERED' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-slate-600">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            PAID (
                            {order.paidVia === 'SHOP_UPI' ? 'Shop UPI' : 'Cash'}
                            )
                          </span>
                          <span>
                            {order.deliveredAt
                              ? formatDateTime(order.deliveredAt)
                              : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setBillModalState({
                              orderId: order.id,
                              mode: 'CUSTOMER_BILL',
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:text-emerald-800"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Reprint Bill
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Modals */}
      {billOrder && billModalState && (
        <BillModal
          order={billOrder}
          storeConfig={storeConfig}
          medicines={medicines}
          initialMode={billModalState.mode}
          onClose={() => setBillModalState(null)}
        />
      )}

      {saltOrder && (
        <SameSaltModal
          order={saltOrder}
          medicines={medicines}
          onSend={(originalMedicineId, suggestedMedicine) => {
            actions.requestSaltSubstitution(
              saltOrder.id,
              originalMedicineId,
              suggestedMedicine
            );
            setSaltModalOrderId(null);
            setActiveTab('ACTION_NEEDED');
          }}
          onClose={() => setSaltModalOrderId(null)}
        />
      )}

      {counterOrder && (
        <CounterAlertModal
          order={counterOrder}
          onSelect={(reason, message) => {
            actions.raiseCounterAlert(counterOrder.id, reason, message);
            setCounterModalOrderId(null);
            setActiveTab('ACTION_NEEDED');
          }}
          onClose={() => setCounterModalOrderId(null)}
        />
      )}

      {zoomImageState && (
        <ImageZoomModal
          src={zoomImageState.src}
          title={zoomImageState.title}
          subtitle={zoomImageState.subtitle}
          onClose={() => setZoomImageState(null)}
        />
      )}

      {confirmDeliveryOrder && (
        <ConfirmDeliveryModal
          order={confirmDeliveryOrder}
          initialPaidVia={getPaidVia(confirmDeliveryOrder.id)}
          onConfirm={(paidVia) => {
            setOrderPaidVia(confirmDeliveryOrder.id, paidVia);
            actions.markOrderDelivered(confirmDeliveryOrder.id, paidVia);
            triggerDeliveryToast(
              confirmDeliveryOrder.id,
              confirmDeliveryOrder.tokenNumber,
              paidVia
            );
            setConfirmDeliveryOrderId(null);
          }}
          onClose={() => setConfirmDeliveryOrderId(null)}
        />
      )}

      {/* Undo Toast after Delivery */}
      {deliveryToast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-emerald-500/50 bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong className="text-emerald-300">
              {deliveryToast.tokenNumber}
            </strong>{' '}
            marked Paid ({deliveryToast.paidVia === 'SHOP_UPI' ? 'UPI' : 'Cash'}
            ) &amp; removed from TV.
          </span>
          <button
            type="button"
            onClick={() => {
              actions.revertOrderToReady(deliveryToast.orderId);
              if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
              setDeliveryToast(null);
              setActiveTab('READY');
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 transition hover:bg-white/25"
          >
            <RotateCcw className="h-3 w-3" />
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
