import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from '../../Models/order.model';
import { Orders } from '../../services/orders';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-orders',
  styleUrl: './admin-orders.scss',
  templateUrl: './admin-orders.html',
})
export class AdminOrders {
  private readonly ordersService = inject(Orders);
  readonly loading = this.ordersService.loading;
  readonly error = this.ordersService.error;
  readonly selectedStatus = signal<'all' | OrderStatus>('all');
  readonly statuses = ORDER_STATUSES;
  readonly statusLabel = ORDER_STATUS_LABELS;
  readonly orders = computed(() => {
    const orders = this.ordersService.orders();
    const status = this.selectedStatus();
    return status === 'all' ? orders : orders.filter(order => order.status === status);
  });

  constructor() {
    this.ordersService.loadAll();
  }

  loadOrders(): void {
    this.ordersService.loadAll();
  }

  setStatusFilter(value: string): void {
    if (value === 'all' || this.statuses.includes(value as OrderStatus)) {
      this.selectedStatus.set(value as 'all' | OrderStatus);
    }
  }
}
