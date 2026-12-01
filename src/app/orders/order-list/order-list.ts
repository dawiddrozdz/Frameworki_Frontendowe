import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ORDER_STATUS_LABELS } from '../../Models/order.model';
import { Orders } from '../../services/orders';
import { User } from '../../services/user';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-order-list',
  styleUrl: './order-list.scss',
  templateUrl: './order-list.html',
})
export class OrderList {
  private readonly ordersService = inject(Orders);
  private readonly userService = inject(User);
  readonly loading = this.ordersService.loading;
  readonly error = this.ordersService.error;
  readonly orders = computed(() => {
    const user = this.userService.currentUser();
    return user ? this.ordersService.getForCustomer(user.id) : [];
  });
  readonly statusLabel = ORDER_STATUS_LABELS;

  constructor() {
    this.ordersService.loadAll();
  }

  loadOrders(): void {
    this.ordersService.loadAll();
  }
}
