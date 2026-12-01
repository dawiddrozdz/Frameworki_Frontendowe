import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Restaurants } from '../../services/restaurants';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-restaurants',
  styleUrl: './admin-restaurants.scss',
  templateUrl: './admin-restaurants.html',
})
export class AdminRestaurants {
  private readonly restaurantsService = inject(Restaurants);

  readonly restaurants = this.restaurantsService.restaurants;
  readonly loading = this.restaurantsService.loading;
  readonly error = this.restaurantsService.error;
  readonly actionError = signal('');

  constructor() {
    this.restaurantsService.loadAll();
  }

  loadRestaurants(): void {
    this.restaurantsService.loadAll();
  }

  deactivateRestaurant(id: number): void {
    this.actionError.set('');

    this.restaurantsService.deactivate(id).subscribe({
      error: (error: unknown) => {
        console.error('Nie udało się dezaktywować restauracji.', error);
        this.actionError.set('Nie udało się dezaktywować restauracji.');
      },
    });
  }
}
