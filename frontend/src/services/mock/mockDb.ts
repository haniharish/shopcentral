import { APP_CONFIG, STORAGE_KEYS } from '@/constants';
import type {
  Address,
  AdminCustomerSummary,
  Category,
  InventoryAdjustmentLog,
  Order,
  Product,
  User,
} from '@/types';
import { readStorage, writeStorage } from '@/utils';
import { INITIAL_MOCK_PRODUCTS, MOCK_CATEGORIES } from './catalogData';

export interface MockUserRecord extends User {
  passwordHash: string;
}

export interface MockDatabaseState {
  products: Product[];
  categories: Category[];
  users: MockUserRecord[];
  addressesByUserId: Record<string, Address[]>;
  orders: Order[];
  inventoryLogs: InventoryAdjustmentLog[];
}

const DEFAULT_MOCK_USERS: MockUserRecord[] = [
  {
    id: 'usr-customer-1',
    fullName: 'Clara Vance',
    email: 'clara@shopcentral.example',
    phone: '+1 (555) 014-2890',
    role: 'CUSTOMER',
    createdAt: '2026-09-12T10:00:00Z',
    passwordHash: 'Customer@123',
  },
  {
    id: 'usr-admin-1',
    fullName: 'Julian Mercer',
    email: 'admin@shopcentral.example',
    phone: '+1 (555) 019-4400',
    role: 'ADMIN',
    createdAt: '2026-08-01T09:00:00Z',
    passwordHash: 'Admin@123',
  },
];

const DEFAULT_ADDRESSES: Record<string, Address[]> = {
  'usr-customer-1': [
    {
      id: 'addr-1',
      label: 'Primary Residence',
      recipientName: 'Clara Vance',
      phone: '+1 (555) 014-2890',
      addressLine1: '420 Mercer Street, Apt 4B',
      city: 'Portland',
      state: 'OR',
      postalCode: '97205',
      country: 'United States',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Design Studio',
      recipientName: 'Clara Vance',
      phone: '+1 (555) 014-2890',
      addressLine1: '118 Alder Loft Row, Suite 202',
      city: 'Portland',
      state: 'OR',
      postalCode: '97209',
      country: 'United States',
      isDefault: false,
    },
  ],
};

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ord-9001',
    orderNumber: 'SC-2026-9001',
    userId: 'usr-customer-1',
    customerName: 'Clara Vance',
    customerEmail: 'clara@shopcentral.example',
    status: 'DELIVERED',
    paymentMethod: 'DEMO_CARD',
    deliveryMethod: 'STANDARD',
    items: [
      {
        id: 'oi-1',
        productId: 'prod-105',
        productName: 'Kyoto Matte Stoneware Carafe',
        productSlug: 'kyoto-matte-stoneware-carafe',
        productImage: '/images/prod-stoneware-pitcher.jpg',
        quantity: 1,
        unitPriceSnapshot: 78,
        lineTotal: 78,
      },
      {
        id: 'oi-2',
        productId: 'prod-107',
        productName: 'Vetiver & Neroli Facial Serum',
        productSlug: 'vetiver-neroli-facial-serum',
        productImage: '/images/prod-botanical-serum.jpg',
        quantity: 1,
        unitPriceSnapshot: 68,
        lineTotal: 68,
      },
    ],
    shippingAddress: {
      fullName: 'Clara Vance',
      email: 'clara@shopcentral.example',
      phone: '+1 (555) 014-2890',
      addressLine1: '420 Mercer Street, Apt 4B',
      city: 'Portland',
      state: 'OR',
      postalCode: '97205',
      country: 'United States',
    },
    subtotal: 146,
    shippingFee: 0,
    discountAmount: 0,
    total: 146,
    createdAt: '2026-11-29T14:22:00Z',
    updatedAt: '2026-12-03T16:10:00Z',
  },
  {
    id: 'ord-9002',
    orderNumber: 'SC-2026-9002',
    userId: 'usr-customer-1',
    customerName: 'Clara Vance',
    customerEmail: 'clara@shopcentral.example',
    status: 'PROCESSING',
    paymentMethod: 'CASH_ON_DELIVERY',
    deliveryMethod: 'EXPRESS',
    items: [
      {
        id: 'oi-3',
        productId: 'prod-103',
        productName: 'Aether Reference Wireless Headphones',
        productSlug: 'aether-reference-wireless-headphones',
        productImage: '/images/prod-studio-headphones.jpg',
        quantity: 1,
        unitPriceSnapshot: 295,
        lineTotal: 295,
      },
    ],
    shippingAddress: {
      fullName: 'Clara Vance',
      email: 'clara@shopcentral.example',
      phone: '+1 (555) 014-2890',
      addressLine1: '118 Alder Loft Row, Suite 202',
      city: 'Portland',
      state: 'OR',
      postalCode: '97209',
      country: 'United States',
    },
    subtotal: 295,
    shippingFee: 24,
    discountAmount: 0,
    total: 319,
    createdAt: '2026-12-11T09:15:00Z',
    updatedAt: '2026-12-12T11:30:00Z',
  },
];

const DEFAULT_INVENTORY_LOGS: InventoryAdjustmentLog[] = [
  {
    id: 'inv-log-1',
    productId: 'prod-104',
    productName: 'Monolith Compact Acoustic Speaker',
    previousStock: 10,
    newStock: 6,
    delta: -4,
    reason: 'Seasonal showroom allocation',
    updatedBy: 'Julian Mercer',
    createdAt: '2026-12-10T15:00:00Z',
  },
  {
    id: 'inv-log-2',
    productId: 'prod-101',
    productName: 'Atelier Double-Faced Wool Overcoat',
    previousStock: 8,
    newStock: 14,
    delta: 6,
    reason: 'Winter mill restock delivery',
    updatedBy: 'Julian Mercer',
    createdAt: '2026-12-09T11:20:00Z',
  },
];

function createDefaultDb(): MockDatabaseState {
  return {
    products: INITIAL_MOCK_PRODUCTS,
    categories: MOCK_CATEGORIES,
    users: DEFAULT_MOCK_USERS,
    addressesByUserId: DEFAULT_ADDRESSES,
    orders: DEFAULT_ORDERS,
    inventoryLogs: DEFAULT_INVENTORY_LOGS,
  };
}

export function getMockDb(): MockDatabaseState {
  const stored = readStorage<MockDatabaseState | null>(STORAGE_KEYS.MOCK_DB_STATE, null);
  if (!stored || !Array.isArray(stored.products) || stored.products.length === 0) {
    const initial = createDefaultDb();
    writeStorage(STORAGE_KEYS.MOCK_DB_STATE, initial);
    return initial;
  }
  return stored;
}

export function saveMockDb(nextState: MockDatabaseState): void {
  writeStorage(STORAGE_KEYS.MOCK_DB_STATE, nextState);
}

export function getMockCustomersSummary(): AdminCustomerSummary[] {
  const db = getMockDb();
  return db.users
    .filter((u) => u.role === 'CUSTOMER')
    .map((user) => {
      const userOrders = db.orders.filter((o) => o.userId === user.id);
      const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0);
      const sortedOrders = [...userOrders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        orderCount: userOrders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
        createdAt: user.createdAt,
        lastOrderAt: sortedOrders[0]?.createdAt,
      };
    });
}

export async function simulateMockLatency(ms = 180): Promise<void> {
  if (import.meta.env.MODE === 'test') return;
  await new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function assertMockEnabled(): void {
  if (!APP_CONFIG.useMockApi) {
    throw new Error('Mock adapter invoked while VITE_USE_MOCK_API=false');
  }
}
