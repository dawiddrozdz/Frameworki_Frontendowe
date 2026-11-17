import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from '../../Models/order.model';
import { Orders } from '../../services/orders';
import { User } from '../../services/user';

@Component({
  imports: [RouterLink],
  selector: 'app-order-details',
  styleUrl: './order-details.scss',
  templateUrl: './order-details.html',
})
export class OrderDetails {
  readonly id = input.required<string>();
  private readonly ordersService = inject(Orders);
  private readonly userService = inject(User);
  readonly message = signal('');
  readonly order = computed(() => this.ordersService.getById(this.id()));
  readonly canView = computed(() => {
    const order = this.order();
    const user = this.userService.currentUser();
    return !!order && !!user && (user.role === 'admin' || order.customerId === user.id);
  });
  readonly isAdmin = computed(() => this.userService.currentUser()?.role === 'admin');
  readonly statuses = ORDER_STATUSES;
  readonly statusLabel = ORDER_STATUS_LABELS;

  updateStatus(value: string): void {
    if (!this.statuses.includes(value as OrderStatus)) {
      return;
    }

    if (this.ordersService.updateStatus(this.id(), value as OrderStatus)) {
      this.message.set('Status zamówienia został zmieniony.');
    } else {
      this.message.set('Nie udało się zmienić statusu zamówienia.');
    }
  }
}
