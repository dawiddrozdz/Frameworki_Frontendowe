import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { User } from '../services/user';

export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  const user = inject(User).currentUser();

  return user
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
