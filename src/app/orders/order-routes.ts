import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { OrderDetails } from './order-details/order-details';

export const ORDER_ROUTES: Routes = [
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./order-list/order-list').then((m) => m.OrderList),
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    component: OrderDetails,
  },
];
