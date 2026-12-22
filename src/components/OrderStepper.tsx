'use client';

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
} from 'lucide-react';
import type { OrderStatus } from '@/types/pharmacy';

interface OrderStepperProps {
  status: OrderStatus;
  hadActionNeeded?: boolean;
}

export function OrderStepper({
  status,
  hadActionNeeded = false,
}: OrderStepperProps) {
  const isPreparing = status === 'PREPARING';
  const isActionNeeded = status === 'ACTION_NEEDED';
  const isReady = status === 'READY';
  const isDelivered = status === 'DELIVERED';

  const steps = [
    {
      key: 'BOOKED',
      title: 'Order Booked & Preparing',
      subtitle: 'Auto-accepted • Medicines being picked',
      icon: ClipboardCheck,
      state: isPreparing
        ? 'active'
        : isActionNeeded || isReady || isDelivered
          ? 'done'
          : 'upcoming',
    },
    {
      key: 'ACTION_NEEDED',
      title: 'Action Needed',
      subtitle: isActionNeeded
        ? 'Please respond below'
        : hadActionNeeded
          ? 'Confirmed with pharmacist'
          : 'Only if salt/parcha check needed',
      icon: AlertTriangle,
      state: isActionNeeded
        ? 'alert'
        : hadActionNeeded && (isReady || isDelivered)
          ? 'done'
          : 'skipped',
    },
    {
      key: 'READY',
      title: 'Ready for Pickup',
      subtitle: 'Express Counter par apna Token # dikhayein',
      icon: PackageCheck,
      state: isReady ? 'active' : isDelivered ? 'done' : 'upcoming',
    },
    {
      key: 'DELIVERED',
      title: 'Delivered ✓',
      subtitle: 'Order Picked Up & Paid — Dhanyavaad!',
      icon: CheckCircle2,
      state: isDelivered ? 'done' : 'upcoming',
    },
  ] as const;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <h2 className="mb-4 text-xs font-bold tracking-wider text-slate-400 uppercase">
        Live Order Progress
      </h2>
      <ol className="space-y-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isLast = index === steps.length - 1;

          const circleClass =
            step.state === 'done'
              ? 'bg-emerald-700 text-white border-emerald-700'
              : step.state === 'active'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-600 ring-4 ring-emerald-500/15'
                : step.state === 'alert'
                  ? 'bg-amber-500 text-white border-amber-500 ring-4 ring-amber-500/20 animate-pulse'
                  : 'bg-slate-50 text-slate-300 border-slate-200';

          const lineClass =
            step.state === 'done'
              ? 'bg-emerald-600'
              : step.state === 'alert'
                ? 'bg-amber-300'
                : 'bg-slate-200';

          const titleClass =
            step.state === 'alert'
              ? 'text-amber-800 font-extrabold'
              : step.state === 'active' || step.state === 'done'
                ? 'text-slate-900 font-bold'
                : 'text-slate-400 font-semibold';

          return (
            <li key={step.key} className="relative flex items-start gap-3.5">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-9 left-[17px] h-[calc(100%-8px)] w-0.5 ${lineClass}`}
                />
              )}
              <div
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${circleClass}`}
              >
                {step.state === 'done' && step.key !== 'DELIVERED' ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 pt-1">
                <p className={`text-sm leading-tight ${titleClass}`}>
                  {step.title}
                </p>
                <p
                  className={`mt-0.5 text-xs ${
                    step.state === 'alert'
                      ? 'font-medium text-amber-700'
                      : step.state === 'active'
                        ? 'font-medium text-emerald-700'
                        : 'text-slate-500'
                  }`}
                >
                  {step.subtitle}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
