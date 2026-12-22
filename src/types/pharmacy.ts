export type OrderStatus = 'PREPARING' | 'ACTION_NEEDED' | 'READY' | 'DELIVERED';

export type OrderType = 'MEDICINE_LIST' | 'PARCHA_UPLOAD' | 'COMBINED';

export type PaymentMode = 'PAY_AT_COUNTER' | 'ONLINE_UPI';

export type PaymentStatus = 'PENDING' | 'PAID';

export type PaidVia = 'CASH' | 'SHOP_UPI';

export type SaltSubstitutionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type MedicineCategory =
  | 'Fever & Pain'
  | 'Acidity & Gastro'
  | 'Antibiotic'
  | 'Diabetes'
  | 'Blood Pressure'
  | 'Heart & Cholesterol'
  | 'Allergy & Cold'
  | 'Thyroid'
  | 'Vitamins & Supplements'
  | 'First Aid & OTC';

export interface Medicine {
  id: string;
  brandName: string;
  saltComposition: string;
  packSize: string;
  mrp: number;
  category: MedicineCategory;
  manufacturer: string;
  inStock: boolean;
  lowStock?: boolean;
  prescriptionRequired?: boolean;
  shelfLocation?: string;
}

export interface OrderItem {
  medicineId: string;
  brandName: string;
  saltComposition: string;
  packSize: string;
  mrp: number;
  quantity: number;
  discountedUnitPrice: number;
  lineMrpTotal: number;
  lineDiscountAmount: number;
  lineNetTotal: number;
  isSubstituted?: boolean;
  originalBrandName?: string;
}

export interface SaltSubstitution {
  id: string;
  originalMedicineId: string;
  originalBrandName: string;
  originalSalt: string;
  originalPackSize: string;
  originalMrp: number;
  suggestedMedicineId: string;
  suggestedBrandName: string;
  suggestedSalt: string;
  suggestedPackSize: string;
  suggestedMrp: number;
  suggestedDiscountedPrice: number;
  quantity: number;
  status: SaltSubstitutionStatus;
  requestedAt: string;
  resolvedAt?: string;
}

export interface CounterAlert {
  id: string;
  reason: string;
  message: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface BillSummary {
  totalMrp: number;
  discountPercent: number;
  totalDiscount: number;
  finalPayable: number;
  itemCount: number;
  totalUnits: number;
}

export interface Order {
  id: string;
  tokenNumber: string; // e.g., "#MS-101"
  tokenSequence: number; // e.g., 101
  createdAt: string;
  updatedAt: string;
  readyAt?: string;
  deliveredAt?: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  items: OrderItem[];
  prescriptionImage?: string;
  prescriptionNote?: string;
  status: OrderStatus;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  paidVia?: PaidVia;
  saltSubstitutions: SaltSubstitution[];
  counterAlert?: CounterAlert;
  discountPercent: number;
  bill: BillSummary;
}

export interface StoreConfig {
  storeName: string;
  tagline: string;
  address: string;
  city: string;
  phone: string;
  timings: string;
  licenseNumber: string;
  gstNumber: string;
  discountPercent: number;
  isOpen: boolean;
  closedMessage: string;
  nextTokenSequence: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  items: Array<{ medicine: Medicine; quantity: number }>;
  prescriptionImage?: string;
  prescriptionNote?: string;
  paymentMode: PaymentMode;
}

export type SyncChannelMessage =
  | { type: 'ORDERS_UPDATED'; timestamp: number; originId: string }
  | { type: 'INVENTORY_UPDATED'; timestamp: number; originId: string }
  | { type: 'CONFIG_UPDATED'; timestamp: number; originId: string }
  | { type: 'ALL_RESET'; timestamp: number; originId: string };
