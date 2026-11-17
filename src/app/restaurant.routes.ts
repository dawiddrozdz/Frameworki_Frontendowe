import { Routes } from '@angular/router';
import { RestaurantList } from './restaurant-list/restaurant-list';
import { RestaurantDetails } from './restaurant-details/restaurant-details';

export const RESTAURANT_ROUTES: Routes = [
  {
    path: 'restaurants',
    pathMatch: 'full',
    component: RestaurantList,
  },
  {
    path: 'restaurants/:id',
    component: RestaurantDetails,
  },
];
