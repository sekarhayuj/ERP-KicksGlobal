export enum OrderStatus {
  DRAFT = 'Draft',
  PENDING_APPROVAL = 'Pending Approval',
  APPROVED = 'Approved',
  FULFILLED = 'Fulfilled'
}

export interface Customer {
  id: string;
  name: string;
  creditLimit: number;
  currency: string;
  paymentTerms: string;
}

export interface Product {
  sku: string;
  name: string;
  category: string;
  unitPrice: number;
  costPrice: number; // For margin calculation
  stock: number;
  location: string;
}

export interface OrderLineItem {
  id: string;
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  total: number;
  cost: number;
  marginPercent: number;
}

export interface SalesOrder {
  id: string;
  customerId: string;
  date: string;
  status: OrderStatus;
  items: OrderLineItem[];
  totalAmount: number;
  currency: string;
}

export interface AnomalyAlert {
  id: string;
  severity: 'high' | 'medium' | 'low';
  message: string;
  detectedAt: string;
  type: 'Inventory' | 'Financial' | 'Access';
}
