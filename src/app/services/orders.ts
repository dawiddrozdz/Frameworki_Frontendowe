import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import type { CheckoutData, Order, OrderStatus } from '../Models/order.model';
import type { ShoppingCart } from './cart';
import { API_URL } from './api-url';
import { User } from './user';

@Service()
export class Orders {
  private readonly http = inject(HttpClient);
  private readonly userService = inject(User);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);

  loadAll(): void {
    this.loading.set(true);
    this.error.set(false);
    this.http.get<Order[]>(`${API_URL}/orders`).subscribe({
      next: (orders) => this.orders.set(orders),
      error: (error: unknown) => {
        console.error('Nie udało się pobrać zamówień.', error);
        this.error.set(true);
      },
    }).add(() => this.loading.set(false));
  }

  create(customerId: string, cart: ShoppingCart, customer: CheckoutData): Observable<Order> {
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

    return this.http.post<Order>(`${API_URL}/orders`, order).pipe(
      map((created) => {
        this.orders.update((orders) => [created, ...orders]);
        return created;
      }),
    );
  }

  getForCustomer(customerId: string): Order[] {
    return this.orders().filter(order => order.customerId === customerId);
  }

  getById(id: string): Order | undefined {
    return this.orders().find(order => order.id === id);
  }

  updateStatus(id: string, status: OrderStatus): Observable<Order> | null {
    if (this.userService.currentUser()?.role !== 'admin' || !this.getById(id)) {
      return null;
    }

    return this.http.patch<Order>(`${API_URL}/orders/${id}`, { status }).pipe(
      map((updated) => {
        this.orders.update((orders) =>
          orders.map((order) => order.id === id ? updated : order),
        );
        return updated;
      }),
    );
  }
}
