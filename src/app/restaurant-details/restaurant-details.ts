import { Component, inject, input, OnInit, signal } from '@angular/core';
import { ProductCard } from '../product-card/product-card';
import type { Menu, Restaurant } from '../Models/restaurant.model';
import { Restaurants } from '../services/restaurants';

@Component({
  imports: [ProductCard],
  selector: 'app-restaurant-details',
  styleUrl: './restaurant-details.scss',
  templateUrl: './restaurant-details.html',
})
export class RestaurantDetails implements OnInit {
  readonly id = input.required<string>();
  private readonly restaurantsService = inject(Restaurants);

  readonly restaurant = signal<Restaurant | null>(null);
  readonly menu = signal<Menu | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.id());
    this.loading.set(true);
    this.error.set(false);

    this.restaurantsService.fetchById(id).subscribe({
      next: (restaurant) => {
        this.restaurant.set(restaurant);
        this.restaurantsService.getMenuByRestaurantId(id).subscribe({
          next: (menu) => this.menu.set(menu),
          error: (error: unknown) => this.handleError(error),
          complete: () => this.loading.set(false),
        });
      },
      error: (error: unknown) => this.handleError(error),
    });
  }

  private handleError(error: unknown): void {
    console.error('Nie udało się pobrać szczegółów restauracji.', error);
    this.error.set(true);
    this.loading.set(false);
  }
}
