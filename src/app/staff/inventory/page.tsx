'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  FlaskConical,
  Search,
  XCircle,
} from 'lucide-react';
import { MargImportModal } from '@/components/MargImportModal';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';
import { formatINR, getDiscountedPrice, normalizeSalt } from '@/utils/billing';

export default function InventoryPage() {
  const { medicines, storeConfig, actions } = usePharmacyStore();
  const [query, setQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [importModalOpen, setImportModalOpen] = useState(false);

  const saltCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of medicines) {
      const key = normalizeSalt(m.saltComposition);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [medicines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      if (stockFilter === 'IN' && !m.inStock) return false;
      if (stockFilter === 'OUT' && m.inStock) return false;
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.saltComposition.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        (m.shelfLocation ?? '').toLowerCase().includes(q)
      );
    });
  }, [medicines, query, stockFilter]);

  const inStockTotal = medicines.filter((m) => m.inStock).length;
  const outStockTotal = medicines.length - inStockTotal;

  return (
    <div className="min-h-screen bg-slate-100/80 pb-24">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/staff"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              aria-label="Back to staff dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                Inventory Quick-Toggle
              </h1>
              <p className="text-[11px] font-medium text-slate-500">
                {storeConfig.storeName} • {inStockTotal} In Stock •{' '}
                {outStockTotal} Out of Stock
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-900 transition hover:bg-emerald-100"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            <span>Future: Import Marg ERP Excel/CSV</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-4 pt-5 sm:px-6">
        {/* Search & Filter Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brand, salt, company or rack..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>

          <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                ['ALL', `All (${medicines.length})`],
                ['IN', `In Stock (${inStockTotal})`],
                ['OUT', `Out of Stock (${outStockTotal})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStockFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  stockFilter === key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-3">Brand & Pack</th>
                  <th className="px-4 py-3">Exact Salt Composition</th>
                  <th className="px-4 py-3">Rack</th>
                  <th className="px-4 py-3 text-right">MRP</th>
                  <th className="px-4 py-3 text-right">
                    {storeConfig.discountPercent}% Off Price
                  </th>
                  <th className="px-4 py-3 text-center">1-Click Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((med) => {
                  const sameSaltGroupSize =
                    saltCounts.get(normalizeSalt(med.saltComposition)) ?? 1;
                  return (
                    <tr
                      key={med.id}
                      className={`transition hover:bg-slate-50/70 ${
                        med.inStock ? '' : 'bg-rose-50/30'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="text-sm font-bold text-slate-900">
                          {med.brandName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {med.packSize} • {med.manufacturer}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-1.5">
                          <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <div>
                            <p className="font-medium text-slate-700">
                              {med.saltComposition}
                            </p>
                            {sameSaltGroupSize > 1 && (
                              <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                {sameSaltGroupSize} matching brands
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-600">
                        {med.shelfLocation ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-500">
                        {formatINR(med.mrp)}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold tabular-nums text-emerald-800">
                        {formatINR(
                          getDiscountedPrice(
                            med.mrp,
                            storeConfig.discountPercent
                          )
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => actions.toggleMedicineStock(med.id)}
                          className={`inline-flex min-w-28 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold transition ${
                            med.inStock
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {med.inStock ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              In Stock
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Out of Stock
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {importModalOpen && (
        <MargImportModal onClose={() => setImportModalOpen(false)} />
      )}
    </div>
  );
}
