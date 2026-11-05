import { Routes } from '@angular/router';
import { RestaurantList } from './restaurant-list/restaurant-list';
import { RestaurantDetails } from './restaurant-details/restaurant-details';
import { Register } from './auth/register/register';
import { Login } from './auth/login/login';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'restaurants',
    },
    {
        path: 'restaurants',
        pathMatch: 'full',
        component: RestaurantList,
    },
    {
        path: 'restaurants/:id',
        component: RestaurantDetails,
    },
    {
        path: 'register',
        component: Register,
    },
    {
        path: 'login',
        component: Login,
    },
    {
        path: 'profile',
        loadComponent: () => import('./profile/profile').then((m) => m.Profile),
        canActivate: [authGuard],
    },
    {
        path: 'admin',
        canMatch: [adminGuard],
        loadChildren: () =>
            import('./admin/admin-routes').then((m) => m.ADMIN_ROUTES),
    },

];
