'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Database,
  ExternalLink,
  MonitorPlay,
  Package,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';

export function DemoControlBar() {
  const pathname = usePathname();
  const { adapterName, isLiveCloud, orders, actions } = usePharmacyStore();
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleSeed = () => {
    const seeded = actions.seedRushOrders();
    showToast(`Added ${seeded.length} rush orders across all queues`);
  };

  const handleReset = () => {
    actions.resetDemo();
    showToast('Demo reset to clean state');
  };

  const navItems = [
    { href: '/', label: 'Customer App', icon: Smartphone },
    { href: '/staff', label: 'Staff Admin', icon: Store },
    { href: '/staff/inventory', label: 'Inventory', icon: Package },
    { href: '/display', label: 'TV Display', icon: MonitorPlay },
  ];

  return (
    <div className="no-print fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2">
      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          {feedback}
        </div>
      )}

      {expanded ? (
        <div className="w-[300px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-bold tracking-wide">
                Demo Controls
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="rounded-lg p-1 text-slate-300 transition hover:bg-slate-800 hover:text-white"
              aria-label="Collapse demo controls"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3 p-3.5">
            {/* Sync Status Badge */}
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px]">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <Database className="h-3.5 w-3.5 text-emerald-600" />
                {isLiveCloud ? 'Firebase Cloud' : 'Local Live Sync'}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                {orders.length} Orders
              </span>
            </div>

            {/* Route Switcher */}
            <div>
              <p className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Switch or Open in New Tab
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {navItems.map(({ href, label, icon: Icon }) => {
                  const isActive =
                    href === '/' ? pathname === '/' : pathname === href;
                  return (
                    <div
                      key={href}
                      className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs transition ${
                        isActive
                          ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-800'
                          : 'border-slate-100 bg-white text-slate-700 hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Link href={href} className="flex flex-1 items-center gap-2">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                        <span className="text-[10px] text-slate-400">
                          {href}
                        </span>
                      </Link>
                      <Link
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Open ${label} in new tab`}
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pitch Actions */}
            <div className="grid grid-cols-1 gap-1.5 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={handleSeed}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Seed 5 Realistic Rush Orders
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>

            <p className="text-center text-[10px] text-slate-400">
              Adapter: <span className="font-mono">{adapterName}</span>
            </p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="group flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/95 px-3.5 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:bg-emerald-800"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          <span>Demo Controls</span>
          <ChevronDown className="h-3.5 w-3.5 rotate-180 text-slate-300 transition group-hover:text-white" />
        </button>
      )}
    </div>
  );
}
