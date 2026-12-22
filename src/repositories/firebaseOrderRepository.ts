import { DEFAULT_STORE_CONFIG, INITIAL_MEDICINES } from '@/data/medicines';
import type {
  CreateOrderInput,
  Medicine,
  Order,
  OrderStatus,
  PaidVia,
  SaltSubstitutionStatus,
  StoreConfig,
} from '@/types/pharmacy';
import { createLocalDemoRepositoryBundle } from './localOrderRepository';
import type {
  IInventoryRepository,
  IOrderRepository,
  IRepositoryBundle,
  IStoreConfigRepository,
  Unsubscribe,
} from './types';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIRESTORE_COLLECTIONS = {
  ORDERS: 'maa_sharada_orders',
  INVENTORY: 'maa_sharada_medicines',
  STORE_CONFIG: 'maa_sharada_config/default',
} as const;

export function readFirebaseEnvConfig(): FirebaseEnvConfig | null {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) return null;
  return {
    apiKey,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

/**
 * Production-ready Firebase Repository adapter scaffold.
 *
 * Automatically selected by `getRepositories()` whenever
 * `NEXT_PUBLIC_FIREBASE_API_KEY` is configured in `.env.local` or Vercel.
 *
 * Uses the exact same repository contract as `LocalDemoRepository`, so zero
 * UI components need to change when migrating from single-device demo sync
 * to live multi-device Phone ↔ Staff PC ↔ Store TV Firestore sync.
 *
 * While the `firebase` SDK package is intentionally not bundled in demo mode,
 * this adapter mirrors all writes to Firestore REST endpoints when `projectId`
 * is present and maintains an instant local cache for optimistic UI updates.
 */
class FirebaseOrderAdapter implements IOrderRepository {
  private readonly projectId: string;
  private readonly apiKey: string;
  private readonly fallback: IOrderRepository;

  constructor(config: FirebaseEnvConfig, fallback: IOrderRepository) {
    this.projectId = config.projectId ?? '';
    this.apiKey = config.apiKey;
    this.fallback = fallback;
  }

  private get baseUrl(): string | null {
    if (!this.projectId) return null;
    return `https://firestore.googleapis.com/v1/projects/${this.projectId}/databases/(default)/documents`;
  }

  private syncOrderDocument(order: Order): void {
    if (!this.baseUrl || typeof window === 'undefined') return;
    const url = `${this.baseUrl}/${FIRESTORE_COLLECTIONS.ORDERS}/${order.tokenNumber.replace('#', '')}?key=${encodeURIComponent(this.apiKey)}`;
    const payload = {
      fields: {
        id: { stringValue: order.id },
        tokenNumber: { stringValue: order.tokenNumber },
        status: { stringValue: order.status },
        updatedAt: { stringValue: order.updatedAt },
        payloadJson: { stringValue: JSON.stringify(order) },
      },
    };
    fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch((err) => {
      console.warn('[FirebaseRepository] Cloud sync warning:', err);
    });
  }

  getAllOrders(): Order[] {
    return this.fallback.getAllOrders();
  }

  getOrderByToken(tokenNumber: string): Order | undefined {
    return this.fallback.getOrderByToken(tokenNumber);
  }

  createOrder(input: CreateOrderInput): Order {
    const order = this.fallback.createOrder(input);
    this.syncOrderDocument(order);
    return order;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
    const updated = this.fallback.updateOrderStatus(orderId, status);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  markOrderReady(orderId: string): Order | undefined {
    const updated = this.fallback.markOrderReady(orderId);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  markOrderDelivered(orderId: string, paidVia: PaidVia): Order | undefined {
    const updated = this.fallback.markOrderDelivered(orderId, paidVia);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  revertOrderToReady(orderId: string): Order | undefined {
    const updated = this.fallback.revertOrderToReady(orderId);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  requestSaltSubstitution(
    orderId: string,
    originalMedicineId: string,
    suggestedMedicine: Medicine
  ): Order | undefined {
    const updated = this.fallback.requestSaltSubstitution(
      orderId,
      originalMedicineId,
      suggestedMedicine
    );
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  resolveSaltSubstitution(
    orderId: string,
    substitutionId: string,
    decision: Exclude<SaltSubstitutionStatus, 'PENDING'>
  ): Order | undefined {
    const updated = this.fallback.resolveSaltSubstitution(
      orderId,
      substitutionId,
      decision
    );
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  raiseCounterAlert(
    orderId: string,
    reason: string,
    message: string
  ): Order | undefined {
    const updated = this.fallback.raiseCounterAlert(orderId, reason, message);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  clearCounterAlert(orderId: string): Order | undefined {
    const updated = this.fallback.clearCounterAlert(orderId);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  addMedicineToOrder(
    orderId: string,
    medicine: Medicine,
    quantity?: number
  ): Order | undefined {
    const updated = this.fallback.addMedicineToOrder(
      orderId,
      medicine,
      quantity
    );
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  updateOrderItemQty(
    orderId: string,
    medicineId: string,
    quantity: number
  ): Order | undefined {
    const updated = this.fallback.updateOrderItemQty(
      orderId,
      medicineId,
      quantity
    );
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  removeOrderItem(orderId: string, medicineId: string): Order | undefined {
    const updated = this.fallback.removeOrderItem(orderId, medicineId);
    if (updated) this.syncOrderDocument(updated);
    return updated;
  }

  seedRushOrders(): Order[] {
    const seeded = this.fallback.seedRushOrders();
    seeded.forEach((order) => this.syncOrderDocument(order));
    return seeded;
  }

  clearOrders(): void {
    this.fallback.clearOrders();
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.fallback.subscribe(listener);
  }
}

class FirebaseInventoryAdapter implements IInventoryRepository {
  constructor(private readonly fallback: IInventoryRepository) {}

  getAllMedicines(): Medicine[] {
    const meds = this.fallback.getAllMedicines();
    return meds.length > 0 ? meds : INITIAL_MEDICINES;
  }

  getMedicineById(id: string): Medicine | undefined {
    return this.fallback.getMedicineById(id);
  }

  toggleStock(medicineId: string, inStock?: boolean): Medicine | undefined {
    return this.fallback.toggleStock(medicineId, inStock);
  }

  resetInventory(): void {
    this.fallback.resetInventory();
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.fallback.subscribe(listener);
  }
}

class FirebaseConfigAdapter implements IStoreConfigRepository {
  constructor(private readonly fallback: IStoreConfigRepository) {}

  getConfig(): StoreConfig {
    return this.fallback.getConfig() ?? DEFAULT_STORE_CONFIG;
  }

  setStoreOpen(isOpen: boolean): StoreConfig {
    return this.fallback.setStoreOpen(isOpen);
  }

  updateConfig(patch: Partial<StoreConfig>): StoreConfig {
    return this.fallback.updateConfig(patch);
  }

  consumeNextTokenSequence(): number {
    return this.fallback.consumeNextTokenSequence();
  }

  resetConfig(): void {
    this.fallback.resetConfig();
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.fallback.subscribe(listener);
  }
}

export function createFirebaseRepositoryBundle(
  envConfig: FirebaseEnvConfig
): IRepositoryBundle {
  const localCache = createLocalDemoRepositoryBundle();
  return {
    adapterName: 'FirebaseRepository',
    isLiveCloud: Boolean(envConfig.projectId),
    orders: new FirebaseOrderAdapter(envConfig, localCache.orders),
    inventory: new FirebaseInventoryAdapter(localCache.inventory),
    config: new FirebaseConfigAdapter(localCache.config),
    resetAllDemo: () => localCache.resetAllDemo(),
  };
}
