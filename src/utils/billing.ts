import type {
  BillSummary,
  Medicine,
  OrderItem,
  OrderType,
} from '@/types/pharmacy';

export const STORE_DISCOUNT_PERCENT = 15;

export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function getDiscountedPrice(
  mrp: number,
  discountPercent: number = STORE_DISCOUNT_PERCENT
): number {
  return roundCurrency(mrp * (1 - discountPercent / 100));
}

export function formatINR(amount: number): string {
  const rounded = roundCurrency(amount);
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.005;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export function formatToken(sequence: number): string {
  return `#MS-${sequence}`;
}

export function tokenToRouteSlug(tokenNumber: string): string {
  return tokenNumber.replace(/^#/, '').toUpperCase();
}

export function normalizeTokenParam(param: string): string {
  const decoded = decodeURIComponent(param).trim().toUpperCase();
  if (decoded.startsWith('#MS-')) return decoded;
  if (decoded.startsWith('MS-')) return `#${decoded}`;
  if (/^\d+$/.test(decoded)) return `#MS-${decoded}`;
  return decoded.startsWith('#') ? decoded : `#${decoded}`;
}

export function buildOrderItem(
  medicine: Medicine,
  quantity: number,
  discountPercent: number = STORE_DISCOUNT_PERCENT,
  extra?: { isSubstituted?: boolean; originalBrandName?: string }
): OrderItem {
  const safeQty = Math.max(1, Math.floor(quantity));
  const discountedUnitPrice = getDiscountedPrice(medicine.mrp, discountPercent);
  const lineMrpTotal = roundCurrency(medicine.mrp * safeQty);
  const lineNetTotal = roundCurrency(discountedUnitPrice * safeQty);
  const lineDiscountAmount = roundCurrency(lineMrpTotal - lineNetTotal);

  return {
    medicineId: medicine.id,
    brandName: medicine.brandName,
    saltComposition: medicine.saltComposition,
    packSize: medicine.packSize,
    mrp: medicine.mrp,
    quantity: safeQty,
    discountedUnitPrice,
    lineMrpTotal,
    lineDiscountAmount,
    lineNetTotal,
    ...extra,
  };
}

export function calculateBill(
  items: OrderItem[],
  discountPercent: number = STORE_DISCOUNT_PERCENT
): BillSummary {
  const totalMrp = roundCurrency(
    items.reduce((sum, item) => sum + item.lineMrpTotal, 0)
  );
  const finalPayable = roundCurrency(
    items.reduce((sum, item) => sum + item.lineNetTotal, 0)
  );
  const totalDiscount = roundCurrency(totalMrp - finalPayable);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    totalMrp,
    discountPercent,
    totalDiscount,
    finalPayable,
    itemCount: items.length,
    totalUnits,
  };
}

export function computeOrderType(
  items: Array<unknown>,
  prescriptionImage?: string
): OrderType {
  const hasItems = items.length > 0;
  const hasParcha = Boolean(prescriptionImage);
  if (hasItems && hasParcha) return 'COMBINED';
  if (hasParcha) return 'PARCHA_UPLOAD';
  return 'MEDICINE_LIST';
}

export function normalizeSalt(salt: string): string {
  return salt.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findSameSaltAlternatives(
  originalSalt: string,
  medicines: Medicine[],
  excludeMedicineId?: string,
  onlyInStock: boolean = true
): Medicine[] {
  const target = normalizeSalt(originalSalt);
  return medicines
    .filter((med) => {
      if (excludeMedicineId && med.id === excludeMedicineId) return false;
      if (onlyInStock && !med.inStock) return false;
      return normalizeSalt(med.saltComposition) === target;
    })
    .sort((a, b) => a.mrp - b.mrp);
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function sanitizeIndianPhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(0, 10);
}

export function isValidIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim());
}

/**
 * Plays a pleasant, subtle two-tone chime via Web Audio API for the TV Display
 * when a new token moves to READY FOR PICKUP. Gracefully no-ops if muted or blocked.
 */
export function playReadyChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [
      { freq: 659.25, start: 0, duration: 0.28 }, // E5
      { freq: 880.0, start: 0.22, duration: 0.45 }, // A5
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + note.start + 0.04);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.05);
    }

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore audio context autoplay restrictions until user interacts
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
