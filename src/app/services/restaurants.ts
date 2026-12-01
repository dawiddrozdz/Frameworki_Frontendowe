import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { API_URL } from './api-url';
import { Menu, Restaurant, Product } from '../Models/restaurant.model';

type MenuRecord = {
  id: number;
  restaurantId: number;
  restaurantName: string;
};

type CategoryRecord = {
  id: number;
  menuId: number;
  name: string;
};

@Service()
export class Restaurants {
  private readonly http = inject(HttpClient);
  readonly restaurants = signal<Restaurant[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);

  loadAll(): void {
    this.loading.set(true);
    this.error.set(false);

    this.http.get<Restaurant[]>(`${API_URL}/restaurants`).subscribe({
      next: (restaurants) => this.restaurants.set(restaurants),
      error: (error: unknown) => {
        console.error('Nie udało się pobrać restauracji.', error);
        this.error.set(true);
      },
    }).add(() => this.loading.set(false));
  }

  fetchById(id: number): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${API_URL}/restaurants/${id}`);
  }

  getAll(): Restaurant[] {
    return this.restaurants();
  }

  getById(id: number): Restaurant | undefined {
    return this.restaurants().find((restaurant) => restaurant.id === id);
  }

  getMenuByRestaurantId(id: number): Observable<Menu | null> {
    return this.http.get<MenuRecord[]>(`${API_URL}/restaurants/${id}/menus`).pipe(
      switchMap((menus) => {
        const menu = menus[0];
        if (!menu) {
          return of(null);
        }

        return this.http.get<CategoryRecord[]>(`${API_URL}/menus/${menu.id}/categories`).pipe(
          switchMap((categories) => {
            if (categories.length === 0) {
              return of({ categories: [] });
            }

            return forkJoin(categories.map((category) =>
              this.http.get<Product[]>(`${API_URL}/categories/${category.id}/products`).pipe(
                map((products) => ({ name: category.name, products })),
              ),
            )).pipe(map((menuCategories) => ({ categories: menuCategories })));
          }),
        );
      }),
    );
  }

  create(restaurant: Omit<Restaurant, 'id' | 'rating'>): Observable<Restaurant> {
    return this.http.post<Restaurant>(`${API_URL}/restaurants`, { ...restaurant, rating: 0 }).pipe(
      map((created) => {
        this.restaurants.update((current) => [...current, created]);
        return created;
      }),
    );
  }

  update(id: number, restaurant: Omit<Restaurant, 'id' | 'rating'>): Observable<Restaurant> {
    return this.http.patch<Restaurant>(`${API_URL}/restaurants/${id}`, restaurant).pipe(
      map((updated) => {
        this.restaurants.update((current) =>
          current.map((item) => item.id === id ? updated : item),
        );
        return updated;
      }),
    );
  }

  deactivate(id: number): Observable<Restaurant> {
    return this.http.patch<Restaurant>(`${API_URL}/restaurants/${id}`, { isActive: false }).pipe(
      map((updated) => {
        this.restaurants.update((current) =>
          current.map((item) => item.id === id ? updated : item),
        );
        return updated;
      }),
    );
  }
}
