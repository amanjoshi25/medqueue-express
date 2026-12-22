import {
  DEFAULT_STORE_CONFIG,
  INITIAL_MEDICINES,
  SAMPLE_PARCHA_DATA_URL,
} from '@/data/medicines';
import type {
  CreateOrderInput,
  Medicine,
  Order,
  OrderItem,
  OrderStatus,
  PaidVia,
  SaltSubstitution,
  SaltSubstitutionStatus,
  StoreConfig,
  SyncChannelMessage,
} from '@/types/pharmacy';
import {
  buildOrderItem,
  calculateBill,
  computeOrderType,
  formatToken,
  generateId,
  getDiscountedPrice,
  normalizeTokenParam,
} from '@/utils/billing';
import type {
  IInventoryRepository,
  IOrderRepository,
  IRepositoryBundle,
  IStoreConfigRepository,
  Unsubscribe,
} from './types';

const STORAGE_KEYS = {
  ORDERS: 'maa_sharada_orders_v1',
  INVENTORY: 'maa_sharada_inventory_v1',
  CONFIG: 'maa_sharada_config_v1',
  INITIALIZED: 'maa_sharada_initialized_v1',
} as const;

const CHANNEL_NAME = 'maa-sharada-medical-sync-v1';

const isBrowser = (): boolean => typeof window !== 'undefined';

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle quota exceeded gracefully (e.g., very large prescription images)
    console.warn(`[LocalDemoRepository] Could not persist key: ${key}`);
  }
}

/**
 * Generates 5 realistic Kanpur evening-rush orders covering every stage
 * (Preparing, Action Needed with Same-Salt & Counter Query, Ready, Delivered).
 */
