import { Routes } from '@angular/router';
import { AdminRestaurantForm } from './admin-restaurant-form/admin-restaurant-form';
import { AdminRestaurants } from './admin-restaurants/admin-restaurants';

export const ADMIN_ROUTES: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'users',
    },
    {
        path: 'users',
        loadComponent: () => import('./admin-users/admin-users').then((m) => m.AdminUsers),
    },
    {
        path: 'users/new',
        loadComponent: () => import('./admin-user-form/admin-user-form').then((m) => m.AdminUserForm),
    },
    {
        path: 'restaurants',
        component: AdminRestaurants,
    },
    {
        path: 'restaurants/new',
        component: AdminRestaurantForm,
    },
    {
        path: 'restaurants/:id/edit',
        component: AdminRestaurantForm,
    },
];