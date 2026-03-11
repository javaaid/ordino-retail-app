export type UserRole = 'Admin' | 'Manager' | 'Cashier' | 'Waiter';

export interface User {
  id: number | string;
  name: string;
  role: UserRole;
  pin_code?: string;
  can_void_item?: boolean;
  can_apply_discount?: boolean;
  isCloud?: boolean;
}

export interface Product {
  id: number;
  barcode: string;
  name: string;
  category_id: number;
  price: number;
  unit: string;
  image: string;
  category: string;
  critical_threshold?: number;
  is_active: number;
  is_service: number;
  expiry_date?: string;
  vat_rate: number;
  cost_price: number;
  markup: number;
  age_restriction: number;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
  discount?: number;
  discountReason?: string;
  taxAmount?: number;
}

export interface PaymentSplit {
  method: 'Cash' | 'Mada' | 'Card';
  amount: number;
}

export interface Sale {
  id: number;
  timestamp: string;
  total: number;
  vat: number;
  items: CartItem[];
  invoiceNumber: string;
  userId: number;
  payments: PaymentSplit[];
}

export interface ZATCAInfo {
  sellerName: string;
  sellerNameAr?: string;
  vatNumber: string;
  buildingNumber?: string;
  streetName?: string;
  district?: string;
  city?: string;
  postalCode?: string;
  crNumber?: string;
}

export interface StoreSettings extends ZATCAInfo {
  cloudEnabled: string;
  autoSync: string;
  lastSync?: string;
  showPhoneOnReceipt?: string;
  showEmailOnReceipt?: string;
  showLogoOnReceipt?: string;
  showSocialOnReceipt?: string;
  storeLogoUrl?: string;
  activeBranchId?: string;
}

export interface Branch {
  id: number;
  name: string;
  building_number: string;
  street_name: string;
  district: string;
  city: string;
  postal_code: string;
  cr_number: string;
  phone: string;
  email: string;
  is_active: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface ExpenseCategory {
  id: number;
  name: string;
}

export interface Expense {
  id: number;
  category_id: number;
  category_name?: string;
  amount: number;
  description: string;
  date: string;
  payment_method: string;
  reference_number?: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  category: 'Individual' | 'Business';
  vat_number?: string;
  national_id?: string;
  building_number?: string;
  street_name?: string;
  district?: string;
  city?: string;
  postal_code?: string;
  is_tax_exempt: number;
  loyalty_points: number;
  created_at: string;
}
