import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { User } from '../services/user';

export const adminGuard: CanMatchFn = (_route, segments) => {
  const router = inject(Router);
  const user = inject(User).currentUser();

  if (user?.role === 'admin') {
    return true;
  }

  if (!user) {
    const returnUrl = `/${segments.map(segment => segment.path).join('/')}`;
    return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
  }

  return router.createUrlTree(['/restaurants']);
};
