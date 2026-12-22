import type {
  CreateOrderInput,
  Medicine,
  Order,
  OrderStatus,
  PaidVia,
  SaltSubstitutionStatus,
  StoreConfig,
} from '@/types/pharmacy';

export type Unsubscribe = () => void;

export interface IOrderRepository {
  getAllOrders(): Order[];
  getOrderByToken(tokenNumber: string): Order | undefined;
  createOrder(input: CreateOrderInput): Order;
  updateOrderStatus(orderId: string, status: OrderStatus): Order | undefined;
  markOrderReady(orderId: string): Order | undefined;
  markOrderDelivered(orderId: string, paidVia: PaidVia): Order | undefined;
  revertOrderToReady(orderId: string): Order | undefined;
  requestSaltSubstitution(
    orderId: string,
    originalMedicineId: string,
    suggestedMedicine: Medicine
  ): Order | undefined;
  resolveSaltSubstitution(
    orderId: string,
    substitutionId: string,
    decision: Exclude<SaltSubstitutionStatus, 'PENDING'>
  ): Order | undefined;
  raiseCounterAlert(
    orderId: string,
    reason: string,
    message: string
  ): Order | undefined;
  clearCounterAlert(orderId: string): Order | undefined;
  addMedicineToOrder(
    orderId: string,
    medicine: Medicine,
    quantity?: number
  ): Order | undefined;
  updateOrderItemQty(
    orderId: string,
    medicineId: string,
    quantity: number
  ): Order | undefined;
  removeOrderItem(orderId: string, medicineId: string): Order | undefined;
  seedRushOrders(): Order[];
  clearOrders(): void;
  subscribe(listener: () => void): Unsubscribe;
}

export interface IInventoryRepository {
  getAllMedicines(): Medicine[];
  getMedicineById(id: string): Medicine | undefined;
  toggleStock(medicineId: string, inStock?: boolean): Medicine | undefined;
  resetInventory(): void;
  subscribe(listener: () => void): Unsubscribe;
}

export interface IStoreConfigRepository {
  getConfig(): StoreConfig;
  setStoreOpen(isOpen: boolean): StoreConfig;
  updateConfig(patch: Partial<StoreConfig>): StoreConfig;
  consumeNextTokenSequence(): number;
  resetConfig(): void;
  subscribe(listener: () => void): Unsubscribe;
}

export interface IRepositoryBundle {
  adapterName: 'LocalDemoRepository' | 'FirebaseRepository';
  isLiveCloud: boolean;
  orders: IOrderRepository;
  inventory: IInventoryRepository;
  config: IStoreConfigRepository;
  resetAllDemo(): void;
}
