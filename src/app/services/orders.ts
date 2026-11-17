import { Service, inject, signal } from '@angular/core';
import type { CheckoutData, Order, OrderStatus } from '../Models/order.model';
import type { ShoppingCart } from './cart';
import { User } from './user';

@Service()
export class Orders {
  private readonly userService = inject(User);
  readonly orders = signal<Order[]>([]);

  create(customerId: string, cart: ShoppingCart, customer: CheckoutData): Order {
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const order: Order = {
      id: globalThis.crypto.randomUUID(),
      customerId,
      restaurantId: cart.restaurantId,
      restaurantName: cart.restaurantName,
      items: cart.items.map(item => ({ ...item })),
      subtotal,
      deliveryFee: cart.deliveryFee,
      total: subtotal + cart.deliveryFee,
      customer: { ...customer, address: { ...customer.address } },
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    this.orders.update(orders => [order, ...orders]);
    return order;
  }

  getForCustomer(customerId: string): Order[] {
    return this.orders().filter(order => order.customerId === customerId);
  }

  getById(id: string): Order | undefined {
    return this.orders().find(order => order.id === id);
  }

  updateStatus(id: string, status: OrderStatus): boolean {
    if (this.userService.currentUser()?.role !== 'admin' || !this.getById(id)) {
      return false;
    }

    this.orders.update(orders =>
      orders.map(order => order.id === id ? { ...order, status } : order),
    );
    return true;
  }
}
