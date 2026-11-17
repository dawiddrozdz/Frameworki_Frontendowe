import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';
import { checkoutGuard } from '../guards/checkout.guard';

export const CART_ROUTES: Routes = [
  {
    path: 'cart',
    loadComponent: () => import('./cart').then((m) => m.CartPage),
  },
  {
    path: 'checkout',
    canActivate: [authGuard, checkoutGuard],
    loadComponent: () => import('../checkout/checkout').then((m) => m.Checkout),
  },
];
