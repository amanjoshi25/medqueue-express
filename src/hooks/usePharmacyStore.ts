'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { DEFAULT_STORE_CONFIG, INITIAL_MEDICINES } from '@/data/medicines';
import { getRepositories } from '@/repositories';
import type {
  CreateOrderInput,
  Medicine,
  Order,
  PaidVia,
  SaltSubstitutionStatus,
  StoreConfig,
} from '@/types/pharmacy';

interface StoreSnapshot {
  orders: Order[];
  medicines: Medicine[];
  storeConfig: StoreConfig;
  isHydrated: boolean;
}

const SERVER_SNAPSHOT: StoreSnapshot = {
  orders: [],
  medicines: INITIAL_MEDICINES,
  storeConfig: DEFAULT_STORE_CONFIG,
  isHydrated: false,
};

let cachedSnapshot: StoreSnapshot | null = null;
let listenersBound = false;
const subscribers = new Set<() => void>();

function refreshSnapshot(): StoreSnapshot {
  const repos = getRepositories();
  cachedSnapshot = {
    orders: repos.orders.getAllOrders(),
    medicines: repos.inventory.getAllMedicines(),
    storeConfig: repos.config.getConfig(),
    isHydrated: true,
  };
  return cachedSnapshot;
}

function ensureSubscribed(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  const repos = getRepositories();
  const notify = () => {
    refreshSnapshot();
    for (const cb of subscribers) {
      cb();
    }
  };
  repos.orders.subscribe(notify);
  repos.inventory.subscribe(notify);
  repos.config.subscribe(notify);
}

function subscribe(callback: () => void): () => void {
  ensureSubscribed();
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

function getClientSnapshot(): StoreSnapshot {
  ensureSubscribed();
  if (!cachedSnapshot) {
    return refreshSnapshot();
  }
  return cachedSnapshot;
}

function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

export function usePharmacyStore() {
  const repos = useMemo(() => getRepositories(), []);
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const actions = useMemo(
    () => ({
      createOrder: (input: CreateOrderInput) => repos.orders.createOrder(input),
      markOrderReady: (orderId: string) => repos.orders.markOrderReady(orderId),
      markOrderDelivered: (orderId: string, paidVia: PaidVia) =>
        repos.orders.markOrderDelivered(orderId, paidVia),
      revertOrderToReady: (orderId: string) =>
        repos.orders.revertOrderToReady(orderId),
      requestSaltSubstitution: (
        orderId: string,
        originalMedicineId: string,
        suggestedMedicine: Medicine
      ) =>
        repos.orders.requestSaltSubstitution(
          orderId,
          originalMedicineId,
          suggestedMedicine
        ),
      resolveSaltSubstitution: (
        orderId: string,
        substitutionId: string,
        decision: Exclude<SaltSubstitutionStatus, 'PENDING'>
      ) =>
        repos.orders.resolveSaltSubstitution(orderId, substitutionId, decision),
      raiseCounterAlert: (orderId: string, reason: string, message: string) =>
        repos.orders.raiseCounterAlert(orderId, reason, message),
      clearCounterAlert: (orderId: string) =>
        repos.orders.clearCounterAlert(orderId),
      addMedicineToOrder: (
        orderId: string,
        medicine: Medicine,
        quantity?: number
      ) => repos.orders.addMedicineToOrder(orderId, medicine, quantity),
      updateOrderItemQty: (
        orderId: string,
        medicineId: string,
        quantity: number
      ) => repos.orders.updateOrderItemQty(orderId, medicineId, quantity),
      removeOrderItem: (orderId: string, medicineId: string) =>
        repos.orders.removeOrderItem(orderId, medicineId),
      toggleMedicineStock: (medicineId: string, inStock?: boolean) =>
        repos.inventory.toggleStock(medicineId, inStock),
      setStoreOpen: (isOpen: boolean) => repos.config.setStoreOpen(isOpen),
      seedRushOrders: () => repos.orders.seedRushOrders(),
      resetDemo: () => repos.resetAllDemo(),
    }),
    [repos]
  );

  return {
    isHydrated: snapshot.isHydrated,
    adapterName: repos.adapterName,
    isLiveCloud: repos.isLiveCloud,
    orders: snapshot.orders,
    medicines: snapshot.medicines,
    storeConfig: snapshot.storeConfig,
    actions,
  };
}
