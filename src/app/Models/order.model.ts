import type { Address } from './users.model';
import type { CartItem } from '../services/cart';

export type OrderStatus =
  | 'new'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'in-delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cash' | 'card';

export type CheckoutData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: Address;
  paymentMethod: PaymentMethod;
};

export type Order = {
  id: string;
  customerId: string;
  restaurantId: number;
  restaurantName: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: CheckoutData;
  status: OrderStatus;
  createdAt: string;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Nowe',
  accepted: 'Przyjęte',
  preparing: 'W przygotowaniu',
  ready: 'Gotowe',
  'in-delivery': 'W dostawie',
  delivered: 'Dostarczone',
  cancelled: 'Anulowane',
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