function buildRushOrders(
  startSequence: number,
  medicines: Medicine[],
  discountPercent: number
): { orders: Order[]; nextSequence: number } {
  const byId = (id: string): Medicine =>
    medicines.find((m) => m.id === id) ?? medicines[0];

  const minutesAgo = (mins: number): string =>
    new Date(Date.now() - mins * 60_000).toISOString();

  let seq = startSequence;

  // Order 1: PREPARING (Medicine List)
  const o1Items: OrderItem[] = [
    buildOrderItem(byId('med-pan-d'), 2, discountPercent),
    buildOrderItem(byId('med-combiflam'), 1, discountPercent),
    buildOrderItem(byId('med-electral-ors'), 3, discountPercent),
  ];
  const o1Seq = seq++;
  const order1: Order = {
    id: generateId('ord'),
    tokenNumber: formatToken(o1Seq),
    tokenSequence: o1Seq,
    createdAt: minutesAgo(4),
    updatedAt: minutesAgo(4),
    customerName: 'Rahul Tiwari',
    customerPhone: '9839123456',
    orderType: 'MEDICINE_LIST',
    items: o1Items,
    status: 'PREPARING',
    paymentMode: 'PAY_AT_COUNTER',
    paymentStatus: 'PENDING',
    saltSubstitutions: [],
    discountPercent,
    bill: calculateBill(o1Items, discountPercent),
  };

  // Order 2: PREPARING (Parcha Upload only — ready to demo inline Add Medicines to Bill!)
  const o2Seq = seq++;
  const order2: Order = {
    id: generateId('ord'),
    tokenNumber: formatToken(o2Seq),
    tokenSequence: o2Seq,
    createdAt: minutesAgo(7),
    updatedAt: minutesAgo(7),
    customerName: 'Sunita Devi',
    customerPhone: '9415087654',
    orderType: 'PARCHA_UPLOAD',
    items: [],
    prescriptionImage: SAMPLE_PARCHA_DATA_URL,
    prescriptionNote: '1 strip each as written by Dr. Mishra',
    status: 'PREPARING',
    paymentMode: 'PAY_AT_COUNTER',
    paymentStatus: 'PENDING',
    saltSubstitutions: [],
    discountPercent,
    bill: calculateBill([], discountPercent),
  };

  // Order 3: ACTION_NEEDED (Same-Salt substitution pending: Dolo 650 -> Calpol 650)
  const dolo = byId('med-dolo-650');
  const calpol = byId('med-calpol-650');
  const o3Items: OrderItem[] = [
    buildOrderItem(dolo, 2, discountPercent),
    buildOrderItem(byId('med-azithral-500'), 1, discountPercent),
    buildOrderItem(byId('med-limcee-500'), 1, discountPercent),
  ];
  const o3Sub: SaltSubstitution = {
    id: generateId('sub'),
    originalMedicineId: dolo.id,
    originalBrandName: dolo.brandName,
    originalSalt: dolo.saltComposition,
    originalPackSize: dolo.packSize,
    originalMrp: dolo.mrp,
    suggestedMedicineId: calpol.id,
    suggestedBrandName: calpol.brandName,
    suggestedSalt: calpol.saltComposition,
    suggestedPackSize: calpol.packSize,
    suggestedMrp: calpol.mrp,
    suggestedDiscountedPrice: getDiscountedPrice(calpol.mrp, discountPercent),
    quantity: 2,
    status: 'PENDING',
    requestedAt: minutesAgo(6),
  };
  const o3Seq = seq++;
  const order3: Order = {
    id: generateId('ord'),
    tokenNumber: formatToken(o3Seq),
    tokenSequence: o3Seq,
    createdAt: minutesAgo(11),
    updatedAt: minutesAgo(6),
    customerName: 'Ankit Verma',
    customerPhone: '9935112233',
    orderType: 'MEDICINE_LIST',
    items: o3Items,
    status: 'ACTION_NEEDED',
    paymentMode: 'PAY_AT_COUNTER',
    paymentStatus: 'PENDING',
    saltSubstitutions: [o3Sub],
    discountPercent,
    bill: calculateBill(o3Items, discountPercent),
  };

  // Order 4: READY FOR PICKUP (Pulses on TV Display)
  const o4Items: OrderItem[] = [
    buildOrderItem(byId('med-telma-40'), 2, discountPercent),
    buildOrderItem(byId('med-glycomet-gp-1'), 2, discountPercent),
    buildOrderItem(byId('med-atorva-10'), 1, discountPercent),
    buildOrderItem(byId('med-ecosprin-75'), 1, discountPercent),
  ];
  const o4Seq = seq++;
  const order4: Order = {
    id: generateId('ord'),
    tokenNumber: formatToken(o4Seq),
    tokenSequence: o4Seq,
    createdAt: minutesAgo(18),
    updatedAt: minutesAgo(2),
    readyAt: minutesAgo(2),
    customerName: 'Rajesh Gupta',
    customerPhone: '9838054321',
    orderType: 'MEDICINE_LIST',
    items: o4Items,
    status: 'READY',
    paymentMode: 'PAY_AT_COUNTER',
    paymentStatus: 'PENDING',
    saltSubstitutions: [],
    discountPercent,
    bill: calculateBill(o4Items, discountPercent),
  };

  // Order 5: DELIVERED & PAID
  const o5Items: OrderItem[] = [
    buildOrderItem(byId('med-shelcal-500'), 1, discountPercent),
    buildOrderItem(byId('med-neurobion-forte'), 1, discountPercent),
    buildOrderItem(byId('med-volini-gel'), 1, discountPercent),
  ];
  const o5Seq = seq++;
  const order5: Order = {
    id: generateId('ord'),
    tokenNumber: formatToken(o5Seq),
    tokenSequence: o5Seq,
    createdAt: minutesAgo(35),
    updatedAt: minutesAgo(19),
    readyAt: minutesAgo(24),
    deliveredAt: minutesAgo(19),
    customerName: 'Priya Srivastava',
    customerPhone: '9792334455',
    orderType: 'MEDICINE_LIST',
    items: o5Items,
    status: 'DELIVERED',
    paymentMode: 'PAY_AT_COUNTER',
    paymentStatus: 'PAID',
    paidVia: 'SHOP_UPI',
    saltSubstitutions: [],
    discountPercent,
    bill: calculateBill(o5Items, discountPercent),
  };

  return {
    orders: [order1, order2, order3, order4, order5],
    nextSequence: seq,
  };
}

class SyncHub {
  private readonly originId = generateId('tab');
  private channel: BroadcastChannel | null = null;
  private listeners = new Map<string, Set<() => void>>();
  private storageBound = false;

  constructor() {
    this.ensureBound();
  }

