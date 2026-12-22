'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Clock,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePharmacyStore } from '@/hooks/usePharmacyStore';
import { playReadyChime } from '@/utils/billing';

const emptySubscribe = () => () => {};
const getOriginClient = () => window.location.origin;
const getOriginServer = () => 'https://maa-sharada-medical.vercel.app';

export function TVTokenBoard() {
  const { orders, storeConfig, isHydrated } = usePharmacyStore();
  const originUrl = useSyncExternalStore(
    emptySubscribe,
    getOriginClient,
    getOriginServer
  );
  const [clock, setClock] = useState<string>('');
  const [dateLabel, setDateLabel] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const previousReadyIdsRef = useRef<Set<string> | null>(null);
  const [recentlyAnnouncedToken, setRecentlyAnnouncedToken] = useState<
    string | null
  >(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
      setDateLabel(
        now.toLocaleDateString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
        })
      );
    };
    const initTimer = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const preparingTokens = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'PREPARING')
        .sort((a, b) => a.tokenSequence - b.tokenSequence),
    [orders]
  );

  const readyTokens = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'READY')
        .sort((a, b) => {
          const aTime = a.readyAt ? new Date(a.readyAt).getTime() : 0;
          const bTime = b.readyAt ? new Date(b.readyAt).getTime() : 0;
          return bTime - aTime;
        }),
    [orders]
  );

  // Privacy-first: ONLY token numbers for the public alert ticker — NEVER medicine/salt/phone!
  const actionTokens = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'ACTION_NEEDED')
        .sort((a, b) => a.tokenSequence - b.tokenSequence),
    [orders]
  );

  // Play chime automatically whenever a new token enters READY
  useEffect(() => {
    if (!isHydrated) return;
    const currentReadyIds = new Set(readyTokens.map((t) => t.id));
    if (previousReadyIdsRef.current === null) {
      previousReadyIdsRef.current = currentReadyIds;
      return;
    }

    const newlyReady = readyTokens.find(
      (t) => !previousReadyIdsRef.current?.has(t.id)
    );
    if (newlyReady) {
      if (soundEnabled) {
        playReadyChime();
      }
      const showTimer = setTimeout(() => {
        setRecentlyAnnouncedToken(newlyReady.tokenNumber);
      }, 0);
      const hideTimer = setTimeout(() => {
        setRecentlyAnnouncedToken(null);
      }, 6000);
      previousReadyIdsRef.current = currentReadyIds;
      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    }
    previousReadyIdsRef.current = currentReadyIds;
  }, [isHydrated, readyTokens, soundEnabled]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      // Test chime unlocks browser audio autoplay policy on TV screens
      playReadyChime();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#061814] text-white select-none">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-900/80 bg-[#04110e] px-6 py-4 lg:px-10">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-2xl font-black text-white shadow-lg shadow-emerald-900/60">
            +
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
              {storeConfig.storeName}
            </h1>
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-300 uppercase sm:text-sm">
              <span>Express Pickup Token Display</span>
              <span className="h-1 w-1 rounded-full bg-emerald-500" />
              <span>Flat {storeConfig.discountPercent}% OFF</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Open / Closed Indicator */}
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-extrabold tracking-wide uppercase sm:text-sm ${
              storeConfig.isOpen
                ? 'border-emerald-500/60 bg-emerald-900/60 text-emerald-200'
                : 'border-rose-500/60 bg-rose-950/70 text-rose-200'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                storeConfig.isOpen
                  ? 'animate-pulse bg-emerald-400'
                  : 'bg-rose-400'
              }`}
            />
            {storeConfig.isOpen ? 'Orders Open' : 'Orders Paused'}
          </div>

          {/* Chime Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={
              soundEnabled
                ? 'Sound chime ON (click to mute)'
                : 'Sound chime OFF (click to enable & test)'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              soundEnabled
                ? 'border-emerald-700 bg-emerald-950 text-emerald-300 hover:bg-emerald-900'
                : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? 'Chime ON' : 'Muted'}
            </span>
          </button>

          {/* Live Clock */}
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5 text-lg font-extrabold tabular-nums text-white sm:text-2xl">
              <Clock className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
              <span>{clock || '--:--:--'}</span>
            </div>
            <p className="text-[11px] font-medium text-emerald-300/80 uppercase tracking-wider">
              {dateLabel}
            </p>
          </div>
        </div>
      </header>

      {/* Main Announcement Banner (briefly glows when a new token becomes Ready) */}
      {recentlyAnnouncedToken && (
        <div className="flex items-center justify-center gap-3 bg-emerald-500 px-6 py-2.5 text-center text-slate-950">
          <Sparkles className="h-5 w-5" />
          <p className="text-base font-black tracking-wide uppercase sm:text-xl">
            Now Ready at Express Counter: {recentlyAnnouncedToken}
          </p>
        </div>
      )}

      {/* Main 3-Zone Landscape TV Grid */}
      <main className="grid flex-1 grid-cols-1 gap-5 p-5 lg:grid-cols-12 lg:gap-6 lg:p-8">
        {/* Left Zone: PREPARING (4 cols) */}
        <section className="flex flex-col rounded-3xl border border-slate-700/70 bg-slate-900/75 p-5 lg:col-span-4 lg:p-6">
          <div className="mb-5 flex items-center justify-between border-b border-slate-700/80 pb-4">
            <div>
              <h2 className="text-xl font-black tracking-wide text-amber-300 uppercase xl:text-2xl">
                Preparing
              </h2>
              <p className="text-xs font-medium text-slate-400">
                Packing in progress • Tayyari jaari hai
              </p>
            </div>
            <span className="rounded-2xl bg-slate-800 px-4 py-1.5 text-2xl font-black tabular-nums text-amber-300">
              {preparingTokens.length}
            </span>
          </div>

          {preparingTokens.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 py-14 text-center">
              <p className="text-lg font-bold text-slate-500">
                No tokens waiting
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Scan QR code to skip the line
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-2">
              {preparingTokens.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-center rounded-2xl border border-amber-500/25 bg-slate-800/90 px-3 py-5 text-center shadow-inner"
                >
                  <span className="text-3xl font-black tracking-tight tabular-nums text-white xl:text-4xl">
                    {order.tokenNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Center Hero Zone: READY FOR PICKUP (5 cols) */}
        <section className="flex flex-col rounded-3xl border-2 border-emerald-500/70 bg-gradient-to-b from-emerald-950/90 to-[#05241b] p-5 shadow-2xl shadow-emerald-950/80 lg:col-span-5 lg:p-6">
          <div className="mb-5 flex items-center justify-between border-b border-emerald-700/60 pb-4">
            <div>
              <h2 className="text-2xl font-black tracking-wide text-emerald-300 uppercase xl:text-3xl">
                Ready for Pickup
              </h2>
              <p className="text-xs font-semibold text-emerald-200/80 sm:text-sm">
                Express Counter par apna Token # dikhayein
              </p>
            </div>
            <span className="rounded-2xl bg-emerald-500 px-4 py-1.5 text-2xl font-black tabular-nums text-slate-950 shadow-lg">
              {readyTokens.length}
            </span>
          </div>

          {readyTokens.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-700/50 py-14 text-center">
              <p className="text-xl font-bold text-emerald-300/60">
                Ready tokens appear here
              </p>
              <p className="mt-1 text-sm text-emerald-400/40">
                Audio chime plays when packed
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {readyTokens.map((order, idx) => (
                <div
                  key={order.id}
                  className={`flex flex-col items-center justify-center rounded-3xl border-2 px-4 py-7 text-center transition ${
                    idx === 0
                      ? 'tv-ready-pulse border-emerald-300 bg-emerald-500 text-slate-950'
                      : 'border-emerald-400/70 bg-emerald-600/90 text-white'
                  }`}
                >
                  <span
                    className={`text-[11px] font-black tracking-[0.2em] uppercase ${
                      idx === 0 ? 'text-emerald-950' : 'text-emerald-100'
                    }`}
                  >
                    {idx === 0 ? 'Collect Now' : 'Ready'}
                  </span>
                  <span className="mt-1 text-5xl font-black tracking-tight tabular-nums xl:text-6xl">
                    {order.tokenNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Zone: Scan QR Code Card (3 cols) */}
        <aside className="flex flex-col items-center justify-between rounded-3xl border border-emerald-800/70 bg-white p-6 text-center text-slate-900 shadow-2xl lg:col-span-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold tracking-wide text-emerald-800 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Flat {storeConfig.discountPercent}% OFF
            </span>
            <h3 className="mt-3 text-2xl font-black leading-tight text-slate-900">
              Line Mein Mat Lago
            </h3>
            <p className="mt-1 text-sm font-semibold text-emerald-700">
              Scan to Order • Express Pickup
            </p>
          </div>

          <div className="my-5 rounded-3xl border-4 border-emerald-700 bg-white p-4 shadow-md">
            <QRCodeSVG
              value={`${originUrl}/`}
              size={188}
              level="M"
              includeMargin={false}
              fgColor="#064e3b"
            />
          </div>

          <div className="w-full space-y-2">
            <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white">
              <p className="text-xs font-bold tracking-wide text-emerald-300 uppercase">
                No App • No Login
              </p>
              <p className="mt-0.5 text-sm font-extrabold">
                Phone se Order • Counter pe Pay
              </p>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Privacy-first token display
            </p>
          </div>
        </aside>
      </main>

      {/* Bottom Amber Alert Ticker — STRICTLY visible only when active; NEVER medicine/salt/phone names */}
      {actionTokens.length > 0 && (
        <div className="flex items-center overflow-hidden border-t-2 border-amber-300 bg-amber-400 text-slate-950 shadow-2xl">
          <div className="z-10 flex shrink-0 items-center gap-2 bg-amber-500 px-5 py-3.5 font-black tracking-wide uppercase">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-sm sm:text-base">Attention</span>
          </div>
          <div className="relative flex-1 overflow-hidden py-3.5">
            <div className="tv-ticker-track flex w-max items-center gap-10 px-6 whitespace-nowrap">
              {[...actionTokens, ...actionTokens, ...actionTokens].map(
                (order, i) => (
                  <span
                    key={`${order.id}-${i}`}
                    className="inline-flex items-center gap-2.5 text-lg font-black tracking-tight sm:text-xl"
                  >
                    <span className="rounded-lg bg-slate-950 px-3 py-1 tabular-nums text-amber-300">
                      {order.tokenNumber}
                    </span>
                    <span>— Phone Check Karein / Express Counter</span>
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
