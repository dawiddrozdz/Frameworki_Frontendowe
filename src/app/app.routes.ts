import { Routes } from '@angular/router';
import { CART_ROUTES } from './cart/cart-routes';
import { ORDER_ROUTES } from './orders/order-routes';
import { PROFILE_ROUTES } from './profile/profile-routes';
import { RESTAURANT_ROUTES } from './restaurant.routes';
import { AUTH_ROUTES } from './auth/auth-routes';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'restaurants',
  },
  ...RESTAURANT_ROUTES,
  ...CART_ROUTES,
  ...ORDER_ROUTES,
  ...AUTH_ROUTES,
  ...PROFILE_ROUTES,
  {
    path: 'admin',
    canMatch: [adminGuard],
    loadChildren: () => import('./admin/admin-routes').then((m) => m.ADMIN_ROUTES),
  },
];
