import { Routes } from '@angular/router';
import { authGuard } from '../guards/auth.guard';

export const PROFILE_ROUTES: Routes = [
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./profile').then((m) => m.Profile),
  },
];
