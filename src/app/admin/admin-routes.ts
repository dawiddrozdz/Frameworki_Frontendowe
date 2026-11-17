import { Routes } from '@angular/router';
import { AdminRestaurantForm } from './admin-restaurant-form/admin-restaurant-form';
import { AdminRestaurants } from './admin-restaurants/admin-restaurants';
import { AdminOrders } from './admin-orders/admin-orders';
import { OrderDetails } from '../orders/order-details/order-details';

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
        path: 'orders',
        component: AdminOrders,
    },
    {
        path: 'orders/:id',
        component: OrderDetails,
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