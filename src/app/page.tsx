'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  MapPin,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { MedicineCard } from '@/components/MedicineCard';
import { PrescriptionUploader } from '@/components/PrescriptionUploader';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';
import type { Medicine, MedicineCategory } from '@/types/pharmacy';
import {
  findSameSaltAlternatives,
  formatINR,
  getDiscountedPrice,
  isValidIndianPhone,
  normalizeSalt,
  sanitizeIndianPhone,
  tokenToRouteSlug,
} from '@/utils/billing';

type OrderTab = 'SEARCH' | 'PARCHA';

const CATEGORIES: Array<'ALL' | MedicineCategory> = [
  'ALL',
  'Fever & Pain',
  'Acidity & Gastro',
  'Antibiotic',
  'Blood Pressure',
  'Diabetes',
  'Allergy & Cold',
  'Heart & Cholesterol',
  'Thyroid',
  'Vitamins & Supplements',
  'First Aid & OTC',
];

export default function CustomerExpressPage() {
  const router = useRouter();
  const { medicines, storeConfig, orders, actions, isHydrated } =
    usePharmacyStore();

  const [activeTab, setActiveTab] = useState<OrderTab>('SEARCH');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'ALL' | MedicineCategory
  >('ALL');
  const [cart, setCart] = useState<Map<string, number>>(new Map());
  const [prescriptionImage, setPrescriptionImage] = useState<
    string | undefined
  >(undefined);
  const [prescriptionNote, setPrescriptionNote] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isStoreClosed = isHydrated && !storeConfig.isOpen;

  // Map salt composition -> count of in-stock brands for "Same Salt (N)" pills
  const inStockSaltCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const med of medicines) {
      if (!med.inStock) continue;
      const key = normalizeSalt(med.saltComposition);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((med) => {
      const matchesCategory =
        selectedCategory === 'ALL' || med.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        med.brandName.toLowerCase().includes(q) ||
        med.saltComposition.toLowerCase().includes(q) ||
        med.manufacturer.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q)
      );
    });
  }, [medicines, searchQuery, selectedCategory]);

  const cartEntries = useMemo(() => {
    const list: Array<{ medicine: Medicine; quantity: number }> = [];
    for (const [id, qty] of cart.entries()) {
      const med = medicines.find((m) => m.id === id);
      if (med && qty > 0) {
        list.push({ medicine: med, quantity: qty });
      }
    }
    return list;
  }, [cart, medicines]);

  const cartSummary = useMemo(() => {
    let totalMrp = 0;
    let totalNet = 0;
    let totalUnits = 0;
    for (const { medicine, quantity } of cartEntries) {
      totalMrp += medicine.mrp * quantity;
      totalNet +=
        getDiscountedPrice(medicine.mrp, storeConfig.discountPercent) *
        quantity;
      totalUnits += quantity;
    }
    const roundedMrp = Math.round(totalMrp * 100) / 100;
    const roundedNet = Math.round(totalNet * 100) / 100;
    const totalSavings = Math.round((roundedMrp - roundedNet) * 100) / 100;
    return {
      itemCount: cartEntries.length,
      totalUnits,
      totalMrp: roundedMrp,
      totalNet: roundedNet,
      totalSavings,
    };
  }, [cartEntries, storeConfig.discountPercent]);

  const hasOrderContent = cartEntries.length > 0 || Boolean(prescriptionImage);

  const handleAdd = (medicine: Medicine) => {
    setCart((prev) => {
      const next = new Map(prev);
      next.set(medicine.id, (next.get(medicine.id) ?? 0) + 1);
      return next;
    });
  };

  const handleUpdateQty = (medicineId: string, qty: number) => {
    setCart((prev) => {
      const next = new Map(prev);
      if (qty <= 0) {
        next.delete(medicineId);
      } else {
        next.set(medicineId, qty);
      }
      return next;
    });
  };

  const handleFindSameSalt = (salt: string) => {
    setSelectedCategory('ALL');
    setSearchQuery(salt);
    setActiveTab('SEARCH');
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleBookOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isStoreClosed) {
      setFormError('Store is currently closed for express pickup orders.');
      return;
    }
    if (!hasOrderContent) {
      setFormError('Please add at least one medicine or upload a parcha.');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('Please enter your name so we can call you at pickup.');
      return;
    }
    if (!isValidIndianPhone(customerPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const created = actions.createOrder({
        customerName,
        customerPhone,
        items: cartEntries,
        prescriptionImage,
        prescriptionNote,
        paymentMode: 'PAY_AT_COUNTER',
      });
      setCart(new Map());
      setPrescriptionImage(undefined);
      setPrescriptionNote('');
      setDrawerOpen(false);
      router.push(`/order/${tokenToRouteSlug(created.tokenNumber)}`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to place order right now.'
      );
      setIsSubmitting(false);
    }
  };

  const latestActiveOrder = useMemo(
    () => orders.find((o) => o.status !== 'DELIVERED'),
    [orders]
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      {/* Top Branding Banner */}
      <header className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 text-white shadow-md">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-black ring-1 ring-white/25 backdrop-blur-xs">
                +
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {storeConfig.storeName}
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-100">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>Kidwai Nagar, Kanpur • {storeConfig.timings}</span>
                </p>
              </div>
            </div>

            {/* Live Store Status Badge */}
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-xs ${
                isStoreClosed
                  ? 'bg-rose-500/25 text-rose-100 ring-1 ring-rose-300/50'
                  : 'bg-emerald-950/45 text-emerald-100 ring-1 ring-emerald-300/40'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isStoreClosed
                    ? 'bg-rose-400'
                    : 'animate-pulse bg-emerald-300'
                }`}
              />
              {isStoreClosed
                ? 'Currently Closed'
                : 'Open for Express Pickup'}
            </div>
          </div>

          {/* Green Trust Pill */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-900 shadow-sm sm:text-sm">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>
                Flat {storeConfig.discountPercent}% OFF on All Medicines • Skip
                the Queue
              </span>
            </div>

            {latestActiveOrder && (
              <Link
                href={`/order/${tokenToRouteSlug(latestActiveOrder.tokenNumber)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <span>Track {latestActiveOrder.tokenNumber}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        {/* Store Closed Banner */}
        {isStoreClosed && (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900 shadow-xs sm:p-5">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h2 className="text-sm font-extrabold sm:text-base">
                  Online Express Orders Currently Paused
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-rose-800 sm:text-sm">
                  {storeConfig.closedMessage}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-rose-800 ring-1 ring-rose-200">
                  Timings: {storeConfig.timings}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Two Clean Ordering Tabs */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('SEARCH')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition sm:text-sm ${
              activeTab === 'SEARCH'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Search Medicines</span>
            {cartSummary.itemCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-black tabular-nums ${
                  activeTab === 'SEARCH'
                    ? 'bg-white text-emerald-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {cartSummary.totalUnits}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PARCHA')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition sm:text-sm ${
              activeTab === 'PARCHA'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Upload Parcha</span>
            {prescriptionImage && (
              <CheckCircle2
                className={`h-4 w-4 ${
                  activeTab === 'PARCHA'
                    ? 'text-emerald-200'
                    : 'text-emerald-600'
                }`}
              />
            )}
          </button>
        </div>

        {activeTab === 'SEARCH' ? (
          <section className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brand or salt (e.g., Dolo 650, Paracetamol, Pan-D, Telma)..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-10 pl-11 text-sm font-medium text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-800'
                    }`}
                  >
                    {category === 'ALL' ? 'All Medicines' : category}
                  </button>
                );
              })}
            </div>

            {/* Helpful count + hint */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Showing{' '}
                <strong className="text-slate-800">
                  {filteredMedicines.length}
                </strong>{' '}
                medicines with flat {storeConfig.discountPercent}% OFF
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('ALL');
                  }}
                  className="font-bold text-emerald-700 hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Medicine Grid */}
            {filteredMedicines.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
                <p className="text-sm font-bold text-slate-800">
                  No medicine matched &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Can&apos;t find a brand? Just upload your doctor&apos;s parcha
                  and our pharmacist will pack it for you.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('PARCHA')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Switch to Upload Parcha
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMedicines.map((med) => {
                  const key = normalizeSalt(med.saltComposition);
                  const totalInStockSameSalt = inStockSaltCounts.get(key) ?? 0;
                  const altCount = med.inStock
                    ? 0
                    : findSameSaltAlternatives(
                        med.saltComposition,
                        medicines,
                        med.id,
                        true
                      ).length;

                  return (
                    <MedicineCard
                      key={med.id}
                      medicine={med}
                      quantity={cart.get(med.id) ?? 0}
                      discountPercent={storeConfig.discountPercent}
                      disabled={isStoreClosed}
                      sameSaltCount={altCount || (med.inStock ? 0 : totalInStockSameSalt)}
                      onAdd={handleAdd}
                      onUpdateQty={handleUpdateQty}
                      onFindSameSalt={handleFindSameSalt}
                    />
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <PrescriptionUploader
              prescriptionImage={prescriptionImage}
              prescriptionNote={prescriptionNote}
              disabled={isStoreClosed}
              onImageChange={setPrescriptionImage}
              onNoteChange={setPrescriptionNote}
            />
            {prescriptionImage && !isStoreClosed && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div>
                  <p className="text-sm font-extrabold text-emerald-900">
                    Ready to book your Express Token?
                  </p>
                  <p className="text-xs text-emerald-700">
                    You can also switch back to Search Medicines to combine both
                    in one order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
                >
                  Continue to Book
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Sticky Bottom Cart Bar */}
      {hasOrderContent && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-emerald-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="min-w-0">
              {cartEntries.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-lg font-extrabold tabular-nums text-slate-900">
                      {formatINR(cartSummary.totalNet)}
                    </span>
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      MRP {formatINR(cartSummary.totalMrp)}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800 tabular-nums">
                      You Save {formatINR(cartSummary.totalSavings)}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    {cartSummary.totalUnits} unit
                    {cartSummary.totalUnits > 1 ? 's' : ''}
                    {prescriptionImage ? ' + Parcha attached' : ''} • Pay at
                    Counter
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-extrabold text-slate-900">
                    Parcha Photo Ready
                  </p>
                  <p className="text-xs font-medium text-emerald-700">
                    Bill generated with Flat {storeConfig.discountPercent}% OFF
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={isStoreClosed}
              onClick={() => {
                setFormError(null);
                setDrawerOpen(true);
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-emerald-700/25 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:px-6"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Book Express</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Zero-Friction Checkout Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Express checkout drawer"
        >
          <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Express Pickup Checkout
                </h2>
                <p className="text-xs text-slate-500">
                  No login • No OTP • Instant Token # on next screen
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close checkout"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleBookOrder}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {/* Cart Items Summary */}
              {cartEntries.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    Selected Medicines ({cartSummary.itemCount})
                  </p>
                  <div className="max-h-40 divide-y divide-slate-200/70 overflow-y-auto">
                    {cartEntries.map(({ medicine, quantity }) => (
                      <div
                        key={medicine.id}
                        className="flex items-center justify-between gap-2 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-slate-900">
                            {medicine.brandName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            ×{quantity} •{' '}
                            {formatINR(
                              getDiscountedPrice(
                                medicine.mrp,
                                storeConfig.discountPercent
                              ) * quantity
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(medicine.id, 0)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${medicine.brandName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2.5 space-y-1 border-t border-slate-200 pt-2.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Total MRP</span>
                      <span className="tabular-nums">
                        {formatINR(cartSummary.totalMrp)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-700">
                      <span>Your {storeConfig.discountPercent}% Savings</span>
                      <span className="tabular-nums">
                        -{formatINR(cartSummary.totalSavings)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-slate-900">
                      <span>Net Payable at Counter</span>
                      <span className="tabular-nums text-emerald-800">
                        {formatINR(cartSummary.totalNet)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {prescriptionImage && (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={prescriptionImage}
                    alt="Attached parcha"
                    className="h-12 w-12 rounded-lg border border-emerald-200 bg-white object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-bold text-emerald-900">
                      Parcha Photo Attached
                    </p>
                    <p className="truncate text-emerald-700">
                      {prescriptionNote || 'Pharmacist will prepare auto-bill'}
                    </p>
                  </div>
                </div>
              )}

              {/* Name & 10-digit Phone */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cust-name"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Aman Sharma"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cust-phone"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    10-digit Mobile Number *
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20">
                    <span className="border-r border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-bold text-slate-500 rounded-l-xl">
                      +91
                    </span>
                    <input
                      id="cust-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(sanitizeIndianPhone(e.target.value))
                      }
                      placeholder="98390 XXXXX"
                      className="w-full rounded-r-xl px-3 py-2.5 text-sm font-medium tabular-nums text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Payment Mode</p>

                {/* Active Default: Pay at Counter */}
                <div className="flex items-center justify-between rounded-2xl border-2 border-emerald-600 bg-emerald-50/70 p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                      <Banknote className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">
                        Pay at Counter (Cash / UPI at Shop)
                      </p>
                      <p className="text-[11px] font-medium text-emerald-800">
                        Verify medicines first, pay when picking up
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                </div>

                {/* Disabled Future Scalability Option: Online UPI */}
                <div className="flex items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3.5 opacity-65">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-600">
                        Pay Online via UPI
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Prepaid express lane (Phase 2 upgrade)
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-[10px] font-extrabold text-slate-600 uppercase">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>
              </div>

              {formError && (
                <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isStoreClosed}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-700/25 transition hover:bg-emerald-800 disabled:opacity-60"
              >
                <span>
                  {isSubmitting
                    ? 'Generating Your Token...'
                    : 'Book Express Order & Get Token'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
