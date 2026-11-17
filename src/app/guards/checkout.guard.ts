import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Cart } from '../services/cart';

export const checkoutGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(Cart).cart() ? true : router.createUrlTree(['/cart']);
};