  private ensureBound(): void {
    if (!isBrowser()) return;

    if (!this.channel && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event: MessageEvent<SyncChannelMessage>) => {
          const msg = event.data;
          if (!msg || msg.originId === this.originId) return;
          this.notifyForMessage(msg.type);
        };
      } catch {
        this.channel = null;
      }
    }

    if (!this.storageBound) {
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEYS.ORDERS) {
          this.emitLocal('orders');
        } else if (event.key === STORAGE_KEYS.INVENTORY) {
          this.emitLocal('inventory');
        } else if (event.key === STORAGE_KEYS.CONFIG) {
          this.emitLocal('config');
        } else if (event.key === null) {
          this.emitLocal('orders');
          this.emitLocal('inventory');
          this.emitLocal('config');
        }
      });
      this.storageBound = true;
    }
  }

  private notifyForMessage(type: SyncChannelMessage['type']): void {
    if (type === 'ORDERS_UPDATED') this.emitLocal('orders');
    if (type === 'INVENTORY_UPDATED') this.emitLocal('inventory');
    if (type === 'CONFIG_UPDATED') this.emitLocal('config');
    if (type === 'ALL_RESET') {
      this.emitLocal('orders');
      this.emitLocal('inventory');
      this.emitLocal('config');
    }
  }

  emitLocal(topic: 'orders' | 'inventory' | 'config'): void {
    const set = this.listeners.get(topic);
    if (!set) return;
    for (const listener of set) {
      listener();
    }
  }

  broadcast(type: SyncChannelMessage['type']): void {
    this.ensureBound();
    this.notifyForMessage(type);
    if (this.channel) {
      try {
        this.channel.postMessage({
          type,
          timestamp: Date.now(),
          originId: this.originId,
        } satisfies SyncChannelMessage);
      } catch {
        // Ignore broadcast error if channel is closed
      }
    }
  }

  subscribe(
    topic: 'orders' | 'inventory' | 'config',
    listener: () => void
  ): Unsubscribe {
    this.ensureBound();
    let set = this.listeners.get(topic);
    if (!set) {
      set = new Set();
      this.listeners.set(topic, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }
}

class LocalConfigRepository implements IStoreConfigRepository {
  constructor(private readonly sync: SyncHub) {}

  getConfig(): StoreConfig {
    const stored = readJson<Partial<StoreConfig> | null>(
      STORAGE_KEYS.CONFIG,
      null
    );
    if (!stored) return { ...DEFAULT_STORE_CONFIG };
    return { ...DEFAULT_STORE_CONFIG, ...stored };
  }

  private save(config: StoreConfig): StoreConfig {
    writeJson(STORAGE_KEYS.CONFIG, config);
    this.sync.broadcast('CONFIG_UPDATED');
    return config;
  }

  setStoreOpen(isOpen: boolean): StoreConfig {
    return this.save({ ...this.getConfig(), isOpen });
  }

  updateConfig(patch: Partial<StoreConfig>): StoreConfig {
    return this.save({ ...this.getConfig(), ...patch });
  }

  consumeNextTokenSequence(): number {
    const config = this.getConfig();
    const seq = config.nextTokenSequence;
    this.save({ ...config, nextTokenSequence: seq + 1 });
    return seq;
  }

  resetConfig(): void {
    this.save({ ...DEFAULT_STORE_CONFIG });
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.sync.subscribe('config', listener);
  }
}

class LocalInventoryRepository implements IInventoryRepository {
  constructor(private readonly sync: SyncHub) {}

  getAllMedicines(): Medicine[] {
    const stored = readJson<Medicine[] | null>(STORAGE_KEYS.INVENTORY, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      return INITIAL_MEDICINES.map((m) => ({ ...m }));
    }
    return stored;
  }

  getMedicineById(id: string): Medicine | undefined {
    return this.getAllMedicines().find((m) => m.id === id);
  }

  toggleStock(medicineId: string, inStock?: boolean): Medicine | undefined {
    const meds = this.getAllMedicines();
    const idx = meds.findIndex((m) => m.id === medicineId);
    if (idx === -1) return undefined;
    const nextInStock = inStock ?? !meds[idx].inStock;
    const updated: Medicine = {
      ...meds[idx],
      inStock: nextInStock,
      lowStock: nextInStock ? false : meds[idx].lowStock,
    };
    const nextList = [...meds];
    nextList[idx] = updated;
    writeJson(STORAGE_KEYS.INVENTORY, nextList);
    this.sync.broadcast('INVENTORY_UPDATED');
    return updated;
  }

  resetInventory(): void {
    writeJson(
      STORAGE_KEYS.INVENTORY,
      INITIAL_MEDICINES.map((m) => ({ ...m }))
    );
    this.sync.broadcast('INVENTORY_UPDATED');
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.sync.subscribe('inventory', listener);
  }
}

class LocalOrderRepository implements IOrderRepository {
  constructor(
    private readonly sync: SyncHub,
    private readonly inventory: LocalInventoryRepository,
    private readonly config: LocalConfigRepository
  ) {}

  private ensureSeededOnce(): void {
    if (!isBrowser()) return;
    const alreadyInit = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!alreadyInit) {
      window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      const meds = this.inventory.getAllMedicines();
      const cfg = this.config.getConfig();
      const { orders, nextSequence } = buildRushOrders(
        cfg.nextTokenSequence,
        meds,
        cfg.discountPercent
      );
      writeJson(STORAGE_KEYS.ORDERS, orders);
      writeJson(STORAGE_KEYS.INVENTORY, meds);
      writeJson(STORAGE_KEYS.CONFIG, {
        ...cfg,
        nextTokenSequence: nextSequence,
      });
    }
  }

  getAllOrders(): Order[] {
    this.ensureSeededOnce();
    const orders = readJson<Order[]>(STORAGE_KEYS.ORDERS, []);
    return [...orders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getOrderByToken(tokenNumber: string): Order | undefined {
    const normalized = normalizeTokenParam(tokenNumber);
    return this.getAllOrders().find(
      (o) => normalizeTokenParam(o.tokenNumber) === normalized
    );
  }

  private saveOrders(orders: Order[]): void {
    writeJson(STORAGE_KEYS.ORDERS, orders);
    this.sync.broadcast('ORDERS_UPDATED');
  }

  private mutateOrder(
    orderId: string,
    updater: (order: Order) => Order
  ): Order | undefined {
    const orders = this.getAllOrders();
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return undefined;
    const updated = updater(orders[idx]);
    const nextOrders = [...orders];
    nextOrders[idx] = updated;
    this.saveOrders(nextOrders);
    return updated;
  }

  createOrder(input: CreateOrderInput): Order {
    const cfg = this.config.getConfig();
    if (!cfg.isOpen) {
      throw new Error('Store is currently closed for express pickup orders.');
    }

    const seq = this.config.consumeNextTokenSequence();
    const now = new Date().toISOString();
    const items = input.items.map(({ medicine, quantity }) =>
      buildOrderItem(medicine, quantity, cfg.discountPercent)
    );

    const newOrder: Order = {
      id: generateId('ord'),
      tokenNumber: formatToken(seq),
      tokenSequence: seq,
      createdAt: now,
      updatedAt: now,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      orderType: computeOrderType(items, input.prescriptionImage),
      items,
      prescriptionImage: input.prescriptionImage,
      prescriptionNote: input.prescriptionNote?.trim() || undefined,
      status: 'PREPARING', // Auto-accept straight into PREPARING queue
      paymentMode: 'PAY_AT_COUNTER',
      paymentStatus: 'PENDING',
      saltSubstitutions: [],
      discountPercent: cfg.discountPercent,
      bill: calculateBill(items, cfg.discountPercent),
    };

    const existing = this.getAllOrders();
    this.saveOrders([newOrder, ...existing]);
    return newOrder;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => ({
      ...order,
      status,
      updatedAt: now,
      readyAt: status === 'READY' ? now : order.readyAt,
      deliveredAt: status === 'DELIVERED' ? now : order.deliveredAt,
    }));
  }

  markOrderReady(orderId: string): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => ({
      ...order,
      status: 'READY',
      readyAt: now,
      updatedAt: now,
      counterAlert: order.counterAlert
        ? { ...order.counterAlert, resolvedAt: now }
        : undefined,
    }));
  }

  markOrderDelivered(orderId: string, paidVia: PaidVia): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => ({
      ...order,
      status: 'DELIVERED',
      paymentStatus: 'PAID',
      paidVia,
      deliveredAt: now,
      updatedAt: now,
    }));
  }

  revertOrderToReady(orderId: string): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => ({
      ...order,
      status: 'READY',
      paymentStatus: 'PENDING',
      paidVia: undefined,
      deliveredAt: undefined,
      readyAt: order.readyAt ?? now,
      updatedAt: now,
    }));
  }

  requestSaltSubstitution(
    orderId: string,
    originalMedicineId: string,
    suggestedMedicine: Medicine
  ): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const targetItem = order.items.find(
        (i) => i.medicineId === originalMedicineId
      );
      if (!targetItem) return order;

      const sub: SaltSubstitution = {
        id: generateId('sub'),
        originalMedicineId: targetItem.medicineId,
        originalBrandName: targetItem.brandName,
        originalSalt: targetItem.saltComposition,
        originalPackSize: targetItem.packSize,
        originalMrp: targetItem.mrp,
        suggestedMedicineId: suggestedMedicine.id,
        suggestedBrandName: suggestedMedicine.brandName,
        suggestedSalt: suggestedMedicine.saltComposition,
        suggestedPackSize: suggestedMedicine.packSize,
        suggestedMrp: suggestedMedicine.mrp,
        suggestedDiscountedPrice: getDiscountedPrice(
          suggestedMedicine.mrp,
          order.discountPercent
        ),
        quantity: targetItem.quantity,
        status: 'PENDING',
        requestedAt: now,
      };

      const filteredSubs = order.saltSubstitutions.filter(
        (s) =>
          !(
            s.originalMedicineId === originalMedicineId &&
            s.status === 'PENDING'
          )
      );

      return {
        ...order,
        status: 'ACTION_NEEDED',
        saltSubstitutions: [...filteredSubs, sub],
        updatedAt: now,
      };
    });
  }

  resolveSaltSubstitution(
    orderId: string,
    substitutionId: string,
    decision: Exclude<SaltSubstitutionStatus, 'PENDING'>
  ): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const sub = order.saltSubstitutions.find((s) => s.id === substitutionId);
      if (!sub || sub.status !== 'PENDING') return order;

      const updatedSubs = order.saltSubstitutions.map((s) =>
        s.id === substitutionId ? { ...s, status: decision, resolvedAt: now } : s
      );

      let nextItems = [...order.items];
      if (decision === 'APPROVED') {
        const replacementMed: Medicine =
          this.inventory.getMedicineById(sub.suggestedMedicineId) ?? {
            id: sub.suggestedMedicineId,
            brandName: sub.suggestedBrandName,
            saltComposition: sub.suggestedSalt,
            packSize: sub.suggestedPackSize,
            mrp: sub.suggestedMrp,
            category: 'Fever & Pain',
            manufacturer: '',
            inStock: true,
          };

        nextItems = order.items.map((item) =>
          item.medicineId === sub.originalMedicineId
            ? buildOrderItem(
                replacementMed,
                item.quantity,
                order.discountPercent,
                {
                  isSubstituted: true,
                  originalBrandName: sub.originalBrandName,
                }
              )
            : item
        );
      } else {
        // Customer skipped the out-of-stock item: remove it from bill
        nextItems = order.items.filter(
          (item) => item.medicineId !== sub.originalMedicineId
        );
      }

      const hasMorePendingSubs = updatedSubs.some(
        (s) => s.status === 'PENDING'
      );
      const hasActiveCounterAlert = Boolean(
        order.counterAlert && !order.counterAlert.resolvedAt
      );

      return {
        ...order,
        items: nextItems,
        saltSubstitutions: updatedSubs,
        status:
          hasMorePendingSubs || hasActiveCounterAlert
            ? 'ACTION_NEEDED'
            : 'PREPARING',
        bill: calculateBill(nextItems, order.discountPercent),
        updatedAt: now,
      };
    });
  }

  raiseCounterAlert(
    orderId: string,
    reason: string,
    message: string
  ): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => ({
      ...order,
      status: 'ACTION_NEEDED',
      counterAlert: {
        id: generateId('alert'),
        reason,
        message,
        createdAt: now,
      },
      updatedAt: now,
    }));
  }

  clearCounterAlert(orderId: string): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const hasPendingSubs = order.saltSubstitutions.some(
        (s) => s.status === 'PENDING'
      );
      return {
        ...order,
        counterAlert: order.counterAlert
          ? { ...order.counterAlert, resolvedAt: now }
          : undefined,
        status: hasPendingSubs ? 'ACTION_NEEDED' : 'PREPARING',
        updatedAt: now,
      };
    });
  }

  addMedicineToOrder(
    orderId: string,
    medicine: Medicine,
    quantity: number = 1
  ): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const existingIdx = order.items.findIndex(
        (i) => i.medicineId === medicine.id
      );
      let nextItems: OrderItem[];
      if (existingIdx !== -1) {
        nextItems = order.items.map((item, idx) =>
          idx === existingIdx
            ? buildOrderItem(
                medicine,
                item.quantity + quantity,
                order.discountPercent,
                {
                  isSubstituted: item.isSubstituted,
                  originalBrandName: item.originalBrandName,
                }
              )
            : item
        );
      } else {
        nextItems = [
          ...order.items,
          buildOrderItem(medicine, quantity, order.discountPercent),
        ];
      }

      return {
        ...order,
        items: nextItems,
        orderType: computeOrderType(nextItems, order.prescriptionImage),
        bill: calculateBill(nextItems, order.discountPercent),
        updatedAt: now,
      };
    });
  }

  updateOrderItemQty(
    orderId: string,
    medicineId: string,
    quantity: number
  ): Order | undefined {
    if (quantity <= 0) {
      return this.removeOrderItem(orderId, medicineId);
    }
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const nextItems = order.items.map((item) => {
        if (item.medicineId !== medicineId) return item;
        const med: Medicine = this.inventory.getMedicineById(medicineId) ?? {
          id: item.medicineId,
          brandName: item.brandName,
          saltComposition: item.saltComposition,
          packSize: item.packSize,
          mrp: item.mrp,
          category: 'Fever & Pain',
          manufacturer: '',
          inStock: true,
        };
        return buildOrderItem(med, quantity, order.discountPercent, {
          isSubstituted: item.isSubstituted,
          originalBrandName: item.originalBrandName,
        });
      });

      return {
        ...order,
        items: nextItems,
        bill: calculateBill(nextItems, order.discountPercent),
        updatedAt: now,
      };
    });
  }

  removeOrderItem(orderId: string, medicineId: string): Order | undefined {
    const now = new Date().toISOString();
    return this.mutateOrder(orderId, (order) => {
      const nextItems = order.items.filter(
        (item) => item.medicineId !== medicineId
      );
      return {
        ...order,
        items: nextItems,
        orderType: computeOrderType(nextItems, order.prescriptionImage),
        bill: calculateBill(nextItems, order.discountPercent),
        updatedAt: now,
      };
    });
  }

  seedRushOrders(): Order[] {
    const cfg = this.config.getConfig();
    const meds = this.inventory.getAllMedicines();
    const { orders: seeded, nextSequence } = buildRushOrders(
      cfg.nextTokenSequence,
      meds,
      cfg.discountPercent
    );
    const current = this.getAllOrders();
    this.config.updateConfig({ nextTokenSequence: nextSequence });
    this.saveOrders([...seeded, ...current]);
    return seeded;
  }

  clearOrders(): void {
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
    }
    this.saveOrders([]);
  }

  subscribe(listener: () => void): Unsubscribe {
    return this.sync.subscribe('orders', listener);
  }
}

export function createLocalDemoRepositoryBundle(): IRepositoryBundle {
  const sync = new SyncHub();
  const config = new LocalConfigRepository(sync);
  const inventory = new LocalInventoryRepository(sync);
  const orders = new LocalOrderRepository(sync, inventory, config);

  return {
    adapterName: 'LocalDemoRepository',
    isLiveCloud: false,
    orders,
    inventory,
    config,
    resetAllDemo() {
      if (isBrowser()) {
        window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      }
      writeJson(STORAGE_KEYS.CONFIG, { ...DEFAULT_STORE_CONFIG });
      writeJson(
        STORAGE_KEYS.INVENTORY,
        INITIAL_MEDICINES.map((m) => ({ ...m }))
      );
      writeJson(STORAGE_KEYS.ORDERS, []);
      sync.broadcast('ALL_RESET');
    },
  };
}
